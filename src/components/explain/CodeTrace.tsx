import { cue } from "./cue";

export interface TraceStep {
  line: number; // 0-based
  at: number; // seconds into the narration
  state: "run" | "error" | "skip" | "ok";
  out?: string; // what this line prints, or the error message
  note?: string; // small label beside the line
}

const LINE_BG = { run: "bg-[#a28bff]/25", error: "bg-[#ff6b6b]/25", ok: "", skip: "" };

/** Colours Python keywords, strings and numbers in one line. */
function Highlight({ code }: { code: string }) {
  return (
    <>
      {code.split(/("[^"]*"?|\b\d+\b|\bprint\b)/).map((t, i) =>
        t.startsWith('"') ? (
          <span key={i} className="text-[#6ee7b7]">{t}</span>
        ) : /^\d+$/.test(t) ? (
          <span key={i} className="text-[#ffb86b]">{t}</span>
        ) : t === "print" ? (
          <span key={i} className="text-[#7cc4ff]">{t}</span>
        ) : (
          t
        ),
      )}
    </>
  );
}

/** Code running line by line: the running line lights up, output prints beside it; optional grammar scan with ticks. */
export function CodeTrace({ lines, steps = [], scanAt, emptyOutput, output = true }: { lines: string[]; steps?: TraceStep[]; scanAt?: number; emptyOutput?: { text: string; at: number }; output?: boolean }) {
  const prints = steps.filter((s) => s.out);
  return (
    <div className="flex w-full min-w-0 max-w-[22rem] flex-col gap-2 font-mono text-[12px] leading-6 min-[400px]:flex-row">
      <div className="relative min-w-0 flex-[3] overflow-hidden rounded-xl bg-black/40 py-2">
        {scanAt !== undefined && <div className="ex-sweep absolute inset-x-0 h-6 bg-[#a28bff]/30" style={cue(scanAt)} />}
        {lines.map((code, i) => {
          const marks = steps.filter((s) => s.line === i);
          return (
            <div key={i} className="relative flex items-center gap-2 whitespace-pre px-2">
              {marks.map((m, k) =>
                m.state === "skip" ? null : m.state === "ok" ? null : (
                  <span key={k} className={`ex-in absolute inset-0 ${LINE_BG[m.state]}`} style={cue(m.at)} />
                ),
              )}
              <span className="relative w-3 text-white/35">{i + 1}</span>
              <span className={`relative overflow-hidden text-ellipsis whitespace-pre ${marks.some((m) => m.state === "skip") ? "ex-fade" : ""}`} style={cue(marks.find((m) => m.state === "skip")?.at ?? 0)}>
                <Highlight code={code} />
              </span>
              {marks.map((m, k) =>
                m.state === "ok" ? (
                  <span key={k} className="ex-pop relative ml-auto text-[#6ee7b7]" style={cue(m.at)}>✓</span>
                ) : m.note ? (
                  <span key={k} className={`ex-pop relative ml-auto rounded px-1 text-[11px] ${m.state === "error" ? "text-[#ff8c8c]" : "text-white/60"}`} style={cue(m.at + 0.3)}>
                    {m.note}
                  </span>
                ) : null,
              )}
            </div>
          );
        })}
      </div>
      {output && (
        <div className="min-w-0 flex-[2] rounded-xl bg-black/40 px-2 py-1.5">
          <p className="text-[12px] text-white/50">Output</p>
          {prints.map((s, i) => (
            <div key={i} className={`ex-in break-words ${s.state === "error" ? "tracking-tight text-[#ff8c8c]" : ""}`} style={cue(s.at + 0.2)}>
              {s.out}
            </div>
          ))}
          {emptyOutput && <div className="ex-in text-white/50" style={cue(emptyOutput.at)}>{emptyOutput.text}</div>}
        </div>
      )}
    </div>
  );
}
