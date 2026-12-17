"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSite } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n";
import { CORE_TOOLS } from "@/lib/resume";
import { isMacPlatform, prefersReducedMotion, toggleTheme } from "@/lib/theme";

type Pillar = {
  id: "regression" | "gate" | "reliability";
  titleKey: TranslationKey;
  subKey: TranslationKey;
  descKey: TranslationKey;
  x: number;
  iconPath: string;
};

const PILLARS: readonly Pillar[] = [
  {
    id: "regression",
    titleKey: "pillarRegressionTitle",
    subKey: "pillarRegressionSub",
    descKey: "pillarRegressionDesc",
    x: 24,
    iconPath: "M12 21l5 5 11-11",
  },
  {
    id: "gate",
    titleKey: "pillarGateTitle",
    subKey: "pillarGateSub",
    descKey: "pillarGateDesc",
    x: 348,
    iconPath: "M20 10l9 4v7c0 5-3.8 8.6-9 10-5.2-1.4-9-5-9-10v-7l9-4z",
  },
  {
    id: "reliability",
    titleKey: "pillarReliabilityTitle",
    subKey: "pillarReliabilitySub",
    descKey: "pillarReliabilityDesc",
    x: 672,
    iconPath: "M9 21h5l3.5-7 4.5 13 3.5-6h5.5",
  },
];

type SimPhase = "idle" | "running" | "blocked" | "feedback" | "passed" | "recovered";
type NodeStatus = "idle" | "passed" | "blocked";
type PacketMeta = {
  tone: "ok" | "fault";
  label: string;
  placement: "top" | "bottom";
};

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function sampleFeedbackPath(t: number): { x: number; y: number } {
  // M 480 164 V 200 H 156 V 164 (lengths: 36, 324, 36 => total 396)
  const clamped = Math.max(0, Math.min(1, t));
  const dist = clamped * 396;
  if (dist <= 36) {
    return { x: 480, y: 164 + dist };
  }
  if (dist <= 360) {
    return { x: 480 - (dist - 36), y: 200 };
  }
  return { x: 156, y: 200 - (dist - 360) };
}

