import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { teamIdentity, scoreboardCrest, fixtureBadge } from "../src/lib/teams.js";
import { dateLabel, articleHref } from "../src/lib/editorial-format.js";
const fixtures=JSON.parse(readFileSync(new URL("../data/fixtures.json",import.meta.url),"utf8"));
test("all existing league clubs have unique codes and existing crest assets",()=>{const teams=fixtures.leagueClubs.map(teamIdentity);assert.ok(teams.every(Boolean));assert.equal(new Set(teams.map(t=>t.code)).size,teams.length);assert.equal(new Set(teams.map(t=>t.crest)).size,teams.length);for(const t of teams)assert.ok(existsSync(new URL("../public/"+t.crest,import.meta.url)));assert.equal(teamIdentity("constructor"),null);assert.equal(teamIdentity("Unknown"),null);});
test("preserves compact scoreboard and fixture badge policies",()=>{assert.equal(scoreboardCrest("Calicut FC"),"crest.webp");assert.equal(scoreboardCrest("Forca Kochi FC"),"kochi.webp");assert.equal(scoreboardCrest("Kannur Warriors FC"),undefined);assert.deepEqual(fixtureBadge("Kannur Warriors FC"),["opponents/kannur.webp","KWF"]);assert.deepEqual(fixtureBadge("Calicut FC"),[null,"Cal"]);assert.deepEqual(fixtureBadge("Unknown"),[null,"Unk"]);});
test("editorial dates retain IST and legacy story links retain clean URLs",()=>{assert.equal(dateLabel("2026-11-26"),"26 Nov 2026");assert.equal(dateLabel("2026-11-26T20:00:00Z"),"27 Nov 2026");assert.equal(articleHref({url:"#/club"}),"/club");assert.equal(articleHref({url:"https://example.com/story"}),"https://example.com/story");});
