// Theme choice: follow the device, or force light or dark. Stored outside the progress data.
export type ThemeChoice = "system" | "light" | "dark";
const KEY = "pypath.theme";

export function getTheme(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

export function applyTheme(choice: ThemeChoice = getTheme()) {
  const root = document.documentElement;
  if (choice === "system") delete root.dataset.theme;
  else root.dataset.theme = choice;
}

export function setTheme(choice: ThemeChoice) {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* not saved; applies for this visit */
  }
  applyTheme(choice);
}
