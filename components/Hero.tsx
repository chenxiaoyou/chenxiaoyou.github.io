"use client";

import { useState } from "react";
import { useSite } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";

type Pillar = {
  id: "regression" | "gate" | "reliability";
  titleKey: TranslationKey;
  descKey: TranslationKey;
  position: readonly [number, number];
  glyph: string;
};

const PILLARS: readonly Pillar[] = [
  {
    id: "regression",
    titleKey: "pillarRegressionTitle",
    descKey: "pillarRegressionDesc",
    position: [118, 178],
    glyph: "M-14 0l9 7L14-6",
  },
  {
    id: "gate",
    titleKey: "pillarGateTitle",
    descKey: "pillarGateDesc",
    position: [290, 114],
    glyph: "M-13 4V-5h26v9M-7 4V0H7v4",
  },
  {
    id: "reliability",
    titleKey: "pillarReliabilityTitle",
    descKey: "pillarReliabilityDesc",
    position: [462, 178],
    glyph: "M-17 1h7l5-7L2 8l5-7h10",
  },
];

const signalPath = "M18 238h42l58-35h62l110-64h62l110 64h58l42 24";

export default function Hero() {
  const { t } = useSite();
  const [activeIndex, setActiveIndex] = useState(0);
  const [replay, setReplay] = useState(0);

  return (
    <section className="dossier-open" id="hero" aria-labelledby="hero-h" data-enter>
      <div className="container dossier-open__grid">
        <div className="masthead">
          <p className="masthead__role">{t("name")} · {t("heroRole")}</p>
          <h1 id="hero-h" className="masthead__name">{t("heroHeadline")}</h1>
          <p className="masthead__lead">{t("leadLine")}</p>
          <a className="masthead__work-link" href="#works">
            {t("viewWork")}
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M8 3.5v9m0 0 3.7-3.7M8 12.5 4.3 8.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>

        <div className="gate-stage" role="group" aria-labelledby="pipeline-title">
          <div className="gate-stage__head">
            <p id="pipeline-title">{t("pipelineStageLabel")}</p>
            <button
              className="gate-stage__replay"
              type="button"
              onClick={() => setReplay((value) => value + 1)}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M3 7a5 5 0 1 1 1 4m-1-7v3h3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {t("replayPipeline")}
            </button>
          </div>

          <div className="gate-schematic" aria-hidden="true">
            <svg key={replay} viewBox="0 0 580 296" fill="none" className="gate-schematic__svg">
              <g className="gate-schematic__circuits">
                <path d="M26 159h44l98-57h42l69-40h68l62 36h39l70 41h39" />
                <path d="M62 269h69l65-38h59l63-37h60l77 45h52" />
                <path d="M44 205h20l62-36h46l118-69h68l95 55h46l34 20h25" />
                <path d="M163 61h36l36-21h88l24 14h65m-245 208h65l37-22h66l33 19h48" />
                <circle cx="26" cy="159" r="3" />
                <circle cx="557" cy="139" r="3" />
                <circle cx="62" cy="269" r="3" />
                <circle cx="507" cy="239" r="3" />
              </g>
              <path d={signalPath} className="gate-schematic__rail" />
              <path d={signalPath} className="gate-schematic__pulse" pathLength="1" />
              <g className="gate-schematic__nodes">
                {PILLARS.map(({ id, position: [x, y], glyph }, index) => (
                  <g key={id} transform={`translate(${x} ${y})`}>
                    <g className={`gate-node${index === activeIndex ? " is-active" : ""}`}>
                      <path className="gate-node__outline" d="M0-47 82 0 0 47-82 0Z" />
                      <path className="gate-node__side" d="M-62 0 0 35 62 0v15L0 50-62 15Z" />
                      <path className="gate-node__face" d="M0 35 62 0v15L0 50Z" />
                      <path className="gate-node__top" d="M0-35 62 0 0 35-62 0Z" />
                      <path className="gate-node__inset" d="M0-23 41 0 0 23-41 0Z" />
                      <path className="gate-node__glyph" d={glyph} />
                      <path className="gate-node__pins" d="m10 36 8-4m6-3 8-4m6-3 8-4" />
                    </g>
                  </g>
                ))}
              </g>
            </svg>
          </div>

          <div className="gate-pillars" role="group" aria-label={t("pipelineAria")}>
            {PILLARS.map((pillar, idx) => {
              return (
                <button
                  key={pillar.id}
                  type="button"
                  aria-pressed={activeIndex === idx}
                  aria-controls="gate-pillar-desc"
                  className="gate-pillar"
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                >
                  {t(pillar.titleKey)}
                </button>
              );
            })}
          </div>
          <p className="gate-pillar__desc" id="gate-pillar-desc" aria-live="polite">
            <span key={activeIndex}>{t(PILLARS[activeIndex].descKey)}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
