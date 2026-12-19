import { useEffect, useRef, useState } from "react";
import { useSite } from "@/lib/useSite";
import { prefersReducedMotion } from "@/lib/theme";

type SimMode = "release" | "fault";
type FaultPhase = "idle" | "blocked" | "feedback" | "recovered";

export default function HeroWorkbench() {
  const { t } = useSite();
  const [mode, setMode] = useState<SimMode>("release");
  const [phase, setPhase] = useState<FaultPhase>("idle");
  const [activeStage, setActiveStage] = useState<number>(1);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const runRelease = () => {
    clearTimers();
    setMode("release");
    setPhase("idle");
    setActiveStage(1);
    if (prefersReducedMotion()) {
      setActiveStage(3);
      return;
    }
    timersRef.current.push(
      window.setTimeout(() => setActiveStage(2), 450),
      window.setTimeout(() => setActiveStage(3), 950)
    );
  };

  const runFault = () => {
    clearTimers();
    setMode("fault");
    setPhase("blocked");
    setActiveStage(2);
    if (prefersReducedMotion()) {
      setPhase("recovered");
      setActiveStage(3);
      return;
    }
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase("feedback");
        setActiveStage(1);
      }, 1500),
      window.setTimeout(() => {
        setPhase("recovered");
        setActiveStage(3);
      }, 3100)
    );
  };

  const statusText =
    mode === "release"
      ? t("wbStatusIdle")
      : phase === "blocked"
        ? t("wbStatusBlocked")
        : phase === "feedback"
          ? t("wbStatusFeedback")
          : t("wbStatusRecovered");

  const statusTone =
    mode === "fault" && phase === "blocked"
      ? "#ef4444"
      : mode === "fault" && phase === "feedback"
        ? "#f59e0b"
        : "var(--status)";

  const stages = [
    { id: 1, title: t("wbStage1Title"), sub: t("wbStage1Sub"), code: "contracts.ts" },
    { id: 2, title: t("wbStage2Title"), sub: t("wbStage2Sub"), code: "pytest -m gate" },
    { id: 3, title: t("wbStage3Title"), sub: t("wbStage3Sub"), code: "langfuse.trace" },
  ];

  return (
    <div
      className="precision-card p-4 sm:p-5 space-y-3.5"
      aria-label={t("wbTitle")}
    >
      {/* Workbench Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: statusTone }}
            aria-hidden="true"
          />
          <span className="text-meta font-medium truncate" style={{ color: "var(--ink)" }}>
            {t("wbTitle")}
          </span>
        </div>

        <div className="segmented-control" role="group" aria-label={t("wbTitle")}>
          <button
            type="button"
            className="segmented-control__item"
            aria-pressed={mode === "release"}
            onClick={runRelease}
          >
            {t("wbRunRelease")}
          </button>
          <button
            type="button"
            className="segmented-control__item"
            aria-pressed={mode === "fault"}
            onClick={runFault}
          >
            {t("wbInjectFault")}
          </button>
        </div>
      </div>

      {/* Interactive 3-Stage Pipeline Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {stages.map((stage, idx) => {
          const isCurrent = activeStage === stage.id;
          const isBlocked = mode === "fault" && phase === "blocked" && stage.id === 2;
          const isFeedback = mode === "fault" && phase === "feedback" && stage.id === 1;
          const borderColor = isBlocked
            ? "#ef4444"
            : isFeedback
              ? "#f59e0b"
              : isCurrent
                ? "var(--accent)"
                : "var(--border)";
          const tintBg = isBlocked
            ? "rgba(239, 68, 68, 0.08)"
            : isFeedback
              ? "rgba(245, 158, 11, 0.08)"
              : isCurrent
                ? "var(--accent-soft)"
                : "var(--bg)";

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveStage(stage.id)}
              className="text-left rounded-[10px] border p-3.5 cursor-pointer transition-colors duration-150 flex flex-col justify-between gap-2"
              style={{ borderColor, backgroundColor: tintBg }}
              aria-pressed={isCurrent}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="font-mono-code text-meta tabular" style={{ color: isBlocked ? "#ef4444" : isCurrent ? "var(--accent)" : "var(--ink-subtle)" }}>
                  {stage.code}
                </span>
                {idx < stages.length - 1 ? (
                  <span className="hidden md:inline font-mono-code text-meta" style={{ color: "var(--ink-subtle)" }} aria-hidden="true">
                    →
                  </span>
                ) : (
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: isCurrent ? statusTone : "var(--border-strong)" }}
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="space-y-0.5">
                <div className="text-body font-medium" style={{ color: "var(--ink)" }}>
                  {stage.title}
                </div>
                <div className="text-meta" style={{ color: "var(--ink-muted)" }}>
                  {stage.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Status Readout Line */}
      <div
        className="relative z-10 flex items-start sm:items-center gap-2.5 px-3 py-2 rounded-[8px] border font-mono-code text-meta"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--bg)", color: "var(--ink-muted)" }}
        role="status"
        aria-live="polite"
      >
        <span className="shrink-0" style={{ color: statusTone }} aria-hidden="true">&gt;</span>
        <span className="min-w-0 break-words leading-relaxed sm:leading-normal">{statusText}</span>
      </div>
    </div>
  );
}
