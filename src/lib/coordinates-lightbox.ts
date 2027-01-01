import { measurePainting } from "@/lib/coordinates-media-performance";
import { toAvif, toWebp } from "@/lib/coordinates-picture";
import type { CityPayload, CoordPayload, LandmarkPayload } from "@/lib/coordinates-routes";

type Selection = { city: CityPayload; landmark: LandmarkPayload; counter: string };

export function initCoordinatesLightbox(
  labels: CoordPayload["labels"],
  selection: () => Selection,
  step: (delta: number) => void,
  onChange: (open: boolean, decoded?: string) => void,
) {
  const lightbox = document.querySelector<HTMLDialogElement>("#coord-lightbox")!;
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
  let postcardRevision = 0;
  let decoded: string | undefined;
  let lightboxPoster = false;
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
    const requestRevision = ++postcardRevision;
    const requestCity = city.id;
    const requestLandmark = landmark.id;
    postcard.disabled = true;
    if (postcardStatus) postcardStatus.textContent = "";
    try {
      const { downloadPostcard } = await import("@/lib/coordinates-postcard");
      await downloadPostcard(city, landmark);
      const current = selection();
      if (requestRevision === postcardRevision && current.city.id === requestCity && current.landmark.id === requestLandmark && postcardStatus) {
        postcardStatus.textContent = postcard.dataset.done ?? "";
      }
    } catch {
      if (requestRevision === postcardRevision && postcardStatus) postcardStatus.textContent = postcard.dataset.failed ?? "";
    } finally {
      if (requestRevision === postcardRevision) postcard.disabled = false;
    }
  });

  const syncLightboxContent = () => {
    postcardRevision += 1;
    if (postcard) postcard.disabled = false;
    if (postcardStatus) postcardStatus.textContent = "";
    const { city, landmark, counter } = selection();
    setZoom(false);
    if (tools) tools.hidden = lightboxPoster;
    lightbox.setAttribute("aria-label", lightboxPoster ? labels.filmTitle : landmark.name);
    if (lbCity) lbCity.textContent = lightboxPoster ? labels.heading : city.title;
    if (lbGps) lbGps.textContent = lightboxPoster ? labels.routeText : city.coordsLabel;
    if (lbCounter) {
      lbCounter.hidden = lightboxPoster;
      lbCounter.textContent = counter;
    }
    lbStage?.classList.toggle("lightbox__stage--single", lightboxPoster);
    if (lbPrev) lbPrev.hidden = lightboxPoster;
    if (lbNext) lbNext.hidden = lightboxPoster;

    if (lbPic && frame) {
      decoded = undefined;
      if (zoomButton instanceof HTMLButtonElement) zoomButton.disabled = true;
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
        if (id !== revision || !lightbox.open) return;
        if (frame.firstElementChild) img.style.animation = "none";
        if (!lightboxPoster) decoded = img.currentSrc;
        frame.replaceChildren(full);
        if (zoomButton instanceof HTMLButtonElement) zoomButton.disabled = false;
        if (!lightboxPoster) measurePainting("lightbox", img, start);
      }).catch(() => {
        if (id !== revision || !lightbox.open) return;
        const message = document.createElement("p");
        message.className = "lightbox__error";
        message.setAttribute("role", "status");
        message.textContent = labels.imageFailed;
        const retry = document.createElement("button");
        retry.type = "button";
        retry.textContent = labels.imageRetry;
        retry.addEventListener("click", syncLightboxContent, { once: true });
        frame.append(message, retry);
      });
    }
    if (lbTitle) lbTitle.textContent = lightboxPoster ? labels.filmTitle : landmark.name;
    if (lbDesc) lbDesc.textContent = lightboxPoster ? labels.filmMeta : landmark.caption;
    if (lbQuote) {
      lbQuote.hidden = lightboxPoster;
      lbQuote.textContent = city.inscription;
    }
  };

  const openLightbox = (poster: boolean) => {
    if (lightbox.open) return;
    lightboxPoster = poster;
    syncLightboxContent();
    lightbox.showModal();
    onChange(true);
  };

  lightbox.addEventListener("close", () => {
    touchStart = null;
    onChange(false, decoded);
  });

  lbClose?.addEventListener("click", () => lightbox.close());
  lbPrev?.addEventListener("click", () => step(-1));
  lbNext?.addEventListener("click", () => step(1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("touchstart", (event) => {
    if (lightboxPoster || zoomed || event.touches.length !== 1) return;
    touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  });
  lightbox.addEventListener("touchend", (event) => {
    if (lightboxPoster || zoomed || !touchStart || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      step(dx < 0 ? 1 : -1);
    }
  });

  lightbox.addEventListener("keydown", (event) => {
    if (lightboxPoster || zoomed) return;
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  });

  return { open: openLightbox, sync: syncLightboxContent };
}
