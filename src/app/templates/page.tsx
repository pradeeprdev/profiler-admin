'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AdminAuthGuard } from '../../components/AdminAuthGuard';
import { AdminShell } from '../../components/AdminShell';
import {
  buildSampleRenderModel,
  PortfolioRenderer,
} from '../../components/portfolio-templates/PortfolioRenderer';
import { adminFetch } from '../../lib/admin-api';
import {
  AdminPermission,
  PermissionAction,
  PermissionModule,
  PORTFOLIO_CATEGORY_LABELS,
  PortfolioCategory,
  PortfolioLayoutKey,
  PortfolioSectionType,
  PortfolioTemplateDto,
  PortfolioTemplateVersionDto,
  TemplateSectionConfig,
  TemplateStatus,
  TemplateThemeConfig,
} from '../../shared/types';

const LAYOUT_KEYS: Array<{ value: PortfolioLayoutKey; label: string }> = [
  { value: 'editorial-minimal', label: 'Editorial Minimal' },
  { value: 'modern-developer', label: 'Modern Developer' },
  { value: 'creative-studio', label: 'Creative Studio' },
  { value: 'swiss-grid', label: 'Swiss Grid' },
  { value: 'dark-premium', label: 'Dark Premium' },
  { value: 'bento-portfolio', label: 'Bento Portfolio' },
  { value: 'personal-brand', label: 'Personal Brand' },
  { value: 'academic-fresher', label: 'Academic / Fresher' },
  { value: 'chartered-accountant', label: 'Chartered Accountant (CA)' },
];

