import React from "react";
import {useStorePreview} from "./useStorePreview";
import { ArrowRight, ArrowUpRight, ShoppingBag, Heart, X, ChevronRight } from "lucide-react";
import { ProductArt } from "./ClubStore";
import { products } from "../../data/editorial";
import {StoreInformation} from "./StoreInformation";
import "./store-page.css";
import {StoreNavigation} from "./StoreNavigation";
import {StoreCatalogue} from "./StoreCatalogue";
import {StoreProductDetails} from "./StoreProductDetails";
import {StoreShoppingBag} from "./StoreShoppingBag";

const categories = ["All", "Kits", "Lifestyle", "Accessories"];

export function StorePage() {
  const {category,setCategory,query,setQuery,sort,setSort,favorites,savedOnly,setSavedOnly,bag,panel,size,setSize,dialog,count,visible,selected,choose,open,close,favorite,add,remove,quantity}=useStorePreview(products);
  return <div className="cfc-shop">
    <div className="shop-notice">COLLECTION PREVIEW <span aria-hidden="true">/</span> MERCHANDISE NOT YET AVAILABLE TO ORDER</div>
    <div className="wrap shop-mast">
      <a href="/" className="shop-back">CALICUT FC <ChevronRight size={13} aria-hidden="true"/> STORE</a>
      <div className="shop-wordmark"><img src="/crest.webp" alt="" width="45" height="53"/><span>CALICUT FC <b>STORE</b></span></div>
      <div className="shop-tools">
        <button type="button" aria-label="Saved products" aria-pressed={savedOnly} onClick={() => {setCategory("All");setSavedOnly(v=>!v);}}><Heart size={21} fill={savedOnly?"currentColor":"none"}/><span>{favorites.length}</span></button>
        <button type="button" aria-label={"Preview bag, "+count+" items"} onClick={e=>open("bag",e)}><ShoppingBag size={21}/><span>{count}</span></button>
      </div>
    </div>
    <StoreNavigation categories={categories} category={category} savedOnly={savedOnly} query={query} choose={choose} setQuery={setQuery}/>
    <section className="shop-campaign" aria-labelledby="shop-title">
      <div className="wrap shop-campaign-inner">
        <div className="shop-campaign-copy">
          <span className="shop-eyebrow">SEASON 03 / COLLECTION CONCEPT</span>
          <h1 id="shop-title">Wear the<br/> <em>colours.</em></h1>
          <p>From the stands to the streets of Kozhikode. A collection inspired by the club and its supporters.</p>
          <a className="shop-action" href="#collection" onClick={()=>{choose("Kits");setQuery("");}}>Explore the kit <ArrowRight size={20} aria-hidden="true"/></a>
        </div>
        <div className="shop-campaign-art"><span aria-hidden="true">CFC.</span><ProductArt type="jersey"/><small>HOME JERSEY / ILLUSTRATIVE CONCEPT</small></div>
      </div>
    </section>
    <section className="wrap shop-shopby" aria-labelledby="shopby-title">
      <div className="shop-sectionhead"><div><span className="shop-eyebrow">FIND YOUR COLOURS</span><h2 id="shopby-title">Shop by collection.</h2></div></div>
      <div className="shop-tiles">{[["Kits","jersey","Matchday"],["Lifestyle","cap","Everyday"],["Accessories","scarf","The Beacons"]].map(([label,art,sub])=>
        <a className="shop-tile" href="#collection" key={label} onClick={()=>{choose(label);setQuery("");}}>
          <div className="shop-tile-art"><ProductArt type={art}/></div><div><span>{sub}</span><h3>{label}</h3><ArrowUpRight size={22} aria-hidden="true"/></div>
        </a>)}</div>
    </section>
    <StoreCatalogue savedOnly={savedOnly} category={category} sort={sort} setSort={setSort} visible={visible} query={query} choose={choose} setQuery={setQuery} favorites={favorites} favorite={favorite} open={open}/>
    <StoreInformation/>
    <dialog ref={dialog} className="shop-dialog" onClose={close} aria-labelledby="shop-dialog-title">
      {panel && <><header className="shop-dialog-header"><h2 id="shop-dialog-title">{panel==="bag"?"Your preview bag":selected?.name}</h2><button type="button" autoFocus aria-label="Close" onClick={()=>dialog.current.close()}><X size={24}/></button></header>
        {selected&&<StoreProductDetails selected={selected} size={size} setSize={setSize} add={add}/>}
        {panel==="bag"&&<StoreShoppingBag bag={bag} products={products} quantity={quantity} onRemove={remove} onContinue={()=>dialog.current.close()}/>}
      </>}
    </dialog>
  </div>;
}
