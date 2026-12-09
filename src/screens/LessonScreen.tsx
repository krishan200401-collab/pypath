import { useState, type CSSProperties, type ReactNode } from "react";
import { LESSONS } from "../data/lessons";
import { ALL_TOPICS } from "../data/curriculum";
import { Button, CodeBlock, CountUp, Icon, ProgressBar, TopBar } from "../components/ui";
import { confetti, sounds } from "../lib/fx";
import { ChoiceQuiz, ExercisePanel } from "../components/Exercise";
import { CodeRunner } from "../components/CodeRunner";
import { completeLesson, setFocus, useProgress } from "../lib/progress";
import type { Navigate } from "../App";

const STEPS = ["Concept", "Why it matters", "Real-world analogy", "Syntax", "Code demonstration", "Line by line", "Your turn", "Knowledge check", "Summary", "Mastery check"];
const PASS = 2 / 3;

export function LessonScreen({ id, go }: { id: string; go: Navigate }) {
  const lesson = LESSONS[id];
  const topic = ALL_TOPICS.find((t) => t.id === id);
  const p = useProgress();
  const [step, setStepRaw] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const setStep = (n: number) => {
    setDir(n >= step ? "fwd" : "back");
    setStepRaw(n);
  };
  const [kAnswered, setKAnswered] = useState<Record<string, boolean>>({});
  const [mIndex, setMIndex] = useState(0);
  const [mResults, setMResults] = useState<boolean[]>([]);
  const [mAttempt, setMAttempt] = useState(0);

  if (!lesson) {
    return (
      <div>
        <TopBar title={topic?.title ?? "Lesson"} onBack={() => go("learn")} />
        <div className="rounded-2xl bg-surface p-6">
          <p className="text-[17px] font-semibold">This lesson is being written</p>
          <p className="mt-2 text-muted">Lesson content is added level by level. "{topic?.title}" will be available in an upcoming update. You can keep practising what you've learned or use the playground.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button onClick={() => go("practice")}>Practice</Button>
            <Button variant="secondary" onClick={() => go("playground")}>Open playground</Button>
          </div>
        </div>
      </div>
    );
  }

  const exSolved = !!p.exercises[lesson.exercise.id]?.solved;
  const solutionSeen = (p.exercises[lesson.exercise.id]?.hintsShown ?? 0) >= 4;
  const mDone = mResults.length === lesson.mastery.length;
  const mScore = mResults.filter(Boolean).length / lesson.mastery.length;

  const canContinue = [true, true, true, true, true, true, exSolved || solutionSeen, lesson.knowledge.every((q) => q.id in kAnswered), true, false][step];

  const askTutor = () => {
    setFocus({ lessonId: lesson.id, exerciseId: lesson.exercise.id });
    go("tutor");
  };

  const body: ReactNode[] = [
    <Text key="c">{lesson.intro}</Text>,
    <Text key="w">{lesson.why}</Text>,
    <Text key="a">{lesson.analogy}</Text>,
    <div key="s" className="space-y-4">
      <Text>{lesson.syntax.text}</Text>
      <CodeBlock code={lesson.syntax.code} />
    </div>,
    <div key="d" className="space-y-4">
      <Text>Here is a small working program. Press Run to see what it does. You can edit it and experiment.</Text>
      <CodeRunner initialCode={lesson.demo.code} />
    </div>,
    <ol key="l" className="space-y-4">
      {lesson.demo.lines.map((l, i) => (
        <li key={i} className="anim-stagger rounded-2xl bg-surface p-4" style={{ "--i": i } as CSSProperties}>
          <code className="block overflow-x-auto whitespace-pre font-mono text-[14px] text-accent">{l.line}</code>
          <p className="mt-2 text-[15px] leading-relaxed">{l.note}</p>
        </li>
      ))}
    </ol>,
    <div key="e">
      <h2 className="mb-3 text-[20px] font-semibold">{lesson.exercise.title}</h2>
      <ExercisePanel ex={lesson.exercise} lessonId={lesson.id} />
    </div>,
    <div key="k" className="space-y-8">
      {lesson.knowledge.map((q) => (
        <ChoiceQuiz key={q.id} q={q} lessonId={lesson.id} onAnswered={(c) => setKAnswered((a) => ({ ...a, [q.id]: c }))} />
      ))}
    </div>,
    <ul key="sum" className="space-y-3">
      {lesson.summary.map((s, i) => (
        <li key={i} className="anim-stagger flex gap-3 rounded-2xl bg-surface p-4 text-[16px]" style={{ "--i": i } as CSSProperties}>
          <Icon name="check" className="mt-0.5 h-5 w-5 flex-none text-success" />
          {s}
        </li>
      ))}
    </ul>,
    <div key="m">
      {!mDone ? (
        <>
          <p className="mb-4 text-[15px] text-muted">
            Question {mIndex + 1} of {lesson.mastery.length}. Get at least {Math.ceil(PASS * lesson.mastery.length)} right to complete the lesson.
          </p>
          <ChoiceQuiz
            key={`${mAttempt}-${mIndex}`}
            q={lesson.mastery[mIndex]}
            lessonId={lesson.id}
            onAnswered={(c) => {
              const next = [...mResults, c];
              setTimeout(() => {
                setMResults(next);
                if (next.length < lesson.mastery.length) setMIndex(mIndex + 1);
                else if (next.filter(Boolean).length / lesson.mastery.length >= PASS) {
                  completeLesson(lesson.id, next.filter(Boolean).length / lesson.mastery.length);
                  confetti();
                  sounds.complete();
                }
              }, 1400);
            }}
          />
        </>
      ) : mScore >= PASS ? (
        <div className="anim-pop rounded-2xl bg-success-soft p-6 text-center">
          <svg viewBox="0 0 48 48" className="mx-auto mb-3 h-14 w-14 text-success" aria-hidden>
            <circle cx="24" cy="24" r="22" fill="currentColor" opacity="0.15" />
            <path d="M14 25l7 7 13-15" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="anim-draw" />
          </svg>
          <p className="text-[22px] font-semibold text-success">Lesson complete</p>
          <p className="mt-2">
            You scored <CountUp value={mResults.filter(Boolean).length} ms={500} /> of {lesson.mastery.length}. {mScore >= 1 ? "Concept mastered." : "Review the summary once more to master it."}
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            {nextId(lesson.id) && <Button onClick={() => go(`lesson-${nextId(lesson.id)}`)}>Next lesson</Button>}
            <Button variant="secondary" onClick={() => go("home")}>Back to home</Button>
          </div>
        </div>
      ) : (
        <div className="anim-shake rounded-2xl bg-danger-soft p-6 text-center">
          <p className="text-[20px] font-semibold">Not ready to move on yet</p>
          <p className="mt-2">
            You scored {mResults.filter(Boolean).length} of {lesson.mastery.length}. Review the lesson, then try the mastery check again.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={() => { setMResults([]); setMIndex(0); setMAttempt((a) => a + 1); }}>Try again</Button>
            <Button variant="secondary" onClick={() => setStep(0)}>Review lesson</Button>
            <Button variant="secondary" onClick={askTutor}>Ask the tutor</Button>
          </div>
        </div>
      )}
    </div>,
  ];

  return (
    <div className="mx-auto max-w-2xl pb-28 md:pb-10">
      <TopBar
        title={lesson.title}
        onBack={() => go("learn")}
        right={
          <Button variant="ghost" onClick={askTutor} className="px-3">
            Ask tutor
          </Button>
        }
      />
      <ProgressBar value={(step + 1) / STEPS.length} label="Lesson progress" />
      <p className="mt-6 text-[13px] font-medium text-accent">
        Step {step + 1} of {STEPS.length}
      </p>
      <h2 key={`h${step}`} className={`mb-5 mt-1 text-[26px] font-bold leading-tight ${dir === "fwd" ? "anim-in-right" : "anim-in-left"}`}>{STEPS[step]}</h2>
      <div key={`b${step}`} className={dir === "fwd" ? "anim-in-right" : "anim-in-left"}>
        {body[step]}
      </div>
      {step === 6 && !canContinue && <p className="mt-4 text-[14px] text-muted">Pass the exercise to continue. Hints are there if you need them.</p>}

      {step < STEPS.length - 1 && (
        <nav className="fixed inset-x-0 bottom-0 z-20 flex gap-3 bg-bg/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur md:static md:mt-8 md:bg-transparent md:p-0">
          <Button variant="secondary" onClick={() => setStep(step - 1)} disabled={step === 0} className="flex-1 md:flex-none">
            Back
          </Button>
          <Button onClick={() => setStep(step + 1)} disabled={!canContinue} className="flex-[2] md:flex-none md:px-8">
            Continue
          </Button>
        </nav>
      )}
    </div>
  );
}

function Text({ children }: { children: ReactNode }) {
  return <p className="text-[17px] leading-relaxed">{children}</p>;
}

function nextId(id: string) {
  const i = ALL_TOPICS.findIndex((t) => t.id === id);
  return ALL_TOPICS[i + 1]?.id;
}
