import { allowed, measurePainting } from "@/lib/coordinates-media-performance";
import { setResponsivePicture } from "@/lib/coordinates-picture";
import type { CityPayload, LandmarkPayload } from "@/lib/coordinates-routes";

type Connection = { saveData?: boolean; effectiveType?: string };

const feature = document.getElementById("coord-feature-btn");
const warmLightbox = () => { void import("@/lib/coordinates-lightbox").catch(() => {}); };
feature?.addEventListener("pointerenter", warmLightbox, { once: true });
feature?.addEventListener("focus", warmLightbox, { once: true });

const root = document.getElementById("coordinates");
let reportTurn: ReturnType<typeof import("@/lib/coordinates-performance").monitorCoordinates> | undefined;
if (root && allowed(root)) {
  void import("@/lib/coordinates-performance").then(({ monitorCoordinates }) => {
    reportTurn = monitorCoordinates(root);
  }).catch(() => {});
}

export function prepareBook(
  images: NodeListOf<HTMLImageElement>,
  adjacent: (offset: number) => number,
  pages: HTMLAnchorElement[],
  tabs: HTMLAnchorElement[],
  cities: CityPayload[],
  blank: HTMLPictureElement,
) {
  const template = blank.cloneNode(true) as HTMLPictureElement;
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  const video = document.querySelector<HTMLVideoElement>("#coord-film-video");
  const lightbox = document.querySelector<HTMLDialogElement>("#coord-lightbox");
  const busy = () => document.hidden || video?.paused === false || lightbox?.open;
  const onDemand = () => connection?.saveData || connection?.effectiveType?.endsWith("2g");
  let limited = false;
  const slow = () => limited || connection?.effectiveType === "3g";
  const measure = (image: HTMLImageElement) => {
    const entry = performance.getEntriesByName(image.currentSrc, "resource").at(-1) as PerformanceResourceTiming | undefined;
    // Ignore cached pages. Below ~2 Mbps, wait for explicit intent.
    if (entry?.transferSize && entry.duration) limited = entry.encodedBodySize / entry.duration < 250;
  };

  // Keep the four existing page elements and coalesce decodes for the same candidate.
  const decoded = new Map<HTMLImageElement, { src: string; ready: Promise<void> }>();
  const decode = (image: HTMLImageElement) => {
    const job = decoded.get(image);
    if (job && job.src === image.currentSrc) return job.ready;
    image.loading = "eager";
    const ready = image.decode().then(() => {
      entry.src = image.currentSrc;
      measure(image);
    }).catch((error) => {
      if (decoded.get(image) === entry) decoded.delete(image);
      throw error;
    });
    const entry = { src: image.currentSrc, ready };
    decoded.set(image, entry);
    return ready;
  };

  // Two detached pictures cover both neighbors without retaining the entire tour.
  const paintings = new Map<string, HTMLPictureElement>();
  const warmPainting = (art: LandmarkPayload) => {
    if (busy() || onDemand() || slow() || paintings.has(art.image)) return;
    if (paintings.size === 2) paintings.delete(paintings.keys().next().value!);
    const picture = template.cloneNode(true) as HTMLPictureElement;
    const img = picture.querySelector("img")!;
    img.fetchPriority = "low";
    setResponsivePicture(picture, art.image, art.alt);
    paintings.set(art.image, picture);
    void img.decode().catch(() => {
      if (paintings.get(art.image) === picture) paintings.delete(art.image);
    });
  };
  const takePainting = (src: string, standby: HTMLPictureElement) => {
    const picture = paintings.get(src);
    if (!picture) return standby;
    paintings.delete(src);
    picture.id = standby.id;
    standby.replaceWith(picture);
    return picture;
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      decoded.clear();
      paintings.clear();
    }
  });
  let queue = 0;
  let preview: HTMLImageElement | undefined;
  let lastTurn = -Infinity;
  let turnId = 0;
  const select = async (image: HTMLImageElement) => {
    ++queue;
    const id = ++turnId;
    preview?.remove();
    preview = undefined;
    const now = performance.now();
    const rapid = now - lastTurn < 180;
    lastTurn = now;
    images.forEach((page) => {
      page.classList.remove("paper-refined");
      page.fetchPriority = page === image ? "high" : "low";
    });
    if (rapid && image.loading === "lazy") {
      await new Promise((resolve) => window.setTimeout(resolve, 70));
      if (id !== turnId) return;
    }
    const decodeStart = performance.now();
    if (!image.complete && image.dataset.preview && !onDemand()) {
      const small = new Image();
      small.alt = image.alt;
      small.className = "paper-preview";
      small.fetchPriority = "high";
      small.src = image.dataset.preview;
      preview = small;
      void small.decode().then(() => {
        if (id === turnId && !image.complete) image.parentElement?.after(small);
      }).catch(() => {});
    }
    try {
      await decode(image);
    } catch (error) {
      if (id === turnId) preview?.remove();
      throw error;
    }
    if (id === turnId && preview?.isConnected) {
      image.classList.add("paper-refined");
      preview.remove();
    }
    if (reportTurn && id === turnId && !document.hidden) {
      const ready = performance.now();
      const src = image.currentSrc;
      const city = cities[adjacent(0)].id;
      // The controller reveals the decoded page in its promise continuation.
      // Wait for a paint opportunity and discard superseded pages.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (id === turnId && !document.hidden && !image.hidden && src === image.currentSrc) {
          reportTurn?.(city, src, now, decodeStart, ready);
        }
      }));
    }
  };

  let readingBook = false;
  const preparePages = async () => {
    const id = ++queue;
    if (!readingBook || busy() || onDemand() || slow() || document.readyState !== "complete" || images[adjacent(0)].hidden) return;
    const start = adjacent(0);
    // Leave the first interaction free of competing transfers.
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    // Both arrows wrap around the four-city book.
    for (const offset of [1, -1, 2]) {
      if (id !== queue || busy() || onDemand() || slow() || adjacent(0) !== start) return;
      const image = images[adjacent(offset)];
      if (image.loading !== "lazy") continue;
      await decode(image).catch(() => {});
      // Give a swipe or a scroll into the gallery time to supersede the queue.
      if (offset === 1) await new Promise((resolve) => window.setTimeout(resolve, 400));
    }
  };
  const hint = (index: number) => {
    const image = images[index];
    if (busy() || onDemand() || image.complete || image.fetchPriority === "high") return;
    image.fetchPriority = "high";
    if (image.loading === "lazy") void decode(image).catch(() => {});
  };
  const onIntent = (element: HTMLElement, index: () => number) => {
    let timer: number;
    const cancel = () => window.clearTimeout(timer);
    const warm = () => {
      cancel();
      timer = window.setTimeout(() => hint(index()), 60);
    };
    element.addEventListener("pointerenter", warm);
    element.addEventListener("pointerleave", cancel);
    element.addEventListener("focus", warm);
    element.addEventListener("blur", cancel);
  };
  for (const links of [pages, tabs]) {
    links.forEach((link, i) => onIntent(link, () => i));
  }
  document.querySelectorAll<HTMLButtonElement>(".book-route [data-turn]").forEach((button) => {
    onIntent(button, () => adjacent(Number(button.dataset.turn)));
  });

  const startLoading = () => {
    measure(images[adjacent(0)]);
    new IntersectionObserver(([entry]) => {
      readingBook = entry.intersectionRatio >= 0.5;
      void preparePages();
    }, { threshold: 0.5 }).observe(document.querySelector(".book-scene")!);
    document.addEventListener("visibilitychange", preparePages);
    video?.addEventListener("play", preparePages);
    video?.addEventListener("pause", preparePages);
    // The caption approaches the viewport as the reader scrolls into the painting.
    const caption = document.getElementById("coord-lm-name");
    if (!caption || onDemand() || slow()) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || busy()) return;
      observer.disconnect();
      if (onDemand() || slow()) return;
      for (const offset of [1, -1]) {
        warmPainting(cities[adjacent(offset)].landmarks[0]);
      }
    }, { rootMargin: "0px 0px 40px" });
    observer.observe(caption);
  };
  if (document.readyState === "complete") startLoading();
  else window.addEventListener("load", startLoading, { once: true });
  const painted = (image: HTMLImageElement, start: number) => measurePainting("gallery", image, start);
  return { preparePages, hint, select, warmPainting, takePainting, painted };
}

export function observeFilm(film: HTMLElement, load: () => Promise<unknown>) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      observer.disconnect();
      void load();
    }
  }, { rootMargin: "400px" });
  observer.observe(film);
  document.querySelectorAll(".book-play, .book-boats").forEach((button) => {
    button.addEventListener("pointerenter", load, { once: true });
    button.addEventListener("focus", load, { once: true });
  });
  film.addEventListener("focusin", () => { void load(); }, { once: true });
}

export function observeMap(map: SVGSVGElement, video: HTMLVideoElement | null, blocked: () => boolean) {
  let visible = false;
  const sync = () => {
    const paused = !visible || document.hidden || blocked() || video?.paused === false;
    if (paused) map.pauseAnimations();
    else map.unpauseAnimations();
    map.classList.toggle("motion-paused", paused);
  };
  sync();
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(map);
  video?.addEventListener("play", sync);
  video?.addEventListener("pause", sync);
  return sync;
}
