// Illustrative lineup using existing roster data. Not a selection by the club.
export const lineupSlots=[
 {slug:"mirshad-michu",role:"GK",group:"GK",x:50,y:88,label:"Michu"},
 {slug:"tluangpuia",role:"LB",group:"DEF",x:14,y:70,label:"Tluangpuia"},
 {slug:"alexis-sosa",role:"CB",group:"DEF",x:38,y:70,label:"Sosa"},
 {slug:"manoj-markose",role:"CB",group:"DEF",x:62,y:70,label:"Manoj"},
 {slug:"ankit-mukherjee",role:"RB",group:"DEF",x:86,y:70,label:"Ankit"},
 {slug:"riyas-pt",role:"CM",group:"MID",x:23,y:48,label:"Riyas"},
 {slug:"agustin-villalobos",role:"CM",group:"MID",x:50,y:52,label:"Villalobos"},
 {slug:"federico-boasso",role:"CM",group:"MID",x:77,y:48,label:"Boasso"},
 {slug:"leo-david",role:"LW",group:"FWD",x:20,y:23,label:"Léo David"},
 {slug:"maximiliano-urruti",role:"ST",group:"FWD",x:50,y:16,label:"Urruti"},
 {slug:"calwin-thomas",role:"RW",group:"FWD",x:80,y:23,label:"Calwin"}
];
export const benchSlugs=["loitongbam-bishorjit-singh","muhammed-ameen","cirin-varghese","emil-benny","andrews-a","prasanth-mohan","muhammed-ashique"];
export function resolveLineup(roster){
 const map=new Map(roster.map(p=>[p.slug,p]));
 const seen=new Set();
 const starters=lineupSlots.map(slot=>{const player=map.get(slot.slug);if(!player||player.position!==slot.group||seen.has(slot.slug))throw Error("Invalid lineup slot: "+slot.slug);seen.add(slot.slug);return {...slot,player};});
 const bench=benchSlugs.map(slug=>{const p=map.get(slug);if(!p||seen.has(slug))throw Error("Invalid bench player: "+slug);seen.add(slug);return p;});
 return {starters,bench};
}

// Missing or transferred players make the illustrative lineup unavailable, not invalid site data.
export function availableLineup(roster){try{return resolveLineup(roster);}catch{return null;}}
