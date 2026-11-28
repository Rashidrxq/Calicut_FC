import React, { useId, useState } from "react";
import { ArrowRight, ArrowLeft, ArrowUpRight } from "lucide-react";
import kitDetail from "../assets/home-kit.webp";
import "./club-store.css";

const collection = [
  { id:"jersey", name:"Home jersey", line:"Wear the colours.", description:"Inspired by Calicut’s signature navy and teal matchday colours.", tag:"01 / MATCHDAY" },
  { id:"scarf", name:"Supporter scarf", line:"Raise the colours.", description:"A concept for the Beacons, from the home end to the away days.", tag:"02 / SUPPORTERS" },
  { id:"cap", name:"Club cap", line:"Carry the colours.", description:"A club-inspired everyday accessory concept, rooted in Kozhikode.", tag:"03 / LIFESTYLE" },
  { id:"detail", name:"The club crest", line:"Made of identity.", description:"A closer look at the crest and the texture of the club’s home shirt.", tag:"04 / KIT DETAIL" },
];

function ProductArt({ type, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const g = (name) => uid + "-" + name;
  const paint = (name) => "url(#" + g(name) + ")";
  if (type === "detail") return <img className={"club-store-detail " + className} src={kitDetail} loading="lazy" decoding="async" alt="" width="620" height="594" />;
  return (
    <svg className={className} viewBox="0 0 560 550" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={g("navy")} x1="0" y1="0" x2="1" y2=".7"><stop stopColor="#062536"/><stop offset=".47" stopColor="#17475b"/><stop offset="1" stopColor="#031827"/></linearGradient>
        <linearGradient id={g("teal")} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#58c8c1"/><stop offset=".45" stopColor="#07949a"/><stop offset="1" stopColor="#055962"/></linearGradient>
        <linearGradient id={g("light")} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffffff" stopOpacity=".15"/><stop offset=".45" stopColor="#ffffff" stopOpacity="0"/><stop offset="1" stopColor="#000000" stopOpacity=".22"/></linearGradient>
        <pattern id={g("mesh")} width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#e2fff9" opacity=".23"/></pattern>
        <clipPath id={g("shirt")}><path d="M206 53 Q280 91 354 53 L419 82 L502 169 L432 250 L389 218 L407 488 Q280 512 153 488 L171 218 L128 250 L58 169 L141 82Z"/></clipPath>
      </defs>
      {type === "jersey" && <>
        <path d="M206 53 Q280 91 354 53 L419 82 L502 169 L432 250 L389 218 L407 488 Q280 512 153 488 L171 218 L128 250 L58 169 L141 82Z" fill={paint("navy")} stroke="#062c42" strokeWidth="2"/>
        <g clipPath={paint("shirt")}>
          <path d="M181 65H236L226 515H165Z M275 65H334L351 515H290Z M375 65H425L456 515H396Z" fill={paint("teal")}/>
          <path d="M58 169L141 82L178 122L128 250Z M502 169L419 82L382 122L432 250Z" fill={paint("navy")}/>
          <path d="M59 169L128 250L139 237L72 157Z M502 169L432 250L421 237L489 157Z" fill="#49dfcf"/>
          <path d="M148 83L176 139L171 218 M412 83L384 139L389 218" stroke="#b6e7df" strokeOpacity=".25" fill="none" strokeWidth="2"/>
          <rect width="560" height="550" fill={paint("mesh")}/>
          <rect width="560" height="550" fill={paint("light")}/>
          <path d="M171 230Q192 315 169 470M390 230Q370 315 392 470" stroke="#041725" strokeOpacity=".35" fill="none" strokeWidth="3"/>
          <path d="M150 480Q280 505 410 480" stroke="#a9e7df" strokeOpacity=".4" fill="none" strokeWidth="2"/>
        </g>
        <path d="M206 53 Q280 88 354 53 L338 80 Q280 139 222 80Z" fill="#031827" stroke="#49dfcf" strokeWidth="4"/>
        <path d="M225 63Q280 84 335 63" stroke="#8ab9bc" strokeWidth="3" fill="none"/>
        <image href="/crest.svg" x="318" y="141" width="56" height="66"/>
        <text x="280" y="285" textAnchor="middle" fontSize="24" fontWeight="700" fill="#f2faf7" letterSpacing="5" fontFamily="Barlow Condensed, sans-serif">CALICUT</text>
      </>}
      {type === "scarf" && <g transform="rotate(-12 280 275)">
        <rect x="158" y="58" width="244" height="426" rx="4" fill={paint("navy")}/>
        <rect x="170" y="68" width="220" height="406" fill={paint("teal")}/>
        <path d="M170 75H390V145H170Z M170 397H390V470H170Z" fill="#062c42"/>
        <path d="M170 149H390M170 393H390" stroke="#e6fcf6" strokeWidth="5"/>
        <image href="/crest.svg" x="245" y="82" width="70" height="62"/>
        <text x="280" y="237" textAnchor="middle" fill="#f4faf6" fontFamily="Barlow Condensed,sans-serif" fontSize="42" fontWeight="800">CALICUT</text>
        <text x="280" y="276" textAnchor="middle" fill="#062c42" fontFamily="Barlow Condensed,sans-serif" fontSize="36" fontWeight="800" letterSpacing="6">FC</text>
        <text x="280" y="350" textAnchor="middle" fill="#f4faf6" fontFamily="Barlow,sans-serif" fontSize="17" fontWeight="700" letterSpacing="3">THE BEACONS</text>
        <rect x="158" y="58" width="244" height="426" fill={paint("mesh")}/>
        {Array.from({length:18},(_,i)=><path key={i} d={"M"+(165+i*13)+" 482v28"} stroke={i%2?"#087d84":"#062c42"} strokeWidth="8"/>)}
      </g>}
      {type === "cap" && <>
        <path d="M91 319Q80 142 206 102Q337 48 435 160Q485 218 474 319L440 353Q270 387 91 319Z" fill={paint("navy")} stroke="#062c42" strokeWidth="3"/>
        <path d="M98 318Q88 177 212 113Q264 83 283 91Q204 174 224 341Z" fill={paint("teal")}/>
        <path d="M283 91Q340 137 357 330M283 91Q220 163 224 341" fill="none" stroke="#83b3b8" strokeOpacity=".55" strokeWidth="3"/>
        <path d="M91 319Q234 362 474 319L498 354Q499 376 470 390Q308 459 112 392Q68 375 91 319Z" fill={paint("navy")} stroke="#062c42" strokeWidth="3"/>
        <path d="M91 353Q253 418 475 363" stroke="#49dfcf" strokeWidth="4" fill="none"/>
        <path d="M91 319Q234 362 474 319" stroke="#031827" strokeWidth="4" fill="none"/>
        <ellipse cx="283" cy="94" rx="13" ry="7" fill="#49dfcf"/>
        <image href="/crest.svg" x="247" y="162" width="82" height="95"/>
        <path d="M91 319Q80 142 206 102Q337 48 435 160Q485 218 474 319L440 353Q270 387 91 319Z" fill={paint("mesh")}/>
      </>}
    </svg>
  );
}

export function ClubStore() {
  const [selected, setSelected] = useState(0);
  const item = collection[selected];
  const move = (step) => setSelected((value) => (value + step + collection.length) % collection.length);
  return (
    <section className="club-store" aria-labelledby="club-store-title">
      <div className="club-store-top">
        <span>CALICUT FOOTBALL CLUB <span aria-hidden="true">/</span> MERCHANDISE</span>
        <span>COLLECTION PREVIEW <span aria-hidden="true">/</span> 2026</span>
      </div>
      <h2 id="club-store-title">club store<span>.</span></h2>
      <div className="club-store-stage">
        <div className="club-store-copy" aria-live="polite">
          <span className="club-store-index">{item.tag}</span>
          <h3>{item.line}</h3>
          <p>{item.description}</p>
          <button type="button" className="club-store-next" onClick={() => move(1)}>
            Explore collection <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="club-store-hero" key={item.id}>
          <ProductArt type={item.id} className="club-store-main-art" />
          <div className="club-store-caption">
            <strong>{item.name}</strong>
            <span>{item.id === "detail" ? "Existing kit photograph" : "Illustrative product concept"}</span>
          </div>
        </div>
        <div className="club-store-selector">
          <div className="club-store-thumbs" aria-label="Collection previews">
            {collection.map((product, index) => <button type="button" key={product.id}
              aria-label={"Preview " + product.name} aria-pressed={selected === index}
              className="club-store-thumb" onClick={() => setSelected(index)}>
              <ProductArt type={product.id} />
              <span>{String(index + 1).padStart(2, "0")}</span>
            </button>)}
          </div>
          <div className="club-store-arrows">
            <button type="button" aria-label="Previous product" onClick={() => move(-1)}><ArrowLeft size={16} aria-hidden="true" /></button>
            <button type="button" aria-label="Next product" onClick={() => move(1)}><ArrowRight size={16} aria-hidden="true" /></button>
          </div>
        </div>
      </div>
      <div className="club-store-bottom">
        <span>FOR THE CLUB. FOR THE CITY.</span>
        <span>Merchandise store coming soon</span>
        <a href="/club/partners">Kit partners <ArrowUpRight size={14} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
