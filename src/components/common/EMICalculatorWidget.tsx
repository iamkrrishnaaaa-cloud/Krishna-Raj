import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { SITE_CONFIG } from '../../config/siteConfig';

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

function formatLakhsCr(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  return `₹${(amount / 100000).toFixed(2)} Lacs`;
}

const MIN_LOAN = 100000; // ₹1 Lac
const MAX_LOAN = 130000000; // ₹13 Cr
const MIN_RATE = 1;
const MAX_RATE = 30;
const MIN_TENURE = 1;
const MAX_TENURE = 30;

const LOAN_PRESETS = [
  { label: '₹80 Lacs', value: 8000000 },
  { label: '₹1.5 Cr', value: 15000000 },
  { label: '₹3 Cr', value: 30000000 },
  { label: '₹5 Cr', value: 50000000 },
];

export function EMICalculatorWidget({ compactHeading = false }: { compactHeading?: boolean }) {
  const [loanAmount, setLoanAmount] = useState(8000000); // ₹80.00 Lacs default
  const [interestRate, setInterestRate] = useState(6.75); // 6.75% default
  const [tenureYears, setTenureYears] = useState(20); // 20 Years default

  const isModified = loanAmount !== 8000000 || interestRate !== 6.75 || tenureYears !== 20;

  const handleReset = () => {
    setLoanAmount(8000000);
    setInterestRate(6.75);
    setTenureYears(20);
  };

  const { emi, totalInterest, totalPayment, principalPct } = useMemo(() => {
    const P = loanAmount;
    const R = interestRate / 12 / 100;
    const N = tenureYears * 12;

    if (R === 0) {
      const monthly = P / N;
      return {
        emi: monthly,
        totalInterest: 0,
        totalPayment: P,
        principalPct: 100,
      };
    }

    const factor = Math.pow(1 + R, N);
    const monthlyEmi = (P * R * factor) / (factor - 1);
    const totalPay = monthlyEmi * N;
    const totInt = Math.max(0, totalPay - P);

    return {
      emi: monthlyEmi,
      totalInterest: totInt,
      totalPayment: totalPay,
      principalPct: (P / totalPay) * 100,
    };
  }, [loanAmount, interestRate, tenureYears]);

  const homeContext = useMemo(() => {
    if (loanAmount <= 15000000) {
      return {
        image: SITE_CONFIG.images.hero,
        tier: 'Premium 3 BHK Group Inventory',
        subtitle: 'Typical 3 BHK residential apartments across Noida & NCR corridors.',
        to: '/properties?propertyType=3+BHK',
      };
    }
    if (loanAmount <= 40000000) {
      return {
        image: SITE_CONFIG.images.skylineResidences,
        tier: 'Luxury 4 BHK & Corner Residences',
        subtitle: 'Spacious family residences eligible for 3–7 buyer collective savings.',
        to: '/properties?propertyType=4+BHK',
      };
    }
    return {
      image: SITE_CONFIG.images.penthouseInterior,
      tier: 'Flagship Sky Suites & Penthouses',
      subtitle: 'Ultra-luxury residences along Noida Expressway & Gurugram.',
      to: '/properties?propertyType=5+BHK',
    };
  }, [loanAmount]);

  const loanFillPct = ((loanAmount - MIN_LOAN) / (MAX_LOAN - MIN_LOAN)) * 100;
  const rateFillPct = ((interestRate - MIN_RATE) / (MAX_RATE - MIN_RATE)) * 100;
  const tenureFillPct = ((tenureYears - MIN_TENURE) / (MAX_TENURE - MIN_TENURE)) * 100;

  const sliderStyle = (pct: number) => ({
    background: `linear-gradient(to right, #16845B 0%, #16845B ${pct}%, #E5E7EB ${pct}%, #E5E7EB 100%)`,
  });

  const arcValue = Math.max(4, Math.min(100, principalPct));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="space-y-6"
    >
      {compactHeading && (
        <div className="text-center">
          <p className="text-xs font-semibold tracking-wider text-[#16845B] uppercase">
            Financial Planning Tool
          </p>
          <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#073D2B]">
            EMI Calculator
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#17251F]/70">
            Estimate monthly home loan payments alongside your group-buying home tier.
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-[#073D2B]/12 bg-white p-6 sm:p-10 shadow-[0_10px_36px_rgba(7,61,43,0.07)]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left: Interactive Range Sliders + Quick Presets */}
          <div className="space-y-6 lg:col-span-6">
            {/* Quick Loan Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-[#17251F]/60 uppercase tracking-wider mr-1">
                Quick Select:
              </span>
              {LOAN_PRESETS.map((preset) => (
                <motion.button
                  key={preset.value}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setLoanAmount(preset.value)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    loanAmount === preset.value
                      ? 'bg-[#073D2B] text-[#E8C56E]'
                      : 'border border-[#073D2B]/15 bg-[#F7F6EF] text-[#073D2B] hover:border-[#073D2B]/40'
                  }`}
                >
                  {preset.label}
                </motion.button>
              ))}
            </div>

            {/* Loan Amount: ₹1 Lac to ₹13 Cr */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <label htmlFor="emi-loan-amount" className="text-sm font-medium text-[#17251F]/80">
                  Loan Amount
                </label>
                <span className="font-mono text-base font-bold text-[#073D2B] tabular-nums">
                  {formatLakhsCr(loanAmount)}
                </span>
              </div>
              <input
                id="emi-loan-amount"
                type="range"
                min={MIN_LOAN}
                max={MAX_LOAN}
                step={100000}
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                style={sliderStyle(loanFillPct)}
                className="emi-range-slider w-full cursor-pointer"
              />
              <div className="mt-2 flex justify-between text-xs text-[#17251F]/50 tabular-nums">
                <span>₹1 Lac</span>
                <span>₹13 Cr</span>
              </div>
            </div>

            {/* Interest Rate: 1% to 30% */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <label htmlFor="emi-interest-rate" className="text-sm font-medium text-[#17251F]/80">
                  Interest Rate (% P.A.)
                </label>
                <span className="font-mono text-base font-bold text-[#073D2B] tabular-nums">
                  {interestRate.toFixed(2)}%
                </span>
              </div>
              <input
                id="emi-interest-rate"
                type="range"
                min={MIN_RATE}
                max={MAX_RATE}
                step={0.05}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                style={sliderStyle(rateFillPct)}
                className="emi-range-slider w-full cursor-pointer"
              />
              <div className="mt-2 flex justify-between text-xs text-[#17251F]/50 tabular-nums">
                <span>1%</span>
                <span>30%</span>
              </div>
            </div>

            {/* Loan Tenure: 1 Year to 30 Years */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <label htmlFor="emi-tenure" className="text-sm font-medium text-[#17251F]/80">
                  Loan Tenure
                </label>
                <span className="font-mono text-base font-bold text-[#073D2B] tabular-nums">
                  {tenureYears} {tenureYears === 1 ? 'Year' : 'Years'}
                </span>
              </div>
              <input
                id="emi-tenure"
                type="range"
                min={MIN_TENURE}
                max={MAX_TENURE}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                style={sliderStyle(tenureFillPct)}
                className="emi-range-slider w-full cursor-pointer"
              />
              <div className="mt-2 flex justify-between text-xs text-[#17251F]/50 tabular-nums">
                <span>1 Year</span>
                <span>30 Years</span>
              </div>
            </div>

            {isModified && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#073D2B]/20 px-3.5 py-1.5 text-xs font-semibold text-[#073D2B] hover:bg-[#F7F6EF] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Defaults</span>
                </button>
              </div>
            )}
          </div>

          {/* Right: Animated Semi-Circular Arc Gauge + Breakdown + Relevant Home Preview */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="relative w-full max-w-[300px]">
              <svg viewBox="0 0 280 165" className="w-full overflow-visible" aria-hidden="true">
                {/* Base Grey Semi-Circle Arc */}
                <path
                  d="M 30 142 A 110 110 0 0 1 250 142"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="18"
                  strokeLinecap="round"
                  pathLength={100}
                />
                {/* Animated Emerald Semi-Circle Arc */}
                <motion.path
                  d="M 30 142 A 110 110 0 0 1 250 142"
                  fill="none"
                  stroke="#16845B"
                  strokeWidth="18"
                  strokeLinecap="round"
                  pathLength={100}
                  initial={{ strokeDasharray: '0 100' }}
                  animate={{ strokeDasharray: `${arcValue} 100` }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                />
              </svg>

              {/* Center Monthly Home EMI Readout */}
              <div className="absolute inset-x-0 bottom-3 flex flex-col items-center text-center">
                <span className="text-xs font-medium text-[#17251F]/60">Your Monthly Home EMI</span>
                <motion.span
                  key={Math.round(emi)}
                  initial={{ opacity: 0.7, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className="mt-1 font-mono text-3xl sm:text-[2.15rem] font-extrabold tracking-tight text-[#073D2B] tabular-nums"
                >
                  {formatINR(emi)}
                </motion.span>
              </div>
            </div>

            {/* Bottom 3-Column Financial Totals */}
            <div className="mt-7 grid w-full grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#073D2B]/10 pt-5 text-center sm:text-left">
              <div>
                <span className="block text-xs text-[#17251F]/65">Interest Amount</span>
                <span className="mt-1 block font-mono text-base sm:text-lg font-bold text-[#B8892D] tabular-nums">
                  {formatINR(totalInterest)}
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#17251F]/65">Principal Amount</span>
                <span className="mt-1 block font-mono text-base sm:text-lg font-bold text-[#16845B] tabular-nums">
                  {formatINR(loanAmount)}
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#17251F]/65">Total Payable Amount</span>
                <span className="mt-1 block font-mono text-base sm:text-lg font-bold text-[#073D2B] tabular-nums">
                  {formatINR(totalPayment)}
                </span>
              </div>
            </div>

            {/* Relative Architectural Home Showcase paired to selected Loan Range */}
            <motion.div
              key={homeContext.tier}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-6 w-full overflow-hidden rounded-2xl border border-[#073D2B]/12 bg-[#F7F6EF] p-3 sm:p-3.5 flex flex-col sm:flex-row items-center gap-3.5"
            >
              <div className="h-24 w-full sm:h-20 sm:w-32 shrink-0 overflow-hidden rounded-xl border border-[#C7A45B]/40">
                <img
                  src={homeContext.image}
                  alt={homeContext.tier}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
              <div className="flex-1 min-w-0 text-center sm:text-left">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#16845B]">
                  Matching Home Segment
                </div>
                <div className="font-serif text-sm sm:text-base font-semibold text-[#073D2B] truncate">
                  {homeContext.tier}
                </div>
                <p className="mt-0.5 text-xs text-[#17251F]/70 line-clamp-1">
                  {homeContext.subtitle}
                </p>
              </div>
              <Link
                to={homeContext.to}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#073D2B] px-4 py-2 text-xs font-semibold text-[#E8C56E] hover:bg-[#052F23] transition-colors whitespace-nowrap"
              >
                <span>Browse</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
