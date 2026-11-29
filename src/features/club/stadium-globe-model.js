export const stadium={lat:11.25644,lon:75.78562};
export const initialView={lat:18,lon:58};
export const wrapLongitude=lon=>((lon+180)%360+360)%360-180;
export function rotateView(view,deltaLat,deltaLon){return {lat:Math.max(-80,Math.min(80,view.lat+deltaLat)),lon:wrapLongitude(view.lon+deltaLon)};}
export function project(lat,lon,view,radius=168,cx=200,cy=200){
 const rad=Math.PI/180,p=lat*rad,p0=view.lat*rad,l=(lon-view.lon)*rad;
 const depth=Math.sin(p0)*Math.sin(p)+Math.cos(p0)*Math.cos(p)*Math.cos(l);
 return {x:cx+radius*Math.cos(p)*Math.sin(l),y:cy-radius*(Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(l)),visible:depth>=0,depth};
}
