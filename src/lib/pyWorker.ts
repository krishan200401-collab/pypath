/// <reference lib="webworker" />
// Module worker, inlined as a blob URL so it runs inside the sandboxed artifact viewer.
import type { PyodideInterface } from "pyodide";

type RunMsg = { id: number; bases: string[]; code?: string; stdin?: string[]; check?: string };

const MAX_OUT = 20000;
let pyPromise: Promise<PyodideInterface> | null = null;

/** Try each CDN location in turn; the first that loads wins. */
async function load(bases: string[]) {
  let lastErr: unknown;
  for (const base of bases) {
    try {
      const mod = await import(/* @vite-ignore */ base + "pyodide.mjs");
      return await (mod.loadPyodide as (o: object) => Promise<PyodideInterface>)({ indexURL: base });
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

function cleanTraceback(msg: string) {
  const lines = msg.trimEnd().split("\n");
  const start = lines.findIndex((l) => l.includes('File "main.py"'));
  const body = start >= 0 ? lines.slice(start) : lines.slice(-1);
  const head = lines[0].startsWith("Traceback") && start >= 0 ? ["Traceback (most recent call last):"] : [];
  const lineNos = [...msg.matchAll(/File "main\.py", line (\d+)/g)];
  return { text: [...head, ...body].join("\n"), line: lineNos.length ? Number(lineNos[lineNos.length - 1][1]) : undefined };
}

self.onmessage = async (e: MessageEvent<RunMsg>) => {
  const { id, bases, code, stdin = [], check } = e.data;
  try {
    const py = await (pyPromise ??= load(bases));
    if (code === undefined) return postMessage({ id, type: "ready" });
    postMessage({ id, type: "started" });

    let out = "";
    const dec = new TextDecoder();
    const writer = (stream: "out" | "err") => ({
      write(buf: Uint8Array) {
        const text = dec.decode(buf);
        if (out.length < MAX_OUT) {
          if (stream === "out") out += text;
          postMessage({ id, type: stream, text });
        }
        return buf.length;
      },
    });
    py.setStdout(writer("out"));
    py.setStderr(writer("err"));
    const queue = [...stdin];
    py.setStdin({ stdin: () => queue.shift() });

    const ns = py.globals.get("dict")();
    try {
      await py.runPythonAsync(code, { globals: ns, filename: "main.py" });
    } catch (err) {
      const raw = String((err as Error).message ?? err);
      const type = (err as { type?: string }).type ?? "Error";
      const { text, line } = cleanTraceback(raw);
      return postMessage({ id, type: "done", ok: false, output: out, error: { type, text, line } });
    }

    let checkMessage: string | undefined;
    if (check) {
      ns.set("__out__", out);
      ns.set("__code__", code);
      try {
        await py.runPythonAsync(check, { globals: ns });
      } catch (err) {
        const last = String((err as Error).message).trimEnd().split("\n").pop() ?? "";
        checkMessage = last.replace(/^AssertionError:?\s*/, "") || "Not quite yet. Check the instructions again.";
      }
    }
    ns.destroy();
    postMessage({ id, type: "done", ok: true, output: out, checkMessage });
  } catch (err) {
    pyPromise = null;
    postMessage({ id, type: "fatal", text: String(err) });
  }
};
