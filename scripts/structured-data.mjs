import { origin, canonical } from "../src/seo/routes.mjs";
export { origin, canonical };
export function structuredData(page, metadata, squad) {
  const url = canonical(page);
  const [name, description] = metadata[page];
  const siteId = origin + "/#website";
  const teamId = origin + "/#team";
  const site = {"@type":"WebSite","@id":siteId,url:origin+"/",name:"Calicut FC Supporter Site",description:"Independent supporter website about Calicut Football Club.",inLanguage:"en",about:{"@id":teamId}};
  const team = {"@type":"SportsTeam","@id":teamId,name:"Calicut Football Club",alternateName:"Calicut FC",sport:"Football"};
  const player = squad.find(p => page === "squad/" + p.slug);
  const collection = ["squad","news","fixtures"].includes(page);
  const web = {"@type":collection?"CollectionPage":page==="club"?"AboutPage":"WebPage","@id":url+"#webpage",url,name,description,inLanguage:"en",isPartOf:{"@id":siteId},about:{"@id":teamId}};
  const graph = [site,team,web];
  if (page !== "home") {
    const parent = page.includes("/") ? page.split("/")[0] : null;
    const entries = [{name:"Home",item:canonical("home")}];
    if (parent) entries.push({name:parent==="squad"?"First team":"The club",item:canonical(parent)});
    entries.push({name:player?player.name:name.split(" | ")[0],item:url});
    const breadcrumb = {"@type":"BreadcrumbList","@id":url+"#breadcrumbs",itemListElement:entries.map((entry,i)=>({"@type":"ListItem",position:i+1,...entry}))};
    web.breadcrumb={"@id":breadcrumb["@id"]};
    graph.push(breadcrumb);
  }
  if (player) {
    const person = {"@type":"Person","@id":url+"#person",name:player.name};
    if (player.leagueName && player.leagueName !== player.name) person.alternateName = player.leagueName;
    if (player.photo) person.image=origin+"/"+player.photo.replace(/^\/+/, "");
    web.mainEntity={"@id":person["@id"]};
    graph.push(person);
  } else if (page==="squad") {
    const list={"@type":"ItemList","@id":url+"#players",itemListElement:squad.map((p,i)=>({"@type":"ListItem",position:i+1,item:{"@type":"Person","@id":canonical("squad/"+p.slug)+"#person",name:p.name,url:canonical("squad/"+p.slug)}}))};
    web.mainEntity={"@id":list["@id"]};
    graph.push(list);
  } else if (page==="club/stadium") {
    const place={"@type":"StadiumOrArena","@id":url+"#stadium",name:"EMS Corporation Stadium",address:{"@type":"PostalAddress",addressLocality:"Kozhikode",addressRegion:"Kerala",addressCountry:"IN"}};
    web.mainEntity={"@id":place["@id"]};
    graph.push(place);
  }
  return {"@context":"https://schema.org","@graph":graph};
}
export const serializeJsonLd = data => JSON.stringify(data).replaceAll("<","\\u003c");