export default function OpeningDossier() {
  const { t, toggleLang } = useSite();
  const [activeIndex, setActiveIndex] = useState(0);
  const [replay, setReplay] = useState(0);
  const [simPhase, setSimPhase] = useState<SimPhase>("idle");
  const [nodeStates, setNodeStates] = useState<[NodeStatus, NodeStatus, NodeStatus]>([
    "idle",
    "idle",
    "idle",
  ]);
  const [packetMeta, setPacketMeta] = useState<PacketMeta | null>(null);
  const [isMac, setIsMac] = useState(true);

  const rafRef = useRef<number | null>(null);
  const packetGroupRef = useRef<SVGGElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const simSnapRef = useRef<{
    active: number;
    phase: SimPhase;
    nodes: string;
    meta: string;
  }>({ active: 0, phase: "idle", nodes: "idle,idle,idle", meta: "" });

  const activePillar = PILLARS[activeIndex];

  useEffect(() => {
    setIsMac(isMacPlatform());
  }, []);

  const stopSimulation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    simSnapRef.current = { active: 0, phase: "idle", nodes: "idle,idle,idle", meta: "" };
    setPacketMeta(null);
    setSimPhase("idle");
    setNodeStates(["idle", "idle", "idle"]);
  }, []);

  const runSimulation = useCallback((mode: "release" | "fault") => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    setReplay((count) => count + 1);
    setActiveIndex(0);
    setSimPhase("running");
    setNodeStates(["idle", "idle", "idle"]);
    simSnapRef.current = { active: 0, phase: "running", nodes: "idle,idle,idle", meta: "" };

    if (prefersReducedMotion()) {
      setPacketMeta(null);
      setActiveIndex(mode === "fault" ? 1 : 2);
      setNodeStates(["passed", "passed", "passed"]);
      setSimPhase(mode === "fault" ? "recovered" : "passed");
      return;
    }

    const syncState = (
      nextActive: number,
      nextPhase: SimPhase,
      nextNodes: [NodeStatus, NodeStatus, NodeStatus],
      nextMeta: PacketMeta | null
    ) => {
      const snap = simSnapRef.current;
      if (snap.active !== nextActive) {
        snap.active = nextActive;
        setActiveIndex(nextActive);
      }
      if (snap.phase !== nextPhase) {
        snap.phase = nextPhase;
        setSimPhase(nextPhase);
      }
      const nodesKey = nextNodes.join(",");
      if (snap.nodes !== nodesKey) {
        snap.nodes = nodesKey;
        setNodeStates(nextNodes);
      }
      const metaKey = nextMeta ? `${nextMeta.tone}|${nextMeta.label}|${nextMeta.placement}` : "";
      if (snap.meta !== metaKey) {
        snap.meta = metaKey;
        setPacketMeta(nextMeta);
      }
    };

    const setPacketPos = (x: number, y: number) => {
      if (packetGroupRef.current) {
        packetGroupRef.current.setAttribute("transform", `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
      }
    };

    const startMs = performance.now();

    if (mode === "release") {
      const TOTAL = 3100;
      syncState(0, "running", ["idle", "idle", "idle"], {
        tone: "ok",
        label: "PR #a4f9c2",
        placement: "top",
      });

      const tick = (now: number) => {
        const elapsed = now - startMs;
        if (elapsed >= TOTAL) {
          syncState(2, "passed", ["passed", "passed", "passed"], null);
          rafRef.current = null;
          return;
        }

        const x = lerp(56, 904, elapsed / TOTAL);
        setPacketPos(x, 26);

        if (elapsed < 1050) {
          syncState(
            0,
            "running",
            [elapsed > 520 ? "passed" : "idle", "idle", "idle"],
            { tone: "ok", label: "PR #a4f9c2", placement: "top" }
          );
        } else if (elapsed < 2100) {
          syncState(
            1,
            "running",
            ["passed", elapsed > 1600 ? "passed" : "idle", "idle"],
            { tone: "ok", label: "PR #a4f9c2", placement: "top" }
          );
        } else {
          syncState(
            2,
            "running",
            ["passed", "passed", elapsed > 2600 ? "passed" : "idle"],
            { tone: "ok", label: "PR #a4f9c2", placement: "top" }
          );
        }

        rafRef.current = window.requestAnimationFrame(tick);
      };
      rafRef.current = window.requestAnimationFrame(tick);
      return;
    }

    // Fault injection mode: Pass Regression -> Blocked at CI Gate -> Loop back -> Patch & Pass all
    const T_HIT_GATE = 1550;
    const T_HOLD_BLOCK = 2750;
    const T_FEEDBACK_END = 4250;
    const T_RECOVER_END = 6400;

    syncState(0, "running", ["idle", "idle", "idle"], {
      tone: "ok",
      label: "PR #f8e21d",
      placement: "top",
    });

    const tick = (now: number) => {
      const elapsed = now - startMs;
      if (elapsed >= T_RECOVER_END) {
        syncState(2, "recovered", ["passed", "passed", "passed"], null);
        rafRef.current = null;
        return;
      }

      if (elapsed < T_HIT_GATE) {
        const x = lerp(56, 480, elapsed / T_HIT_GATE);
        const isWarning = elapsed > 1180;
        setPacketPos(x, 26);
        syncState(
          elapsed < 980 ? 0 : 1,
          isWarning ? "blocked" : "running",
          [elapsed > 580 ? "passed" : "idle", isWarning ? "blocked" : "idle", "idle"],
          { tone: isWarning ? "fault" : "ok", label: "PR #f8e21d", placement: "top" }
        );
      } else if (elapsed < T_HOLD_BLOCK) {
        setPacketPos(480, 26);
        syncState(1, "blocked", ["passed", "blocked", "idle"], {
          tone: "fault",
          label: "BLOCKED",
          placement: "top",
        });
      } else if (elapsed < T_FEEDBACK_END) {
        const pt = sampleFeedbackPath((elapsed - T_HOLD_BLOCK) / (T_FEEDBACK_END - T_HOLD_BLOCK));
        setPacketPos(pt.x, pt.y);
        syncState(0, "feedback", ["passed", "blocked", "idle"], {
          tone: "fault",
          label: "+1 case",
          placement: "bottom",
        });
      } else {
        const progress = (elapsed - T_FEEDBACK_END) / (T_RECOVER_END - T_FEEDBACK_END);
        const x = lerp(156, 904, progress);
        setPacketPos(x, 26);
        const meta: PacketMeta = { tone: "ok", label: "PR #f8e21d ✓", placement: "top" };
        if (progress < 0.35) {
          syncState(0, "running", ["passed", "idle", "idle"], meta);
        } else if (progress < 0.72) {
          syncState(1, "running", ["passed", progress > 0.5 ? "passed" : "idle", "idle"], meta);
        } else {
          syncState(2, "running", ["passed", "passed", progress > 0.85 ? "passed" : "idle"], meta);
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const onExternalFault = () => {
      const target = document.getElementById("capabilities");
      target?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "center",
      });
      runSimulation("fault");
    };
    window.addEventListener("resume:inject-fault", onExternalFault);
    return () => {
      window.removeEventListener("resume:inject-fault", onExternalFault);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [runSimulation]);

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") nextIdx = (index + 1) % PILLARS.length;
    else if (event.key === "ArrowLeft") nextIdx = (index - 1 + PILLARS.length) % PILLARS.length;
    else if (event.key === "Home") nextIdx = 0;
    else if (event.key === "End") nextIdx = PILLARS.length - 1;
    if (nextIdx !== null) {
      event.preventDefault();
      stopSimulation();
      setActiveIndex(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const simStatusKey: TranslationKey | null =
    simPhase === "passed"
      ? "wbStatusReleasePass"
      : simPhase === "blocked"
        ? "wbStatusFaultBlocked"
        : simPhase === "feedback"
          ? "wbStatusFaultFeedback"
          : simPhase === "recovered"
            ? "wbStatusFaultRecovered"
            : null;

  const cmdLabel = isMac ? "⌘K" : "Ctrl K";
  const cmdAria = isMac ? t("cmdOpenAria") : t("cmdOpenAriaCtrl");

  return (
    <section className="opening" aria-labelledby="hero-h">
      <div className="container">
        <header className="masthead">
          <div className="masthead__identity">
            <img
              className="masthead__portrait"
              src="/assets/profile.png"
              alt={t("avatarAlt")}
              width="88"
              height="88"
              decoding="async"
              fetchPriority="high"
            />
            <div className="masthead__titles">
              <h1 id="hero-h" className="masthead__name">{t("h1")}</h1>
              <p className="masthead__role tabular" aria-label={t("heroRole")}>
                <span className="role-seg">{t("heroRoleCompany")}</span>
                <span className="role-seg">{t("heroRoleTitle")}</span>
                <span className="role-seg">{t("heroRolePeriod")}</span>
              </p>
            </div>
          </div>

          <div className="masthead__actions" role="toolbar" aria-label="Quick actions">
            <a
              className="btn-primary masthead__cta"
              href="/assets/resume.pdf"
              download
            >
              <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 3v11m0 0 4.5-4.5M12 14l-4.5-4.5M4.5 20h15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{t("ctaResume")}</span>
            </a>

            <Link
              className="nav__util nav__util--accent"
              href="/coordinates/"
              aria-label={t("navCoordinates")}
              title={t("navCoordinates")}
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
              href="mailto:chenxiaoyou19@gmail.com"
              aria-label="Email: chenxiaoyou19@gmail.com"
              title="chenxiaoyou19@gmail.com"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="m3.5 6.5 8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>

            <a
              className="nav__util"
              href="https://github.com/chenxiaoyou"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub: github.com/chenxiaoyou"
              title="github.com/chenxiaoyou"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
                />
              </svg>
            </a>

            <span className="icon-bar__divider" aria-hidden="true" />

            <button
              className="nav__util nav__util--kbd"
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("resume:open-palette"))}
              aria-label={cmdAria}
              title={cmdAria}
            >
              {cmdLabel}
            </button>

            <button
              className="nav__util"
              type="button"
              onClick={toggleTheme}
              aria-label={t("themeToggleAria")}
              title={t("themeToggleAria")}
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
            >
              {t("langOther")}
            </button>
          </div>
        </header>

        <div className="masthead__summary">
          <p className="masthead__bio">{t("leadLine")}</p>
          <ul className="masthead__stack" aria-label="Core stack">
            {CORE_TOOLS.map((tool, index) => (
              <li key={tool}>
                {index > 0 ? <span className="masthead__stack-sep" aria-hidden="true">/ </span> : null}
                <span>{tool}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="workbench" id="capabilities" aria-labelledby="cap-h">
          <div className="workbench__header">
            <div className="workbench__title-group">
              <h2 id="cap-h" className="workbench__heading">{t("workbenchHeading")}</h2>
              <span className="workbench__demo-tag">{t("wbDemoBadge")}</span>
            </div>

            <div className="workbench__controls">
              <div className="segmented" role="tablist" aria-label={t("pipelineAria")}>
                {PILLARS.map((pillar, index) => {
                  const isSelected = activeIndex === index;
                  return (
                    <button
                      key={pillar.id}
                      ref={(el) => {
                        tabRefs.current[index] = el;
                      }}
                      id={`wb-tab-${pillar.id}`}
                      type="button"
                      role="tab"
                      tabIndex={isSelected ? 0 : -1}
                      aria-selected={isSelected}
                      aria-controls="workbench-detail"
                      className={`segmented__tab${isSelected ? " is-active" : ""}`}
                      onClick={() => {
                        stopSimulation();
                        setActiveIndex(index);
                      }}
                      onKeyDown={(event) => onTabKeyDown(event, index)}
                    >
                      {t(pillar.titleKey)}
                    </button>
                  );
                })}
              </div>

              <div className="workbench__sim-actions">
                <button
                  className="workbench__replay"
                  type="button"
                  onClick={() => runSimulation("release")}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M4.2 2.8 13 8l-8.8 5.2Z" fill="currentColor" />
                  </svg>
                  <span>{t("wbSimRelease")}</span>
                </button>

                <button
                  className="workbench__replay workbench__replay--fault"
                  type="button"
                  onClick={() => runSimulation("fault")}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M8.8 2 3.5 9h4.2l-.5 5 5.3-7H8.3Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{t("wbSimFault")}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="workbench__canvas">
            <svg
              key={`desktop-${replay}`}
              className="workbench__svg workbench__svg--desktop"
              viewBox="0 0 960 224"
              role="group"
              aria-label={t("pipelineAria")}
            >
              <defs>
                <marker
                  id="wb-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M1 2l7 3-7 3z" className="wb-arrow" />
                </marker>
                <marker
                  id="wb-arrow-fault"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M1 2l7 3-7 3z" className="wb-arrow wb-arrow--fault" />
                </marker>
              </defs>

              {/* Dedicated upper telemetry lane for live PR packet (never overlaps stage card text) */}
              <path d="M56 26 H904" className="wb-telemetry-rail" />

              {/* Main forward pipeline rail & ambient signal pulse */}
              <path d="M8 110 H952" className="wb-rail" />
              {!packetMeta ? <path d="M8 110 H952" className="wb-pulse" pathLength="1" /> : null}
              <line x1="288" y1="110" x2="344" y2="110" className="wb-rail" markerEnd="url(#wb-arrow)" />
              <line x1="612" y1="110" x2="668" y2="110" className="wb-rail" markerEnd="url(#wb-arrow)" />

              {/* Production-to-regression feedback rail */}
              <path
                d="M804 164 V200 H156 V168"
                className="wb-feedback"
                markerEnd="url(#wb-arrow)"
              />

              {/* Highlighted fault feedback rail from CI Gate back to Regression */}
              {simPhase === "feedback" ? (
                <path
                  d="M480 164 V200 H156 V168"
                  className="wb-feedback wb-feedback--fault"
                  markerEnd="url(#wb-arrow-fault)"
                />
              ) : null}

              {PILLARS.map((pillar, index) => {
                const isActive = activeIndex === index;
                const status = nodeStates[index];
                return (
                  <g
                    key={pillar.id}
                    className={`wb-node${isActive ? " is-active" : ""}${
                      status === "blocked" ? " is-blocked" : status === "passed" ? " is-passed" : ""
                    }`}
                    transform={`translate(${pillar.x}, 56)`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${t(pillar.titleKey)}: ${t(pillar.subKey)}`}
                    aria-pressed={isActive}
                    onClick={() => {
                      stopSimulation();
                      setActiveIndex(index);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        stopSimulation();
                        setActiveIndex(index);
                      }
                    }}
                    onMouseEnter={() => {
                      if (!packetMeta) setActiveIndex(index);
                    }}
                  >
                    <rect x="0" y="0" width="264" height="108" rx="10" className="wb-node__box" />
                    <rect x="16" y="0" width="232" height="3" rx="1.5" className="wb-node__bar" />
                    <rect x="18" y="34" width="40" height="40" rx="8" className="wb-node__icon-bg" />
                    <g transform="translate(18, 34)">
                      <path d={pillar.iconPath} className="wb-node__icon" />
                    </g>
                    <text x="70" y="52" className="wb-node__title">
                      {t(pillar.titleKey)}
                    </text>
                    <text x="70" y="76" className="wb-node__sub">
                      {t(pillar.subKey)}
                    </text>
                    {status !== "idle" ? (
                      <text
                        x="248"
                        y="24"
                        textAnchor="end"
                        className={`wb-node__badge wb-node__badge--${status}`}
                      >
                        {status === "blocked" ? "BLOCKED" : "PASS"}
                      </text>
                    ) : null}
                    <circle cx="0" cy="54" r="4" className="wb-port" />
                    <circle cx="264" cy="54" r="4" className="wb-port" />
                  </g>
                );
              })}

              {/* Live animated PR packet during simulation (positioned via ref for 0-re-render frames) */}
              {packetMeta ? (
                <g
                  ref={packetGroupRef}
                  className={`wb-packet wb-packet--${packetMeta.tone}`}
                  transform="translate(56, 26)"
                >
                  {packetMeta.placement === "top" ? (
                    <>
                      <line x1="0" y1="10" x2="0" y2="26" className="wb-packet__stem" />
                      <circle cx="0" cy="26" r="3.5" className="wb-packet__dot" />
                      <rect x="-50" y="-12" width="100" height="22" rx="6" className="wb-packet__pill" />
                      <text x="0" y="3" textAnchor="middle" className="wb-packet__label">
                        {packetMeta.label}
                      </text>
                    </>
                  ) : (
                    <>
                      <circle cx="0" cy="0" r="10" className="wb-packet__halo" />
                      <circle cx="0" cy="0" r="4.5" className="wb-packet__dot" />
                      <rect x="-38" y="-11" width="76" height="20" rx="5" className="wb-packet__pill" />
                      <text x="0" y="3" textAnchor="middle" className="wb-packet__label">
                        {packetMeta.label}
                      </text>
                    </>
                  )}
                </g>
              ) : null}
            </svg>

            <svg
              key={`mobile-${replay}`}
              className="workbench__svg workbench__svg--mobile"
              viewBox="0 0 340 380"
              role="group"
              aria-label={t("pipelineAria")}
            >
              <defs>
                <marker
                  id="wb-arrow-m"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M1 2l7 3-7 3z" className="wb-arrow" />
                </marker>
              </defs>

              <path d="M150 96 V290" className="wb-rail" />
              <path d="M150 96 V290" className="wb-pulse" pathLength="1" />
              <line x1="150" y1="96" x2="150" y2="142" className="wb-rail" markerEnd="url(#wb-arrow-m)" />
              <line x1="150" y1="226" x2="150" y2="272" className="wb-rail" markerEnd="url(#wb-arrow-m)" />

              <path
                d="M294 316 H326 V54 H298"
                className="wb-feedback"
                markerEnd="url(#wb-arrow-m)"
              />

              {PILLARS.map((pillar, index) => {
                const isActive = activeIndex === index;
                const status = nodeStates[index];
                const y = 14 + index * 130;
                return (
                  <g
                    key={pillar.id}
                    className={`wb-node${isActive ? " is-active" : ""}${
                      status === "blocked" ? " is-blocked" : status === "passed" ? " is-passed" : ""
                    }`}
                    transform={`translate(8, ${y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${t(pillar.titleKey)}: ${t(pillar.subKey)}`}
                    aria-pressed={isActive}
                    onClick={() => {
                      stopSimulation();
                      setActiveIndex(index);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        stopSimulation();
                        setActiveIndex(index);
                      }
                    }}
                  >
                    <rect x="0" y="0" width="286" height="82" rx="10" className="wb-node__box" />
                    <rect x="14" y="0" width="258" height="3" rx="1.5" className="wb-node__bar" />
                    <rect x="16" y="21" width="40" height="40" rx="8" className="wb-node__icon-bg" />
                    <g transform="translate(16, 21)">
                      <path d={pillar.iconPath} className="wb-node__icon" />
                    </g>
                    <text x="70" y="38" className="wb-node__title">
                      {t(pillar.titleKey)}
                    </text>
                    <text x="70" y="61" className="wb-node__sub">
                      {t(pillar.subKey)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div
            className={`workbench__detail${
              simPhase === "blocked" || simPhase === "feedback"
                ? " is-fault"
                : simPhase === "passed" || simPhase === "recovered"
                  ? " is-pass"
                  : ""
            }`}
            id="workbench-detail"
            role="tabpanel"
            aria-labelledby={`wb-tab-${activePillar.id}`}
            aria-live="polite"
          >
            <span className="workbench__detail-title">
              {simStatusKey
                ? simPhase === "blocked" || simPhase === "feedback"
                  ? "CI GATE"
                  : "VERIFIED"
                : t(activePillar.titleKey)}
            </span>
            <p key={simStatusKey ?? activePillar.id} className="workbench__detail-desc">
              {simStatusKey ? t(simStatusKey) : t(activePillar.descKey)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
