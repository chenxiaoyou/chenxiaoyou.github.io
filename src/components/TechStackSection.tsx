import { useState } from "react";
import { TECH_STACK, type StackGroupKey } from "@/lib/site-data";
import { useSite } from "@/lib/useSite";

type StackFilter = "all" | StackGroupKey;

export default function TechStackSection() {
  const { lang, t } = useSite();
  const [active, setActive] = useState<StackFilter>("all");

  const visibleGroups =
    active === "all" ? TECH_STACK : TECH_STACK.filter((group) => group.key === active);

  return (
    <section id="stack" className="site-container py-7 sm:py-8 space-y-4 sm:space-y-5" aria-labelledby="stack-heading">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 id="stack-heading" className="section-heading">
            {t("stackHeading")}
          </h2>
          <p className="text-body max-w-2xl" style={{ color: "var(--ink-muted)" }}>
            {t("stackLead")}
          </p>
        </div>

        <div className="segmented-control self-start sm:self-auto overflow-x-auto max-w-full" role="tablist" aria-label={t("stackHeading")}>
          {(
            [
              { key: "all", label: t("stackAll") },
              { key: "frontend", label: t("stackFrontend") },
              { key: "backend", label: t("stackBackend") },
              { key: "ai-quality", label: t("stackAiQuality") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active === tab.key}
              onClick={() => setActive(tab.key)}
              className="segmented-control__item"
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-3.5 ${
          visibleGroups.length === 1 ? "md:grid-cols-1" : "md:grid-cols-3"
        }`}
      >
        {visibleGroups.map((group) => (
          <div key={group.key} className="precision-card p-4 sm:p-5 space-y-3">
            <div className="relative z-10 space-y-1">
              <h3 className="text-body font-semibold" style={{ color: "var(--accent)" }}>
                {lang === "zh" ? group.titleZh : group.titleEn}
              </h3>
              <p className="text-meta" style={{ color: "var(--ink-muted)" }}>
                {lang === "zh" ? group.descZh : group.descEn}
              </p>
            </div>

            <ul className="relative z-10 divide-y" style={{ borderColor: "var(--border)" }}>
              {group.items.map((item) => (
                <li
                  key={item.name}
                  className="py-2 first:pt-0.5 last:pb-0 flex items-start gap-3"
                  style={{ borderColor: "var(--border)" }}
                >
                  {item.icon ? (
                    <img
                      src={item.icon}
                      alt=""
                      width="18"
                      height="18"
                      className="w-[18px] h-[18px] mt-0.5 shrink-0"
                      loading="lazy"
                    />
                  ) : (
                    <span
                      className="w-[18px] h-[18px] mt-0.5 rounded-[5px] flex items-center justify-center font-mono-code text-meta shrink-0"
                      style={{ backgroundColor: "var(--surface-2)", color: "var(--accent)" }}
                      aria-hidden="true"
                    >
                      /
                    </span>
                  )}
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-body font-medium leading-snug" style={{ color: "var(--ink)" }}>
                      {item.name}
                    </div>
                    <div className="text-meta leading-snug" style={{ color: "var(--ink-subtle)" }}>
                      {lang === "zh" ? item.noteZh : item.noteEn}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
