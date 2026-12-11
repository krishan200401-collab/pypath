import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { LESSONS } from "../data/lessons";
import { ALL_TOPICS } from "../data/curriculum";
import { Button, Card, CodeBlock, CountUp, Icon, Pill, ProgressRing, TopBar } from "../components/ui";
import { Companion } from "../components/Companion";
import { Sheet } from "../components/Sheet";
import { confetti, sounds } from "../lib/fx";
import { ExercisePanel, QuizFeedback, QuizOptions } from "../components/Exercise";
import { CodeRunner } from "../components/CodeRunner";
import { Explainer } from "../components/Explainer";
import { loadScenes } from "../data/explainers";
import { completeLesson, recordAnswer, setFocus, useProgress } from "../lib/progress";
import type { Navigate } from "../App";

const STEPS: { name: string; icon: string; color: string }[] = [
  { name: "Concept", icon: "bulb", color: "var(--lv1)" },
  { name: "Why it matters", icon: "target", color: "var(--lv2)" },
  { name: "Real-world analogy", icon: "sparkle", color: "var(--lv6)" },
  { name: "Syntax", icon: "brackets", color: "var(--lv4)" },
  { name: "Code demonstration", icon: "play", color: "var(--lv3)" },
  { name: "Line by line", icon: "list", color: "var(--lv7)" },
  { name: "Your turn", icon: "keyboard", color: "var(--lv1)" },
  { name: "Knowledge check", icon: "question", color: "var(--lv5)" },
  { name: "Summary", icon: "check", color: "var(--lv3)" },
  { name: "Mastery check", icon: "trophy", color: "var(--lv2)" },
];
const KNOWLEDGE = 7;
const MASTERY = 9;
const PASS = 2 / 3;

