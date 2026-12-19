import { CSSProperties } from 'react';
import { TemplateThemeConfig } from '../../shared/types';

export function getThemeClasses(theme: TemplateThemeConfig) {
  const fontMap: Record<TemplateThemeConfig['headingFont'], string> = {
    sans: 'font-sans',
    serif: 'font-serif',
    mono: 'font-mono',
    display: 'font-sans tracking-tight',
  };

  const bodyFontMap: Record<TemplateThemeConfig['bodyFont'], string> = {
    sans: 'font-sans',
    serif: 'font-serif',
    mono: 'font-mono',
  };

  const widthMap: Record<TemplateThemeConfig['contentWidth'], string> = {
    narrow: 'max-w-3xl',
    medium: 'max-w-5xl',
    wide: 'max-w-7xl',
  };

  const spacingMap: Record<TemplateThemeConfig['sectionSpacing'], string> = {
    compact: 'py-8 space-y-10',
    normal: 'py-14 space-y-16',
    airy: 'py-20 space-y-24',
  };

  const headingSizeMap: Record<TemplateThemeConfig['headingSize'], string> = {
    sm: 'text-3xl sm:text-4xl',
    md: 'text-4xl sm:text-5xl',
    lg: 'text-4xl sm:text-6xl',
    xl: 'text-5xl sm:text-7xl',
  };

  const radiusMap: Record<TemplateThemeConfig['borderRadius'], string> = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-lg',
    lg: 'rounded-2xl',
    full: 'rounded-3xl',
  };

  const aspectMap: Record<TemplateThemeConfig['imageAspect'], string> = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[4/5]',
    auto: 'aspect-[16/10]',
  };

  return {
    headingFont: fontMap[theme.headingFont],
    bodyFont: bodyFontMap[theme.bodyFont],
    containerWidth: widthMap[theme.contentWidth],
    sectionSpacing: spacingMap[theme.sectionSpacing],
    heroTitleSize: headingSizeMap[theme.headingSize],
    radius: radiusMap[theme.borderRadius],
    imageAspect: aspectMap[theme.imageAspect],
    transition:
      theme.animations === 'none'
        ? ''
        : theme.animations === 'expressive'
          ? 'transition-all duration-300 ease-out hover:-translate-y-0.5'
          : 'transition-colors duration-200',
  };
}

export function getRootStyle(theme: TemplateThemeConfig): CSSProperties {
  return {
    backgroundColor: theme.backgroundColor,
    color: theme.textColor,
    ['--p-primary' as string]: theme.primaryColor,
    ['--p-accent' as string]: theme.accentColor,
    ['--p-surface' as string]: theme.surfaceColor,
    ['--p-text' as string]: theme.textColor,
    ['--p-bg' as string]: theme.backgroundColor,
  };
}

export function getCardStyle(theme: TemplateThemeConfig): CSSProperties {
  const isDark = theme.mode === 'dark';
  if (theme.cardStyle === 'flat') {
    return { backgroundColor: 'transparent' };
  }
  if (theme.cardStyle === 'glass') {
    return {
      backgroundColor: isDark
        ? 'rgba(255,255,255,0.04)'
        : 'rgba(255,255,255,0.72)',
      backdropFilter: 'blur(12px)',
      border: isDark
        ? '1px solid rgba(255,255,255,0.1)'
        : '1px solid rgba(15,23,42,0.08)',
    };
  }
  if (theme.cardStyle === 'elevated') {
    return {
      backgroundColor: theme.surfaceColor,
      boxShadow: isDark
        ? '0 10px 30px -10px rgba(0,0,0,0.6)'
        : '0 10px 30px -12px rgba(15,23,42,0.12)',
      border: isDark
        ? '1px solid rgba(255,255,255,0.06)'
        : '1px solid rgba(15,23,42,0.05)',
    };
  }
  return {
    backgroundColor: theme.surfaceColor,
    border: isDark
      ? '1px solid rgba(255,255,255,0.1)'
      : '1px solid rgba(15,23,42,0.1)',
  };
}
