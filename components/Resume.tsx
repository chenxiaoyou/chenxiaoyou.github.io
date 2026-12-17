"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/lib/i18n";
import { EDUCATION, EMPLOYMENT, WORKS } from "@/lib/resume";
import type { WorkEntry } from "@/lib/resume";
import { prefersReducedMotion } from "@/lib/theme";

const BACKGROUND_ROWS = [EMPLOYMENT, ...EDUCATION];

type FilterMode = "all" | "work" | "side";

function ArchitectureBlueprint({ entry }: { entry: WorkEntry }) {
  const { t } = useSite();
  const labels = entry.nodes.map((key) => t(key));
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHoveredNode(null);
  }, [entry.id]);

  useEffect(() => {
    setReducedMotion(prefersReducedMotion());
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = bodyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(event.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty("--my", `${(event.clientY - rect.top).toFixed(1)}px`);
  };

  const activeStageLabel =
    hoveredNode !== null
      ? `${t("bpStagePrefix")} 0${hoveredNode + 1} / 04 · ${labels[hoveredNode]}`
      : t("bpNodeHint");

  return (
    <div className="blueprint">
      <div className="blueprint__head">
        <span className="blueprint__title">{t(entry.titleKey)}</span>
        <span className="blueprint__caption">{t("blueprintCaption")}</span>
      </div>

      <div
        ref={bodyRef}
        className="blueprint__body"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoveredNode(null)}
      >
        <svg
          key={entry.id}
          className="blueprint__svg"
          viewBox="0 0 420 340"
          role="group"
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
              <path d="M1 2l7 3-7 3z" className="bp-arrow" />
            </marker>
            <path id={`bp-flow-path-${entry.id}`} d="M210 68 V276" />
          </defs>

          {[0, 1, 2].map((segIdx) => {
            const y1 = 68 + segIdx * 86;
            const y2 = y1 + 36;
            const isHot =
              hoveredNode !== null && (hoveredNode === segIdx || hoveredNode === segIdx + 1);
            return (
              <line
                key={segIdx}
                x1="210"
                y1={y1}
                x2="210"
                y2={y2}
                className={`bp-link${isHot ? " is-hot" : ""}`}
                markerEnd="url(#bp-arrow)"
              />
            );
          })}

          <path d="M210 68v208" className="bp-signal" pathLength="1" />

          {/* Flowing telemetry dart along architecture spine */}
          {!reducedMotion ? (
            <g className="bp-dart">
              <path d="M 6 0 L -5 -4.2 L -2.2 0 L -5 4.2 Z" className="bp-dart__shape" />
              <animateMotion dur="2.8s" repeatCount="indefinite" rotate="auto">
                <mpath href={`#bp-flow-path-${entry.id}`} />
              </animateMotion>
            </g>
          ) : null}

          <path
            d="M350 302 H382 V42 H354"
            className={`bp-feedback${hoveredNode === 0 || hoveredNode === 3 ? " is-hot" : ""}`}
            fill="none"
            markerEnd="url(#bp-arrow)"
          />

          {labels.map((label, index) => {
            const y = 18 + index * 86;
            const isPrimary = index === 1 || index === 2;
            const isHovered = hoveredNode === index;
            return (
              <g
                key={`${entry.id}-${index}`}
                className={`bp-node-group${isHovered ? " is-hovered" : ""}`}
                transform={`translate(70, ${y})`}
                role="button"
                tabIndex={0}
                aria-label={`${t("bpStagePrefix")} 0${index + 1}: ${label}`}
                aria-pressed={isHovered}
                onMouseEnter={() => setHoveredNode(index)}
                onFocus={() => setHoveredNode(index)}
                onClick={() => setHoveredNode(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setHoveredNode(index);
                  }
                }}
              >
                <rect
                  x="0"
                  y="0"
                  width="280"
                  height="50"
                  rx="8"
                  className={isPrimary || isHovered ? "bp-node bp-node--accent" : "bp-node"}
                />
                <circle
                  cx="22"
                  cy="25"
                  r="4"
                  className={isPrimary || isHovered ? "bp-dot bp-dot--accent" : "bp-dot"}
                />
                <text x="38" y="30" className="bp-label">
                  {label}
                </text>
                <text x="264" y="29" textAnchor="end" className="bp-step-num">
                  0{index + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="blueprint__foot">
        <p className="blueprint__telemetry tabular" aria-live="polite">{activeStageLabel}</p>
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
  const [timelineProgress, setTimelineProgress] = useState(0);
  const ledgerRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const el = ledgerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.82;
      const end = vh * 0.22;
      const raw = (start - rect.top) / Math.max(1, rect.height + (start - end) * 0.35);
      setTimelineProgress(Math.max(0, Math.min(1, raw)));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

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
      <section className="section" id="works" aria-labelledby="works-h">
        <div className="container">
          <div className="section__head">
            <div className="section__head-copy">
              <h2 id="works-h" className="section__title">{t("selectedWorkH")}</h2>
              <p className="section__lead">{t("selectedWorkLine")}</p>
            </div>

            <div className="segmented" role="group" aria-label={t("filterAria")}>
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
                    aria-pressed={isSelected}
                    className={`segmented__tab${isSelected ? " is-active" : ""}`}
                    onClick={() => handleFilterChange(tab.id)}
                  >
                    {t(tab.key)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="works-grid">
            <ul className="work-list">
              {visibleWorks.map((entry) => {
                const isSelected = activeWork.id === entry.id;
                return (
                  <li
                    key={entry.id}
                    className={`work-row${isSelected ? " is-selected" : ""}`}
                    data-tone={entry.tone}
                  >
                    <button
                      type="button"
                      className="work-row__trigger"
                      onClick={() => setSelectedId(entry.id)}
                      aria-pressed={isSelected}
                    >
                      <div className="work-row__top">
                        <h3 className="work-row__title">{t(entry.titleKey)}</h3>
                        <span className="work-row__meta">
                          <span>{t(entry.kind === "work" ? "cardKindWork" : "cardKindSide")}</span>
                          <span aria-hidden="true">·</span>
                          <span className="work-row__status">{t(entry.statusKey)}</span>
                        </span>
                      </div>

                      <p className="work-row__desc">
                        {t(entry.lineKey)} {t(entry.bodyKey)}
                      </p>

                      <div className="work-row__stack">
                        {entry.stack.map((item, idx) => {
                          const text = item.labelKey ? t(item.labelKey) : item.label;
                          const key = item.labelKey ?? item.label;
                          return (
                            <span className="stack-item" key={key}>
                              {idx > 0 ? <span className="stack-sep" aria-hidden="true">/</span> : null}
                              {item.icon ? (
                                <img
                                  src={`/assets/icons/${item.icon}.svg`}
                                  alt=""
                                  width="15"
                                  height="15"
                                  loading="lazy"
                                  decoding="async"
                                />
                              ) : null}
                              <span>{text}</span>
                            </span>
                          );
                        })}
                      </div>
                    </button>

                    {entry.href ? (
                      <div className="work-row__link">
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

            <aside className="blueprint-aside">
              <ArchitectureBlueprint entry={activeWork} />
            </aside>
          </div>
        </div>
      </section>

      <section className="section" id="experience" aria-labelledby="exp-h">
        <div className="container">
          <div className="editorial-split">
            <div className="editorial-split__aside">
              <h2 id="exp-h" className="section__title">{t("backgroundH")}</h2>
              <p className="section__lead">{t("backgroundLine")}</p>
            </div>

            <div className="ledger-wrap">
              <div className="ledger-rail" aria-hidden="true">
                <div
                  className="ledger-rail__fill"
                  style={{ transform: `scaleY(${timelineProgress.toFixed(3)})` }}
                />
              </div>

              <ul className="ledger" ref={ledgerRef}>
                {BACKGROUND_ROWS.map((row, idx) => {
                  const threshold = idx / Math.max(1, BACKGROUND_ROWS.length);
                  const isLit = timelineProgress >= threshold * 0.85;
                  return (
                    <li
                      key={row.nameKey}
                      className={`ledger__row${isLit ? " is-lit" : ""}`}
                      data-current={row.current ? "true" : undefined}
                    >
                      <span className="ledger__node" aria-hidden="true" />
                      <div className="ledger__top">
                        <div className="ledger__org">
                          <span className="ledger__logo" aria-hidden="true">
                            <img src={row.logo} alt="" width="26" height="26" loading="lazy" decoding="async" />
                          </span>
                          <div className="ledger__meta">
                            <h3 className="ledger__name">{t(row.nameKey)}</h3>
                            <p className="ledger__sub">{t(row.subKey)}</p>
                          </div>
                        </div>

                        <div className="ledger__right">
                          <span className="ledger__date tabular">{t(row.valueKey)}</span>
                          {row.cityId && row.coordsShort ? (
                            <Link
                              className="ledger__coord tabular"
                              href={`/coordinates/?city=${row.cityId}`}
                              title={t("expCoordLinkTitle")}
                            >
                              {row.coordsShort} ↗
                            </Link>
                          ) : null}
                        </div>
                      </div>

                      {row.duties ? (
                        <ul className="ledger__duties">
                          {row.duties.map((dutyKey) => (
                            <li key={dutyKey}>{t(dutyKey)}</li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
