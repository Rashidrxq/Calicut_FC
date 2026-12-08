import { JerseyCampaign } from "./JerseyCampaign";
import { MatchdayAnnouncement } from "./MatchdayAnnouncement";
import { MatchdayGuide } from "./MatchdayGuide";
import React, { useEffect, useRef, useState } from "react";
import { news } from "../lib/public-editorial.js";
import { resolvePublicMediaSrc, useLiveNews } from "../lib/public-api.js";
import shield from "../assets/shield.webp";
import match from "../assets/match.webp";
import champions from "../assets/champions.webp";
import { HomeHero } from "./HomeHero";
import { NewsHero } from "./NewsHero";
import { articleHref, dateLabel } from "../lib/editorial-format.js";
import { SupporterVoice } from "./SupporterAccount";
import { MonthlyVote } from "./MonthlyVote";
import { InstantVideos } from "./InstantVideos";
import { ClubStore } from "./ClubStore";
import { FanRegistration } from "./FanRegistration";
import { MatchTickets } from "./MatchTickets";
import { MatchCentre, NextFixture, results } from "./Matches";
const images = { shield, match, champions };
export function NewsGrid() {
  const liveNews = useLiveNews(news);
  return (
    <div className="newsgrid">
      {!liveNews.length && <p role="status">Club stories awaiting updates.</p>}
      {liveNews.map((n) => (
        <a className="story" key={n.title} href={articleHref(n)}>
          <img src={n.imageUrl ? resolvePublicMediaSrc(n.imageUrl) : images[n.image]} alt="" loading="lazy" />
          <div className="metadata">
            {n.category} <span> / </span> {dateLabel(n.date)}
          </div>
          <h3>{n.title}</h3>
          <p>{n.summary}</p>
          <strong>{n.source} ↗</strong>
        </a>
      ))}
    </div>
  );
}
export function NewsArticle({ article }) {
  return <article className="wrap block">
    <a href="/news">← All news</a>
    <header className="sectionhead">
      <div><span className="kicker">{article.category} / <time dateTime={article.date}>{dateLabel(article.date)}</time></span><h1>{article.title}</h1></div>
    </header>
    {article.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    <p><a href={article.sourceUrl}>Source: Khel Now ↗</a></p>
    <p><a href="/fixtures">Fixtures & results →</a></p>
  </article>;
}
export function NewsPage() {
  return <>
    <NewsHero articles={news} images={images} />
    <section className="wrap block" id="all-news" aria-labelledby="all-news-title">
      <div className="sectionhead"><div><span className="kicker">CALICUT FC / THE NEWSROOM</span><h2 id="all-news-title">All stories<span>.</span></h2></div><span className="kicker">{news.length} STORIES</span></div>
      <NewsGrid />
    </section>
  </>;
}
function Counter({ value, label }) {
  const ref = useRef(null),
    [n, set] = useState(value);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver !== "function") return;
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function step(t) {
        const progress = Math.min(1, (t - start) / 650);
        set(Math.round(value * progress));
        if (progress < 1) frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return (
    <div ref={ref}>
      <b aria-hidden="true">{n}</b>
      <span className="sr-only">{value} </span>
      <span>{label}</span>
    </div>
  );
}
export function Home() {
  return (
    <>
      <HomeHero />
      <MatchdayAnnouncement />
      <MatchCentre compact />
      <MatchdayGuide />
      <MatchTickets />
      <section className="wrap block">
        <div className="sectionhead">
          <div>
            <span className="kicker">FROM KOZHIKODE</span>
            <h2>
              Club dispatch<span>.</span>
            </h2>
          </div>
          <a href="/news">ALL NEWS ↗</a>
        </div>
        <NewsGrid />
      </section>
      <section className="wrap block potm-home" id="player-of-the-month">
        <MonthlyVote homepage />
      </section>
      <SupporterVoice />
      <section className="archive">
        <div className="wrap archivegrid">
          <img
            src={champions}
            loading="lazy"
            alt="Calicut’s inaugural Super League Kerala championship celebration"
          />
          <div>
            <span className="kicker">THE HONOURS ARCHIVE / 2024</span>
            <h2>
              First season.
              <br />
              First champions.
            </h2>
            <p>A 2–1 win over Forca Kochi. A first title, lifted at home.</p>
            <a className="button" href="/club">
              CLUB HISTORY ↗
            </a>
          </div>
        </div>
      </section>
      <div className="wrap block">
        <div className="sectionhead">
          <h2>Season in numbers</h2>
          <span className="kicker">SLK / LEAGUE PHASE 2026</span>
        </div>
        <div className="stats">
          <Counter value={1} label="League shield" />
          <Counter value={results.length} label="Matches played" />
          <Counter
            value={results.reduce(
              (a, m) => a + m.score[m.home === "Calicut FC" ? 0 : 1],
              0,
            )}
            label="Goals scored"
          />
        </div>
        <InstantVideos />
        <ClubStore />
        <FanRegistration />
        <NextFixture />
      </div>
      <JerseyCampaign />
    </>
  );
}
