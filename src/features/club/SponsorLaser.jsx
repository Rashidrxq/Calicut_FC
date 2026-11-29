import React, { useEffect, useRef, useState } from "react";
import LaserFlow from "../../components/LaserFlow";

// Keep the artwork static for reduced motion and mount the shader only near the viewport.
export function SponsorLaser({ surfaceRef }) {
  const host = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let near = false;
    const sync = () => setEnabled(near && !media.matches);
    const observer = typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([entry]) => { near = entry.isIntersecting; sync(); }, { rootMargin: "160px 0px" })
      : null;
    if (observer) observer.observe(element);
    else { near = true; sync(); }
    media.addEventListener?.("change", sync);
    return () => { observer?.disconnect(); media.removeEventListener?.("change", sync); };
  }, []);
  return <>
    <div className="partner-laser-stage" ref={host} aria-hidden="true">
      <div className="partner-laser-fallback" />
      {enabled && <LaserFlow surfaceRef={surfaceRef} beamPosition={0.5}
        color="#00b4b6" intensity={1.5} beamWidth={1.2} flare={1.4}
        spread={2.6} spill={0.7} fog={0.16} dust={0.8} streaks={1.1}
        dots={0.5} pulse={0.65} speed={0.8} seed={3}
        mouseInteraction={!paused} paused={paused} intro={!paused} dpr={1}
        className="partner-laser-shader" />}
    </div>
    {enabled && <button type="button" className="partner-laser-toggle"
      onClick={() => setPaused(value => !value)}>
      {paused ? "Resume light animation" : "Pause light animation"}
    </button>}
  </>;
}
