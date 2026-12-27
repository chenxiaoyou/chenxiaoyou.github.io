import type { CityCoordinate } from "@/lib/site-data";

type SeasonId = CityCoordinate["id"];

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  vAngle: number;
  phase: number;
  alpha: number;
};

function createParticle(season: SeasonId, width: number, height: number, scatterY: boolean): Particle {
  const x = Math.random() * width;
  const y = scatterY ? Math.random() * height : season === "suzhou" ? height + 16 : -16;

  if (season === "yangzhou") {
    return {
      x,
      y,
      vx: 0.25 + Math.random() * 0.45,
      vy: 0.35 + Math.random() * 0.45,
      size: 4.5 + Math.random() * 4.5,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 0.025,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.34 + Math.random() * 0.32,
    };
  }

  if (season === "nanjing") {
    return {
      x,
      y,
      vx: -0.3 - Math.random() * 0.5,
      vy: 0.45 + Math.random() * 0.55,
      size: 5.5 + Math.random() * 5,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 0.022,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.32 + Math.random() * 0.34,
    };
  }

  if (season === "beijing") {
    return {
      x,
      y,
      vx: (Math.random() - 0.5) * 0.25,
      vy: 0.38 + Math.random() * 0.55,
      size: 1.8 + Math.random() * 2.6,
      angle: 0,
      vAngle: 0,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.32 + Math.random() * 0.38,
    };
  }

  return {
    x,
    y,
    vx: (Math.random() - 0.5) * 0.28,
    vy: -0.18 - Math.random() * 0.3,
    size: 2.2 + Math.random() * 2.4,
    angle: 0,
    vAngle: 0,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.26 + Math.random() * 0.42,
  };
}

export type SeasonAtmosphereHandle = {
  setSeason: (next: SeasonId) => void;
  setPaused: (paused: boolean) => void;
  destroy: () => void;
};

export function createSeasonAtmosphere(
  canvas: HTMLCanvasElement,
  initialSeason: SeasonId
): SeasonAtmosphereHandle {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      setSeason: () => {},
      setPaused: () => {},
      destroy: () => {},
    };
  }

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let season: SeasonId = initialSeason;
  let paused = false;
  let width = window.innerWidth;
  let height = window.innerHeight;
  const lowPower = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
  let dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 2);
  let rafId = 0;
  let lastTime = 0;
  let nextPaint = 0;
  let lastTick = 0;
  let sampleStart = 0;
  let slowFrames = 0;
  let stableSeconds = 0;
  let throttled = lowPower;

  const countForSeason = (s: SeasonId) => {
    const scale = lowPower || width < 640 ? 0.55 : 1;
    const base = s === "beijing" ? 36 : s === "suzhou" ? 26 : 22;
    return Math.round(base * scale);
  };

  let particles: Particle[] = [];

  const resetParticles = () => {
    particles = Array.from({ length: countForSeason(season) }, () =>
      createParticle(season, width, height, true)
    );
  };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const stop = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTime = 0;
    nextPaint = 0;
    lastTick = 0;
    sampleStart = 0;
    slowFrames = 0;
    stableSeconds = 0;
  };

  const drawFrame = (time: number) => {
    if (paused || document.hidden || motionQuery.matches) {
      stop();
      return;
    }

    // Sample every display tick, including the ones skipped by the paint cap.
    if (!sampleStart) sampleStart = time;
    if (lastTick && time - lastTick > 24) slowFrames++;
    lastTick = time;
    if (time - sampleStart >= 1000) {
      stableSeconds = slowFrames <= 1 ? stableSeconds + 1 : 0;
      if (slowFrames >= 6) throttled = true;
      else if (!lowPower && stableSeconds >= 3) throttled = false;
      slowFrames = 0;
      sampleStart = time;
    }

    if (time < nextPaint - 1) {
      rafId = requestAnimationFrame(drawFrame);
      return;
    }
    const interval = 1000 / (throttled ? 30 : 60);
    nextPaint = nextPaint && time - nextPaint < interval ? nextPaint + interval : time + interval;
    const dt = lastTime === 0 ? 1 : Math.min(50, time - lastTime) / 16.667;
    lastTime = time;

    const isDark = document.documentElement.dataset.theme === "dark";
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      const sway = Math.sin(time * 0.0012 + p.phase) * 0.35;
      p.x += (p.vx + sway) * dt;
      p.y += p.vy * dt;
      p.angle += p.vAngle * dt;

      if (p.x < -30 || p.x > width + 30 || p.y < -30 || p.y > height + 30) {
        particles[i] = createParticle(season, width, height, false);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      if (season === "yangzhou") {
        ctx.globalAlpha = isDark ? p.alpha * 0.72 : p.alpha;
        ctx.fillStyle = isDark ? "#f4a7b9" : "#e58fa4";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (season === "nanjing") {
        ctx.globalAlpha = isDark ? p.alpha * 0.75 : p.alpha;
        ctx.fillStyle = isDark ? "#eab354" : "#d4942a";
        ctx.beginPath();
        ctx.moveTo(0, p.size * 0.7);
        ctx.quadraticCurveTo(-p.size * 0.9, -p.size * 0.1, -p.size * 0.55, -p.size * 0.75);
        ctx.quadraticCurveTo(0, -p.size * 0.35, p.size * 0.55, -p.size * 0.75);
        ctx.quadraticCurveTo(p.size * 0.9, -p.size * 0.1, 0, p.size * 0.7);
        ctx.fill();
      } else if (season === "beijing") {
        ctx.globalAlpha = isDark ? p.alpha * 0.8 : p.alpha * 0.95;
        ctx.fillStyle = isDark ? "#dbeafe" : "#94a3b8";
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const pulse = 0.45 + 0.55 * Math.sin(time * 0.0028 + p.phase);
        ctx.globalAlpha = p.alpha * pulse * (isDark ? 0.95 : 0.75);
        ctx.fillStyle = isDark ? "#6ee7b7" : "#0d946f";
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = Math.min(1, p.alpha * pulse * 1.3);
        ctx.fillStyle = isDark ? "#fef08a" : "#f59e0b";
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    rafId = window.requestAnimationFrame(drawFrame);
  };

  const start = () => {
    if (paused || document.hidden || motionQuery.matches || rafId) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(drawFrame);
  };

  const onVisibility = () => {
    if (document.hidden) stop();
    else start();
  };

  const onMotionChange = (event: MediaQueryListEvent) => {
    if (event.matches) {
      stop();
      ctx.clearRect(0, 0, width, height);
    } else {
      start();
    }
  };

  resize();
  resetParticles();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", onVisibility);
  motionQuery.addEventListener?.("change", onMotionChange);
  start();

  return {
    setSeason(next: SeasonId) {
      if (season === next) return;
      season = next;
      resetParticles();
      if (!rafId) start();
    },
    setPaused(nextPaused: boolean) {
      paused = nextPaused;
      if (paused) stop();
      else start();
    },
    destroy() {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener?.("change", onMotionChange);
    },
  };
}
