import type { JSX } from "preact";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import SeasonAtmosphere from "@/components/SeasonAtmosphere";
import { COORDINATES } from "@/lib/site-data";
import type { CityCoordinate, CityLandmark } from "@/lib/site-data";
import type { CoordinatesCopy, CoordinatesKey, Lang } from "@/lib/i18n";
import { prefersReducedMotion } from "@/lib/theme";

type Point = readonly [number, number];

type RouteLeg = {
  id: string;
  from: CityCoordinate["id"];
  to: CityCoordinate["id"];
  toIndex: number;
  p0: Point;
  p1: Point;
  p2: Point;
  d: string;
  arrivalT: number | null;
  reducedT: number;
  gliderCount: number;
  gliderDur: number;
  gliderPhase: number;
  gliderScale: number;
  opacityKeyTimes: string;
  opacityValues: string;
};

// Smooth clockwise chronological arcs on the 800x920 Web Mercator Eastern China map:
// Leg 1: Yangzhou (516.87, 687.24) -> Nanjing (471.52, 710.13)
// Leg 2: Nanjing  (471.52, 710.13) -> Beijing (305.14, 167.47)
// Leg 3: Beijing  (305.14, 167.47) -> Suzhou  (599.52, 759.13)
const ROUTE_LEGS: readonly RouteLeg[] = [
  {
    id: "coord-leg-yz-nj",
    from: "yangzhou",
    to: "nanjing",
    toIndex: 1,
    p0: [516.87, 687.24],
    p1: [506, 734],
    p2: [471.52, 710.13],
    d: "M 516.87 687.24 Q 506 734 471.52 710.13",
    arrivalT: null,
    reducedT: 0.54,
    gliderCount: 2,
    gliderDur: 2.4,
    gliderPhase: 0.25,
    gliderScale: 0.88,
    opacityKeyTimes: "0;0.22;0.72;0.94;1",
    opacityValues: "0;1;1;0;0",
  },
  {
    id: "coord-leg-nj-bj",
    from: "nanjing",
    to: "beijing",
    toIndex: 2,
    p0: [471.52, 710.13],
    p1: [334, 446],
    p2: [305.14, 167.47],
    d: "M 471.52 710.13 Q 334 446 305.14 167.47",
    arrivalT: 0.945,
    reducedT: 0.5,
    gliderCount: 4,
    gliderDur: 4.8,
    gliderPhase: 0.08,
    gliderScale: 1,
    opacityKeyTimes: "0;0.1;0.82;0.92;1",
    opacityValues: "0;1;1;0;0",
  },
  {
    id: "coord-leg-bj-sz",
    from: "beijing",
    to: "suzhou",
    toIndex: 3,
    p0: [305.14, 167.47],
    p1: [648, 420],
    p2: [599.52, 759.13],
    d: "M 305.14 167.47 Q 648 420 599.52 759.13",
    arrivalT: 0.955,
    reducedT: 0.5,
    gliderCount: 4,
    gliderDur: 5.4,
    gliderPhase: 0.13,
    gliderScale: 1,
    opacityKeyTimes: "0;0.09;0.83;0.93;1",
    opacityValues: "0;1;1;0;0",
  },
];

// Sleek cartographic dart centered at (0, 0), pointing +X along curve tangent
const FLOW_ARROW_PATH = "M 12.5 0 L -9.5 -7.8 L -4.4 0 L -9.5 7.8 Z";
const HEAD_ARROW_PATH = "M 10.5 0 L -8 -6.6 L -3.6 0 L -8 6.6 Z";

type FlatLandmark = {
  city: CityCoordinate;
  landmark: CityLandmark;
};

const ALL_LANDMARKS: readonly FlatLandmark[] = COORDINATES.flatMap((city) =>
  city.landmarks.map((landmark) => ({ city, landmark }))
);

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

function clampCamera(focusPctX: number, focusPctY: number, scale: number) {
  if (scale <= 1.001) return { scale: 1, tx: 0, ty: 0 };
  const maxShift = 50 * (1 - 1 / scale);
  const tx = Math.max(-maxShift, Math.min(maxShift, 50 - focusPctX));
  const ty = Math.max(-maxShift, Math.min(maxShift, 50 - focusPctY));
  return { scale, tx, ty };
}

function mobileImageUrl(src: string): string {
  return src.replace("/assets/coordinates/", "/assets/coordinates/mobile/");
}

function toWebp(src: string): string {
  return src.replace(/\.jpe?g$/i, ".webp");
}

function toAvif(src: string): string {
  return src.replace(/\.jpe?g$/i, ".avif");
}

let avifSupportPromise: Promise<boolean> | null = null;
function supportsAvif(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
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

function syncCityUrl(cityId: CityCoordinate["id"]) {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get("city") === cityId) return;
    url.searchParams.set("city", cityId);
    window.history.pushState({ city: cityId }, "", url.pathname + url.search + url.hash);
  } catch {}
}

type PlanePose = { x: number; y: number; angle: number; opacity: number };
type CameraPose = { scale: number; tx: number; ty: number };

const REST_CAMERA: CameraPose = { scale: 1, tx: 0, ty: 0 };

