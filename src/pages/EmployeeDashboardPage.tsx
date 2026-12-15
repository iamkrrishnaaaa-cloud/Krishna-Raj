import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  BadgeCheck,
  Building2,
  Copy,
  Edit3,
  Eye,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type {
  Property,
  PropertyCategory,
  PropertyListingStatus,
  PropertySegment,
} from '../types';

const EMPTY_PROPERTY_DRAFT = {
  id: '',
  name: '',
  developerName: '',
  city: 'Noida' as Property['city'],
  location: '',
  category: 'featured' as PropertyCategory,
  segment: 'Residential' as PropertySegment,
  sizeLabel: '2,450 – 3,600 sq.ft.',
  listingStatus: 'Available' as PropertyListingStatus,
  isFeatured: false,
  isPublished: true,
  googleMapsUrl: '',
  propertyType: '3 & 4 BHK Residences',
  configurationsText: '3 BHK, 4 BHK',
  startingPriceCr: '2.50',
  startingPriceLabel: '₹2.50 Cr*',
  developerListPriceLabel: '₹2.80 Cr',
  availableInventory: '5–8 Units Available',
  groupSizeMin: '3',
  groupSizeMax: '7',
  currentInterestedBuyers: '2',
  groupBenefitSummary:
    'Target 5–10% Collective Discount + 3–5% Cashback* (Subject to Developer Confirmation)',
  cashbackBenefit: 'Up to 3–5% Cashback* via Brokerage Pass-Back',
  possessionStatus: 'Under Construction',
  reraNote: 'Official RERA filing verified at developer onboarding.',
  overview: '',
  amenitiesText: 'Clubhouse, Swimming Pool, Landscaped Podium, 24x7 Security',
  masterPlanNotesText: 'Sanctioned tower spacing & corridor access verified.',
  images: [] as string[],
  videos: [] as string[],
};

