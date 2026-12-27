import { onINP, onLCP } from "web-vitals";

type Metric = "LCP" | "INP" | "turn";
type Connection = { effectiveType?: string };

export function monitorCoordinates(root: HTMLElement) {
  const entryCity = root.dataset.season;
  const network = (navigator as Navigator & { connection?: Connection }).connection?.effectiveType ?? "unknown";
  const screen = innerWidth <= 640 ? "small" : innerWidth <= 960 ? "medium" : "large";
  const report = (metric: Metric, city: string | undefined, duration: number) => {
    if (!city || !Number.isFinite(duration) || duration < 0 || duration > 60000) return;
    const ms = Math.round(duration);
    void fetch("/api/coordinates-performance", {
      method: "POST",
      body: JSON.stringify({ metric, city, screen, network, ms }),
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
  return (city: string, duration: number) => {
    if (turns++ < 8) report("turn", city, duration);
  };
}
