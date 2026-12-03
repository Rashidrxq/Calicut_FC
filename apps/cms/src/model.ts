export const modules=["Overview","Squad & staff","Player statistics","News & editorial","Fixtures & results","Match centre","Tickets","Voting & polls","Moments & TV","Sponsors","Club store","Honours","Club information","Media library","Homepage","Supporters","SEO","Administrators","Audit logs","Settings"] as const;
export type Module=typeof modules[number];
export type RecordRow={id:string;title:string;detail:string;status:'Draft'|'Published'|'Archived'};
export interface ContentService {list(module:Module):RecordRow[];save(module:Module,row:RecordRow):void;archive(module:Module,id:string):void}
export function createMock(initial:Partial<Record<Module,RecordRow[]>>):ContentService{
 const data=structuredClone(initial);
 return {list:m=>structuredClone(data[m]??[]),save(m,row){if(!row.title.trim())throw Error('Title required');data[m]=[...(data[m]??[]).filter(x=>x.id!==row.id),structuredClone(row)];},archive(m,id){data[m]=(data[m]??[]).map(x=>x.id===id?{...x,status:'Archived'}:x);}};
}
export function demoLogin(dev:boolean,email:string,password:string){return dev&&email==='admin@calicutfc.example'&&password==='CalicutDemo123!';}
