import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createMetadata } from "../src/seo/metadata.mjs";
import { routePath } from "../src/seo/routes.mjs";
const metadata=createMetadata(JSON.parse(readFileSync("data/squad.json","utf8")));
for(const route of Object.keys(metadata)){
 test("hydration and content: "+route,async({page})=>{
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error"&&/hydrat|react error|minified react/i.test(m.text()))errors.push(m.text());});
  await page.goto(routePath(route));
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator("#root")).toHaveAttribute("data-page",route);
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(200);
  expect(errors).toEqual([]);
 });
}
test("all static pages work without JS",async({browser,baseURL})=>{
 const ctx=await browser.newContext({javaScriptEnabled:false,baseURL});
 const page=await ctx.newPage();
 for(const route of Object.keys(metadata)){
  const response=await page.goto(routePath(route));
  expect(response.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
 }
 await ctx.close();
});
test("legacy navigation and missing route",async({page})=>{
 await page.goto("/?source=seo#/squad");
 await expect(page).toHaveURL(/\/squad\?source=seo$/);
 const response=await page.goto("/seo-nonexistent-route-404-test");
 expect(response.status()).toBe(404);
 await expect(page.locator("h1")).toHaveText("Page unavailable");
});
test("homepage player spotlight stays interactive",async({page})=>{
 await page.goto("/");
 const picker=page.getByRole("button",{name:"Feature Emil Benny"});
 await picker.click();
 await expect(picker).toHaveAttribute("aria-pressed","true");
 await expect(page.getByRole("link",{name:/View Emil Benny/})).toBeVisible();
});
for(const width of [390,768,1440]){
 test("responsive snapshot "+width,async({page},info)=>{
  await page.setViewportSize({width,height:900});
  for(const route of ["/","/squad","/squad/emil-benny","/club/partners"]){
   await page.goto(route);
   await page.evaluate(()=>document.fonts.ready);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
   await info.attach("viewport-"+width+route.replaceAll("/","-"),{body:await page.screenshot({animations:"disabled"}),contentType:"image/png"});
  }
 });
}
