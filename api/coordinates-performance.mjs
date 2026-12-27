const cities = new Set(["yangzhou", "nanjing", "beijing", "suzhou"]);
const networks = new Set(["slow-2g", "2g", "3g", "4g", "unknown"]);

const media = new Set(["firstFrame", "playback"]);
const caches = new Set(["ready", "cache", "network", "unknown"]);
const allowedMetrics = new Set(["LCP", "INP", "turn", "gallery", "lightbox", ...media]);

// Only log bounded performance samples. Never echo the request or its headers.
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).end();
  if (req.headers["sec-fetch-site"] !== "same-origin") return res.status(403).end();
  if (req.headers["content-type"] !== "application/json") return res.status(415).end();
  const { city, network, screen, metric, ms } = req.body ?? {};
  const validCity = cities.has(city) || (city === "film" && media.has(metric));
  if (!validCity || !networks.has(network) || !["small", "medium", "large"].includes(screen) ||
      !allowedMetrics.has(metric) || !Number.isInteger(ms) || ms < 0 || ms > 60000) {
    return res.status(400).end();
  }
  const sample = { event: "coordinates-performance", city, network, screen, metric, ms };
  if (metric === "turn" && "waitMs" in req.body) {
    const { waitMs, decodeMs, paintMs, cache } = req.body;
    if (![waitMs, decodeMs, paintMs].every((n) => Number.isInteger(n) && n >= 0) ||
        waitMs + decodeMs + paintMs !== ms || !caches.has(cache)) {
      return res.status(400).end();
    }
    Object.assign(sample, { waitMs, decodeMs, paintMs, cache });
  }
  if (["gallery", "lightbox", "firstFrame"].includes(metric)) {
    if (!caches.has(req.body.cache)) return res.status(400).end();
    sample.cache = req.body.cache;
  }
  if (media.has(metric)) {
    const { height, stalls } = req.body;
    if (![540, 720, 1080].includes(height)) return res.status(400).end();
    sample.height = height;
    if (metric === "playback") {
      if (!Number.isInteger(stalls) || stalls < 0 || stalls > 600 || (!stalls && ms)) return res.status(400).end();
      sample.stalls = stalls;
    }
  }
  console.info(JSON.stringify(sample));
  return res.status(204).end();
}
