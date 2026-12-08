import { LEVELS } from "../data/curriculum";
import { ProgressBar, SectionTitle, TopBar, fmtMinutes } from "../components/ui";
import { canPersist, nextTopic, stats, today, useProgress } from "../lib/progress";

export function ProfileScreen() {
  const p = useProgress();
  const s = stats(p);
  const level = LEVELS[nextTopic(p).level - 1];
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { label: d.toLocaleDateString(undefined, { weekday: "short" }), secs: p.time[today(d)] ?? 0 };
  });
  const max = Math.max(60, ...week.map((w) => w.secs));

  return (
    <div className="mx-auto max-w-2xl pb-6">
      <TopBar title="Profile" />
      <div className="rounded-2xl bg-surface p-5">
        <p className="text-[13px] text-muted">Current level</p>
        <p className="mt-1 text-[22px] font-semibold">
          Level {level.id} · {level.title}
        </p>
        <div className="mb-2 mt-4 flex justify-between text-[14px]">
          <span>Curriculum completion</span>
          <span className="text-muted">{Math.round(s.overall * 100)}%</span>
        </div>
        <ProgressBar value={s.overall} label="Curriculum completion" />
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        {[
          ["Learning time", fmtMinutes(s.totalSeconds)],
          ["Exercises solved", s.exercisesSolved],
          ["Skills mastered", s.mastered],
          ["Day streak", s.streak],
        ].map(([label, v]) => (
          <div key={label} className="rounded-2xl bg-surface p-4">
            <p className="text-[22px] font-bold">{v}</p>
            <p className="text-[13px] text-muted">{label}</p>
          </div>
        ))}
      </div>

      <SectionTitle>This week</SectionTitle>
      <div className="rounded-2xl bg-surface p-5">
        <div className="flex h-32 items-end gap-2" role="img" aria-label={`Minutes learned per day this week: ${week.map((w) => `${w.label} ${Math.round(w.secs / 60)}`).join(", ")}`}>
          {week.map((w, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-[11px] text-muted">{w.secs >= 60 ? Math.round(w.secs / 60) : ""}</span>
              <div className={`w-full max-w-8 rounded-md ${i === 6 ? "bg-accent" : "bg-accent/40"}`} style={{ height: `${Math.max(4, (w.secs / max) * 100)}%` }} />
              <span className="text-[12px] text-muted">{w.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px] text-muted">Minutes of active learning per day.</p>
      </div>

      <p className="mt-6 text-[13px] text-muted">
        {canPersist() ? "Your progress is saved in this browser on this device." : "Progress can't be saved in this browser, so it will be lost when you close the page."} Achievements and projects arrive in a later update.
      </p>
    </div>
  );
}
