const EXPLAIN: Record<string, string> = {
  SyntaxError: "Python could not understand the grammar of your code, so nothing ran. Look for a missing bracket, quote or colon near the line shown.",
  IndentationError: "The spaces at the start of a line are wrong. Top-level lines start at the left edge; lines inside a block must be indented the same amount.",
  NameError: "Python does not recognise a name you used. Check the spelling and capital letters, and that you created the variable before using it. Text needs quotes.",
  TypeError: "You combined values of types that don't work together, like adding text to a number. Convert one of them first, for example with str() or int().",
  ValueError: "The type was right but the value wasn't usable, like int(\"hello\").",
  ZeroDivisionError: "You divided by zero, which is impossible in maths, so Python stopped.",
  EOFError: "Your program called input() but there was no input left. Type a value in the Program input box, one line for each input().",
  IndexError: "You asked for a position that doesn't exist in a list or string. Positions start at 0.",
  KeyError: "You asked a dictionary for a key it doesn't contain.",
  AttributeError: "You used a method or property that this kind of value does not have. Check the spelling.",
  TimeoutError: "This usually means a loop that never ends. Check that your loop's condition eventually becomes False.",
};

export function explainError(type: string): string | undefined {
  return EXPLAIN[type];
}

export const KNOWN_ERRORS = Object.keys(EXPLAIN);
