import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Search, ShoppingBag, Heart, X, Minus, Plus, ChevronRight } from "lucide-react";
import { ProductArt } from "./ClubStore";
import products from "../../data/store-products.json";
import kitDetail from "../assets/home-kit.webp";
import "./store-page.css";
import posthog, { isPosthogConfigured } from "../posthog";

const categories = ["All", "Kits", "Lifestyle", "Accessories"];
const storageKey = "cfc-store-preview-v1";
const validLine = (line) => products.some(p => p.id === line?.id && p.sizes.includes(line.size)) && Number.isInteger(line.qty) && line.qty > 0 && line.qty <= 20;

export function StorePage() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [favorites, setFavorites] = useState([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [bag, setBag] = useState([]);
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState(null);
  const [size, setSize] = useState("");
  const dialog = useRef(null);
  const lastTrigger = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      if (Array.isArray(saved.bag)) setBag(saved.bag.filter(validLine));
      if (Array.isArray(saved.favorites)) setFavorites(saved.favorites.filter(id => products.some(p => p.id === id)));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, JSON.stringify({ bag, favorites })); } catch {}
  }, [bag, favorites, ready]);
  useEffect(() => {
    if (panel && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [panel]);

  const count = bag.reduce((sum, line) => sum + line.qty, 0);
  const visible = products.filter(p => (category === "All" || p.category === category)
    && (!savedOnly || favorites.includes(p.id))
    && (p.name + " " + p.category + " " + p.description).toLowerCase().includes(query.trim().toLowerCase()));
  if (sort === "az") visible.sort((a,b) => a.name.localeCompare(b.name));
  const selected = products.find(p => p.id === panel);
  function choose(value) { setCategory(value); setSavedOnly(false); }
  function open(value, event) {
    lastTrigger.current = event.currentTarget;
    const product = products.find(p => p.id === value);
    setSize(product?.sizes.length === 1 ? product.sizes[0] : "");
    setPanel(value);
  }
  function close() { setPanel(null); lastTrigger.current?.focus(); }
  function favorite(id) { setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev,id]); }
  function add() {
    if (!selected?.sizes.includes(size)) return;
    if(isPosthogConfigured)posthog.capture("store_preview_item_added",{product_id:selected.id,product_category:selected.category,selected_size:size});
    setBag(prev => {
      const existing = prev.find(l => l.id === selected.id && l.size === size);
      return existing ? prev.map(l => l === existing ? {...l,qty:Math.min(20,l.qty+1)} : l)
        : [...prev,{id:selected.id,size,qty:1}];
    });
    setPanel("bag");
  }
  function quantity(id, variant, delta) {
    setBag(prev => prev.map(l => l.id === id && l.size === variant ? {...l,qty:Math.min(20,l.qty+delta)} : l).filter(l => l.qty > 0));
  }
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
    <div className="shop-nav">
      <div className="wrap shop-nav-inner">
        <div className="shop-categories" aria-label="Shop categories">
          {categories.map(c=><button key={c} type="button" aria-pressed={!savedOnly&&category===c} onClick={()=>choose(c)}>{c==="All"?"All collections":c}</button>)}
        </div>
        <label className="shop-search"><Search size={18} aria-hidden="true"/><input type="search" value={query} placeholder="Search collection" aria-label="Search products" onChange={e=>setQuery(e.target.value)}/></label>
      </div>
    </div>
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
    <section className="wrap shop-catalog" id="collection" aria-labelledby="catalog-title">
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
    </section>
    <section className="shop-story"><div className="wrap shop-story-inner"><img src={kitDetail} alt="Close-up of the Calicut FC crest on the navy and teal shirt" loading="lazy" width="620" height="594"/><div><span className="shop-eyebrow">BEYOND THE SHIRT</span><h2>For the club.<br/>For the city.</h2><p>Discover the lighthouse, the colours and the identity that unite the Beacons.</p><a href="/club/identity">Explore club identity <ArrowUpRight size={19}/></a></div></div></section>
    <section className="wrap shop-help"><h2>Store information.</h2><div><details><summary>When will products be available?</summary><p>This is an independent supporter-site collection preview. Product availability and launch dates are not confirmed.</p></details><details><summary>Can I place an order?</summary><p>No. The preview bag is a local demonstration. Checkout, payments and shipping are not active.</p></details><details><summary>How do I know my size?</summary><p>Sizes shown are illustrative options only. A verified size chart will be provided with real product data.</p></details></div></section>
    <dialog ref={dialog} className="shop-dialog" onClose={close} aria-labelledby="shop-dialog-title">
      {panel && <><header className="shop-dialog-header"><h2 id="shop-dialog-title">{panel==="bag"?"Your preview bag":selected?.name}</h2><button type="button" autoFocus aria-label="Close" onClick={()=>dialog.current.close()}><X size={24}/></button></header>
        {selected&&<div className="shop-detail"><div className="shop-detail-art"><ProductArt type={selected.art}/></div><div><span className="shop-eyebrow">ILLUSTRATIVE CONCEPT</span><h3>{selected.name}</h3><p>{selected.description}</p><p>Pricing and availability are not confirmed.</p><fieldset><legend>Preview size</legend><div className="shop-sizes">{selected.sizes.map(s=><button key={s} type="button" aria-pressed={size===s} onClick={()=>setSize(s)}>{s}</button>)}</div></fieldset><button type="button" className="shop-action" disabled={!size} onClick={add}>Add to preview bag <ShoppingBag size={19}/></button><p className="shop-small">No purchase or order is created.</p></div></div>}
        {panel==="bag"&&<div className="shop-bag">{bag.length===0?<p>Your preview bag is empty.</p>:bag.map(l=>{const p=products.find(x=>x.id===l.id);return <div className="shop-bag-line" key={l.id+"-"+l.size}><ProductArt type={p.art}/><div><strong>{p.name}</strong><p>Size: {l.size}</p><div className="shop-qty"><button type="button" aria-label={"Decrease "+p.name} onClick={()=>quantity(l.id,l.size,-1)}><Minus size={15}/></button><span>{l.qty}</span><button type="button" aria-label={"Increase "+p.name} disabled={l.qty>=20} onClick={()=>quantity(l.id,l.size,1)}><Plus size={15}/></button></div></div><button type="button" aria-label={"Remove "+p.name} onClick={()=>setBag(prev=>prev.filter(x=>x.id!==l.id||x.size!==l.size))}><X size={18}/></button></div>})}<p className="shop-small">Preview only. Checkout and payments are not available.</p><button type="button" className="shop-action" onClick={()=>dialog.current.close()}>Continue browsing <ArrowRight size={18}/></button></div>}
      </>}
    </dialog>
  </div>;
}
