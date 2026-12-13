import assert from "node:assert/strict";
import test from "node:test";
import { homeAnnouncement } from "../src/lib/home-announcement.js";
import { reconcileFixtures } from "../src/lib/editorial-live.js";

const campaign = { announcementEnabled: true, announcementTitle: " We are the champions. ", announcementHref: "/news/final-report" };

test("a CMS campaign has a distinct session key and only accepts a local story link", () => {
  const feature = homeAnnouncement({ ...campaign, announcementImage: "https://example.org/title.jpg", announcementImageSource: "javascript:alert(0)" });
  assert.equal(feature.key, "cfc:home-announcement:/news/final-report");
  assert.equal(feature.title, "We are the champions.");
  assert.equal(feature.image, "https://example.org/title.jpg");
  assert.equal(feature.source, "");
  assert.equal(homeAnnouncement({ ...campaign, announcementHref: "//example.org/news/final" }), null);
  assert.equal(homeAnnouncement({ ...campaign, announcementEnabled: false }), null);
});

test("the dated, completed final is the latest public result and is not upcoming", () => {
  const fallback = { results: [], upcoming: [{ stage: "SLK final", opponent: "Forca Kochi FC" }] };
  const row = { opponent: "Forca Kochi FC", isHome: true, stage: "SLK final", matchStatus: "COMPLETED", clubScore: 3, opponentScore: 1, kickoffAt: "2026-12-12T14:00:00.000Z" };
  const actual = reconcileFixtures([row], fallback);
  assert.equal(actual.results[0].date, "2026-12-12");
  assert.deepEqual(actual.results[0].score, [3, 1]);
  assert.deepEqual(actual.upcoming, []);
});
