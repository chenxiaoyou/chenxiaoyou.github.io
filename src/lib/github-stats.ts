export type RepoStats = {
  stars: number;
  pushedAt: string;
};

const statsCache = new Map<string, Promise<RepoStats | null>>();
const GITHUB_REPO_RE = /^https:\/\/github\.com\/([^/]+)\/([^/#?]+)/;

function formatMonth(isoDate: string): string {
  const match = isoDate.match(/^(\d{4}-\d{2})/);
  return match ? match[1] : isoDate.slice(0, 10);
}

/**
 * Fetches public GitHub repository stats at build time with graceful silent fallback.
 * Never runs in the browser; ZH and EN builds share the in-process cache.
 */
export async function fetchRepoStats(repoUrl: string | null): Promise<RepoStats | null> {
  if (!repoUrl || process.env.GITHUB_STATS_OFFLINE === "1") return null;
  const match = repoUrl.match(GITHUB_REPO_RE);
  if (!match) return null;

  const owner = match[1];
  const repo = match[2].replace(/\.git$/i, "");
  const key = `${owner}/${repo}`;

  const cached = statsCache.get(key);
  if (cached) return cached;

  const request = (async (): Promise<RepoStats | null> => {
    try {
      const headers: Record<string, string> = {
        Accept: "application/vnd.github+json",
        "User-Agent": "chenxiaoyou-homepage",
      };
      const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch(`https://api.github.com/repos/${key}`, {
        headers,
        signal: AbortSignal.timeout(2000),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        stargazers_count?: unknown;
        pushed_at?: unknown;
      };
      if (typeof data.pushed_at !== "string") return null;
      return {
        stars: typeof data.stargazers_count === "number" ? data.stargazers_count : 0,
        pushedAt: formatMonth(data.pushed_at),
      };
    } catch {
      return null;
    }
  })();

  statsCache.set(key, request);
  return request;
}
