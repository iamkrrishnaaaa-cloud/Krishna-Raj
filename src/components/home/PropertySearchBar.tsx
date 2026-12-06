import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, RotateCcw, SlidersHorizontal, MapPin } from 'lucide-react';
import { SAMPLE_PROPERTIES } from '../../data/propertiesData';

export interface SearchFilterValues {
  city: string;
  location: string;
  developer: string;
  project: string;
  propertyType: string;
  budget: string;
  inventory: string;
}

export const EMPTY_FILTERS: SearchFilterValues = {
  city: '',
  location: '',
  developer: '',
  project: '',
  propertyType: '',
  budget: '',
  inventory: '',
};

interface PropertySearchBarProps {
  initialFilters?: SearchFilterValues;
  onFilterChange?: (filters: SearchFilterValues) => void;
  navigateOnSubmit?: boolean;
}

export function filterProperties(filters: SearchFilterValues) {
  return SAMPLE_PROPERTIES.filter((p) => {
    if (filters.city && p.city !== filters.city) return false;
    if (
      filters.location &&
      !p.location.toLowerCase().includes(filters.location.toLowerCase())
    ) {
      return false;
    }
    if (
      filters.developer &&
      !p.developerName.toLowerCase().includes(filters.developer.toLowerCase())
    ) {
      return false;
    }
    if (
      filters.project &&
      !p.name.toLowerCase().includes(filters.project.toLowerCase()) &&
      !p.location.toLowerCase().includes(filters.project.toLowerCase()) &&
      !p.developerName.toLowerCase().includes(filters.project.toLowerCase())
    ) {
      return false;
    }
    if (filters.propertyType) {
      const hasConfig = p.configurations.some((c) =>
        c.toLowerCase().includes(filters.propertyType.toLowerCase())
      );
      if (!hasConfig && !p.propertyType.toLowerCase().includes(filters.propertyType.toLowerCase())) {
        return false;
      }
    }
    if (filters.budget) {
      if (filters.budget === 'under-3' && p.startingPriceCr >= 3) return false;
      if (filters.budget === '3-to-7' && (p.startingPriceCr < 3 || p.startingPriceCr > 7)) {
        return false;
      }
      if (filters.budget === 'above-7' && p.startingPriceCr <= 7) return false;
    }
    if (filters.inventory) {
      if (filters.inventory === 'ready-to-move' && p.category !== 'ready-to-move') return false;
      if (filters.inventory === 'featured' && p.category !== 'featured') return false;
      if (filters.inventory === 'pre-launch' && p.category !== 'pre-launch') return false;
    }
    return true;
  });
}

