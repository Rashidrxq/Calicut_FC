import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
const dir="test-results/phase-1-candidate/";
const read=async label=>JSON.parse(await readFile(dir+"performance-"+label+".json","utf8"));
const baseline=await read("baseline"),candidate=await read("candidate");
assert.deepEqual(candidate.htmlFingerprints,baseline.htmlFingerprints,"Prerender content differs; performance comparison invalid");
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
const summary={bundles:{baseline:baseline.bundles,candidate:candidate.bundles},routes:{}};
for(const [route,samples] of Object.entries(baseline.routes)){
 const other=candidate.routes[route];assert.equal(samples.length,other.length);
 summary.routes[route]={};
 for(const key of Object.keys(samples[0]))if([...samples,...other].every(s=>Number.isFinite(s[key])))summary.routes[route][key]={before:median(samples.map(s=>s[key])),after:median(other.map(s=>s[key]))};
}
await writeFile(dir+"performance-comparison.json",JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary));
