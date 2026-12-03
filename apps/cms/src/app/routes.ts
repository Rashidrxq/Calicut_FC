import type {Module} from '../model';
export const routes={
  "Overview": "/admin",
  "Squad & staff": "/admin/squad",
  "Player statistics": "/admin/players",
  "News & editorial": "/admin/news",
  "Fixtures & results": "/admin/fixtures",
  "Match centre": "/admin/match-centre",
  "Tickets": "/admin/tickets",
  "Voting & polls": "/admin/voting",
  "Moments & TV": "/admin/moments",
  "Sponsors": "/admin/sponsors",
  "Club store": "/admin/store",
  "Honours": "/admin/honours",
  "Club information": "/admin/club",
  "Media library": "/admin/media",
  "Homepage": "/admin/homepage",
  "Supporters": "/admin/supporters",
  "SEO": "/admin/seo",
  "Administrators": "/admin/administrators",
  "Audit logs": "/admin/audit",
  "Settings": "/admin/settings"
} as const satisfies Record<Module,string>;
export function routeFor(module:Module){return routes[module]}
export function matchRoute(path:string):Module|null{const clean=path.replace(/\/+$/,'')||'/';return (Object.keys(routes) as Module[]).find(m=>routes[m]===clean)??null}
