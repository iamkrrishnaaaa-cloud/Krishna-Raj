import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, RotateCcw, SlidersHorizontal, MapPin } from 'lucide-react';
import { SAMPLE_PROPERTIES } from '../../data/propertiesData';
import { useAppContext } from '../../context/AppContext';
import type { Property } from '../../types';

export interface SearchFilterValues {
  city: string;
  location: string;
  developer: string;
  project: string;
  segment: string;
  propertyType: string;
  budget: string;
  inventory: string;
}

export const EMPTY_FILTERS: SearchFilterValues = {
  city: '',
  location: '',
  developer: '',
  project: '',
  segment: '',
  propertyType: '',
  budget: '',
  inventory: '',
};

interface PropertySearchBarProps {
  initialFilters?: SearchFilterValues;
  onFilterChange?: (filters: SearchFilterValues) => void;
  navigateOnSubmit?: boolean;
}

export function filterProperties(
  filters: SearchFilterValues,
  sourceList: Property[] = SAMPLE_PROPERTIES
) {
  return sourceList.filter((p) => {
    if (filters.city && p.city !== filters.city) return false;
    if (filters.segment && (p.segment || 'Residential') !== filters.segment) return false;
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
      if (filters.budget === 'under-2' && p.startingPriceCr >= 2) return false;
      if (filters.budget === '2-to-5' && (p.startingPriceCr < 2 || p.startingPriceCr > 5)) {
        return false;
      }
      if (filters.budget === '5-to-10' && (p.startingPriceCr <= 5 || p.startingPriceCr > 10)) {
        return false;
      }
      if (filters.budget === 'above-10' && p.startingPriceCr <= 10) return false;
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
  const { properties } = useAppContext();
  const catalog = properties.length > 0 ? properties : SAMPLE_PROPERTIES;

  const [filters, setFilters] = useState<SearchFilterValues>(initialFilters);
  const [showMoreFilters, setShowMoreFilters] = useState(!navigateOnSubmit);
  const navigate = useNavigate();

  const cities = useMemo(() => {
    const primary = ['Noida', 'Greater Noida', 'Yamuna Expressway', 'Delhi'] as const;
    const fromCatalog = catalog
      .map((p) => p.city)
      .filter((c): c is (typeof primary)[number] => (primary as readonly string[]).includes(c));
    return Array.from(new Set([...primary, ...fromCatalog]));
  }, [catalog]);
  const locations = useMemo(
    () => Array.from(new Set(catalog.map((p) => p.location))),
    [catalog]
  );
  const developers = useMemo(
    () => Array.from(new Set(catalog.map((p) => p.developerName))),
    [catalog]
  );

  const matchedCount = useMemo(() => filterProperties(filters, catalog).length, [filters, catalog]);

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
      {/* Primary Sleek Floating Search Bar */}
      <form
        onSubmit={handleSearch}
        className="glass-surface p-3.5 sm:p-4 shadow-[0_18px_45px_-18px_rgba(53,32,143,0.18)]"
        aria-label="Property Search Filter"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* City */}
          <div className="flex items-center gap-2 lg:w-44 border-b lg:border-b-0 lg:border-r border-[#EAE8F2] pb-2 lg:pb-0 lg:pr-3">
            <MapPin className="h-4 w-4 shrink-0 text-[#7048E8]" />
            <div className="w-full">
              <label htmlFor="search-city" className="block text-[10px] font-semibold text-[#85839A] uppercase">
                City
              </label>
              <select
                id="search-city"
                value={filters.city}
                onChange={(e) => updateField('city', e.target.value)}
                className="w-full bg-transparent text-sm font-semibold text-[#21165C] focus:outline-none cursor-pointer"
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
          <div className="flex-1 border-b lg:border-b-0 lg:border-r border-[#EAE8F2] pb-2 lg:pb-0 lg:pr-3">
            <label htmlFor="search-project" className="block text-[10px] font-semibold text-[#85839A] uppercase">
              Find Your Dream Home
            </label>
            <input
              id="search-project"
              type="text"
              value={filters.project}
              onChange={(e) => updateField('project', e.target.value)}
              placeholder="Search for Developers, Location, Projects..."
              className="w-full bg-transparent text-sm text-[#17162B] placeholder:text-[#85839A] focus:outline-none"
            />
          </div>

          {/* Budget */}
          <div className="lg:w-48 border-b lg:border-b-0 lg:border-r border-[#EAE8F2] pb-2 lg:pb-0 lg:pr-3">
            <label htmlFor="search-budget" className="block text-[10px] font-semibold text-[#85839A] uppercase">
              Budget
            </label>
            <select
              id="search-budget"
              value={filters.budget}
              onChange={(e) => updateField('budget', e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#17162B] focus:outline-none cursor-pointer"
            >
              <option value="">All Budgets</option>
              <option value="under-2">Under ₹2 Cr</option>
              <option value="2-to-5">₹2 Cr – ₹5 Cr</option>
              <option value="5-to-10">₹5 Cr – ₹10 Cr</option>
              <option value="above-10">₹10 Cr+</option>
              {filters.budget === 'under-3' && <option value="under-3">Under ₹3 Cr</option>}
              {filters.budget === '3-to-7' && <option value="3-to-7">₹3 Cr – ₹7 Cr</option>}
              {filters.budget === 'above-7' && <option value="above-7">Above ₹7 Cr</option>}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowMoreFilters((s) => !s)}
              aria-expanded={showMoreFilters}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3.5 py-2.5 text-xs font-semibold text-[#35208F] hover:bg-[#F0EDFF] cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>

            <button
              type="submit"
              className="flex-1 sm:flex-none inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-purple-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <Search className="h-4 w-4" />
              <span>Search ({matchedCount})</span>
            </button>
          </div>
        </div>

        {/* Expandable Advanced Filters */}
        {showMoreFilters && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#EAE8F2] pt-4 sm:grid-cols-2 lg:grid-cols-6">
            <div>
              <label htmlFor="search-segment" className="block text-[11px] font-semibold text-[#666579] mb-1">
                Segment
              </label>
              <select
                id="search-segment"
                value={filters.segment}
                onChange={(e) => updateField('segment', e.target.value)}
                className="w-full rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3 py-2 text-xs text-[#17162B] focus:border-[#7048E8] focus:outline-none"
              >
                <option value="">All Segments</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
              </select>
            </div>

            <div>
              <label htmlFor="search-location" className="block text-[11px] font-semibold text-[#666579] mb-1">
                Location / Sector
              </label>
              <select
                id="search-location"
                value={filters.location}
                onChange={(e) => updateField('location', e.target.value)}
                className="w-full rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3 py-2 text-xs text-[#17162B] focus:border-[#7048E8] focus:outline-none"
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
              <label htmlFor="search-developer" className="block text-[11px] font-semibold text-[#666579] mb-1">
                Developer
              </label>
              <select
                id="search-developer"
                value={filters.developer}
                onChange={(e) => updateField('developer', e.target.value)}
                className="w-full rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3 py-2 text-xs text-[#17162B] focus:border-[#7048E8] focus:outline-none"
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
              <label htmlFor="search-type" className="block text-[11px] font-semibold text-[#666579] mb-1">
                Property Type
              </label>
              <select
                id="search-type"
                value={filters.propertyType}
                onChange={(e) => updateField('propertyType', e.target.value)}
                className="w-full rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3 py-2 text-xs text-[#17162B] focus:border-[#7048E8] focus:outline-none"
              >
                <option value="">Any Configuration</option>
                <option value="3 BHK">3 BHK</option>
                <option value="4 BHK">4 BHK</option>
                <option value="5 BHK">5 BHK</option>
                <option value="Duplex">Duplex</option>
                <option value="Penthouse">Penthouse</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
              </select>
            </div>

            <div>
              <label htmlFor="search-inventory" className="block text-[11px] font-semibold text-[#666579] mb-1">
                Inventory Stage
              </label>
              <select
                id="search-inventory"
                value={filters.inventory}
                onChange={(e) => updateField('inventory', e.target.value)}
                className="w-full rounded-xl border border-[#EAE8F2] bg-[#F8F7FF] px-3 py-2 text-xs text-[#17162B] focus:border-[#7048E8] focus:outline-none"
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
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#EAE8F2] py-2 text-xs font-semibold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Quick Corridor Shortcuts */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="text-[#666579]">Quick Corridors:</span>
        {cities.map((city) => (
          <button
            key={city}
            type="button"
            onClick={() => updateField('city', filters.city === city ? '' : city)}
            className={`rounded-lg px-3 py-1 font-medium transition-colors cursor-pointer ${
              filters.city === city
                ? 'bg-[#35208F] text-white'
                : 'bg-white border border-[#EAE8F2] text-[#35208F] hover:bg-[#F7F5FF]'
            }`}
          >
            {city}
          </button>
        ))}
      </div>
    </div>
  );
}
