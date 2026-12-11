import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "./ui";
import NARRATION from "../data/narration.json";

// A caption is a string, or { text, say } when the voice needs a spoken spelling (for example ".py" said as "dot P Y").
type Caption = string | { text: string; say: string };
type Narration = Record<string, { captions: Caption[]; clips?: { file: string; sec: number }[] }>;
const LINES = NARRATION as Narration;
const textOf = (c: Caption) => (typeof c === "string" ? c : c.text);

const MUTE_KEY = "pypath.narration";
const SPEED_KEY = "pypath.narrationSpeed";
const SPEEDS = [0.75, 1, 1.25, 1.5];
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* setting lasts for this visit */
  }
};

/**
 * A lesson's animated explainer: scenes (drawings) play like a video, with captions and recorded Kokoro narration.
 * Captions and clips come from data/narration.json; scene drawings time their motion with `cue()` (see explain/cue.ts).
 */
export function Explainer({ lessonId, title, scenes }: { lessonId: string; title: string; scenes: ReactNode[] }) {
  const { captions, clips } = LINES[lessonId] ?? { captions: [] };
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(() => read(MUTE_KEY) === "off");
  const [speed, setSpeed] = useState(() => Number(read(SPEED_KEY)) || 1);
  const [audioFailed, setAudioFailed] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);
  const preload = useRef<HTMLAudioElement | null>(null);
  const clip = (i: number) => (clips?.[i] ? new URL(`narration/${lessonId}/${clips[i].file}`, document.baseURI).href : "");
  const voiced = !muted && !audioFailed && !!clips?.[index];
  const done = started && !playing && index === scenes.length - 1;

  // Plays the current scene: its clip (or a reading timer), then moves on.
  useEffect(() => {
    if (!playing) return;
    let timer: number | undefined;
    const advance = () =>
      (timer = window.setTimeout(() => (index < scenes.length - 1 ? setIndex(index + 1) : setPlaying(false)), 600 / speed));
    const readingTime = Math.max(3500, textOf(captions[index]).split(" ").length * 380) / speed;
    if (voiced) {
      const a = (player.current ??= new Audio());
      a.onended = advance;
      a.onerror = () => setAudioFailed(true);
      if (a.src !== clip(index)) a.src = clip(index);
      a.playbackRate = speed;
      a.play().catch(() => setAudioFailed(true));
      if (clip(index + 1)) (preload.current ??= new Audio()).src = clip(index + 1);
    } else timer = window.setTimeout(advance, readingTime);
    return () => {
      clearTimeout(timer);
      player.current?.pause();
    };
  }, [playing, index, voiced, speed, scenes.length]);

  const play = () => {
    const from = done ? 0 : index;
    // iPhones only allow sound that starts from a tap, so start the first clip here.
    if (!muted && !audioFailed && clips?.[from]) {
      const a = (player.current ??= new Audio());
      if (a.src !== clip(from)) a.src = clip(from);
      a.playbackRate = speed;
      a.play().catch(() => setAudioFailed(true));
    }
    if (done) {
      setIndex(0);
      if (player.current) player.current.currentTime = 0;
    }
    setStarted(true);
    setPlaying(true);
  };

  const toggleMute = () => {
    setMuted(!muted);
    save(MUTE_KEY, muted ? "on" : "off");
  };
  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(next);
    save(SPEED_KEY, String(next));
  };

  if (!captions.length) return null;
  const btn = "grid h-11 min-w-11 place-items-center rounded-full px-2 hover:bg-white/10";
  return (
    <figure className="overflow-hidden rounded-2xl bg-studio text-studio-ink shadow-[var(--shadow)]" aria-label={`Animation: ${title}`}>
      <div className={`relative aspect-[4/3] min-[400px]:aspect-video ${started && !playing ? "ex-paused" : ""}`} style={{ "--rate": speed } as CSSProperties}>
        <div key={started ? index : -1} className="absolute inset-0 grid place-items-center p-4 [&>*]:md:scale-150" aria-hidden>
          {scenes[started ? index : 0]}
        </div>
        {!playing && (
          <button onClick={play} className="absolute inset-0 grid place-items-center bg-black/35" aria-label={done ? "Replay animation" : started ? "Resume animation" : "Play animation"}>
            <span className="grid h-16 w-16 place-items-center rounded-full bg-accent text-accent-ink shadow-lg">
              <Icon name={done ? "reset" : "play"} className="h-7 w-7" />
            </span>
          </button>
        )}
      </div>
      <figcaption className="min-h-16 px-4 pt-3 text-[15px] leading-[22px]" aria-live="polite">
        {started ? textOf(captions[index]) : `Watch: ${title}`}
        {audioFailed && !muted && <span className="mt-1 block text-[12px] text-studio-muted">Audio unavailable, showing captions only.</span>}
      </figcaption>
      <div className="flex items-center gap-1 px-2 pb-2 pt-1">
        <button onClick={playing ? () => setPlaying(false) : play} className={btn} aria-label={playing ? "Pause" : done ? "Replay" : "Play"}>
          <Icon name={playing ? "pause" : done ? "reset" : "play"} className="h-5 w-5" />
        </button>
        <span className="mx-1 flex flex-1 gap-1" role="progressbar" aria-label={`Scene ${index + 1} of ${scenes.length}`} aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={scenes.length}>
          {scenes.map((_, i) => (
            <span key={i} className={`h-1 flex-1 rounded-full ${i < index || (i === index && started) ? "bg-[#a28bff]" : "bg-white/15"}`} />
          ))}
        </span>
        <button onClick={cycleSpeed} className={`${btn} font-mono text-[13px]`} aria-label={`Playback speed ${speed} times`}>
          {speed}x
        </button>
        {clips && (
          <button onClick={toggleMute} className={btn} aria-label={muted ? "Turn narration on" : "Turn narration off"} aria-pressed={!muted}>
            <Icon name={muted ? "mute" : "sound"} className="h-5 w-5" />
          </button>
        )}
      </div>
    </figure>
  );
}
