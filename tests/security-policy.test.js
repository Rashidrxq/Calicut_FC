import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("deployment security headers preserve routing and restrict embedding and plugins",()=>{
 const config=JSON.parse(read("vercel.json"));assert.equal(config.cleanUrls,true);assert.equal(config.trailingSlash,false);
 const headers=Object.fromEntries(config.headers.find(x=>x.source==="/(.*)").headers.map(x=>[x.key,x.value]));
 assert.equal(headers["X-Content-Type-Options"],"nosniff");assert.equal(headers["X-Frame-Options"],"DENY");assert.equal(headers["Referrer-Policy"],"strict-origin-when-cross-origin");
 for(const directive of ["object-src 'none'","base-uri 'self'","frame-ancestors 'none'"])assert.ok(headers["Content-Security-Policy"].split("; ").includes(directive));
});
test("CI uses read-only permissions, pinned actions and no persisted checkout credentials",()=>{
 for(const name of ["phase-1-baseline","phase-1-5-browser","production-smoke"]){
 const workflow=read(".github/workflows/"+name+".yml");
 assert.match(workflow,/permissions:\n  contents: read/);assert.doesNotMatch(workflow,/: write\b/);assert.match(workflow,/persist-credentials: false/);
 for(const match of workflow.matchAll(/uses:\s+[^\s@]+@([^\s]+)/g))assert.match(match[1],/^[a-f0-9]{40}$/);
 }
});
