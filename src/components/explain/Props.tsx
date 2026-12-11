import { cue } from "./cue";

/** Real-world analogy props, drawn simply in the studio palette. */

export function Chip({ at = 0 }: { at?: number }) {
  return (
    <div className="ex-pop relative grid h-24 w-24 flex-none place-items-center rounded-xl border-2 border-[#7cc4ff] bg-[#1d2a3d]" style={cue(at)}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="absolute h-2 w-1.5 rounded-sm bg-[#7cc4ff]" style={{ top: -8, left: 18 + i * 18 }} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="absolute h-2 w-1.5 rounded-sm bg-[#7cc4ff]" style={{ bottom: -8, left: 18 + i * 18 }} />
      ))}
      <span className="font-mono text-[11px] leading-4 text-[#7cc4ff]">
        01101<br />10010<br />01110
      </span>
    </div>
  );
}

export function CodeCard({ code, at = 0, className = "" }: { code: string; at?: number; className?: string }) {
  return (
    <div className={`ex-pop flex-none rounded-lg bg-white px-2.5 py-2 font-mono text-[12px] text-[#1b1631] ${className}`} style={cue(at)}>
      {code}
    </div>
  );
}

/** A translator's booth: the interpreter between your code and the processor. */
export function Booth({ label, at = 0 }: { label: string; at?: number }) {
  return (
    <div className="ex-pop flex flex-none flex-col items-center" style={cue(at)}>
      <div className="grid h-14 w-16 place-items-end justify-center rounded-t-2xl border-2 border-b-0 border-[#ffd166] bg-[#3a3118]">
        <span className="mb-1 h-5 w-5 rounded-full bg-[#ffd166]" />
      </div>
      <div className="w-20 rounded-md bg-[#ffd166] py-0.5 text-center text-[11px] font-semibold text-[#1b1631]">{label}</div>
    </div>
  );
}
