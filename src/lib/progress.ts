import { useSyncExternalStore } from "react";
import { LEVELS, ALL_TOPICS } from "../data/curriculum";
import { LESSONS } from "../data/lessons";

export interface Mistake {
  at: string;
  lessonId: string;
  kind: "quiz" | "code";
  ref: string; // question id or exercise id
  note: string;
}

export interface Progress {
  version: 1;
  lessons: Record<string, { completedAt: string; mastery: number }>;
  exercises: Record<string, { attempts: number; solved: boolean; hintsShown: number }>;
  mistakes: Mistake[];
  /** Local day (YYYY-MM-DD) -> seconds of active learning. */
  time: Record<string, number>;
  /** Local day -> number of learning actions (answers, runs, completions). */
  actions: Record<string, number>;
  dailyGoalMinutes: number;
  focus: { lessonId?: string; exerciseId?: string };
  playgroundCode?: string;
}

const KEY = "pypath.progress.v1";
const empty = (): Progress => ({
  version: 1, lessons: {}, exercises: {}, mistakes: [], time: {}, actions: {}, dailyGoalMinutes: 10, focus: {},
});

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty();
  } catch {
    return empty();
  }
}

let state = load();
let storageOk = true;
const subs = new Set<() => void>();

export function update(fn: (p: Progress) => Progress) {
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    storageOk = false;
  }
  subs.forEach((s) => s());
}

export const canPersist = () => storageOk;

export function useProgress() {
  return useSyncExternalStore((cb) => (subs.add(cb), () => void subs.delete(cb)), () => state);
}

export const today = (d = new Date()) => d.toLocaleDateString("en-CA");

const bump = (p: Progress): Progress => ({ ...p, actions: { ...p.actions, [today()]: (p.actions[today()] ?? 0) + 1 } });

export function completeLesson(lessonId: string, mastery: number) {
  update((p) => {
    const prev = p.lessons[lessonId];
    const best = Math.max(mastery, prev?.mastery ?? 0);
    return bump({ ...p, lessons: { ...p.lessons, [lessonId]: { completedAt: prev?.completedAt ?? new Date().toISOString(), mastery: best } } });
  });
}

export function recordExercise(exerciseId: string, lessonId: string, passed: boolean, note: string) {
  update((p) => {
    const e = p.exercises[exerciseId] ?? { attempts: 0, solved: false, hintsShown: 0 };
    const next = { ...p, exercises: { ...p.exercises, [exerciseId]: { ...e, attempts: e.attempts + 1, solved: e.solved || passed } } };
    if (!passed) next.mistakes = [...p.mistakes, { at: new Date().toISOString(), lessonId, kind: "code" as const, ref: exerciseId, note }].slice(-200);
    return bump(next);
  });
}

export function recordAnswer(questionId: string, lessonId: string, correct: boolean, note: string) {
  update((p) =>
    bump(correct ? p : { ...p, mistakes: [...p.mistakes, { at: new Date().toISOString(), lessonId, kind: "quiz" as const, ref: questionId, note }].slice(-200) }),
  );
}

export function showHint(exerciseId: string) {
  update((p) => {
    const e = p.exercises[exerciseId] ?? { attempts: 0, solved: false, hintsShown: 0 };
    return { ...p, exercises: { ...p.exercises, [exerciseId]: { ...e, hintsShown: Math.min(4, e.hintsShown + 1) } } };
  });
}

export function setFocus(focus: Progress["focus"]) {
  update((p) => ({ ...p, focus }));
}

/** Count active learning time while the page is visible and the learner interacted in the last 2 minutes. */
export function startTimeTracking() {
  let last = Date.now();
  const mark = () => (last = Date.now());
  ["pointerdown", "keydown", "scroll"].forEach((e) => window.addEventListener(e, mark, { passive: true }));
  window.setInterval(() => {
    if (document.visibilityState === "visible" && Date.now() - last < 120000) {
      update((p) => ({ ...p, time: { ...p.time, [today()]: (p.time[today()] ?? 0) + 15 } }));
    }
  }, 15000);
}

// ---------- Derived values ----------

export function isTopicUnlocked(p: Progress, topicId: string) {
  const i = ALL_TOPICS.findIndex((t) => t.id === topicId);
  return i <= 0 || !!p.lessons[ALL_TOPICS[i - 1].id] || !!p.lessons[topicId];
}

export function isLevelUnlocked(p: Progress, levelId: number) {
  return isTopicUnlocked(p, LEVELS[levelId - 1].topics[0].id);
}

export function nextTopic(p: Progress) {
  return ALL_TOPICS.find((t) => !p.lessons[t.id]) ?? ALL_TOPICS[ALL_TOPICS.length - 1];
}

export function lastCompleted(p: Progress) {
  return [...ALL_TOPICS].reverse().find((t) => p.lessons[t.id]);
}

export function streak(p: Progress) {
  const active = (d: Date) => (p.actions[today(d)] ?? 0) > 0;
  const d = new Date();
  if (!active(d)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (active(d)) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function stats(p: Progress) {
  const done = Object.keys(p.lessons).length;
  return {
    lessonsDone: done,
    exercisesSolved: Object.values(p.exercises).filter((e) => e.solved).length,
    mastered: Object.values(p.lessons).filter((l) => l.mastery >= 1).length,
    streak: streak(p),
    overall: done / ALL_TOPICS.length,
    totalSeconds: Object.values(p.time).reduce((a, b) => a + b, 0),
    todaySeconds: p.time[today()] ?? 0,
  };
}

/** Code exercises from lessons the learner has unlocked. */
export function availableExercises(p: Progress) {
  return ALL_TOPICS.filter((t) => LESSONS[t.id] && isTopicUnlocked(p, t.id)).map((t) => ({ lesson: LESSONS[t.id], exercise: LESSONS[t.id].exercise }));
}

export function findExercise(id: string) {
  const lesson = Object.values(LESSONS).find((l) => l.exercise.id === id);
  return lesson ? { lesson, exercise: lesson.exercise } : undefined;
}

/** Latest mistake per question or exercise, newest first. Skips ones whose content no longer exists. */
export function mistakesToReview(p: Progress) {
  const seen = new Set<string>();
  return [...p.mistakes].reverse().filter((m) => !seen.has(m.ref) && seen.add(m.ref) && (m.kind === "quiz" ? findQuestion(m.ref) : findExercise(m.ref)));
}

export function findQuestion(id: string) {
  for (const lesson of Object.values(LESSONS)) {
    const q = [...lesson.knowledge, ...lesson.mastery].find((c) => c.id === id);
    if (q) return { lesson, question: q };
  }
}
