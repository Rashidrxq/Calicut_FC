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
import { metadata } from "./route-meta";
import "./posthog";
const legacy = location.hash.startsWith("#/") ? location.hash.slice(2) : null;
const path = location.pathname.replace(/^\/+|\/+$/g, "") || "home";
const page = legacy && Object.hasOwn(metadata, legacy) ? legacy : path;
const root = document.getElementById("root");
if (legacy && Object.hasOwn(metadata, legacy)) {
  location.replace((legacy === "home" ? "/" : "/" + legacy) + location.search);
} else {
  if (Object.hasOwn(metadata, page)) showClubIntro();
  if (root.dataset.page === page && root.hasChildNodes()) {
    hydrateRoot(root, <App page={page} />);
  } else {
    const info = metadata[page];
    document.title = info?.[0] || "Page unavailable | Calicut FC";
    createRoot(root).render(<App page={page} />);
  }
}
