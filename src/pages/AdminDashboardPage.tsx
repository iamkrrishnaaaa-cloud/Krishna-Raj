import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import {
  Award,
  Building2,
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  FileText,
  Globe,
  History,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  UserCheck,
  Video,
  X,
  XCircle,
  Edit3,
} from 'lucide-react';
import { DeveloperLogo } from '../components/common/DeveloperLogo';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type {
  AdminLeadRecord,
  AuthUser,
  CmsVersionSnapshot,
  Developer,
  EmployeeAccount,
  EmployeePermissions,
  FAQItem,
  FunnelSummaryMetrics,
  LeadFollowUpStage,
  MembershipPaymentOrder,
  MembershipPlan,
  Property,
  PropertyCategory,
  PropertyListingStatus,
  PropertySegment,
  SiteContent,
  TestimonialItem,
} from '../types';

type AdminTab =
  | 'overview'
  | 'properties'
  | 'developers'
  | 'reviews-faqs'
  | 'employees'
  | 'payments'
  | 'plans'
  | 'enquiries'
  | 'users'
  | 'content';

interface AdminMetrics {
  totalProperties: number;
  publishedProperties?: number;
  totalUsers: number;
  totalLeads: number;
  highIntentLeads: number;
  totalMemberships: number;
  pendingMemberships: number;
  approvedMemberships: number;
  recentSecurityEventsCount: number;
  funnel?: FunnelSummaryMetrics;
}

