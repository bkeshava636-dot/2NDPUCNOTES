import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

import {
  setAdminTokenGetter,
  setBaseUrl,
} from "@workspace/api-client-react";

import { getAdminToken } from "./lib/utils";

setBaseUrl(import.meta.env.VITE_API_URL);

setAdminTokenGetter(() => getAdminToken());

createRoot(document.getElementById("root")!).render(<App />);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Non-fatal: app continues working normally without service worker
    });
  });
}