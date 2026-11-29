export type Position = "GK" | "DEF" | "MID" | "FWD";
export type Score = readonly [number, number];
export interface Player { readonly slug:string; readonly name:string; readonly number:number; readonly position:Position; readonly country:string; readonly photo:string|null; readonly leagueName?:string; readonly stats?:Readonly<Record<string,number>> }
export interface MatchResult { readonly date:string; readonly home:string; readonly away:string; readonly score:Score; readonly venue:string }
export interface UpcomingFixture { readonly stage:string; readonly opponent:string; readonly kickoff:string|null; readonly venue:string|null }
export interface Fixtures { readonly season:string; readonly leagueClubs:readonly string[]; readonly results:readonly MatchResult[]; readonly upcoming:readonly UpcomingFixture[] }
export interface NewsArticle { readonly category:string; readonly date:string; readonly title:string; readonly summary:string; readonly source:string; readonly url:string; readonly image:"match"|"shield"|"champions" }
export interface Honour { readonly season:number; readonly year:number; readonly honour:string; readonly opponent:string; readonly score:Score; readonly summary:string; readonly date?:string; readonly venue?:string; readonly source?:string }
export interface ClubSection { readonly path:string; readonly label:string; readonly description:string }
export interface Product { readonly id:string; readonly name:string; readonly description:string; readonly category:"Kits"|"Lifestyle"|"Accessories"; readonly art:"jersey"|"scarf"|"cap"; readonly sizes:readonly string[] }
export interface Video { readonly id:string; readonly title:string; readonly category:string; readonly date:string; readonly detail:string; readonly duration?:string }
export type Coordinate = readonly [number,number];
export interface EditorialData { squad:readonly Player[]; fixtures:Fixtures; news:readonly NewsArticle[]; honours:readonly Honour[]; sections:readonly ClubSection[]; products:readonly Product[]; videos:readonly Video[]; globeDots:readonly Coordinate[] }
