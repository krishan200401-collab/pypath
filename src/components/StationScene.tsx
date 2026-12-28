import type { StationSystem } from "../data/types";
import { Icon } from "./ui";

const STATUS: { id: StationSystem; name: string; on: string; off: string }[] = [
  { id: "lights", name: "Lights", on: "on", off: "off" },
  { id: "air", name: "Air", on: "on", off: "off" },
  { id: "doors", name: "Doors", on: "open", off: "closed" },
];

const STARS = [[38, 42], [60, 34], [82, 48], [52, 66], [104, 38], [96, 82], [40, 88], [70, 92]];

/** The station's main room. Systems in `on` are running; `alert` shows that the last instruction went wrong. */
export function StationScene({ on, alert }: { on: StationSystem[]; alert?: boolean }) {
  const lights = on.includes("lights");
  const air = on.includes("air");
  const doors = on.includes("doors");
  const ease = "transition-all duration-500";
  return (
    <div className="overflow-hidden rounded-2xl bg-studio text-studio-ink">
      <svg viewBox="0 0 360 160" className="block w-full" aria-hidden>
        <defs>
          <clipPath id="st-door">
            <rect x="258" y="44" width="68" height="92" rx="6" />
          </clipPath>
          <clipPath id="st-window">
            <rect x="26" y="26" width="98" height="78" rx="16" />
          </clipPath>
        </defs>
        {/* room */}
        <rect width="360" height="160" fill="#4a4170" />
        <path d="M0 136h360v24H0z" fill="#342d52" />
        <path d="M0 14h360M142 14v122M238 14v122" stroke="#5a5085" strokeWidth="2" />
        {/* vent */}
        <rect x="160" y="40" width="60" height="60" rx="12" fill="#342d52" />
        <circle cx="190" cy="70" r="23" fill="#1f1b2c" />
        <g className={air ? "animate-spin" : ""} style={{ transformOrigin: "190px 70px" }} fill="#a59fbd">
          {[0, 120, 240].map((a) => (
            <path key={a} d="M190 70c-9-6-9-16 0-20 8 6 7 14 0 20z" transform={`rotate(${a} 190 70)`} />
          ))}
          <circle cx="190" cy="70" r="3.5" />
        </g>
        <path d="M172 110q5 5 0 10t0 10M190 110q5 5 0 10t0 10M208 110q5 5 0 10t0 10" stroke="#7cc4ff" strokeWidth="3" strokeLinecap="round" fill="none" className={ease} opacity={air ? 1 : 0} />
        {/* door */}
        <rect x="250" y="36" width="84" height="100" rx="10" fill="#241f38" />
        <g clipPath="url(#st-door)">
          <rect x="258" y="44" width="68" height="92" fill="#ffd9a0" />
          <path d="M258 136l22-26h24l22 26z" fill="#e0a85c" />
          <rect x="280" y="64" width="24" height="46" fill="#fff0d6" />
          <g className={ease} style={{ transform: doors ? "translateX(-32px)" : undefined }}>
            <rect x="258" y="44" width="34" height="92" fill="#8b80b8" />
            <path d="M288 80v20" stroke="#4a4170" strokeWidth="3" strokeLinecap="round" />
          </g>
          <g className={ease} style={{ transform: doors ? "translateX(32px)" : undefined }}>
            <rect x="292" y="44" width="34" height="92" fill="#8b80b8" />
            <path d="M296 80v20" stroke="#4a4170" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
        {/* darkness covers the room until the lights are on */}
        <rect width="360" height="160" fill="#0d0a18" className={ease} opacity={lights ? 0 : 0.72} />
        {/* ceiling lights */}
        {[40, 160, 262].map((x) => (
          <g key={x}>
            <path d={`M${x} 14h60l14 60h-88z`} fill="#ffe9b8" className={ease} opacity={lights ? 0.14 : 0} />
            <rect x={x} y="8" width="60" height="7" rx="3.5" className={ease} fill={lights ? "#ffe9b8" : "#3a3356"} />
          </g>
        ))}
        {/* window: space is visible even when the room is dark */}
        <rect x="20" y="20" width="110" height="90" rx="21" fill="#2c2640" />
        <g clipPath="url(#st-window)">
          <rect x="26" y="26" width="98" height="78" fill="#0d0a18" />
          {STARS.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" fill="#fff" />
          ))}
          <circle cx="112" cy="100" r="30" fill="#2e90fa" />
          <path d="M88 92q14-8 24 0t20-4M92 104q12-6 22 2" stroke="#7ee0b4" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
        {alert && <rect width="360" height="160" fill="#ff4d55" opacity="0.35" className="anim-pulse" />}
      </svg>
      <ul className="flex justify-between gap-2 bg-studio-2 px-3 py-2 text-[13px] leading-5" role="status" aria-label="Station status">
        {STATUS.map((s) => {
          const running = on.includes(s.id);
          return (
            <li key={s.id} className={`flex items-center gap-1.5 ${running ? "text-[#7ee0b4]" : "text-studio-muted"}`}>
              <Icon name={running ? "check" : "close"} className="h-3.5 w-3.5" />
              {s.name} {running ? s.on : s.off}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
