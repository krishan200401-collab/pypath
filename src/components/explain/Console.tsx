import { cue } from "./cue";

/** A shell or terminal window: typed commands and their results appear at their cues. */
export function Console({ title, prompt, lines }: { title: string; prompt: string; lines: { text: string; at: number; input?: boolean }[] }) {
  return (
    <div className="w-full max-w-[20rem] overflow-hidden rounded-xl bg-black/50 font-mono text-[12px] leading-6">
      <div className="flex items-center gap-1.5 bg-white/8 px-2.5 py-1 text-[12px] text-white/60">
        <span className="h-2 w-2 rounded-full bg-[#ff6b6b]" />
        <span className="h-2 w-2 rounded-full bg-[#ffd166]" />
        <span className="h-2 w-2 rounded-full bg-[#6ee7b7]" />
        <span className="ml-1">{title}</span>
      </div>
      <div className="px-2.5 py-1.5">
        {lines.map((l, i) => (
          <div key={i} className="ex-in whitespace-pre" style={cue(l.at)}>
            {l.input ? (
              <>
                <span className="text-[#a28bff]">{prompt} </span>
                {l.text}
              </>
            ) : (
              <span className="text-[#6ee7b7]">{l.text}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
