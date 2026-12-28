import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Lesson, Mission, StationSystem } from "../data/types";
import { ALL_TOPICS } from "../data/curriculum";
import { LESSONS } from "../data/lessons";
import { loadScenes } from "../data/explainers";
import { Button, Card, CodeBlock, Icon, Pill, TopBar } from "../components/ui";
import { Companion } from "../components/Companion";
import { Explainer } from "../components/Explainer";
import { ExercisePanel, QuizFeedback, QuizOptions } from "../components/Exercise";
import { Sheet } from "../components/Sheet";
import { StationScene } from "../components/StationScene";
import { confetti, sounds } from "../lib/fx";
import { completeLesson, recordAnswer, setFocus, useProgress } from "../lib/progress";
import type { Navigate } from "../App";

const STEPS = [
  { name: "Problem", icon: "alert" },
  { name: "Learn", icon: "bulb" },
  { name: "Try", icon: "list" },
  { name: "Repair", icon: "keyboard" },
  { name: "Debrief", icon: "question" },
];
const PROBLEM = 0;
const TRY = 2;
const REPAIR = 3;
const DEBRIEF = 4;
const PASS = 2 / 3;
const BEAT_MS = 700;

export function MissionScreen({ lesson, mission, go }: { lesson: Lesson; mission: Mission; go: Navigate }) {
  const p = useProgress();
  const [step, setStepRaw] = useState(PROBLEM);
  const [line, setLine] = useState(0);
  const [notes, setNotes] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [scenes, setScenes] = useState<ReactNode[]>();
  // What the station is showing, and the timer that switches systems on one by one.
  const [on, setOn] = useState<StationSystem[]>([]);
  const timer = useRef<number>(undefined);
  // Try
  const [order, setOrder] = useState<StationSystem[]>([]);
  const [trial, setTrial] = useState<"choosing" | "running" | "wrong" | "right">("choosing");
  // Debrief
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);

  const topicIndex = ALL_TOPICS.findIndex((t) => t.id === lesson.id);
  const next = ALL_TOPICS[topicIndex + 1];
  const correctOrder = mission.commands.map((c) => c.system);

  useEffect(() => {
    loadScenes(ALL_TOPICS[topicIndex].level, lesson.id)?.then(setScenes);
    return () => clearTimeout(timer.current);
  }, [lesson.id, topicIndex]);

  const setStep = (n: number) => {
    clearTimeout(timer.current);
    setStepRaw(n);
    setOn(n === DEBRIEF ? correctOrder : []);
    setLine(n === PROBLEM && step > PROBLEM ? mission.problem.length - 1 : 0);
    setOrder([]);
    setTrial("choosing");
    setQIndex(0);
    setPicked(null);
    setChecked(false);
    setResults([]);
    window.scrollTo(0, 0);
  };

  /** Switch systems on one at a time, as the station would when it reads instructions. */
  function play(systems: StationSystem[], done?: () => void) {
    clearTimeout(timer.current);
    setOn([]);
    const beat = (n: number) => {
      timer.current = window.setTimeout(() => {
        if (n >= systems.length) return done?.();
        setOn(systems.slice(0, n + 1));
        beat(n + 1);
      }, BEAT_MS);
    };
    beat(0);
  }

  function runOrder() {
    const wrongAt = order.findIndex((s, i) => s !== correctOrder[i]);
    setTrial("running");
    play(wrongAt < 0 ? order : order.slice(0, wrongAt + 1), () => {
      setTrial(wrongAt < 0 ? "right" : "wrong");
      (wrongAt < 0 ? sounds.correct : sounds.wrong)();
      // Bring the companion's explanation back into view on small screens.
      window.scrollTo(0, 0);
    });
  }

  /** The station obeys printed lines from the top and stops at the first one it doesn't expect. */
  function obey(output: string) {
    const lines = output.split("\n").map((l) => l.trimEnd());
    const wrongAt = mission.commands.findIndex((c, i) => lines[i] !== c.text);
    play(wrongAt < 0 ? correctOrder : correctOrder.slice(0, wrongAt));
  }

  const askTutor = () => {
    setFocus({ lessonId: lesson.id, exerciseId: lesson.exercise.id });
    go("tutor");
  };

  const q = lesson.mastery[qIndex];
  const right = results.filter(Boolean).length;
  const need = Math.ceil(PASS * lesson.mastery.length);
  const finished = results.length === lesson.mastery.length;
  const repaired = !!p.exercises[lesson.exercise.id]?.solved;

  function check() {
    if (picked === null) return;
    const correct = picked === q.answer;
    setChecked(true);
    (correct ? sounds.correct : sounds.wrong)();
    recordAnswer(q.id, lesson.id, correct, q.prompt);
  }

  function afterFeedback() {
    const all = [...results, picked === q.answer];
    setResults(all);
    if (all.length === lesson.mastery.length) {
      const score = all.filter(Boolean).length / all.length;
      if (score >= PASS) {
        completeLesson(lesson.id, score);
        confetti();
        sounds.complete();
      }
      window.scrollTo(0, 0);
      return;
    }
    setQIndex(qIndex + 1);
    setPicked(null);
    setChecked(false);
  }

  const notesPage = notes && <Notes lesson={lesson} onClose={() => setNotes(false)} />;

  if (finished) {
    const passed = right >= need;
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center py-10 text-center">
        <StationScene on={correctOrder} />
        <h1 className="t-title mt-6">{passed ? mission.complete : "Almost there"}</h1>
        <p className="t-body mt-2 text-muted">
          {passed
            ? `Mission complete. You got ${right} of ${lesson.mastery.length} in the debrief.`
            : `The station is awake, but you got ${right} of ${lesson.mastery.length} in the debrief. You need ${need} to complete the mission.`}
        </p>
        {passed && (
          <div className="mt-3">
            <Pill tone={right === lesson.mastery.length ? "success" : "accent"}>
              <Icon name={right === lesson.mastery.length ? "star" : "check"} className="h-3.5 w-3.5" />
              {right === lesson.mastery.length ? "Concept mastered" : "Get all three right to master it"}
            </Pill>
          </div>
        )}
        {passed && next && (
          <Card tier="hero" className="mt-6 text-left">
            <p className="t-label text-muted">Up next</p>
            <p className="t-section mt-1">{next.title}</p>
            <p className="t-support text-muted">{LESSONS[next.id] ? `${LESSONS[next.id].minutes} min` : "Coming soon"}</p>
            <Button big block className="mt-4" onClick={() => go(`lesson-${next.id}`)}>
              Continue
            </Button>
          </Card>
        )}
        <div className="mt-4 flex flex-col gap-2">
          {!passed && (
            <Button big onClick={() => setStep(DEBRIEF)}>
              Try the debrief again
            </Button>
          )}
          <Button variant="secondary" onClick={() => setNotes(true)}>
            Read the notes
          </Button>
          <Button variant="ghost" onClick={passed ? () => go("home") : askTutor}>
            {passed ? "Back to home" : "Ask the tutor"}
          </Button>
        </div>
        {notesPage}
      </div>
    );
  }

  const body = [
    <div key="problem" className="space-y-4">
      <StationScene on={on} />
      <Says key={line}>{mission.problem[line]}</Says>
    </div>,
    <div key="learn" className="space-y-4">
      <Says>{mission.learn}</Says>
      {scenes && <Explainer lessonId={lesson.id} title={lesson.title} scenes={scenes} />}
    </div>,
    <div key="try" className="space-y-4">
      <PinnedScene>
        <StationScene on={on} alert={trial === "wrong"} />
      </PinnedScene>
      <Says key={trial}>{trial === "wrong" ? mission.wrongOrder[on[on.length - 1]] : trial === "right" ? mission.rightOrder : mission.orderGoal}</Says>
      <div className="space-y-2" role="group" aria-label="Tap the instructions in the order they should run">
        {mission.jumbled.map((s) => {
          const place = order.indexOf(s);
          const text = mission.commands.find((c) => c.system === s)!.text;
          return (
            <button
              key={s}
              disabled={trial !== "choosing"}
              aria-pressed={place >= 0}
              onClick={() => setOrder(place >= 0 ? order.filter((o) => o !== s) : [...order, s])}
              className={`t-body flex min-h-13 w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left font-medium transition ${place >= 0 ? "bg-accent-soft ring-2 ring-accent" : "bg-surface ring-1 ring-line"}`}
            >
              <span className={`t-label grid h-8 w-8 flex-none place-items-center rounded-lg ${place >= 0 ? "bg-accent text-accent-ink" : "bg-surface-2 text-muted"}`}>{place >= 0 ? place + 1 : ""}</span>
              {text}
            </button>
          );
        })}
      </div>
    </div>,
    <div key="repair" className="space-y-4">
      <PinnedScene>
        <StationScene on={on} />
      </PinnedScene>
      <ExercisePanel ex={lesson.exercise} lessonId={lesson.id} onOutput={obey} />
    </div>,
    <div key={`debrief${qIndex}`} className="space-y-4">
      <p className="t-label text-muted">
        Question {qIndex + 1} of {lesson.mastery.length} · get {need} right to complete the mission
      </p>
      <QuizOptions q={q} picked={picked} checked={checked} onPick={setPicked} />
    </div>,
  ][step];

  const back = () => (step === PROBLEM ? setLine(line - 1) : setStep(step - 1));
  const nav = (onNext: () => void, disabled = false, label = "Continue") => (
    <div className="flex gap-3">
      <Button big variant="secondary" onClick={back} disabled={step === PROBLEM && line === 0} className="flex-1 md:flex-none md:px-6">
        Back
      </Button>
      <Button big onClick={onNext} disabled={disabled} className="flex-[2] md:flex-none md:px-10">
        {label}
      </Button>
    </div>
  );

  let wait = "";
  let bar: ReactNode;
  if (step === PROBLEM) bar = nav(() => (line < mission.problem.length - 1 ? setLine(line + 1) : setStep(step + 1)));
  else if (step === TRY && trial === "wrong")
    bar = nav(() => {
      setOrder([]);
      setOn([]);
      setTrial("choosing");
    }, false, "Try another order");
  else if (step === TRY && trial !== "right") {
    if (trial === "choosing" && order.length < correctOrder.length) wait = "Tap the instructions in the order they should run.";
    bar = nav(runOrder, trial === "running" || order.length < correctOrder.length, trial === "running" ? "Running" : "Run instructions");
  } else if (step === REPAIR) {
    if (!repaired) wait = "Run code that wakes the station to continue. Hints are there if you need them.";
    bar = nav(() => setStep(DEBRIEF), !repaired);
  } else if (step === DEBRIEF)
    bar = checked ? (
      <QuizFeedback q={q} correct={picked === q.answer}>
        <Button big block className="mt-3" onClick={afterFeedback}>
          Continue
        </Button>
      </QuizFeedback>
    ) : (
      <Button big block disabled={picked === null} onClick={check}>
        Check answer
      </Button>
    );
  else bar = nav(() => setStep(step + 1));

  return (
    <div className="mx-auto max-w-2xl pb-48 md:pb-10">
      <TopBar
        backIcon="close"
        onBack={() => (step > PROBLEM ? setLeaving(true) : go("learn"))}
        title={
          <span className="flex gap-1" role="progressbar" aria-label={`Step ${step + 1} of ${STEPS.length}`} aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={STEPS.length}>
            {STEPS.map((s, i) => (
              <span key={s.name} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-accent" : "bg-surface-2"}`} />
            ))}
          </span>
        }
        right={
          <>
            <Button variant="ghost" onClick={() => setNotes(true)} className="px-2">
              Notes
            </Button>
            <Button variant="ghost" onClick={askTutor} className="px-2">
              Ask tutor
            </Button>
          </>
        }
      />
      <div className="mb-4 mt-2">
        <p className="t-label flex items-center gap-1.5 text-accent">
          <Icon name={STEPS[step].icon} className="h-4 w-4" />
          {STEPS[step].name} · Step {step + 1} of {STEPS.length}
        </p>
        <h1 className="t-title mt-1">{mission.title}</h1>
      </div>
      {body}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:static md:mt-8 md:border-0 md:bg-transparent md:p-0" aria-label="Mission actions">
        <div className="mx-auto max-w-2xl">
          {wait && <p className="t-support mb-2 text-muted">{wait}</p>}
          {bar}
        </div>
      </nav>
      {leaving && (
        <Sheet title="Leave this mission?" onClose={() => setLeaving(false)}>
          <p className="t-support mt-2 text-muted">If you leave now, you'll start this mission from the beginning next time.</p>
          <div className="mt-5 flex flex-col gap-2">
            <Button big onClick={() => setLeaving(false)}>
              Keep going
            </Button>
            <Button variant="secondary" onClick={() => go("learn")}>
              Leave mission
            </Button>
          </div>
        </Sheet>
      )}
      {notesPage}
    </div>
  );
}

