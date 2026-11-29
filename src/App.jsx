import React, { useEffect, useRef } from "react";
import { RouteErrorBoundary } from "./resilience/RouteErrorBoundary.js";


import { Header, Footer } from "./components/Layout";
import { Home, NewsPage } from "./features/home/Editorial";
import { Squad, Fans } from "./features/supporters/Community";
import { MatchdayLineup } from "./features/squad/MatchdayLineup";
import { MatchCentre } from "./features/fixtures/Matches";
import { PlayerProfile } from "./features/squad/Players";
import sections from "../data/club-sections.json";
import squad from "../data/squad.json";
import {resolveRoute} from "./routes/registry.js";
import { ClubHub } from "./features/club/ClubHub";
import { StorePage } from "./features/store/StorePage";
import { TicketPage } from "./features/tickets/TicketPage";
import { MyTickets } from "./features/tickets/MyTickets";
import { SupporterAccount } from "./features/account/SupporterAccount";
import { FanRegistration } from "./features/supporters/FanRegistration";
export function App({ page = "home" }) {
  const main = useRef(null);
  const {kind,activePage,section,player}=resolveRoute(page,sections,squad);
  useEffect(() => {
    if (typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver !== "function") return;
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
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to content
      </a>
      <Header page={activePage} />
      <main id="main" tabIndex="-1" ref={main}>
        <RouteErrorBoundary key={page}>
        {kind === "home" ? (
          <Home />
        ) : kind === "account" ? (
          <SupporterAccount />
        ) : kind === "account/tickets" ? (
          <MyTickets />
        ) : kind === "tickets" ? (
          <TicketPage />
        ) : kind === "store" ? (
          <StorePage />
        ) : kind === "fans/register" ? (
          <div className="wrap block"><FanRegistration standalone /></div>
        ) : kind === "club-section" ? (
          <ClubHub section={section} />
        ) : kind === "player" ? (
          <PlayerProfile player={player} />
        ) : kind === "squad/matchday" ? (
          <MatchdayLineup />
        ) : kind === "squad" ? (
          <Squad />
        ) : kind === "fans" ? (
          <Fans />
        ) : kind === "news" ? (
          <NewsPage />
        ) : kind === "fixtures" ? (
          <MatchCentre />
        ) : (
          <div className="wrap block">
            <h1>Page unavailable</h1>
            <a href="/">Return home ↗</a>
          </div>
        )}
        </RouteErrorBoundary>
      </main>
      <Footer />
    </>
  );
}

