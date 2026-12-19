import React from 'react';
import { PortfolioSectionType } from '../../shared/types';
import { getCardStyle, getRootStyle, getThemeClasses } from './themeTokens';
import {
  isSectionVisible,
  normalizeSafeHref,
  PortfolioRenderModel,
} from './types';

/**
 * Template 6: Bento Portfolio
 * Asymmetric multi-tile bento-grid composition balancing identity, projects,
 * skills matrix, achievements, roles, and quick contact.
 */
export function BentoPortfolioTemplate({
  model,
}: {
  model: PortfolioRenderModel;
}) {
  const cls = getThemeClasses(model.theme);
  const rootStyle = getRootStyle(model.theme);
  const cardStyle = getCardStyle(model.theme);

  const showProjects = isSectionVisible(model.sections, PortfolioSectionType.PROJECTS);
  const showSkills = isSectionVisible(model.sections, PortfolioSectionType.SKILLS);
  const showExp = isSectionVisible(model.sections, PortfolioSectionType.EXPERIENCE);
  const showAch = isSectionVisible(model.sections, PortfolioSectionType.ACHIEVEMENTS);
  const showContact = isSectionVisible(model.sections, PortfolioSectionType.CONTACT);

  return (
    <div style={rootStyle} className={`min-h-full py-10 ${cls.bodyFont}`}>
      <div className={`mx-auto px-5 ${cls.containerWidth}`}>
        <div className="grid gap-4 grid-cols-1 md:grid-cols-6">
          {/* Identity Tile */}
          <div
            style={cardStyle}
            className={`md:col-span-4 p-7 flex flex-col justify-between gap-6 ${cls.radius}`}
          >
            <div className="flex items-center gap-4">
              {model.profilePhotoUrl ? (
                <img
                  src={model.profilePhotoUrl}
                  alt={model.fullName}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
              ) : (
                <div
                  className="h-14 w-14 rounded-2xl flex items-center justify-center text-lg font-bold text-white"
                  style={{ backgroundColor: model.theme.primaryColor }}
                >
                  {model.fullName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <h1 className={`${cls.headingFont} text-2xl sm:text-3xl font-bold`}>
                  {model.fullName}
                </h1>
                <p className="text-sm opacity-75">{model.professionalTitle}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed opacity-85">
              {model.shortIntro || model.aboutMe}
            </p>
          </div>

          {/* Quick Contact / Location Tile */}
          {showContact ? (
            <div
              style={{
                backgroundColor: model.theme.primaryColor,
                color: '#ffffff',
              }}
              className={`md:col-span-2 p-6 flex flex-col justify-between gap-4 ${cls.radius}`}
            >
              <div>
                <p className="text-[11px] uppercase tracking-widest opacity-75">
                  Location &amp; Links
                </p>
                <p className="mt-2 text-base font-semibold">
                  {model.location || 'Global / Remote'}
                </p>
              </div>
              <div className="space-y-2 text-xs">
                {model.email ? (
                  <a
                    href={`mailto:${model.email}`}
                    className="block underline underline-offset-4"
                  >
                    {model.email}
                  </a>
                ) : null}
                <div className="flex flex-wrap gap-3 pt-1">
                  {Object.entries(model.socialLinks).map(([k, v]) => {
                    const href = normalizeSafeHref(v);
                    return href ? (
                      <a
                        key={k}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="capitalize opacity-85 hover:opacity-100"
                      >
                        {k} ↗
                      </a>
                    ) : null;
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {/* Skills Tile */}
          {showSkills ? (
            <div
              style={cardStyle}
              className={`md:col-span-2 p-6 space-y-3 ${cls.radius}`}
            >
              <p className="text-xs font-semibold uppercase tracking-wider opacity-60">
                Core Stack
              </p>
              <div className="flex flex-wrap gap-1.5">
                {model.skills.map((s) => (
                  <span
                    key={s.id}
                    className="rounded-md bg-current/10 px-2.5 py-1 text-xs font-medium"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {/* Achievements Tile */}
          {showAch ? (
            <div
              style={cardStyle}
              className={`md:col-span-4 p-6 space-y-3 ${cls.radius}`}
            >
              <p className="text-xs font-semibold uppercase tracking-wider opacity-60">
                Highlights &amp; Milestones
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {(model.extraSections.achievements.length > 0
                  ? model.extraSections.achievements
                  : model.experiences.map((e) => ({
                      id: e.id,
                      title: e.designation,
                      subtitle: e.company,
                      description: e.description || '',
                    }))
                )
                  .slice(0, 4)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg bg-current/5 p-3 space-y-1"
                    >
                      <p className="text-xs font-semibold">{item.title}</p>
                      <p className="text-[11px] opacity-65">{item.subtitle}</p>
                    </div>
                  ))}
              </div>
            </div>
          ) : null}

          {/* Project Bento Tiles */}
          {showProjects
            ? model.projects.map((p, idx) => {
                const live = normalizeSafeHref(p.liveUrl);
                const span =
                  idx === 0 && model.projects.length % 2 === 1
                    ? 'md:col-span-6'
                    : 'md:col-span-3';
                return (
                  <article
                    key={p.id}
                    style={cardStyle}
                    className={`${span} p-6 flex flex-col justify-between gap-4 ${cls.radius} ${cls.transition}`}
                  >
                    <div className="space-y-3">
                      {p.coverImageUrl ? (
                        <img
                          src={p.coverImageUrl}
                          alt={p.title}
                          className={`w-full ${cls.imageAspect} object-cover ${cls.radius}`}
                        />
                      ) : null}
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-bold">{p.title}</h3>
                        {live ? (
                          <a
                            href={live}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: model.theme.primaryColor }}
                            className="text-xs font-semibold hover:underline"
                          >
                            Visit ↗
                          </a>
                        ) : null}
                      </div>
                      <p className="text-xs opacity-75 leading-relaxed">
                        {p.description}
                      </p>
                    </div>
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
                  </article>
                );
              })
            : null}

          {/* Experience Tile */}
          {showExp && model.experiences.length > 0 ? (
            <div
              style={cardStyle}
              className={`md:col-span-6 p-6 space-y-4 ${cls.radius}`}
            >
              <p className="text-xs font-semibold uppercase tracking-wider opacity-60">
                Experience
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {model.experiences.map((exp) => (
                  <div key={exp.id} className="space-y-1">
                    <p className="text-xs font-semibold">{exp.designation}</p>
                    <p className="text-[11px] opacity-70">
                      {exp.company} · {exp.startDate}–
                      {exp.isCurrent ? 'Present' : exp.endDate}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
