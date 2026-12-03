import squad from '../../../../../data/squad.json';
import {createSquadService,type Member} from './model';
const images=import.meta.glob('../../../../../public/players/*.webp',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
export const photoAssets=Object.fromEntries(Object.entries(images).map(([p,url])=>['players/'+p.split('/').at(-1),url]));
export const photoUrl=(photo:string)=>photoAssets[photo]??(photo.startsWith('players/')?'':photo);
const seed:Member[]=squad.map((p,i)=>({id:p.slug,name:p.name,kind:'Player',number:p.number,position:p.position,country:p.country,photo:p.photo??'',bio:'',birthDate:'',age:null,leagueName:'leagueName' in p?String(p.leagueName??''):undefined,status:'Published',order:i,stats:Object.fromEntries(Object.entries(p.stats??{}).filter((e):e is [string,number]=>typeof e[1]==='number'))}));
export const squadService=createSquadService(seed);
export const seedPhotos=seed.filter(p=>p.photo&&photoAssets[p.photo]).map(p=>({name:p.name,photo:p.photo}));
