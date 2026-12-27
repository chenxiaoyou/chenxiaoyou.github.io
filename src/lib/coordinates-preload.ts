import { setResponsivePicture } from "@/lib/coordinates-picture";
import type { CityPayload } from "@/lib/coordinates-routes";

type Connection = { saveData?: boolean; effectiveType?: string };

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

  const preparePages = async () => {
    if (document.readyState !== "complete" || images[adjacent(0)].hidden) return;
    const start = adjacent(0);
    // Both arrows wrap around the four-city book.
    for (const offset of [1, -1, 2]) {
      if (onDemand() || adjacent(0) !== start || (slow() && offset !== 1)) return;
      const image = images[adjacent(offset)];
      if (image.loading !== "lazy") continue;
      image.loading = "eager";
      await image.decode().catch(() => {});
    }
  };
  const hint = (index: number) => {
    const image = images[index];
    if (onDemand() || image.loading !== "lazy") return;
    image.fetchPriority = "auto";
    image.loading = "eager";
    void image.decode().catch(() => {});
  };
  const onIntent = (element: HTMLElement, index: () => number) => {
    const warm = () => hint(index());
    element.addEventListener("pointerenter", warm);
    element.addEventListener("focus", warm);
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
  return { preparePages, hint };
}
