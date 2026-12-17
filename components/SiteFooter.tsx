"use client";

import Link from "next/link";
import { useSite } from "@/lib/i18n";

export default function SiteFooter() {
  const { t } = useSite();

  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="footer__bar">
          <div className="footer__legal">
            <span className="footer__owner tabular">&copy; 2026 {t("name")}</span>
            <span className="footer__sep" aria-hidden="true">·</span>
            <span>{t("footerLegal")}</span>
          </div>

          <ul className="footer__links">
            <li>
              <Link href="/">{t("footerResume")}</Link>
            </li>
            <li>
              <Link href="/coordinates/">{t("navCoordinates")}</Link>
            </li>
            <li>
              <a className="footer__top-link" href="#top">
                <span>{t("footerTop")}</span>
                <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M8 12.5v-9m0 0-3.5 3.5M8 3.5l3.5 3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
