import type { SeasonAtmosphereHandle } from "@/lib/season-atmosphere";
import { coordinatePath, coordinateSelection, coordinateRouteFromUrl, coordinateTourTiming, LM_MS,
  type CoordPayload, type CoordinateRoute } from "@/lib/coordinates-routes";

type Point = readonly [number, number];

type RouteLeg = {
  id: string;
  toIndex: number;
  p0: Point;
  p1: Point;
  p2: Point;
};

const ROUTE_LEGS: readonly RouteLeg[] = [
  { id: "coord-leg-yz-nj", toIndex: 1, p0: [516.87, 687.24], p1: [506, 734], p2: [471.52, 710.13] },
  { id: "coord-leg-nj-bj", toIndex: 2, p0: [471.52, 710.13], p1: [334, 446], p2: [305.14, 167.47] },
  { id: "coord-leg-bj-sz", toIndex: 3, p0: [305.14, 167.47], p1: [648, 420], p2: [599.52, 759.13] },
];

const POSTER_IMG = "/assets/coordinates/film/still-1440.jpg";

function sampleQuad(p0: Point, p1: Point, p2: Point, t: number) {
  const mt = 1 - t;
  const x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0];
  const y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1];
  const dx = 2 * mt * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * mt * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), angle: Number(angle.toFixed(2)) };
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpAngle(a: number, b: number, t: number) {
  const delta = ((((b - a) % 360) + 540) % 360) - 180;
  return a + delta * t;
}

function clampCamera(focusPctX: number, focusPctY: number, scale: number) {
  if (scale <= 1.001) return { scale: 1, tx: 0, ty: 0 };
  const maxShift = 50 * (1 - 1 / scale);
  const tx = Math.max(-maxShift, Math.min(maxShift, 50 - focusPctX));
  const ty = Math.max(-maxShift, Math.min(maxShift, 50 - focusPctY));
  return { scale, tx, ty };
}

const mobileUrl = (src: string) => src.replace("/assets/coordinates/", "/assets/coordinates/mobile/");
const toWebp = (src: string) => src.replace(/\.jpe?g$/i, ".webp");
const toAvif = (src: string) => src.replace(/\.jpe?g$/i, ".avif");

function setResponsivePicture(picture: HTMLPictureElement, src: string, alt: string) {
  const img = picture.querySelector("img");
  const mob = mobileUrl(src);
  picture.querySelectorAll("source").forEach((source) => {
    const format = source.type === "image/avif" ? toAvif : toWebp;
    source.srcset = source.media ? format(mob) : `${format(mob)} 720w, ${format(src)} 1440w`;
  });
  if (img) {
    img.srcset = `${mob} 720w, ${src} 1440w`;
    img.src = src;
    img.alt = alt;
  }
}

