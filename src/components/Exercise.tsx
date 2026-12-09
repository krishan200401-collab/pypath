import { useState } from "react";
import type { Choice, CodeExercise } from "../data/types";
import { Button, CodeBlock, Pill } from "./ui";
import { CodeRunner } from "./CodeRunner";
import { sounds } from "../lib/fx";
import { recordAnswer, recordExercise, showHint, useProgress } from "../lib/progress";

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
      <p className="text-[17px] font-medium">{q.prompt}</p>
      {q.code && <CodeBlock code={q.code} />}
      <div className="space-y-2" role="radiogroup" aria-label={q.prompt}>
        {q.options.map((o, i) => {
          const state = !checked ? (picked === i ? "ring-2 ring-accent bg-accent-soft" : "bg-surface-2") : i === q.answer ? `bg-success-soft ring-2 ring-success ${correct ? "anim-pop" : ""}` : i === picked ? "bg-danger-soft ring-2 ring-danger anim-shake" : "bg-surface-2 opacity-60";
          return (
            <button key={i} role="radio" aria-checked={picked === i} disabled={checked} onClick={() => setPicked(i)} className={`block min-h-12 w-full rounded-xl px-4 py-3 text-left text-[15px] transition ${state}`}>
              {o}
            </button>
          );
        })}
      </div>
      {!checked ? (
        <Button block onClick={check} disabled={picked === null}>
          Check answer
        </Button>
      ) : (
        <div className={`anim-pop rounded-xl p-4 ${correct ? "bg-success-soft" : "bg-danger-soft"}`} role="status">
          <p className={`font-semibold ${correct ? "text-success" : "text-danger"}`}>{correct ? "Correct" : "Not quite"}</p>
          <p className="mt-1 text-[15px]">{q.explanation}</p>
        </div>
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
        <div key={i} className="anim-pop rounded-xl bg-accent-soft p-4">
          <p className="mb-1 text-[13px] font-semibold text-accent">{HINT_LABELS[i]}</p>
          {i >= 2 ? <pre className="whitespace-pre-wrap font-mono text-[14px]">{h}</pre> : <p className="text-[15px]">{h}</p>}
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

export function ExercisePanel({ ex, lessonId, onPassed }: { ex: CodeExercise; lessonId: string; onPassed?: () => void }) {
  const p = useProgress();
  const solved = p.exercises[ex.id]?.solved;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Pill tone="accent">{ex.difficulty}</Pill>
        {solved && <Pill tone="success">Solved</Pill>}
      </div>
      <p className="whitespace-pre-line text-[16px] leading-relaxed">{ex.expectedOutput ? ex.instructions.replace(ex.expectedOutput, "").trim() : ex.instructions}</p>
      {ex.expectedOutput && ex.instructions.includes(ex.expectedOutput) && (
        <div>
          <p className="mb-1 text-[13px] font-medium text-muted">Expected output</p>
          <CodeBlock code={ex.expectedOutput} />
        </div>
      )}
      <CodeRunner
        initialCode={ex.starter}
        exercise={ex}
        onRun={(r, v) => {
          if (!v) return;
          recordExercise(ex.id, lessonId, v.passed, r.error ? `${r.error.type} in "${ex.title}"` : v.message);
          if (v.passed) onPassed?.();
        }}
      />
      <HintLadder ex={ex} />
    </div>
  );
}
