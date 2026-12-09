import { LEVELS } from "../data/curriculum";
import { LESSONS } from "../data/lessons";
import type { CSSProperties } from "react";
import { Button, Card, CountUp, Icon, ProgressBar, SectionTitle } from "../components/ui";
import { availableExercises, lastCompleted, nextTopic, stats, useProgress } from "../lib/progress";
import type { Navigate } from "../App";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

export function HomeScreen({ go }: { go: Navigate }) {
  const p = useProgress();
  const s = stats(p);
  const next = nextTopic(p);
  const level = LEVELS[next.level - 1];
  const levelDone = level.topics.filter((t) => p.lessons[t.id]).length;
  const last = lastCompleted(p);
  const goalPct = s.todaySeconds / (p.dailyGoalMinutes * 60);
  const exercises = availableExercises(p);
  const openEx = exercises.find((e) => !p.exercises[e.exercise.id]?.solved) ?? exercises[0];
  const revision = p.mistakes.length ? LESSONS[p.mistakes[p.mistakes.length - 1].lessonId] : last && LESSONS[last.id];
  const challenge = [...exercises].reverse().find((e) => p.lessons[e.lesson.id]);

  const plan = [
    { label: "New lesson", title: next.title, to: `lesson-${next.id}`, ready: true },
    { label: "Coding exercise", title: openEx?.exercise.title ?? "Unlocks with your first lesson", to: openEx ? `exercise-${openEx.exercise.id}` : "", ready: !!openEx },
    { label: "Revision", title: revision ? `Review "${revision.title}"` : "Unlocks after your first lesson", to: revision ? `lesson-${revision.id}` : "", ready: !!revision },
    { label: "Practical challenge", title: challenge ? `Solve "${challenge.exercise.title}" without hints` : "Unlocks after your first lesson", to: challenge ? `exercise-${challenge.exercise.id}` : "", ready: !!challenge },
  ];

  return (
    <div className="mx-auto max-w-3xl pb-6">
      <header className="pt-6">
        <p className="text-[15px] text-muted">{greeting()}</p>
        <h1 className="mt-1 text-[28px] font-bold leading-tight">Ready to learn some Python?</h1>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
          <span className="text-muted">
            Level {level.id} · <span className="text-ink">{level.title}</span>
          </span>
          <span className="flex items-center gap-1 font-medium text-secondary">
            <span className={s.streak > 0 ? "anim-flicker inline-flex" : "inline-flex"}>
              <Icon name="flame" className="h-4 w-4" />
            </span>{" "}
            {s.streak} day streak
          </span>
        </div>
        <div className="mt-4 rounded-2xl bg-surface p-4">
          <div className="mb-2 flex justify-between text-[14px]">
            <span className="font-medium">Daily goal</span>
            <span className="text-muted">
              {Math.min(p.dailyGoalMinutes, Math.floor(s.todaySeconds / 60))} / {p.dailyGoalMinutes} min
            </span>
          </div>
          <ProgressBar value={goalPct} label="Daily goal progress" />
        </div>
      </header>

      <Card className="mt-6 bg-accent! text-accent-ink">
        <p className="text-[13px] font-medium opacity-80">
          Level {level.id} · {levelDone} of {level.topics.length} lessons
        </p>
        <p className="mt-1 text-[22px] font-semibold leading-snug">{next.title}</p>
        <p className="mt-1 text-[14px] opacity-80">{last ? `Last completed: ${last.title}` : "Your first lesson"}</p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/25">
          <div className="h-full rounded-full bg-white" style={{ width: `${(levelDone / level.topics.length) * 100}%` }} />
        </div>
        <button onClick={() => go(`lesson-${next.id}`)} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white text-[16px] font-semibold text-[#1f4f7a] transition hover:bg-white/90">
          {last ? "Continue learning" : "Start learning"} <Icon name="chevron" className="h-4 w-4" />
        </button>
      </Card>

      <SectionTitle>Today's plan</SectionTitle>
      <div className="space-y-2">
        {plan.map((item, i) => (
          <Card key={item.label} onClick={item.ready ? () => go(item.to) : undefined} style={{ "--i": i } as CSSProperties} className={`anim-stagger flex items-center gap-4 p-4! ${item.ready ? "" : "opacity-60"}`}>
            <div className="flex-1">
              <p className="text-[13px] text-muted">{item.label}</p>
              <p className="mt-0.5 font-medium">{item.title}</p>
            </div>
            {item.ready && <Icon name="chevron" className="h-4 w-4 text-muted" />}
          </Card>
        ))}
      </div>

      <SectionTitle>Your progress</SectionTitle>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ["Lessons completed", s.lessonsDone],
          ["Exercises solved", s.exercisesSolved],
          ["Concepts mastered", s.mastered],
          ["Day streak", s.streak],
        ].map(([label, v]) => (
          <div key={label} className="rounded-2xl bg-surface p-4">
            <p className="text-[24px] font-bold">
              <CountUp value={v as number} />
            </p>
            <p className="text-[13px] text-muted">{label}</p>
          </div>
        ))}
      </div>
      <div className="mt-2 rounded-2xl bg-surface p-4">
        <div className="mb-2 flex justify-between text-[14px]">
          <span className="font-medium">Whole curriculum</span>
          <span className="text-muted">{Math.round(s.overall * 100)}%</span>
        </div>
        <ProgressBar value={s.overall} label="Curriculum progress" />
      </div>

      <SectionTitle>Quick access</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => go("tutor")}>Ask AI Tutor</Button>
        <Button variant="secondary" onClick={() => go("playground")}>Code playground</Button>
        <Button variant="secondary" onClick={() => go("practice")}>Practice Python</Button>
        <Button variant="secondary" onClick={() => go("mistakes")}>Review mistakes</Button>
      </div>
    </div>
  );
}