export function EmployeeDashboardPage() {
  useDocumentTitle(
    'Employee Dashboard – Property Group Buying',
    'Authorized property operations portal for Property Group Buying staff.'
  );

  const {
    employeeToken,
    employeeUser,
    employeeLogout,
    refreshEmployeeProfile,
    refreshProperties,
  } = useAppContext();

  const [empProperties, setEmpProperties] = useState<Property[]>([]);
  const [propDraft, setPropDraft] = useState(EMPTY_PROPERTY_DRAFT);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [savingProp, setSavingProp] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadEmployeeData = useCallback(async () => {
    if (!employeeToken) return;
    try {
      await refreshEmployeeProfile();
      const res = await fetch('/api/employee/properties', {
        headers: { Authorization: `Bearer ${employeeToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { properties?: Property[] };
        setEmpProperties(data.properties || []);
      }
    } catch {
      setBannerMsg({ type: 'err', text: 'Unable to sync employee dashboard data.' });
    }
  }, [employeeToken, refreshEmployeeProfile]);

  useEffect(() => {
    void loadEmployeeData();
  }, [loadEmployeeData]);

  if (!employeeToken || !employeeUser) {
    return <Navigate to="/employee/login" replace />;
  }

  const perms = employeeUser.permissions;
  const canOpenForm =
    (editingPropertyId && perms.canEditProperties) || (!editingPropertyId && perms.canAddProperties);

  const notify = (type: 'ok' | 'err', text: string) => {
    setBannerMsg({ type, text });
    window.setTimeout(() => setBannerMsg(null), 5000);
  };

  const handleUploadPropertyMedia = async (files: FileList | null) => {
    if (!files || files.length === 0 || !perms.canUploadMedia) return;
    setUploadingMedia(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));
      const res = await fetch('/api/employee/upload/media', {
        method: 'POST',
        headers: { Authorization: `Bearer ${employeeToken}` },
        body: formData,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        files?: Array<{ url: string; kind: 'image' | 'video' }>;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.files) {
        notify('err', data.error || 'Media upload failed.');
        await refreshEmployeeProfile();
        return;
      }
      const newImages = data.files.filter((f) => f.kind === 'image').map((f) => f.url);
      const newVideos = data.files.filter((f) => f.kind === 'video').map((f) => f.url);
      setPropDraft((prev) => ({
        ...prev,
        images: [...prev.images, ...newImages],
        videos: [...prev.videos, ...newVideos],
      }));
      notify('ok', `Uploaded ${data.files.length} file(s). Save the property listing to publish.`);
    } catch {
      notify('err', 'Error uploading media files.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canOpenForm) return;
    setSavingProp(true);
    try {
      const payload = {
        name: propDraft.name.trim(),
        developerName: propDraft.developerName.trim(),
        city: propDraft.city,
        location: propDraft.location.trim(),
        category: propDraft.category,
        segment: propDraft.segment,
        sizeLabel: propDraft.sizeLabel.trim(),
        listingStatus: propDraft.listingStatus,
        isFeatured: propDraft.isFeatured,
        isPublished: propDraft.isPublished,
        googleMapsUrl: propDraft.googleMapsUrl.trim(),
        propertyType: propDraft.propertyType.trim(),
        configurations: propDraft.configurationsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        startingPriceCr: Number(propDraft.startingPriceCr) || 2.5,
        startingPriceLabel: propDraft.startingPriceLabel.trim(),
        developerListPriceLabel: propDraft.developerListPriceLabel.trim(),
        availableInventory: propDraft.availableInventory.trim(),
        groupSizeMin: Number(propDraft.groupSizeMin) || 3,
        groupSizeMax: Number(propDraft.groupSizeMax) || 7,
        currentInterestedBuyers: Number(propDraft.currentInterestedBuyers) || 1,
        groupBenefitSummary: propDraft.groupBenefitSummary.trim(),
        cashbackBenefit: propDraft.cashbackBenefit.trim(),
        possessionStatus: propDraft.possessionStatus.trim(),
        reraNote: propDraft.reraNote.trim(),
        overview: propDraft.overview.trim(),
        amenities: propDraft.amenitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        masterPlanNotes: propDraft.masterPlanNotesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        images: propDraft.images,
        videos: propDraft.videos,
      };

      const url = editingPropertyId
        ? `/api/employee/properties/${encodeURIComponent(editingPropertyId)}`
        : '/api/employee/properties';
      const method = editingPropertyId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${employeeToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Could not save property.');
        await refreshEmployeeProfile();
        return;
      }
      setPropDraft(EMPTY_PROPERTY_DRAFT);
      setEditingPropertyId(null);
      await Promise.all([loadEmployeeData(), refreshProperties()]);
      notify('ok', editingPropertyId ? 'Property updated live.' : 'New property added live.');
    } catch {
      notify('err', 'Network error saving property.');
    } finally {
      setSavingProp(false);
    }
  };

  const handleEditProperty = (prop: Property) => {
    if (!perms.canEditProperties) return;
    setEditingPropertyId(prop.id);
    setPropDraft({
      id: prop.id,
      name: prop.name,
      developerName: prop.developerName,
      city: prop.city,
      location: prop.location,
      category: prop.category,
      segment: prop.segment || 'Residential',
      sizeLabel: prop.sizeLabel || '',
      listingStatus: prop.listingStatus || (prop.isFeatured ? 'Featured' : 'Available'),
      isFeatured: Boolean(prop.isFeatured),
      isPublished: prop.isPublished !== false,
      googleMapsUrl: prop.googleMapsUrl || '',
      propertyType: prop.propertyType,
      configurationsText: prop.configurations.join(', '),
      startingPriceCr: String(prop.startingPriceCr),
      startingPriceLabel: prop.startingPriceLabel,
      developerListPriceLabel: prop.developerListPriceLabel,
      availableInventory: prop.availableInventory,
      groupSizeMin: String(prop.groupSizeMin),
      groupSizeMax: String(prop.groupSizeMax),
      currentInterestedBuyers: String(prop.currentInterestedBuyers),
      groupBenefitSummary: prop.groupBenefitSummary || '',
      cashbackBenefit: prop.cashbackBenefit || '',
      possessionStatus: prop.possessionStatus,
      reraNote: prop.reraNote,
      overview: prop.overview,
      amenitiesText: prop.amenities.join(', '),
      masterPlanNotesText: prop.masterPlanNotes.join('\n'),
      images: prop.images || [],
      videos: prop.videos || [],
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateProperty = async (prop: Property) => {
    if (!perms.canAddProperties) return;
    try {
      const res = await fetch(`/api/employee/properties/${encodeURIComponent(prop.id)}/duplicate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${employeeToken}` },
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Unable to duplicate property.');
        await refreshEmployeeProfile();
        return;
      }
      await Promise.all([loadEmployeeData(), refreshProperties()]);
      notify('ok', `Duplicated "${prop.name}" as a draft copy.`);
    } catch {
      notify('err', 'Network error duplicating property.');
    }
  };

  const handleDeleteProperty = async (id: string, name: string) => {
    if (!perms.canDeleteProperties) return;
    try {
      const res = await fetch(`/api/employee/properties/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${employeeToken}` },
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Unable to delete property.');
        await refreshEmployeeProfile();
        return;
      }
      await Promise.all([loadEmployeeData(), refreshProperties()]);
      notify('ok', `Deleted property "${name}".`);
    } catch {
      notify('err', 'Unable to delete property.');
    }
  };

  return (
    <main className="py-8 lg:py-12 bg-[#F8F7FF] min-h-[82vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Bar */}
        <div className="glass-card p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7048E8]">
              <BadgeCheck className="h-3.5 w-3.5" />
              <span>OTP-Verified Staff Portal</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C] mt-0.5">
              Employee Property Workspace
            </h1>
            <p className="text-xs text-[#666579] mt-1">
              Signed in as <strong className="text-[#17162B]">{employeeUser.fullName}</strong> ({employeeUser.email}) · {employeeUser.designation}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
              {[
                { key: 'Add Properties', allowed: perms.canAddProperties },
                { key: 'Edit Properties', allowed: perms.canEditProperties },
                { key: 'Delete Properties', allowed: perms.canDeleteProperties },
                { key: 'Upload Images & Videos', allowed: perms.canUploadMedia },
              ].map((item) => (
                <span
                  key={item.key}
                  className={`rounded-full px-2.5 py-0.5 ${
                    item.allowed
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-[#F0EDFF]/60 text-[#85839A] border border-[#EAE8F2]'
                  }`}
                >
                  {item.allowed ? `✓ ${item.key}` : `✕ ${item.key}`}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <Link
              to="/properties"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-purple-gradient px-4 py-2 text-xs font-semibold text-white hover:opacity-95 shadow-sm"
            >
              <Eye className="h-4 w-4" />
              <span>View Live Properties</span>
            </Link>
            <button
              type="button"
              onClick={() => void employeeLogout()}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {bannerMsg && (
          <div
            className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center justify-between ${
              bannerMsg.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            <span>{bannerMsg.text}</span>
            <button type="button" onClick={() => setBannerMsg(null)} className="cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Property Add / Edit Form (Only if employee has Add or Edit permission) */}
        {canOpenForm ? (
          <form onSubmit={handleSaveProperty} className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#21165C] flex items-center gap-2">
                {editingPropertyId ? (
                  <>
                    <Edit3 className="h-5 w-5 text-[#7048E8]" />
                    <span>Edit Property Listing</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-5 w-5 text-[#7048E8]" />
                    <span>Add New Property Listing</span>
                  </>
                )}
              </h2>
              {editingPropertyId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPropertyId(null);
                    setPropDraft(EMPTY_PROPERTY_DRAFT);
                  }}
                  className="text-xs font-semibold text-[#7048E8] hover:underline cursor-pointer"
                >
                  Cancel Editing
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={propDraft.name}
                  onChange={(e) => setPropDraft({ ...propDraft, name: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Developer Name *</label>
                <input
                  type="text"
                  required
                  value={propDraft.developerName}
                  onChange={(e) => setPropDraft({ ...propDraft, developerName: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">City *</label>
                <select
                  value={propDraft.city}
                  onChange={(e) => setPropDraft({ ...propDraft, city: e.target.value as Property['city'] })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                >
                  <option value="Noida">Noida</option>
                  <option value="Greater Noida">Greater Noida</option>
                  <option value="Yamuna Expressway">Yamuna Expressway</option>
                  <option value="Delhi">Delhi</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Location / Sector *</label>
                <input
                  type="text"
                  required
                  value={propDraft.location}
                  onChange={(e) => setPropDraft({ ...propDraft, location: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Category *</label>
                <select
                  value={propDraft.category}
                  onChange={(e) =>
                    setPropDraft({ ...propDraft, category: e.target.value as PropertyCategory })
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                >
                  <option value="ready-to-move">Ready to Move</option>
                  <option value="featured">Featured</option>
                  <option value="pre-launch">Pre Launch</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Property Type</label>
                <input
                  type="text"
                  value={propDraft.propertyType}
                  onChange={(e) => setPropDraft({ ...propDraft, propertyType: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Starting Price (Cr)</label>
                <input
                  type="number"
                  step="0.01"
                  value={propDraft.startingPriceCr}
                  onChange={(e) => setPropDraft({ ...propDraft, startingPriceCr: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Group Price Label</label>
                <input
                  type="text"
                  value={propDraft.startingPriceLabel}
                  onChange={(e) => setPropDraft({ ...propDraft, startingPriceLabel: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Developer List Price</label>
                <input
                  type="text"
                  value={propDraft.developerListPriceLabel}
                  onChange={(e) => setPropDraft({ ...propDraft, developerListPriceLabel: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Available Inventory</label>
                <input
                  type="text"
                  value={propDraft.availableInventory}
                  onChange={(e) => setPropDraft({ ...propDraft, availableInventory: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Interested Buyers</label>
                <input
                  type="number"
                  value={propDraft.currentInterestedBuyers}
                  onChange={(e) => setPropDraft({ ...propDraft, currentInterestedBuyers: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Possession Status</label>
                <input
                  type="text"
                  value={propDraft.possessionStatus}
                  onChange={(e) => setPropDraft({ ...propDraft, possessionStatus: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Asset Segment</label>
                <select
                  value={propDraft.segment}
                  onChange={(e) =>
                    setPropDraft({ ...propDraft, segment: e.target.value as PropertySegment })
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                >
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Industrial">Industrial</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Area / Size Range</label>
                <input
                  type="text"
                  value={propDraft.sizeLabel}
                  onChange={(e) => setPropDraft({ ...propDraft, sizeLabel: e.target.value })}
                  placeholder="e.g. 2,450 – 3,600 sq.ft."
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Listing Status</label>
                <select
                  value={propDraft.listingStatus}
                  onChange={(e) =>
                    setPropDraft({
                      ...propDraft,
                      listingStatus: e.target.value as PropertyListingStatus,
                      isFeatured: e.target.value === 'Featured' ? true : propDraft.isFeatured,
                    })
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                >
                  <option value="Available">Available</option>
                  <option value="Featured">Featured</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Google Maps Location URL (optional)
                </label>
                <input
                  type="url"
                  value={propDraft.googleMapsUrl}
                  onChange={(e) => setPropDraft({ ...propDraft, googleMapsUrl: e.target.value })}
                  placeholder="https://maps.google.com/?q=Sector+150+Noida"
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#17162B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={propDraft.isFeatured}
                    onChange={(e) => setPropDraft({ ...propDraft, isFeatured: e.target.checked })}
                    className="h-4 w-4 accent-[#35208F]"
                  />
                  <span>Featured Listing</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#17162B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={propDraft.isPublished}
                    onChange={(e) => setPropDraft({ ...propDraft, isPublished: e.target.checked })}
                    className="h-4 w-4 accent-[#35208F]"
                  />
                  <span>Published Live on Website</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Configurations (comma separated)
                </label>
                <input
                  type="text"
                  value={propDraft.configurationsText}
                  onChange={(e) => setPropDraft({ ...propDraft, configurationsText: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Amenities (comma separated)
                </label>
                <input
                  type="text"
                  value={propDraft.amenitiesText}
                  onChange={(e) => setPropDraft({ ...propDraft, amenitiesText: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Project Description / Overview
                </label>
                <textarea
                  rows={3}
                  value={propDraft.overview}
                  onChange={(e) => setPropDraft({ ...propDraft, overview: e.target.value })}
                  className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Master Plan &amp; Project Details (one per line)
                </label>
                <textarea
                  rows={3}
                  value={propDraft.masterPlanNotesText}
                  onChange={(e) => setPropDraft({ ...propDraft, masterPlanNotesText: e.target.value })}
                  className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                />
              </div>
            </div>

            {perms.canUploadMedia ? (
              <div className="rounded-xl border border-dashed border-[#7048E8]/40 bg-[#F8F7FF] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#21165C]">
                      Upload Property Images &amp; Videos
                    </div>
                    <p className="text-[11px] text-[#666579]">
                      Supports JPG, PNG, WEBP images (max 5MB) and MP4, WEBM, MOV videos (max 45MB).
                    </p>
                  </div>
                  <label className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-white border border-[#EAE8F2] px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer">
                    <Upload className="h-4 w-4 text-[#7048E8]" />
                    <span>{uploadingMedia ? 'Uploading...' : 'Select Files'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                      className="sr-only"
                      disabled={uploadingMedia}
                      onChange={(e) => void handleUploadPropertyMedia(e.target.files)}
                    />
                  </label>
                </div>

                {propDraft.images.length > 0 && (
                  <div className="flex flex-wrap gap-2.5">
                    {propDraft.images.map((imgUrl, idx) => (
                      <div key={imgUrl + idx} className="relative h-20 w-28 overflow-hidden rounded-lg border border-[#EAE8F2] bg-white">
                        <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setPropDraft((p) => ({
                              ...p,
                              images: p.images.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove image"
                          className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {propDraft.videos.length > 0 && (
                  <div className="flex flex-wrap gap-2.5">
                    {propDraft.videos.map((vidUrl, idx) => (
                      <div
                        key={vidUrl + idx}
                        className="flex items-center gap-2 rounded-lg border border-[#EAE8F2] bg-white px-3 py-1.5 text-xs"
                      >
                        <Video className="h-4 w-4 text-[#7048E8]" />
                        <span className="max-w-[160px] truncate">{vidUrl.split('/').pop()}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setPropDraft((p) => ({
                              ...p,
                              videos: p.videos.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-red-600 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-3 text-xs text-[#666579] flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#85839A]" />
                <span>Media upload permission is currently disabled for your account by Admin.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingProp}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-purple-gradient px-6 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{savingProp ? 'Saving...' : editingPropertyId ? 'Update Property' : 'Publish Property'}</span>
            </button>
          </form>
        ) : (
          <div className="glass-card p-5 text-xs text-[#666579] flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-[#7048E8] shrink-0" />
            <span>
              You currently have view-only access to property listings. Contact your Administrator to grant Add or Edit permissions.
            </span>
          </div>
        )}

        {/* Property Listings Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#21165C] flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#7048E8]" />
              <span>Property Listings ({empProperties.length})</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {empProperties.map((prop) => (
              <div key={prop.id} className="glass-card p-5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  {prop.images[0] && (
                    <img
                      src={prop.images[0]}
                      alt={prop.name}
                      className="h-16 w-20 rounded-xl object-cover shrink-0 border border-[#EAE8F2]"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="rounded-full bg-[#F0EDFF] px-2 py-0.5 text-[10px] font-semibold text-[#35208F]">
                        {prop.segment || 'Residential'}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          prop.listingStatus === 'Sold'
                            ? 'bg-red-50 text-red-700'
                            : prop.listingStatus === 'Featured' || prop.isFeatured
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {prop.listingStatus || (prop.isFeatured ? 'Featured' : 'Available')}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          prop.isPublished === false
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {prop.isPublished === false ? 'Hidden Draft' : 'Published'}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#21165C]">{prop.name}</h3>
                    <p className="text-xs text-[#666579]">
                      {prop.developerName} · {prop.location}, {prop.city}
                    </p>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#35208F]">
                      {prop.startingPriceLabel} · {prop.categoryLabel}
                      {prop.sizeLabel ? ` · ${prop.sizeLabel}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {perms.canAddProperties && (
                    <button
                      type="button"
                      onClick={() => void handleDuplicateProperty(prop)}
                      title={`Duplicate ${prop.name}`}
                      aria-label={`Duplicate ${prop.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  )}
                  {perms.canEditProperties && (
                    <button
                      type="button"
                      onClick={() => handleEditProperty(prop)}
                      aria-label={`Edit ${prop.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  )}
                  {perms.canDeleteProperties && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteProperty(prop.id, prop.name)}
                      aria-label={`Delete ${prop.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
