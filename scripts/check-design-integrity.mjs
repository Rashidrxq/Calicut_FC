import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
const root=new URL("../",import.meta.url);
const manifest=JSON.parse(await readFile(new URL("qa/design-integrity-lock.json",root),"utf8"));
const errors=[];
if(manifest.version!==1||Object.keys(manifest.files).length<70)throw Error("Invalid design integrity lock");
for(const [path,expected] of Object.entries(manifest.files)){
 if(!/^[a-zA-Z0-9_./-]+$/.test(path)||path.split("/").includes("..")||path.startsWith("/")||!/^[a-f0-9]{40}$/.test(expected))throw Error("Invalid protected path or digest");
 try{
  const bytes=await readFile(new URL(path,root));
  const actual=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  if(actual!==expected)errors.push(path+": protected content changed");
 }catch(error){errors.push(path+": "+error.message);}
}
console.log(JSON.stringify({protectedFiles:Object.keys(manifest.files).length,errors},null,2));
if(errors.length)process.exitCode=1;
