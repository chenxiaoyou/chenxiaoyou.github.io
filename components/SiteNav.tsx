"use client";

import { useEffect, useRef, useState } from "react";
import { useSite } from "@/lib/i18n";

const NAV_ITEMS = [
  { id: "experience", key: "navExperience" },
  { id: "works", key: "navWorks" },
  { id: "contact", key: "navContact" },
] as const;

export default function SiteNav({ home = false }: { home?: boolean }) {
  const { t, toggleLang } = useSite();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const headerRef = useRef<HTMLElement | null>(null);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("site-theme", next);
    } catch {}
  };

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const mediaQuery = window.matchMedia("(min-width: 56.25rem)");
    const onViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    mediaQuery.addEventListener("change", onViewportChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      mediaQuery.removeEventListener("change", onViewportChange);
    };
  }, [open]);

  useEffect(() => {
    if (home) return;

    const updateScrollState = () => {
      const y = window.scrollY;
      setScrolled(y > 16);

      if (y < 140) {
        setActiveId("");
        return;
      }
      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveId("contact");
        return;
      }
      const triggerLine = window.innerHeight * 0.34;
      let current = "";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerLine) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [home]);

  return (
    <header
      className={`nav ${home ? "nav--home" : "nav--archive"}${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}
      ref={headerRef}
    >
      <a className="skip-link" href="#top">{t("skip")}</a>
      <div className="container nav__bar">
        {!home && (
          <>
            <a className="nav__back" href="/">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M12.5 8h-9m0 0 3.7-3.7M3.5 8l3.7 3.7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {t("backHome")}
            </a>

            <nav className="nav__links" aria-label={t("navMainAria")}>
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    className={`nav__link${isActive ? " is-active" : ""}`}
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                  >
                    {t(item.key)}
                  </a>
                );
              })}
            </nav>
          </>
        )}

        <div className="nav__controls">
          {!home && (
            <a className="nav__resume" href="/assets/resume.pdf" download>
              <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 3v11m0 0 4.5-4.5M12 14l-4.5-4.5M4.5 20h15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{t("ctaResume")}</span>
            </a>
          )}

          <div className="nav__util-group">
            <button
              className="nav__util"
              type="button"
              onClick={toggleTheme}
              aria-label={t("themeToggleAria")}
              title={t("themeToggleAria")}
            >
              <svg className="icon-moon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <svg className="icon-sun" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path
                  d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <button
              className="nav__util nav__lang"
              type="button"
              onClick={toggleLang}
              aria-label={t("langToggleAria")}
              title={t("langToggleAria")}
            >
              {t("langOther")}
            </button>
          </div>

          {!home && (
            <button
              className="nav__toggle"
              type="button"
              aria-expanded={open}
              aria-controls="mobile-nav-sheet"
              aria-label={t("menuLabel")}
              onClick={() => setOpen((value) => !value)}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                {open ? (
                  <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                ) : (
                  <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                )}
              </svg>
            </button>
          )}
        </div>
      </div>

      {!home && open && (
        <nav className="nav__sheet" id="mobile-nav-sheet" aria-label={t("navMobileAria")}>
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                className={isActive ? "is-active" : undefined}
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {t(item.key)}
              </a>
            );
          })}
          <a
            className="nav__sheet-resume"
            href="/assets/resume.pdf"
            download
            onClick={() => setOpen(false)}
          >
            {t("ctaResume")}
          </a>
        </nav>
      )}
    </header>
  );
}
