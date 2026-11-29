import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource/barlow/latin-300.css";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "./style.css";
import "./components/club-loader.css";
import "./components/kit-theme.css";
import { showClubIntro } from "./components/club-loader";
import { App } from "./App";
import { RouteErrorBoundary } from "./resilience/RouteErrorBoundary.js";
import { metadata } from "./route-meta";
import {resolveLocation} from "./routes/registry.js";
const {page,redirect,known}=resolveLocation(location.pathname,location.hash,location.search,metadata);
const root = document.getElementById("root");
if (redirect) {
  location.replace(redirect);
} else {
  if (known) {
    try { showClubIntro(); } catch { /* Optional intro must never prevent application startup. */ }
  }
  if (root.dataset.page === page && root.hasChildNodes()) {
    hydrateRoot(root, <RouteErrorBoundary root><App page={page} /></RouteErrorBoundary>);
  } else {
    const info = known ? metadata[page] : undefined;
    document.title = info?.[0] || "Page unavailable | Calicut FC";
    createRoot(root).render(<RouteErrorBoundary root><App page={page} /></RouteErrorBoundary>);
  }
}
