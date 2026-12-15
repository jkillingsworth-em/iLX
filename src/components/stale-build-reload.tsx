import { useEffect } from "react";

const KEY = "ilx-stale-build-reload";
const MIN_GAP_MS = 10_000;

/**
 * After a new release, a page that was already open still points at the
 * previous release's script files, which no longer exist. When one of them
 * fails to load, Vite fires `vite:preloadError`; reload once so the page
 * picks up the current release instead of sitting there unresponsive.
 * The time guard stops a reload loop if something else is wrong.
 */
export function StaleBuildReload() {
  useEffect(() => {
    function onPreloadError(event: Event) {
      let last = 0;
      try {
        last = Number(sessionStorage.getItem(KEY)) || 0;
      } catch {
        // Storage blocked: still reload, the guard just can't apply.
      }
      if (Date.now() - last < MIN_GAP_MS) return;
      try {
        sessionStorage.setItem(KEY, String(Date.now()));
      } catch {
        // Storage blocked.
      }
      event.preventDefault();
      window.location.reload();
    }
    window.addEventListener("vite:preloadError", onPreloadError);
    return () => window.removeEventListener("vite:preloadError", onPreloadError);
  }, []);
  return null;
}
