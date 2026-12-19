import React from 'react';
import { PortfolioSectionType } from '../../shared/types';
import { getRootStyle, getThemeClasses } from './themeTokens';
import {
  getSectionTitle,
  normalizeSafeHref,
  PortfolioRenderModel,
} from './types';

/**
 * Template 4: Swiss Grid
 * Modernist architectural grid with crisp 1px borders, zero-radius geometry,
 * numbered indices, and high-contrast red/black typographic discipline.
 */
export function SwissGridTemplate({ model }: { model: PortfolioRenderModel }) {
  const cls = getThemeClasses(model.theme);
  const rootStyle = getRootStyle(model.theme);
  const visible = model.sections.filter((s) => s.isVisible);

  const renderSection = (type: PortfolioSectionType, index: number) => {
    const title = getSectionTitle(model.sections, type, type);
    const num = String(index + 1).padStart(2, '0');

    switch (type) {
      case PortfolioSectionType.HERO:
        return (
          <header className="border border-current/20 grid md:grid-cols-12">
            <div className="md:col-span-8 p-6 sm:p-10 border-b md:border-b-0 md:border-r border-current/20">
              <div
                className="h-3 w-12 mb-6"
                style={{ backgroundColor: model.theme.primaryColor }}
              />
              <h1
                className={`${cls.headingFont} ${cls.heroTitleSize} font-bold uppercase tracking-tight leading-none`}
              >
                {model.fullName}
              </h1>
              <p className="mt-4 text-base sm:text-lg font-medium">
                {model.professionalTitle}
              </p>
            </div>
            <div className="md:col-span-4 p-6 sm:p-8 flex flex-col justify-between gap-4 text-xs">
              <p className="leading-relaxed opacity-80">{model.shortIntro}</p>
              <div className="space-y-1 border-t border-current/20 pt-4 font-mono">
                {model.location ? <p>LOC: {model.location}</p> : null}
                {model.email ? <p>MAIL: {model.email}</p> : null}
              </div>
            </div>
          </header>
        );

      case PortfolioSectionType.PROJECTS:
        return (
          <section className="border border-current/20">
            <div className="px-6 py-3 border-b border-current/20 flex items-center justify-between text-xs font-bold uppercase tracking-widest">
              <span>{title}</span>
              <span style={{ color: model.theme.primaryColor }}>{num}</span>
            </div>
            <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-current/20">
              {model.projects.map((p, idx) => {
                const live = normalizeSafeHref(p.liveUrl);
                return (
                  <article key={p.id} className="p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <span className="text-xs font-mono opacity-50">
                        PRJ-{String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-lg font-bold uppercase">{p.title}</h3>
                      <p className="text-xs leading-relaxed opacity-80">
                        {p.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-current/15 flex items-center justify-between text-[11px] font-mono">
                      <span>{p.technologies.slice(0, 2).join(' / ')}</span>
                      {live ? (
                        <a
                          href={live}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: model.theme.primaryColor }}
                          className="font-bold hover:underline"
                        >
                          OPEN →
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
          <section className="border border-current/20">
            <div className="px-6 py-3 border-b border-current/20 flex items-center justify-between text-xs font-bold uppercase tracking-widest">
              <span>{title}</span>
              <span style={{ color: model.theme.primaryColor }}>{num}</span>
            </div>
            <div className="divide-y divide-current/20">
              {model.experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="p-6 grid gap-4 md:grid-cols-12 items-baseline text-xs"
                >
                  <div className="md:col-span-3 font-mono opacity-65">
                    {exp.startDate} — {exp.isCurrent ? 'PRESENT' : exp.endDate}
                  </div>
                  <div className="md:col-span-4 font-bold uppercase">
                    {exp.company}
                  </div>
                  <div className="md:col-span-5">
                    <p className="font-semibold">{exp.designation}</p>
                    {exp.description ? (
                      <p className="mt-1 opacity-75">{exp.description}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.EDUCATION:
        return model.educations.length > 0 ? (
          <section className="border border-current/20">
            <div className="px-6 py-3 border-b border-current/20 flex items-center justify-between text-xs font-bold uppercase tracking-widest">
              <span>{title}</span>
              <span style={{ color: model.theme.primaryColor }}>{num}</span>
            </div>
            <div className="divide-y divide-current/20">
              {model.educations.map((ed) => (
                <div
                  key={ed.id}
                  className="p-6 grid gap-4 md:grid-cols-12 text-xs"
                >
                  <div className="md:col-span-3 font-mono opacity-65">
                    {ed.duration}
                  </div>
                  <div className="md:col-span-4 font-bold uppercase">
                    {ed.institution}
                  </div>
                  <div className="md:col-span-5">{ed.degree}</div>
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.SKILLS:
        return (
          <section className="border border-current/20">
            <div className="px-6 py-3 border-b border-current/20 flex items-center justify-between text-xs font-bold uppercase tracking-widest">
              <span>{title}</span>
              <span style={{ color: model.theme.primaryColor }}>{num}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 divide-x divide-y divide-current/20">
              {model.skills.map((s) => (
                <div key={s.id} className="p-4 text-xs font-mono uppercase">
                  {s.name}
                </div>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.CONTACT:
        return (
          <footer className="border border-current/20 p-6 flex flex-wrap items-center justify-between gap-4 text-xs font-mono uppercase">
            <span>
              {model.fullName} · {model.email || 'Contact'}
            </span>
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
                    [{k}]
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
      <div className={`mx-auto px-6 py-10 space-y-6 ${cls.containerWidth}`}>
        {visible.map((s, idx) => (
          <React.Fragment key={s.id}>{renderSection(s.type, idx)}</React.Fragment>
        ))}
      </div>
    </div>
  );
}