function AuthenticatedScreenshotPreview({
  filename,
  token,
}: {
  filename: string;
  token: string;
}) {
  const [blobUrl, setBlobUrl] = useState<string>('');
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl = '';
    fetch(`/api/admin/screenshots/${encodeURIComponent(filename)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.blob();
      })
      .then((blob) => {
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setBlobUrl(createdUrl);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [filename, token]);

  if (error) {
    return <p className="text-xs text-red-600">Unable to load screenshot.</p>;
  }
  if (!blobUrl) {
    return <p className="text-xs text-[#666579]">Loading screenshot...</p>;
  }
  return (
    <img
      src={blobUrl}
      alt="Customer UPI payment screenshot"
      className="max-h-[70vh] w-full rounded-xl object-contain border border-[#EAE8F2] bg-[#F8F7FF]"
    />
  );
}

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

export function AdminDashboardPage() {
  useDocumentTitle(
    'Admin Dashboard – Property Group Buying',
    'Private platform management dashboard.'
  );

  const {
    adminToken,
    adminUser,
    adminLogout,
    developers,
    testimonials,
    faqs,
    refreshProperties,
    refreshDevelopers,
    refreshTestimonials,
    refreshFaqs,
    refreshSiteContent,
    refreshMembershipPlans,
    openEditorSectionDrawer,
    cmsPreviewMode,
    setCmsPreviewMode,
  } = useAppContext();

  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as AdminTab) || 'overview';
  const validTabs: AdminTab[] = [
    'overview',
    'properties',
    'developers',
    'reviews-faqs',
    'employees',
    'payments',
    'plans',
    'enquiries',
    'users',
    'content',
  ];
  const [tab, setTab] = useState<AdminTab>(validTabs.includes(initialTab) ? initialTab : 'overview');
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [adminProperties, setAdminProperties] = useState<Property[]>([]);
  const [employees, setEmployees] = useState<EmployeeAccount[]>([]);
  const [orders, setOrders] = useState<MembershipPaymentOrder[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [leads, setLeads] = useState<AdminLeadRecord[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [cmsDraft, setCmsDraft] = useState<SiteContent | null>(null);
  const [cmsVersions, setCmsVersions] = useState<CmsVersionSnapshot[]>([]);
  const [cmsVersionNote, setCmsVersionNote] = useState('');
  const [cmsActionBusy, setCmsActionBusy] = useState<'draft' | 'publish' | 'restore' | null>(null);

  const [leadDealMap, setLeadDealMap] = useState<Record<string, string>>({});
  const [leadNotesMap, setLeadNotesMap] = useState<Record<string, string>>({});

  const [devDraft, setDevDraft] = useState({
    id: '',
    name: '',
    shortCode: '',
    headquarters: 'Noida',
    focusAreasText: 'Noida, Greater Noida',
    verifiedProjectCountNote: 'Verified active group buying developer partner',
    description: '',
    websiteUrl: '',
    logoUrl: '',
  });
  const [savingDev, setSavingDev] = useState(false);

  const [testimonialDraft, setTestimonialDraft] = useState({
    customerName: '',
    projectName: '',
    city: 'Noida',
    rating: '5',
    reviewText: '',
  });
  const [faqDraft, setFaqDraft] = useState<{
    id: string;
    category: FAQItem['category'];
    question: string;
    answer: string;
  }>({
    id: '',
    category: 'About Property Group Buying',
    question: '',
    answer: '',
  });

  const [empDraft, setEmpDraft] = useState({
    fullName: '',
    email: '',
    designation: 'Property Listing Specialist',
    password: '',
    isActive: true,
    canAddProperties: true,
    canEditProperties: true,
    canDeleteProperties: false,
    canUploadMedia: true,
  });
  const [creatingEmployee, setCreatingEmployee] = useState(false);
  const [empPasswordResetMap, setEmpPasswordResetMap] = useState<Record<string, string>>({});

  const [propDraft, setPropDraft] = useState(EMPTY_PROPERTY_DRAFT);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [savingProp, setSavingProp] = useState(false);

  const [planDraft, setPlanDraft] = useState({
    id: '',
    name: '',
    priceInr: '1100',
    durationLabel: 'One-Time Payment',
    badge: '',
    description: '',
    featuresText: '',
    isActive: true,
  });

  const [previewScreenshot, setPreviewScreenshot] = useState<string | null>(null);
  const [adminNoteMap, setAdminNoteMap] = useState<Record<string, string>>({});
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadAllAdminData = useCallback(async () => {
    if (!adminToken) return;
    const headers = { Authorization: `Bearer ${adminToken}` };
    try {
      const [ovRes, prRes, empRes, memRes, plRes, ldRes, usRes, cmsRes] = await Promise.all([
        fetch('/api/admin/overview', { headers }),
        fetch('/api/admin/properties', { headers }),
        fetch('/api/admin/employees', { headers }),
        fetch('/api/admin/memberships', { headers }),
        fetch('/api/admin/membership-plans', { headers }),
        fetch('/api/admin/leads', { headers }),
        fetch('/api/admin/users', { headers }),
        fetch('/api/admin/cms', { headers }),
      ]);

      if (ovRes.ok) setMetrics((await ovRes.json()) as AdminMetrics);
      if (prRes.ok) {
        const d = (await prRes.json()) as { properties?: Property[] };
        setAdminProperties(d.properties || []);
      }
      if (empRes.ok) {
        const d = (await empRes.json()) as { employees?: EmployeeAccount[] };
        setEmployees(d.employees || []);
      }
      if (memRes.ok) {
        const d = (await memRes.json()) as { orders?: MembershipPaymentOrder[] };
        setOrders(d.orders || []);
      }
      if (plRes.ok) {
        const d = (await plRes.json()) as { plans?: MembershipPlan[] };
        setPlans(d.plans || []);
      }
      if (ldRes.ok) {
        const d = (await ldRes.json()) as { leads?: AdminLeadRecord[] };
        setLeads(d.leads || []);
      }
      if (usRes.ok) {
        const d = (await usRes.json()) as { users?: AuthUser[] };
        setUsers(d.users || []);
      }
      if (cmsRes.ok) {
        const d = (await cmsRes.json()) as {
          draft?: SiteContent;
          published?: SiteContent;
          versions?: CmsVersionSnapshot[];
        };
        if (d.draft || d.published) setCmsDraft(d.draft || d.published || null);
        if (Array.isArray(d.versions)) setCmsVersions(d.versions);
      }
    } catch {
      setBannerMsg({ type: 'err', text: 'Failed to load some admin data.' });
    }
  }, [adminToken]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  // Sync URL query params (?tab=properties&edit=id or ?action=new)
  useEffect(() => {
    const qTab = searchParams.get('tab') as AdminTab | null;
    if (qTab && validTabs.includes(qTab)) {
      setTab(qTab);
    }
    const editId = searchParams.get('edit');
    if (editId && adminProperties.length > 0) {
      const target = adminProperties.find((p) => p.id === editId);
      if (target) {
        setTab('properties');
        setEditingPropertyId(target.id);
        setPropDraft({
          id: target.id,
          name: target.name,
          developerName: target.developerName,
          city: target.city,
          location: target.location,
          category: target.category,
          segment: target.segment || 'Residential',
          sizeLabel: target.sizeLabel || '',
          listingStatus: target.listingStatus || (target.isFeatured ? 'Featured' : 'Available'),
          isFeatured: Boolean(target.isFeatured),
          isPublished: target.isPublished !== false,
          googleMapsUrl: target.googleMapsUrl || '',
          propertyType: target.propertyType,
          configurationsText: target.configurations.join(', '),
          startingPriceCr: String(target.startingPriceCr),
          startingPriceLabel: target.startingPriceLabel,
          developerListPriceLabel: target.developerListPriceLabel,
          availableInventory: target.availableInventory,
          groupSizeMin: String(target.groupSizeMin),
          groupSizeMax: String(target.groupSizeMax),
          currentInterestedBuyers: String(target.currentInterestedBuyers),
          groupBenefitSummary: target.groupBenefitSummary || '',
          cashbackBenefit: target.cashbackBenefit || '',
          possessionStatus: target.possessionStatus,
          reraNote: target.reraNote,
          overview: target.overview,
          amenitiesText: target.amenities.join(', '),
          masterPlanNotesText: target.masterPlanNotes.join('\n'),
          images: target.images || [],
          videos: target.videos || [],
        });
      }
    } else if (searchParams.get('action') === 'new') {
      setTab('properties');
      setEditingPropertyId(null);
      setPropDraft(EMPTY_PROPERTY_DRAFT);
    }
  }, [searchParams, adminProperties]);

  if (!adminToken) {
    return <Navigate to="/admin/login" replace />;
  }

  const notify = (type: 'ok' | 'err', text: string) => {
    setBannerMsg({ type, text });
    window.setTimeout(() => setBannerMsg(null), 5000);
  };

  const handleUploadPropertyMedia = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingMedia(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));
      const res = await fetch('/api/admin/upload/media', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        files?: Array<{ url: string; kind: 'image' | 'video' }>;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.files) {
        notify('err', data.error || 'Media upload failed.');
        return;
      }
      const newImages = data.files.filter((f) => f.kind === 'image').map((f) => f.url);
      const newVideos = data.files.filter((f) => f.kind === 'video').map((f) => f.url);
      setPropDraft((prev) => ({
        ...prev,
        images: [...prev.images, ...newImages],
        videos: [...prev.videos, ...newVideos],
      }));
      notify('ok', `Uploaded ${data.files.length} media file(s). Click Save Property to publish.`);
    } catch {
      notify('err', 'Error uploading media files.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleUploadCmsImage = async (
    field: 'upiQrUrl' | 'heroImageUrl' | 'aboutImageUrl',
    files: FileList | null
  ) => {
    if (!files || files.length === 0 || !cmsDraft) return;
    setUploadingMedia(true);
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
        files?: Array<{ url: string; kind: string }>;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.files?.[0]) {
        notify('err', data.error || 'Image upload failed.');
        return;
      }
      setCmsDraft({ ...cmsDraft, [field]: data.files[0].url });
      notify('ok', 'Image uploaded. Click Save Website Content to publish.');
    } catch {
      notify('err', 'Unable to upload image.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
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
        ? `/api/admin/properties/${encodeURIComponent(editingPropertyId)}`
        : '/api/admin/properties';
      const method = editingPropertyId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Could not save property.');
        return;
      }
      setPropDraft(EMPTY_PROPERTY_DRAFT);
      setEditingPropertyId(null);
      await Promise.all([loadAllAdminData(), refreshProperties()]);
      notify('ok', editingPropertyId ? 'Property updated live.' : 'New property published live.');
    } catch {
      notify('err', 'Network error saving property.');
    } finally {
      setSavingProp(false);
    }
  };

  const handleEditProperty = (prop: Property) => {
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
    try {
      const res = await fetch(`/api/admin/properties/${encodeURIComponent(prop.id)}/duplicate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Could not duplicate property.');
        return;
      }
      await Promise.all([loadAllAdminData(), refreshProperties()]);
      notify('ok', `Duplicated "${prop.name}" as a hidden draft copy.`);
    } catch {
      notify('err', 'Network error duplicating property.');
    }
  };

  const handleTogglePublishProperty = async (prop: Property) => {
    const nextPublished = prop.isPublished === false;
    try {
      const res = await fetch(`/api/admin/properties/${encodeURIComponent(prop.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isPublished: nextPublished }),
      });
      if (res.ok) {
        await Promise.all([loadAllAdminData(), refreshProperties()]);
        notify('ok', `${prop.name} is now ${nextPublished ? 'Published Live' : 'Unpublished (Hidden Draft)'}.`);
      } else {
        notify('err', 'Unable to toggle listing visibility.');
      }
    } catch {
      notify('err', 'Network error toggling listing visibility.');
    }
  };

  const handleDeleteProperty = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/admin/properties/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        await Promise.all([loadAllAdminData(), refreshProperties()]);
        notify('ok', `Deleted property "${name}".`);
      }
    } catch {
      notify('err', 'Unable to delete property.');
    }
  };

  const handleReviewPayment = async (orderId: string, decision: 'approved' | 'rejected') => {
    try {
      const res = await fetch(`/api/admin/memberships/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          status: decision,
          adminNote: adminNoteMap[orderId] || '',
        }),
      });
      if (res.ok) {
        await loadAllAdminData();
        notify('ok', `Membership payment ${orderId} marked as ${decision.toUpperCase()}.`);
      } else {
        notify('err', 'Unable to update payment status.');
      }
    } catch {
      notify('err', 'Network error updating payment.');
    }
  };

  const handleLeadUpdate = async (
    lead: AdminLeadRecord,
    followUpStatus: LeadFollowUpStage
  ) => {
    const rawDeal = leadDealMap[lead.leadId];
    const dealValueInr =
      rawDeal !== undefined ? Math.max(0, Number(rawDeal) || 0) : lead.dealValueInr;
    const advisoryNotes =
      leadNotesMap[lead.leadId] !== undefined ? leadNotesMap[lead.leadId] : lead.advisoryNotes;
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(lead.leadId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          followUpStatus,
          ...(dealValueInr !== undefined ? { dealValueInr } : {}),
          ...(advisoryNotes !== undefined ? { advisoryNotes } : {}),
        }),
      });
      if (res.ok) {
        await loadAllAdminData();
        notify('ok', `Updated CRM record for ${lead.fullName}.`);
      } else {
        notify('err', 'Unable to update lead record.');
      }
    } catch {
      notify('err', 'Unable to update enquiry status.');
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/membership-plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          id: planDraft.id || undefined,
          name: planDraft.name,
          priceInr: Number(planDraft.priceInr),
          durationLabel: planDraft.durationLabel,
          badge: planDraft.badge,
          description: planDraft.description,
          features: planDraft.featuresText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          isActive: planDraft.isActive,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Could not save plan.');
        return;
      }
      setPlanDraft({
        id: '',
        name: '',
        priceInr: '1100',
        durationLabel: 'One-Time Payment',
        badge: '',
        description: '',
        featuresText: '',
        isActive: true,
      });
      await Promise.all([loadAllAdminData(), refreshMembershipPlans()]);
      notify('ok', 'Membership plan saved.');
    } catch {
      notify('err', 'Network error saving membership plan.');
    }
  };

  const handleSaveCmsDraft = async () => {
    if (!cmsDraft) return;
    setCmsActionBusy('draft');
    try {
      const res = await fetch('/api/admin/cms/draft', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(cmsDraft),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        draft?: SiteContent;
        versions?: CmsVersionSnapshot[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Failed to save CMS draft.');
        return;
      }
      if (data.draft) setCmsDraft(data.draft);
      if (Array.isArray(data.versions)) setCmsVersions(data.versions);
      setCmsPreviewMode(true);
      await refreshSiteContent(true);
      notify('ok', 'Draft saved! Live Draft Preview is active for you across all pages.');
    } catch {
      notify('err', 'Error saving CMS draft.');
    } finally {
      setCmsActionBusy(null);
    }
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmsDraft) return;
    setCmsActionBusy('publish');
    try {
      const res = await fetch('/api/admin/cms/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          ...cmsDraft,
          note: cmsVersionNote.trim() || 'Published from Admin CMS',
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        draft?: SiteContent;
        versions?: CmsVersionSnapshot[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Failed to publish site content.');
        return;
      }
      if (data.draft) setCmsDraft(data.draft);
      if (Array.isArray(data.versions)) setCmsVersions(data.versions);
      setCmsVersionNote('');
      setCmsPreviewMode(false);
      await Promise.all([loadAllAdminData(), refreshSiteContent(false)]);
      notify('ok', 'Website content, navigation, SEO & UPI settings published live!');
    } catch {
      notify('err', 'Error publishing site content.');
    } finally {
      setCmsActionBusy(null);
    }
  };

  const handleRestoreCmsVersion = async (versionId: string) => {
    setCmsActionBusy('restore');
    try {
      const res = await fetch(`/api/admin/cms/restore/${encodeURIComponent(versionId)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = (await res.json()) as {
        ok?: boolean;
        draft?: SiteContent;
        versions?: CmsVersionSnapshot[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Could not restore CMS version.');
        return;
      }
      if (data.draft) setCmsDraft(data.draft);
      if (Array.isArray(data.versions)) setCmsVersions(data.versions);
      setCmsPreviewMode(false);
      await refreshSiteContent(false);
      notify('ok', `Restored and published CMS snapshot ${versionId}.`);
    } catch {
      notify('err', 'Network error restoring CMS version.');
    } finally {
      setCmsActionBusy(null);
    }
  };

  const handleToggleCmsPreview = async () => {
    const next = !cmsPreviewMode;
    setCmsPreviewMode(next);
    await refreshSiteContent(next);
    notify('ok', next ? 'Live Draft Preview ON (visible only to you).' : 'Viewing Published Live Website.');
  };

  const handleUploadDeveloperLogo = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingMedia(true);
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
        notify('err', data.error || 'Logo upload failed.');
        return;
      }
      setDevDraft((prev) => ({ ...prev, logoUrl: data.files![0].url }));
      notify('ok', 'Developer logo uploaded. Click Save Developer to publish.');
    } catch {
      notify('err', 'Network error uploading logo.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSaveDeveloper = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDev(true);
    try {
      const url = devDraft.id
        ? `/api/admin/developers/${encodeURIComponent(devDraft.id)}`
        : '/api/admin/developers';
      const method = devDraft.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          name: devDraft.name.trim(),
          shortCode: devDraft.shortCode.trim(),
          headquarters: devDraft.headquarters.trim(),
          focusAreas: devDraft.focusAreasText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          verifiedProjectCountNote: devDraft.verifiedProjectCountNote.trim(),
          description: devDraft.description.trim(),
          websiteUrl: devDraft.websiteUrl.trim(),
          logoUrl: devDraft.logoUrl.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Could not save developer.');
        return;
      }
      setDevDraft({
        id: '',
        name: '',
        shortCode: '',
        headquarters: 'Noida',
        focusAreasText: 'Noida, Greater Noida',
        verifiedProjectCountNote: 'Verified active group buying developer partner',
        description: '',
        websiteUrl: '',
        logoUrl: '',
      });
      await refreshDevelopers();
      notify('ok', devDraft.id ? 'Developer updated.' : 'Developer added.');
    } catch {
      notify('err', 'Network error saving developer.');
    } finally {
      setSavingDev(false);
    }
  };

  const handleDeleteDeveloper = async (dev: Developer) => {
    try {
      const res = await fetch(`/api/admin/developers/${encodeURIComponent(dev.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        await refreshDevelopers();
        notify('ok', `Removed developer "${dev.name}".`);
      } else {
        notify('err', 'Could not delete developer.');
      }
    } catch {
      notify('err', 'Network error deleting developer.');
    }
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/testimonials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          customerName: testimonialDraft.customerName.trim(),
          projectName: testimonialDraft.projectName.trim(),
          city: testimonialDraft.city.trim(),
          rating: Number(testimonialDraft.rating) || 5,
          reviewText: testimonialDraft.reviewText.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Unable to save testimonial.');
        return;
      }
      setTestimonialDraft({
        customerName: '',
        projectName: '',
        city: 'Noida',
        rating: '5',
        reviewText: '',
      });
      await refreshTestimonials();
      notify('ok', 'Testimonial published.');
    } catch {
      notify('err', 'Network error saving testimonial.');
    }
  };

  const handleDeleteTestimonial = async (item: TestimonialItem) => {
    try {
      const res = await fetch(`/api/admin/testimonials/${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        await refreshTestimonials();
        notify('ok', `Removed testimonial from ${item.customerName}.`);
      }
    } catch {
      notify('err', 'Network error deleting testimonial.');
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/faqs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          id: faqDraft.id || undefined,
          category: faqDraft.category,
          question: faqDraft.question.trim(),
          answer: faqDraft.answer.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Unable to save FAQ.');
        return;
      }
      setFaqDraft({
        id: '',
        category: 'About Property Group Buying',
        question: '',
        answer: '',
      });
      await refreshFaqs();
      notify('ok', 'FAQ saved live.');
    } catch {
      notify('err', 'Network error saving FAQ.');
    }
  };

  const handleDeleteFaq = async (faq: FAQItem) => {
    try {
      const res = await fetch(`/api/admin/faqs/${encodeURIComponent(faq.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        await refreshFaqs();
        notify('ok', 'FAQ removed.');
      }
    } catch {
      notify('err', 'Network error deleting FAQ.');
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creatingEmployee) return;
    setCreatingEmployee(true);
    try {
      const res = await fetch('/api/admin/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          fullName: empDraft.fullName.trim(),
          email: empDraft.email.trim(),
          designation: empDraft.designation.trim(),
          password: empDraft.password,
          isActive: empDraft.isActive,
          permissions: {
            canAddProperties: empDraft.canAddProperties,
            canEditProperties: empDraft.canEditProperties,
            canDeleteProperties: empDraft.canDeleteProperties,
            canUploadMedia: empDraft.canUploadMedia,
          },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Unable to create employee account.');
        return;
      }
      setEmpDraft({
        fullName: '',
        email: '',
        designation: 'Property Listing Specialist',
        password: '',
        isActive: true,
        canAddProperties: true,
        canEditProperties: true,
        canDeleteProperties: false,
        canUploadMedia: true,
      });
      await loadAllAdminData();
      notify('ok', 'Employee account created. Staff logins require OTP sent to info@propertygroupbuying.com.');
    } catch {
      notify('err', 'Network error creating employee account.');
    } finally {
      setCreatingEmployee(false);
    }
  };

  const handleToggleEmployeeActive = async (emp: EmployeeAccount) => {
    try {
      const res = await fetch(`/api/admin/employees/${encodeURIComponent(emp.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isActive: !emp.isActive }),
      });
      if (res.ok) {
        await loadAllAdminData();
        notify('ok', `${emp.fullName} marked ${!emp.isActive ? 'ACTIVE' : 'DISABLED'}.`);
      } else {
        notify('err', 'Unable to update employee status.');
      }
    } catch {
      notify('err', 'Network error updating employee.');
    }
  };

  const handleToggleEmployeePermission = async (
    emp: EmployeeAccount,
    key: keyof EmployeePermissions
  ) => {
    try {
      const res = await fetch(`/api/admin/employees/${encodeURIComponent(emp.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          permissions: { [key]: !emp.permissions[key] },
        }),
      });
      if (res.ok) {
        await loadAllAdminData();
        notify('ok', `Updated permissions for ${emp.fullName}.`);
      } else {
        notify('err', 'Could not update employee permission.');
      }
    } catch {
      notify('err', 'Network error updating employee permission.');
    }
  };

  const handleResetEmployeePassword = async (emp: EmployeeAccount) => {
    const newPassword = (empPasswordResetMap[emp.id] || '').trim();
    if (newPassword.length < 8) {
      notify('err', 'New employee password must be at least 8 characters.');
      return;
    }
    try {
      const res = await fetch(`/api/admin/employees/${encodeURIComponent(emp.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ newPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify('err', data.error || 'Could not reset employee password.');
        return;
      }
      setEmpPasswordResetMap((prev) => ({ ...prev, [emp.id]: '' }));
      notify('ok', `Password updated for ${emp.fullName}. Existing sessions revoked.`);
    } catch {
      notify('err', 'Network error resetting employee password.');
    }
  };

  const handleDeleteEmployee = async (emp: EmployeeAccount) => {
    try {
      const res = await fetch(`/api/admin/employees/${encodeURIComponent(emp.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        await loadAllAdminData();
        notify('ok', `Removed employee account for ${emp.fullName}.`);
      } else {
        notify('err', 'Could not delete employee account.');
      }
    } catch {
      notify('err', 'Network error deleting employee account.');
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview & Funnel', icon: LayoutDashboard },
    { id: 'properties', label: `Properties (${adminProperties.length})`, icon: Building2 },
    { id: 'developers', label: `Developers (${developers.length})`, icon: Award },
    { id: 'reviews-faqs', label: `Reviews & FAQs`, icon: MessageSquareQuote },
    { id: 'employees', label: `Employees (${employees.length})`, icon: UserCheck },
    { id: 'content', label: 'Website CMS & SEO', icon: Settings },
    { id: 'payments', label: `Payments (${orders.length})`, icon: CreditCard },
    { id: 'plans', label: 'Membership Plans', icon: ShieldCheck },
    { id: 'enquiries', label: `CRM Leads (${leads.length})`, icon: FileText },
    { id: 'users', label: `Users (${users.length})`, icon: Users },
  ];

  const switchTab = (nextTab: AdminTab) => {
    setTab(nextTab);
    setSearchParams({ tab: nextTab });
  };

  return (
    <main className="py-8 lg:py-12 bg-[#F8F7FF] min-h-[82vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Bar */}
        <div className="glass-card p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7048E8]">
              Private Website Editor &amp; Admin Console
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
              Property Group Buying Management
            </h1>
            <p className="text-xs text-[#666579] mt-0.5">
              Signed in as <strong className="text-[#17162B]">{adminUser?.email}</strong> · Only visible to authorized website editors
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <Link
              to="/"
              onClick={() => openEditorSectionDrawer(null)}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-purple-gradient px-4 py-2 text-xs font-semibold text-white hover:opacity-95 shadow-sm"
            >
              <Eye className="h-4 w-4" />
              <span>View Live Website</span>
            </Link>
            <button
              type="button"
              onClick={() => void adminLogout()}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out Admin</span>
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

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => switchTab(t.id)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  tab === t.id
                    ? 'bg-purple-gradient text-white shadow-sm'
                    : 'border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F0EDFF]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* OVERVIEW & CONVERSION FUNNEL TAB */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  label: 'Published / Total Properties',
                  value: `${metrics?.publishedProperties ?? adminProperties.filter((p) => p.isPublished !== false).length} / ${metrics?.totalProperties ?? adminProperties.length}`,
                },
                { label: 'Registered Users', value: metrics?.totalUsers ?? users.length },
                { label: 'Total Enquiries', value: metrics?.totalLeads ?? leads.length },
                { label: 'High-Intent Leads', value: metrics?.highIntentLeads ?? 0 },
                { label: 'Total Payment Orders', value: metrics?.totalMemberships ?? orders.length },
                { label: 'Pending UPI Verifications', value: metrics?.pendingMemberships ?? 0 },
                { label: 'Approved Memberships', value: metrics?.approvedMemberships ?? 0 },
                { label: 'Security Events Logged', value: metrics?.recentSecurityEventsCount ?? 0 },
              ].map((card) => (
                <div key={card.label} className="glass-card p-5">
                  <div className="text-xs font-medium text-[#666579]">{card.label}</div>
                  <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#21165C] tabular-nums">
                    {card.value}
                  </div>
                </div>
              ))}
            </div>

            {metrics?.funnel && (
              <div className="glass-card p-6 space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7048E8]">
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>End-to-End Real Estate Conversion Funnel</span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#21165C] mt-0.5">
                      Visitor → Registration → Enquiry → Site Visit → Booking → Revenue
                    </h2>
                  </div>
                  <div className="rounded-2xl bg-purple-gradient px-5 py-3 text-white shadow-sm">
                    <div className="text-[11px] uppercase tracking-wider text-white/80">
                      Total Tracked Revenue
                    </div>
                    <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums">
                      ₹{metrics.funnel.totalRevenueInr.toLocaleString('en-IN')} INR
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {[
                    { stage: '1. Website Visitors', count: metrics.funnel.visitors },
                    { stage: '2. Registrations', count: metrics.funnel.registrations },
                    { stage: '3. Property Interest', count: metrics.funnel.propertyInterest },
                    { stage: '4. Enquiries', count: metrics.funnel.enquiries },
                    { stage: '5. Qualified Leads', count: metrics.funnel.qualifiedLeads },
                    { stage: '6. Follow-ups', count: metrics.funnel.followUps },
                    { stage: '7. Site Visits', count: metrics.funnel.siteVisits },
                    { stage: '8. Bookings', count: metrics.funnel.bookings },
                    { stage: '9. Revenue Deals', count: metrics.funnel.revenueDeals },
                  ].map((item) => (
                    <div
                      key={item.stage}
                      className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4"
                    >
                      <div className="text-[11px] font-semibold text-[#666579]">{item.stage}</div>
                      <div className="mt-1 font-mono text-2xl font-bold text-[#21165C] tabular-nums">
                        {item.count}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PROPERTIES TAB */}
        {tab === 'properties' && (
          <div className="space-y-6">
            <form onSubmit={handleSaveProperty} className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#21165C]">
                  {editingPropertyId ? 'Edit Property Listing' : 'Add New Property Listing'}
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
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Starting Price (Cr Number)</label>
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Min Group Buyers</label>
                  <input
                    type="number"
                    min={2}
                    value={propDraft.groupSizeMin}
                    onChange={(e) => setPropDraft({ ...propDraft, groupSizeMin: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Max Group Buyers</label>
                  <input
                    type="number"
                    min={3}
                    value={propDraft.groupSizeMax}
                    onChange={(e) => setPropDraft({ ...propDraft, groupSizeMax: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">RERA Filing Note</label>
                  <input
                    type="text"
                    value={propDraft.reraNote}
                    onChange={(e) => setPropDraft({ ...propDraft, reraNote: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    Group Benefit Summary
                  </label>
                  <input
                    type="text"
                    value={propDraft.groupBenefitSummary}
                    onChange={(e) => setPropDraft({ ...propDraft, groupBenefitSummary: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    Cashback Benefit Label
                  </label>
                  <input
                    type="text"
                    value={propDraft.cashbackBenefit}
                    onChange={(e) => setPropDraft({ ...propDraft, cashbackBenefit: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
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
                    Master Plan &amp; Audit Notes (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={propDraft.masterPlanNotesText}
                    onChange={(e) => setPropDraft({ ...propDraft, masterPlanNotesText: e.target.value })}
                    className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                  />
                </div>
              </div>

              {/* Secure Image & Video Upload */}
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

              <button
                type="submit"
                disabled={savingProp}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-purple-gradient px-6 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{savingProp ? 'Saving...' : editingPropertyId ? 'Update Property' : 'Publish Property'}</span>
              </button>
            </form>

            {/* Properties List */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {adminProperties.map((prop) => (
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
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleTogglePublishProperty(prop)}
                      title={prop.isPublished === false ? 'Publish Live' : 'Unpublish (Hide Draft)'}
                      className={`px-2.5 h-9 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                        prop.isPublished === false
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                      }`}
                    >
                      {prop.isPublished === false ? 'Publish' : 'Unpublish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDuplicateProperty(prop)}
                      title={`Duplicate ${prop.name}`}
                      aria-label={`Duplicate ${prop.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditProperty(prop)}
                      aria-label={`Edit ${prop.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteProperty(prop.id, prop.name)}
                      aria-label={`Delete ${prop.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DEVELOPERS & BRANDING TAB */}
        {tab === 'developers' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleSaveDeveloper} className="glass-card lg:col-span-5 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#21165C]">
                  {devDraft.id ? 'Edit Developer Partner' : 'Add Developer Partner'}
                </h2>
                {devDraft.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setDevDraft({
                        id: '',
                        name: '',
                        shortCode: '',
                        headquarters: 'Noida',
                        focusAreasText: 'Noida, Greater Noida',
                        verifiedProjectCountNote: 'Verified active group buying developer partner',
                        description: '',
                        websiteUrl: '',
                        logoUrl: '',
                      })
                    }
                    className="text-xs font-semibold text-[#7048E8] hover:underline cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Developer Name *</label>
                  <input
                    type="text"
                    required
                    value={devDraft.name}
                    onChange={(e) => setDevDraft({ ...devDraft, name: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Short Code</label>
                  <input
                    type="text"
                    value={devDraft.shortCode}
                    onChange={(e) => setDevDraft({ ...devDraft, shortCode: e.target.value })}
                    placeholder="e.g. DLF, ATS"
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Headquarters</label>
                  <input
                    type="text"
                    value={devDraft.headquarters}
                    onChange={(e) => setDevDraft({ ...devDraft, headquarters: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Website URL</label>
                  <input
                    type="url"
                    value={devDraft.websiteUrl}
                    onChange={(e) => setDevDraft({ ...devDraft, websiteUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Focus Corridors (comma separated)
                </label>
                <input
                  type="text"
                  value={devDraft.focusAreasText}
                  onChange={(e) => setDevDraft({ ...devDraft, focusAreasText: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Project Track Note</label>
                <input
                  type="text"
                  value={devDraft.verifiedProjectCountNote}
                  onChange={(e) =>
                    setDevDraft({ ...devDraft, verifiedProjectCountNote: e.target.value })
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={devDraft.description}
                  onChange={(e) => setDevDraft({ ...devDraft, description: e.target.value })}
                  className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                />
              </div>

              <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-3.5 space-y-2.5">
                <div className="text-xs font-semibold text-[#21165C]">Developer Logo</div>
                <div className="flex flex-wrap items-center gap-3">
                  <DeveloperLogo
                    developerId={devDraft.id}
                    developerName={devDraft.name || 'Partner'}
                    shortCode={devDraft.shortCode || 'DEV'}
                    logoUrl={devDraft.logoUrl}
                    variant="marquee"
                  />
                  <label className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-[#7048E8]" />
                    <span>Upload Logo</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => void handleUploadDeveloperLogo(e.target.files)}
                    />
                  </label>
                  {devDraft.logoUrl && (
                    <button
                      type="button"
                      onClick={() => setDevDraft({ ...devDraft, logoUrl: '' })}
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      Clear Logo
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingDev}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-purple-gradient py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{savingDev ? 'Saving...' : devDraft.id ? 'Update Developer' : 'Add Developer'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {developers.map((dev) => (
                <div key={dev.id} className="glass-card p-5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <DeveloperLogo
                      developerId={dev.id}
                      developerName={dev.name}
                      shortCode={dev.shortCode}
                      logoUrl={dev.logoUrl}
                      variant="marquee"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[#21165C]">{dev.name}</h3>
                      <p className="text-xs text-[#666579]">
                        {dev.headquarters} · {dev.focusAreas.join(', ')}
                      </p>
                      <p className="mt-1 text-xs text-[#17162B] line-clamp-2">{dev.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setDevDraft({
                          id: dev.id,
                          name: dev.name,
                          shortCode: dev.shortCode,
                          headquarters: dev.headquarters,
                          focusAreasText: dev.focusAreas.join(', '),
                          verifiedProjectCountNote: dev.verifiedProjectCountNote,
                          description: dev.description,
                          websiteUrl: dev.websiteUrl || '',
                          logoUrl: dev.logoUrl || '',
                        })
                      }
                      aria-label={`Edit ${dev.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteDeveloper(dev)}
                      aria-label={`Delete ${dev.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TESTIMONIALS & FAQS TAB */}
        {tab === 'reviews-faqs' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form onSubmit={handleSaveTestimonial} className="glass-card lg:col-span-5 p-6 space-y-3.5">
                <h2 className="font-display text-xl font-bold text-[#21165C]">
                  Add Buyer Testimonial
                </h2>
                <input
                  type="text"
                  required
                  value={testimonialDraft.customerName}
                  onChange={(e) =>
                    setTestimonialDraft({ ...testimonialDraft, customerName: e.target.value })
                  }
                  placeholder="Buyer Name *"
                  className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={testimonialDraft.projectName}
                    onChange={(e) =>
                      setTestimonialDraft({ ...testimonialDraft, projectName: e.target.value })
                    }
                    placeholder="Project Name"
                    className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={testimonialDraft.city}
                    onChange={(e) =>
                      setTestimonialDraft({ ...testimonialDraft, city: e.target.value })
                    }
                    placeholder="City"
                    className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <select
                  value={testimonialDraft.rating}
                  onChange={(e) =>
                    setTestimonialDraft({ ...testimonialDraft, rating: e.target.value })
                  }
                  className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                >
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                </select>
                <textarea
                  rows={3}
                  required
                  value={testimonialDraft.reviewText}
                  onChange={(e) =>
                    setTestimonialDraft({ ...testimonialDraft, reviewText: e.target.value })
                  }
                  placeholder="Buyer review & experience..."
                  className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-purple-gradient text-sm font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Publish Testimonial</span>
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                <h3 className="font-display text-lg font-bold text-[#21165C]">
                  Published Testimonials ({testimonials.length})
                </h3>
                {testimonials.map((t) => (
                  <div key={t.id} className="glass-card p-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-[#21165C]">
                        {t.customerName} · <span className="text-xs font-normal text-[#666579]">{t.projectName} ({t.city})</span>
                      </div>
                      <p className="mt-1 text-xs text-[#17162B]">{t.reviewText}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteTestimonial(t)}
                      aria-label={`Delete testimonial by ${t.customerName}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form onSubmit={handleSaveFaq} className="glass-card lg:col-span-5 p-6 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-[#21165C]">
                    {faqDraft.id ? 'Edit FAQ Item' : 'Add FAQ Item'}
                  </h2>
                  {faqDraft.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setFaqDraft({
                          id: '',
                          category: 'About Property Group Buying',
                          question: '',
                          answer: '',
                        })
                      }
                      className="text-xs font-semibold text-[#7048E8] hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
                <select
                  value={faqDraft.category}
                  onChange={(e) =>
                    setFaqDraft({ ...faqDraft, category: e.target.value as FAQItem['category'] })
                  }
                  className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                >
                  <option value="About Property Group Buying">About Property Group Buying</option>
                  <option value="Joining a Group and Key Benefits">Joining a Group and Key Benefits</option>
                  <option value="Membership and Subscription Fees">Membership and Subscription Fees</option>
                  <option value="Our Clients and Success Stories">Our Clients and Success Stories</option>
                </select>
                <input
                  type="text"
                  required
                  value={faqDraft.question}
                  onChange={(e) => setFaqDraft({ ...faqDraft, question: e.target.value })}
                  placeholder="Question *"
                  className="w-full min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  value={faqDraft.answer}
                  onChange={(e) => setFaqDraft({ ...faqDraft, answer: e.target.value })}
                  placeholder="Clear, transparent answer..."
                  className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-purple-gradient text-sm font-semibold text-white cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>{faqDraft.id ? 'Update FAQ' : 'Add FAQ'}</span>
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                <h3 className="font-display text-lg font-bold text-[#21165C]">
                  Live Website FAQs ({faqs.length})
                </h3>
                {faqs.map((faq) => (
                  <div key={faq.id} className="glass-card p-4 flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full bg-[#F0EDFF] px-2.5 py-0.5 text-[10px] font-semibold text-[#35208F] mb-1">
                        {faq.category}
                      </span>
                      <div className="font-semibold text-sm text-[#21165C]">{faq.question}</div>
                      <p className="mt-1 text-xs text-[#666579]">{faq.answer}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setFaqDraft({
                            id: faq.id,
                            category: faq.category,
                            question: faq.question,
                            answer: faq.answer,
                          })
                        }
                        aria-label={`Edit FAQ`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAE8F2] bg-white text-[#35208F] cursor-pointer"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteFaq(faq)}
                        aria-label={`Delete FAQ`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* EMPLOYEES & ACCESS CONTROL TAB */}
        {tab === 'employees' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleCreateEmployee} className="glass-card lg:col-span-5 p-6 space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#21165C]">
                  Create Employee Account
                </h2>
                <p className="mt-1 text-xs text-[#666579]">
                  Assign login credentials and exact property permissions. Every employee login is verified by a live 6-digit OTP sent to{' '}
                  <strong className="text-[#35208F]">info@propertygroupbuying.com</strong>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={empDraft.fullName}
                  onChange={(e) => setEmpDraft({ ...empDraft, fullName: e.target.value })}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Employee Email *</label>
                <input
                  type="email"
                  required
                  value={empDraft.email}
                  onChange={(e) => setEmpDraft({ ...empDraft, email: e.target.value })}
                  placeholder="staff@propertygroupbuying.com"
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Designation</label>
                  <input
                    type="text"
                    value={empDraft.designation}
                    onChange={(e) => setEmpDraft({ ...empDraft, designation: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    Initial Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={empDraft.password}
                    onChange={(e) => setEmpDraft({ ...empDraft, password: e.target.value })}
                    placeholder="Min 8 characters"
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-3.5 space-y-2.5">
                <div className="text-xs font-semibold text-[#21165C]">Access Permissions</div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs text-[#17162B]">
                  {[
                    { key: 'canAddProperties', label: 'Add New Properties' },
                    { key: 'canEditProperties', label: 'Edit Listings & Prices' },
                    { key: 'canDeleteProperties', label: 'Delete Properties' },
                    { key: 'canUploadMedia', label: 'Upload Images & Videos' },
                    { key: 'isActive', label: 'Account Active' },
                  ].map((perm) => (
                    <label key={perm.key} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(empDraft[perm.key as keyof typeof empDraft])}
                        onChange={(e) =>
                          setEmpDraft({ ...empDraft, [perm.key]: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#35208F]"
                      />
                      <span>{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingEmployee}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-purple-gradient py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                <span>{creatingEmployee ? 'Creating Employee...' : 'Create Employee Account'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#21165C]">
                  Authorized Staff Accounts ({employees.length})
                </h2>
                <Link
                  to="/employee/login"
                  className="text-xs font-semibold text-[#35208F] hover:text-[#7048E8] underline underline-offset-4"
                >
                  Open Employee Login Portal →
                </Link>
              </div>

              {employees.length === 0 ? (
                <div className="glass-card p-8 text-center text-sm text-[#666579]">
                  No employee accounts created yet. Create an employee on the left to grant OTP-verified dashboard access.
                </div>
              ) : (
                employees.map((emp) => (
                  <div key={emp.id} className="glass-card p-5 space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-lg font-bold text-[#21165C]">
                            {emp.fullName}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              emp.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {emp.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </div>
                        <p className="text-xs text-[#666579] mt-0.5">
                          {emp.email} · {emp.designation}
                        </p>
                        {emp.lastLoginAt && (
                          <p className="text-[11px] text-[#85839A] mt-0.5">
                            Last OTP Login: {new Date(emp.lastLoginAt).toLocaleString('en-IN')}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleToggleEmployeeActive(emp)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                            emp.isActive
                              ? 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700'
                          }`}
                        >
                          {emp.isActive ? 'Disable Access' : 'Enable Access'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteEmployee(emp)}
                          aria-label={`Delete ${emp.fullName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Permission toggles */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EAE8F2]">
                      {(
                        [
                          { key: 'canAddProperties', label: 'Add Properties' },
                          { key: 'canEditProperties', label: 'Edit Properties' },
                          { key: 'canDeleteProperties', label: 'Delete Properties' },
                          { key: 'canUploadMedia', label: 'Upload Media' },
                        ] as const
                      ).map((item) => {
                        const enabled = emp.permissions[item.key];
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => void handleToggleEmployeePermission(emp, item.key)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                              enabled
                                ? 'border-[#7048E8]/40 bg-[#F0EDFF] text-[#35208F]'
                                : 'border-[#EAE8F2] bg-white text-[#85839A]'
                            }`}
                          >
                            {enabled ? '✓ ' : '✕ '}
                            {item.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Password Reset */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center pt-1">
                      <input
                        type="password"
                        value={empPasswordResetMap[emp.id] || ''}
                        onChange={(e) =>
                          setEmpPasswordResetMap({
                            ...empPasswordResetMap,
                            [emp.id]: e.target.value,
                          })
                        }
                        placeholder="New password (min 8 chars) to reset credentials..."
                        className="flex-1 min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => void handleResetEmployeePassword(emp)}
                        className="min-h-[38px] rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer shrink-0"
                      >
                        Reset Password
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* MEMBERSHIP PAYMENTS TAB */}
        {tab === 'payments' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="glass-card p-8 text-center text-sm text-[#666579]">
                No membership UPI payment submissions recorded yet.
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.orderId} className="glass-card p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-lg font-bold text-[#21165C]">
                          {order.fullName}
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#7048E8]">
                          {order.orderId}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            order.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700'
                              : order.status === 'rejected'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </div>
                      <p className="text-xs text-[#666579]">
                        {order.email} · {order.phone} · {order.city}
                      </p>
                      <p className="text-xs font-semibold text-[#17162B]">
                        Plan: {order.planLabel} · Amount: ₹{order.amountInr.toLocaleString('en-IN')} INR · UTR:{' '}
                        <span className="font-mono text-[#35208F]">{order.transactionId || 'Not submitted'}</span>
                      </p>
                    </div>

                    {order.screenshotFilename && (
                      <button
                        type="button"
                        onClick={() => setPreviewScreenshot(order.screenshotFilename!)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer shrink-0"
                      >
                        <Eye className="h-4 w-4 text-[#7048E8]" />
                        <span>View Screenshot</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center pt-2 border-t border-[#EAE8F2]">
                    <input
                      type="text"
                      value={adminNoteMap[order.orderId] ?? order.adminNote ?? ''}
                      onChange={(e) =>
                        setAdminNoteMap({ ...adminNoteMap, [order.orderId]: e.target.value })
                      }
                      placeholder="Optional admin remark (sent on approve/reject)..."
                      className="flex-1 min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                    />
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleReviewPayment(order.orderId, 'approved')}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReviewPayment(order.orderId, 'rejected')}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* MEMBERSHIP PLANS TAB */}
        {tab === 'plans' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleSavePlan} className="glass-card lg:col-span-5 p-6 space-y-3.5">
              <h2 className="font-display text-xl font-bold text-[#21165C]">
                {planDraft.id ? 'Edit Membership Plan' : 'Add Membership Plan'}
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Plan Name *</label>
                <input
                  type="text"
                  required
                  value={planDraft.name}
                  onChange={(e) => setPlanDraft({ ...planDraft, name: e.target.value })}
                  placeholder="e.g. Priority Investor Circle"
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Price (INR) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={planDraft.priceInr}
                    onChange={(e) => setPlanDraft({ ...planDraft, priceInr: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Badge Label</label>
                  <input
                    type="text"
                    value={planDraft.badge}
                    onChange={(e) => setPlanDraft({ ...planDraft, badge: e.target.value })}
                    placeholder="e.g. VIP"
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Duration / Billing</label>
                <input
                  type="text"
                  value={planDraft.durationLabel}
                  onChange={(e) => setPlanDraft({ ...planDraft, durationLabel: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={planDraft.description}
                  onChange={(e) => setPlanDraft({ ...planDraft, description: e.target.value })}
                  className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Features (one per line)
                </label>
                <textarea
                  rows={3}
                  value={planDraft.featuresText}
                  onChange={(e) => setPlanDraft({ ...planDraft, featuresText: e.target.value })}
                  className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-purple-gradient py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Save Membership Plan</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {plans.map((plan) => (
                <div key={plan.id} className="glass-card p-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-[#21165C]">{plan.name}</h3>
                      {plan.badge && (
                        <span className="rounded-full bg-[#F0EDFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#35208F]">
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-xl font-bold text-[#7048E8] mt-1">
                      ₹{plan.priceInr.toLocaleString('en-IN')} INR ·{' '}
                      <span className="text-xs font-sans font-normal text-[#666579]">
                        {plan.durationLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#666579]">{plan.description}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setPlanDraft({
                          id: plan.id,
                          name: plan.name,
                          priceInr: String(plan.priceInr),
                          durationLabel: plan.durationLabel,
                          badge: plan.badge,
                          description: plan.description,
                          featuresText: plan.features.join('\n'),
                          isActive: plan.isActive,
                        })
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE8F2] bg-white text-[#35208F] cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ENQUIRIES & CRM PIPELINE TAB */}
        {tab === 'enquiries' && (
          <div className="space-y-4">
            {leads.length === 0 ? (
              <div className="glass-card p-8 text-center text-sm text-[#666579]">
                No customer enquiries captured yet.
              </div>
            ) : (
              leads.map((lead) => {
                const dealVal = leadDealMap[lead.leadId] ?? String(lead.dealValueInr || '');
                const notesVal = leadNotesMap[lead.leadId] ?? (lead.advisoryNotes || '');
                return (
                  <div key={lead.leadId} className="glass-card p-5 space-y-3">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold text-[#21165C]">
                            {lead.fullName}
                          </span>
                          <span className="rounded-full bg-[#F0EDFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#35208F]">
                            {lead.qualificationStatus}
                          </span>
                          <span className="text-xs font-mono text-[#85839A]">{lead.leadId}</span>
                        </div>
                        <p className="text-xs text-[#666579]">
                          {lead.mobileNumber} · {lead.email || 'No email'} · {lead.preferredLocation} · Budget: {lead.budget}
                        </p>
                        <p className="text-xs text-[#17162B]">
                          Project: <strong>{lead.preferredProject}</strong> ({lead.leadSource})
                          {lead.additionalRequirements ? ` — ${lead.additionalRequirements}` : ''}
                        </p>
                      </div>
                      <select
                        value={lead.followUpStatus}
                        onChange={(e) =>
                          void handleLeadUpdate(lead, e.target.value as LeadFollowUpStage)
                        }
                        className="min-h-[40px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs font-semibold text-[#21165C] shrink-0"
                      >
                        <option value="New – Pending Advisory Review">New – Pending Advisory Review</option>
                        <option value="Qualified Lead">Qualified Lead</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Follow-up">Follow-up</option>
                        <option value="Scheduled Visit">Scheduled Visit</option>
                        <option value="Booking">Booking</option>
                        <option value="Revenue">Revenue</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 pt-2 border-t border-[#EAE8F2]">
                      <div className="sm:col-span-3">
                        <input
                          type="number"
                          min={0}
                          value={dealVal}
                          onChange={(e) =>
                            setLeadDealMap((prev) => ({ ...prev, [lead.leadId]: e.target.value }))
                          }
                          placeholder="Deal Revenue (₹ INR)"
                          className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs font-mono"
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <input
                          type="text"
                          value={notesVal}
                          onChange={(e) =>
                            setLeadNotesMap((prev) => ({ ...prev, [lead.leadId]: e.target.value }))
                          }
                          placeholder="Advisory follow-up notes, site visit schedule, booking unit ref..."
                          className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={() => void handleLeadUpdate(lead, lead.followUpStatus)}
                          className="w-full min-h-[38px] rounded-xl bg-[#F0EDFF] border border-[#7048E8]/30 px-3 text-xs font-semibold text-[#35208F] hover:bg-[#E6DFFF] cursor-pointer"
                        >
                          Save CRM
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* REGISTERED USERS TAB */}
        {tab === 'users' && (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#EAE8F2] text-left text-xs">
                <thead className="bg-[#F8F7FF] text-[#35208F] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Phone</th>
                    <th className="px-4 py-3 font-semibold">City</th>
                    <th className="px-4 py-3 font-semibold">Sign-In Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE8F2] bg-white">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-[#666579]">
                        No registered customers yet.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3 font-semibold text-[#21165C]">{u.fullName}</td>
                        <td className="px-4 py-3 text-[#17162B]">{u.email}</td>
                        <td className="px-4 py-3 text-[#666579]">{u.phone || '—'}</td>
                        <td className="px-4 py-3 text-[#666579]">{u.city}</td>
                        <td className="px-4 py-3 capitalize text-[#35208F] font-medium">
                          {u.authProvider}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* FULL WEBSITE EDITOR (NO CODE) & CMS VERSIONING TAB */}
        {tab === 'content' && cmsDraft && (
          <form onSubmit={handleSaveCms} className="space-y-6">
            {/* CMS Draft / Live Preview / Publish / Version History Bar */}
            <div className="glass-card p-5 space-y-4 border-2 border-[#7048E8]/25">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#7048E8]">
                    CMS Workflow · Draft, Live Preview &amp; Version History
                  </div>
                  <p className="text-xs text-[#666579]">
                    Save unpublished drafts, preview them live on the site without affecting visitors, publish live, or roll back any previous snapshot.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSaveCmsDraft()}
                    disabled={cmsActionBusy !== null}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#7048E8]/35 bg-[#F8F7FF] px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{cmsActionBusy === 'draft' ? 'Saving Draft...' : 'Save Draft'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleCmsPreview()}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold cursor-pointer ${
                      cmsPreviewMode
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-[#EAE8F2] bg-white text-[#35208F]'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{cmsPreviewMode ? 'Live Draft Preview: ON' : 'Preview Draft'}</span>
                  </button>
                  <Link
                    to="/"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F8F7FF]"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    <span>Open Site</span>
                  </Link>
                  <button
                    type="submit"
                    disabled={cmsActionBusy !== null}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-purple-gradient px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{cmsActionBusy === 'publish' ? 'Publishing...' : 'Publish Changes Live'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 pt-2 border-t border-[#EAE8F2]">
                <div className="sm:col-span-5">
                  <input
                    type="text"
                    value={cmsVersionNote}
                    onChange={(e) => setCmsVersionNote(e.target.value)}
                    placeholder="Optional release note (e.g. Updated Diwali hero & SEO)"
                    className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                  />
                </div>
                <div className="sm:col-span-7 flex flex-wrap items-center gap-2 text-xs text-[#666579]">
                  <History className="h-4 w-4 text-[#7048E8] shrink-0" />
                  <span>Saved Version Snapshots ({cmsVersions.length}):</span>
                  {cmsVersions.slice(0, 3).map((v) => (
                    <button
                      key={v.versionId}
                      type="button"
                      disabled={cmsActionBusy !== null}
                      onClick={() => void handleRestoreCmsVersion(v.versionId)}
                      title={`${v.note} · ${new Date(v.savedAt).toLocaleString('en-IN')}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#EAE8F2] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Restore {new Date(v.savedAt).toLocaleDateString('en-IN')}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="glass-card p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#21165C]">
                  1. Announcement Bar, Brand &amp; Hero Section
                </h2>
                <p className="text-xs text-[#666579]">
                  Edit your entire homepage headline, buttons, announcement strip, and hero banner without touching code.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Top Announcement Strip (optional — leave empty to hide)
                </label>
                <input
                  type="text"
                  value={cmsDraft.announcementText || ''}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, announcementText: e.target.value })}
                  placeholder="e.g. Priority Group Cohort Open for Sector 150 Noida!"
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={cmsDraft.brandName || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, brandName: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Brand Tagline</label>
                  <input
                    type="text"
                    value={cmsDraft.brandTagline || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, brandTagline: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Hero Badge</label>
                  <input
                    type="text"
                    value={cmsDraft.heroBadge}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, heroBadge: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Hero Main Headline</label>
                <input
                  type="text"
                  value={cmsDraft.heroHeadline}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, heroHeadline: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Hero Subtitle</label>
                <textarea
                  rows={2}
                  value={cmsDraft.heroSubtitle}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, heroSubtitle: e.target.value })}
                  className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Primary CTA Button</label>
                  <input
                    type="text"
                    value={cmsDraft.heroPrimaryCta || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, heroPrimaryCta: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Secondary CTA Button</label>
                  <input
                    type="text"
                    value={cmsDraft.heroSecondaryCta || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, heroSecondaryCta: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4">
                {cmsDraft.heroImageUrl && (
                  <img
                    src={cmsDraft.heroImageUrl}
                    alt="Hero background"
                    className="h-16 w-24 rounded-lg object-cover border border-[#EAE8F2]"
                  />
                )}
                <label className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer">
                  <Upload className="h-4 w-4 text-[#7048E8]" />
                  <span>Upload Custom Hero Photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => void handleUploadCmsImage('heroImageUrl', e.target.files)}
                  />
                </label>
                {cmsDraft.heroImageUrl && (
                  <button
                    type="button"
                    onClick={() => setCmsDraft({ ...cmsDraft, heroImageUrl: '' })}
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Reset to Default Hero Photo
                  </button>
                )}
              </div>
            </div>

            <div className="glass-card p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#21165C]">
                2. Value Cards, Savings Benchmarks &amp; Property Sections
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4">
                  <label className="block text-xs font-semibold text-[#17162B]">Group Discount Card</label>
                  <input
                    type="text"
                    value={cmsDraft.groupCardTitle || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, groupCardTitle: e.target.value })}
                    placeholder="Title"
                    className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={cmsDraft.groupCardBadge || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, groupCardBadge: e.target.value })}
                    placeholder="Badge"
                    className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={cmsDraft.groupCardDesc || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, groupCardDesc: e.target.value })}
                    className="w-full rounded-xl border border-[#EAE8F2] bg-white p-2.5 text-xs"
                  />
                </div>
                <div className="space-y-2 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4">
                  <label className="block text-xs font-semibold text-[#17162B]">Cashback Card</label>
                  <input
                    type="text"
                    value={cmsDraft.cashbackCardTitle || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, cashbackCardTitle: e.target.value })}
                    placeholder="Title"
                    className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={cmsDraft.cashbackCardBadge || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, cashbackCardBadge: e.target.value })}
                    placeholder="Badge"
                    className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={cmsDraft.cashbackCardDesc || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, cashbackCardDesc: e.target.value })}
                    className="w-full rounded-xl border border-[#EAE8F2] bg-white p-2.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">Savings Strip Text</label>
                <input
                  type="text"
                  value={cmsDraft.savingsBannerText || ''}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, savingsBannerText: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-2 rounded-xl border border-[#EAE8F2] bg-white p-3.5">
                  <div className="text-xs font-bold text-[#21165C]">Stat Card 1</div>
                  <input
                    type="text"
                    value={cmsDraft.stat1Value || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, stat1Value: e.target.value })}
                    className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-sm font-mono"
                  />
                  <input
                    type="text"
                    value={cmsDraft.stat1Label || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, stat1Label: e.target.value })}
                    className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={cmsDraft.stat1Sublabel || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, stat1Sublabel: e.target.value })}
                    className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                  />
                </div>
                <div className="space-y-2 rounded-xl border border-[#EAE8F2] bg-white p-3.5">
                  <div className="text-xs font-bold text-[#21165C]">Stat Card 2</div>
                  <input
                    type="text"
                    value={cmsDraft.stat2Value || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, stat2Value: e.target.value })}
                    className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-sm font-mono"
                  />
                  <input
                    type="text"
                    value={cmsDraft.stat2Label || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, stat2Label: e.target.value })}
                    className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={cmsDraft.stat2Sublabel || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, stat2Sublabel: e.target.value })}
                    className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                  />
                </div>
                <div className="space-y-2 rounded-xl border border-[#EAE8F2] bg-white p-3.5">
                  <div className="text-xs font-bold text-[#21165C]">Stat Card 3</div>
                  <input
                    type="text"
                    value={cmsDraft.stat3Value || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, stat3Value: e.target.value })}
                    className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-sm font-mono"
                  />
                  <input
                    type="text"
                    value={cmsDraft.stat3Label || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, stat3Label: e.target.value })}
                    className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={cmsDraft.stat3Sublabel || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, stat3Sublabel: e.target.value })}
                    className="w-full min-h-[36px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Ready-to-Move Title</label>
                  <input
                    type="text"
                    value={cmsDraft.readySectionTitle || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, readySectionTitle: e.target.value })}
                    className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Featured Section Title</label>
                  <input
                    type="text"
                    value={cmsDraft.featuredSectionTitle || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, featuredSectionTitle: e.target.value })}
                    className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Pre-Launch Section Title</label>
                  <input
                    type="text"
                    value={cmsDraft.preLaunchSectionTitle || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, preLaunchSectionTitle: e.target.value })}
                    className="w-full min-h-[38px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="glass-card p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#21165C]">
                3. Membership Banner, About Section &amp; Case Studies
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Zero Risk Banner Title</label>
                  <input
                    type="text"
                    value={cmsDraft.zeroRiskTitle || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, zeroRiskTitle: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Membership Page Headline</label>
                  <input
                    type="text"
                    value={cmsDraft.membershipHeadline || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, membershipHeadline: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Zero Risk Bullet Points (one per line)
                </label>
                <textarea
                  rows={3}
                  value={cmsDraft.zeroRiskBulletsText || ''}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, zeroRiskBulletsText: e.target.value })}
                  className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">About Section Heading</label>
                  <input
                    type="text"
                    value={cmsDraft.aboutSectionHeading || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, aboutSectionHeading: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Case Studies Section Title</label>
                  <input
                    type="text"
                    value={cmsDraft.caseStudiesTitle || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, caseStudiesTitle: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">About Us Paragraph</label>
                <textarea
                  rows={3}
                  value={cmsDraft.aboutSummary}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, aboutSummary: e.target.value })}
                  className="w-full rounded-xl border border-[#EAE8F2] bg-white p-3 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4">
                {cmsDraft.aboutImageUrl && (
                  <img
                    src={cmsDraft.aboutImageUrl}
                    alt="About section"
                    className="h-16 w-24 rounded-lg object-cover border border-[#EAE8F2]"
                  />
                )}
                <label className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer">
                  <Upload className="h-4 w-4 text-[#7048E8]" />
                  <span>Upload Custom About Image</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => void handleUploadCmsImage('aboutImageUrl', e.target.files)}
                  />
                </label>
                {cmsDraft.aboutImageUrl && (
                  <button
                    type="button"
                    onClick={() => setCmsDraft({ ...cmsDraft, aboutImageUrl: '' })}
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Reset to Default About Image
                  </button>
                )}
              </div>
            </div>

            <div className="glass-card p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#21165C]">
                4. Contact Info, Footer &amp; UPI Payment QR
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Office Email</label>
                  <input
                    type="email"
                    value={cmsDraft.officeEmail}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, officeEmail: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Office Phone</label>
                  <input
                    type="text"
                    value={cmsDraft.officePhone}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, officePhone: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.whatsappNumber}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, whatsappNumber: e.target.value })}
                    placeholder="9198XXXXXXXX"
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Office Address</label>
                  <input
                    type="text"
                    value={cmsDraft.officeAddress}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, officeAddress: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Footer About Text</label>
                  <input
                    type="text"
                    value={cmsDraft.footerDescription || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, footerDescription: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">Footer Copyright Text</label>
                  <input
                    type="text"
                    value={cmsDraft.footerCopyrightText || ''}
                    onChange={(e) => setCmsDraft({ ...cmsDraft, footerCopyrightText: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                  />
                </div>
              </div>

              {/* Navigation & Auth Button Labels */}
              <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4 space-y-3">
                <div className="text-sm font-bold text-[#21165C]">
                  5. Header Navigation &amp; Auth Button Labels
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(
                    [
                      ['navHomeLabel', 'Home'],
                      ['navProjectsLabel', 'Projects'],
                      ['navInsightsLabel', 'Market Insights'],
                      ['navMembershipLabel', 'Membership'],
                      ['navResourcesLabel', 'Resources'],
                      ['navCorporateLabel', 'Corporate'],
                      ['headerSignInLabel', 'Login Button'],
                      ['headerSignUpLabel', 'Sign Up Button'],
                    ] as const
                  ).map(([field, label]) => (
                    <div key={field}>
                      <label className="block text-[11px] font-semibold text-[#17162B] mb-1">{label}</label>
                      <input
                        type="text"
                        value={cmsDraft[field] || ''}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, [field]: e.target.value })}
                        className="w-full min-h-[38px] rounded-lg border border-[#EAE8F2] bg-white px-2.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* All Website Page Banners */}
              <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4 space-y-3">
                <div className="text-sm font-bold text-[#21165C]">
                  6. Page Banners (Properties, Membership, Developers, Corporate)
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {(
                    [
                      ['properties', 'Properties Catalog Page'],
                      ['membership', 'Membership Page'],
                      ['developers', 'Developers Page'],
                      ['corporate', 'Corporate Buying Page'],
                    ] as const
                  ).map(([pageKey, title]) => {
                    const currentBanner = cmsDraft.pageBanners?.[pageKey] || {
                      eyebrow: '',
                      title: '',
                      subtitle: '',
                    };
                    return (
                      <div key={pageKey} className="rounded-xl border border-[#EAE8F2] bg-white p-3.5 space-y-2">
                        <div className="text-xs font-bold text-[#35208F]">{title}</div>
                        <input
                          type="text"
                          value={currentBanner.eyebrow}
                          onChange={(e) =>
                            setCmsDraft({
                              ...cmsDraft,
                              pageBanners: {
                                ...(cmsDraft.pageBanners || {}),
                                [pageKey]: { ...currentBanner, eyebrow: e.target.value },
                              },
                            })
                          }
                          placeholder="Eyebrow badge (optional override)"
                          className="w-full min-h-[34px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={currentBanner.title}
                          onChange={(e) =>
                            setCmsDraft({
                              ...cmsDraft,
                              pageBanners: {
                                ...(cmsDraft.pageBanners || {}),
                                [pageKey]: { ...currentBanner, title: e.target.value },
                              },
                            })
                          }
                          placeholder="Page Headline"
                          className="w-full min-h-[34px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={currentBanner.subtitle}
                          onChange={(e) =>
                            setCmsDraft({
                              ...cmsDraft,
                              pageBanners: {
                                ...(cmsDraft.pageBanners || {}),
                                [pageKey]: { ...currentBanner, subtitle: e.target.value },
                              },
                            })
                          }
                          placeholder="Page Subtitle"
                          className="w-full min-h-[34px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Per-Route SEO Meta Tags */}
              <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4 space-y-3">
                <div className="text-sm font-bold text-[#21165C]">
                  7. SEO Titles &amp; Meta Descriptions
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {(
                    [
                      ['/', 'Home (/)'],
                      ['/properties', 'Properties (/properties)'],
                      ['/membership', 'Membership (/membership)'],
                      ['/developers', 'Developers (/developers)'],
                      ['/about', 'About (/about)'],
                      ['/contact', 'Contact (/contact)'],
                    ] as const
                  ).map(([routeKey, label]) => {
                    const currentSeo = cmsDraft.seoPages?.[routeKey] || {
                      title: '',
                      description: '',
                    };
                    return (
                      <div key={routeKey} className="rounded-xl border border-[#EAE8F2] bg-white p-3 space-y-2">
                        <div className="text-xs font-bold text-[#35208F]">{label}</div>
                        <input
                          type="text"
                          value={currentSeo.title}
                          onChange={(e) =>
                            setCmsDraft({
                              ...cmsDraft,
                              seoPages: {
                                ...(cmsDraft.seoPages || {}),
                                [routeKey]: { ...currentSeo, title: e.target.value },
                              },
                            })
                          }
                          placeholder="Custom SEO <title> override"
                          className="w-full min-h-[34px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={currentSeo.description}
                          onChange={(e) =>
                            setCmsDraft({
                              ...cmsDraft,
                              seoPages: {
                                ...(cmsDraft.seoPages || {}),
                                [routeKey]: { ...currentSeo, description: e.target.value },
                              },
                            })
                          }
                          placeholder="Custom Meta Description"
                          className="w-full min-h-[34px] rounded-lg border border-[#EAE8F2] px-2.5 text-xs"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* UPI Payment Configuration */}
              <div className="rounded-xl border border-[#7048E8]/25 bg-[#F8F7FF] p-4 space-y-4">
                <div className="text-sm font-bold text-[#21165C]">UPI Payment &amp; QR Code Settings</div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">UPI ID *</label>
                    <input
                      type="text"
                      value={cmsDraft.upiId}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, upiId: e.target.value })}
                      placeholder="yourname@okaxis"
                      className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">Payee / Business Name</label>
                    <input
                      type="text"
                      value={cmsDraft.upiName}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, upiName: e.target.value })}
                      className="w-full min-h-[42px] rounded-xl border border-[#EAE8F2] bg-white px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  {cmsDraft.upiQrUrl && (
                    <img
                      src={cmsDraft.upiQrUrl}
                      alt="Uploaded UPI QR Code"
                      className="h-24 w-24 rounded-xl border border-[#EAE8F2] bg-white object-contain p-1"
                    />
                  )}
                  <div className="space-y-2">
                    <label className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer">
                      <Upload className="h-4 w-4 text-[#7048E8]" />
                      <span>Upload Custom UPI QR Image</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => void handleUploadCmsImage('upiQrUrl', e.target.files)}
                      />
                    </label>
                    {cmsDraft.upiQrUrl && (
                      <button
                        type="button"
                        onClick={() => setCmsDraft({ ...cmsDraft, upiQrUrl: '' })}
                        className="block text-[11px] text-red-600 hover:underline cursor-pointer"
                      >
                        Remove custom QR image (use auto-generated UPI QR)
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleSaveCmsDraft()}
                  disabled={cmsActionBusy !== null}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#7048E8]/35 bg-[#F8F7FF] px-6 py-2.5 text-sm font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Draft Only</span>
                </button>
                <button
                  type="submit"
                  disabled={cmsActionBusy !== null}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-purple-gradient px-7 py-2.5 text-sm font-semibold text-white cursor-pointer shadow-sm"
                >
                  <Save className="h-4 w-4" />
                  <span>{cmsActionBusy === 'publish' ? 'Publishing...' : 'Publish All Changes Live'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Screenshot Preview Modal */}
      {previewScreenshot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#21165C]/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-surface w-full max-w-lg p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#21165C]">
                UPI Payment Screenshot
              </h3>
              <button
                type="button"
                onClick={() => setPreviewScreenshot(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[#F0EDFF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <AuthenticatedScreenshotPreview filename={previewScreenshot} token={adminToken} />
          </div>
        </div>
      )}
    </main>
  );
}
