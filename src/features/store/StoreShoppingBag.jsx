import React from "react";
import {Minus,Plus,X,ArrowRight} from "lucide-react";
import {ProductArt} from "./ClubStore";

export function StoreShoppingBag({bag,products,quantity,onRemove,onContinue}){
  return <div className="shop-bag">{bag.length===0?<p>Your preview bag is empty.</p>:bag.map(l=>{const p=products.find(x=>x.id===l.id);return <div className="shop-bag-line" key={l.id+"-"+l.size}><ProductArt type={p.art}/><div><strong>{p.name}</strong><p>Size: {l.size}</p><div className="shop-qty"><button type="button" aria-label={"Decrease "+p.name} onClick={()=>quantity(l.id,l.size,-1)}><Minus size={15}/></button><span>{l.qty}</span><button type="button" aria-label={"Increase "+p.name} disabled={l.qty>=20} onClick={()=>quantity(l.id,l.size,1)}><Plus size={15}/></button></div></div><button type="button" aria-label={"Remove "+p.name} onClick={()=>onRemove(l.id,l.size)}><X size={18}/></button></div>})}<p className="shop-small">Preview only. Checkout and payments are not available.</p><button type="button" className="shop-action" onClick={onContinue}>Continue browsing <ArrowRight size={18}/></button></div>;
}
