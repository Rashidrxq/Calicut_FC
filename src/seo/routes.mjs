export const origin = "https://calicut-fc.vercel.app";
export const canonical = page => origin + routePath(page);
export function routePath(page) { return page === "home" ? "/" : "/" + page; }
export function legacyDestination(hash, search, metadata) {
  if (!hash.startsWith("#/")) return null;
  const page = hash.slice(2).replace(/\/+$/, "") || "home";
  return Object.hasOwn(metadata,page) ? routePath(page) + search : null;
}
export function pageForPath(path,metadata) {
  const page=path.replace(/^\/+|\/+$/g,"") || "home";
  return Object.hasOwn(metadata,page) ? page : null;
}
export function robotsDirective(environment) {
  return environment === "preview" || environment === "development" ? "noindex, follow" : "index, follow";
}
export function sitemapXml(metadata, dates = {}) {
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(metadata).map(p=>'  <url><loc>'+canonical(p)+'</loc>'+(dates[p]?'<lastmod>'+dates[p]+'</lastmod>':'')+'</url>').join("\n")+'\n</urlset>\n';
}
