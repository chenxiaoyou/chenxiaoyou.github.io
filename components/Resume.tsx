"use client";

import { useState } from "react";
import { useSite } from "@/lib/i18n";
import { EDUCATION, EMPLOYMENT, WORKS } from "@/lib/resume";
import type { WorkEntry } from "@/lib/resume";

const BACKGROUND_ROWS = [EMPLOYMENT, ...EDUCATION];

type FilterMode = "all" | "work" | "side";

function ArchitectureBlueprint({ entry }: { entry: WorkEntry }) {
  const { t } = useSite();
  const labels = entry.nodes.map((key) => t(key));

  return (
    <div className="blueprint" aria-live="polite">
      <div className="blueprint__head">
        <span className="blueprint__title">{t(entry.titleKey)}</span>
        <span className="blueprint__caption">{t("blueprintCaption")}</span>
      </div>

      <svg
        key={entry.id}
        className="blueprint__svg"
        viewBox="0 0 420 340"
        role="img"
        aria-label={`${t(entry.titleKey)} ${t("blueprintCaption")}`}
      >
        <defs>
          <marker
            id="bp-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M1 2l7 3-7 3z" className="bp-arrow-head" />
          </marker>
        </defs>

        {/* Precision structural guide rails */}
        <line x1="210" y1="68" x2="210" y2="104" className="bp-link" markerEnd="url(#bp-arrow)" />
        <line x1="210" y1="154" x2="210" y2="190" className="bp-link" markerEnd="url(#bp-arrow)" />
        <line x1="210" y1="240" x2="210" y2="276" className="bp-link" markerEnd="url(#bp-arrow)" />
        <path d="M210 68v208" className="bp-signal" pathLength="1" />

        {/* Feedback loop rail on right */}
        <path
          d="M350 302 H382 V42 H354"
          className="bp-feedback"
          fill="none"
          markerEnd="url(#bp-arrow)"
        />

        {labels.map((label, index) => {
          const y = 18 + index * 86;
          const isPrimary = index === 1 || index === 2;
          return (
            <g key={`${entry.id}-${index}`} transform={`translate(70, ${y})`}>
              <rect
                x="0"
                y="0"
                width="280"
                height="50"
                rx="8"
                className={isPrimary ? "bp-node bp-node--accent" : "bp-node"}
              />
              <circle
                cx="22"
                cy="25"
                r="4"
                className={isPrimary ? "bp-dot bp-dot--accent" : "bp-dot"}
              />
              <text x="38" y="30" className="bp-label">
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="blueprint__foot">
        <p className="blueprint__summary">{t(entry.bodyKey)}</p>
        {entry.href ? (
          <a
            className="text-link"
            href={entry.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{t("projectRepoLink")}</span>
            <svg className="text-link__arrow" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        ) : null}
      </div>
    </div>
  );
}

export default function Resume() {
  const { t } = useSite();
  const [filter, setFilter] = useState<FilterMode>("all");
  const [selectedId, setSelectedId] = useState<WorkEntry["id"]>("api");

  const visibleWorks =
    filter === "all" ? WORKS : WORKS.filter((item) => item.kind === filter);

  const activeWork =
    visibleWorks.find((item) => item.id === selectedId) ?? visibleWorks[0] ?? WORKS[0];

  const handleFilterChange = (next: FilterMode) => {
    setFilter(next);
    const nextList = next === "all" ? WORKS : WORKS.filter((item) => item.kind === next);
    if (!nextList.some((item) => item.id === selectedId) && nextList[0]) {
      setSelectedId(nextList[0].id);
    }
  };

  return (
    <>
      <section className="section" id="experience" aria-labelledby="exp-h">
        <div className="container">
          <div className="split-editorial">
            <div className="split-editorial__aside">
              <h2 id="exp-h">{t("backgroundH")}</h2>
              <p className="section-intro">{t("backgroundLine")}</p>
              <blockquote className="colophon-motto">
                <p>{t("motto")}</p>
              </blockquote>
            </div>

            <div className="split-editorial__main">
              <ul className="ledger">
                {BACKGROUND_ROWS.map((row) => (
                  <li
                    key={row.nameKey}
                    className="ledger__row"
                    data-current={row.current ? "true" : undefined}
                  >
                    <div className="ledger__org">
                      <span className="ledger__logo" aria-hidden="true">
                        <img src={row.logo} alt="" width="24" height="24" loading="lazy" />
                      </span>
                      <div className="ledger__meta">
                        <h3 className="ledger__name">{t(row.nameKey)}</h3>
                        <p className="ledger__sub">{t(row.subKey)}</p>
                      </div>
                    </div>
                    <span className="ledger__date tabular">{t(row.valueKey)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="works" aria-labelledby="works-h">
        <div className="container">
          <div className="works-header">
            <div className="works-header__copy">
              <h2 id="works-h">{t("selectedWorkH")}</h2>
              <p className="section-intro">{t("selectedWorkLine")}</p>
            </div>

            <div className="segmented" role="tablist" aria-label={t("filterAria")}>
              {(
                [
                  { id: "all", key: "filterAll" },
                  { id: "work", key: "filterWork" },
                  { id: "side", key: "filterSide" },
                ] as const
              ).map((tab) => {
                const isSelected = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`segmented__tab${isSelected ? " is-active" : ""}`}
                    onClick={() => handleFilterChange(tab.id)}
                  >
                    {t(tab.key)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="works-layout">
            <ul className="work-list">
              {visibleWorks.map((entry) => {
                const isSelected = activeWork.id === entry.id;
                return (
                  <li
                    key={entry.id}
                    className={`work-item${isSelected ? " is-selected" : ""}`}
                    data-tone={entry.tone}
                  >
                    <button
                      type="button"
                      className="work-item__trigger"
                      onClick={() => setSelectedId(entry.id)}
                      aria-pressed={isSelected}
                    >
                      <div className="work-item__meta">
                        <span>{t(entry.kind === "work" ? "cardKindWork" : "cardKindSide")}</span>
                        <span aria-hidden="true">·</span>
                        <span className="work-item__status">{t(entry.statusKey)}</span>
                      </div>

                      <h3 className="work-item__title">{t(entry.titleKey)}</h3>

                      <p className="work-item__desc">
                        {t(entry.lineKey)} {t(entry.bodyKey)}
                      </p>

                      <div className="work-item__stack">
                        {entry.stack.map((item, idx) => {
                          const text = item.labelKey ? t(item.labelKey) : item.label;
                          const key = item.labelKey ?? item.label;
                          return (
                            <span className="stack-token" key={key}>
                              {idx > 0 ? <span className="stack-sep" aria-hidden="true">/</span> : null}
                              {item.icon ? (
                                <img
                                  src={`/assets/icons/${item.icon}.svg`}
                                  alt=""
                                  width="15"
                                  height="15"
                                  loading="lazy"
                                />
                              ) : null}
                              <span>{text}</span>
                            </span>
                          );
                        })}
                      </div>
                    </button>

                    {entry.href ? (
                      <div className="work-item__link-row">
                        <a
                          className="text-link"
                          href={entry.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>{t("projectRepoLink")}</span>
                          <svg className="text-link__arrow" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                            <path
                              d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </a>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            <aside className="works-stage">
              <ArchitectureBlueprint entry={activeWork} />
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
