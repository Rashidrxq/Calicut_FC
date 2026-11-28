import { chromium, expect } from "@playwright/test";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const baseline=JSON.parse(await readFile(new URL("../qa/phase-1-baseline.json",import.meta.url),"utf8"));
const origin=new URL(process.env.BASELINE_URL||baseline.productionUrl).origin;
if(!["https:","http:"].includes(new URL(origin).protocol))throw Error("Invalid target URL");
const out=resolve(process.env.BASELINE_OUTPUT||"test-results/phase-1-baseline");
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const results=[],journeys=[];
const now=Date.now();
const options={locale:"en-GB",timezoneId:"Asia/Kolkata",deviceScaleFactor:1,reducedMotion:"reduce"};
function observe(page){
 const errors=[],failed=[],httpErrors=[],warnings=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("console",m=>{if(m.type()==="error")errors.push("console: "+m.text());else if(m.type()==="warning")warnings.push(m.text());});
 page.on("requestfailed",r=>{if(r.url().startsWith(origin+"/")&&!r.failure()?.errorText?.includes("ERR_ABORTED"))failed.push(r.url()+" "+r.failure()?.errorText);});
 page.on("response",r=>{if(r.url().startsWith(origin+"/")&&r.status()>=400)httpErrors.push(r.status()+" "+r.url());});
 return {errors,failed,httpErrors,warnings};
}
async function visit(page,path){
 const response=await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:25000});
 if(!response||response.status()!==200)throw Error("HTTP "+response?.status()+" at "+path);
 await expect(page.locator("main h1").first()).toBeVisible({timeout:10000});
 await page.evaluate(()=>document.fonts.ready);
 return response;
}
async function capture(path,viewport){
 const context=await browser.newContext({...options,viewport:{width:viewport.width,height:viewport.height},isMobile:false,hasTouch:viewport.name!=="desktop"});
 const page=await context.newPage(),log=observe(page),failures=[];
 const key=path==="/"?"home":path.slice(1).replaceAll("/","--");
 const screenshot="screenshots/"+viewport.name+"/"+key+".png";
 const entry={path,viewport:viewport.name,screenshot,status:"failed",...log,failures};
 results.push(entry);
 try{
  await page.clock.setFixedTime(new Date(baseline.fixedScreenshotTime));
  const response=await visit(page,path);
  entry.httpStatus=response.status();
  entry.deploymentHeader=response.headers()["x-vercel-id"]||null;
  // Trigger below-fold lazy images without altering the page or its CSS.
  await page.evaluate(async()=>{const step=Math.max(300,innerHeight-100);let y=0;while(y<document.documentElement.scrollHeight&&y<80000){scrollTo(0,y);await new Promise(r=>setTimeout(r,35));y+=step;}await Promise.race([Promise.allSettled([...document.images].map(img=>img.decode())),new Promise(r=>setTimeout(r,2500))]);scrollTo(0,0);});
  await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
  // Check critical component geometry independently of screenshot tolerance.
  entry.components=await page.evaluate(()=>{
   const selectors=["main",".match-poster",".nf-details",".lineup-bench-tile",".lineup-tactics",".scout-method-grid",".stadium-hero"];
   return selectors.flatMap(selector=>{
    const e=document.querySelector(selector);if(!e)return [];
    const b=e.getBoundingClientRect(),overflow=Math.max(0,e.scrollWidth-e.clientWidth),overflowX=getComputedStyle(e).overflowX;
    // The poster deliberately crops oversized artwork. Its own box and all
    // visible links/buttons must remain inside the clipping boundary.
    const clipped=selector===".match-poster"&&["hidden","clip"].includes(overflowX);
    const clippedControls=clipped?[...e.querySelectorAll("a[href],button")].filter(n=>{
     const r=n.getBoundingClientRect(),style=getComputedStyle(n);
     return r.width>0&&r.height>0&&style.visibility!=="hidden"&&(r.left<b.left-2||r.right>b.right+2||r.top<b.top-2||r.bottom>b.bottom+2);
    }).map(n=>n.getAttribute("aria-label")||n.textContent.trim()):[];
    return [{selector,x:b.x,y:b.y+scrollY,width:b.width,height:b.height,overflow,overflowX,clipped,clippedControls,viewportWidth:innerWidth}];
   });
  });
  for(const c of entry.components){
   const invalidBox=![c.x,c.y,c.width,c.height].every(Number.isFinite)||c.width<=0||c.height<=0||c.x<-2||c.x+c.width>c.viewportWidth+2;
   if(invalidBox||(!c.clipped&&c.overflow>2)||c.clippedControls.length)failures.push("Invalid component geometry: "+JSON.stringify(c));
  }
  if(path==="/squad/matchday"){const sizes=await page.locator(".lineup-bench-tile a").evaluateAll(es=>es.map(e=>e.getBoundingClientRect().height));if(sizes.length!==7||sizes.some(h=>h<24))failures.push("Substitute target height below 24px");}
  entry.details=await page.evaluate(()=>({
   title:document.title,h1:document.querySelector("main h1")?.textContent,
   rootPage:document.querySelector("#root")?.dataset.page,
   canonical:document.querySelector('link[rel=canonical]')?.getAttribute("href"),
   description:document.querySelector('meta[name=description]')?.content,
   robots:document.querySelector('meta[name=robots]')?.content,
   overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
   brokenImages:[...document.images].filter(i=>i.complete&&i.naturalWidth===0&&i.currentSrc&&new URL(i.currentSrc).origin===location.origin).map(i=>i.currentSrc)
  }));
  const canonical=baseline.productionUrl+path;
  const expectedPage=path==="/"?"home":path.slice(1);
  if(entry.details.rootPage!==expectedPage)failures.push("Prerender route mismatch");
  if(entry.details.canonical!==canonical)failures.push("Canonical mismatch");
  if(!entry.details.title||!entry.details.description)failures.push("Missing page metadata");
  if(path==="/account"||path.startsWith("/account/")){if(!entry.details.robots?.includes("noindex"))failures.push("Account route lacks noindex");}
  else if(!entry.details.robots?.includes("index")||entry.details.robots.includes("noindex"))failures.push("Public route indexing mismatch");
  if(entry.details.overflow>2)failures.push("Horizontal overflow: "+entry.details.overflow+"px");
  if(entry.details.brokenImages.length)failures.push("Broken first-party images");
  await mkdir(resolve(out,"screenshots",viewport.name),{recursive:true});
  await page.screenshot({path:resolve(out,screenshot),fullPage:true,animations:"disabled",caret:"hide",timeout:30000});
  if(path==="/"&&viewport.name==="mobile"){
   entry.mobileDiagnostic=await page.evaluate(()=>({elements:document.elementsFromPoint(253,526).map(e=>({tag:e.tagName,className:typeof e.className==="string"?e.className:e.getAttribute("class")})),fonts:document.fonts.status}));
   for(let i=1;i<=2;i++){await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await page.screenshot({path:resolve(out,"screenshots/mobile/home-repeat-"+i+".png"),fullPage:true,animations:"disabled",caret:"hide",timeout:30000});}
  }
  entry.captured=true;
 }catch(e){failures.push(String(e));}
 finally{if(log.errors.length||log.failed.length||log.httpErrors.length)failures.push("Browser/first-party resource errors");entry.status=failures.length?"failed":"passed";await context.close();}
}
async function journey(name,fn,{motion=false,mobile=false}={}){
 const context=await browser.newContext({...options,reducedMotion:motion?"no-preference":"reduce",viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile});
 const page=await context.newPage(),log=observe(page);
 const record={name,status:"failed",...log};journeys.push(record);
 try{await fn(page);if(log.errors.length||log.failed.length||log.httpErrors.length)throw Error("Browser/first-party resource errors");record.status="passed";}
 catch(e){record.error=String(e);await page.screenshot({path:resolve(out,"failure-"+name+".png"),fullPage:false}).catch(()=>{});}
 finally{await context.close();}
}
try{
 const jobs=baseline.routes.flatMap(path=>baseline.viewports.map(viewport=>({path,viewport})));
 let cursor=0;
 await Promise.all(Array.from({length:4},async()=>{while(cursor<jobs.length){const job=jobs[cursor++];await capture(job.path,job.viewport);}}));
 await journey("club-navigation-mobile",async p=>{await visit(p,"/");await p.getByRole("button",{name:"Menu ☰",exact:true}).click();await p.getByRole("button",{name:"The club",exact:true}).click();await p.locator("#club-subnavigation").getByRole("link",{name:"Our stadium",exact:true}).click();await expect(p).toHaveURL(origin+"/club/stadium");},{mobile:true});
 await journey("ticket-wallet",async p=>{await visit(p,"/tickets?section=B02&quantity=2");await expect(p.locator(".ticket-map-zone title").first()).toHaveText("A01 · End A · Beacons");await expect(p.locator(".ticket-map-zone title")).toHaveCount(20);await expect(p.locator(".ticket-quantity output")).toHaveText("2");await p.getByRole("button",{name:"Continue to details"}).click();await p.getByRole("button",{name:"Use sample details"}).click();await p.locator("#ticket-contact-accept").check();await p.getByRole("button",{name:"Review order"}).click();await p.getByRole("checkbox",{name:/only finish a simulated order/}).check();await p.getByRole("button",{name:"Complete demo order"}).click();await expect(p.locator(".digital-pass")).toHaveCount(2);await visit(p,"/account/tickets");await expect(p.locator(".digital-pass")).toHaveCount(2);});
 await journey("vote-persistence",async p=>{await visit(p,"/");await expect(p.locator(".ticket-map-zone title").first()).toHaveText("A01 · End A · Beacons");const section=p.locator("#player-of-the-month");await expect(section.locator(".potm-card")).toHaveCount(4);await expect(section.locator(".potm-radio").first()).toBeEnabled();await section.locator(".potm-card").first().click();await section.getByRole("button",{name:"Confirm vote"}).click();await expect(section.locator(".potm-receipt")).toBeVisible();await p.reload({waitUntil:"domcontentloaded"});await expect(section.locator(".potm-receipt")).toBeVisible();await expect(section.locator(".potm-fieldset")).toHaveAttribute("disabled","");for(const radio of await section.locator(".potm-radio").all())await expect(radio).toBeDisabled();});
 await journey("account-blog",async p=>{await visit(p,"/account");await p.getByRole("button",{name:"Use sample credentials"}).click();await p.getByRole("button",{name:"Preview sign in"}).click();await expect(p.getByRole("navigation",{name:"Supporter dashboard"})).toBeVisible();await p.getByRole("button",{name:"Write a blog",exact:true}).click();await p.locator("#supporter-title").fill("Baseline sample article");await p.locator("#supporter-body").fill("A fictional matchday story written only to verify the local demonstration workflow.");await p.getByRole("button",{name:"Preview submission"}).click();await p.getByRole("button",{name:"My submissions",exact:true}).click();await expect(p.locator(".supporter-submissions article > div > h4")).toHaveText("Baseline sample article");});
 await journey("store-bag",async p=>{await visit(p,"/store");await p.getByRole("button",{name:"View concept"}).first().click();await p.locator(".shop-sizes button").first().click();await p.getByRole("button",{name:"Add to preview bag"}).click();await expect(p.locator(".shop-bag-line")).toHaveCount(1);await p.reload({waitUntil:"domcontentloaded"});await p.getByRole("button",{name:/Preview bag, 1 items/}).click();await expect(p.locator(".shop-bag-line")).toHaveCount(1);});
 await journey("fan-registration",async p=>{await visit(p,"/fans/register");await p.locator("#fan-reg-name").fill("Demo Supporter");await p.locator("#fan-reg-phone").fill("0000000000");await p.locator("#fan-reg-email").fill("supporter@example.com");await p.locator("#fan-reg-consent").check();await p.getByRole("button",{name:"Preview registration"}).click();await expect(p.getByText("Preview complete.",{exact:true})).toBeVisible();});
 await journey("scout-report",async p=>{await visit(p,"/club/scouts");await p.locator("#scout-alias").fill("Sample Player");await p.locator("#scout-position").selectOption("Winger");await p.locator("#scout-level").selectOption("Local league");await p.locator("#scout-foot").selectOption("Left");await p.locator("#scout-region").fill("Malabar");await p.locator("#scout-notes").fill("Fictional observations about movement and passing in midfield.");await p.getByRole("button",{name:"Preview recommendation"}).click();await expect(p.locator(".scout-preview")).toContainText("not submitted");});
 await journey("stadium-globe",async p=>{await visit(p,"/club/stadium");const marker=p.locator(".stadium-globe-svg g").filter({hasText:"EMS STADIUM"});await expect(marker).toHaveCount(1);const initial=await marker.getAttribute("transform");await p.getByRole("button",{name:"Rotate globe right"}).click();await expect(marker).not.toHaveAttribute("transform",initial);await p.getByRole("button",{name:"Locate EMS"}).click();await expect(marker).toHaveAttribute("transform",/translate\(200(?:\.0+)? 200(?:\.0+)?\)/);});
 await journey("theme-persistence",async p=>{await visit(p,"/");await p.getByRole("switch",{name:"Away kit theme"}).click();await expect(p.locator("html")).toHaveAttribute("data-kit","away");await p.reload({waitUntil:"domcontentloaded"});await expect(p.locator("html")).toHaveAttribute("data-kit","away");await visit(p,"/club/stadium");await expect(p.getByRole("switch",{name:"Away kit theme"})).toHaveAttribute("aria-checked","true");});
 await journey("hero-motion",async p=>{await p.addInitScript(()=>sessionStorage.setItem("cfc:intro:v2","1"));await visit(p,"/club/stadium");await expect(p.locator(".stadium-hero canvas")).toHaveCount(1);await p.locator(".stadium-hero").hover();await visit(p,"/");await expect(p.locator(".match-poster canvas")).toHaveCount(1);const vote=p.locator("#player-of-the-month .potm");await vote.hover();await expect(vote).toHaveAttribute("data-cursor-glow","");},{motion:true});
}finally{
 await browser.close();
 const report={baselineCommit:baseline.baselineCommit,target:origin,screenshotClock:baseline.fixedScreenshotTime,generatedAt:new Date().toISOString(),elapsedMs:Date.now()-now,plannedCaptures:baseline.routes.length*baseline.viewports.length,captured:results.filter(r=>r.captured).length,passed:results.filter(r=>r.status==="passed").length,failed:results.filter(r=>r.status==="failed").length,journeys,results};
 await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");
 console.log(JSON.stringify({target:origin,plannedCaptures:report.plannedCaptures,captured:report.captured,passed:report.passed,failed:report.failed,failedPages:results.filter(r=>r.status==="failed").map(({path,viewport,failures,errors,failed,httpErrors})=>({path,viewport,failures,errors,failed,httpErrors})),journeys:journeys.map(({name,status,error,errors,failed,httpErrors})=>({name,status,error,errors,failed,httpErrors}))},null,2));
 if(report.captured!==report.plannedCaptures||report.failed||journeys.length!==10||journeys.some(j=>j.status!=="passed"))process.exitCode=1;
}
