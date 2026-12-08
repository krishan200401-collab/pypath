import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { startTimeTracking } from "./lib/progress";
import "./index.css";

startTimeTracking();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
