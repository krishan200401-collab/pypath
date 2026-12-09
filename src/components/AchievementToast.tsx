import { useEffect, useState } from "react";
import { ACHIEVEMENTS, markSeen, seenAchievements } from "../lib/achievements";
import { sounds } from "../lib/fx";
import { useProgress } from "../lib/progress";
import { IconTile } from "./ui";

/** Announces each newly earned achievement once, one at a time. */
export function AchievementToast() {
  const p = useProgress();
  const [seen, setSeen] = useState(seenAchievements);
  const next = ACHIEVEMENTS.find((a) => !seen.includes(a.id) && a.earned(p));

  useEffect(() => {
    if (!next) return;
    sounds.achievement();
    const t = setTimeout(() => {
      markSeen(next.id);
      setSeen(seenAchievements());
    }, 3500);
    return () => clearTimeout(t);
  }, [next]);

  if (!next) return null;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-50 flex justify-center px-4">
      <div key={next.id} className="anim-toast flex items-center gap-3 rounded-2xl bg-surface-raised px-4 py-3 shadow-[var(--shadow-raised)]">
        <IconTile name={next.icon} color="var(--warning)" size={40} />
        <div>
          <p className="t-label text-muted">Achievement unlocked</p>
          <p className="t-card">{next.title}</p>
        </div>
      </div>
    </div>
  );
}
