import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./ui";

export interface Scene {
  caption: string;
  art: ReactNode;
}

const MUTE_KEY = "pypath.narration";
const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
const readMuted = () => {
  try {
    return localStorage.getItem(MUTE_KEY) === "off";
  } catch {
    return false;
  }
};

/**
 * A short captioned animation that plays like a video.
 * Narration: recorded clips (audio/1.mp3, 2.mp3, ...) when `audio` is given, otherwise the device's built-in voice.
 */
export function Explainer({ title, scenes, audio }: { title: string; scenes: Scene[]; audio?: string }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(readMuted);
  const timer = useRef<number | undefined>(undefined);
  const player = useRef<HTMLAudioElement | null>(null);
  const clip = (i: number) => new URL(`${audio}${i + 1}.mp3`, document.baseURI).href;
  const done = index === scenes.length - 1 && !playing && started;

  // Plays the current scene: speaks its caption (if sound is on), then moves on.
  useEffect(() => {
    if (!playing) return;
    const caption = scenes[index].caption;
    const readTime = Math.max(3500, caption.split(" ").length * 380);
    let finished = false;
    const start = Date.now();
    const next = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        if (index < scenes.length - 1) setIndex(index + 1);
        else setPlaying(false);
      }, Math.max(700, (audio && !muted ? 0 : readTime) - (Date.now() - start)));
    };
    if (audio && !muted && player.current) {
      const a = player.current;
      a.onended = next;
      a.onerror = next;
      if (a.src !== clip(index)) a.src = clip(index);
      a.play().catch(next);
      timer.current = window.setTimeout(next, readTime * 3);
    } else if (canSpeak && !muted && !audio) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(caption);
      u.rate = 0.95;
      u.onend = next;
      u.onerror = next;
      speechSynthesis.speak(u);
      // Safety net: some browsers never fire onend.
      timer.current = window.setTimeout(next, readTime * 2);
    } else {
      timer.current = window.setTimeout(next, readTime);
    }
    return () => {
      finished = true;
      clearTimeout(timer.current);
      player.current?.pause();
      if (canSpeak) speechSynthesis.cancel();
    };
  }, [playing, index, muted, scenes, audio]);

  const play = () => {
    // iOS only allows speech that starts from a tap, so prime it here.
    const from = done ? 0 : index;
    if (audio && !muted) {
      // iOS only allows audio that starts from a tap, so start the clip here.
      player.current ??= new Audio();
      player.current.src = clip(from);
      player.current.play().catch(() => {});
    } else if (canSpeak && !muted) speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    if (done) setIndex(0);
    setStarted(true);
    setPlaying(true);
  };

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    try {
      localStorage.setItem(MUTE_KEY, m ? "off" : "on");
    } catch {
      /* setting lasts for this visit */
    }
  };

  return (
    <figure className="overflow-hidden rounded-2xl bg-studio text-studio-ink shadow-[var(--shadow)]" aria-label={`Animation: ${title}`}>
      <div className="relative aspect-video">
        <div key={index} className="absolute inset-0 grid place-items-center p-4 [&>*]:md:scale-150" aria-hidden>
          {started ? scenes[index].art : scenes[0].art}
        </div>
        {!playing && (
          <button onClick={play} className="absolute inset-0 grid place-items-center bg-black/35" aria-label={done ? "Replay animation" : "Play animation"}>
            <span className="grid h-16 w-16 place-items-center rounded-full bg-accent text-accent-ink shadow-lg">
              <Icon name={done ? "reset" : "play"} className="h-7 w-7" />
            </span>
          </button>
        )}
      </div>
      <figcaption className="min-h-16 px-4 pt-3 text-[15px] leading-[22px]" aria-live="polite">
        {started ? scenes[index].caption : `Watch: ${title}`}
      </figcaption>
      <div className="flex items-center gap-2 px-2 pb-2 pt-1">
        <button onClick={playing ? () => setPlaying(false) : play} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label={playing ? "Pause" : done ? "Replay" : "Play"}>
          <Icon name={playing ? "pause" : done ? "reset" : "play"} className="h-5 w-5" />
        </button>
        <span className="flex flex-1 gap-1" role="progressbar" aria-label={`Scene ${index + 1} of ${scenes.length}`} aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={scenes.length}>
          {scenes.map((_, i) => (
            <span key={i} className={`h-1 flex-1 rounded-full ${i < index || (i === index && started) ? "bg-[#a28bff]" : "bg-white/15"}`} />
          ))}
        </span>
        {(canSpeak || audio) && (
          <button onClick={toggleMute} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label={muted ? "Turn narration on" : "Turn narration off"} aria-pressed={!muted}>
            <Icon name={muted ? "mute" : "sound"} className="h-5 w-5" />
          </button>
        )}
      </div>
    </figure>
  );
}
