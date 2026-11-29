import React,{useMemo,useRef,useState} from "react";
import {ArrowLeft,ArrowRight,ArrowUp,ArrowDown,LocateFixed,MapPin} from "lucide-react";
import landDots from "../../../data/globe-land-dots.json";
import {stadium,initialView,rotateView,project} from "./stadium-globe-model";

function linePath(view,latitude,fixed){
 let d="",previous=false;
 for(let t=latitude?-180:-90;t<=(latitude?180:90);t+=3){
  const p=project(latitude?fixed:t,latitude?t:fixed,view);
  if(p.visible){d+=(previous?"L":"M")+p.x.toFixed(1)+" "+p.y.toFixed(1)+" ";previous=true;}else previous=false;
 }
 return d;
}
export function StadiumGlobe(){
 const [view,setView]=useState(initialView),[dragging,setDragging]=useState(false);
 const drag=useRef(null);
 const marker=project(stadium.lat,stadium.lon,view);
 const geometry=useMemo(()=>{
  let land="";
  for(const [lat,lon] of landDots){const p=project(lat,lon,view);if(p.visible){const r=(.85+Math.max(0,p.depth)*.45).toFixed(2);land+="M"+p.x.toFixed(1)+" "+p.y.toFixed(1)+"m-"+r+" 0a"+r+" "+r+" 0 1 0 "+(2*r).toFixed(2)+" 0a"+r+" "+r+" 0 1 0 -"+(2*r).toFixed(2)+" 0z";}}
  const lines=[...[-60,-30,0,30,60].map(lat=>linePath(view,true,lat)),...Array.from({length:12},(_,i)=>linePath(view,false,i*30-180))].join(" ");
  return {land,lines};
 },[view]);
 const rotate=(lat,lon)=>setView(v=>rotateView(v,lat,lon));
 const reset=()=>setView({...stadium});
 function start(e){
  if(e.button!==0||!e.isPrimary)return;
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);setDragging(true);
 }
 function move(e){
  if(!drag.current||drag.current.id!==e.pointerId)return;
  const dx=e.clientX-drag.current.x,dy=e.clientY-drag.current.y;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};
  rotate(dy*.32,-dx*.32);
 }
 function stop(e){if(drag.current?.id===e.pointerId){drag.current=null;setDragging(false);}}
 return <div className="stadium-globe">
  <div className="stadium-globe-top"><span>GLOBAL LOCATION / 01</span><span><i/> KOZHIKODE</span></div>
  <svg className="stadium-globe-svg" data-dragging={dragging?"":undefined} viewBox="0 0 400 400" role="img" aria-label="Rotatable globe marking EMS Corporation Stadium at 11.25644 degrees north, 75.78562 degrees east. Use the controls below to rotate." onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
   <defs><radialGradient id="ems-ocean" cx="32%" cy="28%" r="75%"><stop stopColor="#16656c"/><stop offset=".72" stopColor="#063538"/><stop offset="1" stopColor="#041d2b"/></radialGradient><radialGradient id="ems-halo"><stop offset=".72" stopColor="#49dfcf" stopOpacity="0"/><stop offset=".87" stopColor="#49dfcf" stopOpacity=".16"/><stop offset="1" stopColor="#49dfcf" stopOpacity="0"/></radialGradient></defs>
   <circle cx="200" cy="200" r="195" fill="url(#ems-halo)"/><circle cx="200" cy="200" r="168" fill="url(#ems-ocean)" stroke="#78e8d5" strokeOpacity=".65"/><path d={geometry.lines} stroke="#8be6d7" strokeOpacity=".19" strokeWidth=".65" fill="none"/><path d={geometry.land} fill="#82e5d1" fillOpacity=".78"/>
   {marker.visible&&<g transform={"translate("+marker.x+" "+marker.y+")"}><circle r="21" fill="#6affdf" opacity=".15"/><circle r="12" fill="none" stroke="#baffed" strokeWidth="1.3"/><circle r="5" fill="#fff" stroke="#00b4b6" strokeWidth="2"/><path d="M0 -14V-30" stroke="#baffed"/><rect x={marker.x>260?-120:-4} y="-54" width="124" height="24" rx="2" fill="#041d2b" stroke="#6affdf" strokeOpacity=".7"/><text x={marker.x>260?-58:58} y="-39" fontSize="10" fontWeight="700" fill="#eafff8" textAnchor="middle">EMS STADIUM</text></g>}
  </svg>
  <div className="stadium-globe-controls" aria-label="Globe rotation controls"><button type="button" aria-label="Rotate globe left" onClick={()=>rotate(0,-20)}><ArrowLeft size={17}/></button><button type="button" aria-label="Rotate globe up" onClick={()=>rotate(20,0)}><ArrowUp size={17}/></button><button type="button" aria-label="Rotate globe down" onClick={()=>rotate(-20,0)}><ArrowDown size={17}/></button><button type="button" aria-label="Rotate globe right" onClick={()=>rotate(0,20)}><ArrowRight size={17}/></button><button type="button" className="stadium-globe-reset" onClick={reset}><LocateFixed size={17}/> Locate EMS</button></div>
  <div className="stadium-globe-caption"><span><MapPin size={14}/> 11.25644° N / 75.78562° E</span><small>{marker.visible?"Drag to explore · Geographic overview":"Marker outside view · Select Locate EMS"}</small></div>
 </div>;
}
