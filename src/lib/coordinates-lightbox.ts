import { measurePainting } from "@/lib/coordinates-media-performance";
import { toAvif, toWebp } from "@/lib/coordinates-picture";
import type { CityPayload, CoordPayload, LandmarkPayload } from "@/lib/coordinates-routes";

type Selection = { city: CityPayload; landmark: LandmarkPayload; index: number; total: number };

export function initCoordinatesLightbox(
  labels: CoordPayload["labels"],
  selection: () => Selection,
  step: (delta: number) => void,
  onChange: (open: boolean, decoded?: string) => void,
) {
  const lightbox = document.getElementById("coord-lightbox");
  const lbCity = document.getElementById("coord-lb-city");
  const lbGps = document.getElementById("coord-lb-gps");
  const lbCounter = document.getElementById("coord-lb-counter");
  const lbClose = document.getElementById("coord-lb-close") as HTMLButtonElement | null;
  const lbStage = document.getElementById("coord-lb-stage");
  const lbPrev = document.getElementById("coord-lb-prev") as HTMLButtonElement | null;
  const lbNext = document.getElementById("coord-lb-next") as HTMLButtonElement | null;
  const lbPic = document.getElementById("coord-lb-picture") as HTMLPictureElement | null;
  const lbTitle = document.getElementById("coord-lb-title");
  const lbDesc = document.getElementById("coord-lb-desc");
  const lbQuote = document.getElementById("coord-lb-quote");

  let revision = 0;
  let decoded: string | undefined;
  let lightboxOpen = false;
  let lightboxPoster = false;
  let prevBodyOverflow = "";
  let lightboxOpener: HTMLElement | null = null;
  let touchStart: { x: number; y: number } | null = null;
  const tools = document.getElementById("coord-lb-tools");
  const zoomButton = document.getElementById("coord-lb-zoom");
  const postcard = document.querySelector<HTMLButtonElement>("#coord-lb-postcard");
  const postcardStatus = document.getElementById("coord-lb-postcard-status");
  const frame = lbPic?.parentElement;
  let zoomed = false;

  function setZoom(enabled: boolean) {
    zoomed = enabled;
    zoomButton?.setAttribute("aria-pressed", String(enabled));
    if (frame) {
      frame.classList.toggle("lightbox__frame--zoomed", enabled);
      if (enabled) frame.tabIndex = 0;
      else frame.removeAttribute("tabindex");
      frame.scrollTo(0, 0);
    }
  }

  zoomButton?.addEventListener("click", () => setZoom(!zoomed));
  postcard?.addEventListener("click", async () => {
    const { city, landmark } = selection();
    postcard.disabled = true;
    if (postcardStatus) postcardStatus.textContent = "";
    try {
      const { downloadPostcard } = await import("@/lib/coordinates-postcard");
      await downloadPostcard(city, landmark);
      if (postcardStatus) postcardStatus.textContent = postcard.dataset.done ?? "";
    } catch {
      if (postcardStatus) postcardStatus.textContent = postcard.dataset.failed ?? "";
    } finally {
      postcard.disabled = false;
    }
  });

  const syncLightboxContent = () => {
    const { city, landmark, index, total } = selection();
    setZoom(false);
    if (tools) tools.hidden = lightboxPoster;
    if (lightbox) {
      lightbox.setAttribute("aria-label", lightboxPoster ? labels.filmTitle : landmark.name);
    }
    if (lbCity) lbCity.textContent = lightboxPoster ? labels.heading : city.title;
    if (lbGps) lbGps.textContent = lightboxPoster ? labels.routeText : city.coordsLabel;
    if (lbCounter) {
      lbCounter.hidden = lightboxPoster;
      lbCounter.textContent = `${String(index + 1).padStart(2, "0")} / ${total}`;
    }
    lbStage?.classList.toggle("lightbox__stage--single", lightboxPoster);
    if (lbPrev) lbPrev.hidden = lightboxPoster;
    if (lbNext) lbNext.hidden = lightboxPoster;

    if (lbPic && frame) {
      decoded = undefined;
      const start = performance.now();
      const id = ++revision;
      const art = lightboxPoster
        ? document.querySelector<HTMLImageElement>(".coord-film__art img")
        : Array.from(document.querySelectorAll<HTMLImageElement>("#coord-feature-btn img"))
            .find((img) => img.getAttribute("src") === landmark.image);
      const src = lightboxPoster && art ? art.src : landmark.image;
      const full = lbPic.cloneNode(true) as HTMLPictureElement;
      const img = full.querySelector("img")!;
      img.alt = lightboxPoster ? labels.posterAlt : landmark.alt;
      if (art?.naturalWidth && art.currentSrc) {
        const preview = img.cloneNode() as HTMLImageElement;
        preview.src = art.currentSrc;
        frame.replaceChildren(preview);
      } else {
        frame.replaceChildren();
      }
      full.querySelector("source[type='image/avif']")!.setAttribute("srcset", toAvif(src));
      full.querySelector("source[type='image/webp']")!.setAttribute("srcset", toWebp(src));
      img.src = src;
      void img.decode().then(() => {
        if (id !== revision || !lightboxOpen) return;
        if (frame.firstElementChild) img.style.animation = "none";
        if (!lightboxPoster) decoded = img.currentSrc;
        frame.replaceChildren(full);
        if (!lightboxPoster) measurePainting("lightbox", img, start);
      }).catch(() => {});
    }
    if (lbTitle) lbTitle.textContent = lightboxPoster ? labels.filmTitle : landmark.name;
    if (lbDesc) lbDesc.textContent = lightboxPoster ? labels.filmMeta : landmark.caption;
    if (lbQuote) {
      lbQuote.hidden = lightboxPoster;
      lbQuote.textContent = city.inscription;
    }
  };

  const openLightbox = (poster: boolean, opener: HTMLElement) => {
    if (!lightbox) return;
    lightboxOpener = opener;
    lightboxPoster = poster;
    lightboxOpen = true;
    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    onChange(lightboxOpen);
    syncLightboxContent();
    lightbox.hidden = false;
    window.setTimeout(() => lbClose?.focus(), 0);
  };

  const closeLightbox = () => {
    if (!lightbox || !lightboxOpen) return;
    lightboxOpen = false;
    lightboxPoster = false;
    lightbox.hidden = true;
    document.body.style.overflow = prevBodyOverflow;
    onChange(false, decoded);
    if (lightboxOpener?.isConnected) {
      const opener = lightboxOpener;
      lightboxOpener = null;
      opener.focus({ preventScroll: true });
    }
  };

  lbClose?.addEventListener("click", closeLightbox);
  lbPrev?.addEventListener("click", () => step(-1));
  lbNext?.addEventListener("click", () => step(1));

  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox?.addEventListener("touchstart", (event) => {
    if (lightboxPoster || zoomed || event.touches.length !== 1) return;
    touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  });
  lightbox?.addEventListener("touchend", (event) => {
    if (lightboxPoster || zoomed || !touchStart || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      step(dx < 0 ? 1 : -1);
    }
  });

  window.addEventListener("keydown", (event) => {
    if (!lightboxOpen || !lightbox) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (!lightboxPoster && !zoomed && event.key === "ArrowRight") {
      step(1);
    } else if (!lightboxPoster && !zoomed && event.key === "ArrowLeft") {
      step(-1);
    } else if (event.key === "Tab") {
      const focusables = Array.from(
        lightbox.querySelectorAll<HTMLElement>('button:not([hidden]), [href], [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null && !el.matches(':disabled'));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  return { open: openLightbox, sync: syncLightboxContent };
}
