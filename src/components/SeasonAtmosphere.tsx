import { useEffect, useRef } from "preact/hooks";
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
    // Spring peach blossom petals: gentle flutter right-downward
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
    // Autumn ginkgo leaves: crisp diagonal drift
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
    // Winter snow: calm vertical descent with subtle sway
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

  // Suzhou summer: warm fireflies & lotus motes drifting upward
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

export default function SeasonAtmosphere({
  season,
  paused = false,
}: {
  season: SeasonId;
  paused?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seasonRef = useRef<SeasonId>(season);
  seasonRef.current = season;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || paused) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const countForSeason = (s: SeasonId) => {
      const mobileScale = width < 640 ? 0.55 : 1;
      const base = s === "beijing" ? 36 : s === "suzhou" ? 26 : 22;
      return Math.round(base * mobileScale);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    let particles: Particle[] = Array.from({ length: countForSeason(season) }, () =>
      createParticle(season, width, height, true)
    );

    let lastTime = 0;

    const drawFrame = (time: number) => {
      const dt = lastTime === 0 ? 1 : Math.min(34, Math.max(4, time - lastTime)) / 16.667;
      lastTime = time;

      const currentSeason = seasonRef.current;
      const isDark = document.documentElement.dataset.theme === "dark";
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const sway = Math.sin(time * 0.0012 + p.phase) * 0.35;
        p.x += (p.vx + sway) * dt;
        p.y += p.vy * dt;
        p.angle += p.vAngle * dt;

        const outOfBounds =
          p.x < -30 || p.x > width + 30 || p.y < -30 || p.y > height + 30;
        if (outOfBounds) {
          particles[i] = createParticle(currentSeason, width, height, false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        if (currentSeason === "yangzhou") {
          // Delicate peach petal silhouette
          ctx.globalAlpha = isDark ? p.alpha * 0.72 : p.alpha;
          ctx.fillStyle = isDark ? "#f4a7b9" : "#e58fa4";
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (currentSeason === "nanjing") {
          // Stylized ginkgo fan leaf
          ctx.globalAlpha = isDark ? p.alpha * 0.75 : p.alpha;
          ctx.fillStyle = isDark ? "#eab354" : "#d4942a";
          ctx.beginPath();
          ctx.moveTo(0, p.size * 0.7);
          ctx.quadraticCurveTo(-p.size * 0.9, -p.size * 0.1, -p.size * 0.55, -p.size * 0.75);
          ctx.quadraticCurveTo(0, -p.size * 0.35, p.size * 0.55, -p.size * 0.75);
          ctx.quadraticCurveTo(p.size * 0.9, -p.size * 0.1, 0, p.size * 0.7);
          ctx.fill();
        } else if (currentSeason === "beijing") {
          // Crisp winter snow crystal dot
          ctx.globalAlpha = isDark ? p.alpha * 0.8 : p.alpha * 0.95;
          ctx.fillStyle = isDark ? "#dbeafe" : "#94a3b8";
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Suzhou summer firefly / luminous lotus mote
          const pulse = 0.45 + 0.55 * Math.sin(time * 0.0028 + p.phase);
          ctx.globalAlpha = p.alpha * pulse * (isDark ? 0.95 : 0.75);
          const color = isDark ? "#6ee7b7" : "#0d946f";
          ctx.fillStyle = color;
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

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
        lastTime = 0;
      } else {
        lastTime = 0;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        ctx.clearRect(0, 0, width, height);
      } else if (!document.hidden && !rafId) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener?.("change", onMotionChange);
    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener?.("change", onMotionChange);
    };
  }, [season, paused]);

  return <canvas ref={canvasRef} className="season-canvas" aria-hidden="true" />;
}
