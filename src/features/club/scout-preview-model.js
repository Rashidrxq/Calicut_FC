export const scoutPositions=["Goalkeeper","Centre-back","Full-back","Defensive midfielder","Central midfielder","Attacking midfielder","Winger","Striker"];
export const scoutLevels=["Local league","College football","Academy / development","Semi-professional","Professional"];
export const scoutBlank={alias:"",position:"",level:"",region:"",foot:"",notes:""};
export function prepareScoutReport(input){
 const value=Object.fromEntries(Object.keys(scoutBlank).map(k=>[k,typeof input[k]==="string"?input[k].trim():""]));
 const errors={};
 if(value.alias.length<2||value.alias.length>60)errors.alias="Enter a fictional player name or alias (2–60 characters).";
 if(!scoutPositions.includes(value.position))errors.position="Choose a position.";
 if(!scoutLevels.includes(value.level))errors.level="Choose a playing level.";
 if(!["Left","Right","Both","Unknown"].includes(value.foot))errors.foot="Choose a preferred foot.";
 if(value.region.length<2||value.region.length>80)errors.region="Enter a general region (2–80 characters).";
 if(value.notes.length<20||value.notes.length>1000)errors.notes="Enter 20–1000 characters of football observations.";
 return {value,errors};
}