export function PropertySearchBar({
  initialFilters = EMPTY_FILTERS,
  onFilterChange,
  navigateOnSubmit = true,
}: PropertySearchBarProps) {
  const [filters, setFilters] = useState<SearchFilterValues>(initialFilters);
  const [showMoreFilters, setShowMoreFilters] = useState(!navigateOnSubmit);
  const navigate = useNavigate();

  const cities = useMemo(() => Array.from(new Set(SAMPLE_PROPERTIES.map((p) => p.city))), []);
  const locations = useMemo(
    () => Array.from(new Set(SAMPLE_PROPERTIES.map((p) => p.location))),
    []
  );
  const developers = useMemo(
    () => Array.from(new Set(SAMPLE_PROPERTIES.map((p) => p.developerName))),
    []
  );

  const matchedCount = useMemo(() => filterProperties(filters).length, [filters]);

  const updateField = (key: keyof SearchFilterValues, value: string) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    if (onFilterChange && !navigateOnSubmit) {
      onFilterChange(next);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onFilterChange) onFilterChange(filters);

    if (navigateOnSubmit) {
      const params = new URLSearchParams();
      (Object.keys(filters) as (keyof SearchFilterValues)[]).forEach((k) => {
        if (filters[k]) params.set(k, filters[k]);
      });
      navigate(`/properties${params.toString() ? `?${params.toString()}` : ''}`);
    }
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    if (onFilterChange) onFilterChange(EMPTY_FILTERS);
  };

  return (
    <div className="space-y-3">
      {/* Primary Sleek Horizontal Search Pill Bar matching PDF */}
      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-[#073D2B]/14 bg-white p-3 sm:p-4 shadow-[0_10px_30px_-14px_rgba(7,61,43,0.16)]"
        aria-label="Property Search Filter"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* City */}
          <div className="flex items-center gap-2 lg:w-44 border-b lg:border-b-0 lg:border-r border-[#073D2B]/12 pb-2 lg:pb-0 lg:pr-3">
            <MapPin className="h-4 w-4 shrink-0 text-[#16845B]" />
            <div className="w-full">
              <label htmlFor="search-city" className="block text-[10px] font-semibold text-[#17251F]/55 uppercase">
                City
              </label>
              <select
                id="search-city"
                value={filters.city}
                onChange={(e) => updateField('city', e.target.value)}
                className="w-full bg-transparent text-sm font-semibold text-[#073D2B] focus:outline-none cursor-pointer"
              >
                <option value="">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Free-text / Project / Location Search */}
          <div className="flex-1 border-b lg:border-b-0 lg:border-r border-[#073D2B]/12 pb-2 lg:pb-0 lg:pr-3">
            <label htmlFor="search-project" className="block text-[10px] font-semibold text-[#17251F]/55 uppercase">
              Find Your Dream Home
            </label>
            <input
              id="search-project"
              type="text"
              value={filters.project}
              onChange={(e) => updateField('project', e.target.value)}
              placeholder="Search for Developers, Location, Projects..."
              className="w-full bg-transparent text-sm text-[#17251F] placeholder:text-[#17251F]/45 focus:outline-none"
            />
          </div>

          {/* Inventory / Budget */}
          <div className="lg:w-48 border-b lg:border-b-0 lg:border-r border-[#073D2B]/12 pb-2 lg:pb-0 lg:pr-3">
            <label htmlFor="search-budget" className="block text-[10px] font-semibold text-[#17251F]/55 uppercase">
              Budget
            </label>
            <select
              id="search-budget"
              value={filters.budget}
              onChange={(e) => updateField('budget', e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#17251F] focus:outline-none cursor-pointer"
            >
              <option value="">All Budgets</option>
              <option value="under-3">Under ₹3 Cr</option>
              <option value="3-to-7">₹3 Cr – ₹7 Cr</option>
              <option value="above-7">Above ₹7 Cr</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowMoreFilters((s) => !s)}
              aria-expanded={showMoreFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#073D2B]/20 px-3.5 py-2.5 text-xs font-semibold text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#073D2B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#052F23] cursor-pointer whitespace-nowrap"
            >
              <Search className="h-4 w-4" />
              <span>Search ({matchedCount})</span>
            </button>
          </div>
        </div>

        {/* Expandable Advanced Filters (Location, Developer, Property Type, Inventory, Reset) */}
        {showMoreFilters && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#073D2B]/10 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="search-location" className="block text-[11px] font-semibold text-[#17251F]/70 mb-1">
                Location / Sector
              </label>
              <select
                id="search-location"
                value={filters.location}
                onChange={(e) => updateField('location', e.target.value)}
                className="w-full rounded-lg border border-[#073D2B]/20 bg-[#F7F6EF]/60 px-3 py-2 text-xs text-[#17251F]"
              >
                <option value="">All Locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="search-developer" className="block text-[11px] font-semibold text-[#17251F]/70 mb-1">
                Developer
              </label>
              <select
                id="search-developer"
                value={filters.developer}
                onChange={(e) => updateField('developer', e.target.value)}
                className="w-full rounded-lg border border-[#073D2B]/20 bg-[#F7F6EF]/60 px-3 py-2 text-xs text-[#17251F]"
              >
                <option value="">All Developers</option>
                {developers.map((dev) => (
                  <option key={dev} value={dev}>
                    {dev}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="search-type" className="block text-[11px] font-semibold text-[#17251F]/70 mb-1">
                Property Type
              </label>
              <select
                id="search-type"
                value={filters.propertyType}
                onChange={(e) => updateField('propertyType', e.target.value)}
                className="w-full rounded-lg border border-[#073D2B]/20 bg-[#F7F6EF]/60 px-3 py-2 text-xs text-[#17251F]"
              >
                <option value="">Any Configuration</option>
                <option value="3 BHK">3 BHK</option>
                <option value="4 BHK">4 BHK</option>
                <option value="5 BHK">5 BHK</option>
                <option value="Duplex">Duplex</option>
                <option value="Penthouse">Penthouse</option>
              </select>
            </div>

            <div>
              <label htmlFor="search-inventory" className="block text-[11px] font-semibold text-[#17251F]/70 mb-1">
                Inventory Stage
              </label>
              <select
                id="search-inventory"
                value={filters.inventory}
                onChange={(e) => updateField('inventory', e.target.value)}
                className="w-full rounded-lg border border-[#073D2B]/20 bg-[#F7F6EF]/60 px-3 py-2 text-xs text-[#17251F]"
              >
                <option value="">All Stages</option>
                <option value="ready-to-move">Ready to Move</option>
                <option value="featured">Featured</option>
                <option value="pre-launch">Pre-Launch</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleReset}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#073D2B]/20 py-2 text-xs font-semibold text-[#073D2B] hover:bg-[#F7F6EF] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Quick Corridor Shortcuts matching PDF (Noida / DELHI / Gurugram / Yamuna Expressway) */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="text-[#17251F]/60">Quick Corridors:</span>
        {cities.map((city) => (
          <button
            key={city}
            type="button"
            onClick={() => updateField('city', filters.city === city ? '' : city)}
            className={`rounded-md px-3 py-1 font-medium transition-colors cursor-pointer ${
              filters.city === city
                ? 'bg-[#073D2B] text-white'
                : 'bg-white border border-[#073D2B]/15 text-[#073D2B] hover:bg-[#F1F3F1]'
            }`}
          >
            {city}
          </button>
        ))}
      </div>
    </div>
  );
}
