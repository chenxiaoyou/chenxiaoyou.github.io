// Compare two consecutive requests at the production edge reached by this runner.
const origin = "https://www.chenxiaoyou.com";
const page = await fetch(origin + "/coordinates/", { signal: AbortSignal.timeout(15000) });
const html = await page.text();
const book = html.match(/\/_astro\/coordinates\/[a-f0-9]{16}\/1280\/book-yangzhou\.avif/)?.[0];
const film = html.match(/\/assets\/coordinates\/film\/life-coordinates-v\d+\.mp4/)?.[0];
if (!book || !film) throw new Error("Missing opening artwork or short film");

for (const path of [book, film.replace(".mp4", "-540p.mp4"), film.replace(".mp4", "-720p.mp4"), film]) {
  const range = path.endsWith(".mp4");
  for (let attempt = 1; attempt <= 2; attempt++) {
    const start = performance.now();
    const response = await fetch(origin + path, {
      headers: range ? { Range: "bytes=0-65535" } : {},
      signal: AbortSignal.timeout(15000),
    });
    const ttfb = Math.round(performance.now() - start);
    const headers = response.headers;
    const bytes = (await response.arrayBuffer()).byteLength;
    console.log(JSON.stringify({
      file: path.split("/").pop(), attempt, status: response.status,
      edge: headers.get("x-vercel-id")?.split("::")[0],
      cache: headers.get("x-vercel-cache"), policy: headers.get("cache-control"),
      ttfb, total: Math.round(performance.now() - start), bytes,
    }));
    const valid = range ? response.status === 206 && bytes === 65536 : response.ok && bytes > 0;
    if (!valid || !headers.get("cache-control")?.includes("immutable")) process.exitCode = 1;
  }
}