export function initCoordinatesPage() {
  const root = document.getElementById("coordinates");
  const dataEl = document.getElementById("coord-data");
  if (!root || !dataEl?.textContent) return;

  const payload = JSON.parse(dataEl.textContent) as CoordPayload;
  const cities = payload.cities;
  const flatLandmarks = cities.flatMap((city) => city.landmarks.map((landmark) => ({ city, landmark })));

  const compact = window.matchMedia("(max-width: 960px)");
  const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = root.querySelector<HTMLCanvasElement>(".season-canvas");
  let atmosphere: SeasonAtmosphereHandle | null = null;
  let loadingAtmosphere = false;

  const headingContext = document.getElementById("coord-heading-context");
  const indexLinks = root.querySelectorAll<HTMLAnchorElement>(".coord-index a");
  const languageLinks = document.querySelectorAll<HTMLAnchorElement>("[data-lang-toggle]");
  const copyLink = root.querySelector<HTMLButtonElement>("#coord-copy-link");
  const copyLabel = copyLink?.querySelector("span");
  const prevLink = root.querySelector<HTMLAnchorElement>("#coord-prev");
  const nextLink = root.querySelector<HTMLAnchorElement>("#coord-next");
  const cityTitle = document.getElementById("coord-city-title");
  const cityPeriod = document.getElementById("coord-city-period");
  const cityGps = document.getElementById("coord-city-gps");
  const cityInscription = document.getElementById("coord-city-inscription");
  const cityNote = document.getElementById("coord-city-note");
  const prevPic = document.getElementById("coord-feature-prev") as HTMLPictureElement | null;
  const currentPic = document.getElementById("coord-feature-current") as HTMLPictureElement | null;
  const lmName = document.getElementById("coord-lm-name");
  const lmDesc = document.getElementById("coord-lm-desc");
  const rows = root.querySelectorAll<HTMLLIElement>(".landmark-row");
  const counter = document.getElementById("coord-counter");
  const season = document.getElementById("coord-season");
  const mapToggle = document.getElementById("coord-map-toggle");
  const map = root.querySelector<SVGSVGElement>(".coord-map-svg");

  const playBtn = document.getElementById("coord-play-btn") as HTMLButtonElement | null;
  const playIcon = document.getElementById("coord-play-icon");
  const pauseIcon = document.getElementById("coord-pause-icon");
  const playLabel = document.getElementById("coord-play-label");
  const progressTrack = document.getElementById("coord-progress-track");
  const viewport = document.getElementById("coord-map-viewport");
  const planeGroup = document.getElementById("coord-paper-plane");
  const xhairH = document.getElementById("coord-xhair-h");
  const xhairV = document.getElementById("coord-xhair-v");
  const legGroups = Array.from(root.querySelectorAll<SVGGElement>(".map-leg"));
  const mapPins = Array.from(root.querySelectorAll<HTMLAnchorElement>(".map-pin"));
  const seqTabs = Array.from(root.querySelectorAll<HTMLAnchorElement>(".coord-map-sequence__btn"));
  const filmVideo = root.querySelector<HTMLVideoElement>("#coord-film-video");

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
  const featureBtn = document.getElementById("coord-feature-btn");
  const posterBtn = document.getElementById("coord-poster-btn");

  let currentRoute = payload.initial;
  const initial = coordinateSelection(cities, currentRoute);
  let activeCityIdx = cities.indexOf(initial.city);
  let activeLandmark = initial.landmark;
  let tourHasHistory = false;
  let activePic: HTMLPictureElement | null = currentPic;
  let standbyPic: HTMLPictureElement | null = prevPic;
  let displayedLandmarkId = activeLandmark.id;
  let featureSeq = 0;
  let isPlaying = false;
  let tourLegToIndex: number | null = null;
  let pausedAt: number | null = null;
  let elapsed = 0;
  let completed = false;
  const upcoming = prevPic?.cloneNode(true) as HTMLPictureElement;
  const { starts: cityStarts, ends: cityEnds, total: T_TOTAL } = coordinateTourTiming(cities);
  const [T_YZ_HOLD, T_NJ_HOLD, T_BJ_HOLD, T_SZ_HOLD] = cityEnds;
  const [, T_LEG1_END, T_LEG2_END, T_LEG3_END] = cityStarts;
  let tourRafId: number | null = null;
  let lightboxOpen = false;
  let lightboxPoster = false;
  let prevBodyOverflow = "";
  let lightboxOpener: HTMLElement | null = null;
  let touchStart: { x: number; y: number } | null = null;

  const atmospherePaused = () => motionMq.matches || lightboxOpen || pausedAt !== null ||
    (filmVideo?.hidden === false && !isPlaying) || (compact.matches && !isPlaying);
  const syncAtmosphere = () => {
    const paused = atmospherePaused();
    atmosphere?.setPaused(paused);
    if (paused || !canvas || atmosphere || loadingAtmosphere) return;
    loadingAtmosphere = true;
    void import("@/lib/season-atmosphere").then(({ createSeasonAtmosphere }) => {
      if (!atmospherePaused()) atmosphere = createSeasonAtmosphere(canvas, cities[activeCityIdx].id);
    }).catch(() => {}).finally(() => { loadingAtmosphere = false; });
  };
  compact.addEventListener("change", syncAtmosphere);
  motionMq.addEventListener("change", syncAtmosphere);
  if (document.readyState === "complete") syncAtmosphere();
  else window.addEventListener("load", syncAtmosphere, { once: true });

  const getCity = () => cities[activeCityIdx] ?? cities[0];
  const getFlatIdx = () =>
    Math.max(
      0,
      flatLandmarks.findIndex((item) => item.landmark.id === activeLandmark.id)
    );

  const applyCamera = (scale: number, tx: number, ty: number) => {
    if (viewport) {
      viewport.style.transform = `scale(${scale.toFixed(3)}) translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%)`;
    }
  };

  const applyPlane = (x: number, y: number, angle: number, opacity: number) => {
    if (!planeGroup) return;
    if (opacity <= 0) {
      planeGroup.setAttribute("opacity", "0");
      return;
    }
    planeGroup.setAttribute("transform", `translate(${x} ${y}) rotate(${angle})`);
    planeGroup.setAttribute("opacity", opacity.toFixed(3));
  };

  const applyProgress = (ratio: number) => {
    const percent = String(Math.round(ratio * 100));
    if (progressTrack?.getAttribute("aria-valuenow") !== percent) {
      progressTrack?.setAttribute("aria-valuenow", percent);
    }
    progressTrack?.style.setProperty("--progress", `${(ratio * 100).toFixed(2)}%`);
  };

  const syncPlayUi = () => {
    if (playBtn) {
      playBtn.classList.toggle("is-playing", isPlaying);
      playBtn.setAttribute("aria-pressed", String(isPlaying));
    }
    playIcon?.toggleAttribute("hidden", isPlaying);
    pauseIcon?.toggleAttribute("hidden", !isPlaying);
    if (playLabel) playLabel.textContent = isPlaying ? payload.labels.pause
      : pausedAt !== null ? payload.labels.resume : payload.labels.play;
    root.classList.toggle("is-playing", isPlaying);
    root.classList.toggle("is-paused", pausedAt !== null);
    viewport?.classList.toggle("is-touring", isPlaying || pausedAt !== null);
    syncAtmosphere();
    if (pausedAt !== null) map?.pauseAnimations();
    else map?.unpauseAnimations();
  };

  const applyCrosshair = (x: number, y: number) => {
    if (xhairH) {
      xhairH.setAttribute("y1", y.toFixed(2));
      xhairH.setAttribute("y2", y.toFixed(2));
    }
    if (xhairV) {
      xhairV.setAttribute("x1", x.toFixed(2));
      xhairV.setAttribute("x2", x.toFixed(2));
    }
  };

  const syncMapState = () => {
    const city = getCity();
    if (tourLegToIndex === null) {
      applyCrosshair(city.mapX, city.mapY);
    }
    legGroups.forEach((group, idx) => {
      const leg = ROUTE_LEGS[idx];
      if (!leg) return;
      const state =
        tourLegToIndex !== null
          ? leg.toIndex === tourLegToIndex
            ? "active"
            : leg.toIndex < tourLegToIndex
              ? "traveled"
              : "upcoming"
          : activeCityIdx === 0 && !isPlaying
            ? "overview"
            : leg.toIndex === activeCityIdx
              ? "active"
              : leg.toIndex < activeCityIdx
                ? "traveled"
                : "upcoming";
      group.setAttribute("class", `map-leg map-leg--${state}`);
    });
    mapPins.forEach((pin) => {
      const active = pin.dataset.city === city.id;
      pin.classList.toggle("is-active", active);
      pin.setAttribute("aria-current", active ? "location" : "false");
    });
    seqTabs.forEach((tab, idx) => {
      const active = idx === activeCityIdx;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-current", active ? "location" : "false");
    });
  };

  const selectedTime = () => cityStarts[activeCityIdx] + getCity().landmarks.indexOf(activeLandmark) * LM_MS;

  // Reuse the browser's picture selection, including the page's sizes and format fallback.
  const prepareNext = () => {
    const next = flatLandmarks[getFlatIdx() + 1]?.landmark;
    if (upcoming && next) setResponsivePicture(upcoming, next.image, next.alt);
  };

  const renderLandmarkList = () => {
    const index = getFlatIdx();
    if (counter) counter.textContent = `${String(index + 1).padStart(2, "0")} / ${flatLandmarks.length}`;
    rows.forEach((row, idx) => {
      row.hidden = flatLandmarks[idx].city !== getCity();
      row.classList.toggle("is-selected", idx === index);
      row.querySelector("a")?.setAttribute("aria-current", idx === index ? "location" : "false");
    });
    const adjacentPath = (delta: number) => {
      const { city, landmark } = flatLandmarks[(index + delta + flatLandmarks.length) % flatLandmarks.length];
      return coordinatePath({ city: city.id, landmark: landmark.slug }, payload.meta.lang);
    };
    if (prevLink) prevLink.href = adjacentPath(-1);
    if (nextLink) nextLink.href = adjacentPath(1);
    if (isPlaying) prepareNext();
    else applyProgress(selectedTime() / T_TOTAL);
  };

  const syncCityHeader = () => {
    const city = getCity();
    root.dataset.season = city.id;
    if (cityTitle) cityTitle.textContent = city.shortLabel;
    if (season) season.textContent = city.season;
    if (cityPeriod) cityPeriod.textContent = city.period;
    if (cityGps) cityGps.textContent = city.coordsLabel;
    if (cityInscription) cityInscription.textContent = city.inscription;
    if (cityNote) cityNote.textContent = city.note;
    atmosphere?.setSeason(city.id);
  };

  const syncLandmarkFeature = () => {
    const target = activeLandmark;
    renderLandmarkList();
    if (!activePic || !standbyPic) {
      if (lmName) lmName.textContent = target.name;
      if (lmDesc) lmDesc.textContent = target.caption;
      return;
    }
    const seq = ++featureSeq;
    if (displayedLandmarkId === target.id) return;

    const incomingPic = standbyPic;
    const outgoingPic = activePic;
    const incomingImg = incomingPic.querySelector<HTMLImageElement>("img");
    const outgoingImg = outgoingPic.querySelector<HTMLImageElement>("img");
    if (!incomingImg || !outgoingImg) return;

    incomingPic.hidden = false;
    incomingImg.className = "landmark-feature__img landmark-feature__img--preparing";
    setResponsivePicture(incomingPic, target.image, target.alt);

    incomingImg.decode().catch(() => {}).then(() => {
      if (seq !== featureSeq || !incomingImg.naturalWidth) return;
      outgoingImg.className = "landmark-feature__img landmark-feature__img--under";
      outgoingImg.setAttribute("aria-hidden", "true");
      void incomingImg.offsetWidth;
      incomingImg.removeAttribute("aria-hidden");
      incomingImg.className = "landmark-feature__img landmark-feature__img--current";
      activePic = incomingPic;
      standbyPic = outgoingPic;
      displayedLandmarkId = target.id;
      if (lmName) lmName.textContent = target.name;
      if (lmDesc) lmDesc.textContent = target.caption;
    });
  };

  const syncLanguageLinks = () => {
    languageLinks.forEach((link) => {
      const lang = link.dataset.targetLang === "en" ? "en" : "zh";
      link.href = coordinatePath(currentRoute, lang) + location.search + location.hash;
    });
  };

  const syncLocation = (route: CoordinateRoute, mode: "push" | "replace" | "none", hash = "") => {
    const previousPath = coordinatePath(currentRoute, payload.meta.lang);
    const path = coordinatePath(route, payload.meta.lang);
    currentRoute = route;
    if (mode !== "none") {
      const url = new URL(location.href);
      url.pathname = path;
      url.searchParams.delete("city");
      url.searchParams.delete("landmark");
      url.hash = hash;
      if (url.href !== location.href) history[mode === "push" ? "pushState" : "replaceState"](null, "", url);
    }
    if (path !== previousPath) {
      if (headingContext) {
        headingContext.textContent = route.landmark ? `${getCity().shortLabel} / ${activeLandmark.name}` : route.city ? getCity().title : "";
        headingContext.hidden = !route.city;
      }
      indexLinks.forEach((link) => link.setAttribute("aria-current", link.pathname === path ? "page" : "false"));
      if (copyLabel && copyLink) copyLabel.textContent = copyLink.dataset.label ?? "";
      // Direct visits have complete static metadata; load its updater only after navigation.
      void import("@/lib/coordinates-meta").then(({ updateCoordinatesMeta }) => {
        if (location.pathname === path) updateCoordinatesMeta(payload, route);
      }).catch(() => {});
    }
    syncLanguageLinks();
  };

  const selectRoute = (route: CoordinateRoute, mode: "push" | "replace" | "none" = "push", hash = "") => {
    stopTour();
    if (filmVideo && !filmVideo.paused) filmVideo.pause();
    const { city, landmark } = coordinateSelection(cities, route);
    activeCityIdx = cities.indexOf(city);
    activeLandmark = landmark;
    syncCityHeader();
    syncLandmarkFeature();
    syncMapState();
    syncLocation(route, mode, hash);
    if (lightboxOpen) syncLightboxContent();
  };

  const syncTourLocation = () => {
    const route = { city: getCity().id, landmark: activeLandmark.slug };
    if (coordinatePath(route, payload.meta.lang) === location.pathname && !location.hash) return;
    syncLocation(route, tourHasHistory ? "replace" : "push");
    tourHasHistory = true;
  };

  const stopTour = (atEnd = false) => {
    if (tourRafId !== null) window.cancelAnimationFrame(tourRafId);
    tourRafId = null;
    isPlaying = false;
    pausedAt = null;
    completed = atEnd;
    tourLegToIndex = null;
    syncPlayUi();
    applyPlane(0, 0, 0, 0);
    applyCamera(1, 0, 0);
    syncMapState();
  };

  const pauseTour = () => {
    if (!isPlaying) return;
    if (tourRafId !== null) window.cancelAnimationFrame(tourRafId);
    tourRafId = null;
    pausedAt = elapsed;
    isPlaying = false;
    syncPlayUi();
  };

  const startTour = () => {
    if (filmVideo && !filmVideo.paused) filmVideo.pause();
    const [yz, nj, bj, sz] = cities;
    const [leg1, leg2, leg3] = ROUTE_LEGS;
    const leg1Start = sampleQuad(leg1.p0, leg1.p1, leg1.p2, 0);
    const leg1End = sampleQuad(leg1.p0, leg1.p1, leg1.p2, 1);
    const leg2Start = sampleQuad(leg2.p0, leg2.p1, leg2.p2, 0);
    const leg2End = sampleQuad(leg2.p0, leg2.p1, leg2.p2, 1);
    const leg3Start = sampleQuad(leg3.p0, leg3.p1, leg3.p2, 0);
    const leg3End = sampleQuad(leg3.p0, leg3.p1, leg3.p2, 1);

    if (pausedAt === null) tourHasHistory = false;
    elapsed = pausedAt ?? (completed ? 0 : selectedTime());
    const startMs = performance.now() - elapsed;
    pausedAt = null;
    completed = false;
    isPlaying = true;
    syncPlayUi();
    syncMapState();

    const setTourLeg = (next: number | null) => {
      if (tourLegToIndex === next) return;
      tourLegToIndex = next;
      syncMapState();
    };

    const showTourLandmark = (cityIdx: number, rawIdx: number) => {
      const city = cities[cityIdx];
      const clamped = Math.max(0, Math.min(city.landmarks.length - 1, rawIdx));
      const nextLm = city.landmarks[clamped];
      if (activeCityIdx !== cityIdx) {
        activeCityIdx = cityIdx;
        syncCityHeader();
        syncMapState();
      }
      if (activeLandmark.id !== nextLm.id) {
        activeLandmark = nextLm;
        syncLandmarkFeature();
        syncTourLocation();
      }
    };

    if (elapsed === 0 && getFlatIdx() !== 0) showTourLandmark(0, 0);
    else prepareNext();
    syncTourLocation();

    const ZOOM_ARRIVE = 1.42;
    const ZOOM_DEPART = 1.46;

    const cycle = (cityIdx: number, elapsed: number, start: number, end: number) => {
      const ratio = Math.min(0.999, Math.max(0, (elapsed - start) / (end - start)));
      showTourLandmark(cityIdx, Math.floor(ratio * cities[cityIdx].landmarks.length));
    };

    const tick = (now: number) => {
      elapsed = Math.max(elapsed, now - startMs);
      if (elapsed >= T_TOTAL) {
        showTourLandmark(3, sz.landmarks.length - 1);
        applyProgress(1);
        stopTour(true);
        return;
      }

      applyProgress(elapsed / T_TOTAL);

      if (motionMq.matches || (compact.matches && !root.classList.contains("map-open"))) {
        const cityIdx = cityStarts.findLastIndex((start) => elapsed >= start);
        showTourLandmark(cityIdx, Math.floor((elapsed - cityStarts[cityIdx]) / LM_MS));
      } else if (elapsed < T_YZ_HOLD) {
        setTourLeg(null);
        cycle(0, elapsed, 0, T_YZ_HOLD);
        const intro = easeInOutCubic(Math.min(1, elapsed / 950));
        const drift = elapsed > 950 ? (elapsed - 950) / Math.max(1, T_YZ_HOLD - 950) : 0;
        const scale = elapsed <= 950 ? lerp(1, ZOOM_ARRIVE, intro) : lerp(ZOOM_ARRIVE, ZOOM_DEPART, drift);
        applyPlane(leg1Start.x, leg1Start.y, leg1Start.angle, intro);
        const cam = clampCamera(yz.pctX, yz.pctY, scale);
        applyCamera(cam.scale, cam.tx, cam.ty);
      } else if (elapsed < T_LEG1_END) {
        setTourLeg(1);
        const raw = (elapsed - T_YZ_HOLD) / (T_LEG1_END - T_YZ_HOLD);
        const progress = easeInOutCubic(raw);
        const pt = sampleQuad(leg1.p0, leg1.p1, leg1.p2, progress);
        const scale = lerp(ZOOM_DEPART, ZOOM_ARRIVE, progress) - Math.sin(raw * Math.PI) * 0.12;
        applyPlane(pt.x, pt.y, pt.angle, 1);
        applyCrosshair(pt.x, pt.y);
        const cam = clampCamera((pt.x / 800) * 100, (pt.y / 920) * 100, scale);
        applyCamera(cam.scale, cam.tx, cam.ty);
      } else if (elapsed < T_NJ_HOLD) {
        setTourLeg(null);
        cycle(1, elapsed, T_LEG1_END, T_NJ_HOLD);
        const holdElapsed = elapsed - T_LEG1_END;
        const holdRatio = holdElapsed / (T_NJ_HOLD - T_LEG1_END);
        const turnT = easeInOutCubic(Math.min(1, holdElapsed / 650));
        const angle = lerpAngle(leg1End.angle, leg2Start.angle, turnT);
        applyPlane(leg2Start.x, leg2Start.y, angle, 1);
        const cam = clampCamera(nj.pctX, nj.pctY, lerp(ZOOM_ARRIVE, ZOOM_DEPART, holdRatio));
        applyCamera(cam.scale, cam.tx, cam.ty);
      } else if (elapsed < T_LEG2_END) {
        setTourLeg(2);
        const raw = (elapsed - T_NJ_HOLD) / (T_LEG2_END - T_NJ_HOLD);
        const progress = easeInOutCubic(raw);
        const pt = sampleQuad(leg2.p0, leg2.p1, leg2.p2, progress);
        const scale = lerp(ZOOM_DEPART, ZOOM_ARRIVE, progress) - Math.sin(raw * Math.PI) * 0.28;
        applyPlane(pt.x, pt.y, pt.angle, 1);
        applyCrosshair(pt.x, pt.y);
        const cam = clampCamera((pt.x / 800) * 100, (pt.y / 920) * 100, scale);
        applyCamera(cam.scale, cam.tx, cam.ty);
      } else if (elapsed < T_BJ_HOLD) {
        setTourLeg(null);
        cycle(2, elapsed, T_LEG2_END, T_BJ_HOLD);
        const holdElapsed = elapsed - T_LEG2_END;
        const holdRatio = holdElapsed / (T_BJ_HOLD - T_LEG2_END);
        const turnT = easeInOutCubic(Math.min(1, holdElapsed / 750));
        const angle = lerpAngle(leg2End.angle, leg3Start.angle, turnT);
        applyPlane(leg3Start.x, leg3Start.y, angle, 1);
        const cam = clampCamera(bj.pctX, bj.pctY, lerp(ZOOM_ARRIVE, ZOOM_DEPART, holdRatio));
        applyCamera(cam.scale, cam.tx, cam.ty);
      } else if (elapsed < T_LEG3_END) {
        setTourLeg(3);
        const raw = (elapsed - T_BJ_HOLD) / (T_LEG3_END - T_BJ_HOLD);
        const progress = easeInOutCubic(raw);
        const pt = sampleQuad(leg3.p0, leg3.p1, leg3.p2, progress);
        const scale = lerp(ZOOM_DEPART, ZOOM_ARRIVE, progress) - Math.sin(raw * Math.PI) * 0.28;
        applyPlane(pt.x, pt.y, pt.angle, 1);
        applyCrosshair(pt.x, pt.y);
        const cam = clampCamera((pt.x / 800) * 100, (pt.y / 920) * 100, scale);
        applyCamera(cam.scale, cam.tx, cam.ty);
      } else if (elapsed < T_SZ_HOLD) {
        setTourLeg(null);
        cycle(3, elapsed, T_LEG3_END, T_SZ_HOLD);
        const holdElapsed = elapsed - T_LEG3_END;
        const holdRatio = holdElapsed / (T_SZ_HOLD - T_LEG3_END);
        const fade = Math.max(0, 1 - holdElapsed / 900);
        applyPlane(leg3End.x, leg3End.y, leg3End.angle, fade);
        const cam = clampCamera(sz.pctX, sz.pctY, lerp(ZOOM_ARRIVE, ZOOM_DEPART, holdRatio));
        applyCamera(cam.scale, cam.tx, cam.ty);
      } else {
        setTourLeg(null);
        const p = easeInOutCubic((elapsed - T_SZ_HOLD) / (T_TOTAL - T_SZ_HOLD));
        applyPlane(0, 0, 0, 0);
        const cam = clampCamera(sz.pctX, sz.pctY, lerp(ZOOM_DEPART, 1, p));
        applyCamera(cam.scale, cam.tx, cam.ty);
      }

      tourRafId = window.requestAnimationFrame(tick);
    };

    tourRafId = window.requestAnimationFrame(tick);
  };

  const syncLightboxContent = () => {
    const city = getCity();
    if (lightbox) {
      lightbox.setAttribute("aria-label", lightboxPoster ? payload.labels.filmTitle : activeLandmark.name);
    }
    if (lbCity) lbCity.textContent = lightboxPoster ? payload.labels.heading : city.title;
    if (lbGps) lbGps.textContent = lightboxPoster ? payload.labels.routeText : city.coordsLabel;
    if (lbCounter) {
      lbCounter.hidden = lightboxPoster;
      lbCounter.textContent = `${String(getFlatIdx() + 1).padStart(2, "0")} / ${flatLandmarks.length}`;
    }
    lbStage?.classList.toggle("lightbox__stage--single", lightboxPoster);
    if (lbPrev) lbPrev.hidden = lightboxPoster;
    if (lbNext) lbNext.hidden = lightboxPoster;

    const imgSrc = lightboxPoster ? POSTER_IMG : activeLandmark.image;
    if (lbPic) {
      const avif = lbPic.querySelector<HTMLSourceElement>('source[type="image/avif"]');
      const webp = lbPic.querySelector<HTMLSourceElement>('source[type="image/webp"]');
      const img = lbPic.querySelector<HTMLImageElement>("img");
      if (avif) avif.srcset = toAvif(imgSrc);
      if (webp) webp.srcset = toWebp(imgSrc);
      if (img) {
        img.src = imgSrc;
        img.alt = lightboxPoster ? payload.labels.posterAlt : activeLandmark.alt;
      }
    }
    if (lbTitle) lbTitle.textContent = lightboxPoster ? payload.labels.filmTitle : activeLandmark.name;
    if (lbDesc) lbDesc.textContent = lightboxPoster ? payload.labels.filmMeta : activeLandmark.caption;
    if (lbQuote) {
      lbQuote.hidden = lightboxPoster;
      lbQuote.textContent = city.inscription;
    }
  };

  const openLightbox = (poster: boolean) => {
    pauseTour();
    if (filmVideo && !filmVideo.paused) filmVideo.pause();
    if (!lightbox) return;
    lightboxOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lightboxPoster = poster;
    lightboxOpen = true;
    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    syncAtmosphere();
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
    syncAtmosphere();
    if (lightboxOpener?.isConnected) {
      const opener = lightboxOpener;
      lightboxOpener = null;
      opener.focus({ preventScroll: true });
    }
  };

  const step = (delta: number) => {
    const item = flatLandmarks[(getFlatIdx() + delta + flatLandmarks.length) % flatLandmarks.length];
    selectRoute({ city: item.city.id, landmark: item.landmark.slug });
  };

  // Bind controls
  playBtn?.addEventListener("click", () => (isPlaying ? pauseTour() : startTour()));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseTour();
      if (filmVideo && !filmVideo.paused) filmVideo.pause();
    }
  });
  mapToggle?.addEventListener("click", () => {
    const open = root.classList.toggle("map-open");
    mapToggle.setAttribute("aria-expanded", String(open));
  });
  featureBtn?.addEventListener("click", () => openLightbox(false));
  posterBtn?.addEventListener("click", () => openLightbox(true));
  lbClose?.addEventListener("click", closeLightbox);
  lbPrev?.addEventListener("click", () => step(-1));
  lbNext?.addEventListener("click", () => step(1));

  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox?.addEventListener("touchstart", (event) => {
    if (lightboxPoster || event.touches.length !== 1) return;
    touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  });
  lightbox?.addEventListener("touchend", (event) => {
    if (lightboxPoster || !touchStart || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      step(dx < 0 ? 1 : -1);
    }
  });

  root.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-coordinate-route]") : null;
    if (!link) return;
    event.preventDefault();
    const url = new URL(link.href);
    selectRoute(coordinateRouteFromUrl(cities, url), "push", url.hash);
    if (root.classList.contains("map-open") && link.classList.contains("map-pin")) {
      mapToggle?.click();
      mapToggle?.focus({ preventScroll: true });
    }
    if (link.hasAttribute("data-coordinate-scroll")) {
      root.scrollIntoView({ behavior: motionMq.matches ? "auto" : "smooth" });
      seqTabs[activeCityIdx]?.focus({ preventScroll: true });
    }
  });

  // Preserve the city's keyboard arrow navigation alongside native link behavior.
  seqTabs.forEach((tab, idx) => {
    tab.addEventListener("keydown", (event) => {
      let nextIdx: number | null = null;
      if (event.key === "ArrowRight") nextIdx = (idx + 1) % cities.length;
      else if (event.key === "ArrowLeft") nextIdx = (idx - 1 + cities.length) % cities.length;
      else if (event.key === "Home") nextIdx = 0;
      else if (event.key === "End") nextIdx = cities.length - 1;
      if (nextIdx !== null) {
        event.preventDefault();
        selectRoute({ city: cities[nextIdx].id });
        seqTabs[nextIdx]?.focus();
      }
    });
  });

  if (copyLink && copyLabel && navigator.clipboard?.writeText) {
    copyLink.disabled = false;
    copyLink.addEventListener("click", async () => {
      const path = coordinatePath({ city: getCity().id, landmark: activeLandmark.slug }, payload.meta.lang);
      try {
        await navigator.clipboard.writeText(new URL(path, location.origin).href);
        copyLabel.textContent = copyLink.dataset.copied ?? "";
      } catch {
        copyLabel.textContent = copyLink.dataset.failed ?? "";
      }
    });
  }

  const film = document.getElementById("film");
  if (film && filmVideo) {
    let ready = false;
    let loading: Promise<void> | undefined;
    const load = () => loading ??= import("@/lib/coordinates-film-controller").then(({ initCoordinatesFilm }) => {
      initCoordinatesFilm(root, filmVideo, pauseTour, syncAtmosphere);
      ready = true;
    }).catch(() => {
      loading = undefined;
      const error = document.getElementById("coord-film-error");
      if (error) error.hidden = false;
    });
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        void load();
      }
    }, { rootMargin: "400px" });
    observer.observe(film);
    film.addEventListener("focusin", () => { void load(); }, { once: true });
    // Replay an early activation if the controls are still being initialized.
    film.addEventListener("click", (event) => {
      if (ready || !(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>("#coord-film-play, [data-film-time]");
      if (!button) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      void load().then(() => { if (ready) button.click(); });
    }, true);
    film.addEventListener("change", (event) => {
      if (ready || !(event.target instanceof HTMLInputElement) || event.target.id !== "coord-film-seek") return;
      const seek = event.target;
      const value = seek.value;
      event.stopImmediatePropagation();
      void load().then(() => { if (ready) { seek.value = value; seek.dispatchEvent(new Event("change", { bubbles: true })); } });
    }, true);
  }

  window.addEventListener("keydown", (event) => {
    if (!lightboxOpen || !lightbox) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (!lightboxPoster && event.key === "ArrowRight") {
      step(1);
    } else if (!lightboxPoster && event.key === "ArrowLeft") {
      step(-1);
    } else if (event.key === "Tab") {
      const focusables = Array.from(
        lightbox.querySelectorAll<HTMLElement>('button:not([hidden]), [href], [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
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

  const url = new URL(location.href);
  const route = coordinateRouteFromUrl(cities, url);
  if (url.searchParams.has("city") || url.searchParams.has("landmark")) {
    selectRoute(route, "replace", url.hash);
  } else syncLanguageLinks();
  window.addEventListener("hashchange", syncLanguageLinks);
  window.addEventListener("popstate", () => {
    const route = coordinateRouteFromUrl(cities, new URL(location.href));
    if (coordinatePath(route, payload.meta.lang) !== coordinatePath(currentRoute, payload.meta.lang)) selectRoute(route, "none");
    else syncLanguageLinks();
  });

  // Hide SMIL flowing arrows when reduced motion is enabled
  const syncReducedMotion = (matches: boolean) => {
    root.querySelectorAll<SVGGElement>(".map-flow-arrow").forEach((el) => {
      el.style.display = matches ? "none" : "";
    });
  };
  if (motionMq) {
    syncReducedMotion(motionMq.matches);
    motionMq.addEventListener?.("change", (event) => syncReducedMotion(event.matches));
  }
}
