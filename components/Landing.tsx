"use client";

import { useSite } from "@/lib/i18n";
import { EDUCATION, EMPLOYMENT, WORKS } from "@/lib/resume";

export default function Landing() {
  const { t } = useSite();

  return (
    <main className="container resume-page" id="top" tabIndex={-1}>
      <article className="resume-sheet" aria-labelledby="hero-h">
        <header className="resume-sheet__header" id="hero">
          <div className="resume-sheet__identity">
            <img
              className="resume-sheet__portrait"
              src="/assets/profile.png"
              alt={t("avatarAlt")}
              width="72"
              height="72"
              fetchPriority="high"
            />
            <div>
              <h1 id="hero-h">{t("h1")}</h1>
              <p>{t(EMPLOYMENT.subKey)}</p>
            </div>
          </div>

          <div className="resume-actions">
            <a className="btn-primary" href="/archive/">
              {t("openArchive")}
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M3.5 8h9m0 0L8.8 4.3M12.5 8l-3.7 3.7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <a className="text-link" href="/assets/resume.pdf" download>{t("ctaResume")}</a>
          </div>

          <address className="resume-sheet__contact" id="contact">
            <a href="mailto:chenxiaoyou19@gmail.com">chenxiaoyou19@gmail.com</a>
            <a href="https://github.com/chenxiaoyou" target="_blank" rel="noopener noreferrer">
              github.com/chenxiaoyou
            </a>
          </address>
        </header>

        <section className="resume-block" id="profile" aria-labelledby="profile-h">
          <h2 id="profile-h">{t("resumeProfile")}</h2>
          <p>{t("leadLine")}</p>
        </section>

        <div className="resume-sheet__details">
          <section className="resume-block" id="experience" aria-labelledby="experience-h">
            <h2 id="experience-h">{t("resumeExperience")}</h2>
            <div className="resume-entry__heading">
              <h3>{t(EMPLOYMENT.nameKey)}</h3>
              <span className="resume-entry__meta tabular">{t(EMPLOYMENT.valueKey)}</span>
            </div>
            <p className="resume-entry__sub">{t(EMPLOYMENT.subKey)}</p>
            <ul className="resume-duties">
              <li>{t("pillarRegressionDesc")}</li>
              <li>{t("pillarGateDesc")}</li>
              <li>{t("pillarReliabilityDesc")}</li>
            </ul>
          </section>

          <div className="resume-sheet__sidebar">
            <section className="resume-block" id="education" aria-labelledby="education-h">
              <h2 id="education-h">{t("resumeEducation")}</h2>
              <ul className="resume-schools">
                {EDUCATION.map((row) => (
                  <li key={row.nameKey}>
                    <h3>{t(row.nameKey)}</h3>
                    <p className="resume-entry__sub">{t(row.subKey)}</p>
                    <span className="resume-entry__meta tabular">{t(row.valueKey)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="resume-block" id="skills" aria-labelledby="skills-h">
              <h2 id="skills-h">{t("resumeSkills")}</h2>
              <ul className="resume-tools">
                {["Python", "pytest", "Jenkins", "Allure", "Langfuse"].map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <section className="resume-block" id="works" aria-labelledby="projects-h">
          <h2 id="projects-h">{t("resumeProjects")}</h2>
          <ul className="resume-projects">
            {WORKS.map((entry) => (
              <li key={entry.id}>
                <div className="resume-entry__heading">
                  <h3>
                    {entry.href ? (
                      <a href={entry.href} target="_blank" rel="noopener noreferrer">
                        {t(entry.titleKey)}
                      </a>
                    ) : t(entry.titleKey)}
                  </h3>
                  <span className="resume-entry__meta">{t(entry.statusKey)}</span>
                </div>
                <p>{t(entry.lineKey)} {t(entry.bodyKey)}</p>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </main>
  );
}
