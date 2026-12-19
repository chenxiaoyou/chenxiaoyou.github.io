import { createSeasonAtmosphere } from "@/lib/season-atmosphere";
import { prefersReducedMotion } from "@/lib/theme";

type Point = readonly [number, number];

type LandmarkPayload = {
  id: string;
  image: string;
  name: string;
  caption: string;
  alt: string;
};

type CityPayload = {
  id: "yangzhou" | "nanjing" | "beijing" | "suzhou";
  tab: string;
  title: string;
  period: string;
  coordsLabel: string;
  inscription: string;
  note: string;
  mapX: number;
  mapY: number;
  pctX: number;
  pctY: number;
  shortLabel: string;
  landmarks: LandmarkPayload[];
};

type CoordPayload = {
  cities: CityPayload[];
  labels: {
    play: string;
    pause: string;
    heading: string;
    filmTitle: string;
    filmMeta: string;
    posterAlt: string;
    routeText: string;
  };
};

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

const POSTER_IMG = "/assets/coordinates/poster.jpg";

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
const thumbUrl = (src: string) => src.replace("/assets/coordinates/", "/assets/coordinates/thumbs/");
const toWebp = (src: string) => src.replace(/\.jpe?g$/i, ".webp");
const toAvif = (src: string) => src.replace(/\.jpe?g$/i, ".avif");

let avifSupportPromise: Promise<boolean> | null = null;
function supportsAvif(): Promise<boolean> {
  if (!avifSupportPromise) {
    avifSupportPromise = new Promise((resolve) => {
      const img = new window.Image();
      img.onload = () => resolve(img.width > 0);
      img.onerror = () => resolve(false);
      img.src =
        "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=";
    });
  }
  return avifSupportPromise;
}

function setResponsivePicture(picture: HTMLPictureElement, src: string, alt: string) {
  const avifSrc = picture.querySelector<HTMLSourceElement>('source[type="image/avif"]');
  const webpSrc = picture.querySelector<HTMLSourceElement>('source[type="image/webp"]');
  const img = picture.querySelector<HTMLImageElement>("img");
  const mob = mobileUrl(src);
  if (avifSrc) avifSrc.srcset = `${toAvif(mob)} 720w, ${toAvif(src)} 1440w`;
  if (webpSrc) webpSrc.srcset = `${toWebp(mob)} 720w, ${toWebp(src)} 1440w`;
  if (img) {
    img.srcset = `${mob} 720w, ${src} 1440w`;
    img.src = src;
    img.alt = alt;
  }
}

function waitPictureReady(img: HTMLImageElement, prevCurrentSrc: string): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      img.removeEventListener("load", finish);
      img.removeEventListener("error", finish);
      window.clearTimeout(timer);
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    const timer = window.setTimeout(finish, 1200);
    img.addEventListener("load", finish, { once: true });
    img.addEventListener("error", finish, { once: true });
    queueMicrotask(() => {
      if (img.complete && img.naturalWidth > 0 && img.currentSrc && img.currentSrc !== prevCurrentSrc) {
        finish();
      }
    });
  });
}

