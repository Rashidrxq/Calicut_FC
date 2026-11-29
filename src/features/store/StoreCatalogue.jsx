import React from "react";
import {ArrowRight,Heart,X} from "lucide-react";
import {ProductArt} from "./ClubStore";

export function StoreCatalogue({savedOnly,category,sort,setSort,visible,query,choose,setQuery,favorites,favorite,open}){
  return <section className="wrap shop-catalog" id="collection" aria-labelledby="catalog-title">
      <div className="shop-sectionhead"><div><span className="shop-eyebrow">THE COLLECTION / PREVIEW</span><h2 id="catalog-title">{savedOnly?"Saved items":category==="All"?"Explore the range":category}.</h2></div><label className="shop-sort">Sort by <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="az">Name A–Z</option></select></label></div>
      <div className="shop-filterbar"><span role="status">{visible.length} {visible.length===1?"concept":"concepts"}</span>{(savedOnly||category!=="All"||query)&&<button type="button" onClick={()=>{choose("All");setQuery("");}}>Clear filters <X size={15}/></button>}</div>
      <div className="shop-products">{visible.map(p=><article className="shop-product" key={p.id}>
        <div className="shop-product-image">
          <button type="button" className="shop-product-open" aria-label={"View "+p.name} onClick={e=>open(p.id,e)}><ProductArt type={p.art}/></button>
          <span className="shop-product-tag">CONCEPT</span>
          <button type="button" className="shop-heart" aria-label={(favorites.includes(p.id)?"Unsave ":"Save ")+p.name} aria-pressed={favorites.includes(p.id)} onClick={()=>favorite(p.id)}><Heart size={20} fill={favorites.includes(p.id)?"currentColor":"none"}/></button>
        </div>
        <span className="shop-eyebrow">{p.category}</span>
        <h3>{p.name}</h3><p>Price and availability to be confirmed</p>
        <button type="button" className="shop-product-cta" onClick={e=>open(p.id,e)}>View concept <ArrowRight size={17}/></button>
      </article>)}</div>
      {!visible.length&&<div className="shop-empty"><h3>No matching concepts</h3><p>Try a different search or clear the filters.</p><button type="button" onClick={()=>{choose("All");setQuery("");}}>Show all concepts</button></div>}
    </section>;
}