export default function LifeCoordinates({
  lang = "zh",
  copy,
}: {
  lang?: Lang;
  copy: CoordinatesCopy;
}) {
  const t = useCallback((key: CoordinatesKey) => copy[key], [copy]);
  const [activeCityId, setActiveCityId] = useState<CityCoordinate["id"]>("yangzhou");
  const [activeLandmarkId, setActiveLandmarkId] = useState<string>(COORDINATES[0].landmarks[0].id);
  const [prevLandmark, setPrevLandmark] = useState<CityLandmark | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxPoster, setLightboxPoster] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const tourRafRef = useRef<number | null>(null);
  const tourCityRef = useRef<CityCoordinate["id"]>("yangzhou");
  const tourLandmarkRef = useRef<CityLandmark>(COORDINATES[0].landmarks[0]);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const planeGroupRef = useRef<SVGGElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const lightboxOpenerRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const cityTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const applyCameraDom = useCallback((pose: CameraPose) => {
    if (viewportRef.current) {
      viewportRef.current.style.transform = `scale(${pose.scale.toFixed(3)}) translate(${pose.tx.toFixed(2)}%, ${pose.ty.toFixed(2)}%)`;
    }
  }, []);

  const applyPlaneDom = useCallback((pose: PlanePose | null) => {
    const el = planeGroupRef.current;
    if (!el) return;
    if (!pose) {
      el.setAttribute("opacity", "0");
      return;
    }
    el.setAttribute("transform", `translate(${pose.x} ${pose.y}) rotate(${pose.angle})`);
    el.setAttribute("opacity", pose.opacity.toFixed(3));
  }, []);

  const applyProgressDom = useCallback((ratio: number) => {
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio)).toFixed(4)})`;
    }
  }, []);

  const activeCityIndex = Math.max(
    0,
    COORDINATES.findIndex((city) => city.id === activeCityId)
  );
  const activeCity = COORDINATES[activeCityIndex] ?? COORDINATES[0];

  const activeLandmark =
    activeCity.landmarks.find((lm) => lm.id === activeLandmarkId) ?? activeCity.landmarks[0];

  const flatIndex = useMemo(
    () =>
      Math.max(
        0,
        ALL_LANDMARKS.findIndex((item) => item.landmark.id === activeLandmark.id)
      ),
    [activeLandmark.id]
  );

  const switchLandmark = useCallback(
    (nextLandmark: CityLandmark) => {
      if (nextLandmark.id === activeLandmark.id) return;
      setPrevLandmark(activeLandmark);
      setActiveLandmarkId(nextLandmark.id);
    },
    [activeLandmark]
  );

  const stopTour = useCallback(() => {
    if (tourRafRef.current !== null) {
      window.cancelAnimationFrame(tourRafRef.current);
      tourRafRef.current = null;
    }
    setIsPlaying(false);
    applyPlaneDom(null);
    applyCameraDom(REST_CAMERA);
    applyProgressDom(0);
  }, [applyCameraDom, applyPlaneDom, applyProgressDom]);

  const selectCity = useCallback(
    (city: CityCoordinate, pushHistory = true) => {
      stopTour();
      setActiveCityId(city.id);
      if (city.landmarks[0].id !== activeLandmark.id) {
        setPrevLandmark(activeLandmark);
        setActiveLandmarkId(city.landmarks[0].id);
      }
      if (pushHistory) syncCityUrl(city.id);
    },
    [activeLandmark, stopTour]
  );

  const jumpNextCity = useCallback(() => {
    const next = COORDINATES[(activeCityIndex + 1) % COORDINATES.length];
    selectCity(next);
  }, [activeCityIndex, selectCity]);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    setLightboxPoster(false);
    const opener = lightboxOpenerRef.current;
    lightboxOpenerRef.current = null;
    if (opener && opener.isConnected) {
      window.setTimeout(() => opener.focus(), 0);
    }
  }, []);

  const openLightbox = useCallback(
    (poster: boolean) => {
      stopTour();
      if (document.activeElement instanceof HTMLElement) {
        lightboxOpenerRef.current = document.activeElement;
      }
      setLightboxPoster(poster);
      setLightboxOpen(true);
    },
    [stopTour]
  );

  const selectLandmark = useCallback(
    (landmark: CityLandmark) => {
      stopTour();
      switchLandmark(landmark);
    },
    [stopTour, switchLandmark]
  );

  const stepLightbox = useCallback((delta: number) => {
    setActiveLandmarkId((currentId) => {
      const idx = ALL_LANDMARKS.findIndex((item) => item.landmark.id === currentId);
      const safeIdx = idx < 0 ? 0 : idx;
      const nextItem = ALL_LANDMARKS[(safeIdx + delta + ALL_LANDMARKS.length) % ALL_LANDMARKS.length];
      setActiveCityId(nextItem.city.id);
      return nextItem.landmark.id;
    });
  }, []);

  // Lightbox keyboard navigation, focus trap, scroll lock & adjacent image preloading
  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeBtn = lightboxRef.current?.querySelector<HTMLElement>(".lightbox__close");
    window.setTimeout(() => closeBtn?.focus(), 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (!lightboxPoster && event.key === "ArrowRight") {
        stepLightbox(1);
      } else if (!lightboxPoster && event.key === "ArrowLeft") {
        stepLightbox(-1);
      } else if (event.key === "Tab" && lightboxRef.current) {
        const focusables = lightboxRef.current.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])'
        );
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
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeLightbox, lightboxOpen, lightboxPoster, stepLightbox]);

  // Preload adjacent lightbox artworks using the single format the browser renders
  useEffect(() => {
    if (!lightboxOpen || lightboxPoster) return;
    let cancelled = false;
    const prevItem = ALL_LANDMARKS[(flatIndex - 1 + ALL_LANDMARKS.length) % ALL_LANDMARKS.length];
    const nextItem = ALL_LANDMARKS[(flatIndex + 1) % ALL_LANDMARKS.length];
    supportsAvif().then((hasAvif) => {
      if (cancelled) return;
      for (const item of [prevItem, nextItem]) {
        const img = new window.Image();
        img.src = hasAvif ? toAvif(item.landmark.image) : toWebp(item.landmark.image);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [flatIndex, lightboxOpen, lightboxPoster]);

  // Guided paper-plane journey playback across Yangzhou -> Nanjing -> Beijing -> Suzhou
  // Cycles through every landmark in each city with crossfade before flying to the next city
  const startTour = useCallback(() => {
    const [yz, nj, bj, sz] = COORDINATES;
    const [leg1, leg2, leg3] = ROUTE_LEGS;

    if (prefersReducedMotion()) {
      jumpNextCity();
      return;
    }

    const startMs = performance.now();

    setIsPlaying(true);
    tourCityRef.current = activeCity.id;
    tourLandmarkRef.current = activeLandmark;

    const showTourLandmark = (city: CityCoordinate, rawIndex: number) => {
      const idx = Math.max(0, Math.min(city.landmarks.length - 1, rawIndex));
      const nextLm = city.landmarks[idx];
      if (tourCityRef.current !== city.id) {
        tourCityRef.current = city.id;
        setActiveCityId(city.id);
      }
      if (tourLandmarkRef.current.id !== nextLm.id) {
        setPrevLandmark(tourLandmarkRef.current);
        tourLandmarkRef.current = nextLm;
        setActiveLandmarkId(nextLm.id);
      }
    };

    showTourLandmark(yz, 0);

    // Timeline milestones (ms): ~1.6s per landmark + brisk flight legs (~26s total)
    const LM_MS = 1600;
    const T_YZ_HOLD = yz.landmarks.length * LM_MS;
    const T_LEG1_END = T_YZ_HOLD + 1300;
    const T_NJ_HOLD = T_LEG1_END + nj.landmarks.length * LM_MS;
    const T_LEG2_END = T_NJ_HOLD + 2200;
    const T_BJ_HOLD = T_LEG2_END + bj.landmarks.length * LM_MS;
    const T_LEG3_END = T_BJ_HOLD + 2400;
    const T_SZ_HOLD = T_LEG3_END + sz.landmarks.length * LM_MS;
    const T_TOTAL = T_SZ_HOLD + 1000;

    const cycleCityLandmarks = (city: CityCoordinate, elapsed: number, segStart: number, segEnd: number) => {
      const ratio = Math.min(0.999, Math.max(0, (elapsed - segStart) / (segEnd - segStart)));
      showTourLandmark(city, Math.floor(ratio * city.landmarks.length));
    };

    const tick = (now: number) => {
      const elapsed = now - startMs;

      if (elapsed >= T_TOTAL) {
        stopTour();
        return;
      }

      applyProgressDom(elapsed / T_TOTAL);

      if (elapsed < T_YZ_HOLD) {
        cycleCityLandmarks(yz, elapsed, 0, T_YZ_HOLD);
        const p = easeInOutCubic(Math.min(1, elapsed / 900));
        const startPose = sampleQuad(leg1.p0, leg1.p1, leg1.p2, 0.02);
        applyPlaneDom({ x: startPose.x, y: startPose.y, angle: startPose.angle, opacity: p });
        applyCameraDom(clampCamera(yz.pctX, yz.pctY, lerp(1, 1.44, p)));
      } else if (elapsed < T_LEG1_END) {
        const progress = easeInOutCubic((elapsed - T_YZ_HOLD) / (T_LEG1_END - T_YZ_HOLD));
        const pt = sampleQuad(leg1.p0, leg1.p1, leg1.p2, progress);
        applyPlaneDom({ x: pt.x, y: pt.y, angle: pt.angle, opacity: 1 });
        applyCameraDom(clampCamera((pt.x / 800) * 100, (pt.y / 920) * 100, 1.44));
        if (progress > 0.85) showTourLandmark(nj, 0);
      } else if (elapsed < T_NJ_HOLD) {
        cycleCityLandmarks(nj, elapsed, T_LEG1_END, T_NJ_HOLD);
        const endPose = sampleQuad(leg2.p0, leg2.p1, leg2.p2, 0.01);
        applyPlaneDom({ x: endPose.x, y: endPose.y, angle: endPose.angle, opacity: 0.95 });
        applyCameraDom(clampCamera(nj.pctX, nj.pctY, 1.44));
      } else if (elapsed < T_LEG2_END) {
        const raw = (elapsed - T_NJ_HOLD) / (T_LEG2_END - T_NJ_HOLD);
        const progress = easeInOutCubic(raw);
        const pt = sampleQuad(leg2.p0, leg2.p1, leg2.p2, progress);
        const zoomDip = 1.44 - Math.sin(raw * Math.PI) * 0.28;
        applyPlaneDom({ x: pt.x, y: pt.y, angle: pt.angle, opacity: 1 });
        applyCameraDom(clampCamera((pt.x / 800) * 100, (pt.y / 920) * 100, zoomDip));
        if (raw > 0.88) showTourLandmark(bj, 0);
      } else if (elapsed < T_BJ_HOLD) {
        cycleCityLandmarks(bj, elapsed, T_LEG2_END, T_BJ_HOLD);
        const endPose = sampleQuad(leg3.p0, leg3.p1, leg3.p2, 0.01);
        applyPlaneDom({ x: endPose.x, y: endPose.y, angle: endPose.angle, opacity: 0.95 });
        applyCameraDom(clampCamera(bj.pctX, bj.pctY, 1.42));
      } else if (elapsed < T_LEG3_END) {
        const raw = (elapsed - T_BJ_HOLD) / (T_LEG3_END - T_BJ_HOLD);
        const progress = easeInOutCubic(raw);
        const pt = sampleQuad(leg3.p0, leg3.p1, leg3.p2, progress);
        const zoomDip = 1.42 - Math.sin(raw * Math.PI) * 0.28;
        applyPlaneDom({ x: pt.x, y: pt.y, angle: pt.angle, opacity: 1 });
        applyCameraDom(clampCamera((pt.x / 800) * 100, (pt.y / 920) * 100, zoomDip));
        if (raw > 0.88) showTourLandmark(sz, 0);
      } else if (elapsed < T_SZ_HOLD) {
        cycleCityLandmarks(sz, elapsed, T_LEG3_END, T_SZ_HOLD);
        const endPose = sampleQuad(leg3.p0, leg3.p1, leg3.p2, 0.99);
        const fade = Math.max(0, 1 - (elapsed - T_LEG3_END) / 900);
        applyPlaneDom({ x: endPose.x, y: endPose.y, angle: endPose.angle, opacity: fade });
        applyCameraDom(clampCamera(sz.pctX, sz.pctY, 1.42));
      } else {
        const p = easeInOutCubic((elapsed - T_SZ_HOLD) / (T_TOTAL - T_SZ_HOLD));
        applyPlaneDom(null);
        applyCameraDom(clampCamera(sz.pctX, sz.pctY, lerp(1.42, 1, p)));
      }

      tourRafRef.current = window.requestAnimationFrame(tick);
    };

    tourRafRef.current = window.requestAnimationFrame(tick);
  }, [activeCity.id, activeLandmark, applyCameraDom, applyPlaneDom, applyProgressDom, jumpNextCity, stopTour]);

  const applyCityFromUrl = useCallback(() => {
    try {
      const cityParam = new URLSearchParams(window.location.search).get("city");
      const matched = cityParam ? COORDINATES.find((c) => c.id === cityParam) : COORDINATES[0];
      if (matched) {
        setActiveCityId(matched.id);
        setActiveLandmarkId(matched.landmarks[0].id);
      }
    } catch {}
  }, []);

  useLayoutEffect(() => {
    applyCityFromUrl();
  }, [applyCityFromUrl]);

  useEffect(() => {
    setReducedMotion(prefersReducedMotion());
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMotionChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq?.addEventListener?.("change", onMotionChange);
    const onPopState = () => {
      stopTour();
      applyCityFromUrl();
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      mq?.removeEventListener?.("change", onMotionChange);
      window.removeEventListener("popstate", onPopState);
      if (tourRafRef.current !== null) window.cancelAnimationFrame(tourRafRef.current);
    };
  }, [applyCityFromUrl, stopTour]);

  const onCityTabKeyDown = (event: JSX.TargetedKeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") nextIdx = (index + 1) % COORDINATES.length;
    else if (event.key === "ArrowLeft") nextIdx = (index - 1 + COORDINATES.length) % COORDINATES.length;
    else if (event.key === "Home") nextIdx = 0;
    else if (event.key === "End") nextIdx = COORDINATES.length - 1;
    if (nextIdx !== null) {
      event.preventDefault();
      selectCity(COORDINATES[nextIdx]);
      cityTabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section
      className="coordinates-page"
      id="coordinates"
      data-season={activeCity.id}
      aria-labelledby="coord-h"
    >
      <SeasonAtmosphere season={activeCity.id} paused={lightboxOpen} />

      <div className="container coordinates-page__inner">
        <header className="coordinates-page__head">
          <h1 id="coord-h" className="masthead__name">{t("coordHeading")}</h1>
          <p className="section__lead">{t("coordLead")}</p>
        </header>

        <div className="coord-workbench">
          {/* LEFT COLUMN: Concrete City Landmarks */}
          <div
            className="coord-landmarks"
            id="coordinate-panel"
            role="tabpanel"
            aria-labelledby={`coord-tab-${activeCity.id}`}
            aria-live="polite"
          >
            <div className="coord-city-head">
              <div className="coord-city-head__main">
                <h2 className="section__title">{t(activeCity.titleKey)}</h2>
                <p className="coord-city-head__period tabular">{t(activeCity.periodKey)}</p>
              </div>
              <span className="coord-city-head__gps tabular">{activeCity.coordsLabel}</span>
            </div>

            <blockquote className="atlas__inscription">
              <p>{t(activeCity.inscriptionKey)}</p>
            </blockquote>

            <p className="atlas__note">{t(activeCity.noteKey)}</p>

            <figure className="landmark-feature">
              <button
                type="button"
                className="landmark-feature__frame landmark-feature__frame-btn"
                onClick={() => openLightbox(false)}
                aria-label={t("coordExpandAria")}
                title={t("coordExpandAria")}
              >
                {prevLandmark && prevLandmark.id !== activeLandmark.id ? (
                  <picture>
                    <source
                      type="image/avif"
                      srcSet={`${toAvif(mobileImageUrl(prevLandmark.image))} 720w, ${toAvif(prevLandmark.image)} 1440w`}
                      sizes="(max-width: 640px) 100vw, 720px"
                    />
                    <source
                      type="image/webp"
                      srcSet={`${toWebp(mobileImageUrl(prevLandmark.image))} 720w, ${toWebp(prevLandmark.image)} 1440w`}
                      sizes="(max-width: 640px) 100vw, 720px"
                    />
                    <img
                      className="landmark-feature__img landmark-feature__img--prev"
                      src={prevLandmark.image}
                      srcSet={`${mobileImageUrl(prevLandmark.image)} 720w, ${prevLandmark.image} 1440w`}
                      sizes="(max-width: 640px) 100vw, 720px"
                      alt=""
                      width="1440"
                      height="810"
                      decoding="async"
                      aria-hidden="true"
                    />
                  </picture>
                ) : null}
                <picture key={activeLandmark.id}>
                  <source
                    type="image/avif"
                    srcSet={`${toAvif(mobileImageUrl(activeLandmark.image))} 720w, ${toAvif(activeLandmark.image)} 1440w`}
                    sizes="(max-width: 640px) 100vw, 720px"
                  />
                  <source
                    type="image/webp"
                    srcSet={`${toWebp(mobileImageUrl(activeLandmark.image))} 720w, ${toWebp(activeLandmark.image)} 1440w`}
                    sizes="(max-width: 640px) 100vw, 720px"
                  />
                  <img
                    className="landmark-feature__img landmark-feature__img--current"
                    src={activeLandmark.image}
                    srcSet={`${mobileImageUrl(activeLandmark.image)} 720w, ${activeLandmark.image} 1440w`}
                    sizes="(max-width: 640px) 100vw, 720px"
                    alt={t(activeLandmark.altKey)}
                    width="1440"
                    height="810"
                    decoding="async"
                    fetchPriority="high"
                  />
                </picture>
                <span className="landmark-feature__expand" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 16 16">
                    <path
                      d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5 9.5 6.5M2.5 13.5l4-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
              <figcaption className="landmark-feature__caption">
                <h3 className="landmark-feature__name">{t(activeLandmark.nameKey)}</h3>
                <p className="landmark-feature__desc">{t(activeLandmark.captionKey)}</p>
              </figcaption>
            </figure>

            <ul className="landmark-list" aria-label={t("coordLandmarksAria")}>
              {activeCity.landmarks.map((landmark) => {
                const isSelected = landmark.id === activeLandmark.id;
                return (
                  <li
                    key={landmark.id}
                    className={`landmark-row${isSelected ? " is-selected" : ""}`}
                  >
                    <button
                      type="button"
                      className="landmark-row__trigger"
                      onClick={() => selectLandmark(landmark)}
                      aria-pressed={isSelected}
                    >
                      <span className="landmark-row__thumb">
                        <picture>
                          <source
                            type="image/avif"
                            srcSet={toAvif(
                              landmark.image.replace(
                                "/assets/coordinates/",
                                "/assets/coordinates/thumbs/"
                              )
                            )}
                          />
                          <source
                            type="image/webp"
                            srcSet={toWebp(
                              landmark.image.replace(
                                "/assets/coordinates/",
                                "/assets/coordinates/thumbs/"
                              )
                            )}
                          />
                          <img
                            src={landmark.image.replace(
                              "/assets/coordinates/",
                              "/assets/coordinates/thumbs/"
                            )}
                            alt=""
                            width="192"
                            height="108"
                            loading="lazy"
                            decoding="async"
                          />
                        </picture>
                      </span>
                      <span className="landmark-row__text">
                        <span className="landmark-row__name">{t(landmark.nameKey)}</span>
                        <span className="landmark-row__cap">{t(landmark.captionKey)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* RIGHT COLUMN: Sticky Interactive Geographic Map */}
          <aside className="coord-map-aside">
            <div className="coord-map-card">
              <div className="coord-map-card__head">
                <span className="coord-map-card__title">{t("coordMapTitle")}</span>
                <div className="coord-map-card__actions">
                  <button
                    type="button"
                    className={`coord-map-play${isPlaying ? " is-playing" : ""}`}
                    onClick={() => (isPlaying ? stopTour() : startTour())}
                    aria-pressed={isPlaying}
                  >
                    {isPlaying ? (
                      <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
                        <rect x="3.5" y="3" width="3.2" height="10" rx="0.8" fill="currentColor" />
                        <rect x="9.3" y="3" width="3.2" height="10" rx="0.8" fill="currentColor" />
                      </svg>
                    ) : (
                      <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M4.2 2.8 13 8l-8.8 5.2Z" fill="currentColor" />
                      </svg>
                    )}
                    <span>{isPlaying ? t("coordPause") : t("coordPlay")}</span>
                  </button>
                  <button
                    type="button"
                    className="coord-map-next"
                    onClick={jumpNextCity}
                  >
                    <span>{t("coordNextCity")}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>

              <div
                className={`coord-tour-progress${isPlaying ? " is-active" : ""}`}
                role="progressbar"
                aria-label={t("coordTourProgress")}
              >
                <div ref={progressBarRef} className="coord-tour-progress__fill" />
              </div>

              <div className="coord-map-stage" role="region" aria-label={t("coordMapAria")}>
                <div
                  ref={viewportRef}
                  className={`coord-map-viewport${isPlaying ? " is-touring" : ""}`}
                >
                  <picture>
                    <source type="image/avif" srcSet="/assets/coordinates/map-light.avif" />
                    <source type="image/webp" srcSet="/assets/coordinates/map-light.webp" />
                    <img
                      className="coord-map-img coord-map-img--light"
                      src="/assets/coordinates/map-light.jpg"
                      alt=""
                      width="800"
                      height="920"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </picture>
                  <picture>
                    <source type="image/avif" srcSet="/assets/coordinates/map-dark.avif" />
                    <source type="image/webp" srcSet="/assets/coordinates/map-dark.webp" />
                    <img
                      className="coord-map-img coord-map-img--dark"
                      src="/assets/coordinates/map-dark.jpg"
                      alt=""
                      width="800"
                      height="920"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </picture>

                  <svg
                    className="coord-map-svg"
                    viewBox="0 0 800 920"
                    aria-hidden="true"
                  >
                    <defs>
                      {ROUTE_LEGS.map((leg) => (
                        <path key={leg.id} id={leg.id} d={leg.d} />
                      ))}
                    </defs>

                    {/* Minimalist North compass indicator */}
                    <g className="map-compass" transform="translate(46, 52)">
                      <line x1="0" y1="18" x2="0" y2="-14" className="map-compass__stem" />
                      <path d="M-5 -6 L0 -16 L5 -6" className="map-compass__head" />
                      <text x="0" y="34" textAnchor="middle" className="map-compass__n">N</text>
                    </g>

                    {/* Active city subtle coordinate crosshairs */}
                    <line
                      x1="0"
                      y1={activeCity.mapY}
                      x2="800"
                      y2={activeCity.mapY}
                      className="map-crosshair"
                    />
                    <line
                      x1={activeCity.mapX}
                      y1="0"
                      x2={activeCity.mapX}
                      y2="920"
                      className="map-crosshair"
                    />

                    {/* Chronological life journey with flowing directional arrows */}
                    {ROUTE_LEGS.map((leg) => {
                      const legState =
                        activeCityIndex === 0 && !isPlaying
                          ? "overview"
                          : leg.toIndex === activeCityIndex
                            ? "active"
                            : leg.toIndex < activeCityIndex
                              ? "traveled"
                              : "upcoming";
                      const arrival =
                        leg.arrivalT !== null
                          ? sampleQuad(leg.p0, leg.p1, leg.p2, leg.arrivalT)
                          : null;
                      const reducedMid = sampleQuad(leg.p0, leg.p1, leg.p2, leg.reducedT);

                      return (
                        <g key={leg.id} className={`map-leg map-leg--${legState}`}>
                          <path d={leg.d} className="map-arc-halo" />
                          <path d={leg.d} className="map-arc-track" />
                          <path d={leg.d} className="map-arc-stream" />

                          {arrival ? (
                            <path
                              d={HEAD_ARROW_PATH}
                              className="map-arc-head"
                              transform={`translate(${arrival.x} ${arrival.y}) rotate(${arrival.angle})`}
                            />
                          ) : null}

                          <path
                            d={HEAD_ARROW_PATH}
                            className="map-arc-head map-arc-head--reduced-only"
                            transform={`translate(${reducedMid.x} ${reducedMid.y}) rotate(${reducedMid.angle})`}
                          />

                          {!reducedMotion
                            ? Array.from({ length: leg.gliderCount }, (_, idx) => {
                                const beginSec = -(
                                  leg.gliderDur *
                                  ((idx / leg.gliderCount + leg.gliderPhase) % 1)
                                ).toFixed(2);
                                return (
                                  <g key={idx} className="map-flow-arrow">
                                    <path
                                      d={FLOW_ARROW_PATH}
                                      className="map-flow-arrow__shape"
                                      transform={
                                        leg.gliderScale !== 1
                                          ? `scale(${leg.gliderScale})`
                                          : undefined
                                      }
                                    />
                                    <animateMotion
                                      dur={`${leg.gliderDur}s`}
                                      begin={`${beginSec}s`}
                                      repeatCount="indefinite"
                                      rotate="auto"
                                    >
                                      <mpath href={`#${leg.id}`} />
                                    </animateMotion>
                                    <animate
                                      attributeName="opacity"
                                      values={leg.opacityValues}
                                      keyTimes={leg.opacityKeyTimes}
                                      dur={`${leg.gliderDur}s`}
                                      begin={`${beginSec}s`}
                                      repeatCount="indefinite"
                                    />
                                  </g>
                                );
                              })
                            : null}
                        </g>
                      );
                    })}

                    {/* Origami paper plane during guided journey playback (positioned via ref) */}
                    <g
                      ref={planeGroupRef}
                      className="map-paper-plane"
                      opacity="0"
                    >
                      <circle cx="-18" cy="0" r="3" className="map-paper-plane__wake" />
                      <path
                        d="M 18 0 L -13 -11 L -7 -1.2 Z"
                        className="map-paper-plane__wing-top"
                      />
                      <path
                        d="M 18 0 L -7 1.2 L -13 11 Z"
                        className="map-paper-plane__wing-bottom"
                      />
                      <path
                        d="M 18 0 L -8 0"
                        className="map-paper-plane__fold"
                      />
                    </g>
                  </svg>

                  {/* Exact Web Mercator interactive city buttons */}
                  {COORDINATES.map((city) => {
                    const isActive = city.id === activeCity.id;
                    return (
                      <button
                        key={city.id}
                        type="button"
                        className={`map-pin map-pin--${city.labelAlign}${isActive ? " is-active" : ""}`}
                        style={{ left: `${city.pctX}%`, top: `${city.pctY}%` }}
                        onClick={() => selectCity(city)}
                        aria-pressed={isActive}
                        aria-controls="coordinate-panel"
                      >
                        <span className="map-pin__ring" aria-hidden="true" />
                        <span className="map-pin__dot" aria-hidden="true" />
                        <span className="map-pin__label">{t(city.tabKey)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="coord-map-card__foot">
                <div className="coord-map-sequence" role="tablist" aria-label={t("coordMapHint")}>
                  {COORDINATES.map((city, idx) => {
                    const isActive = city.id === activeCity.id;
                    return (
                      <span className="coord-map-sequence__step" key={city.id}>
                        {idx > 0 ? (
                          <span
                            className={`coord-map-sequence__arrow${
                              (activeCityIndex === 0 && !isPlaying) || idx <= activeCityIndex
                                ? " is-lit"
                                : ""
                            }`}
                            aria-hidden="true"
                          >
                            →
                          </span>
                        ) : null}
                        <button
                          ref={(el) => {
                            cityTabRefs.current[idx] = el;
                          }}
                          id={`coord-tab-${city.id}`}
                          type="button"
                          role="tab"
                          tabIndex={isActive ? 0 : -1}
                          aria-selected={isActive}
                          aria-controls="coordinate-panel"
                          className={`coord-map-sequence__btn${isActive ? " is-active" : ""}`}
                          onClick={() => selectCity(city)}
                          onKeyDown={(event) => onCityTabKeyDown(event, idx)}
                        >
                          {lang === "zh" ? city.shortLabelZh : city.shortLabelEn}
                        </button>
                      </span>
                    );
                  })}
                </div>
                <p className="coord-map-card__source">{t("coordMapSource")}</p>
              </div>
            </div>
          </aside>
        </div>

        {/* Quiet Closing Postcard Colophon */}
        <figure className="mural mural--closing">
          <button
            type="button"
            className="mural__frame"
            onClick={() => openLightbox(true)}
            aria-label={t("coordExpandAria")}
            title={t("coordExpandAria")}
          >
            <picture>
              <source
                type="image/avif"
                srcSet="/assets/coordinates/mobile/poster.avif 720w, /assets/coordinates/poster.avif 1440w"
                sizes="(max-width: 640px) 100vw, 720px"
              />
              <source
                type="image/webp"
                srcSet="/assets/coordinates/mobile/poster.webp 720w, /assets/coordinates/poster.webp 1440w"
                sizes="(max-width: 640px) 100vw, 720px"
              />
              <img
                className="mural__poster"
                src="/assets/coordinates/poster.jpg"
                srcSet="/assets/coordinates/mobile/poster.jpg 720w, /assets/coordinates/poster.jpg 1440w"
                sizes="(max-width: 640px) 100vw, 720px"
                alt={t("coordPosterAlt")}
                width="1440"
                height="810"
                loading="lazy"
                decoding="async"
              />
            </picture>
            <span className="landmark-feature__expand" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 16 16">
                <path
                  d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5 9.5 6.5M2.5 13.5l4-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>

          <figcaption className="mural__meta">
            <span className="mural__title">{t("coordFilmTitle")}</span>
            <p className="mural__quote">{t("coordFilmMeta")}</p>
            <span className="mural__route tabular">
              {COORDINATES.map((c) => (lang === "zh" ? c.shortLabelZh : c.shortLabelEn)).join(" → ")}
            </span>
          </figcaption>

          <ul className="mural__stamps tabular" aria-label={t("coordMapHint")}>
            {COORDINATES.map((city, idx) => {
              const isActive = city.id === activeCity.id;
              return (
                <li key={city.id}>
                  <button
                    type="button"
                    className={`mural__stamp${isActive ? " is-active" : ""}`}
                    onClick={() => {
                      selectCity(city);
                      document.getElementById("coordinates")?.scrollIntoView({
                        behavior: prefersReducedMotion() ? "auto" : "smooth",
                      });
                    }}
                  >
                    <span className="mural__stamp-idx">0{idx + 1}</span>
                    <span className="mural__stamp-city">{t(city.tabKey)}</span>
                    <span className="mural__stamp-gps">{city.coordsLabel}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </figure>
      </div>

      {/* Darkroom Fullscreen Lightbox */}
      {lightboxOpen ? (
        <div
          ref={lightboxRef}
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPoster ? t("coordFilmTitle") : t(activeLandmark.nameKey)}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
          onTouchStart={(event) => {
            if (lightboxPoster || event.touches.length !== 1) return;
            const touch = event.touches[0];
            touchStartRef.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(event) => {
            if (lightboxPoster || !touchStartRef.current || event.changedTouches.length !== 1) return;
            const touch = event.changedTouches[0];
            const dx = touch.clientX - touchStartRef.current.x;
            const dy = touch.clientY - touchStartRef.current.y;
            touchStartRef.current = null;
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
              stepLightbox(dx < 0 ? 1 : -1);
            }
          }}
        >
          <div className="lightbox__inner">
            <header className="lightbox__bar">
              <div className="lightbox__meta">
                <span className="lightbox__city">
                  {lightboxPoster ? t("coordHeading") : t(activeCity.titleKey)}
                </span>
                <span className="lightbox__gps tabular">
                  {lightboxPoster
                    ? COORDINATES.map((c) => (lang === "zh" ? c.shortLabelZh : c.shortLabelEn)).join(" → ")
                    : activeCity.coordsLabel}
                </span>
              </div>
              <div className="lightbox__actions">
                {!lightboxPoster ? (
                  <span className="lightbox__counter tabular">
                    {String(flatIndex + 1).padStart(2, "0")} / {ALL_LANDMARKS.length}
                  </span>
                ) : null}
                <button
                  type="button"
                  className="lightbox__close"
                  onClick={closeLightbox}
                  aria-label={t("coordLightboxClose")}
                  title={t("coordLightboxClose")}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M3.5 3.5 12.5 12.5M12.5 3.5l-9 9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
            </header>

            <div className={`lightbox__stage${lightboxPoster ? " lightbox__stage--single" : ""}`}>
              {!lightboxPoster ? (
                <button
                  type="button"
                  className="lightbox__nav lightbox__nav--prev"
                  onClick={() => stepLightbox(-1)}
                  aria-label={t("coordLightboxPrev")}
                  title={t("coordLightboxPrev")}
                >
                  <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M10.5 3.5 6 8l4.5 4.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ) : null}

              <div className="lightbox__frame">
                <picture key={lightboxPoster ? "closing-poster" : activeLandmark.id}>
                  <source
                    type="image/avif"
                    srcSet={toAvif(lightboxPoster ? "/assets/coordinates/poster.jpg" : activeLandmark.image)}
                  />
                  <source
                    type="image/webp"
                    srcSet={toWebp(lightboxPoster ? "/assets/coordinates/poster.jpg" : activeLandmark.image)}
                  />
                  <img
                    className="lightbox__img"
                    src={lightboxPoster ? "/assets/coordinates/poster.jpg" : activeLandmark.image}
                    alt={lightboxPoster ? t("coordPosterAlt") : t(activeLandmark.altKey)}
                    width="1440"
                    height="810"
                    decoding="async"
                  />
                </picture>
              </div>

              {!lightboxPoster ? (
                <button
                  type="button"
                  className="lightbox__nav lightbox__nav--next"
                  onClick={() => stepLightbox(1)}
                  aria-label={t("coordLightboxNext")}
                  title={t("coordLightboxNext")}
                >
                  <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M5.5 3.5 10 8l-4.5 4.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ) : null}
            </div>

            <footer className="lightbox__foot">
              <div className="lightbox__caption">
                <h3 className="lightbox__title">
                  {lightboxPoster ? t("coordFilmTitle") : t(activeLandmark.nameKey)}
                </h3>
                <p className="lightbox__desc">
                  {lightboxPoster ? t("coordFilmMeta") : t(activeLandmark.captionKey)}
                </p>
              </div>
              <p className="lightbox__quote">{t(activeCity.inscriptionKey)}</p>
            </footer>
          </div>
        </div>
      ) : null}
    </section>
  );
}
