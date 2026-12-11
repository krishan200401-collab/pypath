import type { CSSProperties } from "react";

/** Time a drawing's entrance: `sec` = seconds into the scene's narration at 1x. The player scales it with speed. */
export const cue = (sec: number, extra?: CSSProperties) => ({ "--d": sec * 1000, ...extra }) as CSSProperties;
