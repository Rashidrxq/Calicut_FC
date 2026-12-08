import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { news } from "../lib/public-editorial.js";
import { resolvePublicMediaSrc, usePublicNews } from "../lib/public-api.js";
import { articleHref, dateLabel } from "../lib/editorial-format.js";
import { sourceLink } from "../lib/news-reader.js";
import shield from "../assets/shield.webp";
import match from "../assets/match.webp";
import champions from "../assets/champions.webp";
import "./news-article.css";

const images = { shield, match, champions };
export function newsCover(article) {
  return sourceLink(resolvePublicMediaSrc(article.imageUrl)) || images[article.image] || undefined;
}

function ArticleBody({ paragraphs }) {
  return paragraphs.flatMap(p => p.split(/\n(?=#{2,4}\s)/)).map((block, i) => {
    const lines = block.trim().split("\n");
    const heading = /^#{2,4}\s+(.+)$/.exec(lines[0]);
    if (heading) return <React.Fragment key={i}><h2>{heading[1]}</h2>
      {lines.length > 1 && <p>{lines.slice(1).join("\n")}</p>}</React.Fragment>;
    if (lines.every(line => /^[-*]\s+/.test(line))) {
      return <ul key={i}>{lines.map((line, j) => <li key={j}>{line.replace(/^[-*]\s+/, "")}</li>)}</ul>;
    }
    return <p key={i}>{block}</p>;
  });
}

export function NewsArticle({ slug }) {
  const { items, status } = usePublicNews(news);
  const story = items.find(article => article.slug === slug);
  const related = items.filter(article => article.slug !== slug).slice(0, 2);
  useEffect(() => {
    if (story) document.title = story.title + " | Calicut FC";
    else if (status !== "loading") document.title = "Story unavailable | Calicut FC";
  }, [story, status]);

  if (!story) {
    return <section className="cfc-reading-empty wrap block">
      <a href="/news"><ArrowLeft size={16} aria-hidden="true" /> Back to news</a>
      <h1>{status === "loading" ? "Loading story" : "Story unavailable"}</h1>
      <p role="status">{status === "loading" ? "Checking the latest stories."
        : status === "offline" ? "We couldn’t reach the newsroom. Refresh to try again."
          : "This story may have moved or been taken down."}</p>
    </section>;
  }

  const cover = newsCover(story);
  const date = dateLabel(story.date);
  const paragraphs = story.body.filter(paragraph => paragraph.trim() !== story.summary?.trim());
  return <article className="cfc-reading">
    <header className="cfc-reading-header">
      <div className="wrap cfc-reading-frame">
        <div className="cfc-reading-nav">
          <a href="/news"><ArrowLeft size={16} aria-hidden="true" /> All news</a>
          <span>CALICUT FC / CLUB DISPATCH</span>
        </div>
        <div className="cfc-reading-meta">
          <span>{story.category}</span>
          {date && <time dateTime={story.date}>{date}</time>}
        </div>
        <h1>{story.title}</h1>
        {story.summary && paragraphs.length > 0 && <p className="cfc-reading-lead">{story.summary}</p>}
      </div>
    </header>

    <div className="cfc-reading-paper">
      <div className="wrap cfc-reading-frame">
        {cover && <figure className="cfc-reading-photo" key={cover}><img src={cover} alt="" fetchPriority="high"
          onError={event => {
            const local = images[story.image];
            if (local && event.currentTarget.getAttribute("src") !== local) event.currentTarget.src = local;
            else event.currentTarget.closest("figure").hidden = true;
          }} /></figure>}
        <div className="cfc-reading-column">
          <span className="cfc-reading-edition">{paragraphs.length ? "THE STORY" : "IN BRIEF"}</span>
          {paragraphs.length ? <ArticleBody paragraphs={paragraphs} /> : <p>{story.summary || "No additional details are available yet."}</p>}
          {story.sourceUrl && <aside className="cfc-reading-source" aria-label="Original source">
            <div><span>{paragraphs.length ? "SOURCE" : "CONTINUE READING"}</span>
              <strong>{story.sourceName || "Original report"}</strong>
            </div>
            <a href={story.sourceUrl}>{story.sourceUrl.startsWith("/") ? "Club archive" : "Original coverage"}
              <ArrowUpRight size={16} aria-hidden="true" /></a>
          </aside>}
        </div>
      </div>
    </div>

    <section className="cfc-reading-more wrap cfc-reading-frame" aria-labelledby="more-stories-title">
      <div className="cfc-reading-more-heading"><h2 id="more-stories-title">More from the newsroom</h2>
        <a href="/news">All stories <ArrowRight size={16} aria-hidden="true" /></a></div>
      {related.length > 0 && <ul>{related.map(next => <li key={next.slug}><a href={articleHref(next)}>
        <span>{next.category}</span><strong>{next.title}</strong><ArrowUpRight size={17} aria-hidden="true" />
      </a></li>)}</ul>}
    </section>
  </article>;
}
