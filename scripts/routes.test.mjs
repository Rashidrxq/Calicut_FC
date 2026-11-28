import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createMetadata} from "../src/seo/metadata.mjs";
import {canonical,legacyDestination,pageForPath,sitemapXml,robotsDirective} from "../src/seo/routes.mjs";
const squad=JSON.parse(readFileSync("data/squad.json","utf8"));
const metadata=createMetadata(squad);
test("all route definitions produce unique canonical and sitemap URLs",()=>{
 const pages=Object.keys(metadata);
 assert.equal(pages.length,12+squad.length);
 assert.equal(new Set(pages.map(canonical)).size,pages.length);
 assert.equal((sitemapXml(metadata).match(/<loc>/g)||[]).length,pages.length);
 for(const p of pages)assert.equal(pageForPath(new URL(canonical(p)).pathname,metadata),p);
});
test("legacy hash routes preserve query and ignore ordinary fragments",()=>{
 for(const p of Object.keys(metadata))assert.equal(legacyDestination("#/"+p,"?utm_source=test",metadata),new URL(canonical(p)).pathname+"?utm_source=test");
 assert.equal(legacyDestination("#/","",metadata),"/");
 assert.equal(legacyDestination("#/squad/","",metadata),"/squad");
 for(const h of ["#main","#/unknown","#/__proto__","#/constructor","#//evil.com"])assert.equal(legacyDestination(h,"",metadata),null);
 assert.equal(pageForPath("/unknown",metadata),null);
});
test("preview and development builds are noindex",()=>{
 assert.equal(robotsDirective("preview"),"noindex, follow");
 assert.equal(robotsDirective("development"),"noindex, follow");
 assert.equal(robotsDirective("production"),"index, follow");
});
