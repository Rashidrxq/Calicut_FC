import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "./style.css";
import { App } from "./App";
import { metadata } from "./route-meta";
import { legacyDestination, pageForPath } from "./seo/routes.mjs";
const destination = legacyDestination(location.hash, location.search, metadata);
const page = pageForPath(location.pathname, metadata) || "not-found";
const root = document.getElementById("root");
if (destination) {
  location.replace(destination);
} else if (root.dataset.page === page && root.hasChildNodes()) {
  hydrateRoot(root, <App page={page} />);
} else {
  const info = metadata[page];
  document.title = info?.[0] || "Page unavailable | Calicut FC";
  createRoot(root).render(<App page={page} />);
}
