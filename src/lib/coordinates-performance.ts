import { onINP, onLCP } from "web-vitals";
import { createReporter, resourceCache } from "@/lib/coordinates-media-performance";

export function monitorCoordinates(root: HTMLElement) {
  const entryCity = root.dataset.season;
  const report = createReporter();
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
    const cache = resourceCache(resource, start);
    turns++;
    report("turn", city, ms, { waitMs, decodeMs, paintMs: ms - waitMs - decodeMs, cache });
  };
}
