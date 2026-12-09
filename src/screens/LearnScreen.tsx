import { useEffect, useState, type CSSProperties } from "react";
import { LEVELS } from "../data/curriculum";
import { LESSONS } from "../data/lessons";
import { Icon, ProgressBar, TopBar } from "../components/ui";
import { isLevelUnlocked, isTopicUnlocked, nextTopic, useProgress } from "../lib/progress";
import type { Navigate } from "../App";

export function LearnScreen({ go }: { go: Navigate }) {
  const p = useProgress();
  const next = nextTopic(p);
  // Glow once on a lesson the learner hasn't seen unlocked before.
  const [glowId] = useState(() => {
    try {
      return localStorage.getItem("pypath.seenNext") !== next.id && Object.keys(p.lessons).length > 0 ? next.id : "";
    } catch {
      return "";
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("pypath.seenNext", next.id);
    } catch {
      /* ignore */
    }
  }, [next.id]);
  return (
    <div className="mx-auto max-w-2xl pb-6">
      <TopBar title="Learn" />
      <p className="mb-6 text-[15px] text-muted">Eight levels from your first line of code to real applications. Finish a lesson to unlock the next one. Completed lessons stay open to revisit.</p>
      <div className="space-y-8">
        {LEVELS.map((lvl) => {
          const unlocked = isLevelUnlocked(p, lvl.id);
          const done = lvl.topics.filter((t) => p.lessons[t.id]).length;
          return (
            <section key={lvl.id} aria-label={`Level ${lvl.id}`}>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[13px] font-medium text-accent">Level {lvl.id}</p>
                  <h2 className="text-[20px] font-semibold">{lvl.title}</h2>
                </div>
                <span className="flex-none text-[13px] text-muted">
                  {unlocked ? `${done}/${lvl.topics.length}` : <span className="flex items-center gap-1"><Icon name="lock" className="h-4 w-4" /> Locked</span>}
                </span>
              </div>
              {unlocked && <ProgressBar value={done / lvl.topics.length} label={`Level ${lvl.id} progress`} className="mb-3" />}
              {unlocked ? (
                <ol className="overflow-hidden rounded-2xl bg-surface">
                  {lvl.topics.map((t, i) => {
                    const open = isTopicUnlocked(p, t.id);
                    const complete = !!p.lessons[t.id];
                    const current = t.id === next.id;
                    return (
                      <li key={t.id} className={`anim-stagger ${i ? "border-t border-line" : ""}`} style={{ "--i": Math.min(i, 10) } as CSSProperties}>
                        <button disabled={!open} onClick={() => go(`lesson-${t.id}`)} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-surface-2 disabled:hover:bg-transparent">
                          <span className={`grid h-8 w-8 flex-none place-items-center rounded-full text-[13px] font-semibold ${t.id === glowId ? "anim-glow" : ""} ${complete ? "bg-success-soft text-success" : current ? "bg-accent text-accent-ink" : "bg-surface-2 text-muted"}`}>
                            {complete ? <Icon name="check" className="h-4 w-4" /> : open ? i + 1 : <Icon name="lock" className="h-4 w-4" />}
                          </span>
                          <span className={`flex-1 ${open ? "" : "text-muted"}`}>
                            <span className="block font-medium">{t.title}</span>
                            {current && <span className="text-[13px] text-accent">{LESSONS[t.id] ? `Up next · ${LESSONS[t.id].minutes} min` : "Up next · coming soon"}</span>}
                          </span>
                          {open && <Icon name="chevron" className="h-4 w-4 text-muted" />}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="rounded-2xl bg-surface p-4 text-[14px] text-muted">
                  {lvl.topics.length} lessons: {lvl.topics.slice(0, 4).map((t) => t.title).join(", ")} and more. Complete Level {lvl.id - 1} to unlock.
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
