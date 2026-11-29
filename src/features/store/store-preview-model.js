// Pure normalization of untrusted browser data. Never retain arbitrary fields.
export function normalizeStorePreview(value,products){
 const allowed=new Map(products.map(p=>[p.id,p]));
 const bag=[],seen=new Map();
 for(const line of Array.isArray(value?.bag)?value.bag:[]){
  if(!line||!allowed.get(line.id)?.sizes.includes(line.size)||!Number.isInteger(line.qty)||line.qty<1||line.qty>20)continue;
  const key=JSON.stringify([line.id,line.size]);
  if(seen.has(key)){const item=seen.get(key);item.qty=Math.min(20,item.qty+line.qty);continue;}
  const item={id:line.id,size:line.size,qty:line.qty};seen.set(key,item);bag.push(item);
 }
 const favorites=[...new Set((Array.isArray(value?.favorites)?value.favorites:[]).filter(id=>allowed.has(id)))];
 return {bag,favorites};
}
export function readStorePreview(storage,key,products){
 try{return normalizeStorePreview(JSON.parse(storage.getItem(key)||"{}"),products);}catch{return {bag:[],favorites:[]};}
}
