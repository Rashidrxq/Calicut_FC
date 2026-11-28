export function nextFixture(upcoming,now){
 return upcoming.filter(f=>f&&(!f.kickoff||(Number.isFinite(Date.parse(f.kickoff))&&Date.parse(f.kickoff)>now))).sort((a,b)=>(a.kickoff?Date.parse(a.kickoff):Infinity)-(b.kickoff?Date.parse(b.kickoff):Infinity))[0]||null;
}
export function kickoffCountdown(kickoff,now){
 const target=kickoff?Date.parse(kickoff):NaN;
 if(!Number.isFinite(target)||target<=now)return null;
 const minutes=Math.ceil((target-now)/60000);
 return {days:Math.floor(minutes/1440),hours:Math.floor(minutes%1440/60),minutes:minutes%60};
}
