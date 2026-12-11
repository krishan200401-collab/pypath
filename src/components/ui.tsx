import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import type { Difficulty } from "../data/types";

// ---------- Buttons ----------

type Variant = "primary" | "secondary" | "ghost";
const VARIANTS: Record<Variant, string> = {
  // Primary has a darker bottom edge that compresses on press, for a tactile feel.
  primary: "bg-accent text-accent-ink shadow-[inset_0_-3px_0_var(--accent-strong)] hover:brightness-105 active:shadow-[inset_0_-1px_0_var(--accent-strong)] active:translate-y-px",
  secondary: "bg-surface-2 text-ink hover:brightness-[0.97]",
  ghost: "text-accent hover:bg-accent-soft",
};

export function Button({
  variant = "primary",
  block,
  big,
  loading,
  className = "",
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; block?: boolean; big?: boolean; loading?: boolean }) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 text-[15px] leading-5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${big ? "min-h-13" : "min-h-11"} ${VARIANTS[variant]} ${block ? "w-full" : ""} ${className}`}
    >
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
      {children}
    </button>
  );
}

// ---------- Cards ----------

type Tier = "hero" | "standard" | "quiet";
const TIERS: Record<Tier, string> = {
  hero: "rounded-[28px] bg-surface-raised p-5 shadow-[var(--shadow-raised)]",
  standard: "rounded-[20px] bg-surface p-4 shadow-[var(--shadow)]",
  quiet: "rounded-[20px] p-4",
};

export function Card({
  children,
  className = "",
  onClick,
  style,
  tier = "standard",
  label,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  style?: CSSProperties;
  tier?: Tier;
  label?: string;
}) {
  const cls = `block w-full text-left ${TIERS[tier]} ${onClick ? "transition hover:brightness-[0.98] active:scale-[0.99]" : ""} ${className}`;
  return onClick ? (
    <button className={cls} onClick={onClick} style={style} aria-label={label}>
      {children}
    </button>
  ) : (
    <div className={cls} style={style}>
      {children}
    </div>
  );
}

// ---------- Progress ----------

/** Animates from its previous value (0 on first paint) to the new one. */
function useAnimatedValue(target: number) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(target));
    return () => cancelAnimationFrame(id);
  }, [target]);
  return shown;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function ProgressBar({ value, label, className = "", color }: { value: number; label: string; className?: string; color?: string }) {
  const pct = Math.round(clamp01(value) * 100);
  const shown = useAnimatedValue(pct);
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-surface-2 ${className}`} role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${shown}%`, background: color ?? "linear-gradient(90deg, var(--accent), var(--secondary-fill))" }}
      />
    </div>
  );
}

export function ProgressRing({ value, size = 56, stroke = 6, color, label, children }: { value: number; size?: number; stroke?: number; color?: string; label: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const shown = useAnimatedValue(clamp01(value));
  const id = useRef(`g${Math.random().toString(36).slice(2, 8)}`).current;
  return (
    <div className="relative inline-grid flex-none place-items-center" style={{ width: size, height: size }} role="progressbar" aria-label={label} aria-valuenow={Math.round(clamp01(value) * 100)} aria-valuemin={0} aria-valuemax={100}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor={color ?? "var(--accent)"} />
            <stop offset="1" stopColor={color ?? "var(--secondary-fill)"} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - shown)}
          style={{ transition: "stroke-dashoffset 800ms var(--ease-out)" }}
        />
      </svg>
      {children && <div className="absolute inset-0 grid place-items-center">{children}</div>}
    </div>
  );
}

// ---------- Text, badges, tiles ----------

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-8 flex items-center justify-between gap-3">
      <h2 className="t-section">{children}</h2>
      {action}
    </div>
  );
}

type Tone = "neutral" | "accent" | "success" | "danger" | "secondary" | "warning";
const TONES: Record<Tone, string> = {
  neutral: "bg-surface-2 text-muted",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  secondary: "bg-secondary-soft text-secondary",
  warning: "bg-warning-soft text-warning",
};

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  return <span className={`t-label inline-flex flex-none items-center gap-1 rounded-full px-2.5 py-1 ${TONES[tone]}`}>{children}</span>;
}

const DIFFICULTY_TONE: Record<Difficulty, Tone> = { Easy: "success", Medium: "warning", Hard: "secondary", Expert: "accent" };
export const DifficultyBadge = ({ level }: { level: Difficulty }) => <Pill tone={DIFFICULTY_TONE[level]}>{level}</Pill>;

/** A soft-tinted rounded tile holding an icon, in a given colour. */
export function IconTile({ name, color = "var(--accent)", size = 40 }: { name: string; color?: string; size?: number }) {
  return (
    <span
      className="grid flex-none place-items-center rounded-xl"
      style={{ width: size, height: size, color, background: `color-mix(in oklab, ${color} 16%, transparent)` }}
      aria-hidden
    >
      <Icon name={name} className={size >= 40 ? "h-5 w-5" : "h-4 w-4"} />
    </span>
  );
}

export const levelColor = (level: number) => `var(--lv${level})`;

export function CodeBlock({ code, highlightLine }: { code: string; highlightLine?: number }) {
  return (
    <pre className="overflow-x-auto rounded-2xl bg-studio p-4 font-mono text-[14px] leading-[22px] text-studio-ink">
      {code.split("\n").map((line, i) => (
        <span key={i} className={`-mx-4 block px-4 transition-colors ${highlightLine === i ? "bg-white/10" : highlightLine !== undefined ? "opacity-50" : ""}`}>
          {line || " "}
        </span>
      ))}
    </pre>
  );
}

// ---------- Icons ----------

const PATHS: Record<string, string> = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  learn: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5",
  practice: "m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  tutor: "M21 12a8 8 0 0 1-11.7 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
  profile: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM3.5 21a8.5 8.5 0 0 1 17 0",
  back: "M15 5l-7 7 7 7",
  close: "M6 6l12 12M18 6 6 18",
  check: "M5 12.5l4.5 4.5L19 7.5",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z",
  play: "M7 4.5v15l12-7.5z",
  flame: "M12 22c4 0 7-2.7 7-7 0-4.5-4-7-5-12-2 3-3 4.5-3 7-1.5-1-2-2.5-2-4C6 8 5 11 5 15c0 4.3 3 7 7 7z",
  chevron: "M9 5l7 7-7 7",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  reset: "M4 4v6h6M4.5 15a8 8 0 1 0 1.9-8.3L4 10",
  send: "M4 12h15M13 6l6 6-6 6",
  trophy: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3.5 3.5 0 0 0 3.8 4M16 6h3.5a3.5 3.5 0 0 1-3.8 4M12 13v4M8.5 21h7M10 17h4l.5 4h-5z",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  bolt: "M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z",
  sparkle: "M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
  keyboard: "M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10",
  terminal: "M3 5h18v14H3zM7 9l3 3-3 3M13 15h4",
  brackets: "M8 4H6a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-2",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  question: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  alert: "M12 3l9.5 17h-19zM12 10v4M12 17.5h.01",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1.5v2M12 20.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1.5 12h2M20.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z",
  sound: "M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12",
  pause: "M8 5v14M16 5v14",
  mute: "M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5",
};

export function Icon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const solid = name === "play";
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={solid ? 0 : 1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={PATHS[name]} fill={solid ? "currentColor" : "none"} />
    </svg>
  );
}

// ---------- Layout ----------

export function TopBar({ title, onBack, backIcon = "back", right }: { title: ReactNode; onBack?: () => void; backIcon?: "back" | "close"; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 -mx-5 mb-4 flex min-h-14 items-center gap-2 bg-bg/90 px-3 backdrop-blur md:-mx-8 md:px-6">
      {onBack && (
        <button onClick={onBack} className="grid h-11 w-11 place-items-center rounded-xl hover:bg-surface-2" aria-label={backIcon === "close" ? "Close" : "Back"}>
          <Icon name={backIcon} />
        </button>
      )}
      <h1 className={`t-section flex-1 truncate ${onBack ? "" : "pl-2"}`}>{title}</h1>
      {right}
    </header>
  );
}

export const fmtMinutes = (s: number) => (s < 3600 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);

/** A number that counts up from 0 when it first appears. */
export function CountUp({ value, ms = 700 }: { value: number; ms?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || value === 0) return setN(value);
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      setN(Math.round(value * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{n}</>;
}
