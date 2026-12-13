import { useEffect, useState } from "react";
import { reconcileFixtures } from "./editorial-live.js";
import { liveNewsArticles } from "./news-reader.js";

const DEFAULT_API = "http://127.0.0.1:3001/api/v1/public";
const cache = new Map();

export function publicApiBase() {
  const configured =
    typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE
      ? String(import.meta.env.VITE_API_BASE)
      : DEFAULT_API;
  return configured.replace(/\/+$/, "");
}

export function resolvePublicMediaSrc(src) {
  if (!src) return undefined;
  if (/^https?:\/\//i.test(src) || src.startsWith("/")) return src;
  return "/" + src.replace(/^\//, "");
}

function fetchPublic(path) {
  if (typeof fetch !== "function" || typeof window === "undefined") return Promise.resolve(null);
  if (!cache.has(path)) {
    cache.set(
      path,
      fetch(`${publicApiBase()}${path}`, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
    );
  }
  return cache.get(path);
}

export function useLivePlayers(fallback) {
  const [items, setItems] = useState(fallback);
  useEffect(() => {
    let active = true;
    fetchPublic("/players").then((rows) => {
      if (!active || !Array.isArray(rows) || rows.length === 0) return;
      const bySlug = new Map(fallback.map((p) => [p.slug, p]));
      setItems(
        rows.map((r) => {
          const base = bySlug.get(r.slug) || {};
          return {
            ...base,
            id: r.id,
            slug: r.slug,
            name: r.name,
            number: r.number,
            position: r.position,
            country: r.country,
            photo: r.photoUrl || r.photo || base.photo || null,
          };
        }),
      );
    });
    return () => {
      active = false;
    };
  }, [fallback]);
  return items;
}

export function usePublicNews(fallback) {
  const [news, setNews] = useState({ items: fallback, status: "loading" });
  useEffect(() => {
    let active = true;
    fetchPublic("/news").then((rows) => {
      if (!active) return;
      setNews(Array.isArray(rows)
        ? { items: liveNewsArticles(rows, fallback), status: "ready" }
        : { items: fallback, status: "offline" });
    });
    return () => { active = false; };
  }, [fallback]);
  return news;
}

export function useLiveNews(fallback) {
  return usePublicNews(fallback).items;
}

export function useLiveFixtures(fallback) {
  const [data, setData] = useState(fallback);
  useEffect(() => {
    let active = true;
    fetchPublic("/fixtures").then((rows) => {
      if (!active || !Array.isArray(rows) || rows.length === 0) return;
      setData(reconcileFixtures(rows, fallback));
    });
    return () => {
      active = false;
    };
  }, [fallback]);
  return data;
}

export function useLiveHonours(fallback) {
  const [items, setItems] = useState(fallback);
  useEffect(() => {
    let active = true;
    fetchPublic("/honours").then((rows) => {
      if (!active || !Array.isArray(rows) || rows.length === 0) return;
      const byKey = new Map(fallback.map((h) => [`${h.season}:${h.honour}`, h]));
      setItems(
        rows.map((r) => ({
          ...(byKey.get(`${r.season}:${r.honour}`) || {}),
          id: r.id,
          season: r.season,
          year: r.year,
          honour: r.honour,
          summary: r.summary || "",
        })),
      );
    });
    return () => {
      active = false;
    };
  }, [fallback]);
  return items;
}

export function useLiveStore(fallback) {
  const [items, setItems] = useState(fallback);
  useEffect(() => {
    let active = true;
    fetchPublic("/store").then((rows) => {
      if (!active || !Array.isArray(rows) || rows.length === 0) return;
      const bySlug = new Map(fallback.map((p) => [p.id, p]));
      setItems(
        rows.map((r) => {
          const base = bySlug.get(r.slug) || {};
          return {
            ...base,
            id: r.slug,
            name: r.name,
            category: r.category,
            description: r.description || base.description || "",
            priceInr: r.priceInr,
            imageUrl: r.resolvedImageUrl || r.imageUrl || null,
            sizes: r.variants?.sizes || base.sizes || ["One size"],
          };
        }),
      );
    });
    return () => {
      active = false;
    };
  }, [fallback]);
  return items;
}

export function useLiveMoments(fallback) {
  const [items, setItems] = useState(fallback);
  useEffect(() => {
    let active = true;
    fetchPublic("/moments").then((rows) => {
      if (!active || !Array.isArray(rows) || rows.length === 0) return;
      setItems(
        rows.map((r) => ({
          id: r.id,
          title: r.title,
          category: r.kind,
          youtubeId: r.externalUrl || "",
          mediaUrl: r.resolvedMediaUrl || r.mediaUrl || null,
        })),
      );
    });
    return () => {
      active = false;
    };
  }, [fallback]);
  return items;
}

export function useLiveSponsors() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let active = true;
    fetchPublic("/sponsors").then((rows) => {
      if (!active || !Array.isArray(rows)) return;
      setItems(rows);
    });
    return () => {
      active = false;
    };
  }, []);
  return items;
}

export function useLiveSettings(initial = {}) {
  const [settings, setSettings] = useState(initial);
  useEffect(() => {
    let active = true;
    fetchPublic("/settings").then((rows) => {
      if (!active) return;
      setSettings(Array.isArray(rows) ? Object.fromEntries(rows.map((r) => [r.key, r.value])) : {});
    });
    return () => {
      active = false;
    };
  }, []);
  return settings;
}

export function useLiveClubSections(fallback) {
  const settings = useLiveSettings();
  const sections = settings?.["club-info"]?.sections;
  return Array.isArray(sections) && sections.length ? sections : fallback;
}
