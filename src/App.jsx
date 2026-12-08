import React, { useEffect, useRef } from "react";


import { Header, Footer } from "./components/Layout";
import { Home, NewsPage, NewsArticle } from "./components/Editorial";
import { ClubShortcuts } from "./components/ClubShortcuts";
import { Squad, Fans } from "./components/Community";
import { MatchdayLineup } from "./components/MatchdayLineup";
import { MatchCentre } from "./components/Matches";
import { PlayerProfile, playerForRoute } from "./components/Players";
import sections from "../data/club-sections.json";
import { news } from "./lib/public-editorial.js";
import squad from "../data/squad.json";
import { useLiveClubSections, useLivePlayers, useLiveSettings } from "./lib/public-api.js";
import { ClubHub } from "./components/ClubHub";
import { StorePage } from "./components/StorePage";
import { TicketPage } from "./components/TicketPage";
import { MyTickets } from "./components/MyTickets";
import { SupporterAccount } from "./components/SupporterAccount";
import { FanRegistration } from "./components/FanRegistration";
export function App({ page = "home" }) {
  const main = useRef(null);
  const liveSections = useLiveClubSections(sections);
  const liveSquad = useLivePlayers(squad);
  const settings = useLiveSettings();
  const section = liveSections.find((item) => item.path === page);
  const article = news.find(item => item.slug && item.body?.length && page === "news/" + item.slug);
  const player = liveSquad.find((p) => page === "squad/" + p.slug) || playerForRoute(page);
  useEffect(() => {
    const seoTitle = settings?.seo?.title;
    if (page === "home" && seoTitle && typeof document !== "undefined") {
      document.title = seoTitle;
    }
  }, [page, settings]);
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
      <Header page={article ? "news" : player || page === "squad/matchday" ? "squad" : page === "fans/register" ? "fans" : page} />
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
        ) : article ? (
          <NewsArticle article={article} />
        ) : page === "news" ? (
          <NewsPage />
        ) : page === "fixtures" ? (
          <MatchCentre />
        ) : (
          <div className="wrap block">
            <h1>Page unavailable</h1>
            <a href="/">Return home ↗</a>
          </div>
        )}
      </main>
      <Footer />
      {page === "home" && <ClubShortcuts />}
    </>
  );
}

