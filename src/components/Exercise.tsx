import { useState, type ReactNode } from "react";
import type { Choice, CodeExercise } from "../data/types";
import { Button, CodeBlock, DifficultyBadge, Icon, Pill } from "./ui";
import { CodeRunner } from "./CodeRunner";
import { sounds } from "../lib/fx";
import { recordAnswer, recordExercise, showHint, useProgress } from "../lib/progress";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

/** The question, optional code and lettered options. Presentation only: the caller owns checking. */
export function QuizOptions({ q, picked, checked, onPick }: { q: Choice; picked: number | null; checked: boolean; onPick: (i: number) => void }) {
  const correct = picked === q.answer;
  return (
    <div className="space-y-4">
      <p className="t-reading font-medium">{q.prompt}</p>
      {q.code && <CodeBlock code={q.code} />}
      <div className="space-y-2" role="radiogroup" aria-label={q.prompt}>
        {q.options.map((o, i) => {
          const isAnswer = i === q.answer;
          const state = !checked
            ? picked === i
              ? "bg-accent-soft ring-2 ring-accent"
              : "bg-surface ring-1 ring-line hover:ring-accent/50"
            : isAnswer
              ? `bg-success-soft ring-2 ring-success ${correct ? "anim-pop" : ""}`
              : i === picked
                ? "bg-secondary-soft ring-2 ring-secondary anim-shake"
                : "bg-surface ring-1 ring-line opacity-55";
          const key = checked && isAnswer ? "check" : null;
          return (
            <button key={i} role="radio" aria-checked={picked === i} disabled={checked} onClick={() => onPick(i)} className={`flex min-h-13 w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left t-body transition ${state}`}>
              <span
                className={`t-label grid h-8 w-8 flex-none place-items-center rounded-lg ${
                  checked && isAnswer ? "bg-success text-accent-ink" : checked && i === picked ? "bg-secondary-fill text-[#1b1631]" : picked === i ? "bg-accent text-accent-ink" : "bg-surface-2 text-muted"
                }`}
                aria-hidden
              >
                {key ? <Icon name="check" className="h-4 w-4" /> : LETTERS[i]}
              </span>
              <span className="flex-1">{o}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Feedback after checking an answer: encouraging for right, explanatory (never harsh) for wrong. */
export function QuizFeedback({ q, correct, children }: { q: Choice; correct: boolean; children?: ReactNode }) {
  return (
    <div className={`anim-sheet rounded-2xl p-4 ${correct ? "bg-success-soft" : "bg-secondary-soft"}`} role="status">
      <p className={`t-card flex items-center gap-2 ${correct ? "text-success" : "text-secondary"}`}>
        <Icon name={correct ? "check" : "bulb"} className="h-5 w-5" />
        {correct ? "Nice! That's right." : "Not quite. Here's why:"}
      </p>
      <p className="t-support mt-1">{q.explanation}</p>
      {children}
    </div>
  );
}

/** A self-contained question with its own Check button (used outside lessons). */
export function ChoiceQuiz({ q, lessonId, onAnswered }: { q: Choice; lessonId: string; onAnswered?: (correct: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const correct = picked === q.answer;

  function check() {
    setChecked(true);
    (correct ? sounds.correct : sounds.wrong)();
    recordAnswer(q.id, lessonId, correct, q.prompt);
    onAnswered?.(correct);
  }

  return (
    <div className="space-y-3">
      <QuizOptions q={q} picked={picked} checked={checked} onPick={setPicked} />
      {!checked ? (
        <Button block onClick={check} disabled={picked === null}>
          Check answer
        </Button>
      ) : (
        <QuizFeedback q={q} correct={correct} />
      )}
    </div>
  );
}

const HINT_LABELS = ["Hint 1: the concept", "Hint 2: the syntax", "Hint 3: partial code", "Full solution"];

export function HintLadder({ ex }: { ex: CodeExercise }) {
  const p = useProgress();
  const shown = p.exercises[ex.id]?.hintsShown ?? 0;
  const items = [...ex.hints, ex.solution];
  return (
    <div className="space-y-2">
      {items.slice(0, shown).map((h, i) => (
        <div key={i} className="anim-pop rounded-2xl bg-accent-soft p-4">
          <p className="t-label mb-1 flex items-center gap-2 text-accent">
            <Icon name={i === 3 ? "check" : "bulb"} className="h-4 w-4" />
            {HINT_LABELS[i]}
            <span className="ml-auto flex gap-1" aria-hidden>
              {[0, 1, 2, 3].map((d) => (
                <span key={d} className={`h-1.5 w-1.5 rounded-full ${d <= i ? "bg-accent" : "bg-accent/25"}`} />
              ))}
            </span>
          </p>
          {i >= 2 ? <pre className="whitespace-pre-wrap rounded-xl bg-studio p-3 font-mono text-[14px] text-studio-ink">{h}</pre> : <p className="t-support">{h}</p>}
        </div>
      ))}
      {shown < 3 && (
        <Button variant="ghost" onClick={() => showHint(ex.id)}>
          {shown === 0 ? "Get a hint" : "Next hint"}
        </Button>
      )}
      {shown === 3 && (
        <Button variant="ghost" onClick={() => showHint(ex.id)}>
          Show the full solution
        </Button>
      )}
    </div>
  );
}

export function ExercisePanel({ ex, lessonId, onPassed, onOutput }: { ex: CodeExercise; lessonId: string; onPassed?: () => void; onOutput?: (output: string) => void }) {
  const p = useProgress();
  const solved = p.exercises[ex.id]?.solved;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <DifficultyBadge level={ex.difficulty} />
        {solved && <Pill tone="success">Solved</Pill>}
      </div>
      <p className="t-body whitespace-pre-line">{ex.expectedOutput ? ex.instructions.replace(ex.expectedOutput, "").trim() : ex.instructions}</p>
      {ex.expectedOutput && ex.instructions.includes(ex.expectedOutput) && (
        <div>
          <p className="t-label mb-1 text-muted">Expected output</p>
          <CodeBlock code={ex.expectedOutput} />
        </div>
      )}
      <CodeRunner
        initialCode={ex.starter}
        exercise={ex}
        onRun={(r, v) => {
          onOutput?.(r.output);
          if (!v) return;
          recordExercise(ex.id, lessonId, v.passed, r.error ? `${r.error.type} in "${ex.title}"` : v.message);
          if (v.passed) onPassed?.();
        }}
      />
      <HintLadder ex={ex} />
    </div>
  );
}
