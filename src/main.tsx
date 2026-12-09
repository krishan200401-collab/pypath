import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { startTimeTracking } from "./lib/progress";
import { applyTheme } from "./lib/theme";
import "./index.css";

applyTheme();
startTimeTracking();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