export function LessonScreen({ id, go }: { id: string; go: Navigate }) {
  const lesson = LESSONS[id];
  const topic = ALL_TOPICS.find((t) => t.id === id);
  const p = useProgress();
  const [step, setStepRaw] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  // Question flow shared by the knowledge and mastery steps: one question at a time.
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [mResults, setMResults] = useState<boolean[]>([]);
  const [line, setLine] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [scenes, setScenes] = useState<ReactNode[]>();
  useEffect(() => {
    if (topic) loadScenes(topic.level, id)?.then(setScenes);
  }, [id, topic]);

  if (!lesson) {
    return (
      <div className="mx-auto max-w-2xl">
        <TopBar title={topic?.title ?? "Lesson"} onBack={() => go("learn")} />
        <Card tier="hero" className="text-center">
          <div className="mx-auto mb-3 w-fit">
            <Companion pose="thinking" />
          </div>
          <p className="t-section">This lesson is being written</p>
          <p className="t-support mt-2 text-muted">Lesson content is added level by level. "{topic?.title}" will be available in an upcoming update. Meanwhile you can practise what you've learned.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button onClick={() => go("practice")}>Practice</Button>
            <Button variant="secondary" onClick={() => go("playground")}>Open playground</Button>
          </div>
        </Card>
      </div>
    );
  }

  const setStep = (n: number) => {
    setDir(n >= step ? "fwd" : "back");
    setStepRaw(n);
    setQIndex(0);
    setPicked(null);
    setChecked(false);
    setLine(0);
    if (n === MASTERY) setMResults([]);
  };

  const exSolved = !!p.exercises[lesson.exercise.id]?.solved;
  const solutionSeen = (p.exercises[lesson.exercise.id]?.hintsShown ?? 0) >= 4;
  const questions = step === KNOWLEDGE ? lesson.knowledge : step === MASTERY ? lesson.mastery : [];
  const q = questions[qIndex];
  const mDone = step === MASTERY && mResults.length === lesson.mastery.length;
  const isQuiz = !!q && !mDone;
  const mRight = mResults.filter(Boolean).length;
  const passed = mDone && mRight / lesson.mastery.length >= PASS;
  const next = nextTopic(lesson.id);
  const demoLines = lesson.demo.code.split("\n");
  const lineIndex = (i: number) => demoLines.findIndex((l) => l.trim() === lesson.demo.lines[i].line.trim());

  const askTutor = () => {
    setFocus({ lessonId: lesson.id, exerciseId: lesson.exercise.id });
    go("tutor");
  };
  const close = () => (step > 0 && !mDone ? setLeaving(true) : go("learn"));

  function check() {
    if (picked === null) return;
    const correct = picked === q.answer;
    setChecked(true);
    (correct ? sounds.correct : sounds.wrong)();
    recordAnswer(q.id, lesson.id, correct, q.prompt);
  }

  function afterFeedback() {
    if (step === MASTERY) {
      const results = [...mResults, picked === q.answer];
      setMResults(results);
      if (results.length === lesson.mastery.length) {
        const score = results.filter(Boolean).length / lesson.mastery.length;
        if (score >= PASS) {
          completeLesson(lesson.id, score);
          confetti();
          sounds.complete();
        }
        return;
      }
    } else if (qIndex === questions.length - 1) {
      return setStep(step + 1);
    }
    setQIndex(qIndex + 1);
    setPicked(null);
    setChecked(false);
  }

  const body: ReactNode[] = [
    <div key="c" className="space-y-4">
      {scenes && <Explainer lessonId={lesson.id} title={lesson.title} scenes={scenes} />}
      <Text>{lesson.intro}</Text>
    </div>,
    <Text key="w">{lesson.why}</Text>,
    <Text key="a">{lesson.analogy}</Text>,
    <div key="s" className="space-y-4">
      <Text>{lesson.syntax.text}</Text>
      <CodeBlock code={lesson.syntax.code} />
    </div>,
    <div key="d" className="space-y-4">
      <Text>Here is a small working program. Press Run to see what it does, then try changing it.</Text>
      <CodeRunner initialCode={lesson.demo.code} />
    </div>,
    <div key="l" className="space-y-4">
      <CodeBlock code={lesson.demo.code} highlightLine={lineIndex(line)} />
      <div key={line} className="anim-msg rounded-2xl bg-surface p-4 shadow-[var(--shadow)]">
        <p className="t-label text-muted">
          Line {lineIndex(line) + 1} · {line + 1} of {lesson.demo.lines.length}
        </p>
        <code className="mt-1 block overflow-x-auto whitespace-pre font-mono text-[14px] text-accent">{lesson.demo.lines[line].line}</code>
        <p className="t-body mt-2">{lesson.demo.lines[line].note}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" disabled={line === 0} onClick={() => setLine(line - 1)}>
          Previous line
        </Button>
        <Button variant="secondary" disabled={line === lesson.demo.lines.length - 1} onClick={() => setLine(line + 1)}>
          Next line
        </Button>
      </div>
    </div>,
    <div key="e">
      <h3 className="t-section mb-3">{lesson.exercise.title}</h3>
      <ExercisePanel ex={lesson.exercise} lessonId={lesson.id} />
    </div>,
    null,
    <ul key="sum" className="space-y-2">
      {lesson.summary.map((s, i) => (
        <li key={i} className="anim-stagger t-body flex gap-3 rounded-2xl bg-surface p-4 shadow-[var(--shadow)]" style={{ "--i": i } as CSSProperties}>
          <Icon name="check" className="mt-0.5 h-5 w-5 flex-none text-success" />
          {s}
        </li>
      ))}
    </ul>,
    null,
  ];

  // ---------- Mastery result screens ----------
  if (mDone) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center py-10 text-center">
        {passed ? (
          <div className="anim-pop">
            <div className="mx-auto w-fit">
              <Companion pose="happy" size={72} />
            </div>
            <h1 className="t-display mt-4">Lesson complete!</h1>
            <p className="t-support mt-1 text-muted">{lesson.title}</p>
            <div className="mx-auto mt-6 w-fit">
              <ProgressRing value={mRight / lesson.mastery.length} size={112} stroke={10} label="Mastery score" color="var(--success)">
                <span className="t-stat">
                  <CountUp value={mRight} ms={600} />/{lesson.mastery.length}
                </span>
              </ProgressRing>
            </div>
            <div className="mt-4">
              <Pill tone={mRight === lesson.mastery.length ? "success" : "accent"}>
                <Icon name={mRight === lesson.mastery.length ? "star" : "check"} className="h-3.5 w-3.5" />
                {mRight === lesson.mastery.length ? "Concept mastered" : "Complete. Review once more to master it."}
              </Pill>
            </div>
            {next && (
              <Card tier="hero" className="anim-stagger mt-8 text-left" style={{ "--i": 4 } as CSSProperties}>
                <p className="t-label text-muted">Up next</p>
                <p className="t-section mt-1">{next.title}</p>
                <p className="t-support text-muted">{LESSONS[next.id] ? `${LESSONS[next.id].minutes} min` : "Coming soon"}</p>
                <Button big block className="mt-4" onClick={() => go(`lesson-${next.id}`)}>
                  Start next lesson
                </Button>
              </Card>
            )}
            <Button variant="ghost" className="mt-3" onClick={() => go("home")}>
              Back to home
            </Button>
          </div>
        ) : (
          <div className="anim-msg">
            <div className="mx-auto w-fit">
              <Companion pose="thinking" size={72} />
            </div>
            <h1 className="t-title mt-4">Almost there</h1>
            <p className="t-body mt-2 text-muted">
              You got {mRight} of {lesson.mastery.length}. You need {Math.ceil(PASS * lesson.mastery.length)} to complete the lesson. A quick review usually does it.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <Button big onClick={() => setStep(MASTERY)}>
                Try the mastery check again
              </Button>
              <Button variant="secondary" onClick={() => setStep(0)}>
                Review the lesson
              </Button>
              <Button variant="ghost" onClick={askTutor}>
                Ask the tutor
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------- Bottom bar: the one place for the next action ----------
  const exerciseGate = step === 6 && !(exSolved || solutionSeen);
  const wait = exerciseGate ? "Pass the exercise to continue. Hints are there if you need them." : isQuiz && !checked && picked === null ? "Choose an answer." : "";
  const bar = isQuiz ? (
    checked ? (
      <QuizFeedback q={q} correct={picked === q.answer}>
        <div className="mt-3 flex gap-2">
          <Button big className="flex-1" onClick={afterFeedback}>
            Continue
          </Button>
          {picked !== q.answer && (
            <Button big variant="secondary" onClick={askTutor}>
              Ask tutor
            </Button>
          )}
        </div>
      </QuizFeedback>
    ) : (
      <Button big block disabled={picked === null} onClick={check}>
        Check answer
      </Button>
    )
  ) : (
    <div className="flex gap-3">
      <Button big variant="secondary" onClick={() => setStep(step - 1)} disabled={step === 0} className="flex-1 md:flex-none md:px-6">
        Back
      </Button>
      <Button big onClick={() => setStep(step + 1)} disabled={exerciseGate} className="flex-[2] md:flex-none md:px-10">
        Continue
      </Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl pb-48 md:pb-10">
      <TopBar
        backIcon="close"
        onBack={close}
        title={
          <span className="flex gap-1" role="progressbar" aria-label={`Step ${step + 1} of ${STEPS.length}`} aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={STEPS.length}>
            {STEPS.map((_, i) => (
              <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                <span className="block h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: i < step ? "100%" : i === step ? "50%" : "0%" }} />
              </span>
            ))}
          </span>
        }
        right={
          <Button variant="ghost" onClick={askTutor} className="px-3">
            Ask tutor
          </Button>
        }
      />

      <div key={`h${step}`} className={`mb-5 mt-3 ${dir === "fwd" ? "anim-in-right" : "anim-in-left"}`}>
        <span className="t-label inline-flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-3 font-semibold" style={{ background: `color-mix(in oklab, ${STEPS[step].color} 18%, transparent)` }}>
          <span className="grid h-6 w-6 place-items-center rounded-full" style={{ background: STEPS[step].color, color: "#1b1631" }}>
            <Icon name={STEPS[step].icon} className="h-3.5 w-3.5" />
          </span>
          {STEPS[step].name} · Step {step + 1} of {STEPS.length}
        </span>
        <h1 className="mt-3 font-display text-[28px] font-bold leading-[34px] tracking-[-0.01em] md:text-[32px] md:leading-[38px]">{lesson.title}</h1>
      </div>

      <div key={`b${step}-${qIndex}`} className={dir === "fwd" ? "anim-in-right" : "anim-in-left"} style={{ "--step": STEPS[step].color } as CSSProperties}>
        {isQuiz ? (
          <>
            <p className="t-label mb-3 text-muted">
              Question {qIndex + 1} of {questions.length}
              {step === MASTERY && ` · get ${Math.ceil(PASS * lesson.mastery.length)} right to complete the lesson`}
            </p>
            <QuizOptions q={q} picked={picked} checked={checked} onPick={setPicked} />
          </>
        ) : (
          body[step]
        )}
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:static md:mt-8 md:border-0 md:bg-transparent md:p-0" aria-label="Lesson actions">
        <div className="mx-auto max-w-2xl">
          {wait && <p className="t-support mb-2 text-muted">{wait}</p>}
          {bar}
        </div>
      </nav>

      {leaving && (
        <Sheet title="Leave this lesson?" onClose={() => setLeaving(false)}>
          <p className="t-support mt-2 text-muted">You're on step {step + 1} of 10. If you leave now, you'll start this lesson from the beginning next time.</p>
          <div className="mt-5 flex flex-col gap-2">
            <Button big onClick={() => setLeaving(false)}>
              Keep learning
            </Button>
            <Button variant="secondary" onClick={() => go("learn")}>
              Leave lesson
            </Button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function Text({ children }: { children: ReactNode }) {
  return <p className="t-reading rounded-2xl border-l-4 border-[var(--step,var(--accent))] bg-surface p-5 shadow-[var(--shadow)]">{children}</p>;
}

function nextTopic(id: string) {
  const i = ALL_TOPICS.findIndex((t) => t.id === id);
  return ALL_TOPICS[i + 1];
}
