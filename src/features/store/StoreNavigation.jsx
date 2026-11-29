import React from "react";
import {Search} from "lucide-react";

export function StoreNavigation({categories,category,savedOnly,query,choose,setQuery}){
  return <div className="shop-nav">
      <div className="wrap shop-nav-inner">
        <div className="shop-categories" aria-label="Shop categories">
          {categories.map(c=><button key={c} type="button" aria-pressed={!savedOnly&&category===c} onClick={()=>choose(c)}>{c==="All"?"All collections":c}</button>)}
        </div>
        <label className="shop-search"><Search size={18} aria-hidden="true"/><input type="search" value={query} placeholder="Search collection" aria-label="Search products" onChange={e=>setQuery(e.target.value)}/></label>
      </div>
    </div>;
}
