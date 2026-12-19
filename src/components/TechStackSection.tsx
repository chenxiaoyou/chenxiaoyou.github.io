import { useState } from "react";
import { TECH_STACK, type StackGroupKey, type StackIconKey } from "@/lib/site-data";
import { useSite } from "@/lib/useSite";

type StackFilter = "all" | StackGroupKey;

function StackInlineIcon({ iconKey }: { iconKey: StackIconKey }) {
  switch (iconKey) {
    case "astro":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="w-[18px] h-[18px] mt-0.5 shrink-0" aria-hidden="true">
          <path d="M9.1 3.5h5.8l4.4 12.6a.6.6 0 0 1-.82.74l-3.48-1.54L12 10l-3 5.3-3.48 1.54a.6.6 0 0 1-.82-.74L9.1 3.5Z" fill="#FF5D01" />
          <path d="M9.3 17.5c.8 1.5 2 2.4 2.7 3 .7-.6 1.9-1.5 2.7-3-1.4.4-4 .4-5.4 0Z" fill="#FF5D01" opacity="0.85" />
        </svg>
      );
    case "react":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="w-[18px] h-[18px] mt-0.5 shrink-0" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="#00D8FF" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#00D8FF" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#00D8FF" strokeWidth="1.4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#00D8FF" strokeWidth="1.4" transform="rotate(120 12 12)" />
        </svg>
      );
    case "tailwind":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="w-[18px] h-[18px] mt-0.5 shrink-0" aria-hidden="true">
          <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.4 10.85 14.54 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.6 7.15 14.46 6 12 6ZM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.4 16.85 9.54 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.6 13.15 9.46 12 7 12Z" fill="#38BDF8" />
        </svg>
      );
    case "agent":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="w-[18px] h-[18px] mt-0.5 shrink-0" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3.5" stroke="var(--accent)" strokeWidth="1.7" />
          <path d="m7.5 10 2.5 2-2.5 2M12.5 14h4" stroke="var(--accent)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "eval":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="w-[18px] h-[18px] mt-0.5 shrink-0" aria-hidden="true">
          <path d="M12 4v16M7 20h10M4.5 9h15" stroke="var(--accent)" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M4.5 9 3 13.5a2.5 2.5 0 0 0 5 0L6.5 9M17.5 9 16 13.5a2.5 2.5 0 0 0 5 0L19.5 9" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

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
                  ) : item.iconKey ? (
                    <StackInlineIcon iconKey={item.iconKey} />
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
