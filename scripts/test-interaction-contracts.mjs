import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {writeFile,mkdir} from "node:fs/promises";
await mkdir("test-results/phase-1-candidate",{recursive:true});
const browser=await chromium.launch();
const results=[];
let failure;
for(let repeat=0;repeat<3;repeat++){
try{
 for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
 const context=await browser.newContext({viewport,reducedMotion:"reduce",locale:"en-GB",timezoneId:"Asia/Kolkata"});
 try{
 const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(()=>sessionStorage.setItem("cfc:intro:v2","1"));
 const origin="http://127.0.0.1:4173";
 await page.goto(origin+"/store");
 const bag=page.getByRole("button",{name:/Preview bag, 0 items/});
 await bag.click();await page.getByRole("dialog").waitFor();
 await page.keyboard.press("Escape");await page.getByRole("dialog").waitFor({state:"hidden"});
 await page.waitForFunction(()=>document.activeElement?.getAttribute("aria-label")==="Preview bag, 0 items");
 await page.getByRole("button",{name:"View concept"}).first().click();
 await page.locator(".shop-sizes button").first().click();
 await page.getByRole("button",{name:"Add to preview bag"}).click();
 await page.locator(".shop-bag-line").waitFor();
 await page.reload();await page.getByRole("button",{name:/Preview bag, 1 items/}).waitFor();
 await page.goto(origin+"/fixtures");assert.equal(await page.locator("#root").getAttribute("data-page"),"fixtures");
 await page.goBack();await page.getByRole("button",{name:/Preview bag, 1 items/}).waitFor();
 assert.deepEqual(errors,[]);results.push({repeat,viewport,status:"passed"});
 }finally{await context.close();}
 }
 }catch(error){failure=error;results.push({repeat,status:"failed",error:String(error)});console.error(error);break;}
}
try{await browser.close();await writeFile("test-results/phase-1-candidate/interaction-contracts.json",JSON.stringify(results,null,2));}catch(error){console.error("Evidence cleanup failed",error);if(!failure)throw error;}
if(failure)throw failure;
console.log(JSON.stringify(results));
