import React from 'react';
import { PortfolioSectionType } from '../../shared/types';
import { getCardStyle, getRootStyle, getThemeClasses } from './themeTokens';
import {
  getSectionTitle,
  normalizeSafeHref,
  PortfolioRenderModel,
} from './types';

/**
 * Template 9: Chartered Accountant (CA)
 * Executive fiduciary and advisory portfolio tailored for Chartered Accountants,
 * statutory auditors, tax counsel, and fractional CFO practices.
 */
export function CharteredAccountantTemplate({
  model,
}: {
  model: PortfolioRenderModel;
}) {
  const cls = getThemeClasses(model.theme);
  const rootStyle = getRootStyle(model.theme);
  const cardStyle = getCardStyle(model.theme);
  const visible = model.sections.filter((s) => s.isVisible);
  const resumeHref = normalizeSafeHref(model.resumeDocumentUrl);

  const initials = model.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const renderSectionHeader = (title: string, indexLabel: string) => (
    <div className="flex items-baseline justify-between gap-4 border-b border-current/15 pb-3">
      <div className="flex items-center gap-3">
        <span
          className="text-[11px] font-semibold tracking-[0.18em] uppercase"
          style={{ color: model.theme.accentColor }}
        >
          {indexLabel}
        </span>
        <h2 className={`${cls.headingFont} text-2xl sm:text-3xl font-semibold`}>
          {title}
        </h2>
      </div>
    </div>
  );

  const renderSection = (type: PortfolioSectionType, idx: number) => {
    const title = getSectionTitle(model.sections, type, type);
    const indexLabel = String(idx + 1).padStart(2, '0');

    switch (type) {
      case PortfolioSectionType.HERO:
        return (
          <header className="space-y-8">
            {/* Executive Letterhead Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-current/15 py-3 text-[11px] uppercase tracking-[0.16em] opacity-80">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: model.theme.accentColor }}
                />
                <span className="font-semibold">
                  Chartered Accountancy · Assurance &amp; Advisory
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 font-medium">
                {model.location ? <span>{model.location}</span> : null}
                {model.showEmail && model.email ? (
                  <a href={`mailto:${model.email}`} className="hover:underline">
                    {model.email}
                  </a>
                ) : null}
              </div>
            </div>

            {/* Masthead Grid */}
            <div className="grid gap-10 md:grid-cols-12 items-center">
              <div className="md:col-span-8 space-y-5">
                <p
                  className="text-xs font-semibold uppercase tracking-[0.2em]"
                  style={{ color: model.theme.accentColor }}
                >
                  {model.professionalTitle}
                </p>
                <h1
                  className={`${cls.headingFont} ${cls.heroTitleSize} font-semibold leading-[1.08] tracking-tight`}
                >
                  {model.fullName}
                </h1>
                <p className="text-sm sm:text-base opacity-80 leading-relaxed max-w-2xl">
                  {model.shortIntro}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {model.showEmail && model.email ? (
                    <a
                      href={`mailto:${model.email}`}
                      style={{ backgroundColor: model.theme.primaryColor }}
                      className={`inline-flex items-center px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white ${cls.radius} ${cls.transition}`}
                    >
                      Schedule Consultation
                    </a>
                  ) : null}
                  {resumeHref ? (
                    <a
                      href={resumeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ borderColor: model.theme.primaryColor, color: model.theme.primaryColor }}
                      className={`inline-flex items-center border px-5 py-2.5 text-xs font-semibold uppercase tracking-wider ${cls.radius} ${cls.transition}`}
                    >
                      Practice Profile / CV ↗
                    </a>
                  ) : null}
                </div>

                {/* Key Practice Indicators */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-current/10 max-w-lg">
                  <div>
                    <p
                      className={`${cls.headingFont} text-xl sm:text-2xl font-semibold`}
                      style={{ color: model.theme.primaryColor }}
                    >
                      {model.extraSections.services.length || 3}+
                    </p>
                    <p className="text-[11px] uppercase tracking-wider opacity-65">
                      Practice Pillars
                    </p>
                  </div>
                  <div>
                    <p
                      className={`${cls.headingFont} text-xl sm:text-2xl font-semibold`}
                      style={{ color: model.theme.primaryColor }}
                    >
                      {model.certifications.length || 1}+
                    </p>
                    <p className="text-[11px] uppercase tracking-wider opacity-65">
                      Registrations
                    </p>
                  </div>
                  <div>
                    <p
                      className={`${cls.headingFont} text-xl sm:text-2xl font-semibold`}
                      style={{ color: model.theme.primaryColor }}
                    >
                      {model.projects.length || 3}+
                    </p>
                    <p className="text-[11px] uppercase tracking-wider opacity-65">
                      Key Mandates
                    </p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-4">
                <div
                  style={cardStyle}
                  className={`p-3 ${cls.radius} space-y-3`}
                >
                  {model.profilePhotoUrl ? (
                    <img
                      src={model.profilePhotoUrl}
                      alt={model.fullName}
                      className={`w-full aspect-[4/5] object-cover ${cls.radius}`}
                    />
                  ) : (
                    <div
                      style={{
                        backgroundColor: model.theme.primaryColor,
                      }}
                      className={`w-full aspect-[4/5] flex flex-col items-center justify-center text-white p-6 text-center ${cls.radius}`}
                    >
                      <span
                        className="text-[10px] uppercase tracking-[0.26em] mb-3"
                        style={{ color: '#e5c585' }}
                      >
                        Chartered Accountant
                      </span>
                      <span className={`${cls.headingFont} text-5xl font-semibold tracking-wider`}>
                        {initials || 'CA'}
                      </span>
                      <div className="mt-4 h-px w-12 bg-white/30" />
                      <span className="mt-3 text-xs text-white/80">
                        {model.location || 'Advisory & Assurance'}
                      </span>
                    </div>
                  )}

                  {model.certifications[0] ? (
                    <div className="px-2 pb-1 flex items-center justify-between text-[11px]">
                      <span className="font-semibold truncate">
                        {model.certifications[0].name}
                      </span>
                      <span
                        className="shrink-0 font-mono"
                        style={{ color: model.theme.accentColor }}
                      >
                        {model.certifications[0].issuedDate || 'Verified'}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </header>
        );

      case PortfolioSectionType.ABOUT:
        return (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div className="grid gap-6 md:grid-cols-12">
              <div
                style={cardStyle}
                className={`md:col-span-8 p-6 sm:p-8 ${cls.radius} border-l-4`}
              >
                <p className="text-sm sm:text-base leading-relaxed opacity-90 whitespace-pre-line">
                  {model.aboutMe || model.shortIntro}
                </p>
              </div>
              <aside
                style={cardStyle}
                className={`md:col-span-4 p-6 ${cls.radius} space-y-4 text-xs`}
              >
                <h3 className="font-semibold uppercase tracking-[0.16em] opacity-65">
                  Practice Dossier
                </h3>
                <dl className="space-y-3">
                  <div>
                    <dt className="opacity-60">Designation</dt>
                    <dd className="font-semibold mt-0.5">{model.professionalTitle}</dd>
                  </div>
                  {model.location ? (
                    <div>
                      <dt className="opacity-60">Jurisdiction / Base</dt>
                      <dd className="font-semibold mt-0.5">{model.location}</dd>
                    </div>
                  ) : null}
                  {model.showEmail && model.email ? (
                    <div>
                      <dt className="opacity-60">Direct Email</dt>
                      <dd className="font-semibold mt-0.5 break-all">{model.email}</dd>
                    </div>
                  ) : null}
                  {model.showPhone && model.phone ? (
                    <div>
                      <dt className="opacity-60">Office Telephone</dt>
                      <dd className="font-semibold mt-0.5">{model.phone}</dd>
                    </div>
                  ) : null}
                </dl>
              </aside>
            </div>
          </section>
        );

      case PortfolioSectionType.SERVICES:
        return model.extraSections.services.length > 0 ? (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {model.extraSections.services.map((srv, sIdx) => (
                <article
                  key={srv.id}
                  style={cardStyle}
                  className={`p-6 ${cls.radius} ${cls.transition} flex flex-col justify-between gap-4`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-xs font-mono font-semibold"
                        style={{ color: model.theme.accentColor }}
                      >
                        {String(sIdx + 1).padStart(2, '0')}
                      </span>
                      {srv.rate ? (
                        <span
                          className="rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-current/5"
                          style={{ color: model.theme.primaryColor }}
                        >
                          {srv.rate}
                        </span>
                      ) : null}
                    </div>
                    <h3 className={`${cls.headingFont} text-lg font-semibold`}>
                      {srv.title}
                    </h3>
                    <p className="text-xs sm:text-sm opacity-75 leading-relaxed">
                      {srv.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.CERTIFICATIONS:
        return model.certifications.length > 0 ? (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {model.certifications.map((cert) => {
                const credHref = normalizeSafeHref(cert.credentialUrl);
                return (
                  <div
                    key={cert.id}
                    style={cardStyle}
                    className={`p-5 ${cls.radius} flex flex-col justify-between gap-3`}
                  >
                    <div>
                      <p
                        className="text-[11px] font-semibold uppercase tracking-wider"
                        style={{ color: model.theme.accentColor }}
                      >
                        {cert.issuer}
                      </p>
                      <h3 className="mt-1 text-sm font-semibold">{cert.name}</h3>
                    </div>
                    <div className="flex items-center justify-between text-[11px] opacity-70 pt-2 border-t border-current/10">
                      <span>{cert.issuedDate || 'Active Standing'}</span>
                      {credHref ? (
                        <a
                          href={credHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: model.theme.primaryColor }}
                          className="font-semibold hover:underline"
                        >
                          Verify ↗
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.PROJECTS:
        return model.projects.length > 0 ? (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div className="grid gap-5 md:grid-cols-2">
              {model.projects.map((proj) => {
                const live = normalizeSafeHref(proj.liveUrl);
                return (
                  <article
                    key={proj.id}
                    style={cardStyle}
                    className={`p-6 ${cls.radius} ${cls.transition} flex flex-col justify-between gap-4`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span
                          className="font-semibold uppercase tracking-wider"
                          style={{ color: model.theme.accentColor }}
                        >
                          {proj.role || 'Engagement Mandate'}
                        </span>
                        {proj.isFeatured ? (
                          <span className="rounded px-2 py-0.5 bg-current/5 font-medium">
                            Key Mandate
                          </span>
                        ) : null}
                      </div>
                      <h3 className={`${cls.headingFont} text-xl font-semibold`}>
                        {proj.title}
                      </h3>
                      <p className="text-xs sm:text-sm opacity-80 leading-relaxed">
                        {proj.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-current/10 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {proj.technologies.map((tag) => (
                          <span
                            key={tag}
                            className="rounded px-2 py-0.5 text-[10px] font-medium bg-current/5"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      {live ? (
                        <a
                          href={live}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: model.theme.primaryColor }}
                          className="text-xs font-semibold hover:underline"
                        >
                          Case Brief ↗
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.EXPERIENCE:
        return model.experiences.length > 0 ? (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div style={cardStyle} className={`${cls.radius} divide-y divide-current/10`}>
              {model.experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="p-5 sm:p-6 grid gap-3 md:grid-cols-12 items-baseline"
                >
                  <div className="md:col-span-3 text-xs font-mono opacity-65">
                    {exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate}
                  </div>
                  <div className="md:col-span-4">
                    <h3 className="text-sm font-semibold">{exp.company}</h3>
                    {exp.employmentType ? (
                      <p className="text-[11px] opacity-60">{exp.employmentType}</p>
                    ) : null}
                  </div>
                  <div className="md:col-span-5 space-y-1">
                    <p
                      className="text-sm font-semibold"
                      style={{ color: model.theme.primaryColor }}
                    >
                      {exp.designation}
                    </p>
                    {exp.description ? (
                      <p className="text-xs opacity-75 leading-relaxed">
                        {exp.description}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.SKILLS:
        return model.skills.length > 0 ? (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {model.skills.map((skill) => (
                <div
                  key={skill.id}
                  style={cardStyle}
                  className={`p-4 ${cls.radius} space-y-2`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold">{skill.name}</span>
                    {skill.category ? (
                      <span className="text-[10px] uppercase tracking-wider opacity-55">
                        {skill.category}
                      </span>
                    ) : null}
                  </div>
                  {typeof skill.proficiency === 'number' ? (
                    <div className="h-1 rounded-full bg-current/10 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${skill.proficiency}%`,
                          backgroundColor: model.theme.accentColor,
                        }}
                      />
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.EDUCATION:
        return model.educations.length > 0 ? (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div className="grid gap-4 md:grid-cols-2">
              {model.educations.map((edu) => (
                <div key={edu.id} style={cardStyle} className={`p-5 ${cls.radius} space-y-1.5`}>
                  <p className="text-[11px] font-mono opacity-60">{edu.duration}</p>
                  <h3 className="text-sm font-semibold">{edu.degree}</h3>
                  <p className="text-xs opacity-75">
                    {edu.institution}
                    {edu.fieldOfStudy ? ` · ${edu.fieldOfStudy}` : ''}
                  </p>
                  {edu.description ? (
                    <p className="pt-1 text-xs opacity-70">{edu.description}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.PUBLICATIONS:
        return model.publications.length > 0 ? (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div className="space-y-3">
              {model.publications.map((pub) => {
                const href = normalizeSafeHref(pub.url);
                return (
                  <div
                    key={pub.id}
                    style={cardStyle}
                    className={`p-5 ${cls.radius} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                  >
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold">{pub.title}</h3>
                      <p className="text-xs opacity-65">
                        {pub.publisher}
                        {pub.publishedDate ? ` · ${pub.publishedDate}` : ''}
                      </p>
                      {pub.summary ? (
                        <p className="text-xs opacity-75">{pub.summary}</p>
                      ) : null}
                    </div>
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: model.theme.primaryColor }}
                        className="text-xs font-semibold shrink-0 hover:underline"
                      >
                        Read Note ↗
                      </a>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.TESTIMONIALS:
        return model.extraSections.testimonials.length > 0 ? (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div className="grid gap-4 md:grid-cols-2">
              {model.extraSections.testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  style={cardStyle}
                  className={`p-6 ${cls.radius} space-y-3`}
                >
                  <p className="text-sm italic leading-relaxed opacity-85">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="text-xs">
                    <span className="font-semibold">{t.author}</span>
                    {t.role ? <span className="opacity-65"> · {t.role}</span> : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.AWARDS:
        return model.extraSections.awards.length > 0 ? (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div className="grid gap-3 sm:grid-cols-2">
              {model.extraSections.awards.map((aw) => (
                <div key={aw.id} style={cardStyle} className={`p-4 ${cls.radius}`}>
                  <p className="text-sm font-semibold">{aw.title}</p>
                  <p className="text-xs opacity-65 mt-0.5">
                    {aw.subtitle} {aw.date ? `· ${aw.date}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.ACHIEVEMENTS:
        return model.extraSections.achievements.length > 0 ? (
          <section className="space-y-6">
            {renderSectionHeader(title, indexLabel)}
            <div className="grid gap-3 sm:grid-cols-2">
              {model.extraSections.achievements.map((ach) => (
                <div key={ach.id} style={cardStyle} className={`p-5 ${cls.radius}`}>
                  <p className="text-sm font-semibold">{ach.title}</p>
                  {ach.subtitle ? (
                    <p
                      className="text-xs font-medium mt-0.5"
                      style={{ color: model.theme.accentColor }}
                    >
                      {ach.subtitle}
                    </p>
                  ) : null}
                  {ach.description ? (
                    <p className="text-xs opacity-75 mt-1.5">{ach.description}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null;

      case PortfolioSectionType.RESUME:
        return resumeHref ? (
          <section
            style={{ backgroundColor: model.theme.primaryColor }}
            className={`p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cls.radius}`}
          >
            <div>
              <p
                className="text-[11px] uppercase tracking-[0.2em]"
                style={{ color: '#e5c585' }}
              >
                {title}
              </p>
              <h3 className={`${cls.headingFont} text-xl font-semibold mt-1`}>
                Download Full Practice Credential &amp; Advisory Dossier
              </h3>
            </div>
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-900 shrink-0 text-center"
            >
              Download PDF ↗
            </a>
          </section>
        ) : null;

      case PortfolioSectionType.CONTACT:
        return (
          <footer
            style={cardStyle}
            className={`p-6 sm:p-8 ${cls.radius} flex flex-col sm:flex-row sm:items-center justify-between gap-6`}
          >
            <div className="space-y-1.5">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: model.theme.accentColor }}
              >
                {title}
              </p>
              <p className={`${cls.headingFont} text-xl font-semibold`}>
                {model.fullName}
              </p>
              <p className="text-xs opacity-70">
                {[model.location, model.showEmail ? model.email : null, model.showPhone ? model.phone : null]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {model.showEmail && model.email ? (
                <a
                  href={`mailto:${model.email}`}
                  style={{ backgroundColor: model.theme.primaryColor }}
                  className={`px-4 py-2 font-semibold text-white ${cls.radius}`}
                >
                  Request Engagement
                </a>
              ) : null}
              {Object.entries(model.socialLinks).map(([k, v]) => {
                const href = normalizeSafeHref(v);
                return href ? (
                  <a
                    key={k}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="capitalize font-medium opacity-80 hover:underline"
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
        {visible.map((s, idx) => (
          <React.Fragment key={s.id}>{renderSection(s.type, idx)}</React.Fragment>
        ))}
      </div>
    </div>
  );
}
