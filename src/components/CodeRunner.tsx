import { useEffect, useState } from "react";
import { CodeEditor } from "./CodeEditor";
import { Button, Icon } from "./ui";
import { onStatus, runPython, sameOutput, warmUp, type PyStatus, type RunResult } from "../lib/python";
import { explainError } from "../lib/errors";
import { sounds } from "../lib/fx";
import type { CodeExercise } from "../data/types";

export type Verdict = { passed: boolean; message: string };

export function evaluate(ex: CodeExercise, r: RunResult): Verdict {
  if (r.error) return { passed: false, message: `${r.error.type}: your code stopped with an error.` };
  if (ex.expectedOutput !== undefined && !sameOutput(r.output, ex.expectedOutput))
    return { passed: false, message: "Your program ran, but its output doesn't match the expected output yet." };
  if (r.checkMessage) return { passed: false, message: r.checkMessage };
  return { passed: true, message: "Correct! Your program produced exactly the right result." };
}

export function usePyStatus() {
  const [s, setS] = useState<PyStatus>("idle");
  useEffect(() => onStatus(setS), []);
  return s;
}

interface Props {
  initialCode: string;
  /** Code to show at first, if different from what Reset restores. */
  startCode?: string;
  exercise?: CodeExercise;
  onRun?: (r: RunResult, verdict?: Verdict) => void;
  onCodeChange?: (code: string) => void;
  /** Show output in an always-visible terminal panel (used by the Practice coding space). */
  terminal?: boolean;
}

