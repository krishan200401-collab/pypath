// Level 1 lesson animations. Each lesson is a list of scenes; captions and narration live in data/narration.json, in the same order.
import type { CSSProperties, ReactNode } from "react";
import { Companion } from "../../components/Companion";
import { cue } from "../../components/explain/cue";
import { Callout } from "../../components/explain/Callout";
import { CodeTrace } from "../../components/explain/CodeTrace";
import { Console } from "../../components/explain/Console";
import { Flow } from "../../components/explain/Flow";
import { Booth, Chip, CodeCard } from "../../components/explain/Props";

const Guide = ({ pose = "idle" as const, at = 0, size = 72 }: { pose?: "idle" | "happy" | "thinking" | "point"; at?: number; size?: number }) => (
  <span className="ex-pop ex-bob inline-block flex-none" style={cue(at)}>
    <Companion pose={pose} size={size} />
  </span>
);

const TEA = ["1. Boil water", "2. Add tea leaves", "3. Pour into a cup"];
const TEA_CODE = ['print("Step 1: Boil water")', 'print("Step 2: Add tea")', 'print("Step 3: Pour")'];
const Pill = ({ text, at, color = "#c9bcff" }: { text: string; at: number; color?: string }) => (
  <span className="ex-pop rounded-full bg-white/10 px-3 py-1.5 text-[13px] font-semibold" style={cue(at, { color })}>
    {text}
  </span>
);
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

  "l1-what-is-python": [
    <div className="flex items-center gap-4">
      <Guide pose="point" />
      <div className="flex flex-col items-start gap-2">
        <CodeCard code='print("Hello")' at={0.5} />
        <Callout text="words + rules" at={2.5} />
      </div>
    </div>,
    <div className="flex flex-col items-center gap-2">
      <span className="ex-pop font-display text-[48px] font-bold leading-none text-[#ffd166]" style={cue(2.5)}>1991</span>
      <Callout text="First released" at={3.2} />
      <span className="ex-in text-[13px] text-white/70" style={cue(0.5)}>Created by Guido van Rossum</span>
    </div>,
    <div className="flex items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <CodeCard code='print("Hi")' at={0.3} />
        <Callout text="Python" tone="good" at={0.8} />
      </div>
      <span className="ex-in text-[20px] text-white/50" style={cue(2.5)}>vs</span>
      <div className="flex flex-col items-center gap-2">
        <Chip at={2.8} />
      </div>
    </div>,
    <div className="grid grid-cols-3 gap-2">
      {["Websites", "Data", "AI", "Automation", "Games", "Science"].map((t, i) => (
        <Pill key={t} text={t} at={1 + i * 0.6} color={["#7cc4ff", "#6ee7b7", "#c9bcff", "#ffd166", "#ff8c8c", "#ffb86b"][i]} />
      ))}
    </div>,
    <CodeTrace lines={["print(7 * 6)"]} steps={[{ line: 0, at: 3.5, state: "run", out: "42" }]} />,
    <div className="flex w-full items-center justify-center gap-2">
      <CodeTrace lines={['print("Python", "can",', '      "join", "words")']} steps={[{ line: 0, at: 1, state: "run" }, { line: 1, at: 1, state: "run", out: "Python can join words" }]} />
      <Guide pose="happy" at={4} size={48} />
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
  "l1-installing-and-running-python": [
    <div className="flex items-center gap-4">
      <div className="ex-pop w-44 overflow-hidden rounded-xl border border-white/15" style={cue(3.5)}>
        <div className="flex items-center gap-1 bg-white/10 px-2 py-1 text-[11px] text-white/60">
          <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
          <span className="ml-1">PyPath in your browser</span>
        </div>
        <div className="grid h-16 place-items-center font-mono text-[12px] text-[#6ee7b7]">Python ready ✓</div>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Callout text="python.org" at={1} />
        <Guide pose="happy" at={4.5} size={56} />
      </div>
    </div>,
    <div className="flex items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <span className="ex-pop rounded-xl bg-black/50 px-4 py-3 font-mono text-[18px] text-[#a28bff]" style={cue(2)}>&gt;&gt;&gt;</span>
        <Callout text="Interactive shell" at={2.3} />
      </div>
      <div className="flex flex-col items-center gap-2">
        <CodeCard code="hello.py" at={3.5} />
        <Callout text="Script file" at={3.8} />
      </div>
    </div>,
    <Console title="Python shell" prompt=">>>" lines={[{ text: "2 + 2", at: 2.5, input: true }, { text: "4", at: 3.2 }, { text: "7 * 6", at: 4.2, input: true }, { text: "42", at: 4.8 }]} />,
    <div className="flex w-full flex-col items-center gap-2">
      <Callout text="hello.py" at={0.3} />
      <CodeTrace output={false} lines={['print("Boil water")', 'print("Add tea")', 'print("Pour")']} steps={[0, 1, 2].map((i) => ({ line: i, at: 3.5 + i * 0.6, state: "ok" as const }))} />
    </div>,
    <div className="flex w-full flex-col items-center gap-2">
      <Console title="Terminal" prompt="$" lines={[{ text: "py hello.py", at: 3, input: true }, { text: "python3 hello.py", at: 5, input: true }, { text: "Hello from a script!", at: 6 }]} />
      <div className="flex gap-2">
        <Callout text="Windows: py" at={3} />
        <Callout text="Mac/Linux: python3" at={5} />
      </div>
    </div>,
    <CodeTrace lines={["2 + 2", "print(2 + 2)"]} steps={[{ line: 0, at: 3, state: "run", note: "no output" }, { line: 1, at: 5.5, state: "run", out: "4" }]} />,
  ],

  "l1-understanding-code-editors": [
    <div className="flex flex-col items-center gap-3">
      <div className="flex gap-2">
        <Pill text="VS Code" at={2.5} color="#7cc4ff" />
        <Pill text="PyCharm" at={3} color="#6ee7b7" />
        <Pill text="IDLE" at={3.5} color="#ffd166" />
      </div>
      <div className="flex items-center gap-2">
        <Callout text="PyPath has one built in" tone="good" at={5} />
        <Guide pose="happy" at={5} size={44} />
      </div>
    </div>,
    <div className="flex w-full flex-col items-center gap-2">
      <CodeTrace output={false} lines={['print("Hello")', "print(42)"]} />
      <div className="flex gap-2">
        <Pill text="text" at={2} color="#6ee7b7" />
        <Pill text="number" at={2.8} color="#ffb86b" />
        <Pill text="Python word" at={3.6} color="#7cc4ff" />
      </div>
    </div>,
    <div className="flex w-full flex-col items-center gap-2">
      <Callout text="Error on line 3" tone="bad" at={1} />
      <CodeTrace output={false} lines={['print("One")', 'print("Two")', 'print("Three"']} steps={[{ line: 2, at: 2.5, state: "error", note: "here" }]} />
    </div>,
    <div className="flex flex-col items-center gap-3">
      <div className="ex-pop rounded-lg bg-white px-3 py-2 text-[14px] text-[#1b1631]" style={cue(0.3)}>
        I like <span className="underline decoration-[#ff6b6b] decoration-wavy">teh</span> tea
      </div>
      <div className="ex-pop rounded-lg bg-black/50 px-3 py-2 font-mono text-[13px]" style={cue(3)}>
        <span className="text-[#7cc4ff]">print</span>
        <span className="underline decoration-[#ff6b6b] decoration-wavy">(&quot;Hi&quot;</span>
      </div>
    </div>,
    <div className="flex w-full flex-col items-center gap-2">
      <Callout text="IndentationError" tone="bad" at={3} />
      <CodeTrace output={false} lines={['print("Editors help you")', '  print("spot mistakes")']} steps={[{ line: 1, at: 2, state: "error", note: "extra spaces" }]} />
    </div>,
    <div className="flex w-full items-center justify-center gap-2">
      <CodeTrace lines={['print("Editors help you")', 'print("spot mistakes")']} steps={[{ line: 0, at: 1.5, state: "run", out: "Editors help you" }, { line: 1, at: 2.3, state: "run", out: "spot mistakes" }]} />
      <Guide pose="happy" at={3.2} size={48} />
    </div>,
  ],
};
