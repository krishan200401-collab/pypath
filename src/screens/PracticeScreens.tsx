import type { CSSProperties } from "react";
import { Button, Card, DifficultyBadge, Icon, IconTile, Pill, SectionTitle, TopBar } from "../components/ui";
import { ExercisePanel, ChoiceQuiz } from "../components/Exercise";
import { CodeRunner } from "../components/CodeRunner";
import { availableExercises, findExercise, findQuestion, setFocus, update, useProgress } from "../lib/progress";
import { LESSONS } from "../data/lessons";
import type { Navigate } from "../App";

const SAMPLE = '# Welcome to the playground. Write any Python and press Run.\nname = "PyPath"\nprint("Hello from", name)\nprint(6 * 7)\n';

export function PracticeScreen({ go }: { go: Navigate }) {
  const p = useProgress();
  const list = availableExercises(p);
  const missed = (id: string) => p.mistakes.filter((m) => m.ref === id).length;
  const unsolved = list.filter(({ exercise }) => !p.exercises[exercise.id]?.solved);
  const next = [...unsolved].sort((a, b) => missed(b.exercise.id) - missed(a.exercise.id))[0];
  const seen = new Set<string>();
  const recent = [...p.mistakes].reverse().filter((m) => !seen.has(m.ref) && seen.add(m.ref));
  return (
    <div className="mx-auto max-w-3xl pb-6">
      <TopBar title="Practice" />
      {next && (
        <Card tier="hero" onClick={() => go(`exercise-${next.exercise.id}`)} label={`Practise next: ${next.exercise.title}`} className="anim-in-right mb-6 flex items-center gap-4">
          <IconTile name="target" color="var(--secondary)" size={48} />
          <div className="min-w-0 flex-1">
            <p className="t-label text-muted">{missed(next.exercise.id) ? "Practise next · you missed this one" : "Practise next"}</p>
            <p className="t-card mt-0.5 truncate">{next.exercise.title}</p>
            <p className="t-support mt-0.5 text-muted">{next.lesson.title}</p>
          </div>
          <Icon name="chevron" className="h-5 w-5 text-muted" />
        </Card>
      )}
      <h2 className="t-section font-display">Coding studio</h2>
      <p className="t-support mb-3 mt-1 text-muted">Real Python runs here. Your code is saved on this device.</p>
      <CodeRunner terminal initialCode={SAMPLE} startCode={p.playgroundCode} onCodeChange={(c) => update((s) => ({ ...s, playgroundCode: c }))} />
      <SectionTitle>Exercises from your lessons</SectionTitle>
      <div className="grid gap-2 md:grid-cols-2">
        {list.map(({ lesson, exercise }, i) => {
          const solved = p.exercises[exercise.id]?.solved;
          return (
            <Card key={exercise.id} onClick={() => go(`exercise-${exercise.id}`)} style={{ "--i": i } as CSSProperties} className="anim-stagger flex items-center gap-3 p-4!">
              <IconTile name={solved ? "check" : "brackets"} color={solved ? "var(--success)" : "var(--accent)"} size={36} />
              <div className="min-w-0 flex-1">
                <p className="t-card truncate">{exercise.title}</p>
                <p className="t-support mt-0.5 truncate text-muted">{lesson.title}</p>
              </div>
              {solved ? <Pill tone="success">Solved</Pill> : <DifficultyBadge level={exercise.difficulty} />}
            </Card>
          );
        })}
      </div>
      <p className="t-support mt-3 text-muted">New exercises appear here as you unlock lessons.</p>
      <SectionTitle>Review mistakes</SectionTitle>
      <Card onClick={() => go("mistakes")} label="Review mistakes" className="p-4!">
        <div className="flex items-center gap-3">
          <IconTile name="reset" color="var(--secondary)" size={36} />
          <p className="t-card flex-1">{recent.length ? `${recent.length} to review` : "Nothing to review yet"}</p>
          <Icon name="chevron" className="h-4 w-4 text-muted" />
        </div>
        {recent.length > 0 && (
          <ul className="t-support mt-3 space-y-1 text-muted">
            {recent.slice(0, 3).map((m) => (
              <li key={m.ref} className="truncate">
                {m.kind === "quiz" ? findQuestion(m.ref)?.question.prompt : findExercise(m.ref)?.exercise.title}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export function ExerciseScreen({ id, go }: { id: string; go: Navigate }) {
  const found = findExercise(id);
  if (!found) return <TopBar title="Exercise not found" onBack={() => go("practice")} />;
  const { lesson, exercise } = found;
  return (
    <div className="mx-auto max-w-2xl pb-6">
      <TopBar
        title={exercise.title}
        onBack={() => go("practice")}
        right={
          <Button variant="ghost" className="px-3" onClick={() => { setFocus({ lessonId: lesson.id, exerciseId: exercise.id }); go("tutor"); }}>
            Ask tutor
          </Button>
        }
      />
      <p className="t-support mb-4 text-muted">From the lesson "{lesson.title}"</p>
      <ExercisePanel ex={exercise} lessonId={lesson.id} />
    </div>
  );
}

export function MistakesScreen({ go }: { go: Navigate }) {
  const p = useProgress();
  // Latest mistake per question/exercise, newest first.
  const seen = new Set<string>();
  const items = [...p.mistakes].reverse().filter((m) => !seen.has(m.ref) && seen.add(m.ref));
  return (
    <div className="mx-auto max-w-2xl pb-6">
      <TopBar title="Review mistakes" onBack={() => go("practice")} />
      {items.length === 0 ? (
        <Card className="text-center">
          <p className="t-card">Nothing to review yet</p>
          <p className="t-support mt-1 text-muted">Wrong answers and failed exercise runs will appear here so you can try them again.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((m) => {
            const count = p.mistakes.filter((x) => x.ref === m.ref).length;
            if (m.kind === "quiz") {
              const q = findQuestion(m.ref);
              if (!q) return null;
              return (
                <Card key={m.ref}>
                  <p className="t-label mb-3 text-muted">
                    {q.lesson.title} · missed {count}×
                  </p>
                  <ChoiceQuiz q={q.question} lessonId={q.lesson.id} />
                </Card>
              );
            }
            const ex = findExercise(m.ref);
            const solved = p.exercises[m.ref]?.solved;
            return (
              <Card key={m.ref} onClick={() => go(`exercise-${m.ref}`)} className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="t-label text-muted">
                    {LESSONS[m.lessonId]?.title} · {count} failed run{count > 1 ? "s" : ""}
                  </p>
                  <p className="t-card mt-0.5">{ex?.exercise.title}</p>
                  <p className="t-support mt-1 text-muted">Last issue: {m.note}</p>
                </div>
                {solved ? <Pill tone="success">Solved since</Pill> : <Icon name="chevron" className="h-4 w-4 text-muted" />}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PlaygroundScreen({ go }: { go: Navigate }) {
  const p = useProgress();
  return (
    <div className="mx-auto max-w-3xl pb-6">
      <TopBar title="Code playground" onBack={() => go("practice")} />
      <p className="t-support mb-4 text-muted">Real Python 3 runs in your browser. Experiment freely: Reset brings back the sample code. Your code is saved on this device.</p>
      <CodeRunner terminal initialCode={SAMPLE} startCode={p.playgroundCode} onCodeChange={(c) => update((s) => ({ ...s, playgroundCode: c }))} />
    </div>
  );
}
