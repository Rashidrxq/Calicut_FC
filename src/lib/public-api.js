import { useEffect, useState } from "react";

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

export function useLiveNews(fallback) {
  const [items, setItems] = useState(fallback);
  useEffect(() => {
    let active = true;
    fetchPublic("/news").then((rows) => {
      if (!active || !Array.isArray(rows) || rows.length === 0) return;
      setItems(
        rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          category: r.category,
          date: r.publishedAt ? String(r.publishedAt).slice(0, 10) : "",
          title: r.title,
          summary: r.summary,
          body: r.body,
          source: "Calicut FC",
          url: `#/news/${r.slug}`,
          imageUrl: r.coverImageUrl || r.coverImage || null,
        })),
      );
    });
    return () => {
      active = false;
    };
  }, [fallback]);
  return items;
}

export function useLiveFixtures(fallback) {
  const [data, setData] = useState(fallback);
  useEffect(() => {
    let active = true;
    fetchPublic("/fixtures").then((rows) => {
      if (!active || !Array.isArray(rows) || rows.length === 0) return;
      const results = [];
      const upcoming = [];
      for (const r of rows) {
        if (r.matchStatus === "COMPLETED" && r.clubScore != null && r.opponentScore != null) {
          results.push({
            date: r.kickoffAt ? String(r.kickoffAt).slice(0, 10) : "",
            home: r.isHome ? "Calicut FC" : r.opponent,
            away: r.isHome ? r.opponent : "Calicut FC",
            score: r.isHome ? [r.clubScore, r.opponentScore] : [r.opponentScore, r.clubScore],
            venue: r.venue,
            opponentCrestUrl: r.opponentCrestUrl || null,
          });
        } else if (r.matchStatus === "SCHEDULED" || r.matchStatus === "LIVE") {
          upcoming.push({
            stage: r.stage,
            opponent: r.opponent,
            kickoff: r.kickoffAt || null,
            venue: r.venue || null,
            opponentCrestUrl: r.opponentCrestUrl || null,
          });
        }
      }
      results.sort((a, b) => b.date.localeCompare(a.date));
      setData({
        season: fallback.season || "2026–27",
        leagueClubs: fallback.leagueClubs || [],
        results: results.length ? results : fallback.results,
        upcoming: upcoming.length ? upcoming : fallback.upcoming,
      });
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

export function useLiveSettings() {
  const [settings, setSettings] = useState({});
  useEffect(() => {
    let active = true;
    fetchPublic("/settings").then((rows) => {
      if (!active || !Array.isArray(rows)) return;
      setSettings(Object.fromEntries(rows.map((r) => [r.key, r.value])));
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
