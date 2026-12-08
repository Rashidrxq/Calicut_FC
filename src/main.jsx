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
import { newsSlug } from "./lib/news-reader.js";
const legacy = location.hash.startsWith("#/") ? location.hash.slice(2) : null;
const path = location.pathname.replace(/^\/+|\/+$/g, "") || "home";
const legacyPage = legacy && (Object.hasOwn(metadata, legacy) || newsSlug(legacy));
const page = legacyPage ? legacy : path;
const root = document.getElementById("root");
if (legacyPage) {
  location.replace((legacy === "home" ? "/" : "/" + legacy) + location.search);
} else {
  if (Object.hasOwn(metadata, page)) showClubIntro();
  if (root.dataset.page === page && root.hasChildNodes()) {
    hydrateRoot(root, <App page={page} />);
  } else {
    const info = metadata[page];
    document.title = info?.[0] || (newsSlug(page) ? "Club dispatch | Calicut FC" : "Page unavailable | Calicut FC");
    createRoot(root).render(<App page={page} />);
  }
}
