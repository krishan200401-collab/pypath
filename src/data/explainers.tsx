// Animated explainers shown at the start of a lesson. Kept apart from the lesson text so lesson data stays unchanged.
import type { CSSProperties, ReactNode } from "react";
import type { Scene } from "../components/Explainer";

const d = (ms: number) => ({ "--d": ms }) as CSSProperties;

const Robot = ({ mood = "idle" }: { mood?: "idle" | "confused" | "happy" }) => (
  <svg viewBox="0 0 64 64" className="ex-bob h-20 w-20" aria-hidden>
    <rect x="30" y="4" width="4" height="8" rx="2" fill="#ff8a65" />
    <rect x="10" y="12" width="44" height="36" rx="12" fill="#7c5cff" />
    <rect x="16" y="20" width="32" height="18" rx="7" fill="#16131f" />
    {mood === "confused" ? (
      <>
        <circle cx="25" cy="29" r="3" fill="#ffd166" />
        <path d="M36 27h7" stroke="#ffd166" strokeWidth="3" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="25" cy="29" r="3" fill="#6ee7b7" />
        <circle cx="39" cy="29" r="3" fill="#6ee7b7" />
      </>
    )}
    {mood === "happy" && <path d="M26 42q6 4 12 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />}
    <rect x="18" y="50" width="8" height="10" rx="3" fill="#7c5cff" />
    <rect x="38" y="50" width="8" height="10" rx="3" fill="#7c5cff" />
  </svg>
);

const Card = ({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) => (
  <div className={`ex-in rounded-xl bg-white/8 px-3 py-2 text-[14px] ${className}`} style={d(delay)}>
    {children}
  </div>
);

const STEPS = ["1. Boil water", "2. Add tea leaves", "3. Pour into a cup"];
const CODE = ['print("Step 1: Boil water")', 'print("Step 2: Add tea")', 'print("Step 3: Pour")'];

/** Lessons with recorded narration in public/narration/<lesson id>/ (one mp3 per scene). */
export const NARRATED = new Set(["l1-what-is-programming"]);

export const EXPLAINERS: Record<string, Scene[]> = {
  "l1-what-is-programming": [
    {
      caption: "A computer is incredibly fast, but it can't guess what you want. It only does what it is told.",
      art: (
        <div className="flex items-center gap-4">
          <Robot mood="confused" />
          <span className="ex-pop font-display text-[44px] font-bold text-[#ffd166]" style={d(300)}>?</span>
        </div>
      ),
    },
    {
      caption: "Programming means writing instructions for the computer, one clear step at a time.",
      art: (
        <div className="flex items-center gap-5">
          <Robot />
          <div className="ex-pop w-40 space-y-2 rounded-xl bg-white p-3" style={d(200)}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="ex-in h-2.5 rounded-full bg-[#c9bcff]" style={{ ...d(500 + i * 350), width: `${90 - i * 18}%` }} />
            ))}
          </div>
        </div>
      ),
    },
    {
      caption: "Think of a recipe for tea: boil water, add tea leaves, then pour it into a cup.",
      art: (
        <div className="w-full max-w-60 space-y-2">
          {STEPS.map((s, i) => (
            <Card key={s} delay={200 + i * 500}>{s}</Card>
          ))}
        </div>
      ),
    },
    {
      caption: "The computer follows the steps in order, from top to bottom, exactly as they are written.",
      art: (
        <div className="flex items-center gap-4">
          <Robot />
          <div className="relative w-48">
            <div className="ex-scan absolute inset-x-0 top-0 h-1/3 rounded-xl border-2 border-[#6ee7b7] bg-[#6ee7b7]/15" />
            {STEPS.map((s) => (
              <div key={s} className="px-3 py-2 text-[14px]">{s}</div>
            ))}
          </div>
        </div>
      ),
    },
    {
      caption: "In Python, each step becomes a line of code. A list of instructions like this is called a program.",
      art: (
        <div className="w-full max-w-72 rounded-xl bg-black/40 p-3 font-mono text-[12.5px] leading-6">
          {CODE.map((c, i) => (
            <div key={c} className="ex-in" style={d(200 + i * 500)}>
              <span className="text-[#7cc4ff]">print</span>
              <span className="text-[#6ee7b7]">{c.slice(5)}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      caption: "Press Run, and the computer carries out every line in order. That's programming!",
      art: (
        <div className="flex items-center gap-4">
          <div className="w-48 rounded-xl bg-black/40 p-3 font-mono text-[12.5px] leading-6">
            <p className="text-[11px] text-white/50">Output</p>
            {["Step 1: Boil water", "Step 2: Add tea", "Step 3: Pour"].map((o, i) => (
              <div key={o} className="ex-in" style={d(300 + i * 450)}>{o}</div>
            ))}
          </div>
          <span className="ex-pop" style={d(1800)}>
            <Robot mood="happy" />
          </span>
        </div>
      ),
    },
  ],
};
