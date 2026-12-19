import React from 'react';
import { PortfolioSectionType } from '../../shared/types';
import { getCardStyle, getRootStyle, getThemeClasses } from './themeTokens';
import {
  getSectionTitle,
  normalizeSafeHref,
  PortfolioRenderModel,
} from './types';

/**
 * Template 7: Personal Brand
 * Executive portrait-led narrative with warm typography, advisory services,
 * leadership career journey, testimonials, and conversation booking CTA.
 */
export function PersonalBrandTemplate({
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
          <section className="grid gap-10 md:grid-cols-12 items-center">
            <div className="md:col-span-7 space-y-5">
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: model.theme.primaryColor }}
              >
                {model.location || 'Advisory & Leadership'}
              </p>
              <h1
                className={`${cls.headingFont} ${cls.heroTitleSize} font-normal leading-tight`}
              >
                {model.fullName}
              </h1>
              <p className="text-lg opacity-80">{model.professionalTitle}</p>
              <p className="text-sm sm:text-base opacity-75 leading-relaxed max-w-xl">
                {model.shortIntro}
              </p>
              {model.email ? (
                <a
                  href={`mailto:${model.email}`}
                  style={{ backgroundColor: model.theme.primaryColor }}
                  className="inline-block rounded-md px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Work with me
                </a>
              ) : null}
            </div>

            <div className="md:col-span-5">
              {model.profilePhotoUrl ? (
                <img
                  src={model.profilePhotoUrl}
                  alt={model.fullName}
                  className={`w-full aspect-[4/5] object-cover ${cls.radius}`}
                />
              ) : (
                <div
                  style={{ backgroundColor: model.theme.surfaceColor }}
                  className={`w-full aspect-[4/5] border border-current/15 flex items-center justify-center ${cls.radius}`}
                >
                  <span
                    className={`${cls.headingFont} text-6xl opacity-25`}
                    style={{ color: model.theme.primaryColor }}
                  >
                    {model.fullName.slice(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          </section>
        );

      case PortfolioSectionType.ABOUT:
        return (
          <section style={cardStyle} className={`p-8 ${cls.radius} space-y-3`}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] opacity-60">
              {title}
            </h2>
            <p className="text-base leading-relaxed opacity-85">
              {model.aboutMe || model.shortIntro}
            </p>
          </section>
        );

      case PortfolioSectionType.SERVICES:
        return model.extraSections.services.length > 0 ? (
          <section className="space-y-5">
            <h2 className={`${cls.headingFont} text-2xl`}>{title}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {model.extraSections.services.map((srv) => (
                <div key={srv.id} style={cardStyle} className={`p-6 ${cls.radius}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold">{srv.title}</h3>
                    {srv.rate ? (
                      <span
                        className="text-xs font-medium"
                        style={{ color: model.theme.accentColor }}
                      >
                        {srv.rate}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm opacity-75">{srv.description}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.EXPERIENCE:
        return (
          <section className="space-y-5">
            <h2 className={`${cls.headingFont} text-2xl`}>{title}</h2>
            <div className="space-y-4">
              {model.experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="border-b border-current/10 pb-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                >
                  <div>
                    <h3 className="text-base font-semibold">
                      {exp.designation} — {exp.company}
                    </h3>
                    {exp.description ? (
                      <p className="mt-1 text-sm opacity-75 max-w-2xl">
                        {exp.description}
                      </p>
                    ) : null}
                  </div>
                  <span className="text-xs opacity-60 shrink-0">
                    {exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}
                  </span>
                </div>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.TESTIMONIALS:
        return model.extraSections.testimonials.length > 0 ? (
          <section className="space-y-5">
            <h2 className={`${cls.headingFont} text-2xl`}>{title}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {model.extraSections.testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  style={cardStyle}
                  className={`p-6 ${cls.radius}`}
                >
                  <p className="text-sm leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-3 text-xs font-semibold opacity-70">
                    {t.author} · {t.role}
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.PROJECTS:
        return model.projects.length > 0 ? (
          <section className="space-y-5">
            <h2 className={`${cls.headingFont} text-2xl`}>{title}</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {model.projects.map((p) => (
                <div key={p.id} style={cardStyle} className={`p-5 ${cls.radius}`}>
                  <h3 className="text-sm font-semibold">{p.title}</h3>
                  <p className="mt-1.5 text-xs opacity-75">{p.description}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.CONTACT:
        return (
          <section
            style={cardStyle}
            className={`p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cls.radius}`}
          >
            <div>
              <h2 className={`${cls.headingFont} text-2xl`}>{title}</h2>
              <p className="text-sm opacity-75 mt-1">
                {model.email || 'Reach out for advisory, speaking, or leadership roles.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs">
              {Object.entries(model.socialLinks).map(([k, v]) => {
                const href = normalizeSafeHref(v);
                return href ? (
                  <a
                    key={k}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-current/20 px-3 py-1.5 capitalize"
                  >
                    {k}
                  </a>
                ) : null;
              })}
            </div>
          </section>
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
