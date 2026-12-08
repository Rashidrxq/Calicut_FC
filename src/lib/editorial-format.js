const dateFormatter = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
export function dateLabel(date) {
  if (!date || !Number.isFinite(Date.parse(date))) return "";
  return dateFormatter.format(new Date(date));
}
export const articleHref = article => article.url.startsWith("#/") ? article.url.slice(1) : article.url;
