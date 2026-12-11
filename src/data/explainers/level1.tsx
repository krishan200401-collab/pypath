// Level 1 lesson animations. Each lesson is a list of scenes; captions and narration live in data/narration.json, in the same order.
import type { CSSProperties, ReactNode } from "react";
import { Companion } from "../../components/Companion";
import { cue } from "../../components/explain/cue";
import { Callout } from "../../components/explain/Callout";
import { CodeTrace } from "../../components/explain/CodeTrace";
import { Flow } from "../../components/explain/Flow";
import { Booth, Chip, CodeCard } from "../../components/explain/Props";

const Guide = ({ pose = "idle" as const, at = 0, size = 72 }: { pose?: "idle" | "happy" | "thinking" | "point"; at?: number; size?: number }) => (
  <span className="ex-pop ex-bob inline-block flex-none" style={cue(at)}>
    <Companion pose={pose} size={size} />
  </span>
);

const TEA = ["1. Boil water", "2. Add tea leaves", "3. Pour into a cup"];
const TEA_CODE = ['print("Step 1: Boil water")', 'print("Step 2: Add tea")', 'print("Step 3: Pour")'];
const DEMO = ['print("Line 1 runs")', 'print("Line 2 runs")', "print(10 / 0)", 'print("This line never runs")'];

export const SCENES: Record<string, ReactNode[]> = {
  "l1-what-is-programming": [
    <div className="flex items-center gap-4">
      <Guide pose="thinking" />
      <span className="ex-pop font-display text-[44px] font-bold text-[#ffd166]" style={cue(0.3)}>?</span>
    </div>,
    <div className="flex items-center gap-5">
      <Guide pose="point" />
      <div className="ex-pop w-40 space-y-2 rounded-xl bg-white p-3" style={cue(0.2)}>
        {[0, 1, 2].map((i) => (
          <div key={i} className="ex-in h-2.5 rounded-full bg-[#c9bcff]" style={cue(0.5 + i * 0.35, { width: `${90 - i * 18}%` })} />
        ))}
      </div>
    </div>,
    <div className="w-full max-w-60 space-y-2">
      {TEA.map((s, i) => (
        <div key={s} className="ex-in rounded-xl bg-white/8 px-3 py-2 text-[14px]" style={cue(0.2 + i * 0.5)}>{s}</div>
      ))}
    </div>,
    <div className="flex items-center gap-4">
      <Guide pose="point" />
      <div className="relative w-48">
        <div className="ex-scan absolute inset-x-0 top-0 h-1/3 rounded-xl border-2 border-[#6ee7b7] bg-[#6ee7b7]/15" />
        {TEA.map((s) => (
          <div key={s} className="px-3 py-2 text-[14px]">{s}</div>
        ))}
      </div>
    </div>,
    <CodeTrace lines={TEA_CODE} output={false} steps={TEA_CODE.map((_, i) => ({ line: i, at: 0.3 + i * 0.6, state: "ok" as const }))} />,
    <div className="flex w-full items-center justify-center gap-2">
      <CodeTrace lines={TEA_CODE} steps={["Step 1: Boil water", "Step 2: Add tea", "Step 3: Pour"].map((out, i) => ({ line: i, at: 0.4 + i * 0.6, state: "run" as const, out }))} />
      <Guide pose="happy" at={2.2} size={48} />
    </div>,
  ],

  "l1-how-programming-languages-work": [
    <div className="flex items-center gap-5">
      <Chip />
      <Guide pose="thinking" at={1.5} />
    </div>,
    <div className="relative flex w-full max-w-[22rem] items-center justify-between">
      <CodeCard code='print("Hi")' />
      <Booth label="Interpreter" at={2} />
      <Chip at={0.3} />
      <span className="ex-travel absolute top-1/2 -mt-9 rounded bg-[#a28bff] px-1.5 font-mono text-[11px] text-white" style={cue(4, { "--x0": "6%", "--x1": "78%" } as CSSProperties)}>
        0110
      </span>
    </div>,
    <CodeTrace output={false} lines={['print("Hello")', "name = \"Ada\"", 'print("Hi", name)', "print(2 + 3)"]} scanAt={0.8} steps={[0, 1, 2, 3].map((i) => ({ line: i, at: 2.4 + i * 0.25, state: "ok" as const }))} />,
    <div className="flex w-full flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        <Guide pose="thinking" at={0.5} size={44} />
        <Callout text="SyntaxError" tone="bad" at={2.5} />
      </div>
      <CodeTrace lines={['print("Hello"', 'print("Bye")']} steps={[{ line: 0, at: 1, state: "error", note: "missing )" }]} emptyOutput={{ text: "Nothing ran", at: 4 }} />
    </div>,
    <CodeTrace lines={DEMO} steps={[{ line: 0, at: 1.5, state: "run", out: "Line 1 runs" }, { line: 1, at: 3, state: "run", out: "Line 2 runs" }]} />,
    <CodeTrace
      lines={DEMO}
      steps={[
        { line: 0, at: 0, state: "run", out: "Line 1 runs" },
        { line: 1, at: 0, state: "run", out: "Line 2 runs" },
        { line: 2, at: 1, state: "error", out: "ZeroDivisionError" },
        { line: 3, at: 4.5, state: "skip", note: "never runs" },
      ]}
    />,
    <div className="flex h-full w-full items-center justify-center gap-2">
      <Flow
        nodes={[
          { id: "check", label: "Check grammar", x: 160, y: 22, at: 0.3 },
          { id: "syntax", label: "SyntaxError", x: 62, y: 92, at: 1, tone: "bad" },
          { id: "run", label: "Run line by line", x: 258, y: 92, at: 3 },
          { id: "stop", label: "Stop at that line", x: 258, y: 160, at: 3.8, tone: "bad" },
          { id: "none", label: "Nothing runs", x: 62, y: 160, at: 1.5, tone: "bad" },
        ]}
        edges={[
          { from: "check", to: "syntax", label: "mistake", at: 1 },
          { from: "syntax", to: "none", at: 1.5 },
          { from: "check", to: "run", label: "fine", at: 3 },
          { from: "run", to: "stop", label: "error", at: 3.8 },
        ]}
      />
    </div>,
  ],
};
