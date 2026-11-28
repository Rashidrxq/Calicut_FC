// A non-blocking brand intro, not a simulated network progress indicator.
const SESSION_KEY = "cfc:intro:v2";
export function showClubIntro() {
  if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Full page links are intentional; do not replay the intro on every navigation.
  try {
    if (sessionStorage.getItem(SESSION_KEY)) return;
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch { return; }

  const overlay = document.createElement("div");
  overlay.className = "club-intro-loader";
  overlay.setAttribute("aria-hidden", "true");
  const lockup = document.createElement("div");
  lockup.className = "club-intro-lockup";
  const crest = document.createElement("img");
  crest.className = "club-intro-crest";
  crest.src = import.meta.env.BASE_URL + "crest.webp";
  crest.alt = "";
  crest.width = 96;
  crest.height = 112;
  const wordmark = document.createElement("div");
  wordmark.className = "club-intro-words";
  for (const [index, label] of ["Beacon", "Champions", "Calicut Football Club"].entries()) {
    const word = document.createElement("span");
    word.className = "club-intro-word club-intro-word-" + index;
    if (index === 2) {
      const first = document.createElement("span");
      first.textContent = "Calicut";
      const second = document.createElement("small");
      second.textContent = "Football Club";
      word.append(first, second);
    } else {
      word.textContent = label;
    }
    wordmark.append(word);
  }
  lockup.append(crest, wordmark);
  overlay.append(lockup);
  let timer = 0;
  let ended = false;
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  function dismiss() {
    if (ended) return;
    ended = true;
    window.clearTimeout(timer);
    overlay.remove();
    window.removeEventListener("pointerdown", dismiss, true);
    window.removeEventListener("keydown", dismiss, true);
    window.removeEventListener("pagehide", dismiss);
    document.removeEventListener("visibilitychange", onVisibility);
    media.removeEventListener?.("change", onMotion);
  }
  function onVisibility() { if (document.hidden) dismiss(); }
  function onMotion(event) { if (event.matches) dismiss(); }
  overlay.addEventListener("animationend", event => {
    if (event.target === overlay && event.animationName === "club-intro-exit") dismiss();
  });
  window.addEventListener("pointerdown", dismiss, true);
  window.addEventListener("keydown", dismiss, true);
  window.addEventListener("pagehide", dismiss);
  document.addEventListener("visibilitychange", onVisibility);
  media.addEventListener?.("change", onMotion);
  // Independent fail-safe; neither assets nor page load can trap visitors.
  timer = window.setTimeout(dismiss, 1900);
  document.body.append(overlay);
}
