import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createMetadata } from "../src/seo/metadata.mjs";
import { canonical, routePath } from "../src/seo/routes.mjs";
const base=process.env.SEO_TEST_URL;
const metadata=createMetadata(JSON.parse(readFileSync("data/squad.json","utf8")));
test.skip(!base,"Set SEO_TEST_URL to a deployed Vercel URL");
const url=p=>new URL(p,base).href;
for(const page of Object.keys(metadata)){
 test("HTTP route "+page,async({request})=>{
  const r=await request.get(url(routePath(page)),{maxRedirects:0});
  expect(r.status()).toBe(200);
  expect(await r.text()).toContain('rel="canonical" href="'+canonical(page)+'"');
 });
}
test("redirects and true HTTP 404",async({request})=>{
 for(const path of ["/squad/","/squad.html","/home"]){
  const r=await request.get(url(path),{maxRedirects:0});
  expect([301,308]).toContain(r.status());
  expect(new URL(r.headers().location,url(path)).pathname).toBe(path==="/home"?"/":"/squad");
 }
 expect((await request.get(url("/seo-nonexistent-route-404-test"),{maxRedirects:0})).status()).toBe(404);
});
test("legacy hash redirects without losing query",async({page})=>{
 await page.goto(url("/?source=seo#/squad"));
 await expect(page).toHaveURL(url("/squad?source=seo"));
});
test("deployment indexing protection",async({request})=>{
 const r=await request.get(url("/"));
 const html=await r.text();
 if(process.env.SEO_EXPECT_PREVIEW==="1") expect((r.headers()["x-robots-tag"]||"")+" "+html.match(/name="robots" content="([^"]+)"/)?.[1]).toContain("noindex");
 else {expect(r.headers()["x-robots-tag"]||"").not.toContain("noindex");expect(html).toContain('name="robots" content="index, follow"');}
});
