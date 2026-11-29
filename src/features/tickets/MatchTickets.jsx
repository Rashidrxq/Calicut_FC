import React, { useState } from "react";
import { ArrowUpRight, Minus, Plus, MapPin, Ticket, CalendarDays, Info, Check } from "lucide-react";
import { classes, zones, zonePath, zoneLabel, clampQuantity } from "./ticket-model";
import "./match-tickets.css";

const classFor = id => classes.find(item => item.id === id);
export function StadiumPlan({ selected, select }) {
  const [zoom, setZoom] = useState(1);
  return <div className="ticket-map-card">
    <div className="ticket-card-head"><span><MapPin size={17} aria-hidden="true"/> EMS Corporation Stadium</span><div className="ticket-zoom">
      <button type="button" aria-label="Zoom out stadium map" disabled={zoom <= 1} onClick={()=>setZoom(z=>Math.max(1,z-.25))}><Minus size={16}/></button>
      <button type="button" aria-label="Zoom in stadium map" disabled={zoom >= 1.75} onClick={()=>setZoom(z=>Math.min(1.75,z+.25))}><Plus size={16}/></button>
    </div></div>
    <div className="ticket-map-scroll">
      <svg viewBox="0 0 600 380" className="ticket-stadium" style={{width: (zoom * 100) + "%"}} aria-label="Illustrative EMS Stadium seating diagram; use section buttons below to select a zone" role="img">
        <defs><pattern id="ticket-pitch-stripes" width="40" height="144" patternUnits="userSpaceOnUse"><rect width="40" height="144" fill="#39764a"/><rect width="20" height="144" fill="#438552"/></pattern></defs>
        <rect x="22" y="25" width="556" height="330" rx="145" fill="#e1e9e6" stroke="#c1d3cb" strokeWidth="1.5"/>
        <rect x="106" y="94" width="388" height="192" rx="88" fill="#c6d9d0" stroke="#fff" strokeWidth="2"/>
        {zones.map(z => {
          const active=z.id===selected;
          const c=classFor(z.tier).color;
          const [x,y]=zoneLabel(z.index);
          return <g key={z.id} className={"ticket-map-zone"+(active?" selected":"")} onClick={()=>select(z.id)} aria-hidden="true">
            <title>{`${z.id} · ${z.label} · ${classFor(z.tier).name}`}</title>
            {[0,1,2,3,4,5].map(i=><path key={i} d={zonePath(z.index,174+i*14,91+i*11.5,186+i*14,101+i*11.5)} fill={active?"#063538":c} fillOpacity={i===2?.78:1} stroke="#f8faf6" strokeWidth="1.3"/>)}
            <path className="ticket-zone-outline" d={zonePath(z.index,174,91,256,158)} fill="transparent" stroke={active?"#063538":"transparent"} strokeWidth="2.5"/>
            <text x={x} y={y} fill={active?"#fff":"#092d3b"} fontSize="10" fontWeight="700" textAnchor="middle" dominantBaseline="central" stroke={active?"#063538":"#f8faf6"} strokeWidth="2.5" paintOrder="stroke">{z.id}</text>
          </g>;
        })}
        <rect x="155" y="112" width="290" height="156" rx="3" fill="url(#ticket-pitch-stripes)" stroke="#fff" strokeWidth="2"/>
        <g stroke="#e3f4d9" fill="none" strokeWidth="1.4"><rect x="164" y="121" width="272" height="138"/><path d="M300 121V259"/><circle cx="300" cy="190" r="23"/><circle cx="300" cy="190" r="1.5" fill="#e3f4d9"/><rect x="164" y="151" width="44" height="78"/><rect x="392" y="151" width="44" height="78"/><rect x="164" y="173" width="17" height="34"/><rect x="419" y="173" width="17" height="34"/><path d="M164 181h-6v18h6M436 181h6v18h-6"/></g>
        <g fill="#31565a" fontSize="11" fontWeight="700" textAnchor="middle"><text x="300" y="15">GALLERY D</text><text x="300" y="373">GALLERY B</text><text transform="translate(10 190) rotate(-90)">END C</text><text transform="translate(590 190) rotate(90)">END A</text></g>
      </svg>
    </div>
    <div className="ticket-legend">{classes.map(c=><span key={c.id}><i style={{background:c.color}}/>{c.name}</span>)}<span><i style={{background:"#063538"}}/> Selected</span></div>
    <p className="ticket-map-note">Schematic only. Section codes, orientation and seating tiers are illustrative, not an official venue plan.</p>
  </div>;
}

