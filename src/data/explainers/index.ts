import type { ReactNode } from "react";

// Each level's animations load only when one of its lessons opens.
const LEVELS: Record<number, () => Promise<{ SCENES: Record<string, ReactNode[]> }>> = {
  1: () => import("./level1"),
};

export const loadScenes = (level: number, lessonId: string) => LEVELS[level]?.().then((m) => m.SCENES[lessonId]);
