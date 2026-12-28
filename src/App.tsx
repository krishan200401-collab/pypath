import { useEffect, useState } from "react";
import { Icon } from "./components/ui";
import { AchievementToast } from "./components/AchievementToast";
import { HomeScreen } from "./screens/HomeScreen";
import { LearnScreen } from "./screens/LearnScreen";
import { LessonScreen } from "./screens/LessonScreen";
import { MissionScreen } from "./screens/MissionScreen";
import { LESSONS } from "./data/lessons";
import { TutorScreen } from "./screens/TutorScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { ExerciseScreen, MistakesScreen, PlaygroundScreen, PracticeScreen } from "./screens/PracticeScreens";

export type Navigate = (route: string) => void;

const TABS = [
  { id: "home", label: "Home" },
  { id: "learn", label: "Learn" },
  { id: "practice", label: "Practice" },
  { id: "tutor", label: "AI Tutor" },
  { id: "profile", label: "Profile" },
] as const;

const readRoute = () => location.hash.slice(1) || "home";

// Every load starts on Home, even if the saved or restored address ends in another screen.
if (location.hash) history.replaceState(null, "", location.pathname + location.search);

export default function App() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const on = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);

  const go: Navigate = (r) => {
    if (location.hash.slice(1) === r) return;
    location.hash = r;
  };

  const inLesson = route.startsWith("lesson-");
  const tab = route.startsWith("lesson-") ? "learn" : route.startsWith("exercise-") || route === "mistakes" || route === "playground" ? "practice" : route;

  let screen;
  const lesson = inLesson ? LESSONS[route.slice(7)] : undefined;
  if (lesson?.mission) screen = <MissionScreen key={route} lesson={lesson} mission={lesson.mission} go={go} />;
  else if (inLesson) screen = <LessonScreen key={route} id={route.slice(7)} go={go} />;
  else if (route.startsWith("exercise-")) screen = <ExerciseScreen key={route} id={route.slice(9)} go={go} />;
  else if (route === "learn") screen = <LearnScreen go={go} />;
  else if (route === "practice") screen = <PracticeScreen go={go} />;
  else if (route === "playground") screen = <PlaygroundScreen go={go} />;
  else if (route === "mistakes") screen = <MistakesScreen go={go} />;
  else if (route === "tutor") screen = <TutorScreen go={go} />;
  else if (route === "profile") screen = <ProfileScreen />;
  else screen = <HomeScreen go={go} />;

  return (
    <div className="min-h-dvh md:flex">
      <AchievementToast />
      <nav
        aria-label="Main"
        className={`${inLesson ? "hidden md:flex" : "flex"} fixed inset-x-0 bottom-0 z-30 justify-around border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:sticky md:top-0 md:h-dvh md:self-start md:w-60 md:flex-none md:flex-col md:justify-start md:gap-1 md:border-r md:border-t-0 md:px-3 md:py-6`}
      >
        <p className="mb-6 hidden px-3 font-display text-[22px] font-bold md:block">
          Py<span className="text-accent">Path</span>
        </p>
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => go(t.id)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[12px] font-medium transition md:min-h-11 md:flex-none md:flex-row md:justify-start md:gap-3 md:rounded-xl md:px-3 md:text-[15px] ${active ? "text-accent md:bg-accent-soft" : "text-muted hover:text-ink md:hover:bg-surface-2"}`}
            >
              <span key={active ? "on" : "off"} className={active ? "anim-bounce" : ""}>
                <Icon name={t.id} className="h-6 w-6 md:h-5 md:w-5" />
              </span>
              {t.label}
            </button>
          );
        })}
      </nav>
      <main className={`flex-1 px-5 md:px-8 ${inLesson ? "pb-6" : "pb-24 md:pb-8"}`}>
        <div key={inLesson ? route : tab + route} className="anim-screen">{screen}</div>
      </main>
    </div>
  );
}
