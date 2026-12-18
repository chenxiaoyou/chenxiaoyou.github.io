export type Theme = "light" | "dark";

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
  if (persist) {
    try {
      localStorage.setItem("site-theme", next);
    } catch {}
  }
  window.dispatchEvent(new CustomEvent<Theme>("site-theme-change", { detail: next }));
  return next;
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => void;
  };
  if (doc.startViewTransition && !prefersReducedMotion()) {
    doc.startViewTransition(() => {
      applyTheme(next, true);
    });
  } else {
    applyTheme(next, true);
  }
  return next;
}
