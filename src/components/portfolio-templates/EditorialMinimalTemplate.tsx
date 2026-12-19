import React from 'react';
import { PortfolioSectionType } from '../../shared/types';
import { getRootStyle, getThemeClasses } from './themeTokens';
import {
  getSectionTitle,
  isSectionVisible,
  normalizeSafeHref,
  PortfolioRenderModel,
} from './types';

/**
 * Template 1: Editorial Minimal
 * Magazine-inspired monochrome editorial layout with hairline rules,
 * large serif headings, and numbered case-study rows.
 */
export function EditorialMinimalTemplate({
  model,
}: {
  model: PortfolioRenderModel;
}) {
  const cls = getThemeClasses(model.theme);
  const rootStyle = getRootStyle(model.theme);

  const visibleSections = model.sections.filter((s) => s.isVisible);

  const renderSection = (type: PortfolioSectionType) => {
    const title = getSectionTitle(model.sections, type, type);
    switch (type) {
      case PortfolioSectionType.HERO:
        return (
          <header className="pt-8 pb-16 border-b border-current/15">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs uppercase tracking-[0.2em] opacity-60">
              <span>{model.location || 'Independent Practice'}</span>
              <span>Portfolio / {new Date().getFullYear()}</span>
            </div>
            <h1
              className={`mt-10 ${cls.headingFont} ${cls.heroTitleSize} font-normal leading-[1.05] tracking-tight`}
            >
              {model.fullName}
            </h1>
            <p className="mt-4 text-lg sm:text-xl opacity-80 max-w-2xl">
              {model.professionalTitle}
            </p>
            {model.shortIntro ? (
              <p className="mt-6 text-sm sm:text-base leading-relaxed opacity-70 max-w-xl">
                {model.shortIntro}
              </p>
            ) : null}
          </header>
        );

      case PortfolioSectionType.ABOUT:
        return (
          <section className="grid gap-8 md:grid-cols-12 border-b border-current/15 pb-14">
            <div className="md:col-span-4 text-xs uppercase tracking-[0.2em] opacity-60">
              {title}
            </div>
            <div className="md:col-span-8 space-y-6">
              <p className="text-base sm:text-lg leading-relaxed">
                {model.aboutMe || model.shortIntro}
              </p>
              {model.profilePhotoUrl ? (
                <img
                  src={model.profilePhotoUrl}
                  alt={model.fullName}
                  className={`w-48 h-56 object-cover grayscale ${cls.radius}`}
                />
              ) : null}
            </div>
          </section>
        );

      case PortfolioSectionType.PROJECTS:
        return (
          <section className="border-b border-current/15 pb-14">
            <div className="flex items-baseline justify-between mb-8">
              <h2 className="text-xs uppercase tracking-[0.2em] opacity-60">
                {title}
              </h2>
              <span className="text-xs opacity-50">
                ({String(model.projects.length).padStart(2, '0')})
              </span>
            </div>
            <div className="divide-y divide-current/15">
              {model.projects.map((p, idx) => {
                const live = normalizeSafeHref(p.liveUrl);
                return (
                  <article
                    key={p.id}
                    className={`py-8 grid gap-6 md:grid-cols-12 items-start ${cls.transition}`}
                  >
                    <div className="md:col-span-1 text-xs font-mono opacity-45">
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className="md:col-span-6 space-y-2">
                      <h3 className={`${cls.headingFont} text-2xl font-normal`}>
                        {p.title}
                      </h3>
                      <p className="text-sm opacity-75 leading-relaxed">
                        {p.description}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2 text-[11px] uppercase tracking-wider opacity-60">
                        {p.technologies.map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>
                    </div>
                    <div className="md:col-span-5 flex flex-col items-start md:items-end gap-3">
                      {p.coverImageUrl ? (
                        <img
                          src={p.coverImageUrl}
                          alt={p.title}
                          className={`w-full ${cls.imageAspect} object-cover ${cls.radius}`}
                        />
                      ) : null}
                      {live ? (
                        <a
                          href={live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs uppercase tracking-[0.15em] underline underline-offset-4 hover:opacity-70"
                        >
                          View Case Study ↗
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );

      case PortfolioSectionType.EXPERIENCE:
        return (
          <section className="grid gap-8 md:grid-cols-12 border-b border-current/15 pb-14">
            <div className="md:col-span-4 text-xs uppercase tracking-[0.2em] opacity-60">
              {title}
            </div>
            <div className="md:col-span-8 divide-y divide-current/10">
              {model.experiences.map((exp) => (
                <div key={exp.id} className="py-5 first:pt-0">
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="text-base font-medium">
                      {exp.designation} — {exp.company}
                    </h3>
                    <span className="text-xs font-mono opacity-60">
                      {exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  {exp.description ? (
                    <p className="mt-2 text-sm opacity-75 leading-relaxed">
                      {exp.description}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.PUBLICATIONS:
        return model.publications.length > 0 ? (
          <section className="grid gap-8 md:grid-cols-12 border-b border-current/15 pb-14">
            <div className="md:col-span-4 text-xs uppercase tracking-[0.2em] opacity-60">
              {title}
            </div>
            <div className="md:col-span-8 space-y-4">
              {model.publications.map((pub) => {
                const href = normalizeSafeHref(pub.url);
                return (
                  <div key={pub.id} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-base font-medium">{pub.title}</h3>
                      <span className="text-xs opacity-60">{pub.publishedDate}</span>
                    </div>
                    <p className="text-xs opacity-60">{pub.publisher}</p>
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs underline underline-offset-4"
                      >
                        Read Essay ↗
                      </a>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.SKILLS:
        return model.skills.length > 0 ? (
          <section className="grid gap-8 md:grid-cols-12 border-b border-current/15 pb-14">
            <div className="md:col-span-4 text-xs uppercase tracking-[0.2em] opacity-60">
              {title}
            </div>
            <div className="md:col-span-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {model.skills.map((s) => (
                <span key={s.id} className="opacity-85">
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.CONTACT:
        return (
          <footer className="pt-4 pb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] opacity-60">
                {title}
              </p>
              {model.email ? (
                <a
                  href={`mailto:${model.email}`}
                  className={`${cls.headingFont} mt-3 block text-2xl sm:text-3xl underline underline-offset-8`}
                >
                  {model.email}
                </a>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-4 text-xs uppercase tracking-widest opacity-70">
              {Object.entries(model.socialLinks).map(([k, v]) => {
                const href = normalizeSafeHref(v);
                return href ? (
                  <a
                    key={k}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:opacity-100 underline underline-offset-4"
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
      <div className={`mx-auto px-6 sm:px-10 ${cls.containerWidth} ${cls.sectionSpacing}`}>
        {visibleSections.length > 0
          ? visibleSections.map((s) => (
              <React.Fragment key={s.id}>
                {renderSection(s.type)}
              </React.Fragment>
            ))
          : renderSection(PortfolioSectionType.HERO)}
        {isSectionVisible(model.sections, PortfolioSectionType.RESUME) &&
        normalizeSafeHref(model.resumeDocumentUrl) ? (
          <div className="pt-2">
            <a
              href={normalizeSafeHref(model.resumeDocumentUrl)!}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs uppercase tracking-[0.2em] border border-current px-4 py-2 inline-block"
            >
              Download Resume
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}
