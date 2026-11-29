import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "vite";
import {writeFile} from "node:fs/promises";
const results={};
for(const [label,root,port] of [["baseline","/tmp/cfc-perf-baseline",4189],["candidate",process.cwd(),4189]]){
 const server=await createServer({root,server:{host:"127.0.0.1",port,strictPort:true}});
 let browser;
 try{
 await server.listen();browser=await chromium.launch();
 const page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:"+port+"/tests/catalogue-profile.html");
 await page.waitForFunction(()=>window.profileMetrics?.().commits>=2);
 const cdp=await page.context().newCDPSession(page);await cdp.send("Performance.enable");
 const metrics=()=>page.evaluate(()=>window.profileMetrics());
 const snapshot=async()=>{await cdp.send("HeapProfiler.collectGarbage");return Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.filter(x=>["JSHeapUsedSize","Nodes","Documents","JSEventListeners"].includes(x.name)).map(x=>[x.name,x.value]));};
 async function cycle(){
  await page.locator("#open").click();await page.locator("#size").click();await page.locator("#add").click();await page.waitForFunction(()=>window.profileState.panel==="bag");
  await page.locator("#remove").click();await page.locator("#close").click();await page.waitForFunction(()=>window.profileState.panel===null);
 }
 for(let i=0;i<5;i++)await cycle();
 const start=await metrics(),heap=[await snapshot()];
 for(let batch=0;batch<3;batch++){for(let i=0;i<10;i++)await cycle();heap.push(await snapshot());}
 const end=await metrics();assert.equal(end.count,0);assert.deepEqual(end.visible,["one","two"]);assert.deepEqual(errors,[]);
 if(label==="candidate")assert.equal(end.filters,start.filters,"Unrelated interactions must not re-filter catalogue");
 await page.locator("#search").click();await page.waitForFunction(()=>window.profileState.visible.join()==="two");
 assert.ok((await metrics()).filters>end.filters,"Search must recompute");
 results[label]={filterCalls:end.filters-start.filters,commits:end.commits-start.commits,renderDurationMs:end.duration-start.duration,heap};
 }finally{if(browser)await browser.close();await server.close();}
}
assert.ok(results.baseline.filterCalls>results.candidate.filterCalls);
await writeFile("test-results/phase-1-candidate/catalogue-profile.json",JSON.stringify(results,null,2));console.log(JSON.stringify(results));
