import {execFileSync} from "node:child_process";
const git=(args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:128*1024*1024});
const commits=git(["rev-list","--all"]).trim().split("\n").filter(Boolean);
const pattern="-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|AKIA[A-Z0-9]{16}";
const findings=[];
for(const commit of commits){
 try{
 const matches=git(["grep","-I","-l","-E","-e",pattern,commit,"--","src","data","public",".github","*.env","*.pem","*.js","*.json","*.md"]);
 for(const path of matches.trim().split("\n").filter(Boolean))findings.push({commit,path:path.slice(commit.length+1)});
 }catch(error){if(error.status!==1)throw new Error("History scan failed at "+commit);}
}
console.log(JSON.stringify({commitsScanned:commits.length,findings},null,2));
if(findings.length)process.exitCode=1;
