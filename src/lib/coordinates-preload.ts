import { setResponsivePicture } from "@/lib/coordinates-picture";
import type { CityPayload } from "@/lib/coordinates-routes";

type Connection = { saveData?: boolean; effectiveType?: string };

const root = document.getElementById("coordinates");
let reportTurn: ((city: string, duration: number) => void) | undefined;
if (root?.dataset.rumHost === location.hostname && navigator.doNotTrack !== "1" &&
  !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) {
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
  template: HTMLPictureElement,
) {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  const onDemand = () => connection?.saveData || connection?.effectiveType?.endsWith("2g");
  const slow = () => connection?.effectiveType === "3g";

  // Share an in-flight decode between a hover, background warmup and a real turn.
  const pending = new WeakMap<HTMLImageElement, Promise<void>>();
  const decode = (image: HTMLImageElement) => {
    const job = pending.get(image);
    if (job) return job;
    image.loading = "eager";
    const ready = image.decode().finally(() => pending.delete(image));
    pending.set(image, ready);
    return ready;
  };
  let lastTurn = -Infinity;
  let turnId = 0;
  const select = async (image: HTMLImageElement) => {
    const id = ++turnId;
    const now = performance.now();
    const rapid = now - lastTurn < 180;
    lastTurn = now;
    images.forEach((page) => { page.fetchPriority = page === image ? "high" : "low"; });
    if (rapid && image.loading === "lazy") {
      await new Promise((resolve) => window.setTimeout(resolve, 70));
      if (id !== turnId) return;
    }
    await decode(image);
    if (reportTurn && !document.hidden) {
      const city = cities[adjacent(0)].id;
      // The controller reveals the decoded page in its promise continuation.
      // Wait for a paint opportunity and discard superseded pages.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (id === turnId && !document.hidden && !image.hidden) reportTurn?.(city, performance.now() - now);
      }));
    }
  };

  const preparePages = async () => {
    if (document.readyState !== "complete" || images[adjacent(0)].hidden) return;
    const start = adjacent(0);
    // Both arrows wrap around the four-city book.
    for (const offset of [1, -1, 2]) {
      if (onDemand() || adjacent(0) !== start || (slow() && offset !== 1)) return;
      const image = images[adjacent(offset)];
      if (image.loading !== "lazy") continue;
      await decode(image).catch(() => {});
    }
  };
  const hint = (index: number) => {
    const image = images[index];
    if (onDemand() || image.loading !== "lazy") return;
    image.fetchPriority = "auto";
    void decode(image).catch(() => {});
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
    void preparePages();
    // The caption approaches the viewport as the reader scrolls into the painting.
    const caption = document.getElementById("coord-lm-name");
    if (!caption || onDemand() || slow()) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (onDemand() || slow()) return;
      for (const offset of [1, -1]) {
        const first = cities[adjacent(offset)].landmarks[0];
        const preview = template.cloneNode(true) as HTMLPictureElement;
        preview.querySelector("img")!.fetchPriority = "low";
        setResponsivePicture(preview, first.image, first.alt);
      }
    }, { rootMargin: "0px 0px 40px" });
    observer.observe(caption);
  };
  if (document.readyState === "complete") startLoading();
  else window.addEventListener("load", startLoading, { once: true });
  return { preparePages, hint, select };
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
