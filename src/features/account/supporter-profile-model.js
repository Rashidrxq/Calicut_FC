export const languages=["English","Malayalam","Hindi","Other"];
export const kits=["Home","Away","No preference"];
export const demoProfile={name:"Demo Beacon",email:"supporter@example.com",phone:"",city:"Kozhikode",country:"India",language:"English",kit:"Home",bio:"",matchUpdates:false,shopUpdates:false,communityUpdates:false,avatar:null};
export function initials(name){return name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(s=>Array.from(s)[0]).join("").toUpperCase()||"CFC";}
export function validateProfile(input){
 const value={};
 for(const key of ["name","email","phone","city","country","bio"])value[key]=typeof input[key]==="string"?input[key].trim():"";
 const errors={};
 if(value.name.length<2||value.name.length>80)errors.name="Enter a name of 2–80 characters.";
 if(value.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email))errors.email="Enter a valid sample email address.";
 if(value.phone&&(!/^\+?[0-9 ()-]+$/.test(value.phone)||value.phone.replace(/\D/g,"").length<7||value.phone.replace(/\D/g,"").length>15||value.phone.length>24))errors.phone="Enter a sample phone number with 7–15 digits.";
 for(const key of ["city","country"])if(value[key].length>80)errors[key]="Use no more than 80 characters.";
 if(value.bio.length>300)errors.bio="Use no more than 300 characters.";
 if(!languages.includes(input.language))errors.language="Choose a language.";
 if(!kits.includes(input.kit))errors.kit="Choose a kit.";
 return {errors,value:{...value,language:input.language,kit:input.kit,matchUpdates:input.matchUpdates===true,shopUpdates:input.shopUpdates===true,communityUpdates:input.communityUpdates===true,avatar:input.avatar||null}};
}
export function validAvatar(file){return !!file&&["image/jpeg","image/png","image/webp"].includes(file.type)&&file.size>0&&file.size<=2*1024*1024;}
