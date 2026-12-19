import React from 'react';
import { PortfolioSectionType } from '../../shared/types';
import { getCardStyle, getRootStyle, getThemeClasses } from './themeTokens';
import {
  getSectionTitle,
  normalizeSafeHref,
  PortfolioRenderModel,
} from './types';

/**
 * Template 2: Modern Developer
 * Engineering-first portfolio with terminal prompt nav, GitHub-style activity grid,
 * repo-styled project cards, and vertical career timeline.
 */
export function ModernDeveloperTemplate({
  model,
}: {
  model: PortfolioRenderModel;
}) {
  const cls = getThemeClasses(model.theme);
  const rootStyle = getRootStyle(model.theme);
  const cardStyle = getCardStyle(model.theme);
  const visible = model.sections.filter((s) => s.isVisible);

  // Deterministic 14x5 GitHub-style visual matrix derived from project/skill counts
  const activityCells = Array.from({ length: 70 }, (_, idx) => {
    const intensity =
      (idx * 7 + model.projects.length * 3 + model.skills.length) % 5;
    return intensity;
  });

  const renderSection = (type: PortfolioSectionType) => {
    const title = getSectionTitle(model.sections, type, type);
    switch (type) {
      case PortfolioSectionType.HERO:
        return (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-current/10 text-xs font-mono">
              <span style={{ color: model.theme.primaryColor }}>
                ~/portfolio/{model.slug}
              </span>
              <div className="flex items-center gap-4 opacity-75">
                {model.location ? <span>{model.location}</span> : null}
                {normalizeSafeHref(model.socialLinks.github) ? (
                  <a
                    href={normalizeSafeHref(model.socialLinks.github)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    github ↗
                  </a>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-6 pt-2">
              {model.profilePhotoUrl ? (
                <img
                  src={model.profilePhotoUrl}
                  alt={model.fullName}
                  className="h-20 w-20 rounded-xl object-cover border border-current/15 shrink-0"
                />
              ) : null}
              <div>
                <h1 className={`${cls.headingFont} ${cls.heroTitleSize} font-bold`}>
                  {model.fullName}
                </h1>
                <p
                  className="mt-2 text-base sm:text-lg font-mono"
                  style={{ color: model.theme.primaryColor }}
                >
                  {model.professionalTitle}
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-base opacity-80 max-w-2xl leading-relaxed">
              {model.shortIntro || model.aboutMe}
            </p>

            {/* GitHub Contribution-style Activity Visual */}
            <div style={cardStyle} className={`p-4 ${cls.radius}`}>
              <div className="flex items-center justify-between text-[11px] font-mono opacity-70 mb-3">
                <span>Engineering Activity Matrix</span>
                <span>
                  {model.projects.length} repositories · {model.skills.length} stack tools
                </span>
              </div>
              <div className="grid grid-cols-14 gap-1">
                {activityCells.map((lvl, idx) => (
                  <span
                    key={idx}
                    className="h-2.5 rounded-[2px]"
                    style={{
                      backgroundColor:
                        lvl === 0
                          ? 'rgba(148,163,184,0.16)'
                          : model.theme.primaryColor,
                      opacity: lvl === 0 ? 1 : 0.25 + lvl * 0.18,
                    }}
                  />
                ))}
              </div>
            </div>
          </section>
        );

      case PortfolioSectionType.SKILLS:
        return (
          <section className="space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-widest opacity-60">
              {'// '}
              {title}
            </h2>
            <div className="flex flex-wrap gap-2">
              {model.skills.map((skill) => (
                <span
                  key={skill.id}
                  style={cardStyle}
                  className={`px-3 py-1.5 text-xs font-mono ${cls.radius}`}
                >
                  {skill.name}
                  <span className="ml-2 opacity-50">{skill.category}</span>
                </span>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.PROJECTS:
        return (
          <section className="space-y-5">
            <h2 className="text-xs font-mono uppercase tracking-widest opacity-60">
              {'// '}
              {title}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {model.projects.map((p) => {
                const live = normalizeSafeHref(p.liveUrl);
                const gh = normalizeSafeHref(p.githubUrl);
                return (
                  <article
                    key={p.id}
                    style={cardStyle}
                    className={`p-5 flex flex-col justify-between gap-4 ${cls.radius} ${cls.transition}`}
                  >
                    <div className="space-y-2.5">
                      {p.coverImageUrl ? (
                        <img
                          src={p.coverImageUrl}
                          alt={p.title}
                          className={`w-full ${cls.imageAspect} object-cover ${cls.radius}`}
                        />
                      ) : null}
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-semibold">{p.title}</h3>
                        {p.role ? (
                          <span className="text-[10px] font-mono opacity-60">
                            {p.role}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs opacity-75 leading-relaxed">
                        {p.description}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {p.technologies.map((t) => (
                          <span
                            key={t}
                            className="rounded px-2 py-0.5 text-[10px] font-mono bg-current/10"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-4 text-xs font-mono">
                        {gh ? (
                          <a
                            href={gh}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: model.theme.accentColor }}
                            className="hover:underline"
                          >
                            source()
                          </a>
                        ) : null}
                        {live ? (
                          <a
                            href={live}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: model.theme.primaryColor }}
                            className="hover:underline"
                          >
                            live_demo()
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );

      case PortfolioSectionType.EXPERIENCE:
        return (
          <section className="space-y-5">
            <h2 className="text-xs font-mono uppercase tracking-widest opacity-60">
              {'// '}
              {title}
            </h2>
            <div className="border-l border-current/20 pl-5 space-y-6">
              {model.experiences.map((exp) => (
                <div key={exp.id} className="relative">
                  <span
                    className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: model.theme.primaryColor }}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {exp.designation} @ {exp.company}
                    </h3>
                    <span className="text-xs font-mono opacity-60">
                      {exp.startDate} → {exp.isCurrent ? 'HEAD' : exp.endDate}
                    </span>
                  </div>
                  {exp.description ? (
                    <p className="mt-1.5 text-xs opacity-75 leading-relaxed">
                      {exp.description}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.CERTIFICATIONS:
        return model.certifications.length > 0 ? (
          <section className="space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-widest opacity-60">
              {'// '}
              {title}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {model.certifications.map((c) => (
                <div key={c.id} style={cardStyle} className={`p-3.5 ${cls.radius}`}>
                  <p className="text-xs font-semibold">{c.name}</p>
                  <p className="text-[11px] opacity-65 mt-0.5">
                    {c.issuer} {c.issuedDate ? `· ${c.issuedDate}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.RESUME:
        return normalizeSafeHref(model.resumeDocumentUrl) ? (
          <section
            style={cardStyle}
            className={`p-4 flex items-center justify-between ${cls.radius}`}
          >
            <span className="text-xs font-mono">{title}</span>
            <a
              href={normalizeSafeHref(model.resumeDocumentUrl)!}
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: model.theme.primaryColor }}
              className="px-3.5 py-1.5 rounded text-xs font-mono font-semibold text-slate-950"
            >
              download_cv.pdf
            </a>
          </section>
        ) : null;

      case PortfolioSectionType.CONTACT:
        return (
          <footer className="pt-6 border-t border-current/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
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
                    className="hover:underline"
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
