import type { Choice } from "../data/types";
import { LESSONS } from "../data/lessons";
import { ALL_TOPICS } from "../data/curriculum";
import { explainError, KNOWN_ERRORS } from "./errors";
import { findExercise, findQuestion, type Progress } from "./progress";

export type TutorAction = "explain" | "example" | "explain-code" | "hint" | "test" | "exercise";

export interface TutorRequest {
  action: TutorAction | "message";
  text?: string;
}

export interface TutorReply {
  text: string;
  code?: string;
  quiz?: { lessonId: string; question: Choice };
  exerciseId?: string;
  /** Ask the UI to reveal the next hint for this exercise. */
  hintFor?: string;
}

/**
 * Any tutor backend implements this. A live AI provider must run behind a server
 * endpoint that holds the API key; the browser only sends the request and learner context.
 */
export interface TutorProvider {
  readonly live: boolean;
  respond(req: TutorRequest, progress: Progress): Promise<TutorReply>;
}

const completedLessons = (p: Progress) => ALL_TOPICS.filter((t) => p.lessons[t.id] && LESSONS[t.id]).map((t) => LESSONS[t.id]);
const contextLesson = (p: Progress) =>
  (p.focus.lessonId && LESSONS[p.focus.lessonId]) || ALL_TOPICS.map((t) => LESSONS[t.id]).find((l) => l && !p.lessons[l.id]) || completedLessons(p).pop() || LESSONS["l1-what-is-programming"];

