import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X, ArrowUpRight } from "lucide-react";
import videos from "../../data/instant-videos.json";
import "./instant-videos.css";
import posthog, { isPosthogConfigured } from "../posthog";

const watchUrl = (id) => "https://www.youtube.com/watch?v=" + id;

const categories = ["Goals", "Assists", "Dribbles", "Celebrations", "Match highlights", "Saves"];

export function InstantVideos({ items = videos }) {
  const rail = useRef(null);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const [active, setActive] = useState(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => setEdges({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(el);
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [items.length]);

  useEffect(() => {
    if (active && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [active]);

  function move(direction) {
    const el = rail.current;
    const card = el?.querySelector(".instant-video-card");
    if (!card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function play(event, video) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        typeof dialog.current?.showModal !== "function") return;
    event.preventDefault();
    if(isPosthogConfigured)posthog.capture("video_playback_started",{video_id:video.id,video_category:video.category});
    trigger.current = event.currentTarget;
    setActive(video);
  }

  function onClose() {
    setActive(null);
    trigger.current?.focus();
  }

  return (
    <section className="instant-videos" aria-labelledby="instant-videos-title">
      <div className="instant-videos-heading">
        <div>
          <span className="kicker">THE GAME IN MOTION</span>
          <h2 id="instant-videos-title">Calicut FC TV<span>.</span></h2>
          <p>Goals, skills and moments that make us Calicut.</p>
        </div>
        <div className="instant-videos-controls" aria-label="Video carousel controls">
          <button type="button" aria-label="Previous videos" aria-controls="instant-video-rail"
            disabled={edges.start} onClick={() => move(-1)}><ChevronLeft aria-hidden="true" /></button>
          <button type="button" aria-label="Next videos" aria-controls="instant-video-rail"
            disabled={edges.end} onClick={() => move(1)}><ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
      <ul className="instant-video-rail" id="instant-video-rail" ref={rail}
          aria-label="Match moments" tabIndex={0}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }}>
        {items.length === 0 && categories.map((category, index) => (
          <li className="instant-video-card instant-video-placeholder" key={category}>
            <div className="instant-video-poster">
              <span className="instant-video-category">{category}</span>
              <span className="instant-placeholder-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span className="instant-placeholder-mark" aria-hidden="true"><Play size={28} /></span>
              <span className="instant-placeholder-status">COMING SOON</span>
            </div>
            <div className="instant-video-copy">
              <span className="instant-video-date">CALICUT FC TV</span>
              <h3>{category}</h3>
              <p>Videos coming soon</p>
            </div>
          </li>
        ))}
        {items.map((video) => (
          <li className="instant-video-card" key={video.id}>
            <a href={watchUrl(video.id)} onClick={(event) => play(event, video)}
               aria-label={"Watch " + video.title}>
              <div className="instant-video-poster">
                <img src={"https://i.ytimg.com/vi/" + video.id + "/hqdefault.jpg"}
                  alt="" loading="lazy" decoding="async" width="480" height="360"
                  onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} />
                <span className="instant-video-category">{video.category}</span>
                <span className="instant-video-play"><Play size={23} fill="currentColor" aria-hidden="true" /></span>
                {video.duration && <span className="instant-video-duration">{video.duration}</span>}
              </div>
              <div className="instant-video-copy">
                <span className="instant-video-date">{video.date} · {video.category}</span>
                <h3>{video.title}</h3>
                <p>{video.detail}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
      <div className="instant-video-footer">
        <span>SWIPE OR SCROLL TO EXPLORE</span>
        <span>{items.length === 0 ? "VIDEO LIBRARY COMING SOON" : items.length + " VIDEOS"}</span>
      </div>
      <dialog className="instant-video-dialog" ref={dialog} onClose={onClose}
        aria-labelledby="instant-player-title">
        {active && <>
          <div className="instant-player-heading">
            <div>
              <span className="kicker">{active.category} / {active.date}</span>
              <h3 id="instant-player-title">{active.title}</h3>
            </div>
            <button type="button" aria-label="Close video" autoFocus onClick={() => dialog.current.close()}><X aria-hidden="true" /></button>
          </div>
          <div className="instant-player-frame">
            <iframe key={active.id} title={active.title}
              src={"https://www.youtube-nocookie.com/embed/" + active.id + "?autoplay=1&playsinline=1&rel=0"}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          </div>
          <div className="instant-player-credit">
            <span>{active.source}</span>
            <a href={watchUrl(active.id)} target="_blank" rel="noopener noreferrer">Watch on YouTube <ArrowUpRight size={14} aria-hidden="true" /></a>
          </div>
        </>}
      </dialog>
    </section>
  );
}
