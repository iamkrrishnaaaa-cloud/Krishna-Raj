import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  LogOut,
  ShieldCheck,
  User,
  XCircle,
  ArrowRight,
  Building2,
  Crown,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { MembershipPaymentOrder } from '../types';

interface AccountEnquiryItem {
  leadId: string;
  preferredProject: string;
  preferredLocation: string;
  budget: string;
  qualificationStatus: string;
  followUpStatus: string;
  createdAt: string;
}

export function AccountPage() {
  useDocumentTitle(
    'My Account – Property Group Buying',
    'View your registered profile, membership verification status, enquiries, and shortlisted residences.'
  );

  const {
    currentUser,
    authToken,
    openAuthModal,
    signOutUser,
    favorites,
    properties,
    isPremiumMember,
    membershipStatus,
    activeMembershipOrder,
    refreshMembershipStatus,
  } = useAppContext();
  const [memberships, setMemberships] = useState<MembershipPaymentOrder[]>([]);
  const [enquiries, setEnquiries] = useState<AccountEnquiryItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authToken) return;
    let active = true;
    setLoading(true);
    void refreshMembershipStatus();
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.ok) return;
        setMemberships(Array.isArray(data.memberships) ? data.memberships : []);
        setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authToken, refreshMembershipStatus]);

  const savedProperties = properties.filter((p) => favorites.includes(p.id));
  const feeLabel = SITE_CONFIG.membership.illustrativeFeeLabel;

  if (!currentUser || !authToken) {
    return (
      <main className="py-16 lg:py-24 bg-[#F8F7FF] min-h-[70vh]">
        <div className="mx-auto max-w-xl px-4">
          <div className="glass-card p-8 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0EDFF] text-[#35208F]">
              <User className="h-7 w-7" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
              Customer Member Portal
            </h1>
            <p className="text-sm text-[#666579]">
              Sign in or create an account to track your membership status, group buying enquiries, and shortlisted properties.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="min-h-[44px] rounded-xl bg-purple-gradient px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="min-h-[44px] rounded-xl border border-[#35208F]/25 bg-white px-6 py-2.5 text-sm font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const resolvedOrder = activeMembershipOrder || memberships.find((m) => m.status === 'approved');
  const activatedDate =
    resolvedOrder?.activatedAt || currentUser.membershipActivatedAt || resolvedOrder?.reviewedAt;

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF] min-h-[75vh]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="glass-card p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7048E8]">
              Verified Customer Account
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#21165C]">
              Welcome, {currentUser.fullName}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#666579]">
              {currentUser.email}
              {currentUser.phone ? ` · ${currentUser.phone}` : ''} · {currentUser.city}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/membership#payment-gateway"
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-purple-gradient px-4 py-2 text-xs font-semibold text-white"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{isPremiumMember ? 'Membership Details' : `Join Membership (${feeLabel})`}</span>
            </Link>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="min-h-[42px] inline-flex items-center gap-2 rounded-xl border border-[#EAE8F2] bg-white px-4 py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Dedicated Membership Status Banner */}
        <section
          className={`rounded-2xl border p-6 shadow-2xs flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${
            isPremiumMember
              ? 'border-emerald-200 bg-gradient-to-r from-emerald-50 to-white'
              : membershipStatus === 'pending'
                ? 'border-amber-200 bg-gradient-to-r from-amber-50 to-white'
                : 'border-[#7048E8]/25 bg-gradient-to-r from-[#21165C] via-[#35208F] to-[#4F32C8] text-white'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                isPremiumMember
                  ? 'bg-emerald-600 text-white'
                  : membershipStatus === 'pending'
                    ? 'bg-amber-500 text-white'
                    : 'bg-white/15 text-white'
              }`}
            >
              {isPremiumMember ? (
                <Crown className="h-6 w-6" />
              ) : membershipStatus === 'pending' ? (
                <Clock className="h-6 w-6" />
              ) : (
                <ShieldCheck className="h-6 w-6" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    isPremiumMember
                      ? 'text-emerald-700'
                      : membershipStatus === 'pending'
                        ? 'text-amber-700'
                        : 'text-[#C4B5FD]'
                  }`}
                >
                  Membership Status
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isPremiumMember
                      ? 'bg-emerald-100 text-emerald-800'
                      : membershipStatus === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-white/15 text-white'
                  }`}
                >
                  {isPremiumMember
                    ? 'Active – Premium Member'
                    : membershipStatus === 'pending'
                      ? 'Pending Verification'
                      : 'Not Activated'}
                </span>
              </div>
              <h2
                className={`mt-1 font-display text-lg sm:text-xl font-bold ${
                  isPremiumMember || membershipStatus === 'pending' ? 'text-[#21165C]' : 'text-white'
                }`}
              >
                {isPremiumMember
                  ? resolvedOrder?.planLabel || `Premium Group Joining Membership (${feeLabel} INR)`
                  : membershipStatus === 'pending'
                    ? 'Your Membership Payment Is Under Verification'
                    : `Activate Premium Group Joining Membership — ${feeLabel} (One-Time Payment)`}
              </h2>
              <p
                className={`mt-1 text-xs ${
                  isPremiumMember || membershipStatus === 'pending' ? 'text-[#666579]' : 'text-[#E6DFFF]/90'
                }`}
              >
                {isPremiumMember
                  ? `Order ${resolvedOrder?.orderId || currentUser.membershipOrderId || 'Verified'}${
                      resolvedOrder?.gatewayPaymentId ? ` · Payment ID: ${resolvedOrder.gatewayPaymentId}` : ''
                    }${activatedDate ? ` · Activated ${new Date(activatedDate).toLocaleDateString('en-IN')}` : ''}`
                  : membershipStatus === 'pending'
                    ? 'Once approved, your priority group buying benefits will unlock automatically.'
                    : 'Get priority cohort access, master plan audits, and instant activation via our online payment gateway.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            {isPremiumMember ? (
              <Link
                to="/properties"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <span>Browse Group Projects</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/membership#payment-gateway"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#21165C] hover:bg-[#F0EDFF]"
                >
                  <span>{membershipStatus === 'pending' ? 'Pay Online Instead' : `Join Now (${feeLabel})`}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/membership#benefits"
                  className={`inline-flex items-center rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                    membershipStatus === 'pending'
                      ? 'border-[#35208F]/25 text-[#35208F] bg-white'
                      : 'border-white/30 text-white hover:bg-white/10'
                  }`}
                >
                  View Benefits
                </Link>
              </>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Membership Payments */}
          <section className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#21165C]">
                Membership Payments
              </h2>
              <Link
                to="/membership#payment-gateway"
                className="text-xs font-semibold text-[#7048E8] hover:underline"
              >
                {isPremiumMember ? 'View Plan →' : `Join (${feeLabel}) →`}
              </Link>
            </div>
            {loading ? (
              <p className="text-xs text-[#666579]">Loading membership records...</p>
            ) : memberships.length === 0 ? (
              <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4 text-xs text-[#666579]">
                No membership submissions found for {currentUser.email}. Visit the Membership page to activate your {feeLabel} INR Premium Membership online.
              </div>
            ) : (
              <div className="space-y-3">
                {memberships.map((m) => (
                  <div
                    key={m.orderId}
                    className="rounded-xl border border-[#EAE8F2] bg-white p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#21165C]">{m.planLabel}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          m.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : m.status === 'rejected'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {m.status === 'approved' && <CheckCircle2 className="h-3 w-3" />}
                        {m.status === 'rejected' && <XCircle className="h-3 w-3" />}
                        {m.status === 'pending' && <Clock className="h-3 w-3" />}
                        <span>
                          {m.status === 'approved'
                            ? 'Active / Approved'
                            : m.status === 'rejected'
                              ? 'Rejected'
                              : 'Pending Verification'}
                        </span>
                      </span>
                    </div>
                    <div className="text-xs text-[#666579]">
                      Order: <span className="font-mono text-[#17162B]">{m.orderId}</span> ·{' '}
                      {m.gatewayPaymentId ? (
                        <>
                          Payment ID: <span className="font-mono text-[#17162B]">{m.gatewayPaymentId}</span>
                        </>
                      ) : (
                        <>
                          UTR: <span className="font-mono text-[#17162B]">{m.transactionId || 'N/A'}</span>
                        </>
                      )}
                      {m.paymentMethod === 'online_gateway' && (
                        <span className="ml-2 rounded bg-[#F0EDFF] px-1.5 py-0.5 text-[10px] font-semibold text-[#35208F]">
                          {m.paymentChannel || 'Online Gateway'}
                        </span>
                      )}
                    </div>
                    {m.adminNote && (
                      <div className="text-xs text-[#35208F] bg-[#F7F5FF] rounded-lg px-2.5 py-1.5">
                        Note: {m.adminNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Group Buying Enquiries */}
          <section className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#21165C]">
                Your Enquiries ({enquiries.length})
              </h2>
              <Link
                to="/group-buying"
                className="text-xs font-semibold text-[#7048E8] hover:underline"
              >
                New Enquiry →
              </Link>
            </div>
            {loading ? (
              <p className="text-xs text-[#666579]">Loading enquiries...</p>
            ) : enquiries.length === 0 ? (
              <div className="rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] p-4 text-xs text-[#666579]">
                You haven&apos;t submitted any enquiries while signed in yet.
              </div>
            ) : (
              <div className="space-y-3">
                {enquiries.map((lead) => (
                  <div
                    key={lead.leadId}
                    className="rounded-xl border border-[#EAE8F2] bg-white p-4 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[#21165C]">
                        {lead.preferredProject}
                      </span>
                      <span className="rounded-full bg-[#F0EDFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#35208F]">
                        {lead.followUpStatus}
                      </span>
                    </div>
                    <div className="text-xs text-[#666579]">
                      {lead.preferredLocation} · {lead.budget} · Ref: {lead.leadId}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Saved Shortlist */}
        <section className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#21165C]">
              Shortlisted Properties ({savedProperties.length})
            </h2>
            <Link
              to="/properties"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7048E8] hover:underline"
            >
              <span>Browse All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {savedProperties.length === 0 ? (
            <p className="text-xs text-[#666579]">
              Tap the heart icon on any property card to save it here.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {savedProperties.map((prop) => (
                <Link
                  key={prop.id}
                  to={`/properties/${prop.slug}`}
                  className="flex items-center gap-3 rounded-xl border border-[#EAE8F2] bg-white p-3 hover:border-[#7048E8]/50 transition-colors"
                >
                  <Building2 className="h-5 w-5 text-[#7048E8] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#21165C] truncate">
                      {prop.name}
                    </div>
                    <div className="text-xs text-[#666579] truncate">
                      {prop.location} · {prop.startingPriceLabel}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
