import {readdir,readFile,stat} from "node:fs/promises";
import {resolve,dirname,relative,sep} from "node:path";
const root=process.cwd();
async function walk(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);if(e.isDirectory())out.push(...await walk(p));else if(e.isFile())out.push(p);}return out;}
const expected={account:14,club:19,fixtures:7,home:5,news:2,squad:6,store:11,supporters:11,tickets:19};
const shared=["Crosshair.LICENSE.md","Crosshair.jsx","KitThemeSwitch.jsx","LaserFlow.LICENSE.md","LaserFlow.css","LaserFlow.jsx","Layout.jsx","club-loader.css","club-loader.js","kit-theme.css"].sort();
const errors=[];
const domains=(await readdir("src/features",{withFileTypes:true})).filter(e=>e.isDirectory()).map(e=>e.name).sort();
if(JSON.stringify(domains)!==JSON.stringify(Object.keys(expected).sort()))errors.push("Unexpected feature domains");
for(const [name,count] of Object.entries(expected)){const files=await walk("src/features/"+name);if(files.length!==count)errors.push(name+": expected "+count+", got "+files.length);}
if(JSON.stringify((await readdir("src/components")).sort())!==JSON.stringify(shared))errors.push("Unexpected legacy component files");
let references=0,scanned=0;
for(const dir of ["src","tests","scripts"]){for(const file of await walk(dir)){if(!/\.(?:js|jsx|ts|tsx|mjs|css)$/.test(file))continue;if(file.endsWith(sep+"audit-feature-architecture.mjs"))continue;
const source=await readFile(file,"utf8");scanned++;
const specs=file.endsWith(".css")?[...source.matchAll(/url\(\s*['"]?(\.{1,2}\/[^'"\s)]+)['"]?\s*\)/g)].map(m=>m[1]):[...source.matchAll(/\b(?:from\s*|import\s*|import\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g)].map(m=>m[1]);
for(const spec of specs){references++;const target=resolve(dirname(file),spec.split(/[?#]/)[0]);const candidates=[target,...[".js",".jsx",".ts",".tsx",".mjs",".json",".css"].map(ext=>target+ext),...["index.js","index.jsx","index.ts","index.tsx"].map(n=>resolve(target,n))];let found=false;for(const p of candidates){try{if((await stat(p)).isFile()){found=true;break;}}catch(e){if(e.code!=="ENOENT"&&e.code!=="ENOTDIR")throw e;}}if(!found)errors.push(relative(root,file)+": unresolved "+spec);}
}}
console.log(JSON.stringify({domains:expected,featureFiles:Object.values(expected).reduce((a,b)=>a+b,0),sharedFiles:shared.length,scanned,references,errors},null,2));if(errors.length)process.exitCode=1;