export function initCoordinatesPage() {
  const root = document.getElementById("coordinates");
  const dataEl = document.getElementById("coord-data");
  if (!root || !dataEl?.textContent) return;

  const payload = JSON.parse(dataEl.textContent) as CoordPayload;
  const cities = payload.cities;
  const flatLandmarks = cities.flatMap((city) => city.landmarks.map((landmark) => ({ city, landmark })));

  const canvas = root.querySelector<HTMLCanvasElement>(".season-canvas");
  const atmosphere = canvas ? createSeasonAtmosphere(canvas, cities[0].id) : null;

  const panel = document.getElementById("coordinate-panel");
  const cityTitle = document.getElementById("coord-city-title");
  const cityPeriod = document.getElementById("coord-city-period");
  const cityGps = document.getElementById("coord-city-gps");
  const cityInscription = document.getElementById("coord-city-inscription");
  const cityNote = document.getElementById("coord-city-note");
  const prevPic = document.getElementById("coord-feature-prev") as HTMLPictureElement | null;
  const currentPic = document.getElementById("coord-feature-current") as HTMLPictureElement | null;
  const lmName = document.getElementById("coord-lm-name");
  const lmDesc = document.getElementById("coord-lm-desc");
  const lmList = document.getElementById("coord-landmark-list");

  const playBtn = document.getElementById("coord-play-btn") as HTMLButtonElement | null;
  const playIcon = document.getElementById("coord-play-icon");
  const pauseIcon = document.getElementById("coord-pause-icon");
  const playLabel = document.getElementById("coord-play-label");
  const nextCityBtn = document.getElementById("coord-next-city-btn");
  const progressTrack = document.getElementById("coord-progress-track");
  const progressBar = document.getElementById("coord-progress-bar");
  const viewport = document.getElementById("coord-map-viewport");
  const planeGroup = document.getElementById("coord-paper-plane");
  const xhairH = document.getElementById("coord-xhair-h");
  const xhairV = document.getElementById("coord-xhair-v");
  const legGroups = Array.from(root.querySelectorAll<SVGGElement>(".map-leg"));
  const mapPins = Array.from(root.querySelectorAll<HTMLButtonElement>(".map-pin"));
  const seqTabs = Array.from(root.querySelectorAll<HTMLButtonElement>(".coord-map-sequence__btn"));
  const seqArrows = Array.from(root.querySelectorAll<HTMLElement>(".coord-map-sequence__arrow"));
  const stamps = Array.from(root.querySelectorAll<HTMLButtonElement>(".mural__stamp"));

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

  let activeCityIdx = 0;
  let activeLandmark: LandmarkPayload = cities[0].landmarks[0];
  let activePic: HTMLPictureElement | null = currentPic;
  let standbyPic: HTMLPictureElement | null = prevPic;
  let displayedLandmarkId: string = cities[0].landmarks[0].id;
  let featureSeq = 0;
  let renderedListCityId: CityPayload["id"] = cities[0].id;
  if (activePic) activePic.dataset.lmId = displayedLandmarkId;
  let isPlaying = false;
  let tourLegToIndex: number | null = null;
  let tourPreloaded = false;
  let tourRafId: number | null = null;
  let lightboxOpen = false;
  let lightboxPoster = false;
  let prevBodyOverflow = "";
  let lightboxOpener: HTMLElement | null = null;
  let touchStart: { x: number; y: number } | null = null;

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
    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio)).toFixed(4)})`;
    }
  };

  const syncPlayUi = () => {
    if (playBtn) {
      playBtn.classList.toggle("is-playing", isPlaying);
      playBtn.setAttribute("aria-pressed", String(isPlaying));
    }
    playIcon?.toggleAttribute("hidden", isPlaying);
    pauseIcon?.toggleAttribute("hidden", !isPlaying);
    if (playLabel) playLabel.textContent = isPlaying ? payload.labels.pause : payload.labels.play;
    progressTrack?.classList.toggle("is-active", isPlaying);
    viewport?.classList.toggle("is-touring", isPlaying);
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
      pin.setAttribute("aria-pressed", String(active));
    });
    seqTabs.forEach((tab, idx) => {
      const active = idx === activeCityIdx;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    const arrowLimit = tourLegToIndex !== null ? tourLegToIndex : activeCityIdx;
    seqArrows.forEach((arrow, idx) => {
      const lit = (activeCityIdx === 0 && !isPlaying) || idx + 1 <= arrowLimit;
      arrow.classList.toggle("is-lit", lit);
    });
    stamps.forEach((stamp) => {
      stamp.classList.toggle("is-active", stamp.dataset.city === city.id);
    });
  };

  const renderLandmarkList = () => {
    if (!lmList) return;
    const city = getCity();
    if (renderedListCityId === city.id && lmList.children.length === city.landmarks.length) {
      Array.from(lmList.children).forEach((li, idx) => {
        const lm = city.landmarks[idx];
        const isSelected = lm?.id === activeLandmark.id;
        li.classList.toggle("is-selected", isSelected);
        li.querySelector<HTMLButtonElement>(".landmark-row__trigger")?.setAttribute("aria-pressed", String(isSelected));
      });
      return;
    }
    renderedListCityId = city.id;
    lmList.replaceChildren(
      ...city.landmarks.map((lm) => {
        const isSelected = lm.id === activeLandmark.id;
        const li = document.createElement("li");
        li.className = `landmark-row${isSelected ? " is-selected" : ""}`;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "landmark-row__trigger";
        btn.setAttribute("aria-pressed", String(isSelected));
        btn.addEventListener("click", () => {
          stopTour();
          setLandmark(lm);
        });

        const thumbWrap = document.createElement("span");
        thumbWrap.className = "landmark-row__thumb";
        const pic = document.createElement("picture");
        const tSrc = thumbUrl(lm.image);
        const avif = document.createElement("source");
        avif.type = "image/avif";
        avif.srcset = toAvif(tSrc);
        const webp = document.createElement("source");
        webp.type = "image/webp";
        webp.srcset = toWebp(tSrc);
        const img = document.createElement("img");
        img.src = tSrc;
        img.alt = "";
        img.width = 192;
        img.height = 108;
        img.loading = "eager";
        img.decoding = "async";
        pic.append(avif, webp, img);
        thumbWrap.append(pic);

        const textWrap = document.createElement("span");
        textWrap.className = "landmark-row__text";
        const nameSpan = document.createElement("span");
        nameSpan.className = "landmark-row__name";
        nameSpan.textContent = lm.name;
        const capSpan = document.createElement("span");
        capSpan.className = "landmark-row__cap";
        capSpan.textContent = lm.caption;
        textWrap.append(nameSpan, capSpan);

        btn.append(thumbWrap, textWrap);
        li.append(btn);
        return li;
      })
    );
  };

  const syncCityHeader = () => {
    const city = getCity();
    root.dataset.season = city.id;
    panel?.setAttribute("aria-labelledby", `coord-tab-${city.id}`);
    if (cityTitle) cityTitle.textContent = city.title;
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
    if (displayedLandmarkId === target.id) return;

    const seq = ++featureSeq;
    const incomingPic = standbyPic;
    const outgoingPic = activePic;
    const incomingImg = incomingPic.querySelector<HTMLImageElement>("img");
    const outgoingImg = outgoingPic.querySelector<HTMLImageElement>("img");
    if (!incomingImg || !outgoingImg) return;

    const alreadyLoaded =
      incomingPic.dataset.lmId === target.id && incomingImg.complete && incomingImg.naturalWidth > 0;
    const prevSrc = incomingImg.currentSrc;
    incomingPic.hidden = false;
    incomingImg.className = "landmark-feature__img landmark-feature__img--preparing";
    if (!alreadyLoaded) {
      setResponsivePicture(incomingPic, target.image, target.alt);
      incomingPic.dataset.lmId = target.id;
    } else {
      incomingImg.alt = target.alt;
    }

    const ready = alreadyLoaded
      ? typeof incomingImg.decode === "function"
        ? incomingImg.decode().catch(() => {})
        : Promise.resolve()
      : waitPictureReady(incomingImg, prevSrc);

    ready.then(() => {
      if (seq !== featureSeq) return;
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

  const setLandmark = (next: LandmarkPayload) => {
    if (next.id === activeLandmark.id) return;
    activeLandmark = next;
    syncLandmarkFeature();
  };

  const syncCityUrl = (cityId: CityPayload["id"]) => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get("city") === cityId) return;
      url.searchParams.set("city", cityId);
      window.history.pushState({ city: cityId }, "", url.pathname + url.search + url.hash);
    } catch {}
  };

  const selectCityByIndex = (idx: number, pushHistory = true) => {
    stopTour();
    const safeIdx = ((idx % cities.length) + cities.length) % cities.length;
    const city = cities[safeIdx];
    activeCityIdx = safeIdx;
    syncCityHeader();
    if (city.landmarks[0].id !== activeLandmark.id) {
      activeLandmark = city.landmarks[0];
    }
    syncLandmarkFeature();
    syncMapState();
    if (pushHistory) syncCityUrl(city.id);
  };

  const preloadTourImages = () => {
    if (tourPreloaded) return;
    tourPreloaded = true;
    const slotW = window.innerWidth <= 640 ? window.innerWidth : 720;
    const useMobile = slotW * (window.devicePixelRatio || 1) <= 720;
    supportsAvif().then((hasAvif) => {
      const fmt = hasAvif ? toAvif : toWebp;
      for (const item of flatLandmarks) {
        const base = useMobile ? mobileUrl(item.landmark.image) : item.landmark.image;
        const hero = new window.Image();
        hero.decoding = "async";
        hero.src = fmt(base);
        const thumb = new window.Image();
        thumb.decoding = "async";
        thumb.src = fmt(thumbUrl(item.landmark.image));
      }
    });
  };

  const stopTour = (completed = false) => {
    if (tourRafId !== null) {
      window.cancelAnimationFrame(tourRafId);
      tourRafId = null;
    }
    tourLegToIndex = null;
    if (isPlaying) {
      isPlaying = false;
      syncPlayUi();
    }
    applyPlane(0, 0, 0, 0);
    applyCamera(1, 0, 0);
    if (!completed) {
      applyProgress(0);
    }
    syncMapState();
  };

  const startTour = () => {
    if (prefersReducedMotion()) {
      selectCityByIndex(activeCityIdx + 1);
      return;
    }

    preloadTourImages();

    const [yz, nj, bj, sz] = cities;
    const [leg1, leg2, leg3] = ROUTE_LEGS;
    const leg1Start = sampleQuad(leg1.p0, leg1.p1, leg1.p2, 0);
    const leg1End = sampleQuad(leg1.p0, leg1.p1, leg1.p2, 1);
    const leg2Start = sampleQuad(leg2.p0, leg2.p1, leg2.p2, 0);
    const leg2End = sampleQuad(leg2.p0, leg2.p1, leg2.p2, 1);
    const leg3Start = sampleQuad(leg3.p0, leg3.p1, leg3.p2, 0);
    const leg3End = sampleQuad(leg3.p0, leg3.p1, leg3.p2, 1);

    const startMs = performance.now();
    isPlaying = true;
    tourLegToIndex = null;
    applyProgress(0);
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
      }
    };

    showTourLandmark(0, 0);

    const LM_MS = 1750;
    const ZOOM_ARRIVE = 1.42;
    const ZOOM_DEPART = 1.46;
    const T_YZ_HOLD = yz.landmarks.length * LM_MS;
    const T_LEG1_END = T_YZ_HOLD + 1350;
    const T_NJ_HOLD = T_LEG1_END + nj.landmarks.length * LM_MS;
    const T_LEG2_END = T_NJ_HOLD + 2200;
    const T_BJ_HOLD = T_LEG2_END + bj.landmarks.length * LM_MS;
    const T_LEG3_END = T_BJ_HOLD + 2350;
    const T_SZ_HOLD = T_LEG3_END + sz.landmarks.length * LM_MS;
    const T_TOTAL = T_SZ_HOLD + 1000;

    const cycle = (cityIdx: number, elapsed: number, start: number, end: number) => {
      const ratio = Math.min(0.999, Math.max(0, (elapsed - start) / (end - start)));
      showTourLandmark(cityIdx, Math.floor(ratio * cities[cityIdx].landmarks.length));
    };

    const tick = (now: number) => {
      const elapsed = now - startMs;
      if (elapsed >= T_TOTAL) {
        applyProgress(1);
        stopTour(true);
        return;
      }

      applyProgress(elapsed / T_TOTAL);

      if (elapsed < T_YZ_HOLD) {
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

  const preloadAdjacentLightbox = () => {
    if (!lightboxOpen || lightboxPoster) return;
    const idx = getFlatIdx();
    const prevItem = flatLandmarks[(idx - 1 + flatLandmarks.length) % flatLandmarks.length];
    const nextItem = flatLandmarks[(idx + 1) % flatLandmarks.length];
    supportsAvif().then((hasAvif) => {
      if (!lightboxOpen || lightboxPoster) return;
      for (const item of [prevItem, nextItem]) {
        const img = new window.Image();
        img.src = hasAvif ? toAvif(item.landmark.image) : toWebp(item.landmark.image);
      }
    });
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
    if (lbQuote) lbQuote.textContent = city.inscription;
    preloadAdjacentLightbox();
  };

  const openLightbox = (poster: boolean) => {
    stopTour();
    if (!lightbox) return;
    lightboxOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lightboxPoster = poster;
    lightboxOpen = true;
    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    atmosphere?.setPaused(true);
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
    atmosphere?.setPaused(false);
    if (lightboxOpener?.isConnected) {
      const opener = lightboxOpener;
      lightboxOpener = null;
      window.setTimeout(() => opener.focus(), 0);
    }
  };

  const stepLightbox = (delta: number) => {
    const idx = getFlatIdx();
    const nextItem = flatLandmarks[(idx + delta + flatLandmarks.length) % flatLandmarks.length];
    const nextCityIdx = cities.findIndex((c) => c.id === nextItem.city.id);
    if (nextCityIdx >= 0 && nextCityIdx !== activeCityIdx) {
      activeCityIdx = nextCityIdx;
      syncCityHeader();
      syncMapState();
    }
    activeLandmark = nextItem.landmark;
    syncLandmarkFeature();
    syncLightboxContent();
  };

  // Bind controls
  playBtn?.addEventListener("click", () => (isPlaying ? stopTour() : startTour()));
  playBtn?.addEventListener("pointerenter", preloadTourImages, { once: true });
  playBtn?.addEventListener("focus", preloadTourImages, { once: true });
  window.setTimeout(preloadTourImages, 1500);
  nextCityBtn?.addEventListener("click", () => selectCityByIndex(activeCityIdx + 1));
  featureBtn?.addEventListener("click", () => openLightbox(false));
  posterBtn?.addEventListener("click", () => openLightbox(true));
  lbClose?.addEventListener("click", closeLightbox);
  lbPrev?.addEventListener("click", () => stepLightbox(-1));
  lbNext?.addEventListener("click", () => stepLightbox(1));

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
      stepLightbox(dx < 0 ? 1 : -1);
    }
  });

  mapPins.forEach((pin) => {
    pin.addEventListener("click", () => {
      const idx = cities.findIndex((c) => c.id === pin.dataset.city);
      if (idx >= 0) selectCityByIndex(idx);
    });
  });

  seqTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => selectCityByIndex(idx));
    tab.addEventListener("keydown", (event) => {
      let nextIdx: number | null = null;
      if (event.key === "ArrowRight") nextIdx = (idx + 1) % cities.length;
      else if (event.key === "ArrowLeft") nextIdx = (idx - 1 + cities.length) % cities.length;
      else if (event.key === "Home") nextIdx = 0;
      else if (event.key === "End") nextIdx = cities.length - 1;
      if (nextIdx !== null) {
        event.preventDefault();
        selectCityByIndex(nextIdx);
        seqTabs[nextIdx]?.focus();
      }
    });
  });

  stamps.forEach((stamp) => {
    stamp.addEventListener("click", () => {
      const idx = cities.findIndex((c) => c.id === stamp.dataset.city);
      if (idx >= 0) {
        selectCityByIndex(idx);
        root.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
    });
  });

  // Bind initial SSR landmark rows
  Array.from(root.querySelectorAll<HTMLButtonElement>(".landmark-row__trigger")).forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      const lm = getCity().landmarks[idx];
      if (!lm) return;
      stopTour();
      setLandmark(lm);
    });
  });

  window.addEventListener("keydown", (event) => {
    if (!lightboxOpen || !lightbox) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (!lightboxPoster && event.key === "ArrowRight") {
      stepLightbox(1);
    } else if (!lightboxPoster && event.key === "ArrowLeft") {
      stepLightbox(-1);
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

  const applyCityFromUrl = () => {
    try {
      const cityParam = new URLSearchParams(window.location.search).get("city");
      const idx = cityParam ? cities.findIndex((c) => c.id === cityParam) : 0;
      if (idx >= 0 && idx !== activeCityIdx) {
        selectCityByIndex(idx, false);
      }
    } catch {}
  };

  applyCityFromUrl();
  window.addEventListener("popstate", () => {
    stopTour();
    const cityParam = new URLSearchParams(window.location.search).get("city");
    const idx = cityParam ? cities.findIndex((c) => c.id === cityParam) : 0;
    selectCityByIndex(idx >= 0 ? idx : 0, false);
  });

  // Hide SMIL flowing arrows when reduced motion is enabled
  const motionMq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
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
