import {
  PortfolioDto,
  PortfolioEducationDto,
  PortfolioExperienceDto,
  PortfolioExtraSections,
  PortfolioLayoutKey,
  PortfolioProjectDto,
  PortfolioPublicationDto,
  PortfolioSectionDto,
  PortfolioSectionType,
  PortfolioCertificationDto,
  PortfolioSkillDto,
  PortfolioSocialLinks,
  PortfolioTemplateVersionDto,
  TemplateThemeConfig,
} from '../../shared/types';

export interface PortfolioRenderModel {
  title: string;
  slug: string;
  fullName: string;
  professionalTitle: string;
  shortIntro: string;
  aboutMe: string;
  profilePhotoUrl: string | null;
  coverImageUrl: string | null;
  location: string | null;
  email: string | null;
  phone: string | null;
  showEmail: boolean;
  showPhone: boolean;
  socialLinks: PortfolioSocialLinks;
  resumeDocumentUrl: string | null;
  extraSections: PortfolioExtraSections;
  layoutKey: PortfolioLayoutKey;
  theme: TemplateThemeConfig;
  sections: PortfolioSectionDto[];
  projects: PortfolioProjectDto[];
  experiences: PortfolioExperienceDto[];
  educations: PortfolioEducationDto[];
  skills: PortfolioSkillDto[];
  certifications: PortfolioCertificationDto[];
  publications: PortfolioPublicationDto[];
}

export function isSectionVisible(
  sections: PortfolioSectionDto[],
  type: PortfolioSectionType,
): boolean {
  const found = sections.find((s) => s.type === type);
  return found ? found.isVisible : true;
}

export function getSectionTitle(
  sections: PortfolioSectionDto[],
  type: PortfolioSectionType,
  fallback: string,
): string {
  return sections.find((s) => s.type === type)?.title || fallback;
}

export function normalizeSafeHref(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return null;
}

export function portfolioDtoToRenderModel(
  dto: PortfolioDto,
): PortfolioRenderModel {
  const defaultTheme: TemplateThemeConfig = {
    mode: 'light',
    primaryColor: '#111827',
    accentColor: '#4f46e5',
    backgroundColor: '#ffffff',
    surfaceColor: '#f8fafc',
    textColor: '#0f172a',
    headingFont: 'sans',
    bodyFont: 'sans',
    headingSize: 'lg',
    contentWidth: 'medium',
    sectionSpacing: 'normal',
    borderRadius: 'md',
    cardStyle: 'bordered',
    imageAspect: 'video',
    navStyle: 'minimal',
    animations: 'subtle',
  };

  return {
    title: dto.title,
    slug: dto.slug,
    fullName: dto.fullName,
    professionalTitle: dto.professionalTitle,
    shortIntro: dto.shortIntro || '',
    aboutMe: dto.aboutMe || '',
    profilePhotoUrl: dto.profilePhotoUrl,
    coverImageUrl: dto.coverImageUrl,
    location: dto.location,
    email: dto.showEmail ? dto.email : null,
    phone: dto.showPhone ? dto.phone : null,
    showEmail: dto.showEmail,
    showPhone: dto.showPhone,
    socialLinks: dto.socialLinksJson || {},
    resumeDocumentUrl: dto.resumeDocumentUrl,
    extraSections: dto.extraSectionsJson || {
      achievements: [],
      awards: [],
      testimonials: [],
      services: [],
    },
    layoutKey:
      (dto.templateVersion?.layoutKey as PortfolioLayoutKey) ||
      'editorial-minimal',
    theme: {
      ...defaultTheme,
      ...(dto.templateVersion?.themeConfigJson || {}),
      ...(dto.theme || {}),
    },
    sections: [...(dto.sections || [])].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    ),
    projects: dto.projects || [],
    experiences: dto.experiences || [],
    educations: dto.educations || [],
    skills: dto.skills || [],
    certifications: dto.certifications || [],
    publications: dto.publications || [],
  };
}

