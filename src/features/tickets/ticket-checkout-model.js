import { classes, zones, clampQuantity } from "./ticket-model.js";
// All amounts and fixture labels below are invented for the checkout demonstration.
export const demoMatches = [
  { id:"demo-league", label:"League match", opponent:"Opponent TBC", note:"Sample home fixture" },
  { id:"demo-cup", label:"Cup match", opponent:"Opponent TBC", note:"Sample cup fixture" }
];
export const demoPrices = {gallery:150,beacons:250,premium:400,vip:750};
export const feePerTicket=20;
export function getSelection(section,quantity) {
  return { section:zones.some(z=>z.id===section)?section:"B02", quantity:clampQuantity(Number(quantity)||1) };
}
export function quote(section,quantity) {
  const selection=getSelection(section,quantity);
  const zone=zones.find(z=>z.id===selection.section);
  const category=classes.find(c=>c.id===zone.tier);
  const unit=demoPrices[category.id], subtotal=unit*selection.quantity, fee=feePerTicket*selection.quantity;
  return {...selection,zone,category,unit,subtotal,fee,total:subtotal+fee};
}
export function validateContact(values) {
  const errors={};
  if(values.name.trim().length<2)errors.name="Enter a sample name.";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))errors.email="Enter a valid sample email.";
  if(!/^[+\d ()-]+$/.test(values.phone.trim())||values.phone.replace(/\D/g,"").length<7||values.phone.replace(/\D/g,"").length>15)errors.phone="Enter a valid sample phone number.";
  if(!values.accept)errors.accept="Acknowledge the demonstration notice.";
  return errors;
}
