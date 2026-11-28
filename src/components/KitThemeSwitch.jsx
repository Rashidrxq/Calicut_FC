import React, { useRef, useState, useSyncExternalStore } from "react";

const key = "cfc:kit-theme";
const signal = "cfc:kit-change";
const snapshot = () => document.documentElement.dataset.kit === "away";
const serverSnapshot = () => false;
function apply(away, save = true) {
  const html = document.documentElement;
  if (away) html.dataset.kit = "away";
  else delete html.dataset.kit;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = away ? "#f3f6ed" : "#082335";
  if (save) try { localStorage.setItem(key, away ? "away" : "home"); } catch {}
  window.dispatchEvent(new Event(signal));
}
function subscribe(callback) {
  const storage = event => { if (event.key === key || event.key === null) apply(event.newValue === "away", false); };
  window.addEventListener(signal, callback);
  window.addEventListener("storage", storage);
  return () => { window.removeEventListener(signal, callback); window.removeEventListener("storage", storage); };
}

export function KitThemeSwitch() {
  const away = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const grip = useRef(null);
  const ignoreClick = useRef(false);
  const [drag, setDrag] = useState(null);
  function down(e) {
    if (e.button !== 0 || grip.current) return;
    ignoreClick.current = false;
    grip.current = { id: e.pointerId, x: e.clientX, initial: away, moved: false };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    const delta = e.clientX - g.x;
    if (Math.abs(delta) > 5) g.moved = true;
    if (g.moved) setDrag(Math.max(0, Math.min(1, Number(g.initial) + delta / 26)));
  }
  function end(e, cancelled = false) {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    grip.current = null;
    if (g.moved && !cancelled) {
      apply(Math.max(0, Math.min(1, Number(g.initial) + (e.clientX - g.x) / 26)) >= .5);
      ignoreClick.current = true;
    }
    setDrag(null);
    try { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
  }
  return <span className="kit-switch-group">
    <span className="kit-switch-label" aria-hidden="true">{away ? "Away" : "Home"} kit</span>
    <button type="button" role="switch" aria-checked={away} aria-label="Away kit theme" title={away ? "Switch to home kit" : "Switch to away kit"}
      className="kit-switch" data-on={away ? "" : undefined} data-dragging={drag !== null ? "" : undefined}
      style={drag === null ? undefined : { "--kit-thumb-x": (drag * 26) + "px" }}
      onPointerDown={down} onPointerMove={move} onPointerUp={endPointer => end(endPointer)}
      onPointerCancel={event => end(event, true)}
      onLostPointerCapture={event => end(event, true)}
      onClick={e => { if (ignoreClick.current && e.detail !== 0) { ignoreClick.current = false; return; } ignoreClick.current = false; apply(!away); }}>
      <span className="kit-switch-track" aria-hidden="true"><span className="kit-switch-thumb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m8 4-5 3 2 5 3-1v9h8v-9l3 1 2-5-5-3a4 4 0 0 1-8 0Z"/></svg></span></span>
    </button>
  </span>;
}
