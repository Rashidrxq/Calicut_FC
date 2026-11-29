import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
const paths=execFileSync("git",["ls-files","-z"],{encoding:"utf8"}).split("\0").filter(Boolean);
const findings=[];
for(const path of paths){
 if(/(^|\/)(\.env(?:\..*)?|id_rsa|id_ed25519|.*\.(?:pem|p12|pfx))$/i.test(path)&&!path.endsWith(".example"))findings.push({path,kind:"potential credential file"});
 if(!/^(src|data|public|\.github)\//.test(path)||! /\.(jsx?|tsx?|json|html|ya?ml|mjs)$/.test(path))continue;
 const source=readFileSync(path,"utf8");
 for(const [kind,pattern] of [["raw HTML",/dangerouslySetInnerHTML|\.innerHTML\s*=/g],["dynamic code",/\beval\s*\(|new Function\s*\(/g],["storage",/\b(?:localStorage|sessionStorage)\b/g],["external blank target",/target\s*=\s*["']_blank["']/g],["potential secret",/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16}/g]]){
 for(const match of source.matchAll(pattern))findings.push({path,kind,line:source.slice(0,match.index).split("\n").length});
 }
}
console.log(JSON.stringify(findings,null,2));
if(findings.some(f=>f.kind==="potential secret"||f.kind==="potential credential file"))process.exitCode=1;
