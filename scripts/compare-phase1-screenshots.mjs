import { chromium } from "@playwright/test";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
const approvals=JSON.parse(await readFile(new URL("../qa/phase-1-accessibility-approved.json",import.meta.url),"utf8"));
if(approvals.baselineArtifact!==15262196996||approvals.entries.length!==4)throw Error("Unexpected visual approval manifest");
const original=resolve("test-results/original-baseline"),candidate=resolve("test-results/phase-1-candidate");
const a=JSON.parse(await readFile(resolve(original,"report.json"),"utf8")),b=JSON.parse(await readFile(resolve(candidate,"report.json"),"utf8"));
if(a.baselineCommit!==b.baselineCommit||a.screenshotClock!==b.screenshotClock||a.captured!==150||b.plannedCaptures!==150)throw Error("Baseline identity or capture count mismatch");
const browser=await chromium.launch();const page=await browser.newPage();const results=[];
await mkdir(resolve(candidate,"diffs"),{recursive:true});
try{
 for(const before of a.results){
  const after=b.results.find(x=>x.path===before.path&&x.viewport===before.viewport);
  const r={path:before.path,viewport:before.viewport,screenshot:before.screenshot,status:"failed"};results.push(r);
  if(!before.captured||!after?.captured){r.reason="Missing capture";continue;}
  const metadata=["title","h1","rootPage","canonical","description","robots"];
  r.metadataDifferences=metadata.filter(k=>before.details[k]!==after.details[k]);
  const [x,y]=await Promise.all([readFile(resolve(original,before.screenshot)),readFile(resolve(candidate,after.screenshot))]);
  const diff=await page.evaluate(async({x,y})=>{
   const decode=async base64=>{const img=new Image();img.src="data:image/png;base64,"+base64;await img.decode();return img;};
   const [a,b]=await Promise.all([decode(x),decode(y)]);
   if(a.width!==b.width||a.height!==b.height)return {before:[a.width,a.height],after:[b.width,b.height],dimensionMismatch:true};
   const c=document.createElement("canvas");c.width=a.width;c.height=a.height;const ctx=c.getContext("2d",{willReadFrequently:true});
   ctx.drawImage(a,0,0);const old=ctx.getImageData(0,0,c.width,c.height).data;
   ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(b,0,0);const fresh=ctx.getImageData(0,0,c.width,c.height);
   let changed=0,maxDelta=0,left=c.width,top=c.height,right=-1,bottom=-1;
   for(let i=0;i<old.length;i+=4){
    const delta=Math.max(...[0,1,2,3].map(k=>Math.abs(old[i+k]-fresh.data[i+k])));
    if(delta){changed++;maxDelta=Math.max(maxDelta,delta);const p=i/4,px=p%c.width,py=Math.floor(p/c.width);left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);fresh.data[i]=255;fresh.data[i+1]=0;fresh.data[i+2]=70;}
    else{const grey=Math.round((fresh.data[i]+fresh.data[i+1]+fresh.data[i+2])/6);fresh.data[i]=fresh.data[i+1]=fresh.data[i+2]=grey;}
   }
   ctx.putImageData(fresh,0,0);
   return {before:[a.width,a.height],after:[b.width,b.height],changed,pixels:c.width*c.height,maxDelta,bounds:changed?[left,top,right,bottom]:null,diff:changed?c.toDataURL("image/png").split(",")[1]:null};
  },{x:x.toString("base64"),y:y.toString("base64")});
  const {diff:image,...metrics}=diff;Object.assign(r,metrics);
  if(image)await writeFile(resolve(candidate,"diffs",before.screenshot.replaceAll("/","--")),Buffer.from(image,"base64"));
  r.status=!r.dimensionMismatch&&r.changed===0&&!r.metadataDifferences.length?"passed":"failed";
  const approved=approvals.entries.find(e=>e.path===r.path&&e.viewport===r.viewport);
  if(r.status==="failed"&&approved&&!r.metadataDifferences.length&&JSON.stringify(r.before)===JSON.stringify(approved.before)&&JSON.stringify(r.after)===JSON.stringify(approved.after)){
   r.candidateSha256=createHash("sha256").update(y).digest("hex");
   if(r.candidateSha256===approved.sha256){r.status="approved-accessibility";r.approvalReason=approved.reason;}
  }
 }
}finally{
 await browser.close();
 const report={baselineArtifact:15262196996,compared:results.length,identical:results.filter(x=>x.status==="passed").length,approvedAccessibility:results.filter(x=>x.status==="approved-accessibility").length,different:results.filter(x=>x.status==="failed").length,results};
 await writeFile(resolve(candidate,"comparison.json"),JSON.stringify(report,null,2)+"\n");
 console.log(JSON.stringify({compared:report.compared,identical:report.identical,approvedAccessibility:report.approvedAccessibility,different:report.different,approved:results.filter(r=>r.status==="approved-accessibility"),failures:results.filter(r=>r.status==="failed")},null,2));
 if(report.compared!==150||report.different)process.exitCode=1;
}
