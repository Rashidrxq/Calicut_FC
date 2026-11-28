import { chromium, firefox, webkit, expect, request } from "@playwright/test";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const baseline=JSON.parse(await readFile(new URL("../qa/phase-1-baseline.json",import.meta.url),"utf8"));
const production=baseline.productionUrl;
const origin=new URL(process.env.TEST_ORIGIN||"http://127.0.0.1:4173").origin;
const engine=process.env.TEST_BROWSER||"chromium";
const engines={chromium,firefox,webkit};
if(!Object.hasOwn(engines,engine))throw Error("Unknown browser "+engine);
const smoke=process.env.PRODUCTION_SMOKE==="1";
if(smoke&&origin!==production)throw Error("Production smoke must target the configured live site");
const out=resolve(process.env.PHASE15_OUTPUT||"test-results/phase-1-5/"+(smoke?"production":engine));
await mkdir(out,{recursive:true});
const browser=await engines[engine].launch();
const api=await request.newContext({baseURL:origin,timeout:25000});
const checks=[],accessibility=[];
const themeKey="cfc:kit-theme", desktop={width:1440,height:900}, mobile={width:390,height:844};
const mobileRoutes=["/","/tickets","/account","/store","/fans/register","/club/stadium","/news","/fixtures"];
const axePath=process.env.AXE_SCRIPT;
const tags=["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"];
async function context(theme="home",viewport=desktop,{js=true}={}){
 const c=await browser.newContext({locale:"en-GB",timezoneId:"Asia/Kolkata",deviceScaleFactor:1,reducedMotion:"reduce",viewport,javaScriptEnabled:js,hasTouch:viewport.width<600});
 if(js)await c.addInitScript(({key,theme})=>{try{if(localStorage.getItem(key)===null)localStorage.setItem(key,theme);}catch{}},{key:themeKey,theme});
 return c;
}
function observe(p){
 const errors=[],httpErrors=[],warnings=[];
 p.on("pageerror",e=>errors.push(e.message));
 p.on("console",m=>{if(m.type()==="error")warnings.push(m.text());});
 p.on("response",r=>{if(r.url().startsWith(origin+"/")&&r.status()>=400&&!r.request().isNavigationRequest())httpErrors.push(r.status()+" "+r.url());});
 p.on("requestfailed",r=>{const reason=r.failure()?.errorText||"";if(r.url().startsWith(origin+"/")&&!/ERR_ABORTED|NS_BINDING_ABORTED|cancelled|canceled/i.test(reason))httpErrors.push(reason+" "+r.url());});
 return {errors,httpErrors,warnings};
}
async function run(name,fn,{theme="home",viewport=desktop,js=true}={}){
 const c=await context(theme,viewport,{js}),p=await c.newPage(),log=observe(p);
 const entry={name,theme,viewport,status:"failed",...log};checks.push(entry);
 try{await fn(p);if(log.errors.length||log.httpErrors.length)throw Error("Browser/first-party resource errors");entry.status="passed";}
 catch(e){entry.error=String(e);await p.screenshot({path:resolve(out,"failure-"+name.replace(/[^a-z0-9-]/gi,"-")+".png"),timeout:10000}).catch(()=>{});}
 finally{await c.close();}
}
async function visit(p,path){
 const response=await p.goto(origin+path,{waitUntil:"domcontentloaded",timeout:25000});
 expect(response?.status(),path).toBe(200);
 await expect(p.locator("main h1").first()).toBeVisible({timeout:10000});
 await p.evaluate(()=>document.fonts.ready);
 return response;
}
async function auditRoute(p,path,theme,viewport,{audit=false}={}){
 await p.clock.setFixedTime(new Date(baseline.fixedScreenshotTime));
 await visit(p,path);
 await expect(p.locator("#root")).toHaveAttribute("data-page",path==="/"?"home":path.slice(1));
 await expect(p.locator("html")).toHaveAttribute("lang","en");
 if(theme==="away")await expect(p.locator("html")).toHaveAttribute("data-kit","away");else expect(await p.locator("html").getAttribute("data-kit")).toBeNull();
 await expect(p.getByRole("switch",{name:"Away kit theme"})).toHaveAttribute("aria-checked",String(theme==="away"));
 const result=await p.evaluate(()=>{
  const meta=(name,attr="name")=>document.querySelector('meta['+attr+'="'+name+'"]')?.content;
  return {title:document.title,description:meta("description"),robots:meta("robots"),canonical:document.querySelector('link[rel=canonical]')?.href,ogTitle:meta("og:title","property"),ogDescription:meta("og:description","property"),ogUrl:meta("og:url","property"),twitterTitle:meta("twitter:title"),twitterDescription:meta("twitter:description"),overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),h1:document.querySelector("main h1")?.textContent,structured:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>JSON.parse(x.textContent)),brokenImages:[...document.images].filter(i=>i.complete&&i.naturalWidth===0&&i.currentSrc&&new URL(i.currentSrc).origin===location.origin).map(i=>i.currentSrc)};
 });
 expect(result.canonical).toBe(production+path);
 expect(result.title).toBeTruthy();expect(result.description).toBeTruthy();
 expect(result.ogTitle).toBe(result.title);expect(result.ogDescription).toBe(result.description);expect(result.ogUrl).toBe(result.canonical);expect(result.twitterTitle).toBe(result.title);expect(result.twitterDescription).toBe(result.description);
 expect(result.robots.includes("noindex")).toBe(path==="/account"||path.startsWith("/account/"));
 expect(result.structured.some(x=>x["@type"]==="WebSite"&&x.url===production+"/")).toBeTruthy();
 expect(result.overflow).toBeLessThanOrEqual(2);expect(result.brokenImages).toEqual([]);
 if(audit){
  if(!axePath)throw Error("AXE_SCRIPT is required for accessibility audit");
  await p.addScriptTag({path:axePath});
  const report=await p.evaluate(async tags=>window.axe.run(document,{runOnly:{type:"tag",values:tags}}),tags);
  const violations=report.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,help:v.help,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
  accessibility.push({path,theme,viewport,version:report.testEngine.version,passes:report.passes.length,incomplete:report.incomplete.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),violations});
  expect(violations.filter(v=>["serious","critical"].includes(v.impact)).map(v=>v.id),"serious/critical accessibility violations").toEqual([]);
 }
}
async function seo(){
 const sitemap=await api.get("/sitemap.xml");expect(sitemap.status()).toBe(200);
 const xml=await sitemap.text();const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 const expected=baseline.routes.filter(p=>p!=="/account"&&!p.startsWith("/account/")).map(p=>production+p);
 expect(locs.length).toBe(new Set(locs).size);expect([...locs].sort()).toEqual(expected.sort());
 const robots=await api.get("/robots.txt");expect(robots.status()).toBe(200);expect(await robots.text()).toContain("Sitemap: "+production+"/sitemap.xml");expect(await robots.text()).not.toMatch(/Disallow:\s*\/\s*$/m);
 const missing=await api.get("/__phase15_missing_route__");expect(missing.status()).toBe(404);expect(await missing.text()).toMatch(/name="robots"\s+content="noindex/);
}
async function invalidForms(){
 await run("ticket-invalid",async p=>{await visit(p,"/tickets");await p.getByRole("button",{name:"Continue to details"}).click();await p.getByRole("button",{name:"Review order"}).click();for(const id of ["name","email","phone","accept"])await expect(p.locator("#ticket-contact-"+id)).toHaveAttribute("aria-invalid","true");await expect(p.locator("#ticket-contact-name")).toBeFocused();await expect(p.getByRole("button",{name:"Review order"})).toBeVisible();});
 await run("fan-invalid",async p=>{await visit(p,"/fans/register");await p.getByRole("button",{name:"Preview registration"}).click();for(const id of ["name","phone","email","consent"])await expect(p.locator("#fan-reg-"+id)).toHaveAttribute("aria-invalid","true");await expect(p.locator("#fan-reg-name")).toBeFocused();await expect(p.getByText("Preview complete.",{exact:true})).toHaveCount(0);});
 await run("scout-invalid",async p=>{await visit(p,"/club/scouts");await p.getByRole("button",{name:"Preview recommendation"}).click();for(const id of ["alias","position","level","foot","region","notes"])await expect(p.locator("#scout-"+id)).toHaveAttribute("aria-invalid","true");await expect(p.locator("#scout-alias")).toBeFocused();await expect(p.locator(".scout-preview")).toHaveCount(0);});
 await run("account-invalid",async p=>{await visit(p,"/account");await p.locator("#supporter-email").fill("invalid@example.com");await p.locator("#supporter-password").fill("NotTheDemoPassword");await p.getByRole("button",{name:"Preview sign in"}).click();await expect(p.getByRole("alert")).toContainText("Use the supplied sample credentials");await expect(p.getByRole("navigation",{name:"Supporter dashboard"})).toHaveCount(0);await expect(p.locator("#supporter-password")).toHaveValue("");});
}
async function interactions(){
 await run("keyboard-navigation",async p=>{await visit(p,"/");const skip=p.locator("a.skip");await skip.focus();await skip.press("Enter");await expect(p.locator("#main")).toBeFocused();const nav=p.getByRole("navigation",{name:"Main navigation"});const club=nav.getByRole("button",{name:"The club",exact:true});await club.focus();await club.press("Enter");await expect(club).toHaveAttribute("aria-expanded","true");await expect(p.locator("#club-subnavigation")).toBeVisible();await p.keyboard.press("Escape");await expect(club).toHaveAttribute("aria-expanded","false");await expect(club).toBeFocused();await nav.getByRole("link",{name:"Squad",exact:true}).click();await expect(p).toHaveURL(origin+"/squad");await expect(p.getByRole("navigation",{name:"Main navigation"}).getByRole("link",{name:"Squad",exact:true})).toHaveAttribute("aria-current","page");});
 await run("mobile-navigation-away",async p=>{await visit(p,"/");const menu=p.getByRole("button",{name:"Menu ☰",exact:true});await menu.click();await expect(p.locator("#navigation")).toBeVisible();await p.getByRole("button",{name:"The club",exact:true}).click();await p.locator("#club-subnavigation").getByRole("link",{name:"Our stadium",exact:true}).click();await expect(p).toHaveURL(origin+"/club/stadium");await expect(p.getByRole("switch",{name:"Away kit theme"})).toHaveAttribute("aria-checked","true");},{theme:"away",viewport:mobile});
 await run("theme-keyboard-roundtrip",async p=>{await visit(p,"/");const sw=p.getByRole("switch",{name:"Away kit theme"});await expect(sw).toHaveAttribute("aria-checked","false");await sw.focus();await sw.press("Space");await expect(sw).toHaveAttribute("aria-checked","true");await p.reload({waitUntil:"domcontentloaded"});await expect(sw).toHaveAttribute("aria-checked","true");await sw.focus();await sw.press("Space");await expect(sw).toHaveAttribute("aria-checked","false");expect(await p.locator("html").getAttribute("data-kit")).toBeNull();await visit(p,"/news");await expect(sw).toHaveAttribute("aria-checked","false");});
 await run("legacy-url",async p=>{await p.goto(origin+"/#/fixtures",{waitUntil:"domcontentloaded"});await expect(p).toHaveURL(origin+"/fixtures");await expect(p.locator("#root")).toHaveAttribute("data-page","fixtures");});
 await run("news-carousel",async p=>{await visit(p,"/news");const first=await p.locator(".news-hero-headline h2").textContent();await p.getByRole("button",{name:"Next featured story"}).click();await expect(p.locator(".news-hero-headline h2")).not.toHaveText(first);await p.getByRole("button",{name:"Previous featured story"}).click();await expect(p.locator(".news-hero-headline h2")).toHaveText(first);},{theme:"away"});
 await run("ticket-wallet-away",async p=>{await visit(p,"/tickets?section=B02&quantity=2");await p.getByRole("button",{name:"Continue to details"}).click();await p.getByRole("button",{name:"Use sample details"}).click();await p.locator("#ticket-contact-accept").check();await p.getByRole("button",{name:"Review order"}).click();await p.getByRole("checkbox",{name:/only finish a simulated order/}).check();await p.getByRole("button",{name:"Complete demo order"}).click();await expect(p.locator(".digital-pass")).toHaveCount(2);await visit(p,"/account/tickets");await expect(p.locator(".digital-pass")).toHaveCount(2);},{theme:"away"});
}
try{
 await run("seo-endpoints",async()=>seo());
 if(smoke){
  for(const path of baseline.routes)await run("live-"+(path==="/"?"home":path.slice(1)),p=>auditRoute(p,path,"home",desktop));
  await run("live-no-js-home",async p=>{await visit(p,"/");await expect(p.locator(".ticket-map-zone title").first()).toHaveText("A01 · End A · Beacons");},{js:false});
  await run("live-no-js-tickets",async p=>{await visit(p,"/tickets");await expect(p.locator(".ticket-map-zone title").first()).toHaveText("A01 · End A · Beacons");},{js:false});
 }else{
  const jobs=["home","away"].flatMap(theme=>[...baseline.routes.map(path=>({theme,path,viewport:desktop})),...mobileRoutes.map(path=>({theme,path,viewport:mobile}))]);
  let cursor=0;
  await Promise.all(Array.from({length:3},async()=>{while(cursor<jobs.length){const {theme,path,viewport}=jobs[cursor++];await run(theme+"-"+viewport.width+"-"+(path==="/"?"home":path.slice(1)),p=>auditRoute(p,path,theme,viewport,{audit:engine==="chromium"&&viewport.width===1440}),{theme,viewport});}}));
  await invalidForms();await interactions();
 }
}finally{
 await api.dispose();await browser.close();
 const report={engine,version:browser.version(),origin,smoke,passed:checks.filter(c=>c.status==="passed").length,failed:checks.filter(c=>c.status!=="passed").length,checks,accessibility};
 await writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");
 console.log(JSON.stringify({engine,origin,smoke,passed:report.passed,failed:report.failed,accessibilityAudits:accessibility.length,accessibilityViolations:accessibility.flatMap(a=>a.violations.map(v=>({path:a.path,theme:a.theme,id:v.id,impact:v.impact,nodes:v.nodes.length}))),failures:checks.filter(c=>c.status!=="passed")},null,2));
 const expected=smoke?baseline.routes.length+3:2*(baseline.routes.length+mobileRoutes.length)+11;
 if(report.failed||checks.length!==expected||(!smoke&&engine==="chromium"&&accessibility.length!==baseline.routes.length*2))process.exitCode=1;
}
