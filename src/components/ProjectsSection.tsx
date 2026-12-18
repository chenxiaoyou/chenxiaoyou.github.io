import { useState } from "react";
import { PROJECTS, type ProjectCategory, type ProjectItem } from "@/lib/site-data";
import { useSite } from "@/lib/useSite";

type FilterValue = "all" | ProjectCategory;

function ProjectBlueprint({
  project,
  lang,
  hint,
  stagePrefix,
}: {
  project: ProjectItem;
  lang: "zh" | "en";
  hint: string;
  stagePrefix: string;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const nodes = lang === "zh" ? project.nodesZh : project.nodesEn;

  return (
    <div
      className="rounded-[10px] border p-3.5 space-y-2.5"
      style={{ borderColor: "var(--border)", backgroundColor: "var(--bg)" }}
    >
      <div className="flex items-center justify-between gap-2 text-meta font-mono-code">
        <span style={{ color: "var(--ink-subtle)" }}>{hint}</span>
        <span className="tabular" style={{ color: "var(--accent)" }}>
          {stagePrefix} {selectedIdx + 1}/4
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {nodes.map((node, idx) => {
          const isActive = idx === selectedIdx;
          return (
            <button
              key={node}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              onMouseEnter={() => setSelectedIdx(idx)}
              aria-pressed={isActive}
              className="text-left px-3 py-2 rounded-[8px] border text-meta font-medium cursor-pointer transition-colors duration-150 flex items-center justify-between gap-2"
              style={{
                borderColor: isActive ? "var(--accent)" : "var(--border)",
                backgroundColor: isActive ? "var(--accent-soft)" : "var(--surface)",
                color: isActive ? "var(--ink)" : "var(--ink-muted)",
              }}
            >
              <span className="leading-snug">{node}</span>
              <span
                className="font-mono-code text-meta tabular shrink-0"
                style={{ color: isActive ? "var(--accent)" : "var(--ink-subtle)" }}
              >
                0{idx + 1}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ProjectsSection() {
  const { lang, t } = useSite();
  const [filter, setFilter] = useState<FilterValue>("all");

  const filtered =
    filter === "all" ? PROJECTS : PROJECTS.filter((item) => item.category === filter);

  const spotlight = filtered[0] ?? PROJECTS[0];
  const rest = filtered.slice(1);

  return (
    <section id="projects" className="site-container py-7 sm:py-8 space-y-4 sm:space-y-5" aria-labelledby="projects-heading">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 id="projects-heading" className="section-heading">
            {t("projectsHeading")}
          </h2>
          <p className="text-body max-w-2xl" style={{ color: "var(--ink-muted)" }}>
            {t("projectsLead")}
          </p>
        </div>

        <div className="segmented-control self-start sm:self-auto" role="tablist" aria-label={t("projectsHeading")}>
          {(
            [
              { value: "all", label: t("filterAll") },
              { value: "fullstack", label: t("filterFullstack") },
              { value: "quality", label: t("filterQuality") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={filter === tab.value}
              onClick={() => setFilter(tab.value)}
              className="segmented-control__item"
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Spotlight Card */}
      <article className="precision-card p-5 sm:p-6">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <h3 className="section-heading">
                  {lang === "en" && spotlight.nameEn ? spotlight.nameEn : spotlight.name}
                </h3>
                <span className="font-mono-code text-meta" style={{ color: "var(--accent)" }}>
                  {lang === "zh" ? spotlight.roleZh : spotlight.roleEn}
                </span>
              </div>
              <span className="font-mono-code text-meta" style={{ color: "var(--ink-subtle)" }}>
                {lang === "zh" ? spotlight.statusZh : spotlight.statusEn}
              </span>
            </div>

            <p className="text-body" style={{ color: "var(--ink)" }}>
              {lang === "zh" ? spotlight.summaryZh : spotlight.summaryEn}
            </p>
            <p className="text-body" style={{ color: "var(--ink-muted)" }}>
              {lang === "zh" ? spotlight.detailZh : spotlight.detailEn}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-meta font-mono-code" style={{ color: "var(--ink-muted)" }}>
                {spotlight.stack.map((tech) => (
                  <span key={tech.label} className="inline-flex items-center gap-1.5">
                    {tech.icon ? (
                      <img src={tech.icon} alt="" width="15" height="15" className="w-[15px] h-[15px]" loading="lazy" />
                    ) : null}
                    <span>{tech.label}</span>
                  </span>
                ))}
              </div>

              {spotlight.href ? (
                <a
                  href={spotlight.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-meta font-medium no-underline hover:underline"
                  style={{ color: "var(--accent)" }}
                >
                  <span>{t("projectRepoCta")}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-5">
            <ProjectBlueprint
              key={spotlight.id}
              project={spotlight}
              lang={lang}
              hint={t("projectFlowHint")}
              stagePrefix={t("projectStagePrefix")}
            />
          </div>
        </div>
      </article>

      {/* Secondary Project Cards */}
      {rest.length > 0 ? (
        <div
          className={`grid grid-cols-1 gap-3.5 ${
            rest.length === 1 ? "md:grid-cols-1" : rest.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
          }`}
        >
          {rest.map((project) => {
            const nodes = lang === "zh" ? project.nodesZh : project.nodesEn;
            return (
              <article
                key={project.id}
                className="precision-card precision-card--interactive p-4 sm:p-5 flex flex-col justify-between gap-3.5"
              >
                <div className="relative z-10 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="text-body font-semibold" style={{ color: "var(--ink)" }}>
                        {lang === "en" && project.nameEn ? project.nameEn : project.name}
                      </h3>
                      <div className="text-meta font-mono-code" style={{ color: "var(--accent)" }}>
                        {lang === "zh" ? project.roleZh : project.roleEn}
                      </div>
                    </div>
                    {project.href ? (
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-[7px] border shrink-0 no-underline transition-colors duration-150"
                        style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                        aria-label={`${project.name} ${t("projectRepoCta")}`}
                        title={t("projectRepoCta")}
                      >
                        ↗
                      </a>
                    ) : (
                      <span className="font-mono-code text-meta shrink-0" style={{ color: "var(--ink-subtle)" }}>
                        {lang === "zh" ? project.statusZh : project.statusEn}
                      </span>
                    )}
                  </div>

                  <p className="text-body" style={{ color: "var(--ink-muted)" }}>
                    {lang === "zh" ? project.summaryZh : project.summaryEn}
                  </p>

                  {/* Compact architecture flow line */}
                  <div
                    className="pt-2 border-t font-mono-code text-meta flex flex-wrap items-center gap-x-1.5 gap-y-1"
                    style={{ borderColor: "var(--border)", color: "var(--ink-subtle)" }}
                  >
                    {nodes.map((n, i) => (
                      <span key={n} className="inline-flex items-center gap-1.5">
                        <span>{n}</span>
                        {i < nodes.length - 1 ? <span aria-hidden="true">→</span> : null}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className="relative z-10 pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-meta font-mono-code"
                  style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {project.stack.map((tech) => (
                      <span key={tech.label} className="inline-flex items-center gap-1.5">
                        {tech.icon ? (
                          <img src={tech.icon} alt="" width="14" height="14" className="w-[14px] h-[14px]" loading="lazy" />
                        ) : null}
                        <span>{tech.label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