function explainLine(raw: string): string {
  const l = raw.trim();
  if (!l) return "Blank line. It only makes the code easier to read.";
  if (l.startsWith("#")) return "A comment. Python ignores it; it is a note for humans.";
  if (/^import\s|^from\s.+import/.test(l)) return "Loads a module (a toolbox of ready-made code) so you can use it.";
  if (/^def\s/.test(l)) return "Defines a function: a named, reusable block of code.";
  if (/^return\b/.test(l)) return "Sends a value back from the function to whoever called it.";
  if (/^(if|elif)\b/.test(l)) return "Checks a condition. The indented lines below run only if it is True.";
  if (/^else\s*:/.test(l)) return "Runs the indented lines below when the conditions above were all False.";
  if (/^for\b/.test(l)) return "A loop: repeats the indented lines once for each item.";
  if (/^while\b/.test(l)) return "A loop: repeats the indented lines as long as the condition stays True.";
  if (/^[A-Za-z_]\w*\s*=\s*input\(/.test(l)) return "Asks the user to type something and stores their answer (always text) in a variable.";
  if (/^[A-Za-z_]\w*\s*=[^=]/.test(l)) return `Creates or updates the variable ${l.split("=")[0].trim()} and stores the value on the right in it.`;
  if (/^print\(/.test(l)) {
    const inner = l.slice(6, -1);
    if (/^["'].*["']$/.test(inner)) return "Shows the text in quotes on the screen.";
    if (/^[\d\s+\-*/().%]+$/.test(inner)) return "Calculates the maths inside the brackets and shows the result.";
    return "Shows the value inside the brackets on the screen.";
  }
  return "I can't break this line down in demo mode. Try running it in the playground and look at the output.";
}

function matchLesson(text: string, p: Progress) {
  const q = text.toLowerCase();
  const pool = ALL_TOPICS.map((t) => LESSONS[t.id]).filter(Boolean).filter((l) => p.lessons[l.id] || l.id === contextLesson(p).id);
  return pool.find((l) => l.keywords.some((k) => q.includes(k))) ?? pool.find((l) => q.includes(l.title.toLowerCase().replace("?", "")));
}

const looksLikeCode = (t: string) => t.includes("\n") || /\w+\(.*\)|^\s*\w+\s*=/.test(t);

/** Honest demo tutor: answers only from PyPath's own lesson content and rules. */
export const demoTutor: TutorProvider = {
  live: false,
  async respond(req, p) {
    const lesson = contextLesson(p);
    const text = req.text?.trim() ?? "";

    switch (req.action) {
      case "explain":
        return { text: `${lesson.title}\n\n${lesson.intro}\n\nThink of it this way: ${lesson.analogy}` };
      case "example":
        return { text: `Here's an example from "${lesson.title}". Try it in the playground and change it.`, code: lesson.demo.code };
      case "explain-code": {
        const code = text && looksLikeCode(text) ? text : p.playgroundCode;
        if (!code?.trim()) return { text: "Paste some code into the message box and press \"Explain this code\" again, or write code in the playground first." };
        const lines = code.split("\n").filter((l) => l.trim());
        return { text: "Line by line:\n\n" + lines.map((l, i) => `${i + 1}. ${l.trim()}\n   ${explainLine(l)}`).join("\n\n") };
      }
      case "hint": {
        const exId = p.focus.exerciseId ?? lesson.exercise.id;
        const found = findExercise(exId);
        if (!found) return { text: "Open an exercise first, then ask for a hint." };
        const shown = p.exercises[exId]?.hintsShown ?? 0;
        if (shown >= 4) return { text: `You've already seen every hint and the solution for "${found.exercise.title}". Try writing it again without looking.` };
        if (shown === 3) return { text: `You've seen all three hints for "${found.exercise.title}". If you want the full solution, open the exercise and choose "Show the full solution". Try once more first.`, exerciseId: exId };
        return { text: `Hint ${shown + 1} for "${found.exercise.title}":\n\n${found.exercise.hints[shown]}`, hintFor: exId };
      }
      case "test": {
        const wrongIds = [...new Set(p.mistakes.filter((m) => m.kind === "quiz").map((m) => m.ref))];
        const fromMistake = wrongIds.map(findQuestion).find(Boolean);
        const pool = (completedLessons(p).length ? completedLessons(p) : [lesson]).flatMap((l) => [...l.knowledge, ...l.mastery].map((q) => ({ lessonId: l.id, question: q })));
        const pick = fromMistake ? { lessonId: fromMistake.lesson.id, question: fromMistake.question } : pool[Math.floor(Math.random() * pool.length)];
        return { text: fromMistake ? "You missed this one before. Let's see if it has clicked:" : "Here's a question on what you've learned:", quiz: pick };
      }
      case "exercise": {
        const done = completedLessons(p);
        const unsolved = [...done, lesson].find((l) => !p.exercises[l.exercise.id]?.solved);
        const pick = unsolved ?? done[Math.floor(Math.random() * done.length)] ?? lesson;
        return {
          text: `Creating brand-new exercises needs a live AI model, which isn't connected. Here's an exercise from your lessons${unsolved ? " that you haven't solved yet" : " to practise again"}: "${pick.exercise.title}".`,
          exerciseId: pick.exercise.id,
        };
      }
    }

    // Free-text message
    if (!text) return { text: "Ask me anything about the lessons you've covered." };
    const err = KNOWN_ERRORS.find((e) => text.includes(e));
    if (err) return { text: `${err}: ${explainError(err)}` };
    if (looksLikeCode(text)) return demoTutor.respond({ action: "explain-code", text }, p);
    const match = matchLesson(text, p);
    if (match) return { text: `From the lesson "${match.title}":\n\n${match.intro}\n\n${match.why}\n\nAn analogy: ${match.analogy}` };
    const later = ALL_TOPICS.map((t) => LESSONS[t.id]).filter(Boolean).find((l) => l.keywords.some((k) => text.toLowerCase().includes(k)));
    if (later) return { text: `Good question! That's covered in the upcoming lesson "${later.title}". Finish the lessons before it first, because it builds on them.` };
    const titles = [...completedLessons(p), lesson].map((l) => `"${l.title}"`).join(", ");
    return {
      text: `In demo mode I can only answer from PyPath's lessons, and I couldn't match your question to one. A live AI tutor isn't connected yet. Try asking about: ${titles}, or paste code or an error message.`,
    };
  },
};

export const tutor: TutorProvider = demoTutor;
