import React from 'react';

export interface DeveloperLogoProps {
  developerId?: string;
  developerName?: string;
  shortCode?: string;
  logoUrl?: string;
  variant?: 'marquee' | 'emblem' | 'badge';
  className?: string;
}

function isSafeLogo(url?: string): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/api/media/') || trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    return !trimmed.includes('..');
  }
  return /^https?:\/\//i.test(trimmed);
}

type BrandKey =
  | 'yeida'
  | 'ace'
  | 'noida'
  | 'm3m'
  | 'gaurs'
  | 'eldeco'
  | 'godrej'
  | 'daonax'
  | 'prateek'
  | 'county'
  | 'prestige'
  | 'delhi-urban';

interface BrandSpec {
  key: BrandKey;
  markText: string;
  wordmark: string;
  sublabel: string;
  accentColor: string;
  secondaryColor: string;
}

function resolveBrand(developerId?: string, developerName?: string, shortCode?: string): BrandSpec {
  const combined = `${developerId || ''} ${developerName || ''} ${shortCode || ''}`.toLowerCase();

  if (combined.includes('daonax')) {
    return {
      key: 'daonax',
      markText: 'DA',
      wordmark: 'DAONAX',
      sublabel: 'RESIDENCES',
      accentColor: '#35208F',
      secondaryColor: '#7048E8',
    };
  }
  if (combined.includes('prateek')) {
    return {
      key: 'prateek',
      markText: 'PG',
      wordmark: 'PRATEEK',
      sublabel: 'GROUP',
      accentColor: '#21165C',
      secondaryColor: '#7048E8',
    };
  }
  if (combined.includes('county')) {
    return {
      key: 'county',
      markText: 'CG',
      wordmark: 'COUNTY',
      sublabel: 'GROUP',
      accentColor: '#35208F',
      secondaryColor: '#6846E8',
    };
  }
  if (combined.includes('prestige')) {
    return {
      key: 'prestige',
      markText: 'PR',
      wordmark: 'PRESTIGE',
      sublabel: 'GROUP',
      accentColor: '#21165C',
      secondaryColor: '#7048E8',
    };
  }
  if (combined.includes('delhi urban')) {
    return {
      key: 'delhi-urban',
      markText: 'DU',
      wordmark: 'DELHI URBAN',
      sublabel: 'COLLECTIVE',
      accentColor: '#21165C',
      secondaryColor: '#7048E8',
    };
  }
  if (combined.includes('yeida')) {
    return {
      key: 'yeida',
      markText: 'YEIDA',
      wordmark: 'YEIDA',
      sublabel: 'CORRIDOR',
      accentColor: '#21165C',
      secondaryColor: '#7048E8',
    };
  }
  if (combined.includes('ace')) {
    return {
      key: 'ace',
      markText: 'ACE',
      wordmark: 'ACE',
      sublabel: 'GROUP',
      accentColor: '#35208F',
      secondaryColor: '#7048E8',
    };
  }
  if (combined.includes('m3m')) {
    return {
      key: 'm3m',
      markText: 'M3M',
      wordmark: 'M3M',
      sublabel: 'LUXURY',
      accentColor: '#21165C',
      secondaryColor: '#5635C6',
    };
  }
  if (combined.includes('gaurs')) {
    return {
      key: 'gaurs',
      markText: 'GAURS',
      wordmark: 'GAURS',
      sublabel: 'TOWNSHIPS',
      accentColor: '#35208F',
      secondaryColor: '#7048E8',
    };
  }
  if (combined.includes('eldeco')) {
    return {
      key: 'eldeco',
      markText: 'ELDECO',
      wordmark: 'ELDECO',
      sublabel: 'ESTATES',
      accentColor: '#21165C',
      secondaryColor: '#6846E8',
    };
  }
  if (combined.includes('godrej')) {
    return {
      key: 'godrej',
      markText: 'GODREJ',
      wordmark: 'GODREJ',
      sublabel: 'PROPERTIES',
      accentColor: '#35208F',
      secondaryColor: '#7048E8',
    };
  }
  return {
    key: 'noida',
    markText: 'NOIDA',
    wordmark: 'NOIDA',
    sublabel: 'AUTHORITY',
    accentColor: '#21165C',
    secondaryColor: '#7048E8',
  };
}

