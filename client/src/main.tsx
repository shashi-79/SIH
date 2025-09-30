// Polyfill for process global to fix "process is not defined" error
if (typeof process === 'undefined') {
  (globalThis as any).process = { env: {} };
}

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
