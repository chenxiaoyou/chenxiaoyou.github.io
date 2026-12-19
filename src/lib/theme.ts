export type Theme = "light" | "dark";
export type ThemeMode = "system" | "manual";

export function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function getThemeMode(): ThemeMode {
  if (typeof document === "undefined") return "system";
  return document.documentElement.dataset.themeMode === "manual" ? "manual" : "system";
}

export function getTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export function applyTheme(next: Theme, persist = true): Theme {
  if (typeof document === "undefined") return next;
  document.documentElement.dataset.theme = next;
  const metaTheme = document.getElementById("meta-theme-color");
  if (metaTheme) {
    metaTheme.setAttribute("content", next === "dark" ? "#08090a" : "#f6f7f9");
  }
  if (persist) {
    if (next === getSystemTheme()) {
      document.documentElement.dataset.themeMode = "system";
      try {
        localStorage.removeItem("site-theme");
      } catch {}
    } else {
      document.documentElement.dataset.themeMode = "manual";
      try {
        localStorage.setItem("site-theme", next);
      } catch {}
    }
  } else {
    document.documentElement.dataset.themeMode = "system";
  }
  window.dispatchEvent(new CustomEvent<Theme>("site-theme-change", { detail: next }));
  return next;
}

export function toggleTheme(origin?: { x: number; y: number }): Theme {
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => {
      ready: Promise<void>;
      finished: Promise<void>;
    };
  };
  if (doc.startViewTransition && !prefersReducedMotion()) {
    const x = origin?.x ?? window.innerWidth - 48;
    const y = origin?.y ?? 28;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    document.documentElement.dataset.themeTransition = "true";
    const transition = doc.startViewTransition(() => {
      applyTheme(next, true);
    });
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 360,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
    transition.finished.finally(() => {
      delete document.documentElement.dataset.themeTransition;
    });
  } else {
    applyTheme(next, true);
  }
  return next;
}
