import type { SeasonAtmosphereHandle } from "@/lib/season-atmosphere";
import { coordinatePath, coordinateSelection, coordinateRouteFromUrl, coordinateTour, coordinateRouteLegs, sampleQuad, LM_MS,
  type CoordPayload, type CoordinateRoute } from "@/lib/coordinates-routes";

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

export function initCoordinatesPage() {
  const root = document.getElementById("coordinates");
  const dataEl = document.getElementById("coord-data");
  if (!root || !dataEl?.textContent) return;

  const payload = JSON.parse(dataEl.textContent) as CoordPayload;
  const cities = payload.cities;
  const tour = coordinateTour(cities, payload.meta.lang);
  const { flatLandmarks, starts: cityStarts, ends: cityEnds, total: T_TOTAL } = tour;

  const compact = window.matchMedia("(max-width: 960px)");
  const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = root.querySelector<HTMLCanvasElement>(".season-canvas");
  let atmosphereUserPaused = false;
  let atmosphere: SeasonAtmosphereHandle | null = null;
  let loadingAtmosphere = false;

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
  const imageRetry = document.getElementById("coord-image-retry");
  const chapter = root.querySelector<HTMLAnchorElement>("#coord-art-chapter");
  const rows = root.querySelectorAll<HTMLLIElement>(".landmark-row");
  const counter = document.getElementById("coord-counter");
  const season = document.getElementById("coord-season");
  const mapToggle = document.getElementById("coord-map-toggle");
  const atmosphereToggles = Array.from(root.querySelectorAll<HTMLButtonElement>(".coord-atmosphere-toggle"));
  const map = root.querySelector<SVGSVGElement>(".coord-map-svg");

  const playBtn = document.getElementById("coord-play-btn") as HTMLButtonElement | null;
  const playLabel = document.getElementById("coord-play-label");
  const progressTrack = document.getElementById("coord-progress-track");
  const viewport = document.getElementById("coord-map-viewport");
  const planeGroup = document.getElementById("coord-paper-plane");
  const xhairH = document.getElementById("coord-xhair-h");
  const xhairV = document.getElementById("coord-xhair-v");
  const legGroups = Array.from(root.querySelectorAll<SVGGElement>(".map-leg"));
  const mapPins = Array.from(root.querySelectorAll<HTMLAnchorElement>(".map-pin"));
  const seqTabs = Array.from(root.querySelectorAll<HTMLAnchorElement>(".coord-map-sequence .coord-map-sequence__btn"));
  const book = root.querySelector<HTMLElement>(".season-book")!;
  const header = root.querySelector<HTMLElement>(".coordinates-page__head")!;
  const pages = Array.from(root.querySelectorAll<HTMLAnchorElement>(".book-route a"));
  const illustrations = root.querySelectorAll<HTMLImageElement>(".paper-scene");
  const filmVideo = root.querySelector<HTMLVideoElement>("#coord-film-video");

  const featureBtn = document.getElementById("coord-feature-btn");
  const posterBtn = document.getElementById("coord-poster-btn");

  let selection = coordinateSelection(tour, payload.initial);
  let tourHasHistory = false;
  let activePic: HTMLPictureElement | null = currentPic;
  let standbyPic: HTMLPictureElement | null = prevPic;
  let featureSeq = 0;
  let tourState: "idle" | "playing" | "paused" | "ended" = "idle";
  let tourLegToIndex: number | null = null;
  let elapsed = 0;
  const ROUTE_LEGS = coordinateRouteLegs(cities);
  let tourRafId: number | null = null;
  const dialog = root.querySelector<HTMLDialogElement>("#coord-lightbox")!;
  let lightbox: ReturnType<typeof import("@/lib/coordinates-lightbox").initCoordinatesLightbox> | undefined;

  let syncMapMotion: (() => void) | undefined;
  const atmospherePaused = () => atmosphereUserPaused || document.hidden || motionMq.matches || dialog.open || tourState === "paused" ||
    (tourState !== "playing" && (filmVideo?.hidden === false || compact.matches));
  const syncAtmosphere = () => {
    syncMapMotion?.();
    atmosphereToggles.forEach((button) => {
      button.hidden = compact.matches || motionMq.matches;
      button.disabled = button.hidden;
      button.textContent = atmosphereUserPaused ? button.dataset.resume ?? "" : button.dataset.pause ?? "";
      button.setAttribute("aria-pressed", String(atmosphereUserPaused));
    });
    const paused = atmospherePaused();
    atmosphere?.setPaused(paused);
    if (paused || !canvas || atmosphere || loadingAtmosphere) return;
    loadingAtmosphere = true;
    void import("@/lib/season-atmosphere").then(({ createSeasonAtmosphere }) => {
      if (!atmospherePaused()) atmosphere = createSeasonAtmosphere(canvas, selection.city.id);
    }).catch(() => {}).finally(() => { loadingAtmosphere = false; });
  };
  compact.addEventListener("change", syncAtmosphere);
  motionMq.addEventListener("change", syncAtmosphere);
  atmosphereToggles.forEach((button) => button.addEventListener("click", () => {
    atmosphereUserPaused = !atmosphereUserPaused;
    syncAtmosphere();
  }));
  if (document.readyState === "complete") syncAtmosphere();
  else window.addEventListener("load", syncAtmosphere, { once: true });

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
    const playing = tourState === "playing";
    const paused = tourState === "paused";
    if (playBtn) {
      playBtn.setAttribute("aria-pressed", String(playing));
    }
    if (playLabel) playLabel.textContent = playing ? payload.labels.pause
      : paused ? payload.labels.resume : payload.labels.play;
    root.classList.toggle("is-playing", playing);
    root.classList.toggle("is-paused", paused);
    viewport?.classList.toggle("is-touring", playing || paused);
    syncAtmosphere();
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
    const city = selection.city;
    if (tourLegToIndex === null) {
      applyCrosshair(city.mapX, city.mapY);
    }
    legGroups.forEach((group, idx) => {
      const leg = ROUTE_LEGS[idx];
      if (!leg) return;
      const activeIndex = tourLegToIndex ?? selection.cityIndex;
      const state = tourLegToIndex === null && activeIndex === 0 && tourState !== "playing" ? "overview"
        : leg.toIndex === activeIndex ? "active" : leg.toIndex < activeIndex ? "traveled" : "upcoming";
      group.setAttribute("class", `map-leg map-leg--${state}`);
    });
    mapPins.forEach((pin) => {
      const active = pin.dataset.city === city.id;
      pin.classList.toggle("is-active", active);
      pin.setAttribute("aria-current", active ? "location" : "false");
    });
    seqTabs.forEach((tab, idx) => {
      const active = idx === selection.cityIndex;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-current", active ? "location" : "false");
    });
  };

  const prepareNext = () => {
    const next = flatLandmarks[selection.index + 1]?.landmark;
    if (next) preloader?.warmPainting(next);
  };

  const renderLandmarkList = () => {
    const index = selection.index;
    if (counter) counter.textContent = selection.counter;
    rows.forEach((row, idx) => {
      row.hidden = flatLandmarks[idx].city !== selection.city;
      row.classList.toggle("is-selected", idx === index);
      row.querySelector("a")?.setAttribute("aria-current", idx === index ? "location" : "false");
    });
    if (prevLink) prevLink.href = selection.adjacent(-1).href;
    if (nextLink) nextLink.href = selection.adjacent(1).href;
    if (tourState === "playing") prepareNext();
    else applyProgress(selection.time / T_TOTAL);
  };

  const adjacent = (by: number) => (selection.cityIndex + by + cities.length) % cities.length;
  let preloader: ReturnType<typeof import("@/lib/coordinates-preload").prepareBook> | undefined;
  const preload = import("@/lib/coordinates-preload");
  void preload.then(({ prepareBook, observeMap }) => {
    if (map) syncMapMotion = observeMap(map, filmVideo, () => motionMq.matches || dialog.open || tourState === "paused");
    if (prevPic) preloader = prepareBook(illustrations, adjacent, pages, seqTabs, cities, prevPic);
  }).catch(() => {});

  {
    const turn = (by: number) => pages[adjacent(by)].click();
    const scene = book.querySelector<HTMLElement>(".book-scene")!;
    let start: number | undefined;
    scene.addEventListener("pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest("button")) return;
      scene.setPointerCapture(e.pointerId);
      start = e.clientX;
    });
    scene.addEventListener("pointermove", (e) => {
      if (e.isPrimary && start !== undefined && Math.abs(e.clientX - start) > 12) {
        preloader?.hint(adjacent(e.clientX < start ? 1 : -1));
      }
    });
    scene.addEventListener("pointerup", (e) => {
      if (e.isPrimary && start !== undefined && Math.abs(e.clientX - start) > 42) {
        turn(e.clientX < start ? 1 : -1);
      }
      start = undefined;
    });
    scene.addEventListener("pointercancel", () => { start = undefined; });
    book.querySelectorAll<HTMLButtonElement>("[data-turn]").forEach((btn) => {
      btn.onclick = () => turn(Number(btn.dataset.turn));
      btn.disabled = false;
    });
    for (const play of book.querySelectorAll<HTMLElement>(".book-play,.book-boats")) {
      play.onclick = (e) => {
        e.preventDefault();
        if (filmVideo?.paused) document.getElementById("coord-film-play")?.click();
        filmVideo?.scrollIntoView({ block: "center" });
        filmVideo?.focus({ preventScroll: true });
      };
    }
  }

  const syncCityHeader = (previousCityIndex: number) => {
    const { city, cityIndex, view } = selection;
    let turn: Promise<void> | undefined;
    const detail = view === "landmark";
    root.dataset.coordinateView = view;
    header.hidden = !detail;
    book.hidden = detail;
    root.setAttribute("aria-labelledby", detail ? "coord-detail-h" : "coord-h");
    const image = illustrations[cityIndex];
    if (!detail && (image.hidden || !image.naturalWidth || previousCityIndex !== cityIndex)) {
      book.dataset.direction = cityIndex > previousCityIndex ? "next" : "prev";
      book.querySelector("h2")!.textContent = city.title;
      book.querySelector(".book-folio span")!.textContent = String(cityIndex + 1).padStart(2, "0");
      book.querySelector("p")!.textContent = city.inscription;
      if (!preloader) image.loading = "eager";
      // Only the current turn can reveal a page or switch to its WebP fallback.
      turn = (preloader?.select(image) ?? image.decode()).catch(() => {
        if (selection.city !== city || book.hidden) return;
        image.parentElement?.querySelectorAll("source").forEach((source) => source.removeAttribute("srcset"));
        image.removeAttribute("srcset");
      }).then(() => {
        if (selection.city !== city || book.hidden) return;
        illustrations.forEach((page) => { page.hidden = page !== image; });
        book.querySelector<HTMLButtonElement>(".book-boats")!.hidden = city.id !== "suzhou";
        preloader?.preparePages();
      });
      pages.forEach((page, i) => {
        page.setAttribute("aria-current", i === cityIndex ? "location" : "false");
      });
    }
    root.dataset.season = city.id;
    if (cityTitle) cityTitle.textContent = city.shortLabel;
    if (season) season.textContent = city.season;
    if (cityPeriod) cityPeriod.textContent = city.period;
    if (cityGps) cityGps.textContent = city.coordsLabel;
    if (cityInscription) cityInscription.textContent = city.inscription;
    if (cityNote) cityNote.textContent = city.note;
    if (chapter) chapter.search = `?t=${city.filmTime}`;
    atmosphere?.setSeason(city.id);
    return turn;
  };

  const syncLandmarkFeature = async (turn?: Promise<void>, decoded?: string) => {
    const start = performance.now();
    const seq = ++featureSeq;
    if (dialog.open) return;
    // Skip intermediate paintings and thumbnails when several pages turn in quick succession.
    if (turn) {
      await turn;
      if (seq !== featureSeq) return;
    }
    const target = selection.landmark;
    if (imageRetry) imageRetry.hidden = true;
    if (featureBtn) {
      const name = `${featureBtn.dataset.expandLabel ?? ""} · ${target.name}`;
      featureBtn.setAttribute("aria-label", name);
      featureBtn.setAttribute("title", name);
    }
    renderLandmarkList();
    if (!activePic || !standbyPic) return;
    const current = activePic.querySelector("img");
    if (current?.getAttribute("src") === target.image && current.naturalWidth) {
      standbyPic.hidden = true;
      if (copyLink) copyLink.disabled = false;
      return;
    }

    const { decodePainting } = await import("@/lib/coordinates-picture");
    if (seq !== featureSeq) return;
    if (!decoded && preloader) standbyPic = preloader.takePainting(target.image, standbyPic);
    const incomingPic = standbyPic;
    const outgoingPic = activePic;
    const incomingImg = incomingPic.querySelector<HTMLImageElement>("img");
    const outgoingImg = outgoingPic.querySelector<HTMLImageElement>("img");
    if (!incomingImg || !outgoingImg) return;

    incomingPic.hidden = false;
    incomingImg.loading = "eager";
    incomingImg.fetchPriority = "high";
    incomingImg.className = "landmark-feature__img landmark-feature__img--preparing";
    await decodePainting(incomingPic, incomingImg, target, decoded);
    if (seq !== featureSeq) return;
    if (!incomingImg.naturalWidth) {
      activePic.hidden = true;
      if (lmName) lmName.textContent = target.name;
      if (lmDesc) lmDesc.textContent = payload.labels.imageFailed;
      if (imageRetry) imageRetry.hidden = false;
      return;
    }
    outgoingPic.hidden = !incomingImg.naturalWidth;
    outgoingImg.className = "landmark-feature__img landmark-feature__img--under";
    outgoingImg.setAttribute("aria-hidden", "true");
    void incomingImg.offsetWidth;
    incomingImg.removeAttribute("aria-hidden");
    incomingImg.className = "landmark-feature__img landmark-feature__img--current";
    activePic = incomingPic;
    standbyPic = outgoingPic;
    if (lmName) lmName.textContent = target.name;
    if (lmDesc) lmDesc.textContent = target.caption;
    if (imageRetry) imageRetry.hidden = true;
    if (copyLink) copyLink.disabled = false;
    preloader?.painted(incomingImg, start);
  };

  const syncLanguageLinks = () => {
    languageLinks.forEach((link) => {
      const lang = link.dataset.targetLang === "en" ? "en" : "zh";
      link.href = coordinatePath(selection.route, lang) + location.search + location.hash;
    });
  };

  const applyRoute = (route: CoordinateRoute, mode: "push" | "replace" | "none", hash = "") => {
    const previous = selection;
    selection = coordinateSelection(tour, route);
    const turn = syncCityHeader(previous.cityIndex);
    if (copyLink) copyLink.disabled = true;
    void syncLandmarkFeature(hash ? undefined : turn);
    syncMapState();
    const path = coordinatePath(route, payload.meta.lang);
    if (mode !== "none") {
      const url = new URL(location.href);
      url.pathname = path;
      url.searchParams.delete("city");
      url.searchParams.delete("landmark");
      url.hash = hash;
      if (url.href !== location.href) history[mode === "push" ? "pushState" : "replaceState"](null, "", url);
    }
    if (path !== coordinatePath(previous.route, payload.meta.lang)) {
      indexLinks.forEach((link) => link.setAttribute("aria-current", link.pathname === path ? "page" : "false"));
      if (copyLabel && copyLink) copyLabel.textContent = copyLink.dataset.label ?? "";
      // Direct visits have complete static metadata; load its updater only after navigation.
      void import("@/lib/coordinates-meta").then(({ updateCoordinatesMeta }) => {
        if (location.pathname === path) updateCoordinatesMeta(payload, selection);
      }).catch(() => {});
    }
    syncLanguageLinks();
    if (dialog.open) lightbox?.sync();
  };

  const selectRoute = (route: CoordinateRoute, mode: "push" | "replace" | "none" = "push", hash = "") => {
    stopTour();
    filmVideo?.pause();
    applyRoute(route, mode, hash);
  };

  const stopTour = (atEnd = false) => {
    if (tourRafId !== null) window.cancelAnimationFrame(tourRafId);
    tourRafId = null;
    tourState = atEnd ? "ended" : "idle";
    tourLegToIndex = null;
    syncPlayUi();
    applyPlane(0, 0, 0, 0);
    applyCamera(1, 0, 0);
    syncMapState();
  };

  const pauseTour = () => {
    if (tourState !== "playing") return;
    if (tourRafId !== null) window.cancelAnimationFrame(tourRafId);
    tourRafId = null;
    tourState = "paused";
    syncPlayUi();
  };

  const firstLeg = ROUTE_LEGS[0];
  const firstLegStart = sampleQuad(firstLeg.p0, firstLeg.p1, firstLeg.p2, 0);
  const lastLeg = ROUTE_LEGS.at(-1)!;
  const lastLegEnd = sampleQuad(lastLeg.p0, lastLeg.p1, lastLeg.p2, 1);
  const holdPoints = ROUTE_LEGS.slice(1).map((leg, index) => ({
    previous: sampleQuad(ROUTE_LEGS[index].p0, ROUTE_LEGS[index].p1, ROUTE_LEGS[index].p2, 1),
    next: sampleQuad(leg.p0, leg.p1, leg.p2, 0),
  }));

  const startTour = () => {
    filmVideo?.pause();
    const yz = cities[0];
    const lastIndex = cities.length - 1;
    const sz = cities[lastIndex];
    if (tourState !== "paused") {
      tourHasHistory = false;
      elapsed = tourState === "ended" ? 0 : selection.time;
    }
    const startMs = performance.now() - elapsed;
    tourState = "playing";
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
      if (selection.landmark === nextLm && selection.route.landmark && !location.hash) return;
      applyRoute({ city: city.id, landmark: nextLm.slug }, tourHasHistory ? "replace" : "push");
      tourHasHistory = true;
    };

    if (elapsed === 0) showTourLandmark(0, 0);
    else if (!selection.route.landmark) showTourLandmark(selection.cityIndex, 0);
    prepareNext();

    const ZOOM_ARRIVE = 1.42;
    const ZOOM_DEPART = 1.46;

    const fly = (index: number, time: number) => {
      const leg = ROUTE_LEGS[index];
      const start = cityEnds[index];
      const end = cityStarts[index + 1];
      const raw = (time - start) / (end - start);
      const progress = easeInOutCubic(raw);
      const point = sampleQuad(leg.p0, leg.p1, leg.p2, progress);
      const dip = index === 0 ? 0.12 : 0.28;
      const scale = lerp(ZOOM_DEPART, ZOOM_ARRIVE, progress) - Math.sin(raw * Math.PI) * dip;
      applyPlane(point.x, point.y, point.angle, 1);
      applyCrosshair(point.x, point.y);
      const cam = clampCamera((point.x / 800) * 100, (point.y / 920) * 100, scale);
      applyCamera(cam.scale, cam.tx, cam.ty);
    };

    const hold = (index: number, time: number) => {
      const start = cityStarts[index];
      const end = cityEnds[index];
      const elapsed = time - start;
      const ratio = elapsed / (end - start);
      const { previous, next } = holdPoints[index - 1];
      const angle = lerpAngle(previous.angle, next.angle, easeInOutCubic(Math.min(1, elapsed / (index === 1 ? 650 : 750))));
      applyPlane(next.x, next.y, angle, 1);
      const city = cities[index];
      const cam = clampCamera(city.mapX / 8, city.mapY / 9.2, lerp(ZOOM_ARRIVE, ZOOM_DEPART, ratio));
      applyCamera(cam.scale, cam.tx, cam.ty);
    };

    const tick = (now: number) => {
      elapsed = Math.max(elapsed, now - startMs);
      if (elapsed >= T_TOTAL) {
        showTourLandmark(lastIndex, sz.landmarks.length - 1);
        applyProgress(1);
        stopTour(true);
        return;
      }

      applyProgress(elapsed / T_TOTAL);
      const cityIndex = cityStarts.findLastIndex((start) => elapsed >= start);
      showTourLandmark(cityIndex, Math.floor((elapsed - cityStarts[cityIndex]) / LM_MS));

      // Keep the route clock running while the map is offscreen.
      if (motionMq.matches || map?.classList.contains("motion-paused")) {
        setTourLeg(null);
      } else if (elapsed < cityEnds[0]) {
        setTourLeg(null);
        const intro = easeInOutCubic(Math.min(1, elapsed / 950));
        const drift = elapsed > 950 ? (elapsed - 950) / Math.max(1, cityEnds[0] - 950) : 0;
        const scale = elapsed <= 950 ? lerp(1, ZOOM_ARRIVE, intro) : lerp(ZOOM_ARRIVE, ZOOM_DEPART, drift);
        applyPlane(firstLegStart.x, firstLegStart.y, firstLegStart.angle, intro);
        const cam = clampCamera(yz.mapX / 8, yz.mapY / 9.2, scale);
        applyCamera(cam.scale, cam.tx, cam.ty);
      } else {
        if (elapsed < cityEnds[cityIndex]) {
          setTourLeg(null);
          if (cityIndex === lastIndex) {
            const holdElapsed = elapsed - cityStarts[lastIndex];
            const fade = Math.max(0, 1 - holdElapsed / 900);
            applyPlane(lastLegEnd.x, lastLegEnd.y, lastLegEnd.angle, fade);
            const cam = clampCamera(sz.mapX / 8, sz.mapY / 9.2, lerp(ZOOM_ARRIVE, ZOOM_DEPART, holdElapsed / (cityEnds[lastIndex] - cityStarts[lastIndex])));
            applyCamera(cam.scale, cam.tx, cam.ty);
          } else hold(cityIndex, elapsed);
        } else if (cityIndex < lastIndex) {
          setTourLeg(cityIndex + 1);
          fly(cityIndex, elapsed);
        } else {
          setTourLeg(null);
          const progress = easeInOutCubic((elapsed - cityEnds[lastIndex]) / (T_TOTAL - cityEnds[lastIndex]));
          applyPlane(0, 0, 0, 0);
          const cam = clampCamera(sz.mapX / 8, sz.mapY / 9.2, lerp(ZOOM_DEPART, 1, progress));
          applyCamera(cam.scale, cam.tx, cam.ty);
        }
      }

      tourRafId = window.requestAnimationFrame(tick);
    };

    tourRafId = window.requestAnimationFrame(tick);
  };

  const openLightbox = async (poster: boolean) => {
    pauseTour();
    filmVideo?.pause();
    if (!lightbox) {
      const { initCoordinatesLightbox } = await import("@/lib/coordinates-lightbox");
      lightbox ??= initCoordinatesLightbox(payload.labels, () => selection, step, (open, decoded) => {
        if (!open) void syncLandmarkFeature(undefined, decoded);
        syncAtmosphere();
      });
    }
    lightbox.open(poster);
  };

  const step = (delta: number) => {
    selectRoute(selection.adjacent(delta).route);
  };

  // Bind controls
  playBtn?.addEventListener("click", () => (tourState === "playing" ? pauseTour() : startTour()));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseTour();
      filmVideo?.pause();
    }
    syncAtmosphere();
  });
  mapToggle?.addEventListener("click", () => {
    const open = root.classList.toggle("map-open");
    mapToggle.setAttribute("aria-expanded", String(open));
    if (open) {
      const activePin = mapPins.find((pin) => pin.classList.contains("is-active")) ?? mapPins[0];
      activePin?.focus();
    }
  });
  if (mapToggle instanceof HTMLButtonElement) mapToggle.disabled = false;
  featureBtn?.addEventListener("click", () => { void openLightbox(false); });
  imageRetry?.addEventListener("click", () => { void syncLandmarkFeature(); });
  posterBtn?.addEventListener("click", () => { void openLightbox(true); });
  if (featureBtn instanceof HTMLButtonElement) featureBtn.disabled = false;
  if (posterBtn instanceof HTMLButtonElement) posterBtn.disabled = false;
  if (playBtn) playBtn.disabled = false;

  root.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-coordinate-route]") : null;
    if (!link) return;
    event.preventDefault();
    const url = new URL(link.href);
    selectRoute(coordinateRouteFromUrl(cities, url), "push", url.hash);
    const toArt = link.hasAttribute("data-coordinate-scroll") && selection.route.landmark;
    if (root.classList.contains("map-open") && (toArt || link.classList.contains("map-pin"))) {
      mapToggle?.click();
      mapToggle?.focus({ preventScroll: true });
    }
    if (link.hasAttribute("data-coordinate-scroll")) {
      const target = toArt ? featureBtn : pages[selection.cityIndex];
      (toArt ? document.getElementById("gallery") : root)?.scrollIntoView({ behavior: motionMq.matches ? "auto" : "smooth" });
      target?.focus({ preventScroll: true });
    }
  });

  // Preserve the city's keyboard arrow navigation alongside native link behavior.
  for (const tabs of [seqTabs, pages]) {
    tabs.forEach((tab, idx) => {
      tab.addEventListener("keydown", (event) => {
        let nextIdx: number | null = null;
        if (event.key === "ArrowRight") nextIdx = (idx + 1) % cities.length;
        else if (event.key === "ArrowLeft") nextIdx = (idx - 1 + cities.length) % cities.length;
        else if (event.key === "Home") nextIdx = 0;
        else if (event.key === "End") nextIdx = cities.length - 1;
        if (nextIdx !== null) {
          event.preventDefault();
          selectRoute({ city: cities[nextIdx].id });
          (tabs[nextIdx].checkVisibility() ? tabs : pages)[nextIdx].focus();
        }
      });
    });
  }

  if (copyLink && copyLabel && navigator.clipboard?.writeText) {
    copyLink.disabled = false;
    copyLink.addEventListener("click", async () => {
      const path = coordinatePath({ city: selection.city.id, landmark: selection.landmark.slug }, payload.meta.lang);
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
    type Player = ReturnType<typeof import("@/lib/coordinates-film-controller").initCoordinatesFilm>;
    let loading: Promise<Player | undefined> | undefined;
    const load = () => loading ??= import("@/lib/coordinates-film-controller").then(({ initCoordinatesFilm }) =>
      initCoordinatesFilm(root, filmVideo, pauseTour, syncAtmosphere)
    ).catch(() => {
      loading = undefined;
      const error = document.getElementById("coord-film-error");
      if (error) error.hidden = false;
      return undefined;
    });
    void preload.then(({ observeFilm }) => observeFilm(film, load)).catch(() => {});
    film.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>("#coord-film-play, [data-film-time]");
      if (!button) return;
      const time = button.dataset.filmTime;
      void load().then((player) => player?.play(time));
    });
    film.addEventListener("change", (event) => {
      if (!(event.target instanceof HTMLInputElement) || event.target.id !== "coord-film-seek") return;
      const offset = Number(event.target.value);
      void load().then((player) => player?.seek(offset));
    });
    root.querySelector<HTMLButtonElement>("#coord-film-play")!.disabled = false;
    film.querySelectorAll<HTMLButtonElement>("[data-film-time]").forEach((button) => { button.disabled = false; });
  }

  const url = new URL(location.href);
  const route = coordinateRouteFromUrl(cities, url);
  if (url.searchParams.has("city") || url.searchParams.has("landmark")) {
    selectRoute(route, "replace", url.hash);
  } else syncLanguageLinks();
  window.addEventListener("hashchange", syncLanguageLinks);
  window.addEventListener("popstate", () => {
    const route = coordinateRouteFromUrl(cities, new URL(location.href));
    if (coordinatePath(route, payload.meta.lang) !== coordinatePath(selection.route, payload.meta.lang)) selectRoute(route, "none");
    else syncLanguageLinks();
  });

}
