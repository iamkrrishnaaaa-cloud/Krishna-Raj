import React, { useRef, useState } from 'react';
import { MoveHorizontal, Info } from 'lucide-react';
import { SITE_CONFIG } from '../../config/siteConfig';

interface MarkerItem {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  detail: string;
}

const MARKERS: MarkerItem[] = [
  {
    id: 'open-space',
    label: 'Open Space / Setback',
    xPct: 32,
    yPct: 48,
    detail:
      'Sanctioned tower-to-tower spacing and peripheral fire-tender setbacks checked against approved authority drawings.',
  },
  {
    id: 'ht-line',
    label: 'High-Tension Line Buffer',
    xPct: 76,
    yPct: 26,
    detail:
      'External high-tension utility corridors and corridor easements verified so balcony stacks keep safe clearance.',
  },
  {
    id: 'wtp',
    label: 'Water Treatment Plant',
    xPct: 68,
    yPct: 72,
    detail:
      'STP, underground water storage, and DG service blocks mapped accurately to avoid acoustic or odour adjacency.',
  },
];

export function MasterPlanComparisonSection() {
  const [sliderPos, setSliderPos] = useState(52);
  const [activeMarker, setActiveMarker] = useState<string>('open-space');
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.min(92, Math.max(8, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const selectedMarker = MARKERS.find((m) => m.id === activeMarker) || MARKERS[0];

  return (
    <section className="py-16 lg:py-24 bg-white border-y border-[#EAE8F2]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left Copy & Interactive Marker Legend */}
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
              Master Plan Due Diligence
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#21165C] leading-tight text-balance">
              You See the Model Flat. We Read the Master Plan.
            </h2>
            <p className="text-base leading-relaxed text-[#666579]">
              Every tower, setback, and service block is checked against sanctioned drawings so your buyer group knows what sits next to your balcony before you commit.
            </p>

            {/* Interactive Marker Selector Buttons */}
            <div className="pt-2 space-y-2.5">
              <p className="text-xs font-semibold text-[#666579]">
                Inspect Sanctioned Audit Markers:
              </p>
              <div className="flex flex-wrap gap-2">
                {MARKERS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveMarker(m.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      activeMarker === m.id
                        ? 'bg-purple-gradient text-white shadow-xs'
                        : 'bg-[#F7F5FF] text-[#35208F] border border-[#EAE8F2] hover:bg-[#F0EDFF]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-[#EAE8F2] bg-[#F8F7FF] p-4 mt-3">
                <div className="flex items-start gap-2.5">
                  <Info className="h-4 w-4 text-[#7048E8] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-[#21165C]">
                      {selectedMarker.label}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#666579]">
                      {selectedMarker.detail}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive Before / After Comparison Slider */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-2 text-[10px] min-[380px]:text-xs font-semibold text-[#666579] mb-2.5 px-1">
              <span>Developer Brochure View</span>
              <span className="text-[#7048E8] text-center">Drag Slider</span>
              <span className="text-right">Master Plan Audit</span>
            </div>

            <div
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-2xl border border-[#EAE8F2] bg-[#21165C] touch-none cursor-ew-resize shadow-[0_18px_42px_-16px_rgba(33,22,92,0.28)]"
            >
              {/* Layer 1 (Right / Audited Sanctioned Blueprint Overlay) */}
              <div className="absolute inset-0">
                <img
                  src={SITE_CONFIG.images.luxuryAerial}
                  alt="Sanctioned township master plan aerial audit"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover brightness-90 contrast-110"
                />
                {/* Technical architectural grid overlay */}
                <svg
                  className="absolute inset-0 h-full w-full pointer-events-none"
                  viewBox="0 0 800 500"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <pattern id="auditGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke="rgba(196, 181, 253, 0.25)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="800" height="500" fill="rgba(33, 22, 92, 0.45)" />
                  <rect width="800" height="500" fill="url(#auditGrid)" />
                  {/* Highlighted Setback & Utility Zones */}
                  <rect
                    x="140"
                    y="120"
                    width="240"
                    height="220"
                    rx="12"
                    fill="rgba(112, 72, 232, 0.24)"
                    stroke="#E6DFFF"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <line
                    x1="540"
                    y1="40"
                    x2="740"
                    y2="180"
                    stroke="#C4B5FD"
                    strokeWidth="3"
                    strokeDasharray="8 5"
                  />
                  <rect
                    x="490"
                    y="310"
                    width="120"
                    height="90"
                    rx="8"
                    fill="rgba(167, 139, 250, 0.22)"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                </svg>

                {/* Interactive Markers */}
                {MARKERS.map((marker) => {
                  const isActive = activeMarker === marker.id;
                  return (
                    <button
                      key={marker.id}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMarker(marker.id);
                      }}
                      style={{ left: `${marker.xPct}%`, top: `${marker.yPct}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-lg px-2 sm:px-2.5 py-1 sm:py-1.5 text-[9.5px] sm:text-[11px] font-semibold shadow-lg transition-transform cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#7048E8] text-white scale-105 ring-2 ring-white'
                          : 'bg-[#21165C]/95 text-white border border-white/30 hover:scale-105'
                      }`}
                    >
                      {marker.label}
                    </button>
                  );
                })}
              </div>

              {/* Layer 2 (Left / Clipped Developer Model Flat / Brochure Perspective) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <img
                  src={SITE_CONFIG.images.luxuryLiving}
                  alt="Developer marketing model flat showcase interior"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute bottom-4 left-4 rounded-lg bg-[#21165C]/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
                  Model Flat Marketing View
                </div>
              </div>

              {/* Divider Handle */}
              <div
                style={{ left: `${sliderPos}%` }}
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(33,22,92,0.5)]"
              >
                <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#35208F] text-white shadow-lg">
                  <MoveHorizontal className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Accessible Range Control for Keyboard Users */}
            <div className="mt-3 flex items-center gap-3">
              <label htmlFor="masterplan-range" className="text-xs text-[#666579] whitespace-nowrap">
                Compare Split:
              </label>
              <input
                id="masterplan-range"
                type="range"
                min={8}
                max={92}
                value={Math.round(sliderPos)}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                className="w-full accent-[#7048E8] cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
