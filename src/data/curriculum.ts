import type { Level } from "./types";

const slug = (s: string) =>
  s.toLowerCase().replace(/\(\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const level = (id: number, title: string, topics: string[]): Level => ({
  id,
  title,
  topics: topics.map((t) => ({ id: `l${id}-${slug(t)}`, title: t })),
});

export const LEVELS: Level[] = [
  level(1, "Absolute Beginner", [
    "What is programming?", "What is Python?", "How programming languages work",
    "Installing and running Python", "Understanding code editors", "print()", "Comments",
    "Variables", "Data types", "Strings", "Integers and floats", "Booleans",
    "Type conversion", "Basic operators", "User input",
  ]),
  level(2, "Python Fundamentals", [
    "Comparison operators", "Logical operators", "if, elif, else", "Nested conditions",
    "for loops", "while loops", "break and continue", "range()", "Basic problem-solving",
  ]),
  level(3, "Data Structures", [
    "Lists", "Tuples", "Sets", "Dictionaries", "Indexing and slicing", "List methods",
    "Dictionary methods", "Nested data structures", "Iterating through collections",
  ]),
  level(4, "Functions and Modular Programming", [
    "Defining functions", "Parameters and arguments", "Return statements", "Scope",
    "Default arguments", "Keyword arguments", "Lambda functions", "Modules", "Imports", "Packages",
  ]),
  level(5, "Intermediate Python", [
    "String manipulation", "List comprehensions", "Dictionary comprehensions",
    "Exception handling", "File handling", "Reading and writing files", "Working with JSON",
    "Working with dates and times", "Useful built-in functions",
  ]),
  level(6, "Object-Oriented Programming", [
    "Classes and objects", "Attributes and methods", "Constructors", "self", "Inheritance",
    "Encapsulation", "Polymorphism", "Composition", "Practical OOP applications",
  ]),
  level(7, "Advanced Python", [
    "Iterators", "Generators", "Decorators", "Context managers", "Regular expressions",
    "Advanced comprehensions", "Type hints", "Virtual environments", "Dependency management",
    "Async programming", "Testing and debugging", "Performance and optimization",
  ]),
  level(8, "Real-World Python Development", [
    "APIs and HTTP requests", "Working with databases", "SQLite", "SQL fundamentals",
    "Web development fundamentals", "Backend development", "Authentication fundamentals",
    "Data processing", "Automation and scripting", "Git and GitHub", "Application architecture",
    "Deployment fundamentals",
  ]),
];

export const ALL_TOPICS = LEVELS.flatMap((l) => l.topics.map((t) => ({ ...t, level: l.id })));
