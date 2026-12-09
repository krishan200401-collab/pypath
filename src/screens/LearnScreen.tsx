import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LEVELS } from "../data/curriculum";
import { LESSONS } from "../data/lessons";
import { Icon, ProgressRing, TopBar, levelColor } from "../components/ui";
import { isLevelUnlocked, isTopicUnlocked, nextTopic, useProgress } from "../lib/progress";
import type { Navigate } from "../App";

// Levels whose colour is light enough to need dark text on a solid fill.
const DARK_TEXT = new Set([2, 3, 4, 5, 6, 7]);

/** Read a small "already seen" list once, then store the current one. Kept outside progress data. */
function useSeenOnce(key: string, current: string[]) {
  const [before] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "null") as string[] | null;
    } catch {
      return null;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(current));
    } catch {
      /* ignore */
    }
  }, [key, current.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  return before;
}

export function LearnScreen({ go }: { go: Navigate }) {
  const p = useProgress();
  const next = nextTopic(p);
  const currentRef = useRef<HTMLLIElement>(null);
  const unlockedLevels = LEVELS.filter((l) => isLevelUnlocked(p, l.id)).map((l) => String(l.id));
  const seenLevels = useSeenOnce("pypath.seenLevels", unlockedLevels);
  const seenNext = useSeenOnce("pypath.seenNextLesson", [next.id]);
  const anyDone = Object.keys(p.lessons).length > 0;

  useEffect(() => {
    if (anyDone) currentRef.current?.scrollIntoView({ block: "center" });
  }, [anyDone]);

  return (
    <div className="mx-auto max-w-2xl pb-6">
      <TopBar title="Learn" />
      <p className="t-support mb-6 text-muted">Eight levels, from your first line of code to real applications. Finish a lesson to unlock the next. Completed lessons stay open to revisit.</p>
      <div className="space-y-6">
        {LEVELS.map((lvl) => {
          const unlocked = isLevelUnlocked(p, lvl.id);
          const done = lvl.topics.filter((t) => p.lessons[t.id]).length;
          const color = levelColor(lvl.id);
          const justUnlocked = unlocked && lvl.id > 1 && seenLevels !== null && !seenLevels.includes(String(lvl.id));
          const badge = (
            <span
              className={`grid h-11 w-11 flex-none place-items-center rounded-2xl font-[family-name:var(--font-display)] text-[18px] font-bold ${justUnlocked ? "anim-pop anim-glow" : ""} ${unlocked ? "" : "bg-surface-2"}`}
              style={unlocked ? { background: color, color: DARK_TEXT.has(lvl.id) ? "#1b1631" : "#fff" } : undefined}
            >
              {unlocked ? lvl.id : <Icon name="lock" className="h-5 w-5 text-muted" />}
            </span>
          );

          if (!unlocked) {
            return (
              <section key={lvl.id} aria-label={`Level ${lvl.id}, locked`} className="flex items-start gap-4 rounded-[20px] border border-dashed border-line p-4">
                {badge}
                <div>
                  <p className="t-label text-muted">Level {lvl.id} · Locked</p>
                  <h2 className="t-card mt-0.5">{lvl.title}</h2>
                  <p className="t-support mt-1 text-muted">
                    Finish Level {lvl.id - 1} to unlock. {lvl.topics.length} lessons, including {lvl.topics.slice(0, 3).map((t) => t.title).join(", ")}.
                  </p>
                </div>
              </section>
            );
          }

          return (
            <section key={lvl.id} aria-label={`Level ${lvl.id}`} className="overflow-hidden rounded-[20px] bg-surface shadow-[var(--shadow)]">
              <header className="flex items-center gap-3 p-4" style={{ background: `color-mix(in oklab, ${color} 10%, transparent)` }}>
                {badge}
                <div className="flex-1">
                  <p className="t-label text-muted">Level {lvl.id}</p>
                  <h2 className="t-card">{lvl.title}</h2>
                </div>
                <ProgressRing value={done / lvl.topics.length} size={44} stroke={5} color={color} label={`Level ${lvl.id} progress`}>
                  <span className="text-[12px] font-semibold">
                    {done}/{lvl.topics.length}
                  </span>
                </ProgressRing>
              </header>
              <ol className="relative px-4 py-2">
                {lvl.topics.map((t, i) => {
                  const open = isTopicUnlocked(p, t.id);
                  const result = p.lessons[t.id];
                  const current = t.id === next.id;
                  const glow = current && anyDone && seenNext !== null && !seenNext.includes(t.id);
                  const last = i === lvl.topics.length - 1;
                  const sub = result ? (result.mastery >= 1 ? "Mastered" : "Completed") : current ? (LESSONS[t.id] ? `Up next · ${LESSONS[t.id].minutes} min` : "Up next · coming soon") : open ? "Open" : "";
                  return (
                    <li key={t.id} ref={current ? currentRef : undefined} className="anim-stagger relative" style={{ "--i": Math.min(i, 10) } as CSSProperties}>
                      {!last && <span className="absolute left-[22px] top-10 h-[calc(100%-24px)] w-0.5 rounded-full" style={{ background: result ? color : "var(--line)" }} aria-hidden />}
                      <button disabled={!open} onClick={() => go(`lesson-${t.id}`)} className="flex min-h-14 w-full items-center gap-3 rounded-xl py-2 pl-1 pr-2 text-left transition hover:bg-surface-2 disabled:hover:bg-transparent">
                        <span
                          className={`relative grid h-9 w-9 flex-none place-items-center rounded-full text-[13px] font-semibold ${glow ? "anim-glow" : ""} ${
                            result ? "bg-success text-accent-ink" : current ? "" : open ? "border-2 bg-surface" : "bg-surface-2 text-muted"
                          }`}
                          style={current && !result ? { background: color, color: DARK_TEXT.has(lvl.id) ? "#1b1631" : "#fff", boxShadow: `0 0 0 5px color-mix(in oklab, ${color} 22%, transparent)` } : open && !result ? { borderColor: color } : undefined}
                        >
                          {result ? <Icon name="check" className="h-4 w-4" /> : open ? i + 1 : <Icon name="lock" className="h-4 w-4" />}
                          {result && result.mastery >= 1 && (
                            <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-secondary-fill text-[#1b1631]">
                              <Icon name="star" className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </span>
                        <span className={`flex-1 ${open ? "" : "text-muted"}`}>
                          <span className={`block ${current ? "t-card" : "t-body font-medium"}`}>{t.title}</span>
                          {sub && <span className={`t-label block ${current ? "text-accent" : "text-muted"}`}>{sub}</span>}
                        </span>
                        {open && <Icon name="chevron" className="h-4 w-4 text-muted" />}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
