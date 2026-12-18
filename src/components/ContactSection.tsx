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

          <a
            href={SITE_META.resumePdf}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-surface min-h-[44px]"
          >
            {t("contactResume")}
          </a>

          <a
            href={SITE_META.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-surface min-h-[44px]"
          >
            GitHub ↗
          </a>
        </div>
      </div>
    </section>
  );
}
