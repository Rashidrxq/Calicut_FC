import React,{Profiler,useLayoutEffect} from "react";
import {createRoot} from "react-dom/client";
import {useStorePreview} from "../src/features/store/useStorePreview";
let filters=0,commits=0,duration=0;
const products=[{id:"one",name:"Jersey",category:"Kits",description:"Home",sizes:["M","L"]},{id:"two",name:"Cap",category:"Lifestyle",description:"Away",sizes:["M"]}];
const filter=products.filter.bind(products);
products.filter=(...args)=>{filters++;return filter(...args);};
function Harness(){
 const state=useStorePreview(products);
 useLayoutEffect(()=>{window.profileState={filters,visible:state.visible.map(p=>p.id),panel:state.panel,size:state.size,count:state.count};});
 return <><button id="open" onClick={e=>state.open("one",e)}>Open</button><button id="search" onClick={()=>state.setQuery("cap")}>Search</button><dialog ref={state.dialog} onClose={state.close}>{state.panel&&<><button id="size" onClick={()=>state.setSize("M")}>Size</button><button id="add" onClick={state.add}>Add</button><button id="remove" onClick={()=>state.remove("one","M")}>Remove</button><button id="close" onClick={()=>state.dialog.current.close()}>Close</button></>}</dialog></>;
}
window.profileMetrics=()=>({...window.profileState,commits,duration});
createRoot(document.getElementById("root")).render(<Profiler id="catalogue" onRender={(_,phase,actual)=>{commits++;duration+=actual;}}><Harness/></Profiler>);
