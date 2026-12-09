import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button, Card, CodeBlock, Icon, IconTile, Pill, TopBar } from "../components/ui";
import { Companion } from "../components/Companion";
import { Sheet } from "../components/Sheet";
import { ChoiceQuiz } from "../components/Exercise";
import { tutor, type TutorAction, type TutorReply } from "../lib/tutor";
import { showHint, update, useProgress } from "../lib/progress";
import { LESSONS } from "../data/lessons";
import type { Navigate } from "../App";

type Msg = { from: "me" | "tutor"; text: string; reply?: TutorReply };

const ACTIONS: { id: TutorAction; label: string; icon: string; color: string }[] = [
  { id: "explain", label: "Explain simply", icon: "sparkle", color: "var(--accent)" },
  { id: "example", label: "Give an example", icon: "list", color: "var(--lv3)" },
  { id: "explain-code", label: "Explain this code", icon: "brackets", color: "var(--lv5)" },
  { id: "hint", label: "Give me a hint", icon: "bulb", color: "var(--warning)" },
  { id: "test", label: "Test my understanding", icon: "question", color: "var(--success)" },
  { id: "exercise", label: "Give me another exercise", icon: "target", color: "var(--secondary)" },
];

/** Renders `inline code` spans inside tutor text. */
function RichText({ text }: { text: string }) {
  return (
    <p className="t-body whitespace-pre-wrap">
      {text.split(/(`[^`\n]+`)/).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code key={i} className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em]">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </p>
  );
}

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard refused; nothing to do */
        }
      }}
    >
      <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

// Kept for the session so switching tabs doesn't clear the conversation.
let history: Msg[] = [];

export function TutorScreen({ go }: { go: Navigate }) {
  const p = useProgress();
  const [msgs, setMsgs] = useState<Msg[]>(history);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [aboutDemo, setAboutDemo] = useState(false);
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

  const send = () => text.trim() && !busy && ask("message", text.trim());

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-6rem)] max-w-2xl flex-col md:min-h-[calc(100dvh-2rem)]">
      <TopBar
        title={
          <span className="flex items-center gap-3">
            <Companion pose={busy ? "thinking" : "idle"} size={40} />
            AI Tutor
          </span>
        }
        right={
          !tutor.live && (
            <button onClick={() => setAboutDemo(true)} className="min-h-11 rounded-full" aria-label="Demo mode: what this means">
              <Pill tone="accent">
                Demo mode <Icon name="question" className="h-3.5 w-3.5" />
              </Pill>
            </button>
          )
        }
      />
      {aboutDemo && (
        <Sheet title="About demo mode" onClose={() => setAboutDemo(false)}>
          <p className="t-body mt-2 text-muted">No AI model is connected. Answers come from PyPath's lessons, hints and error guide, not from a live AI. It can explain lessons, give hints, quiz you and suggest exercises from your lessons.</p>
          <Button block className="mt-5" onClick={() => setAboutDemo(false)}>
            Got it
          </Button>
        </Sheet>
      )}
      {focusLesson && (
        <p className="t-support mb-4 text-muted">
          Helping with: <span className="font-medium text-ink">{focusLesson.title}</span>
        </p>
      )}

      <div className="space-y-4 pb-4">
        {msgs.length === 0 && (
          <>
            <Card tier="quiet">
              <p className="t-card">Hi! I'm your Python tutor.</p>
              <p className="t-support mt-1 text-muted">Ask about a lesson, paste code or an error, or pick an action. When you're stuck, I'll give hints one step at a time before showing a solution.</p>
            </Card>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
              {ACTIONS.map((a, i) => (
                <Card key={a.id} onClick={busy ? undefined : () => ask(a.id, a.label)} style={{ "--i": i } as CSSProperties} className="anim-stagger p-4!">
                  <IconTile name={a.icon} color={a.color} size={36} />
                  <p className="t-support mt-3 font-medium">{a.label}</p>
                </Card>
              ))}
            </div>
          </>
        )}
        {msgs.map((m, i) =>
          m.from === "me" ? (
            <div key={i} className="t-body anim-msg ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent px-4 py-3 text-accent-ink">
              {m.text}
            </div>
          ) : (
            <div key={i} className="anim-msg flex items-start gap-2">
              <Companion size={32} />
              <div className={`min-w-0 max-w-[88%] space-y-3 rounded-2xl rounded-tl-md px-4 py-3 ${m.reply?.hintFor ? "border border-warning/40 bg-warning-soft" : "bg-surface"}`}>
                {m.reply?.hintFor && (
                  <p className="t-label flex items-center gap-1.5 text-warning">
                    <Icon name="bulb" className="h-4 w-4" /> Hint
                  </p>
                )}
                <RichText text={m.text} />
                {m.reply?.code && (
                  <>
                    <CodeBlock code={m.reply.code} />
                    <div className="flex flex-wrap gap-2">
                      <CopyButton code={m.reply.code} />
                      <Button variant="secondary" onClick={() => { update((s) => ({ ...s, playgroundCode: m.reply!.code })); go("playground"); }}>
                        <Icon name="play" className="h-4 w-4" /> Open in playground
                      </Button>
                    </div>
                  </>
                )}
                {m.reply?.quiz && <ChoiceQuiz q={m.reply.quiz.question} lessonId={m.reply.quiz.lessonId} />}
                {m.reply?.exerciseId && (
                  <Button variant="secondary" onClick={() => go(`exercise-${m.reply!.exerciseId}`)}>
                    Open exercise
                  </Button>
                )}
              </div>
            </div>
          ),
        )}
        {busy && (
          <div className="anim-msg flex items-start gap-2">
            <Companion pose="thinking" size={32} />
            <div className="typing flex w-16 items-center justify-center gap-1 rounded-2xl rounded-tl-md bg-surface px-4 py-4" aria-label="Tutor is typing">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
        <div ref={end} />
      </div>

      <div className="sticky mt-auto bottom-[calc(3.5rem+env(safe-area-inset-bottom))] -mx-5 bg-bg/95 px-5 pb-3 pt-2 backdrop-blur md:bottom-0 md:-mx-8 md:px-8">
        {msgs.length > 0 && (
          <div className="-mx-5 mb-2 flex gap-2 overflow-x-auto px-5 pb-1 [mask-image:linear-gradient(to_right,transparent,#000_1.25rem,#000_calc(100%-1.25rem),transparent)] md:mx-0 md:flex-wrap md:px-0 md:[mask-image:none]">
            {ACTIONS.map((a) => (
              <button key={a.id} disabled={busy} onClick={() => ask(a.id, a.label)} className="t-support flex min-h-10 flex-none items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 font-medium transition hover:bg-surface-2 disabled:opacity-50">
                <span style={{ color: a.color }}><Icon name={a.icon} className="h-4 w-4" /></span>
                {a.label}
              </button>
            ))}
          </div>
        )}
        <form
          className="flex items-end gap-2 rounded-[22px] border border-line bg-surface p-1.5 pl-4 focus-within:ring-2 focus-within:ring-accent"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={1}
            placeholder="Ask a question or paste code"
            aria-label="Message the tutor"
            className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2 text-[16px] outline-none focus-visible:outline-none"
          />
          <Button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="h-10 min-h-10 w-10 rounded-full px-0">
            <Icon name="send" />
          </Button>
        </form>
      </div>
    </div>
  );
}
