import { allowed, createReporter, resourceCache } from "@/lib/coordinates-media-performance";

type Connection = { saveData?: boolean; effectiveType?: string; downlink?: number };

export function requestFilmPlayback(
  video: HTMLVideoElement,
  options: { offset?: number; onPending?: () => void; onError?: () => void } = {},
) {
  const resumeAt = options.offset ?? video.currentTime;
  options.onPending?.();
  if (video.error) {
    video.load();
    if (resumeAt > 0) {
      video.addEventListener("loadedmetadata", () => { video.currentTime = resumeAt; }, { once: true });
    }
  } else if (options.offset !== undefined) {
    video.currentTime = options.offset;
  }
  void video.play().catch((reason: DOMException) => {
    if (reason.name !== "AbortError") options.onError?.();
  });
}

export function prepareFilm(video: HTMLVideoElement, triggers: NodeListOf<HTMLElement>) {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  const bandwidth = connection?.downlink ?? Infinity;
  const constrained = connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? "") || bandwidth < 2;
  const width = innerWidth * devicePixelRatio;
  let height = 1080;
  if (constrained || width <= 960) height = 540;
  else if (bandwidth < 4 || width < 1600) height = 720;
  if (height < 1080) video.src = video.src.replace(".mp4", `-${height}p.mp4`);

  // Let the player reuse its own range request, including a pending chapter seek.
  const warm = () => {
    if (video.preload === "none" && !constrained) video.preload = "metadata";
  };
  for (const trigger of triggers) {
    let timer: number;
    const hover = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(warm, 240);
    };
    // A lazy controller can finish loading after the initial pointer event.
    if (trigger.matches(":hover, :focus-visible")) hover();
    trigger.addEventListener("pointerenter", hover);
    trigger.addEventListener("pointerleave", () => window.clearTimeout(timer));
    trigger.addEventListener("pointerdown", warm, { once: true });
    trigger.addEventListener("focus", warm, { once: true });
  }
  const root = video.closest<HTMLElement>("[data-rum-host]");
  if (root && allowed(root)) monitorFilm(video, root, height);
  return height;
}

function monitorFilm(video: HTMLVideoElement, root: HTMLElement, height: number) {
  const report = createReporter();
  const city = root.dataset.season ?? "film";
  let start: number | undefined;
  let firstFrame = false;
  let waiting: number | undefined;
  let stalls = 0;
  let buffering = 0;
  let reported = false;

  const frame = () => {
    if (start === undefined || firstFrame || document.hidden || video.paused) return;
    firstFrame = true;
    const entry = performance.getEntriesByName(video.currentSrc, "resource").at(-1) as PerformanceResourceTiming | undefined;
    report("firstFrame", city, performance.now() - start, { height, cache: resourceCache(entry, start) });
  };
  video.addEventListener("play", () => {
    if (firstFrame || document.hidden) return;
    start = performance.now();
    video.requestVideoFrameCallback?.(frame);
  });
  video.addEventListener("waiting", () => {
    if (firstFrame && !reported && !video.seeking && !video.paused && !document.hidden) waiting ??= performance.now();
  });
  const endWait = () => {
    if (waiting === undefined) return;
    stalls++;
    buffering += performance.now() - waiting;
    waiting = undefined;
  };
  video.addEventListener("playing", () => {
    if (!video.requestVideoFrameCallback) frame();
    endWait();
  });
  const reset = () => {
    start = undefined;
    waiting = undefined;
  };
  video.addEventListener("seeking", () => { waiting = undefined; });
  video.addEventListener("pause", reset);
  const finish = () => {
    if (firstFrame && !reported) {
      reported = true;
      endWait();
      report("playback", city, buffering, { height, stalls });
    }
    reset();
  };
  video.addEventListener("ended", finish);
  window.addEventListener("pagehide", finish);
  document.addEventListener("visibilitychange", () => { if (document.hidden) finish(); });
}
