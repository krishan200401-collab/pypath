// Achievements are derived from saved progress only; nothing extra is stored except which ones were announced.
import { today, type Progress } from "./progress";

export interface Achievement {
  id: string;
  title: string;
  how: string;
  icon: string;
  earned: (p: Progress) => boolean;
}

/** Longest run of consecutive days with at least one learning action. */
export function longestStreak(p: Progress) {
  let best = 0;
  let run = 0;
  let prev = "";
  for (const day of Object.keys(p.actions).filter((d) => p.actions[d] > 0).sort()) {
    const d = new Date(day + "T12:00:00");
    d.setDate(d.getDate() - 1);
    run = prev === today(d) ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

const exercises = (p: Progress) => Object.values(p.exercises);

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-lesson", title: "First lesson", how: "Complete any lesson.", icon: "learn", earned: (p) => Object.keys(p.lessons).length > 0 },
  { id: "first-exercise", title: "First exercise solved", how: "Solve a code exercise.", icon: "brackets", earned: (p) => exercises(p).some((e) => e.solved) },
  { id: "bounced-back", title: "Bounced back", how: "Solve an exercise after a failed attempt.", icon: "reset", earned: (p) => exercises(p).some((e) => e.solved && e.attempts > 1) },
  { id: "perfect", title: "Perfect score", how: "Get every mastery question right in a lesson.", icon: "star", earned: (p) => Object.values(p.lessons).some((l) => l.mastery >= 1) },
  { id: "streak-3", title: "3-day streak", how: "Learn on 3 days in a row.", icon: "flame", earned: (p) => longestStreak(p) >= 3 },
  { id: "streak-7", title: "7-day streak", how: "Learn on 7 days in a row.", icon: "trophy", earned: (p) => longestStreak(p) >= 7 },
];

const SEEN_KEY = "pypath.achievements.seen";

export function seenAchievements(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function markSeen(id: string) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...seenAchievements(), id])]));
  } catch {
    /* not saved; it may be announced again next visit */
  }
}
