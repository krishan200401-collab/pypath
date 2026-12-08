export type Difficulty = "Easy" | "Medium" | "Hard" | "Expert";

export interface Choice {
  id: string;
  prompt: string;
  code?: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface CodeExercise {
  id: string;
  title: string;
  difficulty: Difficulty;
  instructions: string;
  starter: string;
  /** Exact stdout required (trailing whitespace ignored). */
  expectedOutput?: string;
  /** Python run after the learner's code; `__out__` holds their stdout. Raise AssertionError("message") to fail. */
  check?: string;
  /** Progressive hints: concept, syntax, partial code. The solution is the 4th step. */
  hints: [string, string, string];
  solution: string;
}

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  intro: string;
  why: string;
  analogy: string;
  syntax: { text: string; code: string };
  demo: { code: string; lines: { line: string; note: string }[] };
  exercise: CodeExercise;
  knowledge: Choice[];
  summary: string[];
  mastery: Choice[];
  keywords: string[];
}

export interface Level {
  id: number;
  title: string;
  topics: { id: string; title: string }[];
}