function BrandVectorGlyph({ spec, size = 32 }: { spec: BrandSpec; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={`grad-${spec.key}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={spec.secondaryColor} />
          <stop offset="100%" stopColor={spec.accentColor} />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#grad-${spec.key})`} />
      <rect
        x="1.25"
        y="1.25"
        width="37.5"
        height="37.5"
        rx="10"
        stroke="rgba(230,223,255,0.45)"
        strokeWidth="1"
      />
      {spec.key === 'm3m' && (
        <g stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 27V13L15 21L20 13L25 21L31 13V27" />
          <path d="M13 30.5H27" stroke="#E6DFFF" strokeWidth="1.6" />
        </g>
      )}
      {spec.key === 'ace' && (
        <g stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 28L20 10L29 28" />
          <path d="M14.5 22H25.5" />
          <path d="M16 11L20 7.5L24 11" stroke="#E6DFFF" strokeWidth="1.6" />
        </g>
      )}
      {spec.key === 'yeida' && (
        <g stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 28H31" />
          <path d="M12 28V18C12 13.8 15.5 11 20 11C24.5 11 28 13.8 28 18V28" />
          <path d="M16.5 28V20H23.5V28" stroke="#E6DFFF" />
          <path d="M20 11V28" stroke="#E6DFFF" strokeOpacity="0.6" strokeWidth="1.3" />
        </g>
      )}
      {spec.key === 'noida' && (
        <g stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="10" y="15" width="7" height="14" rx="1" />
          <rect x="17" y="10" width="7" height="19" rx="1" fill="rgba(255,255,255,0.14)" />
          <rect x="24" y="17" width="6" height="12" rx="1" />
          <path d="M8 29H32" stroke="#E6DFFF" />
        </g>
      )}
      {spec.key === 'gaurs' && (
        <g stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M27.5 15.5A9 9 0 1 0 28 24H21.5V20.5H29" />
          <path d="M16 11L20 8L24 11" stroke="#E6DFFF" strokeWidth="1.6" />
        </g>
      )}
      {spec.key === 'eldeco' && (
        <g stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 12H27" />
          <path d="M12 20H24" />
          <path d="M12 28H27" />
          <path d="M12 12V28" />
          <path d="M28 15V25" stroke="#E6DFFF" strokeWidth="1.6" />
        </g>
      )}
      {spec.key === 'godrej' && (
        <g stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 27C11 18 14 12 20 10C26 12 29 18 29 27" />
          <path d="M15 27V18L20 14.5L25 18V27" stroke="#E6DFFF" />
          <path d="M9 28.5H31" />
        </g>
      )}
      {(spec.key === 'daonax' ||
        spec.key === 'prateek' ||
        spec.key === 'county' ||
        spec.key === 'prestige' ||
        spec.key === 'delhi-urban') && (
        <g stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 28V14L20 9L29 14V28" />
          <path d="M16 28V19H24V28" stroke="#E6DFFF" />
          <path d="M8.5 28.5H31.5" />
        </g>
      )}
    </svg>
  );
}

export function DeveloperLogo({
  developerId,
  developerName,
  shortCode,
  logoUrl,
  variant = 'badge',
  className = '',
}: DeveloperLogoProps) {
  const spec = resolveBrand(developerId, developerName, shortCode);
  const hasCustomLogo = isSafeLogo(logoUrl);

  if (variant === 'emblem') {
    return (
      <div
        className={`relative flex h-24 w-24 sm:h-28 sm:w-28 flex-col items-center justify-center rounded-2xl border border-[#E6DFFF] bg-white/85 p-3 shadow-[0_14px_34px_-16px_rgba(53,32,143,0.28)] backdrop-blur-md transition-all duration-200 group-hover:-translate-y-1 group-hover:border-[#7048E8]/60 group-hover:shadow-[0_18px_40px_-14px_rgba(112,72,232,0.34)] ${className}`}
      >
        {hasCustomLogo ? (
          <img
            src={logoUrl}
            alt={developerName || spec.wordmark}
            className="h-10 w-16 rounded-lg object-contain"
          />
        ) : (
          <BrandVectorGlyph spec={spec} size={40} />
        )}
        <span className="mt-2 font-display text-xs sm:text-[13px] font-extrabold tracking-wide text-[#21165C] leading-none text-center truncate max-w-full">
          {shortCode || spec.wordmark}
        </span>
        <span className="mt-0.5 text-[8.5px] font-semibold tracking-widest text-[#7048E8] uppercase leading-none">
          {spec.sublabel}
        </span>
      </div>
    );
  }

  if (variant === 'marquee') {
    return (
      <div
        className={`flex min-w-[178px] items-center gap-3 rounded-xl border border-[#EAE8F2] bg-white/85 px-4 py-2.5 backdrop-blur-md shadow-2xs transition-all hover:border-[#7048E8]/50 hover:bg-[#F7F5FF] ${className}`}
      >
        {hasCustomLogo ? (
          <img
            src={logoUrl}
            alt={developerName || spec.wordmark}
            className="h-9 w-9 rounded-lg object-contain border border-[#EAE8F2] bg-white p-0.5 shrink-0"
          />
        ) : (
          <BrandVectorGlyph spec={spec} size={34} />
        )}
        <div className="min-w-0 text-left">
          <div className="font-display text-sm font-extrabold tracking-tight text-[#21165C] leading-tight truncate max-w-[120px]">
            {shortCode || spec.wordmark}
          </div>
          <div className="text-[9.5px] font-semibold tracking-wider text-[#7048E8] uppercase leading-tight">
            {spec.sublabel}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 min-w-0 ${className}`}>
      {hasCustomLogo ? (
        <img
          src={logoUrl}
          alt={developerName || spec.wordmark}
          className="h-6 w-6 rounded-md object-contain border border-[#EAE8F2] bg-white p-0.5 shrink-0"
        />
      ) : (
        <BrandVectorGlyph spec={spec} size={24} />
      )}
      <div className="min-w-0 leading-tight">
        <span className="block truncate font-display text-[11px] font-bold text-[#21165C]">
          {developerName || spec.wordmark}
        </span>
      </div>
    </div>
  );
}
