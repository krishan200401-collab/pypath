import { cue } from "./cue";

const TONES = { info: "bg-white/12 text-studio-ink", good: "bg-[#6ee7b7]/20 text-[#6ee7b7]", bad: "bg-[#ff6b6b]/20 text-[#ff8c8c]" };

/** A short label that pops in at its cue. */
export function Callout({ text, at = 0, tone = "info" }: { text: string; at?: number; tone?: keyof typeof TONES }) {
  return (
    <span className={`ex-pop inline-block rounded-full px-2.5 py-1 text-[12px] font-semibold ${TONES[tone]}`} style={cue(at)}>
      {text}
    </span>
  );
}
