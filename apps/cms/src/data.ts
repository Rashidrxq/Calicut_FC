import squad from '../../../data/squad.json';import news from '../../../data/news.json';import fixtures from '../../../data/fixtures.json';import honours from '../../../data/honours.json';import products from '../../../data/store-products.json';import sections from '../../../data/club-sections.json';import type {Module,RecordRow} from './model';
const row=(id:string,title:string,detail:string):RecordRow=>({id,title,detail,status:'Published'});
export const initial:Partial<Record<Module,RecordRow[]>>={
'Squad & staff':squad.map(p=>row(p.slug,p.name,p.position+' · '+p.number)),
'News & editorial':news.map((n,i)=>row('news-'+i,n.title,n.summary)),
'Fixtures & results':[...fixtures.results.map((m,i)=>row('result-'+i,m.home+' vs '+m.away,m.score.join('–')+' · '+m.date)),...fixtures.upcoming.map((m,i)=>row('upcoming-'+i,m.opponent,m.stage+' · '+(m.kickoff??'Date TBC')))],
'Honours':honours.map((h,i)=>row('honour-'+i,h.honour,String(h.year))),
'Club store':products.map(p=>row(p.id,p.name,p.description)),
'Club information':sections.map(s=>row(s.path,s.label,s.description)),
'Moments & TV':[]};