export function buildSampleRenderModel(
  version: PortfolioTemplateVersionDto,
  templateName: string,
): PortfolioRenderModel {
  const sections: PortfolioSectionDto[] = (
    version.layoutConfigJson?.sections || []
  ).map((s, idx) => ({
    id: `sample-sec-${idx}`,
    type: s.type,
    title: s.label,
    subtitle: s.placeholderSubtitle || null,
    variant: s.variant,
    sortOrder: idx,
    isVisible: s.enabledByDefault,
  }));

  if (version.layoutKey === 'chartered-accountant') {
    return {
      title: `${templateName} Preview`,
      slug: 'preview-ca',
      fullName: 'CA Rohan Deshmukh, FCA',
      professionalTitle: 'Managing Partner · Statutory Audit, Tax Counsel & CFO Advisory',
      shortIntro:
        'Fellow Chartered Accountant with 12+ years advising growth-stage enterprises, listed subsidiaries, and cross-border founders on Ind AS reporting, GST structuring, and transaction due diligence.',
      aboutMe:
        'Registered with the Institute of Chartered Accountants of India (ICAI) and certified in IFRS and Information Systems Audit (DISA). My practice partners with boards and promoters to build audit-ready financial governance, optimize direct and indirect tax positions, and lead M&A diligence.',
      profilePhotoUrl: null,
      coverImageUrl: null,
      location: 'Mumbai · Bengaluru · Global Remote',
      email: 'office@deshmukhca.in',
      phone: '+91 22 4000 8120',
      showEmail: true,
      showPhone: true,
      socialLinks: {
        linkedin: 'https://linkedin.com',
        website: 'https://profiler.app',
      },
      resumeDocumentUrl: '#resume-preview',
      extraSections: {
        achievements: [
          {
            id: 'ca-ach-1',
            title: 'Zero Material Audit Qualifications',
            subtitle: 'Listed & Venture-Backed Clients',
            description: 'Sustained unqualified statutory audit opinions across 35+ corporate groups.',
            date: '2025',
          },
          {
            id: 'ca-ach-2',
            title: '₹420 Cr+ M&A Diligence Closed',
            subtitle: 'Buy-Side & Sell-Side Mandates',
            description: 'Led financial and tax due diligence across SaaS, manufacturing, and healthcare deals.',
            date: '2024',
          },
        ],
        awards: [
          {
            id: 'ca-aw-1',
            title: 'ICAI Peer Reviewed Practice Unit',
            subtitle: 'Assurance & Quality Board',
            date: '2025',
          },
        ],
        testimonials: [
          {
            id: 'ca-t-1',
            quote:
              'Rohan brought institutional discipline to our Ind AS transition and Series B diligence in under six weeks.',
            author: 'Ananya Kulkarni',
            role: 'Chief Financial Officer, FinBridge India',
          },
          {
            id: 'ca-t-2',
            quote:
              'Clear, defensible tax structuring and zero surprises during statutory audit closure.',
            author: 'Vikramaditya Rao',
            role: 'Audit Committee Chair, Meridian Precision Ltd.',
          },
        ],
        services: [
          {
            id: 'ca-srv-1',
            title: 'Statutory & Internal Audit',
            description: 'Companies Act statutory audits, IFC/ICFR controls testing, and peer-reviewed assurance reporting.',
            rate: 'Assurance',
          },
          {
            id: 'ca-srv-2',
            title: 'Direct Tax, GST & Transfer Pricing',
            description: 'Corporate tax structuring, GST litigation defense, and OECD/Indian transfer pricing documentation.',
            rate: 'Tax Counsel',
          },
          {
            id: 'ca-srv-3',
            title: 'Virtual CFO & Transaction Advisory',
            description: 'MIS board packs, FEMA compliance, IBBI valuation coordination, and investor due diligence readiness.',
            rate: 'Retainer',
          },
        ],
      },
      layoutKey: version.layoutKey,
      theme: version.themeConfigJson,
      sections,
      projects: [
        {
          id: 'ca-proj-1',
          title: 'Cross-Border SaaS Group Restructuring & Transfer Pricing',
          description:
            'Designed US-India intercompany cost-plus and IP licensing model with APAs and FEMA ODI filings prior to Series B.',
          coverImageUrl: null,
          galleryImages: [],
          technologies: ['Transfer Pricing', 'FEMA', 'DTAA', 'Valuation'],
          liveUrl: 'https://example.com',
          githubUrl: null,
          role: 'Lead Tax Advisor',
          isFeatured: true,
          sortOrder: 0,
        },
        {
          id: 'ca-proj-2',
          title: 'Ind AS Transition & Automated Consolidation Framework',
          description:
            'Migrated a 9-entity manufacturing group from IGAAP to Ind AS with lease accounting (Ind AS 116) and monthly close automation.',
          coverImageUrl: null,
          galleryImages: [],
          technologies: ['Ind AS 116', 'Statutory Audit', 'ICFR', 'Consolidation'],
          liveUrl: 'https://example.com',
          githubUrl: null,
          role: 'Engagement Partner',
          isFeatured: true,
          sortOrder: 1,
        },
      ],
      experiences: [
        {
          id: 'ca-exp-1',
          company: 'Deshmukh & Associates, Chartered Accountants',
          designation: 'Managing Partner (Audit & Tax)',
          employmentType: 'Practice',
          startDate: '2019',
          endDate: null,
          isCurrent: true,
          description:
            'Leading a 28-member assurance, indirect tax, and virtual CFO practice serving mid-market corporates and VC-backed startups.',
          sortOrder: 0,
        },
        {
          id: 'ca-exp-2',
          company: 'B S R & Co. LLP (Big Four Network)',
          designation: 'Manager — Assurance & Risk Advisory',
          employmentType: 'Full-time',
          startDate: '2014',
          endDate: '2019',
          isCurrent: false,
          description:
            'Managed statutory audits and IFRS reporting engagements for listed financial services and technology clients.',
          sortOrder: 1,
        },
      ],
      educations: [
        {
          id: 'ca-edu-1',
          institution: 'Institute of Chartered Accountants of India (ICAI)',
          degree: 'Fellow Chartered Accountant (FCA)',
          fieldOfStudy: 'Accounting, Audit, Taxation & Corporate Law',
          duration: '2010 – 2014',
          description: 'All-India Rank holder in CA Final; Fellow Member since 2019.',
          sortOrder: 0,
        },
        {
          id: 'ca-edu-2',
          institution: 'University of Mumbai',
          degree: 'Bachelor of Commerce (Honours)',
          fieldOfStudy: 'Financial Accounting & Auditing',
          duration: '2009 – 2012',
          description: 'First Class with Distinction.',
          sortOrder: 1,
        },
      ],
      skills: [
        { id: 'ca-sk-1', name: 'Statutory Audit & ICFR', category: 'Assurance', proficiency: 98, displayStyle: 'bar', sortOrder: 0 },
        { id: 'ca-sk-2', name: 'Ind AS & IFRS Reporting', category: 'Standards', proficiency: 95, displayStyle: 'bar', sortOrder: 1 },
        { id: 'ca-sk-3', name: 'Direct Tax & Transfer Pricing', category: 'Taxation', proficiency: 94, displayStyle: 'bar', sortOrder: 2 },
        { id: 'ca-sk-4', name: 'GST Advisory & Litigation', category: 'Indirect Tax', proficiency: 92, displayStyle: 'bar', sortOrder: 3 },
        { id: 'ca-sk-5', name: 'M&A Due Diligence & FEMA', category: 'Transactions', proficiency: 90, displayStyle: 'bar', sortOrder: 4 },
        { id: 'ca-sk-6', name: 'Virtual CFO & Board MIS', category: 'Advisory', proficiency: 94, displayStyle: 'bar', sortOrder: 5 },
      ],
      certifications: [
        {
          id: 'ca-cert-1',
          name: 'Fellow Chartered Accountant (FCA)',
          issuer: 'ICAI · Membership No. 158420',
          issuedDate: '2019',
          credentialUrl: 'https://www.icai.org',
          sortOrder: 0,
        },
        {
          id: 'ca-cert-2',
          name: 'Diploma in Information Systems Audit (DISA)',
          issuer: 'ICAI',
          issuedDate: '2020',
          credentialUrl: 'https://www.icai.org',
          sortOrder: 1,
        },
        {
          id: 'ca-cert-3',
          name: 'Registered Valuer — Securities & Financial Assets',
          issuer: 'IBBI',
          issuedDate: '2022',
          credentialUrl: 'https://ibbi.gov.in',
          sortOrder: 2,
        },
      ],
      publications: [
        {
          id: 'ca-pub-1',
          title: 'Finance Act Amendments: Practical Playbook for Cross-Border Founders',
          publisher: 'Deshmukh Advisory Tax Bulletin',
          publishedDate: '2025',
          url: 'https://example.com',
          summary: 'Analysis of withholding tax updates, ESOP taxation, and angel tax compliance.',
          sortOrder: 0,
        },
      ],
    };
  }

  return {
    title: `${templateName} Preview`,
    slug: 'preview',
    fullName: 'Aarav Mehta',
    professionalTitle: 'Staff Product Engineer & Design Technologist',
    shortIntro:
      'Designing high-craft developer tools, distributed systems, and editorial interfaces with obsessive attention to clarity and speed.',
    aboutMe:
      'Over the past eight years I have partnered with product-led engineering teams to ship resilient web platforms, design systems, and real-time collaborative tools used by millions.',
    profilePhotoUrl: null,
    coverImageUrl: null,
    location: 'San Francisco · Remote',
    email: 'hello@aaravmehta.dev',
    phone: '+1 (415) 555-0192',
    showEmail: true,
    showPhone: false,
    socialLinks: {
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      twitter: 'https://x.com',
      website: 'https://profiler.app',
    },
    resumeDocumentUrl: '#resume-preview',
    extraSections: {
      achievements: [
        {
          id: 'ach-1',
          title: '99.98% Uptime Architecture',
          subtitle: 'Core Platform Migration',
          description: 'Led zero-downtime migration across 14 microservices.',
          date: '2025',
        },
        {
          id: 'ach-2',
          title: '12k+ Open Source Stars',
          subtitle: 'UI Primitives Library',
          description: 'Maintainer of accessible React & Tailwind components.',
          date: '2024',
        },
      ],
      awards: [
        {
          id: 'aw-1',
          title: 'Awwwards Site of the Day Nominee',
          subtitle: 'Interactive Design Craft',
          date: '2025',
        },
      ],
      testimonials: [
        {
          id: 't-1',
          quote:
            'A rare engineer who thinks like a product designer and ships with remarkable velocity.',
          author: 'Maya Lin',
          role: 'VP of Product, LinearLabs',
        },
        {
          id: 't-2',
          quote:
            'Transformed our frontend architecture and lifted conversion by 34% in one quarter.',
          author: 'David Park',
          role: 'CTO, Northstar Cloud',
        },
      ],
      services: [
        {
          id: 'srv-1',
          title: 'Design Systems Architecture',
          description: 'End-to-end token pipelines, accessible React primitives, and multi-brand theming.',
          rate: 'Advisory / Sprint',
        },
        {
          id: 'srv-2',
          title: 'Full-Stack Product Engineering',
          description: 'High-throughput Next.js + NestJS + PostgreSQL systems from zero to production.',
          rate: 'Retainer',
        },
      ],
    },
    layoutKey: version.layoutKey,
    theme: version.themeConfigJson,
    sections,
    projects: [
      {
        id: 'proj-1',
        title: 'Pulse Telemetry Engine',
        description:
          'Sub-50ms observability workspace processing 2M+ events per minute with interactive trace waterfalls.',
        coverImageUrl: null,
        galleryImages: [],
        technologies: ['TypeScript', 'Next.js', 'PostgreSQL', 'WebSockets'],
        liveUrl: 'https://example.com',
        githubUrl: 'https://github.com',
        role: 'Lead Architect',
        isFeatured: true,
        sortOrder: 0,
      },
      {
        id: 'proj-2',
        title: 'Atelier Design Tokens',
        description:
          'Zero-runtime CSS variable compiler syncing Figma variables directly into React component libraries.',
        coverImageUrl: null,
        galleryImages: [],
        technologies: ['React', 'Tailwind CSS', 'AST', 'Figma API'],
        liveUrl: 'https://example.com',
        githubUrl: 'https://github.com',
        role: 'Creator',
        isFeatured: true,
        sortOrder: 1,
      },
      {
        id: 'proj-3',
        title: 'LedgerFlow Studio',
        description:
          'Editorial financial reporting interface with instant PDF exports and keyboard-first navigation.',
        coverImageUrl: null,
        galleryImages: [],
        technologies: ['NestJS', 'Prisma', 'Cloudflare R2'],
        liveUrl: 'https://example.com',
        githubUrl: null,
        role: 'Principal Engineer',
        isFeatured: false,
        sortOrder: 2,
      },
    ],
    experiences: [
      {
        id: 'exp-1',
        company: 'Northstar Systems',
        designation: 'Staff Software Engineer',
        employmentType: 'Full-time',
        startDate: '2023',
        endDate: null,
        isCurrent: true,
        description:
          'Architecting multi-tenant workspace infrastructure, role-based access control, and real-time collaborative builders.',
        sortOrder: 0,
      },
      {
        id: 'exp-2',
        company: 'Studio Forma',
        designation: 'Senior Frontend Engineer',
        employmentType: 'Full-time',
        startDate: '2020',
        endDate: '2023',
        isCurrent: false,
        description:
          'Built bespoke interactive storytelling sites and modular design systems for global technology brands.',
        sortOrder: 1,
      },
    ],
    educations: [
      {
        id: 'edu-1',
        institution: 'National Institute of Technology',
        degree: 'B.Tech in Computer Science & Engineering',
        fieldOfStudy: 'Distributed Systems & HCI',
        duration: '2016 – 2020',
        description: 'Graduated with Honors; President of the Systems & Design Society.',
        sortOrder: 0,
      },
    ],
    skills: [
      { id: 'sk-1', name: 'TypeScript', category: 'Languages', proficiency: 95, displayStyle: 'pill', sortOrder: 0 },
      { id: 'sk-2', name: 'Next.js & React', category: 'Frontend', proficiency: 96, displayStyle: 'pill', sortOrder: 1 },
      { id: 'sk-3', name: 'NestJS & Prisma', category: 'Backend', proficiency: 90, displayStyle: 'bar', sortOrder: 2 },
      { id: 'sk-4', name: 'PostgreSQL', category: 'Data', proficiency: 88, displayStyle: 'bar', sortOrder: 3 },
      { id: 'sk-5', name: 'Design Systems', category: 'Craft', proficiency: 92, displayStyle: 'pill', sortOrder: 4 },
      { id: 'sk-6', name: 'Cloudflare R2', category: 'Infra', proficiency: 85, displayStyle: 'pill', sortOrder: 5 },
    ],
    certifications: [
      {
        id: 'cert-1',
        name: 'AWS Certified Solutions Architect',
        issuer: 'Amazon Web Services',
        issuedDate: '2024',
        credentialUrl: 'https://aws.amazon.com',
        sortOrder: 0,
      },
    ],
    publications: [
      {
        id: 'pub-1',
        title: 'Designing Zero-Latency Collaborative Builders on the Edge',
        publisher: 'Systems & Craft Journal',
        publishedDate: '2025',
        url: 'https://example.com',
        summary: 'Patterns for optimistic state synchronization and conflict-free section ordering.',
        sortOrder: 0,
      },
    ],
  };
}