/** Keeps the station in view while scrolling, so its reaction to a run is never missed. */
function PinnedScene({ children }: { children: ReactNode }) {
  return <div className="sticky top-14 z-[5] -mx-1 bg-bg px-1 pb-2">{children}</div>;
}

function Says({ children }: { children: ReactNode }) {
  return (
    <div className="anim-msg flex items-start gap-3" aria-live="polite">
      <Companion size={48} />
      <p className="t-reading flex-1 rounded-2xl rounded-tl-md bg-surface p-4 shadow-[var(--shadow)]">{children}</p>
    </div>
  );
}

/** The topic's full explanation. Opens over the mission so the learner's place and code are kept. */
function Notes({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  const section = (title: string, content: ReactNode) => (
    <section>
      <h2 className="t-section mb-2">{title}</h2>
      {content}
    </section>
  );
  return (
    <dialog ref={ref} onClose={onClose} aria-label={`Notes: ${lesson.title}`} className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-bg px-5 text-left text-ink md:px-8">
      <div className="mx-auto max-w-2xl pb-10">
        <TopBar title={lesson.title} backIcon="close" onBack={() => ref.current?.close()} />
        <div className="t-body space-y-7">
          {section("Concept", <p>{lesson.intro}</p>)}
          {section("Why it matters", <p>{lesson.why}</p>)}
          {section("Real-world analogy", <p>{lesson.analogy}</p>)}
          {section(
            "Syntax",
            <div className="space-y-3">
              <p>{lesson.syntax.text}</p>
              <CodeBlock code={lesson.syntax.code} />
            </div>,
          )}
          {section(
            "Line by line",
            <ol className="space-y-3">
              {lesson.demo.lines.map((l) => (
                <li key={l.line} className="space-y-1.5">
                  <CodeBlock code={l.line} />
                  <p>{l.note}</p>
                </li>
              ))}
            </ol>,
          )}
          {section(
            "Summary",
            <ul className="list-disc space-y-1.5 pl-5">
              {lesson.summary.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>,
          )}
        </div>
      </div>
    </dialog>
  );
}