export function MatchTickets() {
  const [selected,setSelected]=useState("B02");
  const [quantity,setQuantity]=useState(1);
  const zone=zones.find(z=>z.id===selected);
  const category=classFor(zone.tier);
  function chooseClass(id) { if(zone.tier!==id) setSelected(zones.find(z=>z.tier===id).id); }
  return <section className="match-tickets" id="tickets" aria-labelledby="ticket-title">
    <div className="wrap ticket-shell">
      <header className="ticket-heading"><div><span className="ticket-kicker">MATCHDAY / EMS STADIUM</span><h2 id="ticket-title">Your seat.<br/><em>Your city.</em></h2><p>Find your place in the stands.</p></div>
      <div className="ticket-match-preview"><span className="ticket-match-icon"><Ticket size={22} aria-hidden="true"/></span><div><small>Next home match</small><strong>Calicut FC <span>vs</span> TBC</strong><p><CalendarDays size={14} aria-hidden="true"/> Schedule awaiting confirmation</p></div><a href="/fixtures" aria-label="View match fixtures"><ArrowUpRight size={22}/></a></div></header>
      <div className="ticket-preview-notice"><Info size={16} aria-hidden="true"/><span>Ticketing concept · No live sales, prices, seat availability or confirmed home fixture.</span></div>
      <div className="ticket-workspace">
        <StadiumPlan selected={selected} select={setSelected}/>
        <div className="ticket-options">
          <div className="ticket-option-card"><h3>Ticket class</h3><div className="ticket-classes">{classes.map(c=><button type="button" key={c.id} aria-pressed={category.id===c.id} onClick={()=>chooseClass(c.id)}><i style={{background:c.color}}/><span><b>{c.name}</b><small>{c.description}</small></span>{category.id===c.id&&<Check size={15} aria-hidden="true"/>}</button>)}</div></div>
          <div className="ticket-option-card"><h3>Section</h3><div className="ticket-section-buttons" role="group" aria-label="Illustrative seating sections">{zones.filter(z=>z.tier===category.id).map(z=><button type="button" key={z.id} aria-pressed={selected===z.id} onClick={()=>setSelected(z.id)}>{z.id}</button>)}</div><p className="ticket-selection">{zone.label} · {zone.id}</p></div>
          <div className="ticket-option-card ticket-quantity-card"><h3>Tickets</h3><div className="ticket-quantity"><button type="button" aria-label="Remove one ticket" disabled={quantity===1} onClick={()=>setQuantity(q=>clampQuantity(q-1))}><Minus size={17}/></button><output aria-live="polite">{quantity}</output><button type="button" aria-label="Add one ticket" disabled={quantity===6} onClick={()=>setQuantity(q=>clampQuantity(q+1))}><Plus size={17}/></button></div></div>
        </div>
        <aside className="ticket-summary" aria-labelledby="ticket-summary-title"><span className="ticket-summary-kicker">MATCHDAY / PREVIEW</span><h3 id="ticket-summary-title">Your selection</h3><div className="ticket-summary-match"><img src="/crest.webp" alt="" width="39" height="45" loading="lazy"/><div><strong>Calicut FC vs TBC</strong><small>EMS Stadium · Kozhikode</small></div></div>
          <dl aria-live="polite"><div><dt>Ticket class</dt><dd>{category.name}</dd></div><div><dt>Section</dt><dd>{zone.id}</dd></div><div><dt>Quantity</dt><dd>{quantity}</dd></div><div><dt>Price</dt><dd>Not announced</dd></div></dl>
          <div className="ticket-total"><span>Total</span><strong>—</strong></div>
          <a className="ticket-checkout ticket-open-link" href={"/tickets?section="+encodeURIComponent(selected)+"&quantity="+quantity}>Explore ticket booking <Ticket size={17} aria-hidden="true"/></a>
          <p>No seats are reserved. Ticket purchases will be enabled only after official booking integration.</p><a href="/fixtures">View fixtures <ArrowUpRight size={15} aria-hidden="true"/></a>
        </aside>
      </div>
      <footer className="ticket-footer"><span>01 / THE MATCHDAY EXPERIENCE</span><span>Independent supporter project · Concept map</span></footer>
    </div>
  </section>;
}
