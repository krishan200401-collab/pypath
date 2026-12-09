import { useEffect, useRef, useState } from "react";
import { Button, CodeBlock, Icon, TopBar } from "../components/ui";
import { ChoiceQuiz } from "../components/Exercise";
import { tutor, type TutorAction, type TutorReply } from "../lib/tutor";
import { showHint, update, useProgress } from "../lib/progress";
import { LESSONS } from "../data/lessons";
import type { Navigate } from "../App";

type Msg = { from: "me" | "tutor"; text: string; reply?: TutorReply };

const ACTIONS: { id: TutorAction; label: string }[] = [
  { id: "explain", label: "Explain simply" },
  { id: "example", label: "Give an example" },
  { id: "explain-code", label: "Explain this code" },
  { id: "hint", label: "Give me a hint" },
  { id: "test", label: "Test my understanding" },
  { id: "exercise", label: "Give me another exercise" },
];

// Kept for the session so switching tabs doesn't clear the conversation.
let history: Msg[] = [];

export function TutorScreen({ go }: { go: Navigate }) {
  const p = useProgress();
  const [msgs, setMsgs] = useState<Msg[]>(history);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const focusLesson = p.focus.lessonId ? LESSONS[p.focus.lessonId] : undefined;

  useEffect(() => {
    history = msgs;
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs]);

  async function ask(action: TutorAction | "message", label: string) {
    setBusy(true);
    const t = text;
    setText("");
    setMsgs((m) => [...m, { from: "me", text: label }]);
    const [reply] = await Promise.all([tutor.respond({ action, text: t }, p), new Promise((r) => setTimeout(r, 450))]);
    if (reply.hintFor) showHint(reply.hintFor);
    setMsgs((m) => [...m, { from: "tutor", text: reply.text, reply }]);
    setBusy(false);
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col">
      <TopBar title="AI Tutor" />
      {!tutor.live && (
        <div className="mb-4 rounded-2xl bg-accent-soft p-4 text-[14px]">
          <span className="font-semibold text-accent">Demo mode. </span>
          No AI model is connected. Answers come from PyPath's lessons, hints and error guide, not from a live AI.
        </div>
      )}
      {focusLesson && (
        <p className="mb-4 text-[14px] text-muted">
          Helping with: <span className="font-medium text-ink">{focusLesson.title}</span>
        </p>
      )}

      <div className="space-y-4 pb-4">
        {msgs.length === 0 && (
          <div className="rounded-2xl bg-surface p-5">
            <p className="font-semibold">Hi! I'm your Python tutor.</p>
            <p className="mt-1 text-[15px] text-muted">Ask about a lesson, paste code or an error, or pick a quick action below. When you're stuck, I'll give hints one step at a time before showing a solution.</p>
          </div>
        )}
        {msgs.map((m, i) =>
          m.from === "me" ? (
            <div key={i} className="anim-msg ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent px-4 py-3 text-[15px] text-accent-ink">
              {m.text}
            </div>
          ) : (
            <div key={i} className="anim-msg max-w-[92%] space-y-3 rounded-2xl rounded-bl-md bg-surface px-4 py-3">
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{m.text}</p>
              {m.reply?.code && (
                <>
                  <CodeBlock code={m.reply.code} />
                  <Button variant="secondary" onClick={() => { update((s) => ({ ...s, playgroundCode: m.reply!.code })); go("playground"); }}>
                    Try it in the playground
                  </Button>
                </>
              )}
              {m.reply?.quiz && <ChoiceQuiz q={m.reply.quiz.question} lessonId={m.reply.quiz.lessonId} />}
              {m.reply?.exerciseId && (
                <Button variant="secondary" onClick={() => go(`exercise-${m.reply!.exerciseId}`)}>
                  Open exercise
                </Button>
              )}
            </div>
          ),
        )}
        {busy && (
          <div className="typing anim-msg flex w-16 items-center justify-center gap-1 rounded-2xl rounded-bl-md bg-surface px-4 py-4" aria-label="Tutor is typing">
            <span />
            <span />
            <span />
          </div>
        )}
        <div ref={end} />
      </div>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] -mx-5 bg-bg/95 px-5 pb-3 pt-2 backdrop-blur md:bottom-0 md:-mx-8 md:px-8">
        <div className="-mx-5 mb-3 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
          {ACTIONS.map((a) => (
            <button key={a.id} disabled={busy} onClick={() => ask(a.id, a.label)} className="min-h-10 flex-none rounded-full bg-surface px-4 text-[14px] font-medium hover:bg-surface-2 disabled:opacity-50">
              {a.label}
            </button>
          ))}
        </div>
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) ask("message", text.trim());
          }}
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (text.trim()) ask("message", text.trim());
              }
            }}
            rows={1}
            placeholder="Ask a question or paste code"
            aria-label="Message the tutor"
            className="max-h-40 min-h-11 flex-1 resize-none rounded-xl bg-surface px-4 py-2.5 text-[16px] outline-none focus:ring-2 focus:ring-accent"
          />
          <Button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="w-11 px-0">
            <Icon name="send" />
          </Button>
        </form>
      </div>
    </div>
  );
}
