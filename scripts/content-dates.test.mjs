import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createMetadata } from "../src/seo/metadata.mjs";
import { sitemapXml } from "../src/seo/routes.mjs";
import { contentDates, fingerprint, validDate } from "./content-dates.mjs";
const squad=JSON.parse(readFileSync("data/squad.json","utf8"));
const manifest=JSON.parse(readFileSync("data/seo-lastmod.json","utf8"));
test("every canonical route has a verified-format content date and public sitemap matches",()=>{
 const metadata=createMetadata(squad);
 const dates=contentDates(metadata,squad,manifest);
 assert.equal(Object.keys(dates).length,12+squad.length);
 assert.equal(sitemapXml(metadata,dates),readFileSync("public/sitemap.xml","utf8"));
 assert.ok(Object.values(dates).every(validDate));
});
test("record updates do not silently reuse the old date",()=>{
 const edited=squad.map((p,i)=>i===0?{...p,name:p.name+" updated"}:p);
 assert.throws(()=>contentDates(createMetadata(edited),edited,manifest),/Stale\/missing player lastmod/);
 assert.equal(fingerprint({a:1,b:2}),fingerprint({b:2,a:1}));
 assert.equal(validDate("2026-02-30"),false);
});
