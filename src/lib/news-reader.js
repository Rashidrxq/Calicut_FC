const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const validNewsSlug = slug => typeof slug === "string" && slugPattern.test(slug);
export const slugifyNews = title => String(title).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export function newsSlug(page) {
  if (!page.startsWith("news/")) return null;
  const slug = page.slice(5);
  return validNewsSlug(slug) ? slug : null;
}

export function sourceLink(value) {
  if (typeof value !== "string") return null;
  const path = value.startsWith("#/") ? value.slice(1) : value;
  if (/^\/(?![/\\])[^\\\s]*$/.test(path)) return path;
  try { const link = new URL(path); return link.protocol === "https:" ? link.href : null; }
  catch { return null; }
}

export function parseNewsBody(value) {
  if (Array.isArray(value)) {
    return { paragraphs: value.filter(p => typeof p === "string" && p.trim()).map(p => p.trim()), source: null };
  }
  const text = typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
  const attribution = /(?:^|\n)Source:\s*([^\n]+?)\s*\(([^\n()]+)\)$/.exec(text);
  const href = attribution && sourceLink(attribution[2]);
  const paragraphs = (href ? text.slice(0, attribution.index) : text).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  return { paragraphs, source: href ? { name: attribution[1], href } : null };
}

export function staticNewsArticle(article) {
  const slug = article.slug || slugifyNews(article.title);
  const href = sourceLink(article.sourceUrl || (article.slug ? null : article.url));
  return {
    ...article, slug, url: "/news/" + slug,
    sourceUrl: href,
    sourceName: href ? (article.sourceName || (article.slug ? "Original report" : article.source)) : null,
    body: parseNewsBody(article.body).paragraphs,
  };
}

export function liveNewsArticles(rows, fallback) {
  const archive = new Map(fallback.map(article => [article.slug, article]));
  return rows.flatMap(row => {
    if (!validNewsSlug(row?.slug) || typeof row.title !== "string" || !row.title.trim() ||
      (row.status && row.status !== "PUBLISHED")) return [];
    const local = archive.get(row.slug);
    const parsed = parseNewsBody(row.body);
    const summary = typeof row.summary === "string" ? row.summary.trim() : "";
    const published = typeof row.publishedAt === "string" ? row.publishedAt.slice(0, 10) : "";
    // Some reports were originally published as a preview and later updated after the result.
    const date = [published, local?.date || ""].sort().at(-1);
    return [{
      slug: row.slug,
      url: "/news/" + row.slug,
      title: row.title.trim(),
      category: row.category || local?.category || "Club news",
      date,
      summary: summary || local?.summary || "",
      body: parsed.paragraphs,
      source: local?.source || "Club dispatch",
      sourceName: parsed.source?.name || local?.sourceName || null,
      sourceUrl: parsed.source?.href || local?.sourceUrl || null,
      image: local?.image,
      imageUrl: row.coverImageUrl || row.coverImage || null,
    }];
  }).sort((a, b) => b.date.localeCompare(a.date));
}
