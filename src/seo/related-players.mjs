export function relatedPlayers(player, squad, limit=4) {
  const others=squad.filter(p=>p.slug!==player.slug);
  const same=others.filter(p=>p.position===player.position).sort((a,b)=>a.number-b.number||a.slug.localeCompare(b.slug));
  const next=same.findIndex(p=>p.number>player.number || (p.number===player.number && p.slug.localeCompare(player.slug)>0));
  const start=next<0?0:next;
  const rotated=[...same.slice(start),...same.slice(0,start)];
  const rest=others.filter(p=>p.position!==player.position).sort((a,b)=>a.number-b.number||a.slug.localeCompare(b.slug));
  return [...rotated,...rest].slice(0,limit);
}
