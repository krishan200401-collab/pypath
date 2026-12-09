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
  const status = usePyStatus();

  useEffect(warmUp, []);
  
  const change = (v: string) => {
    setCode(v);
    onCodeChange?.(v);
  };

  async function run() {
    setRunning(true);
    setOut([]);
    setResult(null);
    setVerdict(null);
    const r = await runPython(code, {
      stdin: stdin ? stdin.split("\n") : [],
      check: exercise?.check,
      onOutput: (text, err) => setOut((o) => [...o, { text, err }]),
    });
    const v = exercise ? evaluate(exercise, r) : undefined;
    setResult(r);
    setVerdict(v ?? null);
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

  const needsInput = /\binput\s*\(/.test(code);
  const loading = status === "loading" && running;
  const shownOutput = out.filter((o) => !o.err).map((o) => o.text).join("");

  return (
    <div className="space-y-3">
      <div className={terminal ? "editor-tall" : ""}>
        <CodeEditor value={code} onChange={change} label="Python code editor" />
      </div>
      {needsInput && !terminal && (
        <label className="block">
          <span className="mb-1 block text-[13px] font-medium text-muted">Program input (one line for each input() call)</span>
          <textarea value={stdin} onChange={(e) => setStdin(e.target.value)} rows={2} className="w-full rounded-xl bg-surface-2 p-3 font-mono text-[16px] outline-none focus:ring-2 focus:ring-accent" />
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        <Button onClick={run} disabled={running} className={running ? "anim-pulse" : ""}>
          <Icon name="play" className="h-4 w-4" />
          {loading ? "Starting Python…" : running ? "Running…" : "Run"}
        </Button>
        <Button variant="secondary" onClick={() => change(initialCode)} disabled={running}>
          <Icon name="reset" className="h-4 w-4" /> Reset
        </Button>
        <Button variant="secondary" onClick={copy}>
          <Icon name="copy" className="h-4 w-4" /> {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      {loading && <p className="text-[13px] text-muted">The first run downloads Python (about 10 MB). After that it starts instantly.</p>}
      {status === "error" && !running && <p className="text-[13px] text-danger">Python could not be loaded. Check your connection, then press Run to try again.</p>}

      {terminal && (
        <div className="overflow-hidden rounded-xl bg-[#0d1117] text-[#e6edf3]" aria-live="polite">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
            <span className="font-mono text-[13px] text-[#8b949e]">$ python main.py</span>
            <button onClick={() => { setOut([]); setResult(null); }} className="min-h-9 rounded-lg px-3 text-[13px] text-[#8b949e] hover:bg-white/10 hover:text-white">
              Clear
            </button>
          </div>
          <div className="min-h-40 p-4 font-mono text-[14px]">
            {!result && out.length === 0 && !running && <span className="text-[#8b949e]">Press Run to see your program's output here.</span>}
            {running && out.length === 0 && <span className="text-[#8b949e]">{loading ? "Starting Python…" : "Running…"}</span>}
            <pre className="whitespace-pre-wrap break-words">{shownOutput}</pre>
            {result && !result.error && !shownOutput && <span className="text-[#8b949e]">(no output)</span>}
            {result?.error && <pre className="mt-1 whitespace-pre-wrap break-words text-[#ff7b72]">{result.error.text}</pre>}
            {result && <p className="mt-3 text-[12px] text-[#8b949e]">{result.error ? "Program stopped with an error." : "Program finished."}</p>}
          </div>
          {needsInput && (
            <label className="block border-t border-white/10 px-4 py-3">
              <span className="mb-1 block text-[12px] text-[#8b949e]">Program input: one line for each input() call, typed before you press Run</span>
              <textarea value={stdin} onChange={(e) => setStdin(e.target.value)} rows={2} className="w-full rounded-lg bg-white/5 p-2 font-mono text-[16px] text-[#e6edf3] outline-none focus:ring-2 focus:ring-[#58a6ff]" />
            </label>
          )}
        </div>
      )}
      {terminal && result?.error && explainError(result.error.type) && (
        <p className="rounded-xl bg-danger-soft p-3 text-[14px]">
          <span className="font-semibold">What this means: </span>
          {explainError(result.error.type)}
          {result.error.line ? ` Look at line ${result.error.line}.` : ""}
        </p>
      )}

      {!terminal && (result || out.length > 0) && (
        <div className="anim-msg rounded-xl bg-studio p-4 text-studio-ink" aria-live="polite">
          <p className="mb-2 text-[13px] font-medium text-muted">Output</p>
          <pre className="whitespace-pre-wrap break-words font-mono text-[14px]">{shownOutput || (result && !result.error ? <span className="text-muted">(no output)</span> : "")}</pre>
          {result?.error && (
            <div className="mt-3 rounded-lg bg-danger-soft p-3">
              <pre className="whitespace-pre-wrap break-words font-mono text-[13px] text-danger">{result.error.text}</pre>
              {explainError(result.error.type) && (
                <p className="mt-2 text-[14px]">
                  <span className="font-semibold">What this means: </span>
                  {explainError(result.error.type)}
                  {result.error.line ? ` Look at line ${result.error.line}.` : ""}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {verdict && (
        <div className={`${verdict.passed ? "anim-pop" : "anim-shake"} rounded-xl p-4 ${verdict.passed ? "bg-success-soft" : "bg-danger-soft"}`} role="status">
          <p className={`font-semibold ${verdict.passed ? "text-success" : "text-danger"}`}>{verdict.passed ? "Exercise passed" : "Not quite yet"}</p>
          <p className="mt-1 text-[15px]">{verdict.message}</p>
          {!verdict.passed && !result?.error && exercise?.expectedOutput !== undefined && !sameOutput(result?.output ?? "", exercise.expectedOutput) && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-[13px] font-medium text-muted">Expected</p>
                <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-surface p-2 font-mono text-[13px]">{exercise.expectedOutput}</pre>
              </div>
              <div>
                <p className="text-[13px] font-medium text-muted">Yours</p>
                <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-surface p-2 font-mono text-[13px]">{result?.output.trimEnd() || "(no output)"}</pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
