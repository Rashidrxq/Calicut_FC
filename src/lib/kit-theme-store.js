// Runtime theme state is owned by the document; storage is optional.
export const kitThemeKey = "cfc:kit-theme";
export const kitThemeSignal = "cfc:kit-change";
export const serverSnapshot = () => false;
export function createKitThemeStore(getWindow = () => window, getDocument = () => document) {
  const snapshot = () => getDocument().documentElement.dataset.kit === "away";
  function apply(away, save = true) {
    const doc = getDocument(), win = getWindow();
    const html = doc.documentElement;
    if (away) html.dataset.kit = "away";
    else delete html.dataset.kit;
    const meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = away ? "#f3f6ed" : "#082335";
    if (save) try { win.localStorage.setItem(kitThemeKey, away ? "away" : "home"); } catch {}
    win.dispatchEvent(new Event(kitThemeSignal));
  }
  function subscribe(callback) {
    const win = getWindow();
    const storage = event => {
      if (event.key !== kitThemeKey && event.key !== null) return;
      // sessionStorage clear events must not reset the persistent kit.
      try { if (event.storageArea !== win.localStorage) return; } catch { return; }
      apply(event.newValue === "away", false);
    };
    win.addEventListener(kitThemeSignal, callback);
    win.addEventListener("storage", storage);
    return () => { win.removeEventListener(kitThemeSignal, callback); win.removeEventListener("storage", storage); };
  }
  return {snapshot,apply,subscribe};
}
export const {snapshot,apply,subscribe} = createKitThemeStore();
