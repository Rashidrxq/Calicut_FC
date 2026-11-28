import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const browser=await chromium.launch();
const results=[];
try{
 for(const origin of ["https://calicut-fc.vercel.app","http://127.0.0.1:4173"]){
  for(const path of ["/","/tickets"]){
   for(const javaScriptEnabled of [false,true]){
    const context=await browser.newContext({javaScriptEnabled,reducedMotion:"reduce"});const page=await context.newPage(),errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    try{
     const response=await page.goto(origin+path,{waitUntil:"networkidle",timeout:20000});
     const titles=await page.locator(".ticket-map-zone title").evaluateAll(els=>els.map(e=>({text:e.textContent,html:e.innerHTML,children:[...e.childNodes].map(n=>({type:n.nodeType,text:n.textContent}))})));
     const result={origin,path,javaScriptEnabled,status:response.status(),titles,errors};results.push(result);
     console.log(JSON.stringify({origin,path,javaScriptEnabled,firstTitle:titles[0],count:titles.length,errors}));
    }catch(e){results.push({origin,path,javaScriptEnabled,error:String(e),errors});}
    finally{await context.close();}
   }
  }
 }
}finally{await browser.close();await mkdir("test-results/phase-1-candidate",{recursive:true});await writeFile("test-results/phase-1-candidate/hydration-diagnostic.json",JSON.stringify(results,null,2));}
