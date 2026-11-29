// Shared by browser, SSR and Node build tooling; no browser globals or JSON imports.
const staticMetadata = {
  "home": [
    "Calicut FC | Calicut Football Club, Kozhikode",
    "Independent supporter website covering Calicut FC fixtures, results, players and club history."
  ],
  "squad": [
    "First team squad | Calicut FC",
    "Explore the Calicut FC first team and individual player profiles."
  ],
  "squad/matchday": [
    "Matchday Line-up Preview | Calicut FC",
    "Explore an illustrative Calicut FC starting eleven, substitutes and tactical 4–3–3 pitch. Official line-up awaiting confirmation."
  ],
  "fixtures": [
    "Fixtures & results | Calicut FC",
    "Calicut FC match results, upcoming fixtures and Super League Kerala updates."
  ],
  "news": [
    "Club news | Calicut FC",
    "Read Calicut FC news and match reports from the club dispatch."
  ],
  "fans": [
    "Fan zone | Calicut FC",
    "Explore the Beacons supporters’ community and club social channels."
  ],
  "fans/register": [
    "Fan & volunteer registration | Calicut FC",
    "Explore the fan and volunteer registration preview for the independent Calicut FC supporter project."
  ],
  "account": [
    "Supporter Account | Calicut FC",
    "Explore the supporter account, matchday tickets, club shop and fan story submission frontend preview."
  ],
  "account/tickets": [
    "My Tickets | Calicut FC Demo Wallet",
    "View locally saved demonstration matchday passes. No real tickets or user authentication."
  ],
  "tickets": [
    "Match Tickets | Calicut FC Ticketing Preview",
    "Explore the independent Calicut FC match ticketing preview with EMS Stadium schematic, sample prices and simulated checkout. Real sales are not open."
  ],
  "store": [
    "Calicut FC Store | Jersey & Merchandise Collection Preview",
    "Explore Calicut FC-inspired jersey, supporter scarf and club cap concepts. Independent supporter project; ordering is not yet available."
  ],
  "club": [
    "About Calicut FC | Calicut FC",
    "Explore about calicut fc on the independent Calicut FC supporter website."
  ],
  "club/identity": [
    "Club identity | Calicut FC",
    "Explore club identity on the independent Calicut FC supporter website."
  ],
  "club/management": [
    "Management & organisers | Calicut FC",
    "Explore management & organisers on the independent Calicut FC supporter website."
  ],
  "club/partners": [
    "Partners & sponsors | Calicut FC",
    "Explore partners & sponsors on the independent Calicut FC supporter website."
  ],
  "club/honours": [
    "Honours | Calicut FC",
    "Explore honours on the independent Calicut FC supporter website."
  ],
  "club/stadium": [
    "EMS Corporation Stadium, Kozhikode | Calicut FC",
    "Discover the home of Calicut FC, explore an interactive globe marking EMS Corporation Stadium in Kozhikode, and find matchday information and directions."
  ],
  "club/scouts": [
    "Scouts & Talent Identification | Calicut FC",
    "Explore a proposed football scouting and player recommendation experience on the independent Calicut FC supporter website. No official trials or recruitment are offered."
  ],
  "club/careers": [
    "Careers | Calicut FC",
    "Explore careers on the independent Calicut FC supporter website."
  ]
};

export const navigationPages = Object.freeze({
  home: "Home", club: "The club", squad: "Squad", fixtures: "Fixtures & results",
  news: "News", fans: "Fan zone", tickets: "Tickets", store: "Store",
});
export const staticPages = Object.freeze(Object.keys(staticMetadata));
export const clubPaths = Object.freeze(staticPages.filter(page=>page==="club"||page.startsWith("club/")));
export const playerPage = slug => "squad/"+slug;
export const pageUrl = page => page==="home"?"/":"/"+page;
export const isIndexable = page => page!=="account"&&!page.startsWith("account/");
export const prerenderFile = page => page==="home"?"dist/index.html":"dist/"+page+".html";
export const normalizePath = pathname => pathname.replace(/^\/+|\/+$/g,"")||"home";
export const hasPage = (metadata,page) => Object.hasOwn(metadata,page);
export function createMetadata(squad){
  const metadata={...staticMetadata};
  for(const p of squad) metadata[playerPage(p.slug)] = [p.name+" | Calicut FC player profile", "Explore "+p.name+"’s Calicut FC player profile, shirt number "+p.number+" and available season statistics."];
  return metadata;
}
export function findPlayer(page,squad){return squad.find(p=>page===playerPage(p.slug));}
export function resolveRoute(page,sections,squad){
  const section=sections.find(item=>item.path===page);
  const player=findPlayer(page,squad);
  const activePage=player||page==="squad/matchday"?"squad":page==="fans/register"?"fans":page;
  const early=["home","account","account/tickets","tickets","store","fans/register"];
  const late=["squad/matchday","squad","fans","news","fixtures"];
  const kind=early.includes(page)?page:section?"club-section":player?"player":late.includes(page)?page:"not-found";
  return {kind,activePage,section,player};
}
export function resolveLocation(pathname,hash,search,metadata){
  const legacy=hash.startsWith("#/")?hash.slice(2):null;
  const validLegacy=legacy&&hasPage(metadata,legacy);
  const page=validLegacy?legacy:normalizePath(pathname);
  return {page,redirect:validLegacy?pageUrl(legacy)+search:null,known:hasPage(metadata,page)};
}
