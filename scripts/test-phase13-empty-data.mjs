import {readFileSync,writeFileSync} from "node:fs";import {spawnSync} from "node:child_process";import assert from "node:assert/strict";
const names=["squad","fixtures","news","honours","store-products"];
const snapshots=new Map(names.map(name=>["data/"+name+".json",readFileSync("data/"+name+".json")]));
try{
 for(const [path,bytes] of snapshots){let value=JSON.parse(bytes);value=path.endsWith("/fixtures.json")?{...value,results:[],upcoming:[]}:[];writeFileSync(path,JSON.stringify(value));}
 const build=spawnSync(process.execPath,["scripts/build.mjs"],{stdio:"inherit"});assert.equal(build.status,0,"empty-data prerender must succeed");
 const expected={"index.html":["Player spotlight awaiting roster updates","Match results awaiting updates","Voting preview awaiting nominee updates","Club stories awaiting updates"],"squad/matchday.html":["Line-up preview awaiting roster updates"],"club.html":["Honours records awaiting updates"],"news.html":["Club stories awaiting updates"],"fixtures.html":["Match results awaiting updates"],"store.html":["No matching concepts"]};
 for(const [path,markers] of Object.entries(expected)){const html=readFileSync("dist/"+path,"utf8");for(const marker of markers)assert.ok(html.includes(marker),path+" missing "+marker);}
 console.log("Empty-data production prerender and fallback checks passed");
}finally{for(const [path,bytes] of snapshots)writeFileSync(path,bytes);}