export function CodeRunner({ initialCode, startCode, exercise, onRun, onCodeChange, terminal }: Props) {
  const [code, setCode] = useState(startCode ?? initialCode);
  const [stdin, setStdin] = useState("");
  const [out, setOut] = useState<{ text: string; err: boolean }[]>([]);
  const [result, setResult] = useState<RunResult | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [jumpTo, setJumpTo] = useState<{ line: number; nonce: number }>();
  const needsInput = /\binput\s*\(/.test(code);
  const [tab, setTab] = useState<"output" | "input">("output");
  const status = usePyStatus();

  useEffect(warmUp, []);

  const change = (v: string) => {
    setCode(v);
    onCodeChange?.(v);
  };

  async function run() {
    const wasReady = status === "ready";
    const t0 = performance.now();
    setRunning(true);
    setTab("output");
    setOut([]);
    setResult(null);
    setVerdict(null);
    setElapsed(null);
    const r = await runPython(code, {
      stdin: stdin ? stdin.split("\n") : [],
      check: exercise?.check,
      onOutput: (text, err) => setOut((o) => [...o, { text, err }]),
    });
    const v = exercise ? evaluate(exercise, r) : undefined;
    setResult(r);
    setVerdict(v ?? null);
    setElapsed(wasReady ? (performance.now() - t0) / 1000 : null);
    if (v) (v.passed ? sounds.correct : sounds.wrong)();
    setRunning(false);
    onRun?.(r, v);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard refused; nothing to do */
    }
  }

  const loading = status === "loading" && running;
  const shownOutput = out.filter((o) => !o.err).map((o) => o.text).join("");
  const showTerminal = terminal || running || !!result || needsInput;
  const statusText = loading
    ? "Downloading Python (first time only)…"
    : running
      ? "Running…"
      : result?.error
        ? result.error.line
          ? `Error on line ${result.error.line}`
          : "Stopped with an error"
        : result
          ? elapsed !== null
            ? `Finished in ${elapsed.toFixed(1)} s`
            : "Finished"
          : "Ready";
  const toolBtn = "inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-studio-muted transition hover:bg-white/10 hover:text-white";

  return (
    <div className="space-y-3">
      <div className={`overflow-hidden rounded-[20px] bg-studio text-studio-ink ring-1 ring-studio-line ${terminal ? "lg:grid lg:grid-cols-2" : ""}`}>
        {/* Toolbar sits above the editor so the keyboard never hides Run on phones. */}
        <div className="flex items-center gap-1 border-b border-studio-line bg-studio-2 py-1.5 pl-3 pr-1.5 lg:col-span-2">
          <span className="mr-auto inline-flex items-center gap-2 font-mono text-[13px] text-studio-muted">
            <span className="h-2 w-2 rounded-full bg-[#7ee0b4]" aria-hidden />
            main.py
          </span>
          <button className={toolBtn} onClick={() => change(initialCode)} disabled={running} aria-label="Reset code">
            <Icon name="reset" className="h-4 w-4" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button className={toolBtn} onClick={copy} aria-label="Copy code">
            <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
            <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
          </button>
          <Button onClick={run} loading={running} className={`ml-1 min-h-10 ${running ? "anim-pulse" : ""}`}>
            {!running && <Icon name="play" className="h-4 w-4" />}
            {loading ? "Starting" : running ? "Running" : "Run"}
          </Button>
        </div>
        {loading && <div className="loading-line h-0.5 lg:col-span-2" aria-hidden />}

        <div className={terminal ? "editor-tall" : ""}>
          <CodeEditor value={code} onChange={change} label="Python code editor" jumpTo={jumpTo} />
        </div>

        {showTerminal && (
          <div className="border-t border-studio-line lg:border-l lg:border-t-0" aria-live="polite">
            <div className="flex items-center gap-1 px-2 pt-1.5">
              {(["output", ...(needsInput ? ["input"] : [])] as const).map((t) => (
                <button
                  key={t}
                  aria-pressed={tab === t}
                  onClick={() => setTab(t as "output" | "input")}
                  className={`relative min-h-9 rounded-lg px-3 text-[13px] font-medium capitalize transition ${tab === t ? "bg-white/10 text-white" : "text-studio-muted hover:text-white"}`}
                >
                  {t}
                  {t === "input" && !stdin && <span className="absolute right-1 top-1.5 h-1.5 w-1.5 rounded-full bg-[#ffc266]" aria-label="Input needed" />}
                </button>
              ))}
              <span className={`ml-auto pr-2 font-mono text-[12px] ${result?.error ? "text-tok-err" : "text-studio-muted"}`}>{statusText}</span>
              {terminal && (result || out.length > 0) && (
                <button onClick={() => { setOut([]); setResult(null); setElapsed(null); }} className={toolBtn}>
                  Clear
                </button>
              )}
            </div>
            {tab === "input" && needsInput ? (
              <label className="block px-4 pb-4 pt-2">
                <span className="mb-1.5 block text-[13px] text-studio-muted">Type one line for each input() call, before you press Run.</span>
                <textarea aria-label="Program input" value={stdin} onChange={(e) => setStdin(e.target.value)} rows={3} className="w-full rounded-xl bg-white/5 p-3 font-mono text-[16px] text-studio-ink outline-none focus:ring-2 focus:ring-[#a28bff]" />
              </label>
            ) : (
              <div className={`px-4 pb-4 pt-2 font-mono text-[14px] leading-[22px] ${terminal ? "min-h-36" : ""}`}>
                {!result && out.length === 0 && !running && (
                  <span className="text-studio-muted">{needsInput && !stdin ? "This program asks for input. Fill in the Input tab, then press Run." : "Press Run to see your program's output here."}</span>
                )}
                <pre className="whitespace-pre-wrap break-words">{shownOutput}</pre>
                {result && !result.error && !shownOutput && <span className="text-studio-muted">(no output)</span>}
                {result?.error && <pre className="mt-1 whitespace-pre-wrap break-words text-tok-err">{result.error.text}</pre>}
              </div>
            )}
          </div>
        )}
      </div>

      {result?.error && (
        <div className="anim-msg flex items-start gap-3 rounded-2xl bg-danger-soft p-4">
          <Icon name="alert" className="mt-0.5 h-5 w-5 flex-none text-danger" />
          <div className="flex-1">
            <p className="t-card text-danger">{result.error.type === "TimeoutError" ? "Your program took too long" : `${result.error.type}`}</p>
            {explainError(result.error.type) && <p className="t-support mt-1">{explainError(result.error.type)}</p>}
            {result.error.line && (
              <Button variant="secondary" className="mt-3 min-h-9" onClick={() => setJumpTo({ line: result.error!.line!, nonce: Date.now() })}>
                Go to line {result.error.line}
              </Button>
            )}
          </div>
        </div>
      )}

      {verdict && (
        <div className={`${verdict.passed ? "anim-pop bg-success-soft" : "anim-shake bg-secondary-soft"} rounded-2xl p-4`} role="status">
          <p className={`t-card flex items-center gap-2 ${verdict.passed ? "text-success" : "text-secondary"}`}>
            <Icon name={verdict.passed ? "check" : "bulb"} className="h-5 w-5" />
            {verdict.passed ? "Exercise passed!" : "Not quite yet"}
          </p>
          <p className="t-support mt-1">{verdict.message}</p>
          {!verdict.passed && !result?.error && exercise?.expectedOutput !== undefined && !sameOutput(result?.output ?? "", exercise.expectedOutput) && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="t-label text-muted">Expected</p>
                <pre className="mt-1 whitespace-pre-wrap rounded-xl bg-studio p-3 font-mono text-[13px] text-studio-ink">{exercise.expectedOutput}</pre>
              </div>
              <div>
                <p className="t-label text-muted">Yours</p>
                <pre className="mt-1 whitespace-pre-wrap rounded-xl bg-studio p-3 font-mono text-[13px] text-studio-ink">{result?.output.trimEnd() || "(no output)"}</pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
