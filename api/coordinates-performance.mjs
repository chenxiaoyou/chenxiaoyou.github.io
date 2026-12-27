const cities = new Set(["yangzhou", "nanjing", "beijing", "suzhou"]);
const networks = new Set(["slow-2g", "2g", "3g", "4g", "unknown"]);

// Only log bounded performance samples. Never echo the request or its headers.
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).end();
  if (req.headers["sec-fetch-site"] !== "same-origin") return res.status(403).end();
  if (req.headers["content-type"] !== "application/json") return res.status(415).end();
  const { city, network, screen, metric, ms } = req.body ?? {};
  if (!cities.has(city) || !networks.has(network) || !["small", "medium", "large"].includes(screen) ||
      !["LCP", "INP", "turn"].includes(metric) || !Number.isInteger(ms) || ms < 0 || ms > 60000) {
    return res.status(400).end();
  }
  const sample = { event: "coordinates-performance", city, network, screen, metric, ms };
  if (metric === "turn" && "waitMs" in req.body) {
    const { waitMs, decodeMs, paintMs, cache } = req.body;
    if (![waitMs, decodeMs, paintMs].every((n) => Number.isInteger(n) && n >= 0) ||
        waitMs + decodeMs + paintMs !== ms || !["ready", "cache", "network", "unknown"].includes(cache)) {
      return res.status(400).end();
    }
    Object.assign(sample, { waitMs, decodeMs, paintMs, cache });
  }
  console.info(JSON.stringify(sample));
  return res.status(204).end();
}
