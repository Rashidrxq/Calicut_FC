// JSON is validated by the existing build-time editorial validator.
// Preserve source values, ordering and nullable values; validate tuple fields.
import { scoreTuple, coordinateTuple } from "./tuples";
import type { EditorialData } from "./contracts";
import squadSource from "../../data/squad.json";
import fixturesSource from "../../data/fixtures.json";
import newsSource from "../../data/news.json";
import honoursSource from "../../data/honours.json";
import sectionsSource from "../../data/club-sections.json";
import productsSource from "../../data/store-products.json";
import videosSource from "../../data/instant-videos.json";
import globeDotsSource from "../../data/globe-land-dots.json";
export const squad = squadSource as EditorialData["squad"];
export const fixtures: EditorialData["fixtures"] = { ...fixturesSource, results: fixturesSource.results.map(match => ({ ...match, score: scoreTuple(match.score) })) };
export const news = newsSource as EditorialData["news"];
export const honours: EditorialData["honours"] = honoursSource.map(honour => ({ ...honour, score: scoreTuple(honour.score) }));
export const sections = sectionsSource as EditorialData["sections"];
export const products = productsSource as EditorialData["products"];
export const videos = videosSource as EditorialData["videos"];
export const globeDots: EditorialData["globeDots"] = globeDotsSource.map(coordinateTuple);
