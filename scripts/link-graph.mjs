import { canonical, origin } from "../src/seo/routes.mjs";
const attr=(tag,key)=>tag.match(new RegExp("(?:^|\\s)"+key+"\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')","i"))?.slice(1).find(x=>x!==undefined);
const decode=s=>s.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&nbsp;/g," ");
export function auditLinks(htmlByPage, metadata) {
  const pages=Object.keys(metadata);
  const byPath=new Map(pages.map(p=>[new URL(canonical(p)).pathname,p]));
  const edges=new Map(pages.map(p=>[p,new Set()]));
  const broken=[], empty=[], noncanonical=[], generic=[], external=new Set();
  for(const page of pages){
    const html=htmlByPage[page];
    if(typeof html!=="string")throw Error("Missing static page "+page);
    for(const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)){
      const href=attr(match[1],"href");
      if(href===undefined)continue;
      const label=decode(attr(match[1],"aria-label")||match[2].replace(/<[^>]*>/g," ").replace(/\s+/g," ")).trim();
      if(!label&&!/<img\b[^>]*\balt=["'][^"']+["']/i.test(match[2]))empty.push({page,href});
      if(/^(click here|read more|learn more|here)[\s↗→]*$/i.test(label))generic.push({page,href,label});
      if(href.startsWith("#/")){noncanonical.push({page,href});continue;}
      if(href.startsWith("#")||/^(mailto:|tel:)/i.test(href))continue;
      let url;
      try{url=new URL(decode(href),canonical(page));}catch{broken.push({page,href});continue;}
      if(url.origin!==origin){if(/^https?:$/.test(url.protocol))external.add(url.href);continue;}
      const target=byPath.get(url.pathname);
      if(!target){
        const normalized=url.pathname.replace(/\.html$/,"").replace(/\/+$/,"")||"/";
        if(byPath.has(normalized)||normalized==="/home")noncanonical.push({page,href});
        else broken.push({page,href});
        continue;
      }
      if(target!==page)edges.get(page).add(target);
    }
  }
  const depth={home:0}, queue=["home"];
  for(let i=0;i<queue.length;i++)for(const target of edges.get(queue[i])||[]){
    if(!Object.hasOwn(depth,target)){depth[target]=depth[queue[i]]+1;queue.push(target);}
  }
  const inbound=Object.fromEntries(pages.map(p=>[p,0]));
  for(const targets of edges.values())for(const t of targets)inbound[t]++;
  return {routes:pages.length,depth,inbound,unreachable:pages.filter(p=>!Object.hasOwn(depth,p)),orphans:pages.filter(p=>p!=="home"&&!inbound[p]),broken,noncanonical,empty,generic,external:[...external],maxDepth:Math.max(...Object.values(depth))};
}
