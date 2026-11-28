import { chromium } from "@playwright/test";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { visualVerdict } from "./visual-policy.mjs";
const config=JSON.parse(await readFile(new URL("../qa/visual-baseline-v1.5.json",import.meta.url),"utf8"));
const reviewed=resolve("test-results/reviewed-baseline");
const v=JSON.parse(await readFile(resolve(reviewed,"report.json"),"utf8"));
const original=resolve("test-results/original-baseline"),candidate=resolve("test-results/phase-1-candidate");
const a=JSON.parse(await readFile(resolve(original,"report.json"),"utf8")),b=JSON.parse(await readFile(resolve(candidate,"report.json"),"utf8"));
if(a.baselineCommit!==b.baselineCommit||a.baselineCommit!==v.baselineCommit||a.screenshotClock!==b.screenshotClock||a.screenshotClock!==v.screenshotClock||a.captured!==150||v.captured!==150||b.captured!==150||b.plannedCaptures!==150)throw Error("Baseline identity or capture count mismatch");
const browser=await chromium.launch();const page=await browser.newPage();const results=[];
await mkdir(resolve(candidate,"diffs"),{recursive:true});
try{
 for(const before of a.results){
  const after=b.results.find(x=>x.path===before.path&&x.viewport===before.viewport);
  const r={path:before.path,viewport:before.viewport,screenshot:before.screenshot,status:"failed"};results.push(r);
  if(!before.captured||!after?.captured){r.reason="Missing capture";continue;}
  const metadata=["title","h1","rootPage","canonical","description","robots"];
  r.metadataDifferences=metadata.filter(k=>before.details[k]!==after.details[k]);
  const override=config.overrides.some(e=>e.path===r.path&&e.viewport===r.viewport);
  const reference=override?v.results.find(e=>e.path===r.path&&e.viewport===r.viewport):before;
  if(!reference?.captured){r.reason="Missing reviewed reference";continue;}
  r.reference=override?"reviewed-v1.5":"historical-v1.0";
  const [x,y]=await Promise.all([readFile(resolve(override?reviewed:original,reference.screenshot)),readFile(resolve(candidate,after.screenshot))]);
  const diff=await page.evaluate(async({x,y})=>{
   const decode=async base64=>{const img=new Image();img.src="data:image/png;base64,"+base64;await img.decode();return img;};
   const [a,b]=await Promise.all([decode(x),decode(y)]);
   if(a.width!==b.width||a.height!==b.height)return {before:[a.width,a.height],after:[b.width,b.height],dimensionMismatch:true};
   const c=document.createElement("canvas");c.width=a.width;c.height=a.height;const ctx=c.getContext("2d",{willReadFrequently:true});
   ctx.drawImage(a,0,0);const old=ctx.getImageData(0,0,c.width,c.height).data;
   ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(b,0,0);const fresh=ctx.getImageData(0,0,c.width,c.height);
   let changed=0,maxDelta=0,left=c.width,top=c.height,right=-1,bottom=-1;
   const tileSize=32,tiles=new Map();
   for(let i=0;i<old.length;i+=4){
    const delta=Math.max(...[0,1,2,3].map(k=>Math.abs(old[i+k]-fresh.data[i+k])));
    if(delta){changed++;maxDelta=Math.max(maxDelta,delta);const p=i/4,px=p%c.width,py=Math.floor(p/c.width);const key=Math.floor(px/tileSize)+","+Math.floor(py/tileSize);tiles.set(key,(tiles.get(key)||0)+1);left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);fresh.data[i]=255;fresh.data[i+1]=0;fresh.data[i+2]=70;}
    else{const grey=Math.round((fresh.data[i]+fresh.data[i+1]+fresh.data[i+2])/6);fresh.data[i]=fresh.data[i+1]=fresh.data[i+2]=grey;}
   }
   ctx.putImageData(fresh,0,0);
   let maxTileChangedRatio=0;for(const [key,count] of tiles){const [tx,ty]=key.split(",").map(Number);const area=Math.min(tileSize,c.width-tx*tileSize)*Math.min(tileSize,c.height-ty*tileSize);maxTileChangedRatio=Math.max(maxTileChangedRatio,count/area);}
   return {before:[a.width,a.height],after:[b.width,b.height],changed,maxTileChangedRatio,pixels:c.width*c.height,maxDelta,bounds:changed?[left,top,right,bottom]:null,diff:changed?c.toDataURL("image/png").split(",")[1]:null};
  },{x:x.toString("base64"),y:y.toString("base64")});
  const {diff:image,...metrics}=diff;Object.assign(r,metrics);
  if(image)await writeFile(resolve(candidate,"diffs",before.screenshot.replaceAll("/","--")),Buffer.from(image,"base64"));
  r.status=visualVerdict(r,config.policy);
 }

}finally{
 await browser.close();
 const report={baselineVersion:config.version,baselineArtifact:15262196996,reviewedArtifact:config.reviewed.artifact,compared:results.length,identical:results.filter(x=>x.status==="identical").length,toleratedNoise:results.filter(x=>x.status==="noise").length,reviewedReferences:results.filter(x=>x.reference==="reviewed-v1.5").length,different:results.filter(x=>x.status==="failed").length,results};
 await writeFile(resolve(candidate,"comparison.json"),JSON.stringify(report,null,2)+"\n");
 console.log(JSON.stringify({compared:report.compared,identical:report.identical,toleratedNoise:report.toleratedNoise,reviewedReferences:report.reviewedReferences,different:report.different,noise:results.filter(r=>r.status==="noise"),failures:results.filter(r=>r.status==="failed")},null,2));
 if(report.compared!==150||report.different)process.exitCode=1;
}
