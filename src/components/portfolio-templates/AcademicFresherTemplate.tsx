import React from 'react';
import { PortfolioSectionType } from '../../shared/types';
import { getCardStyle, getRootStyle, getThemeClasses } from './themeTokens';
import {
  getSectionTitle,
  normalizeSafeHref,
  PortfolioRenderModel,
} from './types';

/**
 * Template 8: Academic / Fresher
 * Education-first layout featuring degree highlights, internships,
 * academic projects, skill bars, certifications, and resume download.
 */
export function AcademicFresherTemplate({
  model,
}: {
  model: PortfolioRenderModel;
}) {
  const cls = getThemeClasses(model.theme);
  const rootStyle = getRootStyle(model.theme);
  const cardStyle = getCardStyle(model.theme);
  const visible = model.sections.filter((s) => s.isVisible);

  const renderSection = (type: PortfolioSectionType) => {
    const title = getSectionTitle(model.sections, type, type);
    switch (type) {
      case PortfolioSectionType.HERO:
        return (
          <header
            style={cardStyle}
            className={`p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 ${cls.radius}`}
          >
            <div className="flex items-center gap-4">
              {model.profilePhotoUrl ? (
                <img
                  src={model.profilePhotoUrl}
                  alt={model.fullName}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : null}
              <div>
                <h1 className={`${cls.headingFont} text-2xl sm:text-4xl font-bold`}>
                  {model.fullName}
                </h1>
                <p
                  className="text-sm font-medium mt-1"
                  style={{ color: model.theme.primaryColor }}
                >
                  {model.professionalTitle}
                </p>
                <p className="text-xs opacity-70 mt-1">{model.shortIntro}</p>
              </div>
            </div>
            {normalizeSafeHref(model.resumeDocumentUrl) ? (
              <a
                href={normalizeSafeHref(model.resumeDocumentUrl)!}
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: model.theme.primaryColor }}
                className="rounded-md px-4 py-2.5 text-xs font-semibold text-white shrink-0 text-center"
              >
                Download Resume
              </a>
            ) : null}
          </header>
        );

      case PortfolioSectionType.EDUCATION:
        return (
          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider opacity-70">
              {title}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {model.educations.map((ed) => (
                <div
                  key={ed.id}
                  style={cardStyle}
                  className={`p-5 border-l-4 ${cls.radius}`}
                >
                  <p className="text-xs font-semibold opacity-60">{ed.duration}</p>
                  <h3 className="text-base font-bold mt-1">{ed.degree}</h3>
                  <p className="text-xs font-medium opacity-80">
                    {ed.institution}
                    {ed.fieldOfStudy ? ` · ${ed.fieldOfStudy}` : ''}
                  </p>
                  {ed.description ? (
                    <p className="mt-2 text-xs opacity-75">{ed.description}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.EXPERIENCE:
        return (
          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider opacity-70">
              {title}
            </h2>
            <div className="space-y-3">
              {model.experiences.map((exp) => (
                <div key={exp.id} style={cardStyle} className={`p-5 ${cls.radius}`}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="text-sm font-bold">
                      {exp.designation} · {exp.company}
                    </h3>
                    <span className="text-xs opacity-60">
                      {exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  {exp.description ? (
                    <p className="mt-2 text-xs opacity-75">{exp.description}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.PROJECTS:
        return (
          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider opacity-70">
              {title}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {model.projects.map((p) => {
                const live = normalizeSafeHref(p.liveUrl);
                const gh = normalizeSafeHref(p.githubUrl);
                return (
                  <div key={p.id} style={cardStyle} className={`p-5 space-y-2.5 ${cls.radius}`}>
                    <h3 className="text-base font-bold">{p.title}</h3>
                    <p className="text-xs opacity-75">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.technologies.map((t) => (
                        <span
                          key={t}
                          className="rounded bg-current/10 px-2 py-0.5 text-[10px] font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-3 text-xs pt-1">
                      {gh ? (
                        <a
                          href={gh}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: model.theme.primaryColor }}
                          className="hover:underline"
                        >
                          GitHub ↗
                        </a>
                      ) : null}
                      {live ? (
                        <a
                          href={live}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: model.theme.accentColor }}
                          className="hover:underline"
                        >
                          Live Demo ↗
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );

      case PortfolioSectionType.SKILLS:
        return (
          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider opacity-70">
              {title}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {model.skills.map((s) => (
                <div key={s.id} style={cardStyle} className={`p-3.5 ${cls.radius}`}>
                  <div className="flex justify-between text-xs font-medium">
                    <span>{s.name}</span>
                    {s.proficiency ? <span>{s.proficiency}%</span> : null}
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-current/10 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${s.proficiency || 80}%`,
                        backgroundColor: model.theme.primaryColor,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.CERTIFICATIONS:
        return model.certifications.length > 0 ? (
          <section className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider opacity-70">
              {title}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {model.certifications.map((c) => (
                <div key={c.id} style={cardStyle} className={`p-4 ${cls.radius}`}>
                  <p className="text-xs font-bold">{c.name}</p>
                  <p className="text-[11px] opacity-65 mt-0.5">
                    {c.issuer} {c.issuedDate ? `· ${c.issuedDate}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.CONTACT:
        return (
          <footer className="pt-4 border-t border-current/10 flex flex-wrap justify-between gap-4 text-xs">
            <span>{model.email || model.fullName}</span>
            <div className="flex gap-4">
              {Object.entries(model.socialLinks).map(([k, v]) => {
                const href = normalizeSafeHref(v);
                return href ? (
                  <a
                    key={k}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="capitalize hover:underline"
                  >
                    {k}
                  </a>
                ) : null;
              })}
            </div>
          </footer>
        );

      default:
        return null;
    }
  };

  return (
    <div style={rootStyle} className={`min-h-full ${cls.bodyFont}`}>
      <div className={`mx-auto px-6 ${cls.containerWidth} ${cls.sectionSpacing}`}>
        {visible.map((s) => (
          <React.Fragment key={s.id}>{renderSection(s.type)}</React.Fragment>
        ))}
      </div>
    </div>
  );
}
