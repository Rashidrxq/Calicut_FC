import { build } from "vite";
import { readFile, writeFile, mkdir, rm, copyFile, readdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { origin as base, canonical, structuredData, serializeJsonLd } from "./structured-data.mjs";
import { pageSocialImage, socialFiles } from "./page-social.mjs";
import { imageManifest } from "./image-dimensions.mjs";
import { robotsDirective, sitemapXml } from "../src/seo/routes.mjs";
import { readContentDates } from "./content-dates.mjs";
const robots = robotsDirective(process.env.VERCEL_ENV);
const squad = JSON.parse(await readFile("data/squad.json", "utf8"));
process.env.VITE_BUILD_TIME = String(Date.now());
await build();
const heroAssets=(await readdir("dist/assets")).filter(name=>/^home-kit-[\w-]+\.webp$/.test(name));
if(heroAssets.length!==1) throw Error("Expected exactly one compiled homepage background asset");
const heroBackground="/assets/"+heroAssets[0];
await mkdir("dist/social",{recursive:true});
for(const file of socialFiles) await copyFile("src/assets/"+file,"dist/social/"+file);
const dimensions=imageManifest();
await build({ build: { copyPublicDir: false, ssr: "src/entry-server.jsx", outDir: ".prerender", emptyOutDir: true } });
const { render, metadata } = await import(pathToFileURL(resolve(".prerender/entry-server.js")).href);
const template = (await readFile("dist/index.html", "utf8")).replace(/(<meta name="robots" content=")[^"]*(")/, (_,a,b)=>a+robots+b);
const esc = s => String(s).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
for (const [page, [title, description]] of Object.entries(metadata)) {
  const url = canonical(page);
  const player = squad.find(p => page === "squad/" + p.slug);
  const social = pageSocialImage(page, player, base);
  const size = dimensions[social.url.replace(base+"/","").replace(/^social\//,"")];
  let html = template.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => '<script type="application/ld+json">'+serializeJsonLd(structuredData(page, metadata, squad))+'</script>').replace(/<title>[^<]*<\/title>/, () => "<title>"+esc(title)+"</title>")
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, (_,a,b)=>a+esc(description)+b)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, (_,a,b)=>a+url+b)
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, (_,a,b)=>a+esc(title)+b)
    .replace(/(<meta (?:property="og:description"|name="twitter:description") content=")[^"]*(")/g, (_,a,b)=>a+esc(description)+b)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, (_,a,b)=>a+url+b)
    .replace('<div id="root"></div>', () => '<div id="root" data-page="'+esc(page)+'">'+render(page)+'</div>');
  {
    html = html.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(")/g, (_,a,b)=>a+esc(social.url)+b)
      .replace("</head>", () => '<meta property="og:image:alt" content="'+esc(social.alt)+'" /><meta name="twitter:image:alt" content="'+esc(social.alt)+'" />'+(size?'<meta property="og:image:width" content="'+size.width+'" /><meta property="og:image:height" content="'+size.height+'" />':'')+'</head>');
  }
  if(page==="home") html=html.replace("</head>",'<link rel="preload" as="image" href="'+esc(heroBackground)+'" fetchpriority="high" /></head>');
  if (!html.includes('data-page=') || !html.includes("<h1")) throw new Error("Prerender root not found: "+page);
  const file = page === "home" ? "dist/index.html" : "dist/"+page+".html";
  await mkdir(dirname(file), {recursive:true});
  await writeFile(file, html);
}
await writeFile("dist/sitemap.xml", sitemapXml(metadata, readContentDates(metadata,squad)));
await writeFile("dist/404.html", template.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "").replace(/<link rel="canonical"[^>]*>/, "").replace(/<meta (?:property="og:[^"]+"|name="twitter:[^"]+")[^>]*>/g, "").replace(/<title>[^<]*<\/title>/, "<title>Page unavailable | Calicut FC</title>").replace(/(<meta name="robots" content=")[^"]*(")/, (_,a,b)=>a+"noindex, follow"+b)
  .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, (_,a,b)=>a+"The requested page could not be found."+b).replace('<div id="root"></div>', '<div id="root"><main><h1>Page unavailable</h1><a href="/">Return home</a></main></div>'));
await rm(".prerender", {recursive:true,force:true});
console.log("Prerendered "+Object.keys(metadata).length+" pages");
