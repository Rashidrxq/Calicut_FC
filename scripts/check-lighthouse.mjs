import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const reports=process.argv.slice(2).map(p=>JSON.parse(readFileSync(p,"utf8")));
assert.ok(reports.length,"No Lighthouse reports");
const targets={performance:.90,accessibility:.95,"best-practices":.90,seo:1};
const median=values=>{const a=[...values].sort((a,b)=>a-b);const i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2;};
const failures=[];
for(const [key,min] of Object.entries(targets)){
 const scores=reports.map(r=>r.categories[key]?.score);
 assert.ok(scores.every(s=>typeof s==="number"),key+" missing score");
 const score=key==="performance"?median(scores):Math.min(...scores);
 console.log(key,score,"target",min,"runs",JSON.stringify(scores));
 if(score<min)failures.push(key+" below target");
}
for(const report of reports){
 console.log("Metrics",JSON.stringify(Object.fromEntries(["first-contentful-paint","largest-contentful-paint","speed-index","total-blocking-time","cumulative-layout-shift","image-delivery-insight","lcp-discovery-insight"].map(k=>[k,{value:report.audits[k]?.displayValue,score:report.audits[k]?.score}]))));
}
assert.deepEqual(failures,[],"Lighthouse quality gates");
