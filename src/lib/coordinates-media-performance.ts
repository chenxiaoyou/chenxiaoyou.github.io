type Metric = "LCP" | "INP" | "turn" | "gallery" | "lightbox" | "firstFrame" | "playback";
type Connection = { effectiveType?: string };

export function allowed(root: HTMLElement | null) {
  return root?.dataset.rumHost === location.hostname && navigator.doNotTrack !== "1" &&
    !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
}

export function createReporter() {
  const network = (navigator as Navigator & { connection?: Connection }).connection?.effectiveType ?? "unknown";
  const screen = innerWidth <= 640 ? "small" : innerWidth <= 960 ? "medium" : "large";
  return (metric: Metric, city: string | undefined, duration: number, details?: Record<string, number | string>) => {
    if (!city || !Number.isFinite(duration) || duration < 0 || duration > 60000) return;
    const ms = Math.round(duration);
    void fetch("/api/coordinates-performance", {
      method: "POST",
      body: JSON.stringify({ metric, city, screen, network, ms, ...details }),
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }).catch(() => {});
  };
}

export function resourceCache(resource: PerformanceResourceTiming | undefined, start: number) {
  if (!resource) return "unknown";
  if (resource.responseEnd <= start) return "ready";
  return resource.transferSize === 0 ? "cache" : "network";
}

let paintings = 0;
export function measurePainting(metric: "gallery" | "lightbox", image: HTMLImageElement, start: number) {
  const root = document.getElementById("coordinates");
  if (!allowed(root) || document.hidden || paintings >= 8) return;
  const src = image.currentSrc;
  const city = root?.dataset.season;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (document.hidden || !image.isConnected || src !== image.currentSrc || paintings >= 8 ||
        image.closest("[hidden]") || image.hasAttribute("aria-hidden")) return;
    const entry = performance.getEntriesByName(src, "resource").at(-1) as PerformanceResourceTiming | undefined;
    paintings++;
    createReporter()(metric, city, performance.now() - start, { cache: resourceCache(entry, start) });
  }));
}
