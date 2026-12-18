import { useState } from "react";
import { SITE_META } from "@/lib/site-data";
import { useSite } from "@/lib/useSite";

export default function ContactSection() {
  const { t } = useSite();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SITE_META.email);
    } catch {
      const el = document.createElement("textarea");
      el.value = SITE_META.email;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand("copy");
      } catch {}
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section id="contact" className="site-container pt-14 pb-4" aria-labelledby="contact-heading">
      <div className="precision-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="relative z-10 space-y-2 max-w-xl">
          <h2 id="contact-heading" className="section-heading">
            {t("contactHeading")}
          </h2>
          <p className="text-body" style={{ color: "var(--ink-muted)" }}>
            {t("contactLead")}
          </p>
          <p className="font-mono-code text-meta pt-1" style={{ color: "var(--accent)" }}>
            <a href={`mailto:${SITE_META.email}`} className="no-underline hover:underline">
              {SITE_META.email}
            </a>
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="btn-primary min-h-[44px]"
          >
            {copied ? `${t("contactCopied")} ✓` : t("contactCopyEmail")}
          </button>

          <span
            className="hidden sm:inline-block w-px h-5"
            style={{ backgroundColor: "var(--border-strong)" }}
            aria-hidden="true"
          />

          <div className="inline-flex items-center gap-2" role="group" aria-label="Quick links">
            <a
              href={SITE_META.resumePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-action"
              aria-label={t("contactResume")}
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M5.5 2.75h6.1l3.65 3.65v10.85a1 1 0 0 1-1 1h-8.75a1 1 0 0 1-1-1V3.75a1 1 0 0 1 1-1Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M11.5 2.75v3.75h3.75M10 9.25v5M7.8 12.1 10 14.3l2.2-2.2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="icon-tooltip">{t("heroResumeCta")}</span>
            </a>

            <a
              href={SITE_META.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-action"
              aria-label="GitHub"
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M10 2a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8 8 0 0 0 10 2Z"
                />
              </svg>
              <span className="icon-tooltip">GitHub</span>
            </a>

            <a
              href={`mailto:${SITE_META.email}`}
              className="icon-action"
              aria-label="Email"
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <rect
                  x="2.75"
                  y="4.5"
                  width="14.5"
                  height="11"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M3.5 6l6.5 4.75L16.5 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="icon-tooltip">Email</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
