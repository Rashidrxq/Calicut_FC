import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
export function webpDimensions(b) {
  if (b.length < 30 || b.toString("ascii",0,4)!=="RIFF" || b.toString("ascii",8,12)!=="WEBP") throw Error("Invalid WebP");
  const tag=b.toString("ascii",12,16);
  if(tag==="VP8X") return {width:1+b.readUIntLE(24,3),height:1+b.readUIntLE(27,3)};
  if(tag==="VP8 " && b[23]===157 && b[24]===1 && b[25]===42) return {width:b.readUInt16LE(26)&16383,height:b.readUInt16LE(28)&16383};
  if(tag==="VP8L" && b[20]===47) return {width:1+(b[21]|(b[22]&63)<<8),height:1+((b[22]>>6)|b[23]<<2|(b[24]&15)<<10)};
  throw Error("Unsupported WebP header: "+tag);
}
export function imageManifest() {
  const result={};
  for(const [folder,prefix] of [["public/players","players/"],["src/assets",""],["public",""]]){
    for(const name of readdirSync(folder).filter(x=>x.endsWith(".webp"))){
      result[prefix+name]=webpDimensions(readFileSync(join(folder,name)));
    }
  }
  return result;
}
export function imageDimensionsPlugin(){
  const id="virtual:image-dimensions";
  return {name:"image-dimensions",resolveId(source){if(source===id)return "\0"+id;},load(source){if(source==="\0"+id)return "export default "+JSON.stringify(imageManifest());}};
}
