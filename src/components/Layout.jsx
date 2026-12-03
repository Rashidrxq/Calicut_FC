import { SponsorLogo } from "./SponsorLogo";
import { ChevronDown, Shield, UserRound } from "lucide-react";
import { KitThemeSwitch } from "./KitThemeSwitch";
import { SponsorLaser } from "./SponsorLaser";
import React, { useEffect, useRef, useState } from "react";

import sections from "../../data/club-sections.json";
import { publicApiBase, useLiveClubSections, useLiveSponsors } from "../lib/public-api.js";
export const pages = {
  home: "Home",
  club: "The club",
  squad: "Squad",
  fixtures: "Fixtures & results",
  news: "News",
  fans: "Fan zone",
  tickets: "Tickets",
  store: "Store",
};
export const socials = {
  Instagram: "https://www.instagram.com/calicut_fc_official/",
  Facebook: "https://www.facebook.com/calicutfootballclub",
  X: "https://x.com/calicutfc",
};
export const crest = import.meta.env.BASE_URL + "crest.webp";
export function Brand() {
  return (
    <a
      className="brand flex items-center gap-3"
      href="/"
      aria-label="Calicut Football Club home"
    >
      <img src={crest} alt="" width="40" height="47" />
      <b>
        CALICUT <small>FOOTBALL CLUB</small>
      </b>
    </a>
  );
}
export function Header({ page }) {
  const liveSections = useLiveClubSections(sections);
  const [clubOpen, setClubOpen] = useState(false);
  const clubControl = useRef(null);
  const clubGroup = useRef(null);
  useEffect(() => {
    if (!clubOpen) return;
    const outside = (e) => {
      if (!clubGroup.current?.contains(e.target)) setClubOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [clubOpen]);
  const [open, setOpen] = useState(false),
    button = useRef(null);
  useEffect(() => {
    setOpen(false);
    setClubOpen(false);
  }, [page]);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape" && clubOpen) {
          setClubOpen(false);
          clubControl.current.focus();
          return;
        }
        if (e.key === "Escape" && open) {
          setOpen(false);
          button.current.focus();
        }
      }}
    >
      <div className="utility">
        <div className="wrap kit-utility-row">
          <span>KOZHIKODE, KERALA</span>
          <div className="kit-utility-actions">
            <a href="https://www.superleaguekerala.com/">SUPER LEAGUE KERALA ↗</a>
            <a className="my-tickets-link" href="/account" aria-label="My Account" aria-current={page === "account" ? "page" : undefined}><UserRound size={15} aria-hidden="true" /> My Account</a>
            <a className="my-tickets-link" href={publicApiBase().startsWith("http") ? publicApiBase().replace(/\/api\/v1\/public$/, "/admin") : "/admin"} aria-label="Admin login"><Shield size={15} aria-hidden="true" /> Admin</a>
            <KitThemeSwitch />
          </div>
        </div>
      </div>
      <div className="wrap navrow">
        <Brand />
        <button
          ref={button}
          className="menu"
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close ×" : "Menu ☰"}
        </button>
        <nav
          id="navigation"
          aria-label="Main navigation"
          className={open ? "open" : ""}
        >
          {Object.entries(pages).map(([key, label]) =>
            key === "club" ? (
              <div className="club-disclosure" ref={clubGroup} key={key}>
                <button
                  type="button"
                  ref={clubControl}
                  aria-expanded={clubOpen}
                  aria-controls="club-subnavigation"
                  className={page.split("/")[0] === "club" ? "within-club" : ""}
                  style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                  onClick={() => setClubOpen(!clubOpen)}
                >
                  The club <ChevronDown size={14} aria-hidden="true" />
                </button>
                <ul id="club-subnavigation" hidden={!clubOpen}>
                  {liveSections.map((item) => (
                    <li key={item.path}>
                      <a
                        href={"/" + item.path}
                        aria-current={page === item.path ? "page" : undefined}
                        onClick={() => {
                          setClubOpen(false);
                          setOpen(false);
                        }}
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <a
                key={key}
                href={key === "home" ? "/" : "/" + key}
                onClick={() => setOpen(false)}
                aria-current={page === key ? "page" : undefined}
              >
                {label}
              </a>
            ),
          )}
        </nav>
      </div>
    </header>
  );
}
export function Socials() {
  return (
    <div className="socials">
      {Object.entries(socials).map(([name, url]) => (
        <a href={url} key={name}>
          <b aria-hidden="true">
            {{ Instagram: "◎", Facebook: "f", X: "𝕏" }[name]}
          </b>
          {name} ↗
        </a>
      ))}
    </div>
  );
}
export const kitPartners = [
  ["Aster", "Main kit sponsor"],
  ["Hyve Sports", "Kit manufacturer"],
  ["Peekay Steel Castings", "Kit sponsor"],
  ["IBS Software", "Kit sponsor"],
  ["IBS Futurepoint", "Kit sponsor"],
];

export function Footer() {
  const sponsorSurface = useRef(null);
  const liveSponsors = useLiveSponsors();
  const partners = liveSponsors.length
    ? liveSponsors.map((s) => ({ name: s.name, role: s.tier, logo: s.resolvedLogoUrl || s.logoUrl }))
    : kitPartners.map(([name, role]) => ({ name, role, logo: null }));
  return (
    <footer className="club-footer">
      <section className="partner-wall" aria-label="Season three kit partners">
        <SponsorLaser surfaceRef={sponsorSurface} />
        <div className="partner-heading">
          <span className="partner-meta-left">CALICUT FC</span>
          <h2>Sponsors</h2>
          <span className="partner-meta-right">SLK / SEASON 03</span>
        </div>
        <div className="wrap partner-wall-content">
          <ul ref={sponsorSurface}>
            {partners.map((p) => (
              <li key={p.name}>
                {p.logo ? <img src={p.logo} alt={p.name} loading="lazy" style={{ maxHeight: 42, width: "auto", objectFit: "contain" }} /> : <SponsorLogo name={p.name} />}
                <small>{p.role}</small>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div className="wrap">
        <div className="footer-directory">
          <div>
            <Brand />
            <p>
              EMS Corporation Stadium
              <br />
              Kozhikode, Kerala, India
            </p>
          </div>
          <div>
            <h3>Explore the club</h3>
            <div className="footer-links">
              {Object.entries(pages).map(([key, label]) => (
                <a key={key} href={key === "home" ? "/" : "/" + key}>
                  {label}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3>Club channels</h3>
            <Socials />
            <a href="mailto:calicutfootballclub2024@gmail.com">
              Contact the club ↗
            </a>
          </div>
          <div
            className="jersey-detail"
            role="img"
            aria-label="Navy and teal home jersey with the Calicut lighthouse crest"
          />
        </div>
        <div className="footer-base">
          <span>Independent supporter project by Rashid</span>
          <a href="https://www.superleaguekerala.com/">Super League Kerala ↗</a>
        </div>
        <small className="photo-credit">
          Match photography: Super League Kerala via Football Kerala.
        </small>
      </div>
    </footer>
  );
}