const DEFAULT_THEME: TemplateThemeConfig = {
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

const DEFAULT_SECTIONS: TemplateSectionConfig[] = [
  { type: PortfolioSectionType.HERO, label: 'Hero', enabledByDefault: true, variant: 'default' },
  { type: PortfolioSectionType.ABOUT, label: 'About', enabledByDefault: true, variant: 'default' },
  { type: PortfolioSectionType.PROJECTS, label: 'Projects', enabledByDefault: true, variant: 'grid' },
  { type: PortfolioSectionType.EXPERIENCE, label: 'Experience', enabledByDefault: true, variant: 'timeline' },
  { type: PortfolioSectionType.EDUCATION, label: 'Education', enabledByDefault: false, variant: 'cards' },
  { type: PortfolioSectionType.SKILLS, label: 'Skills', enabledByDefault: true, variant: 'pills' },
  { type: PortfolioSectionType.CERTIFICATIONS, label: 'Certifications', enabledByDefault: false, variant: 'compact' },
  { type: PortfolioSectionType.PUBLICATIONS, label: 'Publications', enabledByDefault: false, variant: 'list' },
  { type: PortfolioSectionType.SERVICES, label: 'Services', enabledByDefault: false, variant: 'cards' },
  { type: PortfolioSectionType.TESTIMONIALS, label: 'Testimonials', enabledByDefault: false, variant: 'quotes' },
  { type: PortfolioSectionType.RESUME, label: 'Resume', enabledByDefault: false, variant: 'banner' },
  { type: PortfolioSectionType.CONTACT, label: 'Contact', enabledByDefault: true, variant: 'minimal' },
];

function AdminTemplatesWorkspace() {
  const [templates, setTemplates] = useState<PortfolioTemplateDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Preview modal
  const [previewTpl, setPreviewTpl] = useState<PortfolioTemplateDto | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Create / Edit modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PortfolioCategory>(
    PortfolioCategory.DEVELOPER_PORTFOLIO,
  );
  const [styleTag, setStyleTag] = useState('Modern');
  const [layoutKey, setLayoutKey] = useState<PortfolioLayoutKey>('editorial-minimal');
  const [theme, setTheme] = useState<TemplateThemeConfig>(DEFAULT_THEME);
  const [sections, setSections] = useState<TemplateSectionConfig[]>(DEFAULT_SECTIONS);
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [desktopPreviewUrl, setDesktopPreviewUrl] = useState('');
  const [mobilePreviewUrl, setMobilePreviewUrl] = useState('');
  const [createNewVersion, setCreateNewVersion] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (categoryFilter) params.set('category', categoryFilter);
    if (statusFilter) params.set('status', statusFilter);

    try {
      const res = await adminFetch<PortfolioTemplateDto[]>(
        `/admin/portfolio-templates?${params.toString()}`,
      );
      setTemplates(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter]);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  function openCreate() {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setCategory(PortfolioCategory.DEVELOPER_PORTFOLIO);
    setStyleTag('Modern');
    setLayoutKey('editorial-minimal');
    setTheme(DEFAULT_THEME);
    setSections(DEFAULT_SECTIONS);
    setPreviewImageUrl('');
    setDesktopPreviewUrl('');
    setMobilePreviewUrl('');
    setCreateNewVersion(false);
    setEditorOpen(true);
  }

  function openEdit(tpl: PortfolioTemplateDto) {
    setEditingId(tpl.id);
    setName(tpl.name);
    setSlug(tpl.slug);
    setDescription(tpl.description);
    setCategory(tpl.category);
    setStyleTag(tpl.styleTag);
    setLayoutKey(tpl.currentVersion?.layoutKey || 'editorial-minimal');
    setTheme(tpl.currentVersion?.themeConfigJson || DEFAULT_THEME);
    setSections(
      tpl.currentVersion?.layoutConfigJson?.sections || DEFAULT_SECTIONS,
    );
    setPreviewImageUrl(tpl.previewImageUrl || '');
    setDesktopPreviewUrl(tpl.desktopPreviewUrl || '');
    setMobilePreviewUrl(tpl.mobilePreviewUrl || '');
    setCreateNewVersion(true);
    setEditorOpen(true);
  }

  async function handlePreviewUpload(
    slot: 'cover' | 'desktop' | 'mobile',
    file?: File,
  ) {
    if (!file) return;
    setUploadingSlot(slot);
    setError(null);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      const res = await adminFetch<{ url: string }>('/files/portfolio/upload', {
        method: 'POST',
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          purpose: 'TEMPLATE_PREVIEW',
          dataBase64,
        }),
      });
      if (slot === 'cover') setPreviewImageUrl(res.url);
      if (slot === 'desktop') setDesktopPreviewUrl(res.url);
      if (slot === 'mobile') setMobilePreviewUrl(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Preview upload failed');
    } finally {
      setUploadingSlot(null);
    }
  }

  async function handleSaveTemplate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name,
      slug,
      description,
      category,
      styleTag,
      layoutKey,
      themeConfig: theme,
      sections,
      previewImageUrl: previewImageUrl || null,
      desktopPreviewUrl: desktopPreviewUrl || null,
      mobilePreviewUrl: mobilePreviewUrl || null,
      ...(editingId ? { createNewVersion } : {}),
    };

    try {
      if (editingId) {
        await adminFetch(`/admin/portfolio-templates/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch('/admin/portfolio-templates', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setEditorOpen(false);
      await loadTemplates();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save template');
    } finally {
      setSaving(false);
    }
  }

  async function handleAction(
    id: string,
    action: 'publish' | 'unpublish' | 'archive' | 'duplicate' | 'delete',
  ) {
    setError(null);
    try {
      if (action === 'delete') {
        await adminFetch(`/admin/portfolio-templates/${id}`, {
          method: 'DELETE',
        });
      } else {
        await adminFetch(`/admin/portfolio-templates/${id}/${action}`, {
          method: 'POST',
        });
      }
      await loadTemplates();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${action}`);
    }
  }

  async function handleToggleFeatured(tpl: PortfolioTemplateDto) {
    try {
      await adminFetch(`/admin/portfolio-templates/${tpl.id}/feature`, {
        method: 'POST',
        body: JSON.stringify({ isFeatured: !tpl.isFeatured }),
      });
      await loadTemplates();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update featured');
    }
  }

  const draftPreviewVersion: PortfolioTemplateVersionDto = {
    id: 'draft-preview',
    templateId: editingId || 'new',
    version: 1,
    layoutKey,
    themeConfigJson: theme,
    layoutConfigJson: {
      sections,
      heroVariant: sections[0]?.variant || 'default',
      projectsLayout: 'grid',
    },
    supportedSections: sections.map((s) => s.type),
    responsiveConfigJson: {
      mobileNav: 'drawer',
      gridColumnsDesktop: 2,
      gridColumnsTablet: 2,
    },
    customizationOptionsJson: {
      allowModeToggle: true,
      allowColorEditing: true,
      allowFontEditing: true,
      allowLayoutSpacing: true,
      allowSectionReordering: true,
      presets: [],
    },
    changelog: null,
    createdAt: new Date().toISOString(),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Portfolio Templates
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Create, configure, version, preview, and publish portfolio templates for users.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-md bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          + Create Template
        </button>
      </div>

      {error ? (
        <div className="rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* Filters */}
      <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 grid gap-3 sm:grid-cols-4">
        <input
          type="search"
          placeholder="Search templates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:col-span-2 rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs"
        >
          <option value="">All Categories</option>
          {Object.entries(PORTFOLIO_CATEGORY_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs"
        >
          <option value="">All Statuses</option>
          {Object.values(TemplateStatus).map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Template Grid */}
      {loading ? (
        <div className="p-8 text-center text-xs text-slate-500">
          Loading portfolio templates...
        </div>
      ) : templates.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-500">
          No templates found.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-44 overflow-hidden border-b border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-950 relative">
                  {tpl.previewImageUrl ? (
                    <img
                      src={tpl.previewImageUrl}
                      alt={tpl.name}
                      className="w-full h-full object-cover"
                    />
                  ) : tpl.currentVersion ? (
                    <div className="origin-top-left scale-[0.34] w-[294%] h-[294%] pointer-events-none">
                      <PortfolioRenderer
                        model={buildSampleRenderModel(tpl.currentVersion, tpl.name)}
                      />
                    </div>
                  ) : null}
                  <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        tpl.status === TemplateStatus.PUBLISHED
                          ? 'bg-emerald-600 text-white'
                          : tpl.status === TemplateStatus.ARCHIVED
                            ? 'bg-slate-600 text-white'
                            : 'bg-amber-500 text-slate-950'
                      }`}
                    >
                      {tpl.status}
                    </span>
                    {tpl.isFeatured ? (
                      <span className="rounded-full bg-indigo-600 text-white px-2 py-0.5 text-[10px] font-semibold">
                        Featured
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold">{tpl.name}</h2>
                      <p className="text-[11px] text-slate-500">
                        {PORTFOLIO_CATEGORY_LABELS[tpl.category]} · v
                        {tpl.currentVersion?.version ?? 1} · {tpl.usageCount ?? 0} portfolios
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">
                    {tpl.description}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewDevice('desktop');
                    setPreviewTpl(tpl);
                  }}
                  className="rounded border border-slate-300 dark:border-zinc-700 px-2 py-1 hover:bg-slate-50 dark:hover:bg-zinc-800"
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(tpl)}
                  className="rounded border border-slate-300 dark:border-zinc-700 px-2 py-1 hover:bg-slate-50 dark:hover:bg-zinc-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleAction(
                      tpl.id,
                      tpl.status === TemplateStatus.PUBLISHED
                        ? 'unpublish'
                        : 'publish',
                    )
                  }
                  className="rounded bg-indigo-600 text-white px-2 py-1 hover:bg-indigo-700"
                >
                  {tpl.status === TemplateStatus.PUBLISHED
                    ? 'Unpublish'
                    : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleFeatured(tpl)}
                  className="rounded border border-slate-300 dark:border-zinc-700 px-2 py-1"
                >
                  {tpl.isFeatured ? 'Unfeature' : 'Feature'}
                </button>
                <button
                  type="button"
                  onClick={() => handleAction(tpl.id, 'duplicate')}
                  className="rounded border border-slate-300 dark:border-zinc-700 px-2 py-1"
                >
                  Duplicate
                </button>
                {tpl.status !== TemplateStatus.ARCHIVED ? (
                  <button
                    type="button"
                    onClick={() => handleAction(tpl.id, 'archive')}
                    className="rounded border border-slate-300 dark:border-zinc-700 px-2 py-1"
                  >
                    Archive
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleAction(tpl.id, 'delete')}
                  className="rounded text-rose-600 px-2 py-1 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Live Preview Modal */}
      {previewTpl && previewTpl.currentVersion ? (
        <div className="fixed inset-0 z-50 bg-black/75 flex flex-col">
          <div className="h-14 bg-slate-950 text-white px-6 flex items-center justify-between border-b border-slate-800">
            <div className="text-xs font-medium">
              Previewing: <span className="font-semibold">{previewTpl.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`rounded px-3 py-1 text-xs ${
                  previewDevice === 'desktop' ? 'bg-indigo-600' : 'bg-slate-800'
                }`}
              >
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`rounded px-3 py-1 text-xs ${
                  previewDevice === 'mobile' ? 'bg-indigo-600' : 'bg-slate-800'
                }`}
              >
                Mobile
              </button>
              <button
                type="button"
                onClick={() => setPreviewTpl(null)}
                className="ml-4 rounded border border-slate-700 px-3 py-1 text-xs"
              >
                Close
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-6 flex justify-center">
            <div
              className={`bg-white shadow-2xl overflow-y-auto transition-all ${
                previewDevice === 'mobile'
                  ? 'w-[390px] rounded-3xl border-4 border-slate-800'
                  : 'w-full max-w-6xl rounded-xl'
              }`}
            >
              <PortfolioRenderer
                model={buildSampleRenderModel(
                  previewTpl.currentVersion,
                  previewTpl.name,
                )}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* No-Code Template Editor + Live Preview Modal */}
      {editorOpen ? (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-6xl h-[92vh] rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col overflow-hidden">
            <div className="h-14 px-6 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                {editingId ? 'Edit Portfolio Template' : 'Create Portfolio Template'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="text-xs text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>

            <form
              onSubmit={handleSaveTemplate}
              className="flex-1 grid lg:grid-cols-12 overflow-hidden"
            >
              {/* Left Configuration Pane */}
              <div className="lg:col-span-5 overflow-y-auto p-5 space-y-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-zinc-800 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium">Template Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (!editingId) {
                          setSlug(
                            e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, '-')
                              .replace(/^-|-$/g, ''),
                          );
                        }
                      }}
                      className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block font-medium">Slug</label>
                    <input
                      type="text"
                      required
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium">Description</label>
                  <textarea
                    rows={2}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-medium">Category</label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as PortfolioCategory)
                      }
                      className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1.5"
                    >
                      {Object.entries(PORTFOLIO_CATEGORY_LABELS).map(
                        ([k, label]) => (
                          <option key={k} value={k}>
                            {label}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium">Layout Engine</label>
                    <select
                      value={layoutKey}
                      onChange={(e) =>
                        setLayoutKey(e.target.value as PortfolioLayoutKey)
                      }
                      className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1.5"
                    >
                      {LAYOUT_KEYS.map((lk) => (
                        <option key={lk.value} value={lk.value}>
                          {lk.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium">Style Tag</label>
                    <input
                      type="text"
                      value={styleTag}
                      onChange={(e) => setStyleTag(e.target.value)}
                      className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1.5"
                    />
                  </div>
                </div>

                {/* Colors & Typography */}
                <div className="border-t border-slate-200 dark:border-zinc-800 pt-3 space-y-2">
                  <p className="font-semibold">Default Theme &amp; Typography</p>
                  <div className="grid grid-cols-5 gap-2">
                    {(
                      [
                        ['primaryColor', 'Primary'],
                        ['accentColor', 'Accent'],
                        ['backgroundColor', 'BG'],
                        ['surfaceColor', 'Surface'],
                        ['textColor', 'Text'],
                      ] as const
                    ).map(([field, lbl]) => (
                      <label key={field} className="block text-[11px]">
                        {lbl}
                        <input
                          type="color"
                          value={theme[field]}
                          onChange={(e) =>
                            setTheme((t) => ({ ...t, [field]: e.target.value }))
                          }
                          className="mt-1 block w-full h-7 rounded border border-slate-300 cursor-pointer"
                        />
                      </label>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <select
                      value={theme.mode}
                      onChange={(e) =>
                        setTheme((t) => ({
                          ...t,
                          mode: e.target.value as 'light' | 'dark',
                        }))
                      }
                      className="rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
                    >
                      <option value="light">Light Mode</option>
                      <option value="dark">Dark Mode</option>
                    </select>
                    <select
                      value={theme.headingFont}
                      onChange={(e) =>
                        setTheme((t) => ({
                          ...t,
                          headingFont: e.target.value as TemplateThemeConfig['headingFont'],
                        }))
                      }
                      className="rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
                    >
                      <option value="sans">Sans Heading</option>
                      <option value="serif">Serif Heading</option>
                      <option value="mono">Mono Heading</option>
                      <option value="display">Display Heading</option>
                    </select>
                    <select
                      value={theme.cardStyle}
                      onChange={(e) =>
                        setTheme((t) => ({
                          ...t,
                          cardStyle: e.target.value as TemplateThemeConfig['cardStyle'],
                        }))
                      }
                      className="rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
                    >
                      <option value="bordered">Bordered Cards</option>
                      <option value="elevated">Elevated Cards</option>
                      <option value="glass">Glass Cards</option>
                      <option value="flat">Flat Layout</option>
                    </select>
                  </div>
                </div>

                {/* Supported Sections */}
                <div className="border-t border-slate-200 dark:border-zinc-800 pt-3 space-y-2">
                  <p className="font-semibold">Supported Sections</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {sections.map((sec, idx) => (
                      <label
                        key={sec.type}
                        className="flex items-center gap-2 rounded border border-slate-200 dark:border-zinc-800 px-2 py-1"
                      >
                        <input
                          type="checkbox"
                          checked={sec.enabledByDefault}
                          onChange={(e) => {
                            const next = [...sections];
                            next[idx] = {
                              ...sec,
                              enabledByDefault: e.target.checked,
                            };
                            setSections(next);
                          }}
                        />
                        <span>{sec.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* R2 Preview Uploads */}
                <div className="border-t border-slate-200 dark:border-zinc-800 pt-3 space-y-2">
                  <p className="font-semibold">Preview Images (Cloudflare R2)</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['cover', 'Card Cover', previewImageUrl],
                        ['desktop', 'Desktop Shot', desktopPreviewUrl],
                        ['mobile', 'Mobile Shot', mobilePreviewUrl],
                      ] as const
                    ).map(([slot, lbl, val]) => (
                      <label
                        key={slot}
                        className="cursor-pointer rounded border border-dashed border-slate-300 dark:border-zinc-700 p-2 text-center hover:bg-slate-50 dark:hover:bg-zinc-800"
                      >
                        <div className="font-medium">{lbl}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {uploadingSlot === slot
                            ? 'Uploading...'
                            : val
                              ? 'Uploaded ✓'
                              : 'Upload image'}
                        </div>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="hidden"
                          onChange={(e) =>
                            handlePreviewUpload(slot, e.target.files?.[0])
                          }
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {editingId ? (
                  <label className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      checked={createNewVersion}
                      onChange={(e) => setCreateNewVersion(e.target.checked)}
                    />
                    <span>
                      Publish as new version (keeps existing user portfolios safe)
                    </span>
                  </label>
                ) : null}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {saving ? 'Saving template...' : 'Save Template'}
                  </button>
                </div>
              </div>

              {/* Right Live Preview Pane */}
              <div className="lg:col-span-7 overflow-y-auto bg-slate-100 dark:bg-zinc-950 p-4">
                <div className="rounded-lg overflow-hidden shadow-lg border border-slate-200 dark:border-zinc-800">
                  <PortfolioRenderer
                    model={buildSampleRenderModel(
                      draftPreviewVersion,
                      name || 'Template Preview',
                    )}
                  />
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function AdminPortfolioTemplatesPage() {
  return (
    <AdminAuthGuard
      requiredPermission={AdminPermission.PORTFOLIO_TEMPLATES_READ}
      requiredModule={PermissionModule.PORTFOLIO_TEMPLATES}
      requiredAction={PermissionAction.READ}
    >
      {(admin) => (
        <AdminShell admin={admin}>
          <AdminTemplatesWorkspace />
        </AdminShell>
      )}
    </AdminAuthGuard>
  );
}
