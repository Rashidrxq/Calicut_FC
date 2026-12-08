import baseFixtures from "../../data/fixtures.json" with { type: "json" };
import baseNews from "../../data/news.json" with { type: "json" };
import { staticNewsArticle } from "./news-reader.js";
import postseason from "../content/postseason-2026.json" with { type: "json" };

// Public update only. Leave shared CMS demo records and backend seed data alone.
export const fixtures = {
  ...baseFixtures,
  results: [...baseFixtures.results, ...postseason.results],
  upcoming: postseason.upcoming,
};
export const news = [postseason.story, ...baseNews].map(staticNewsArticle);
