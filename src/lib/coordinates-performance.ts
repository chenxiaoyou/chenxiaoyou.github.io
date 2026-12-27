import { onINP, onLCP } from "web-vitals";

type Metric = "LCP" | "INP" | "turn";
type Connection = { effectiveType?: string };

export function monitorCoordinates(root: HTMLElement) {
  const entryCity = root.dataset.season;
  const network = (navigator as Navigator & { connection?: Connection }).connection?.effectiveType ?? "unknown";
  const screen = innerWidth <= 640 ? "small" : innerWidth <= 960 ? "medium" : "large";
  const report = (metric: Metric, city: string | undefined, duration: number, phases?: {
    waitMs: number; decodeMs: number; paintMs: number; cache: string;
  }) => {
    if (!city || !Number.isFinite(duration) || duration < 0 || duration > 60000) return;
    const ms = Math.round(duration);
    void fetch("/api/coordinates-performance", {
      method: "POST",
      body: JSON.stringify({ metric, city, screen, network, ms, ...phases }),
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }).catch(() => {});
  };

  onLCP(({ value }) => report("LCP", entryCity, value));
  onINP(({ value }) => report("INP", entryCity, value));
  // Bound the number of reports even during long automatic tours.
  let turns = 0;
  return (city: string, src: string, start: number, requested: number, ready: number) => {
    if (turns >= 8) return;
    const end = performance.now();
    const resource = performance.getEntriesByName(src, "resource").at(-1) as PerformanceResourceTiming | undefined;
    // Only count the part of a speculative fetch still pending at selection.
    const loaded = Math.max(requested, Math.min(resource?.responseEnd ?? requested, ready));
    const ms = Math.round(end - start);
    const waitMs = Math.round(loaded - start);
    const decodeMs = Math.round(ready - start) - waitMs;
    const cache = !resource ? "unknown" : resource.responseEnd <= start ? "ready"
      : resource.transferSize === 0 ? "cache" : "network";
    turns++;
    report("turn", city, ms, { waitMs, decodeMs, paintMs: ms - waitMs - decodeMs, cache });
  };
}
