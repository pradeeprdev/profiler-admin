import React from 'react';
import { PortfolioSectionType } from '../../shared/types';
import { getCardStyle, getRootStyle, getThemeClasses } from './themeTokens';
import {
  getSectionTitle,
  normalizeSafeHref,
  PortfolioRenderModel,
} from './types';

/**
 * Template 5: Dark Premium
 * Obsidian canvas with subtle radial glow, floating glass nav,
 * luminous gradient headline, and elevated product craft showcase.
 */
export function DarkPremiumTemplate({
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
          <section className="relative pt-4 pb-10 text-center space-y-6">
            <div
              className="pointer-events-none absolute inset-x-0 -top-10 h-64 opacity-25 blur-3xl"
              style={{
                background: `radial-gradient(circle at center, ${model.theme.primaryColor}, ${model.theme.accentColor}, transparent 70%)`,
              }}
            />
            <div className="relative inline-flex items-center gap-2 rounded-full border border-current/15 px-3.5 py-1 text-xs opacity-80">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: model.theme.primaryColor }}
              />
              {model.professionalTitle}
            </div>
            <h1
              className={`relative ${cls.headingFont} ${cls.heroTitleSize} font-bold tracking-tight`}
            >
              {model.fullName}
            </h1>
            <p className="relative mx-auto max-w-2xl text-sm sm:text-base opacity-75 leading-relaxed">
              {model.shortIntro || model.aboutMe}
            </p>
            <div className="relative flex justify-center gap-3 pt-2">
              {model.email ? (
                <a
                  href={`mailto:${model.email}`}
                  style={{
                    background: `linear-gradient(135deg, ${model.theme.primaryColor}, ${model.theme.accentColor})`,
                  }}
                  className="rounded-full px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Start a conversation
                </a>
              ) : null}
              {normalizeSafeHref(model.resumeDocumentUrl) ? (
                <a
                  href={normalizeSafeHref(model.resumeDocumentUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-current/20 px-5 py-2.5 text-xs font-semibold"
                >
                  View Resume
                </a>
              ) : null}
            </div>
          </section>
        );

      case PortfolioSectionType.PROJECTS:
        return (
          <section className="space-y-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] opacity-60">
              {title}
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              {model.projects.map((p) => {
                const live = normalizeSafeHref(p.liveUrl);
                return (
                  <article
                    key={p.id}
                    style={cardStyle}
                    className={`p-6 space-y-4 ${cls.radius} ${cls.transition}`}
                  >
                    {p.coverImageUrl ? (
                      <img
                        src={p.coverImageUrl}
                        alt={p.title}
                        className={`w-full ${cls.imageAspect} object-cover ${cls.radius}`}
                      />
                    ) : null}
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-semibold">{p.title}</h3>
                      {live ? (
                        <a
                          href={live}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: model.theme.primaryColor }}
                          className="text-xs font-medium hover:underline"
                        >
                          Live ↗
                        </a>
                      ) : null}
                    </div>
                    <p className="text-xs opacity-75 leading-relaxed">
                      {p.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.technologies.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-current/15 px-2.5 py-0.5 text-[10px] opacity-80"
                        >
                          {t}
                        </span>
                      ))}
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
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] opacity-60">
              {title}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {model.experiences.map((exp) => (
                <div key={exp.id} style={cardStyle} className={`p-5 ${cls.radius}`}>
                  <div className="flex justify-between text-xs opacity-60">
                    <span>{exp.company}</span>
                    <span>
                      {exp.startDate} – {exp.isCurrent ? 'Now' : exp.endDate}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold">
                    {exp.designation}
                  </h3>
                  {exp.description ? (
                    <p className="mt-2 text-xs opacity-75 leading-relaxed">
                      {exp.description}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.SKILLS:
        return (
          <section className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] opacity-60">
              {title}
            </h2>
            <div className="flex flex-wrap gap-2">
              {model.skills.map((s) => (
                <span
                  key={s.id}
                  style={cardStyle}
                  className="rounded-full px-3.5 py-1.5 text-xs"
                >
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        );

      case PortfolioSectionType.TESTIMONIALS:
        return model.extraSections.testimonials.length > 0 ? (
          <section className="grid gap-4 md:grid-cols-2">
            {model.extraSections.testimonials.map((t) => (
              <div key={t.id} style={cardStyle} className={`p-5 ${cls.radius}`}>
                <p className="text-sm opacity-90">&ldquo;{t.quote}&rdquo;</p>
                <p className="mt-3 text-xs opacity-60">
                  {t.author} · {t.role}
                </p>
              </div>
            ))}
          </section>
        ) : null;

      case PortfolioSectionType.CONTACT:
        return (
          <footer
            style={cardStyle}
            className={`p-8 text-center space-y-3 ${cls.radius}`}
          >
            <p className="text-xs uppercase tracking-[0.2em] opacity-60">
              {title}
            </p>
            <p className="text-lg font-semibold">
              {model.email || model.fullName}
            </p>
            <div className="flex justify-center gap-5 text-xs opacity-75">
              {Object.entries(model.socialLinks).map(([k, v]) => {
                const href = normalizeSafeHref(v);
                return href ? (
                  <a
                    key={k}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="capitalize hover:opacity-100"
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
    <div style={rootStyle} className={`min-h-full overflow-hidden ${cls.bodyFont}`}>
      <div className={`mx-auto px-6 ${cls.containerWidth} ${cls.sectionSpacing}`}>
        {visible.map((s) => (
          <React.Fragment key={s.id}>{renderSection(s.type)}</React.Fragment>
        ))}
      </div>
    </div>
  );
}
