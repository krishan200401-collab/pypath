import { useState, type CSSProperties } from "react";
import { LEVELS } from "../data/curriculum";
import { LESSONS } from "../data/lessons";
import { Button, Card, CountUp, Icon, IconTile, ProgressBar, ProgressRing, SectionTitle, levelColor } from "../components/ui";
import { Companion } from "../components/Companion";
import { availableExercises, lastCompleted, nextTopic, stats, useProgress } from "../lib/progress";
import type { Navigate } from "../App";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

/** True once, when the streak is higher than the last time Home was shown. */
function useStreakGrew(streak: number) {
  const [grew] = useState(() => {
    try {
      const prev = Number(localStorage.getItem("pypath.seenStreak") ?? 0);
      localStorage.setItem("pypath.seenStreak", String(streak));
      return streak > prev;
    } catch {
      return false;
    }
  });
  return grew;
}

export function HomeScreen({ go }: { go: Navigate }) {
  const p = useProgress();
  const s = stats(p);
  const next = nextTopic(p);
  const level = LEVELS[next.level - 1];
  const levelDone = level.topics.filter((t) => p.lessons[t.id]).length;
  const lessonNo = level.topics.findIndex((t) => t.id === next.id) + 1;
  const last = lastCompleted(p);
  const todayMin = Math.min(p.dailyGoalMinutes, Math.floor(s.todaySeconds / 60));
  const exercises = availableExercises(p);
  const openEx = exercises.find((e) => !p.exercises[e.exercise.id]?.solved) ?? exercises[0];
  const revision = p.mistakes.length ? LESSONS[p.mistakes[p.mistakes.length - 1].lessonId] : last && LESSONS[last.id];
  const challenge = [...exercises].reverse().find((e) => p.lessons[e.lesson.id]);
  const mistakeCount = new Set(p.mistakes.map((m) => m.ref)).size;
  const streakGrew = useStreakGrew(s.streak);
  const color = levelColor(level.id);

  const plan = [
    { label: "New lesson", icon: "bulb", color: "var(--lv1)", title: next.title, to: `lesson-${next.id}` },
    { label: "Coding exercise", icon: "keyboard", color: "var(--lv3)", title: openEx?.exercise.title, to: openEx && `exercise-${openEx.exercise.id}` },
    { label: "Revision", icon: "reset", color: "var(--lv4)", title: revision && `Review "${revision.title}"`, to: revision && `lesson-${revision.id}` },
    { label: "Challenge", icon: "target", color: "var(--lv2)", title: challenge && `"${challenge.exercise.title}" without hints`, to: challenge && `exercise-${challenge.exercise.id}` },
  ];

  const quick = [
    { label: "Ask tutor", icon: "tutor", to: "tutor" },
    { label: "Playground", icon: "terminal", to: "playground" },
    { label: "Practice", icon: "practice", to: "practice" },
    { label: "Mistakes", icon: "reset", to: "mistakes", badge: mistakeCount },
  ];

  return (
    <div className="mx-auto max-w-3xl pb-6">
      <header className="flex items-start justify-between gap-4 pt-6">
        <div>
          <p className="t-support text-muted">{greeting()}</p>
          <h1 className="t-display mt-1">Ready to code?</h1>
        </div>
        <Companion size={60} />
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="t-label inline-flex min-h-9 items-center gap-1.5 rounded-full bg-secondary-soft px-3 text-secondary">
          <span className={streakGrew && s.streak > 0 ? "anim-flicker inline-flex" : "inline-flex"}>
            <Icon name="flame" className="h-4 w-4" />
          </span>
          {s.streak} day streak
        </span>
        <span className="t-label inline-flex min-h-9 items-center gap-2 rounded-full bg-surface pl-1 pr-3 shadow-[var(--shadow)]">
          <ProgressRing value={todayMin / p.dailyGoalMinutes} size={28} stroke={4} label="Daily goal progress" />
          {todayMin} / {p.dailyGoalMinutes} min today
        </span>
      </div>

      <Card tier="hero" className="relative mt-5 overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-20 blur-2xl" style={{ background: color }} />
        <div className="relative flex items-start gap-4">
          <div className="flex-1">
            <span className="t-label inline-flex items-center gap-1.5 text-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: color }} />
              Level {level.id} · {level.title}
            </span>
            <p className="t-title mt-2">{next.title}</p>
            <p className="t-support mt-1 text-muted">
              Lesson {lessonNo} of {level.topics.length}
              {LESSONS[next.id] ? ` · ${LESSONS[next.id].minutes} min` : " · coming soon"}
            </p>
          </div>
          <ProgressRing value={levelDone / level.topics.length} size={60} label={`Level ${level.id} progress`} color={color}>
            <span className="t-label">{Math.round((levelDone / level.topics.length) * 100)}%</span>
          </ProgressRing>
        </div>
        <Button big block className="relative mt-5" onClick={() => go(`lesson-${next.id}`)}>
          {last ? "Continue learning" : "Start learning"} <Icon name="chevron" className="h-4 w-4" />
        </Button>
      </Card>

      <SectionTitle>Today's plan</SectionTitle>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {plan.map((item, i) => (
          <Card
            key={item.label}
            onClick={item.to ? () => go(item.to!) : undefined}
            style={{ "--i": i } as CSSProperties}
            className={`anim-stagger flex h-full flex-col gap-3 ${item.to ? "" : "opacity-60"}`}
          >
            <IconTile name={item.to ? item.icon : "lock"} color={item.to ? item.color : "var(--muted)"} />
            <span>
              <span className="t-label block text-muted">{item.label}</span>
              <span className="t-card mt-1 line-clamp-2 block">{item.title ?? "Unlocks after your first lesson"}</span>
            </span>
          </Card>
        ))}
      </div>

      <SectionTitle>Your journey</SectionTitle>
      <Card onClick={() => go("profile")} label="Open your profile">
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            ["Lessons", s.lessonsDone],
            ["Exercises", s.exercisesSolved],
            ["Mastered", s.mastered],
          ].map(([label, v]) => (
            <div key={label}>
              <p className="t-stat">
                <CountUp value={v as number} />
              </p>
              <p className="t-label text-muted">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={s.overall} label="Curriculum progress" />
          <span className="t-label flex-none text-muted">{Math.round(s.overall * 100)}% of course</span>
        </div>
      </Card>

      <SectionTitle>Quick access</SectionTitle>
      <div className="grid grid-cols-4 gap-2">
        {quick.map((q) => (
          <button key={q.to} onClick={() => go(q.to)} className="relative flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-[20px] bg-surface p-2 shadow-[var(--shadow)] transition hover:brightness-[0.98]">
            <IconTile name={q.icon} size={36} />
            <span className="t-label">{q.label}</span>
            {!!q.badge && <span className="t-label absolute right-2 top-2 grid h-5 min-w-5 place-items-center rounded-full bg-secondary-fill px-1 text-[12px] text-[#1b1631]">{q.badge}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
