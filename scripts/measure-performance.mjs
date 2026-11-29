import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { chromium } from "@playwright/test";
const [label, directory, url] = process.argv.slice(2);
if (!label || !directory || !url) throw Error("Expected label, build directory and URL");
async function walk(dir) { const out=[]; for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else out.push(p);}return out; }
const bundles={js:{files:0,bytes:0,gzip:0},css:{files:0,bytes:0,gzip:0}};
for(const p of await walk(directory)){const ext=p.split(".").pop();if(!bundles[ext])continue;const b=await readFile(p);bundles[ext].files++;bundles[ext].bytes+=b.length;bundles[ext].gzip+=gzipSync(b).length;}
const browser=await chromium.launch();
const routes={};
const htmlFingerprints={};
try {
 for(const route of ["/","/store","/fixtures"]){
  const samples=[];
  for(let i=0;i<3;i++){
   const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
   await page.addInitScript(()=>{window.perfEntries=[];for(const type of ["largest-contentful-paint","layout-shift","longtask"]){if(PerformanceObserver.supportedEntryTypes.includes(type))new PerformanceObserver(list=>{for(const e of list.getEntries())window.perfEntries.push({type:e.entryType,start:e.startTime,duration:e.duration,value:e.value,recent:e.hadRecentInput});}).observe({type,buffered:true});}});
   const response=await page.goto(url+route,{waitUntil:"load"});
   assert.equal(response.status(),200);
   const html=await response.text();
   const rootStart=html.indexOf('<div id="root" data-page="');
   const rootEnd=html.lastIndexOf("</div>");
   assert.ok(rootStart>=0 && rootEnd>rootStart,"Missing prerender root "+route);
   const root=[null,html.slice(rootStart,rootEnd+6)];
   assert.ok(root,"Missing prerender root "+route);
   const fingerprint=createHash("sha256").update(root[1]).digest("hex");
   if(i===0)htmlFingerprints[route]=fingerprint;
   else assert.equal(fingerprint,htmlFingerprints[route]);await page.locator("main").waitFor();await page.waitForTimeout(2200);
   const cdp=await page.context().newCDPSession(page);await cdp.send("Performance.enable");
   const metrics=Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(x=>[x.name,x.value]));
   const sample=await page.evaluate(async()=>{const n=performance.getEntriesByType("navigation")[0];const r=performance.getEntriesByType("resource");const entries=window.perfEntries;const frames=[];await new Promise(resolve=>{let last=performance.now();function tick(t){frames.push(t-last);last=t;if(frames.length<60)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);});return {loadMs:n.loadEventEnd,domContentLoadedMs:n.domContentLoadedEventEnd,resourceCount:r.length,transferBytes:r.reduce((s,e)=>s+e.transferSize,0),lcpMs:entries.filter(e=>e.type==="largest-contentful-paint").at(-1)?.start??null,layoutShiftSum:entries.filter(e=>e.type==="layout-shift"&&!e.recent).reduce((s,e)=>s+e.value,0),longTaskMs:entries.filter(e=>e.type==="longtask").reduce((s,e)=>s+e.duration,0),frameIntervalP95Ms:frames.sort((a,b)=>a-b)[Math.ceil(frames.length*.95)-1]};});
   samples.push({...sample,heapBytes:metrics.JSHeapUsedSize??null,domNodes:metrics.Nodes??null});await cdp.send("HeapProfiler.collectGarbage");
   const afterGC=Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(x=>[x.name,x.value]));
   samples.at(-1).heapAfterGCBytes=afterGC.JSHeapUsedSize??null;
   samples.at(-1).scriptDurationSeconds=afterGC.ScriptDuration??null;
   await page.close();
  }
  routes[route]=samples;
 }
} finally {await browser.close();}
await mkdir("test-results/phase-1-candidate",{recursive:true});
await writeFile("test-results/phase-1-candidate/performance-"+label+".json",JSON.stringify({label,bundles,routes,htmlFingerprints},null,2));
console.log(JSON.stringify({label,bundles,routes,htmlFingerprints}));
