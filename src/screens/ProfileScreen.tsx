import { useState } from "react";
import { LEVELS, ALL_TOPICS } from "../data/curriculum";
import { LESSONS } from "../data/lessons";
import { Card, CountUp, Icon, IconTile, Pill, ProgressRing, SectionTitle, TopBar, fmtMinutes, levelColor } from "../components/ui";
import { ACHIEVEMENTS, longestStreak } from "../lib/achievements";
import { isSoundOn, setSoundOn, sounds } from "../lib/fx";
import { canPersist, nextTopic, stats, today, useProgress } from "../lib/progress";
import { getTheme, setTheme, type ThemeChoice } from "../lib/theme";

const DARK_TEXT = new Set([2, 3, 4, 5, 6, 7]);
const THEMES: { id: ThemeChoice; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

export function ProfileScreen() {
  const p = useProgress();
  const s = stats(p);
  const level = LEVELS[nextTopic(p).level - 1];
  const best = longestStreak(p);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { label: d.toLocaleDateString(undefined, { weekday: "short" }), secs: p.time[today(d)] ?? 0 };
  });
  const max = Math.max(60, ...week.map((w) => w.secs));
  const completed = ALL_TOPICS.filter((t) => p.lessons[t.id] && LESSONS[t.id]);
  const [sound, setSound] = useState(isSoundOn());
  const [theme, setThemeChoice] = useState(getTheme());
  const color = levelColor(level.id);

  return (
    <div className="mx-auto max-w-2xl pb-6">
      <TopBar title="Profile" />
      <Card tier="hero" className="flex items-center gap-4">
        <span className="t-stat grid h-14 w-14 flex-none place-items-center rounded-2xl font-display" style={{ background: color, color: DARK_TEXT.has(level.id) ? "#1b1631" : "#fff" }}>
          {level.id}
        </span>
        <div className="min-w-0 flex-1">
          <p className="t-label text-muted">Current level</p>
          <p className="t-section mt-0.5 font-display">{level.title}</p>
        </div>
        <ProgressRing value={s.overall} size={64} label="Curriculum completion">
          <span className="t-label">{Math.round(s.overall * 100)}%</span>
        </ProgressRing>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {(
          [
            ["clock", "var(--accent)", "Learning time", fmtMinutes(s.totalSeconds)],
            ["brackets", "var(--lv5)", "Exercises solved", s.exercisesSolved],
            ["star", "var(--warning)", "Lessons mastered", s.mastered],
            ["flame", "var(--secondary)", "Day streak", s.streak],
          ] as const
        ).map(([icon, c, label, v]) => (
          <Card key={label} className="p-4!">
            <IconTile name={icon} color={c} size={32} />
            <p className="t-stat mt-3 font-display">{typeof v === "number" ? <CountUp value={v} /> : v}</p>
            <p className="t-support text-muted">{label}{label === "Day streak" && best > 0 ? ` · best ${best}` : ""}</p>
          </Card>
        ))}
      </div>

      <SectionTitle>This week</SectionTitle>
      <Card>
        <div className="flex h-32 items-end gap-2" role="img" aria-label={`Minutes learned per day this week: ${week.map((w) => `${w.label} ${Math.round(w.secs / 60)}`).join(", ")}`}>
          {week.map((w, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-[12px] text-muted">{w.secs >= 60 ? Math.round(w.secs / 60) : ""}</span>
              <div className={`w-full max-w-8 rounded-md ${i === 6 ? "bg-accent" : "bg-accent/35"}`} style={{ height: `${Math.max(4, (w.secs / max) * 100)}%` }} />
              <span className={`text-[12px] ${i === 6 ? "font-semibold text-accent" : "text-muted"}`}>{i === 6 ? "Today" : w.label}</span>
            </div>
          ))}
        </div>
        <p className="t-support mt-3 text-muted">Minutes of active learning per day.</p>
      </Card>

      <SectionTitle>Achievements</SectionTitle>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {ACHIEVEMENTS.map((a) => {
          const got = a.earned(p);
          return (
            <Card key={a.id} tier={got ? "standard" : "quiet"} className={`p-4! ${got ? "" : "opacity-70"}`}>
              <IconTile name={got ? a.icon : "lock"} color={got ? "var(--warning)" : "var(--muted)"} size={36} />
              <p className="t-support mt-3 font-semibold">{a.title}</p>
              <p className="t-label mt-0.5 text-muted">{got ? "Unlocked" : a.how}</p>
            </Card>
          );
        })}
      </div>

      <SectionTitle>Completed lessons</SectionTitle>
      {completed.length === 0 ? (
        <Card tier="quiet">
          <p className="t-support text-muted">Lessons you finish will be listed here.</p>
        </Card>
      ) : (
        <Card className="divide-y divide-line py-1!">
          {completed.map((t) => (
            <div key={t.id} className="flex min-h-12 items-center gap-3 py-2">
              <Icon name="check" className="h-4 w-4 text-success" />
              <span className="t-support flex-1">{LESSONS[t.id].title}</span>
              {p.lessons[t.id].mastery >= 1 ? <Pill tone="warning">Mastered</Pill> : <Pill tone="success">Completed</Pill>}
            </div>
          ))}
        </Card>
      )}

      <SectionTitle>Settings</SectionTitle>
      <Card className="space-y-4">
        <div>
          <p className="t-card">Theme</p>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1" role="radiogroup" aria-label="Theme">
            {THEMES.map((t) => (
              <button
                key={t.id}
                role="radio"
                aria-checked={theme === t.id}
                onClick={() => {
                  setTheme(t.id);
                  setThemeChoice(t.id);
                }}
                className={`t-support min-h-10 rounded-lg font-medium transition ${theme === t.id ? "bg-surface-raised text-ink shadow-[var(--shadow)]" : "text-muted hover:text-ink"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4">
          <span>
            <span className="t-card block">Sound effects</span>
            <span className="t-support block text-muted">Short sounds for answers and finished lessons</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={sound}
            onChange={(e) => {
              setSoundOn(e.target.checked);
              setSound(e.target.checked);
              if (e.target.checked) sounds.correct();
            }}
            className="peer sr-only"
          />
          <span aria-hidden className="relative h-7 w-12 flex-none rounded-full bg-surface-2 transition peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
        </label>
      </Card>

      <p className="t-support mt-6 text-muted">
        {canPersist() ? "Your progress is saved in this browser on this device." : "Progress can't be saved in this browser, so it will be lost when you close the page."} Projects arrive in a later update.
      </p>
    </div>
  );
}
