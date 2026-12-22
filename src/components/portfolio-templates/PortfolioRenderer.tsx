import React from 'react';
import { AcademicFresherTemplate } from './AcademicFresherTemplate';
import { BentoPortfolioTemplate } from './BentoPortfolioTemplate';
import { CharteredAccountantTemplate } from './CharteredAccountantTemplate';
import { CreativeStudioTemplate } from './CreativeStudioTemplate';
import { DarkPremiumTemplate } from './DarkPremiumTemplate';
import { EditorialMinimalTemplate } from './EditorialMinimalTemplate';
import { ModernDeveloperTemplate } from './ModernDeveloperTemplate';
import { PersonalBrandTemplate } from './PersonalBrandTemplate';
import { SwissGridTemplate } from './SwissGridTemplate';
import { PortfolioRenderModel } from './types';

export function PortfolioRenderer({ model }: { model: PortfolioRenderModel }) {
  switch (model.layoutKey) {
    case 'editorial-minimal':
      return <EditorialMinimalTemplate model={model} />;
    case 'modern-developer':
      return <ModernDeveloperTemplate model={model} />;
    case 'creative-studio':
      return <CreativeStudioTemplate model={model} />;
    case 'swiss-grid':
      return <SwissGridTemplate model={model} />;
    case 'dark-premium':
      return <DarkPremiumTemplate model={model} />;
    case 'bento-portfolio':
      return <BentoPortfolioTemplate model={model} />;
    case 'personal-brand':
      return <PersonalBrandTemplate model={model} />;
    case 'academic-fresher':
      return <AcademicFresherTemplate model={model} />;
    case 'chartered-accountant':
      return <CharteredAccountantTemplate model={model} />;
    default:
      return <EditorialMinimalTemplate model={model} />;
  }
}

export * from './types';
