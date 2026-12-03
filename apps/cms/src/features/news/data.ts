import news from '../../../../../data/news.json';import match from '../../../../../src/assets/match.webp';import shield from '../../../../../src/assets/shield.webp';import champions from '../../../../../src/assets/champions.webp';import {createNewsService,slugify,type Article} from './model';
export const covers:Record<string,string>={match,shield,champions};
export const coverUrl=(s:string)=>covers[s]??s;
export const newsService=createNewsService(news.map((n,i):Article=>({id:'news-'+i,title:n.title,slug:slugify(n.title),category:n.category,summary:n.summary,body:'',author:'',source:n.source,sourceUrl:n.url,cover:n.image,alt:'',date:n.date,scheduledAt:'',status:'Published',featured:false,seoTitle:'',seoDescription:'',tags:''})));
