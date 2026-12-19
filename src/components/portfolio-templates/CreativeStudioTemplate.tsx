import React from 'react';
import { PortfolioSectionType } from '../../shared/types';
import { getCardStyle, getRootStyle, getThemeClasses } from './themeTokens';
import {
  getSectionTitle,
  normalizeSafeHref,
  PortfolioRenderModel,
} from './types';

/**
 * Template 3: Creative Studio
 * Asymmetric visual project gallery, oversized bold typography,
 * capabilities columns, and client voices.
 */
export function CreativeStudioTemplate({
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
          <section className="space-y-8">
            <nav className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-wider">
                {model.fullName}
              </span>
              <span
                className="rounded-full px-4 py-1.5 text-xs font-medium text-white"
                style={{ backgroundColor: model.theme.primaryColor }}
              >
                {model.location || 'Available for Select Projects'}
              </span>
            </nav>

            <div className="grid gap-8 lg:grid-cols-12 items-end pt-4">
              <div className="lg:col-span-8">
                <h1
                  className={`${cls.headingFont} ${cls.heroTitleSize} font-black uppercase leading-[0.95]`}
                >
                  {model.professionalTitle || model.fullName}
                </h1>
              </div>
              <div className="lg:col-span-4 space-y-4">
                <p className="text-sm leading-relaxed opacity-80">
                  {model.shortIntro}
                </p>
                {model.profilePhotoUrl ? (
                  <img
                    src={model.profilePhotoUrl}
                    alt={model.fullName}
                    className={`w-full h-44 object-cover ${cls.radius}`}
                  />
                ) : null}
              </div>
            </div>
          </section>
        );

      case PortfolioSectionType.PROJECTS:
        return (
          <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] opacity-60">
              {title}
            </h2>
            <div className="grid gap-6 md:grid-cols-12">
              {model.projects.map((p, idx) => {
                const span = idx % 3 === 0 ? 'md:col-span-7' : 'md:col-span-5';
                const live = normalizeSafeHref(p.liveUrl);
                return (
                  <article
                    key={p.id}
                    style={cardStyle}
                    className={`${span} overflow-hidden ${cls.radius} ${cls.transition}`}
                  >
                    {p.coverImageUrl ? (
                      <img
                        src={p.coverImageUrl}
                        alt={p.title}
                        className={`w-full ${cls.imageAspect} object-cover`}
                      />
                    ) : (
                      <div
                        className={`w-full ${cls.imageAspect} flex items-end p-6 text-white`}
                        style={{
                          background: `linear-gradient(135deg, ${model.theme.primaryColor}, ${model.theme.accentColor})`,
                        }}
                      >
                        <span className="text-3xl font-black opacity-30">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    )}
                    <div className="p-6 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xl font-bold">{p.title}</h3>
                        {live ? (
                          <a
                            href={live}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: model.theme.primaryColor }}
                            className="text-xs font-semibold uppercase tracking-wider"
                          >
                            Explore ↗
                          </a>
                        ) : null}
                      </div>
                      <p className="text-sm opacity-75">{p.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );

      case PortfolioSectionType.SERVICES:
        return model.extraSections.services.length > 0 ? (
          <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] opacity-60">
              {title}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {model.extraSections.services.map((srv) => (
                <div key={srv.id} style={cardStyle} className={`p-6 ${cls.radius}`}>
                  <h3 className="text-lg font-bold">{srv.title}</h3>
                  <p className="mt-2 text-sm opacity-75">{srv.description}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.ABOUT:
        return (
          <section className="grid gap-6 md:grid-cols-12 items-start">
            <h2 className="md:col-span-4 text-xs font-bold uppercase tracking-[0.2em] opacity-60">
              {title}
            </h2>
            <p className="md:col-span-8 text-lg leading-relaxed">
              {model.aboutMe || model.shortIntro}
            </p>
          </section>
        );

      case PortfolioSectionType.AWARDS:
        return model.extraSections.awards.length > 0 ? (
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] opacity-60">
              {title}
            </h2>
            <div className="divide-y divide-current/15">
              {model.extraSections.awards.map((a) => (
                <div key={a.id} className="py-3 flex justify-between text-sm">
                  <span className="font-semibold">{a.title}</span>
                  <span className="opacity-60">{a.date}</span>
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.TESTIMONIALS:
        return model.extraSections.testimonials.length > 0 ? (
          <section className="grid gap-6 md:grid-cols-2">
            {model.extraSections.testimonials.map((t) => (
              <blockquote
                key={t.id}
                style={cardStyle}
                className={`p-6 ${cls.radius}`}
              >
                <p className="text-base italic leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-4 text-xs font-semibold opacity-70">
                  — {t.author}, {t.role}
                </footer>
              </blockquote>
            ))}
          </section>
        ) : null;

      case PortfolioSectionType.CONTACT:
        return (
          <section
            style={{ backgroundColor: model.theme.primaryColor }}
            className={`p-8 sm:p-12 text-white ${cls.radius} flex flex-col sm:flex-row sm:items-center justify-between gap-6`}
          >
            <div>
              <p className="text-xs uppercase tracking-[0.2em] opacity-80">
                {title}
              </p>
              <h2 className="mt-2 text-2xl sm:text-4xl font-black">
                Let&apos;s build something unforgettable.
              </h2>
            </div>
            {model.email ? (
              <a
                href={`mailto:${model.email}`}
                className="rounded-full bg-white text-slate-950 px-6 py-3 text-xs font-bold uppercase tracking-wider shrink-0"
              >
                {model.email}
              </a>
            ) : null}
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div style={rootStyle} className={`min-h-full ${cls.bodyFont}`}>
      <div className={`mx-auto px-6 sm:px-10 ${cls.containerWidth} ${cls.sectionSpacing}`}>
        {visible.map((s) => (
          <React.Fragment key={s.id}>{renderSection(s.type)}</React.Fragment>
        ))}
      </div>
    </div>
  );
}
