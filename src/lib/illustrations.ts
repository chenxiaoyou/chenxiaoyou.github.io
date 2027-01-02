const paintings = document.querySelectorAll<HTMLImageElement>("img[data-deferred-src]");
const groups = new Set(Array.from(paintings, (image) => image.parentElement!));

paintings.forEach((image) => image.removeAttribute("src"));

function loadPaintings(container: Element) {
  for (const image of container.querySelectorAll<HTMLImageElement>("img[data-deferred-src]")) {
    image.src = image.dataset.deferredSrc!;
    delete image.dataset.deferredSrc;
  }
}

if ("IntersectionObserver" in window) {
  const nearby = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      loadPaintings(entry.target);
      nearby.unobserve(entry.target);
    }
  }, { rootMargin: "240px 0px" });
  groups.forEach((group) => nearby.observe(group));
} else {
  loadPaintings(document.body);
}

function prepareTheme() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (!("IntersectionObserver" in window) || connection?.saveData || connection?.effectiveType?.endsWith("2g")) return;

  const visible = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      const other = document.documentElement.dataset.theme === "dark" ? "day" : "night";
      const alternate = element.querySelector<HTMLImageElement>("img.painting-" + other);
      if (alternate) {
        loadPaintings(element);
        alternate.loading = "eager";
        void alternate.decode().catch(() => {});
      } else {
        const style = getComputedStyle(element, element.matches(".home-hero") ? null : "::before");
        const url = style.getPropertyValue("--" + other).trim().match(/^url\(["']?([^"']+)["']?\)$/)?.[1];
        if (!url) continue;
        const image = new Image();
        image.fetchPriority = "low";
        image.src = url;
        void image.decode().catch(() => {});
      }
      visible.unobserve(element);
    }
  });
  groups.forEach((group) => visible.observe(group));
  document.querySelectorAll(".home-hero, .chapter-banner, .wafer").forEach((element) => visible.observe(element));
}

// Let the active theme finish painting before spending bandwidth on its counterpart.
window.addEventListener("load", () => {
  window.setTimeout(() => {
    if (document.hidden) document.addEventListener("visibilitychange", prepareTheme, { once: true });
    else prepareTheme();
  }, 1200);
}, { once: true });
