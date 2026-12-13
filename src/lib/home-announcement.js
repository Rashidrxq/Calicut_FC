const string = value => typeof value === "string" ? value.trim() : "";
const safeMedia = value => {
  const url = string(value);
  return /^https:\/\/[^\s]+$/i.test(url) || /^\/(?!\/)[a-z\d][a-z\d/_.-]*$/i.test(url) ? url : "";
};

export function homeAnnouncement(homepage) {
  if (homepage?.announcementEnabled !== true) return null;
  const title = string(homepage.announcementTitle);
  const href = string(homepage.announcementHref);
  if (!title || !/^\/news\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(href)) return null;
  return {
    key: `cfc:home-announcement:${href}`,
    title,
    summary: string(homepage.announcementSummary),
    href,
    image: safeMedia(homepage.announcementImage),
    alt: string(homepage.announcementImageAlt),
    source: safeMedia(homepage.announcementImageSource),
    credit: string(homepage.announcementImageCredit) || "Image source",
  };
}
