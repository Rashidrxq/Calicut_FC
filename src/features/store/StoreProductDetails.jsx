import React from "react";
import {ShoppingBag} from "lucide-react";
import {ProductArt} from "./ClubStore";

export function StoreProductDetails({selected,size,setSize,add}){
  return <div className="shop-detail"><div className="shop-detail-art"><ProductArt type={selected.art}/></div><div><span className="shop-eyebrow">ILLUSTRATIVE CONCEPT</span><h3>{selected.name}</h3><p>{selected.description}</p><p>Pricing and availability are not confirmed.</p><fieldset><legend>Preview size</legend><div className="shop-sizes">{selected.sizes.map(s=><button key={s} type="button" aria-pressed={size===s} onClick={()=>setSize(s)}>{s}</button>)}</div></fieldset><button type="button" className="shop-action" disabled={!size} onClick={add}>Add to preview bag <ShoppingBag size={19}/></button><p className="shop-small">No purchase or order is created.</p></div></div>;
}
