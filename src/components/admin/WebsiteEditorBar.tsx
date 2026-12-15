import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Edit3,
  Eye,
  LayoutDashboard,
  LogOut,
  Minimize2,
  Paintbrush,
  Plus,
  Save,
  Upload,
  X,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import type { SiteContent } from '../../types';

type EditorSectionKey =
  | 'hero'
  | 'stats'
  | 'sections'
  | 'about'
  | 'contact';

export function WebsiteEditorBar() {
  const {
    adminToken,
    adminUser,
    adminLogout,
    siteContent,
    refreshSiteContent,
    editorQuickEdit,
    setEditorQuickEdit,
    editorSectionDrawer,
    openEditorSectionDrawer,
    cmsPreviewMode,
    setCmsPreviewMode,
  } = useAppContext();

  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState<EditorSectionKey>('hero');
  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [saving, setSaving] = useState<'draft' | 'publish' | null>(null);
  const [uploadingField, setUploadingField] = useState<'heroImageUrl' | 'aboutImageUrl' | 'upiQrUrl' | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  useEffect(() => {
    if (
      editorSectionDrawer &&
      (['hero', 'stats', 'sections', 'about', 'contact'] as const).includes(
        editorSectionDrawer as EditorSectionKey
      )
    ) {
      setActiveSection(editorSectionDrawer as EditorSectionKey);
    }
  }, [editorSectionDrawer]);

  // Strictly hidden for all regular visitors & non-admin customers
  if (!adminToken) return null;

  const isOnAdminRoute = location.pathname.startsWith('/admin');

  const handleUploadImage = async (
    field: 'heroImageUrl' | 'aboutImageUrl' | 'upiQrUrl',
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setUploadingField(field);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append('files', files[0]);
      const res = await fetch('/api/admin/upload/media', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        files?: Array<{ url: string }>;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.files?.[0]) {
        setNotice({ type: 'err', text: data.error || 'Image upload failed.' });
        return;
      }
      setDraft((prev) => ({ ...prev, [field]: data.files![0].url }));
      setNotice({ type: 'ok', text: 'Image uploaded. Click Save Website Changes to publish.' });
    } catch {
      setNotice({ type: 'err', text: 'Network error uploading image.' });
    } finally {
      setUploadingField(null);
    }
  };

  const handleTogglePreview = async () => {
    const next = !cmsPreviewMode;
    setCmsPreviewMode(next);
    await refreshSiteContent(next);
    setNotice({
      type: 'ok',
      text: next ? 'Live Draft Preview enabled.' : 'Switched back to Published Live view.',
    });
  };

  const handleSaveDraft = async () => {
    setSaving('draft');
    setNotice(null);
    try {
      const res = await fetch('/api/admin/cms/draft', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(draft),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({ type: 'err', text: data.error || 'Unable to save draft.' });
        return;
      }
      setCmsPreviewMode(true);
      await refreshSiteContent(true);
      setNotice({ type: 'ok', text: 'Draft saved! Live Draft Preview is active for you.' });
    } catch {
      setNotice({ type: 'err', text: 'Network error saving CMS draft.' });
    } finally {
      setSaving(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving('publish');
    setNotice(null);
    try {
      const res = await fetch('/api/admin/cms/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ ...draft, note: 'Published via Quick Website Editor' }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setNotice({ type: 'err', text: data.error || 'Unable to publish changes.' });
        return;
      }
      setCmsPreviewMode(false);
      await refreshSiteContent(false);
      setNotice({ type: 'ok', text: 'Changes published live across your website!' });
    } catch {
      setNotice({ type: 'err', text: 'Network error publishing website content.' });
    } finally {
      setSaving(null);
    }
  };

  return (
    <>
      {/* Editor-only Floating Dock (never rendered for visitors) */}
      <div className="fixed bottom-4 left-4 z-40 max-w-[calc(100vw-2rem)]">
        {collapsed ? (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="inline-flex items-center gap-2 rounded-full bg-[#21165C] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_14px_34px_-10px_rgba(33,22,92,0.6)] border border-white/20 hover:bg-[#35208F] cursor-pointer"
          >
            <Paintbrush className="h-3.5 w-3.5 text-[#C4B5FD]" />
            <span>Website Editor</span>
          </button>
        ) : (
          <div className="rounded-2xl border border-[#7048E8]/35 bg-[#21165C]/95 p-2.5 text-white shadow-[0_20px_50px_-14px_rgba(33,22,92,0.65)] backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold text-[#E6DFFF]">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="hidden sm:inline">Editor:</span>
                <span className="max-w-[130px] truncate text-white">{adminUser?.email}</span>
              </div>

              {!isOnAdminRoute ? (
                <>
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#21165C] hover:bg-[#F0EDFF]"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-[#7048E8]" />
                    <span>Admin Dashboard</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => navigate('/admin?tab=properties&action=new')}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#7048E8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5E38D6] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Project</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditorSectionDrawer('hero')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit Full Website</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorQuickEdit(!editorQuickEdit)}
                    title="Show or hide quick Edit buttons on page sections and property cards"
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      editorQuickEdit
                        ? 'border-emerald-300 bg-emerald-500/20 text-emerald-100'
                        : 'border-white/20 bg-white/5 text-[#E6DFFF] hover:bg-white/15'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{editorQuickEdit ? 'Quick Badges: ON' : 'Quick Badges'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleTogglePreview()}
                    title="Preview saved CMS draft changes before publishing live"
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      cmsPreviewMode
                        ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                        : 'border-white/20 bg-white/5 text-[#E6DFFF] hover:bg-white/15'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{cmsPreviewMode ? 'Previewing Draft' : 'Preview Draft'}</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#21165C] hover:bg-[#F0EDFF]"
                >
                  <Eye className="h-3.5 w-3.5 text-[#7048E8]" />
                  <span>View Live Website</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => void adminLogout()}
                title="Sign out Website Editor mode"
                className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-2.5 py-1.5 text-xs text-[#E6DFFF] hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Exit</span>
              </button>

              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Minimize Website Editor Bar"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#E6DFFF] hover:bg-white/15 cursor-pointer"
              >
                <Minimize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Editor-Only Visual Full-Website No-Code Slide-Over Drawer */}
      {editorSectionDrawer && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#21165C]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="No-Code Full Website Editor"
        >
          <div className="flex h-full w-full max-w-2xl flex-col bg-[#F8F7FF] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EAE8F2] bg-white px-5 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7048E8]">
                  Website Editor Only · No Code Required
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#21165C]">
                  Edit Full Website Content Live
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    openEditorSectionDrawer(null);
                    navigate('/admin?tab=properties');
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Edit / Add Projects</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEditorSectionDrawer(null)}
                  aria-label="Close editor drawer"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#21165C] hover:bg-[#F0EDFF] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Section Selector Tabs */}
            <div className="flex flex-wrap gap-1.5 border-b border-[#EAE8F2] bg-white px-5 py-3">
              {(
                [
                  ['hero', 'Hero & Banner'],
                  ['stats', 'Group Cards & Stats'],
                  ['sections', 'Property Headings'],
                  ['about', 'Membership & About'],
                  ['contact', 'Contact, Footer & UPI'],
                ] as Array<[EditorSectionKey, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveSection(key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    activeSection === key
                      ? 'bg-purple-gradient text-white shadow-xs'
                      : 'border border-[#EAE8F2] bg-[#F8F7FF] text-[#35208F] hover:bg-[#F0EDFF]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {notice && (
                  <div
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                      notice.type === 'ok'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-red-200 bg-red-50 text-red-800'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{notice.text}</span>
                  </div>
                )}

                {activeSection === 'hero' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">
                        Top Announcement Banner (leave empty to hide)
                      </label>
                      <input
                        type="text"
                        value={draft.announcementText || ''}
                        onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })}
                        placeholder="e.g. New Noida Sector 150 Group Cohort Open Now!"
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Website Brand Name</label>
                        <input
                          type="text"
                          value={draft.brandName || ''}
                          onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Hero Top Badge</label>
                        <input
                          type="text"
                          value={draft.heroBadge}
                          onChange={(e) => setDraft({ ...draft, heroBadge: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Hero Main Headline</label>
                      <input
                        type="text"
                        value={draft.heroHeadline}
                        onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })}
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Hero Subtitle</label>
                      <textarea
                        rows={2}
                        value={draft.heroSubtitle}
                        onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
                        className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Primary Button Text</label>
                        <input
                          type="text"
                          value={draft.heroPrimaryCta || ''}
                          onChange={(e) => setDraft({ ...draft, heroPrimaryCta: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Secondary Button Text</label>
                        <input
                          type="text"
                          value={draft.heroSecondaryCta || ''}
                          onChange={(e) => setDraft({ ...draft, heroSecondaryCta: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#EAE8F2] bg-white p-3.5 space-y-2.5">
                      <div className="text-xs font-semibold text-[#21165C]">
                        Header Navigation &amp; Auth Labels
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        <input
                          type="text"
                          value={draft.navHomeLabel || ''}
                          onChange={(e) => setDraft({ ...draft, navHomeLabel: e.target.value })}
                          placeholder="Home"
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.navProjectsLabel || ''}
                          onChange={(e) => setDraft({ ...draft, navProjectsLabel: e.target.value })}
                          placeholder="Projects"
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.navInsightsLabel || ''}
                          onChange={(e) => setDraft({ ...draft, navInsightsLabel: e.target.value })}
                          placeholder="Market Insights"
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.navMembershipLabel || ''}
                          onChange={(e) => setDraft({ ...draft, navMembershipLabel: e.target.value })}
                          placeholder="Membership"
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.navResourcesLabel || ''}
                          onChange={(e) => setDraft({ ...draft, navResourcesLabel: e.target.value })}
                          placeholder="Resources"
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.navCorporateLabel || ''}
                          onChange={(e) => setDraft({ ...draft, navCorporateLabel: e.target.value })}
                          placeholder="Corporate"
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.headerSignInLabel || ''}
                          onChange={(e) => setDraft({ ...draft, headerSignInLabel: e.target.value })}
                          placeholder="Login"
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.headerSignUpLabel || ''}
                          onChange={(e) => setDraft({ ...draft, headerSignUpLabel: e.target.value })}
                          placeholder="Sign Up"
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#EAE8F2] bg-white p-3.5 space-y-2">
                      <label className="block text-xs font-semibold text-[#17162B]">
                        Custom Hero Background Image (optional)
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3.5 py-1.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer">
                          <Upload className="h-3.5 w-3.5 text-[#7048E8]" />
                          <span>{uploadingField === 'heroImageUrl' ? 'Uploading...' : 'Upload Hero Photo'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => void handleUploadImage('heroImageUrl', e.target.files)}
                          />
                        </label>
                        {draft.heroImageUrl && (
                          <button
                            type="button"
                            onClick={() => setDraft({ ...draft, heroImageUrl: '' })}
                            className="text-xs text-red-600 hover:underline cursor-pointer"
                          >
                            Reset Default Image
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeSection === 'stats' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Group Card Title</label>
                        <input
                          type="text"
                          value={draft.groupCardTitle || ''}
                          onChange={(e) => setDraft({ ...draft, groupCardTitle: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Group Card Badge</label>
                        <input
                          type="text"
                          value={draft.groupCardBadge || ''}
                          onChange={(e) => setDraft({ ...draft, groupCardBadge: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Group Card Description</label>
                      <textarea
                        rows={2}
                        value={draft.groupCardDesc || ''}
                        onChange={(e) => setDraft({ ...draft, groupCardDesc: e.target.value })}
                        className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Cashback Card Title</label>
                        <input
                          type="text"
                          value={draft.cashbackCardTitle || ''}
                          onChange={(e) => setDraft({ ...draft, cashbackCardTitle: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Cashback Badge</label>
                        <input
                          type="text"
                          value={draft.cashbackCardBadge || ''}
                          onChange={(e) => setDraft({ ...draft, cashbackCardBadge: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Cashback Card Description</label>
                      <textarea
                        rows={2}
                        value={draft.cashbackCardDesc || ''}
                        onChange={(e) => setDraft({ ...draft, cashbackCardDesc: e.target.value })}
                        className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Savings Highlight Strip</label>
                      <input
                        type="text"
                        value={draft.savingsBannerText || ''}
                        onChange={(e) => setDraft({ ...draft, savingsBannerText: e.target.value })}
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-xl border border-[#EAE8F2] bg-white p-3.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#17162B] mb-1">Stat 1 Number</label>
                        <input
                          type="text"
                          value={draft.stat1Value || ''}
                          onChange={(e) => setDraft({ ...draft, stat1Value: e.target.value })}
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.stat1Label || ''}
                          onChange={(e) => setDraft({ ...draft, stat1Label: e.target.value })}
                          placeholder="Label"
                          className="mt-1.5 w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#17162B] mb-1">Stat 2 Number</label>
                        <input
                          type="text"
                          value={draft.stat2Value || ''}
                          onChange={(e) => setDraft({ ...draft, stat2Value: e.target.value })}
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.stat2Label || ''}
                          onChange={(e) => setDraft({ ...draft, stat2Label: e.target.value })}
                          placeholder="Label"
                          className="mt-1.5 w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#17162B] mb-1">Stat 3 Number</label>
                        <input
                          type="text"
                          value={draft.stat3Value || ''}
                          onChange={(e) => setDraft({ ...draft, stat3Value: e.target.value })}
                          className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={draft.stat3Label || ''}
                          onChange={(e) => setDraft({ ...draft, stat3Label: e.target.value })}
                          placeholder="Label"
                          className="mt-1.5 w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeSection === 'sections' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Ready-to-Move Section Title</label>
                      <input
                        type="text"
                        value={draft.readySectionTitle || ''}
                        onChange={(e) => setDraft({ ...draft, readySectionTitle: e.target.value })}
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={draft.readySectionSubtitle || ''}
                        onChange={(e) => setDraft({ ...draft, readySectionSubtitle: e.target.value })}
                        placeholder="Subtitle"
                        className="mt-1.5 w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Featured Properties Title</label>
                      <input
                        type="text"
                        value={draft.featuredSectionTitle || ''}
                        onChange={(e) => setDraft({ ...draft, featuredSectionTitle: e.target.value })}
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={draft.featuredSectionSubtitle || ''}
                        onChange={(e) => setDraft({ ...draft, featuredSectionSubtitle: e.target.value })}
                        placeholder="Subtitle"
                        className="mt-1.5 w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Pre-Launch Properties Title</label>
                      <input
                        type="text"
                        value={draft.preLaunchSectionTitle || ''}
                        onChange={(e) => setDraft({ ...draft, preLaunchSectionTitle: e.target.value })}
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={draft.preLaunchSectionSubtitle || ''}
                        onChange={(e) => setDraft({ ...draft, preLaunchSectionSubtitle: e.target.value })}
                        placeholder="Subtitle"
                        className="mt-1.5 w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                      />
                    </div>
                  </div>
                )}

                {activeSection === 'about' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Zero Risk Banner Title</label>
                      <input
                        type="text"
                        value={draft.zeroRiskTitle || ''}
                        onChange={(e) => setDraft({ ...draft, zeroRiskTitle: e.target.value })}
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">
                        Zero Risk Bullet Points (one per line)
                      </label>
                      <textarea
                        rows={4}
                        value={draft.zeroRiskBulletsText || ''}
                        onChange={(e) => setDraft({ ...draft, zeroRiskBulletsText: e.target.value })}
                        className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Membership Page Headline</label>
                      <input
                        type="text"
                        value={draft.membershipHeadline || ''}
                        onChange={(e) => setDraft({ ...draft, membershipHeadline: e.target.value })}
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">About Section Heading</label>
                      <input
                        type="text"
                        value={draft.aboutSectionHeading || ''}
                        onChange={(e) => setDraft({ ...draft, aboutSectionHeading: e.target.value })}
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">About Summary Paragraph</label>
                      <textarea
                        rows={4}
                        value={draft.aboutSummary}
                        onChange={(e) => setDraft({ ...draft, aboutSummary: e.target.value })}
                        className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                      />
                    </div>
                    <div className="rounded-xl border border-[#EAE8F2] bg-white p-3.5 space-y-2">
                      <label className="block text-xs font-semibold text-[#17162B]">
                        Custom About Section Image (optional)
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3.5 py-1.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer">
                          <Upload className="h-3.5 w-3.5 text-[#7048E8]" />
                          <span>{uploadingField === 'aboutImageUrl' ? 'Uploading...' : 'Upload About Photo'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => void handleUploadImage('aboutImageUrl', e.target.files)}
                          />
                        </label>
                        {draft.aboutImageUrl && (
                          <button
                            type="button"
                            onClick={() => setDraft({ ...draft, aboutImageUrl: '' })}
                            className="text-xs text-red-600 hover:underline cursor-pointer"
                          >
                            Reset Default Image
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeSection === 'contact' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Office Email</label>
                        <input
                          type="email"
                          value={draft.officeEmail}
                          onChange={(e) => setDraft({ ...draft, officeEmail: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Office Phone</label>
                        <input
                          type="text"
                          value={draft.officePhone}
                          onChange={(e) => setDraft({ ...draft, officePhone: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">WhatsApp Number</label>
                        <input
                          type="text"
                          value={draft.whatsappNumber}
                          onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                          placeholder="9198XXXXXXXX"
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Brand Tagline</label>
                        <input
                          type="text"
                          value={draft.brandTagline || ''}
                          onChange={(e) => setDraft({ ...draft, brandTagline: e.target.value })}
                          className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Office Address</label>
                      <input
                        type="text"
                        value={draft.officeAddress}
                        onChange={(e) => setDraft({ ...draft, officeAddress: e.target.value })}
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Footer About Text</label>
                      <textarea
                        rows={2}
                        value={draft.footerDescription || ''}
                        onChange={(e) => setDraft({ ...draft, footerDescription: e.target.value })}
                        className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17162B] mb-1">Footer Copyright Text</label>
                      <input
                        type="text"
                        value={draft.footerCopyrightText || ''}
                        onChange={(e) => setDraft({ ...draft, footerCopyrightText: e.target.value })}
                        className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border border-[#EAE8F2] bg-white p-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">UPI ID</label>
                        <input
                          type="text"
                          value={draft.upiId}
                          onChange={(e) => setDraft({ ...draft, upiId: e.target.value })}
                          className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#17162B] mb-1">Payee Name</label>
                        <input
                          type="text"
                          value={draft.upiName}
                          onChange={(e) => setDraft({ ...draft, upiName: e.target.value })}
                          className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] px-3 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE8F2] bg-white px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => void handleTogglePreview()}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    cmsPreviewMode
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-[#EAE8F2] bg-[#F8F7FF] text-[#35208F]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{cmsPreviewMode ? 'Preview: Draft' : 'Preview Draft'}</span>
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSaveDraft()}
                    disabled={saving !== null}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#7048E8]/35 bg-[#F8F7FF] px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{saving === 'draft' ? 'Saving Draft...' : 'Save Draft'}</span>
                  </button>
                  <button
                    type="submit"
                    disabled={saving !== null}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-purple-gradient px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-95 cursor-pointer disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    <span>{saving === 'publish' ? 'Publishing...' : 'Publish Live'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
