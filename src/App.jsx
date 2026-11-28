import React, { useEffect, useRef } from "react";


import { Header, Footer, pages } from "./components/Layout";
import { Home, NewsPage } from "./components/Editorial";
import { Squad, Fans } from "./components/Community";
import { MatchdayLineup } from "./components/MatchdayLineup";
import { MatchCentre } from "./components/Matches";
import { PlayerProfile, playerForRoute } from "./components/Players";
import sections from "../data/club-sections.json";
import { ClubHub } from "./components/ClubHub";
import { StorePage } from "./components/StorePage";
import { TicketPage } from "./components/TicketPage";
import { MyTickets } from "./components/MyTickets";
import { SupporterAccount } from "./components/SupporterAccount";
import { FanRegistration } from "./components/FanRegistration";
const routes = {
  squad: Squad,
};
const titles = {
  club: "The club",
  squad: "First team",
  news: "Club dispatch",
  fans: "Fan zone",
};
export function App({ page = "home" }) {
  const main = useRef(null);
  const section = sections.find((item) => item.path === page);
  const player = playerForRoute(page);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver !== "function") return;
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.animate?.(
            [
              { transform: "translateY(12px)", opacity: 0.85 },
              { transform: "none", opacity: 1 },
            ],
            { duration: 360 },
          );
          observer.unobserve(e.target);
        }
    });
    document
      .querySelectorAll(".story,.archivegrid,.timeline")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [page, player, section]);
  const Page = Object.hasOwn(routes, page) ? routes[page] : null;
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          main.current.focus();
        }}
      >
        Skip to content
      </a>
      <Header page={player || page === "squad/matchday" ? "squad" : page === "fans/register" ? "fans" : page} />
      <main id="main" tabIndex="-1" ref={main}>
        {page === "home" ? (
          <Home />
        ) : page === "account" ? (
          <SupporterAccount />
        ) : page === "account/tickets" ? (
          <MyTickets />
        ) : page === "tickets" ? (
          <TicketPage />
        ) : page === "store" ? (
          <StorePage />
        ) : page === "fans/register" ? (
          <div className="wrap block"><FanRegistration standalone /></div>
        ) : section ? (
          <ClubHub section={section} />
        ) : player ? (
          <PlayerProfile player={player} />
        ) : page === "squad/matchday" ? (
          <MatchdayLineup />
        ) : page === "squad" ? (
          <Squad />
        ) : page === "fans" ? (
          <Fans />
        ) : page === "news" ? (
          <NewsPage />
        ) : page === "fixtures" ? (
          <MatchCentre />
        ) : Page ? (
          <>
            <div className="pagehead">
              <div className="wrap">
                <span className="eyebrow">
                  CALICUT FC / {pages[page].toUpperCase()}
                </span>
                <h1>
                  {titles[page]}
                  <em>.</em>
                </h1>
              </div>
            </div>
            <section className="wrap block">
              <Page />
            </section>
          </>
        ) : (
          <div className="wrap block">
            <h1>Page unavailable</h1>
            <a href="/">Return home ↗</a>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

