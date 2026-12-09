import type { CSSProperties } from "react";
import { Button, Card, Icon, Pill, SectionTitle, TopBar } from "../components/ui";
import { ExercisePanel, ChoiceQuiz } from "../components/Exercise";
import { CodeRunner } from "../components/CodeRunner";
import { availableExercises, findExercise, findQuestion, setFocus, update, useProgress } from "../lib/progress";
import { LESSONS } from "../data/lessons";
import type { Navigate } from "../App";

const SAMPLE = '# Welcome to the playground. Write any Python and press Run.\nname = "PyPath"\nprint("Hello from", name)\nprint(6 * 7)\n';

export function PracticeScreen({ go }: { go: Navigate }) {
  const p = useProgress();
  const list = availableExercises(p);
  return (
    <div className="mx-auto max-w-2xl pb-6">
      <TopBar title="Practice" />
      <h2 className="text-[17px] font-semibold">Write your own code</h2>
      <p className="mb-3 mt-1 text-[14px] text-muted">Real Python runs here. Your code is saved on this device.</p>
      <CodeRunner terminal initialCode={SAMPLE} startCode={p.playgroundCode} onCodeChange={(c) => update((s) => ({ ...s, playgroundCode: c }))} />
      <Card onClick={() => go("mistakes")} className="mt-8 flex items-center gap-4 p-4!">
        <div className="flex-1">
          <p className="font-semibold">Review mistakes</p>
          <p className="mt-0.5 text-[13px] text-muted">{p.mistakes.length ? `${new Set(p.mistakes.map((m) => m.ref)).size} to review` : "None yet"}</p>
        </div>
        <Icon name="chevron" className="h-4 w-4 text-muted" />
      </Card>
      <SectionTitle>Exercises from your lessons</SectionTitle>
      <div className="space-y-2">
        {list.map(({ lesson, exercise }, i) => {
          const st = p.exercises[exercise.id];
          return (
            <Card key={exercise.id} onClick={() => go(`exercise-${exercise.id}`)} style={{ "--i": i } as CSSProperties} className="anim-stagger flex items-center gap-4 p-4!">
              <div className="flex-1">
                <p className="font-medium">{exercise.title}</p>
                <p className="mt-0.5 text-[13px] text-muted">{lesson.title}</p>
              </div>
              {st?.solved ? <Pill tone="success">Solved</Pill> : <Pill>{exercise.difficulty}</Pill>}
            </Card>
          );
        })}
      </div>
      <p className="mt-4 text-[13px] text-muted">New exercises appear here as you unlock lessons.</p>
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
      <p className="mb-4 text-[13px] text-muted">From the lesson "{lesson.title}"</p>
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
        <div className="rounded-2xl bg-surface p-6 text-center">
          <p className="font-semibold">Nothing to review yet</p>
          <p className="mt-1 text-[15px] text-muted">Wrong answers and failed exercise runs will appear here so you can try them again.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((m) => {
            const count = p.mistakes.filter((x) => x.ref === m.ref).length;
            if (m.kind === "quiz") {
              const q = findQuestion(m.ref);
              if (!q) return null;
              return (
                <div key={m.ref} className="rounded-2xl bg-surface p-5">
                  <p className="mb-3 text-[13px] text-muted">
                    {q.lesson.title} · missed {count}×
                  </p>
                  <ChoiceQuiz q={q.question} lessonId={q.lesson.id} />
                </div>
              );
            }
            const ex = findExercise(m.ref);
            const solved = p.exercises[m.ref]?.solved;
            return (
              <Card key={m.ref} onClick={() => go(`exercise-${m.ref}`)} className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-[13px] text-muted">
                    {LESSONS[m.lessonId]?.title} · {count} failed run{count > 1 ? "s" : ""}
                  </p>
                  <p className="mt-0.5 font-medium">{ex?.exercise.title}</p>
                  <p className="mt-1 text-[14px] text-muted">Last issue: {m.note}</p>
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
      <p className="mb-4 text-[15px] text-muted">Real Python 3 runs in your browser. Experiment freely: Reset brings back the sample code. Your code is saved on this device.</p>
      <CodeRunner terminal initialCode={SAMPLE} startCode={p.playgroundCode} onCodeChange={(c) => update((s) => ({ ...s, playgroundCode: c }))} />
    </div>
  );
}
