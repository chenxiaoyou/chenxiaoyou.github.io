"use client";

import { useEffect } from "react";
import { useSite } from "@/lib/i18n";

export default function ArchiveRedirect() {
  const { t } = useSite();

  useEffect(() => {
    window.location.replace("/");
  }, []);

  return (
    <main className="container redirect-shell" id="top" tabIndex={-1}>
      <div className="redirect-shell__inner">
        <h1 className="section__title">{t("archiveMovedHeading")}</h1>
        <p className="section__lead">{t("archiveMovedDesc")}</p>
        <a className="btn-primary" href="/">
          {t("archiveMovedCta")}
        </a>
      </div>
    </main>
  );
}
