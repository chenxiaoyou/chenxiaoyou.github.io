export const releaseFixtures = {
  schema: { currency: null, p99: 200 },
  latency: { currency: "CNY", p99: 276 },
  healthy: { currency: "CNY", p99: 200 },
} as const;

export function checkRelease(response: { currency: string | null; p99: number }) {
  if (typeof response.currency !== "string") return "schema";
  if (!Number.isFinite(response.p99) || response.p99 > 250) return "latency";
  return "pass";
}
