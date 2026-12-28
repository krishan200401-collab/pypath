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

export type StationSystem = "lights" | "air" | "doors";

/** Story content for a topic taught as a mission. The repair is the lesson's exercise and the debrief its mastery questions. */
export interface Mission {
  title: string;
  /** What the companion says, one tap at a time. */
  problem: string[];
  learn: string;
  /** Instructions in the correct order. `text` is also the exact line the repair program must print. */
  commands: { system: StationSystem; text: string }[];
  jumbled: StationSystem[];
  orderGoal: string;
  /** Shown when this system is switched on too early. */
  wrongOrder: Partial<Record<StationSystem, string>>;
  rightOrder: string;
  complete: string;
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
  mission?: Mission;
}

export interface Level {
  id: number;
  title: string;
  topics: { id: string; title: string }[];
}
