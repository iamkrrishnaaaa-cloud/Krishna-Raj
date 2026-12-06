import React, { useState } from 'react';
import { Building2, CheckCircle2, Users, ShieldCheck, AlertCircle } from 'lucide-react';
import { EMICalculatorWidget } from '../components/common/EMICalculatorWidget';
import { SITE_CONFIG } from '../config/siteConfig';
import { storageService } from '../services/storageService';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function CorporatePage() {
  useDocumentTitle(
    'Corporate Homebuying Circles',
    'Organize employee and alumni residential group-buying cohorts with dedicated master plan due diligence and developer negotiation.'
  );

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [groupSize, setGroupSize] = useState('5–10 Employees');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (companyName.trim().length < 2 || contactPerson.trim().length < 2) {
      setError('Please enter your organization and contact name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid corporate email address.');
      return;
    }
    if (!/^[+\d\s-]{8,16}$/.test(phone.trim())) {
      setError('Please enter a valid contact number.');
      return;
    }

    storageService.saveEnquiry({
      fullName: `${contactPerson.trim()} (${companyName.trim()})`,
      phone: phone.trim(),
      email: email.trim(),
      projectInterest: `Corporate Circle — ${groupSize}`,
      message: notes.trim() || 'Corporate group homebuying briefing request',
      type: 'corporate',
    });
    setSubmitted(true);
    setCompanyName('');
    setContactPerson('');
    setEmail('');
    setPhone('');
    setNotes('');
  };

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
              Corporate &amp; Institutional Circles
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B] leading-tight">
              Empower Employees to Buy Homes Together
            </h1>
            <p className="text-base leading-relaxed text-[#17251F]/80">
              Colleagues working in the same technology park or corporate campus already share commute corridors. By forming an internal cohort of 3–7+ buyers, employees unlock collective developer negotiation while retaining complete individual ownership.
            </p>

            <div className="space-y-4 pt-2">
              {[
                {
                  icon: Users,
                  title: 'Zero Co-Ownership Complexity',
                  desc: 'Each employee selects their own unit, loan provider, and registration schedule directly with the builder.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Master Plan & RERA Pre-Screening',
                  desc: 'We present comparative corridor briefs, setback audits, and infrastructure checklists during an on-site or virtual briefing.',
                },
                {
                  icon: Building2,
                  title: 'Dedicated Relationship Desk',
                  desc: 'Coordinated weekend site visits and consolidated commercial proposals without individual broker spam.',
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3.5 rounded-xl border border-[#073D2B]/12 bg-white p-5">
                  <item.icon className="h-5 w-5 shrink-0 text-[#16845B] mt-0.5" />
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#073D2B]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#17251F]/75">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#073D2B]/15 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="font-serif text-2xl font-semibold text-[#073D2B]">
                Request a Corporate Briefing
              </h2>
              <p className="mt-1 text-sm text-[#17251F]/70">
                For HR teams, employee welfare associations, or colleague groups exploring a residential corridor together.
              </p>

              {submitted ? (
                <div className="mt-6 rounded-xl border border-[#16845B]/25 bg-[#F7F6EF] p-5 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-[#073D2B]">
                    <CheckCircle2 className="h-5 w-5 text-[#16845B]" />
                    <span>Corporate Briefing Request Saved Locally (Demo)</span>
                  </div>
                  <p className="text-sm text-[#17251F]/75">
                    Your enquiry has been stored in local demo storage. Connect a backend CRM endpoint for live corporate outreach.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  {error && (
                    <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-[#17251F] mb-1">
                      Organization / Company Name *
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Horizon Tech Systems"
                      className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#17251F] mb-1">
                        Contact Person *
                      </label>
                      <input
                        type="text"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder="Full name"
                        className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17251F] mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#17251F] mb-1">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17251F] mb-1">
                        Estimated Interested Colleagues
                      </label>
                      <select
                        value={groupSize}
                        onChange={(e) => setGroupSize(e.target.value)}
                        className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                      >
                        <option value="3–5 Employees">3–5 Employees</option>
                        <option value="5–10 Employees">5–10 Employees</option>
                        <option value="10+ Employees">10+ Employees</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17251F] mb-1">
                      Preferred Corridor / Notes
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Noida Expressway, Gurugram, or timeline..."
                      className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#073D2B] py-3 text-sm font-semibold text-white hover:bg-[#052F23] cursor-pointer"
                  >
                    Submit Corporate Enquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function MembershipPage() {
  useDocumentTitle(
    'Membership – Collective Homebuying Access',
    'Join Property Group Buying membership for master plan audit support, active buyer group priority, and advisory guidance.'
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Noida');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^[+\d\s-]{8,16}$/.test(phone.trim())) {
      setError('Please enter a valid phone number.');
      return;
    }

    storageService.saveMembershipInterest({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city,
      plan: `Reference Plan (${SITE_CONFIG.membership.illustrativeFeeLabel})`,
    });
    setSubmitted(true);
    setFullName('');
    setEmail('');
    setPhone('');
  };

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
            Buyer Membership
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B]">
            Transparent Membership. Buyer-First Support.
          </h1>
          <p className="mt-3 text-base text-[#17251F]/75">
            Modeled on our reference membership overview. Active billing and payment gateway flows are connected prior to commercial launch.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 rounded-2xl bg-[#073D2B] p-8 text-white shadow-lg">
            <div className="text-xs font-semibold text-[#C7A45B] uppercase">
              Reference Access Tier
            </div>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-mono text-4xl font-bold text-white tabular-nums">
                {SITE_CONFIG.membership.illustrativeFeeLabel}
              </span>
              <span className="text-xs text-white/75">
                {SITE_CONFIG.membership.feeFrequencyNote}
              </span>
            </div>

            <ul className="mt-6 space-y-3.5 text-sm text-white/85">
              {[
                'Priority matching into active 3–7 buyer project groups',
                'Sanctioned master plan & setback audit briefing before booking',
                'Dedicated relationship manager coordination for site visits',
                'Transparent written breakdown of group terms & brokerage pass-back',
                'Zero pressure to purchase—walk away freely if terms do not fit',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C7A45B] mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#073D2B]/15 bg-white p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-[#073D2B]">
              Register Membership Interest
            </h2>
            <p className="mt-1 text-xs text-[#17251F]/65">
              Demo registration saves locally. No payment is collected in this preview environment.
            </p>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-[#16845B]/25 bg-[#F7F6EF] p-5 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-[#073D2B]">
                  <CheckCircle2 className="h-5 w-5 text-[#16845B]" />
                  <span>Membership Interest Saved Locally (Demo)</span>
                </div>
                <p className="text-sm text-[#17251F]/75">
                  Thank you! Your demo profile is recorded in localStorage. Connect a payment &amp; CRM backend for live onboarding.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {error && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#17251F] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17251F] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#17251F] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17251F] mb-1">
                      Target City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-lg border border-[#073D2B]/20 px-3.5 py-2.5 text-sm"
                    >
                      <option value="Noida">Noida</option>
                      <option value="Gurugram">Gurugram</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Yamuna Expressway">Yamuna Expressway</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#073D2B] py-3 text-sm font-semibold text-white hover:bg-[#052F23] cursor-pointer"
                >
                  Save Membership Request (Demo)
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export function EMICalculatorPage() {
  useDocumentTitle(
    'Home Loan EMI Calculator',
    'Calculate monthly home loan EMI, total interest payable, and principal breakdown from ₹1 Lakh to ₹13 Crore.'
  );

  return (
    <main className="py-12 lg:py-16 bg-[#F7F6EF] min-h-[75vh]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
            Financial Planning Tool
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#073D2B]">
            EMI Calculator
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#17251F]/75">
            Plan your home purchase budget accurately before joining a 3–7 buyer collective circle.
          </p>
        </div>

        <EMICalculatorWidget />

        <div className="rounded-xl border border-[#073D2B]/12 bg-white p-6 text-xs leading-relaxed text-[#17251F]/75">
          <strong className="text-[#073D2B]">Formula Reference:</strong> Standard reducing-balance EMI = P × R × (1+R)^N / ((1+R)^N − 1), where P is principal loan amount, R is monthly interest rate, and N is total monthly instalments. Figures are illustrative estimates; actual bank sanction terms vary.
        </div>
      </div>
    </main>
  );
}
