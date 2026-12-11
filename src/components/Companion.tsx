// PyPath's small coding companion: a friendly cursor block. Shown on Home, the Tutor, lesson completion and as the guide in lesson animations.
type Pose = "idle" | "happy" | "thinking" | "point";

export function Companion({ pose = "idle", size = 56 }: { pose?: Pose; size?: number }) {
  return (
    <svg width={size} height={size} viewBox={pose === "point" ? "0 0 66 64" : "0 0 64 64"} aria-hidden className={`flex-none ${pose === "happy" ? "anim-bounce" : ""}`}>
      <defs>
        <linearGradient id="cmp-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b6bff" />
          <stop offset="1" stopColor="#6a45f5" />
        </linearGradient>
      </defs>
      {/* shadow */}
      <ellipse cx="32" cy="59" rx="16" ry="3" fill="currentColor" opacity="0.12" />
      {/* body: a rounded code block */}
      <rect x="10" y="8" width="44" height="46" rx="14" fill="url(#cmp-body)" />
      <rect x="10" y="8" width="44" height="12" rx="6" fill="#fff" opacity="0.12" />
      {/* bracket cheeks */}
      <path d="M17 30l-4 4 4 4M47 30l4 4-4 4" stroke="#ffd166" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* eyes */}
      {pose === "happy" ? (
        <path d="M22 31q3-4 6 0M36 31q3-4 6 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <g className={pose === "idle" ? "blink" : ""} style={{ transformOrigin: "32px 31px" }}>
          <circle cx={pose === "thinking" ? 26 : 25} cy={pose === "thinking" ? 28 : 31} r="3.2" fill="#fff" />
          <circle cx={pose === "thinking" ? 40 : 39} cy={pose === "thinking" ? 28 : 31} r="3.2" fill="#fff" />
        </g>
      )}
      {/* mouth */}
      {pose === "thinking" ? (
        <path d="M28 42h8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      ) : (
        <path d={pose === "happy" ? "M24 39q8 8 16 0" : "M26 40q6 4 12 0"} stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      )}
      {/* pointing arm */}
      {pose === "point" && <path d="M54 34h8" stroke="#8b6bff" strokeWidth="5" strokeLinecap="round" />}
      {/* cursor antenna */}
      <rect x="30" y="1" width="4" height="9" rx="2" fill="#ff7a45" />
    </svg>
  );
}
