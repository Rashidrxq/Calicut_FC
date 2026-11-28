import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { gzipSync, brotliCompressSync, constants } from "node:zlib";
const cache=new Map();
const root=resolve("dist");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".xml":"application/xml",".txt":"text/plain",".webp":"image/webp",".svg":"image/svg+xml",".woff2":"font/woff2",".png":"image/png",".ico":"image/x-icon"};
createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,"http://localhost");
  const path=decodeURIComponent(u.pathname);
  if(path==="/home"||path==="/index.html"|| (path!=="/"&&path.endsWith("/"))|| (path.endsWith(".html")&&!["/404.html","/google46556ef5a2f9f247.html"].includes(path))){
   const target=path==="/home"||path==="/index.html"?"/":path.replace(/\.html$/,"").replace(/\/+$/,"");
   res.writeHead(308,{location:target+u.search});res.end();return;
  }
  const file=resolve(root,"."+ (path==="/"?"/index.html":path+(extname(path)?"":".html")));
  if(!file.startsWith(root+sep))throw Error("invalid path");
  if(!(await stat(file)).isFile())throw Error("not file");
  const ext=extname(file);
  const headers={"content-type":mime[ext]||"application/octet-stream","cache-control":path.startsWith("/assets/")?"public, max-age=31536000, immutable":"public, max-age=0, must-revalidate"};
  const encoding=/\bbr\b/.test(req.headers["accept-encoding"]||"")?"br":/\bgzip\b/.test(req.headers["accept-encoding"]||"")?"gzip":"";
  let bytes=await readFile(file);
  if(encoding&&[".html",".js",".css",".xml",".txt",".svg"].includes(ext)){
    const key=file+":"+encoding;
    if(!cache.has(key))cache.set(key,encoding==="br"?brotliCompressSync(bytes,{params:{[constants.BROTLI_PARAM_QUALITY]:4}}):gzipSync(bytes));
    bytes=cache.get(key);headers["content-encoding"]=encoding;headers.vary="Accept-Encoding";
  }
  headers["content-length"]=bytes.length;
  res.writeHead(200,headers);res.end(bytes);
 }catch{
  res.writeHead(404,{"content-type":mime[".html"]});res.end(await readFile(resolve(root,"404.html")));
 }
}).listen(Number(process.env.PORT||4173),"127.0.0.1");
