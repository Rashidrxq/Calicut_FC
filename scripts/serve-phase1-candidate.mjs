import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
const root=resolve("dist");
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".xml":"application/xml",".txt":"text/plain",".svg":"image/svg+xml",".webp":"image/webp",".png":"image/png",".jpg":"image/jpeg",".woff2":"font/woff2",".woff":"font/woff",".ico":"image/x-icon"};
const server=createServer(async(req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  const candidate=resolve(root,"."+path);
  if(candidate!==root&&!candidate.startsWith(root+sep)){res.writeHead(403).end();return;}
  let file=path==="/"?resolve(root,"index.html"):candidate;
  if(!(await stat(file).catch(()=>null))?.isFile()&&!extname(file))file+=".html";
  const exists=(await stat(file).catch(()=>null))?.isFile();
  if(!exists)file=resolve(root,"404.html");
  const body=await readFile(file);
  res.writeHead(exists?200:404,{"Content-Type":types[extname(file)]||"application/octet-stream","Cache-Control":"no-store"}).end(body);
 }catch{res.writeHead(500).end();}
});
server.listen(4173,"127.0.0.1",()=>console.log("Static candidate server ready on 4173"));
