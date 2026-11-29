import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { createServer } from "vite";
const server = await createServer({server:{host:"127.0.0.1",port:4188,strictPort:true}});
let browser;
try {
 await server.listen();
 browser = await chromium.launch();
 const page = await browser.newPage();
 for (const query of ["","?root"]) {
  await page.goto("http://127.0.0.1:4188/tests/resilience-fixture.html"+query);
  await page.getByRole("alert").waitFor();
  assert.equal(await page.getByRole("alert").locator("h1").textContent(),"Page temporarily unavailable");
  if (!query) { assert.equal(await page.locator("header").textContent(),"Navigation retained"); assert.equal(await page.locator("footer").textContent(),"Footer retained"); }
  await page.evaluate(()=>window.clearInjectedFault());
  await page.getByRole("button",{name:"Try again"}).click();
  await page.getByText("Recovered content").waitFor();
  assert.equal(await page.getByRole("alert").count(),0);
 }
 await page.close();
 const blocked = await browser.newPage({reducedMotion:"reduce"});
 await blocked.addInitScript(()=>{for(const key of ["localStorage","sessionStorage"]) Object.defineProperty(window,key,{configurable:true,get(){throw new DOMException("Blocked","SecurityError");}});});
 const errors=[];blocked.on("pageerror",e=>errors.push(e.message));
 for(const route of ["/","/store","/account","/account/tickets","/fans","/tickets"]){
  await blocked.goto("http://127.0.0.1:4173"+route);
  await blocked.locator("main").waitFor();
  await blocked.waitForLoadState("networkidle");
  assert.equal(await blocked.getByText("Page temporarily unavailable").count(),0,route);
 }
 assert.deepEqual(errors,[]);
 console.log("Browser fault injection passed: route and root retry; denied storage across six routes.");
} finally { if(browser) await browser.close(); await server.close(); }
