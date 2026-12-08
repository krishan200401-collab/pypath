export type PyError = { type: string; text: string; line?: number };
export type RunResult = { ok: boolean; output: string; error?: PyError; checkMessage?: string; timedOut?: boolean };
export type PyStatus = "idle" | "loading" | "ready" | "error";

const TIMEOUT_MS = 10000;
import PyWorker from "./pyWorker.ts?worker&inline";

// Pyodide's files are copied into the site at build time (see scripts/copy-pyodide.mjs).
// The jsDelivr copy of the same npm release is a fallback. VITE_PYODIDE_BASE overrides both.
const BASES: string[] = import.meta.env.VITE_PYODIDE_BASE
  ? [import.meta.env.VITE_PYODIDE_BASE]
  : [new URL("pyodide/", document.baseURI).href, "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/"];
const LOAD_TIMEOUT_MS = 120000;

let worker: Worker | null = null;
let nextId = 1;
let status: PyStatus = "idle";
const listeners = new Set<(s: PyStatus) => void>();
let chain: Promise<unknown> = Promise.resolve();

function setStatus(s: PyStatus) {
  status = s;
  listeners.forEach((l) => l(s));
}

export function onStatus(fn: (s: PyStatus) => void) {
  listeners.add(fn);
  fn(status);
  return () => void listeners.delete(fn);
}

function getWorker() {
  if (!worker) {
    worker = new PyWorker();
    setStatus("loading");
    // If the worker can't start at all, fail every waiting request instead of hanging.
    worker.addEventListener("error", (e) => {
      e.preventDefault();
      fail("the Python worker could not start (" + (e.message || "blocked by the browser") + ")");
    });
  }
  return worker;
}

const pending = new Map<number, (text: string) => void>();

function fail(text: string) {
  worker?.terminate();
  worker = null;
  chain = Promise.resolve();
  setStatus("error");
  [...pending.values()].forEach((f) => f(text));
  pending.clear();
}

function send<T>(msg: object, handle: (data: any, resolve: (v: T) => void) => void): Promise<T> {
  const id = nextId++;
  const w = getWorker();
  return new Promise<T>((resolve) => {
    const loadTimer = status === "ready" ? undefined : window.setTimeout(() => fail("Python took too long to download. Check your connection and try again."), LOAD_TIMEOUT_MS);
    const finish = (v: T) => {
      clearTimeout(loadTimer);
      pending.delete(id);
      w.removeEventListener("message", onMsg);
      resolve(v);
    };
    pending.set(id, (text) => finish({ ok: false, output: "", error: { type: "LoadError", text: "Python could not start: " + text } } as T));
    const onMsg = (e: MessageEvent) => {
      if (e.data.id !== id) return;
      if (e.data.type === "fatal") return fail(e.data.text);
      if (e.data.type === "started" || e.data.type === "ready") clearTimeout(loadTimer);
      handle(e.data, finish);
    };
    w.addEventListener("message", onMsg);
    w.postMessage({ id, bases: BASES, ...msg });
  });
}

/** Start downloading Python in the background. */
export function warmUp() {
  if (status === "idle" || status === "error") {
    chain = chain.then(() => send<void>({}, (d, done) => d.type === "ready" && (setStatus("ready"), done())));
  }
}

export function runPython(
  code: string,
  opts: { stdin?: string[]; check?: string; onOutput?: (text: string, isErr: boolean) => void } = {},
): Promise<RunResult> {
  const job = chain.then(
    () =>
      new Promise<RunResult>((resolve) => {
        let timer: number | undefined;
        send<RunResult>({ code, stdin: opts.stdin, check: opts.check }, (d, done) => {
          if (d.type === "started") {
            setStatus("ready");
            timer = window.setTimeout(() => {
              worker?.terminate();
              worker = null;
              setStatus("idle");
              resolve({ ok: false, output: "", timedOut: true, error: { type: "TimeoutError", text: `Your program ran for more than ${TIMEOUT_MS / 1000} seconds and was stopped.` } });
            }, TIMEOUT_MS);
          } else if (d.type === "out" || d.type === "err") {
            opts.onOutput?.(d.text, d.type === "err");
          } else if (d.type === "done") {
            clearTimeout(timer);
            done(d);
          }
        }).then(resolve);
      }),
  );
  chain = job;
  return job;
}

/** Compare program output with the expected output, ignoring trailing spaces and blank lines at the end. */
export function sameOutput(actual: string, expected: string) {
  const norm = (s: string) => s.replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).join("\n").trimEnd();
  return norm(actual) === norm(expected);
}
