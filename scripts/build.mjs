import { build } from "vite";
import { validateRepository } from "./data-validation.mjs";
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";
const base = "https://calicut-fc.vercel.app";
const errors=validateRepository(resolve("."));
if(errors.length)throw new Error("Editorial validation failed:\n"+errors.join("\n"));
process.env.VITE_BUILD_TIME = String(Date.now());
await build();
await build({ build: { copyPublicDir: false, ssr: "src/entry-server.jsx", outDir: ".prerender", emptyOutDir: true } });
const { render, metadata } = await import(pathToFileURL(resolve(".prerender/entry-server.js")).href);
const template = await readFile("dist/index.html", "utf8");
const esc = s => String(s).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
for (const [page, [title, description]] of Object.entries(metadata)) {
  const url = base + (page === "home" ? "/" : "/" + page);
  let html = template.replace(/<title>[^<]*<\/title>/, () => "<title>"+esc(title)+"</title>")
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, (_,a,b)=>a+esc(description)+b)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, (_,a,b)=>a+url+b)
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, (_,a,b)=>a+esc(title)+b)
    .replace(/(<meta (?:property="og:description"|name="twitter:description") content=")[^"]*(")/g, (_,a,b)=>a+esc(description)+b)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, (_,a,b)=>a+url+b)
    .replace('<div id="root"></div>', () => '<div id="root" data-page="'+esc(page)+'">'+render(page)+'</div>');
  if (page === "account" || page.startsWith("account/")) html = html.replace(/(<meta name="robots" content=")[^"]*(")/, "$1noindex,follow$2");
  if (!html.includes('data-page=') || !html.includes("<h1")) throw new Error("Prerender root not found: "+page);
  const file = page === "home" ? "dist/index.html" : "dist/"+page+".html";
  await mkdir(dirname(file), {recursive:true});
  await writeFile(file, html);
}
await writeFile("dist/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(metadata).filter(p=>p!=="account"&&!p.startsWith("account/")).map(p=>'  <url><loc>'+base+(p==="home"?"/":"/"+p)+'</loc></url>').join("\n")+'\n</urlset>\n');
// Filesystem routes win on Vercel. This shell handles new CMS slugs before the next build.
await writeFile("dist/_news-reader.html", template
  .replace(/<title>[^<]*<\/title>/, "<title>Club dispatch | Calicut FC</title>")
  .replace(/(<meta name="robots" content=")[^"]*(")/, "$1noindex,follow$2")
  .replace(/<link rel="canonical"[^>]*>/, "")
  .replace('<div id="root"></div>', '<div id="root"><main><h1>Loading story</h1><a href="/news">Back to news</a></main></div>'));
await writeFile("dist/404.html", template.replace(/<title>[^<]*<\/title>/, "<title>Page unavailable | Calicut FC</title>").replace(/(<meta name="robots" content=")[^"]*(")/, "$1noindex$2").replace('<div id="root"></div>', '<div id="root"><main><h1>Page unavailable</h1><a href="/">Return home</a></main></div>'));
await rm(".prerender", {recursive:true,force:true});
console.log("Prerendered "+Object.keys(metadata).length+" pages");
