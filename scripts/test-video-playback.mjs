import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {createServer} from "vite";
import {mkdir,writeFile,readFile} from "node:fs/promises";
const output="test-results/phase-1-candidate";
await mkdir(output,{recursive:true});
const policy=JSON.parse(await readFile("vercel.json","utf8")).headers[0].headers;
const server=await createServer({server:{host:"127.0.0.1",port:4188,strictPort:true,headers:Object.fromEntries(policy.map(h=>[h.key,h.value]))}});
let browser,page;
const evidence={dialog:false,focus:false,playback:false,videoId:"M7lc1UVf-VE"};
try{
 await server.listen();browser=await chromium.launch();
 page=await browser.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:4188/tests/video-playback.html");
 const trigger=page.getByRole("link",{name:"Watch YouTube API sample"});
 await trigger.click();
 const dialog=page.getByRole("dialog");await dialog.waitFor();
 const frame=dialog.locator("iframe");
 assert.equal(await frame.getAttribute("src"),"https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?autoplay=1&playsinline=1&rel=0");
 await dialog.getByRole("button",{name:"Close video"}).click();
 await dialog.waitFor({state:"hidden"});
 await page.waitForFunction(()=>document.activeElement?.getAttribute("aria-label")==="Watch YouTube API sample");
 assert.equal(await page.locator("iframe").count(),0);
 await trigger.press("Enter");await dialog.waitFor();
 await page.keyboard.press("Escape");await dialog.waitFor({state:"hidden"});
 await page.waitForFunction(()=>document.activeElement?.getAttribute("aria-label")==="Watch YouTube API sample");
 evidence.dialog=true;evidence.focus=true;
 await trigger.click();await dialog.waitFor();
 const player=page.frameLocator("iframe");
 const video=player.locator("video").first();
 await video.waitFor({state:"attached",timeout:45000});
 const start=await video.evaluate(v=>v.currentTime);
 if(await video.evaluate(v=>v.paused)){
 const play=player.locator(".ytp-large-play-button:visible, .ytp-play-button:visible").first();
 if(await play.count())await play.click({timeout:10000});
 else await video.evaluate(async v=>{await v.play();});
 }
 await video.evaluate((v,t)=>new Promise((resolve,reject)=>{const timer=setInterval(()=>{if(!v.paused&&v.currentTime>t+1){clearInterval(timer);clearTimeout(deadline);resolve();}},200);const deadline=setTimeout(()=>{clearInterval(timer);reject(new Error("Playback time did not advance"));},20000);}),start);
 evidence.start=start;evidence.end=await video.evaluate(v=>v.currentTime);evidence.playback=true;
 await dialog.getByRole("button",{name:"Close video"}).click();await dialog.waitFor({state:"hidden"});
 await page.waitForFunction(()=>document.activeElement?.getAttribute("aria-label")==="Watch YouTube API sample");
 assert.deepEqual(errors,[]);
 }catch(error){
 evidence.error=String(error);
 if(page){
  evidence.frames=await Promise.all(page.frames().map(async f=>({url:f.url(),diagnostic:await f.evaluate(()=>({text:document.body?.innerText.slice(0,1500),videos:Array.from(document.querySelectorAll("video")).map(v=>({paused:v.paused,currentTime:v.currentTime,readyState:v.readyState,networkState:v.networkState,error:v.error?.code}))})).catch(()=>null)})));
  await page.screenshot({path:output+"/video-playback-failure.png"}).catch(()=>{});
 }
 throw error;
}
finally{await writeFile(output+"/video-playback.json",JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence));if(browser)await browser.close();await server.close();}
