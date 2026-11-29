import {useEffect,useRef} from "react";

export function useVoteCursorGlow(homepage){
 const glowRef=useRef(null);
 useEffect(()=>{
  const el=glowRef.current;
  if(!homepage||!el)return;
  const media=window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let frame=0,point=null;
  function paint(){
   frame=0;
   if(!point||!media.matches)return;
   const rect=el.getBoundingClientRect();
   if(point.x<rect.left||point.x>rect.right||point.y<rect.top||point.y>rect.bottom){hide();return;}
   el.style.setProperty("--potm-glow-x",(point.x-rect.left-el.clientLeft)+"px");
   el.style.setProperty("--potm-glow-y",(point.y-rect.top-el.clientTop)+"px");
   el.setAttribute("data-cursor-glow","");
  }
  function schedule(){if(!frame&&point)frame=window.requestAnimationFrame(paint);}
  function move(e){
   if(!media.matches||e.pointerType==="touch"){hide();return;}
   point={x:e.clientX,y:e.clientY};schedule();
  }
  function hide(){
   point=null;if(frame)window.cancelAnimationFrame(frame);frame=0;
   el.removeAttribute("data-cursor-glow");
  }
  function preference(){if(!media.matches)hide();}
  el.addEventListener("pointermove",move,{passive:true});
  el.addEventListener("pointerleave",hide);
  el.addEventListener("pointercancel",hide);
  window.addEventListener("blur",hide);
  window.addEventListener("scroll",schedule,{passive:true,capture:true});
  window.addEventListener("resize",schedule,{passive:true});
  media.addEventListener?.("change",preference);
  return()=>{
   hide();el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",hide);el.removeEventListener("pointercancel",hide);
   window.removeEventListener("blur",hide);window.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);media.removeEventListener?.("change",preference);
   el.style.removeProperty("--potm-glow-x");el.style.removeProperty("--potm-glow-y");
  };
 },[homepage]);
 return glowRef;
}
