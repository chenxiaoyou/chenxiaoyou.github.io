"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSite } from "@/lib/i18n";

export default function SiteNav({ mode = "home" }: { mode?: "home" | "coordinates" }) {
  const { t, toggleLang } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const isCoordinates = mode === "coordinates";

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("site-theme", next);
    } catch {}
  };

  useEffect(() => {
    const updateScrollState = () => {
      setScrolled(window.scrollY > (isCoordinates ? 12 : 110));
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollState);
    };
  }, [isCoordinates]);

  return (
    <>
      <a className="skip-link" href="#top">{t("skip")}</a>
      <header
        className={`nav${isCoordinates ? "" : " nav--home"}${scrolled ? " is-scrolled" : ""}`}
        aria-hidden={!isCoordinates && !scrolled ? true : undefined}
      >
        <div className="container nav__bar">
          {isCoordinates ? (
            <Link className="nav__back" href="/">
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
              <span>{t("backResume")}</span>
            </Link>
          ) : (
            <a className="nav__brand" href="#top" tabIndex={scrolled ? 0 : -1}>
              {t("name")}
            </a>
          )}

          <div className="nav__controls">
            <div className="nav__util-group">
              {!isCoordinates && (
                <>
                  <Link
                    className="nav__util nav__util--accent"
                    href="/coordinates/"
                    aria-label={t("navCoordinates")}
                    title={t("navCoordinates")}
                    tabIndex={scrolled ? 0 : -1}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
                      <polygon
                        points="15.8,8.2 13.4,13.4 8.2,15.8 10.6,10.6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Link>

                  <a
                    className="nav__util"
                    href="/assets/resume.pdf"
                    download
                    aria-label={t("ctaResume")}
                    title={t("ctaResume")}
                    tabIndex={scrolled ? 0 : -1}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M12 3v11m0 0 4.5-4.5M12 14l-4.5-4.5M4.5 20h15"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>

                  <span className="icon-bar__divider" aria-hidden="true" />
                </>
              )}

              <button
                className="nav__util"
                type="button"
                onClick={toggleTheme}
                aria-label={t("themeToggleAria")}
                title={t("themeToggleAria")}
                tabIndex={isCoordinates || scrolled ? 0 : -1}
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
                className="nav__util"
                type="button"
                onClick={toggleLang}
                aria-label={t("langToggleAria")}
                title={t("langToggleAria")}
                tabIndex={isCoordinates || scrolled ? 0 : -1}
              >
                {t("langOther")}
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
