import { useEffect, useState } from "react";
// SSR starts disabled. Match the original fine-pointer and motion preference guard.
export const crosshairQuery = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
export function useCrosshairEnabled() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(crosshairQuery);
    const sync = () => setEnabled(media.matches && typeof ResizeObserver === "function");
    sync();
    media.addEventListener?.("change", sync);
    return () => media.removeEventListener?.("change", sync);
  }, []);
  return enabled;
}
