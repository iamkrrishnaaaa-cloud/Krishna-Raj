import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Heart, SlidersHorizontal } from 'lucide-react';
import {
  EMPTY_FILTERS,
  PropertySearchBar,
  filterProperties,
  type SearchFilterValues,
} from '../components/home/PropertySearchBar';
import { PropertyCard } from '../components/common/PropertyCard';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function PropertiesPage() {
  useDocumentTitle(
    'Properties – Group Buying Residential Catalog',
    'Browse Ready to Move, Featured, and Pre-Launch sample residential listings eligible for 3–7 buyer collective negotiation.',
    {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Properties', path: '/properties' },
      ],
    }
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const { favorites } = useAppContext();

  const initialFromUrl: SearchFilterValues = {
    city: searchParams.get('city') || '',
    location: searchParams.get('location') || '',
    developer: searchParams.get('developer') || '',
    project: searchParams.get('project') || '',
    propertyType: searchParams.get('propertyType') || '',
    budget: searchParams.get('budget') || '',
    inventory: searchParams.get('inventory') || '',
  };

  const [filters, setFilters] = useState<SearchFilterValues>(initialFromUrl);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    setFilters({
      city: searchParams.get('city') || '',
      location: searchParams.get('location') || '',
      developer: searchParams.get('developer') || '',
      project: searchParams.get('project') || '',
      propertyType: searchParams.get('propertyType') || '',
      budget: searchParams.get('budget') || '',
      inventory: searchParams.get('inventory') || '',
    });
  }, [searchParams]);

  const handleFilterChange = (next: SearchFilterValues) => {
    setFilters(next);
    setVisibleCount(6);
    const params = new URLSearchParams();
    (Object.keys(next) as (keyof SearchFilterValues)[]).forEach((k) => {
      if (next[k]) params.set(k, next[k]);
    });
    setSearchParams(params, { replace: true });
  };

  const filtered = useMemo(() => {
    let list = filterProperties(filters);
    if (onlyFavorites) {
      list = list.filter((p) => favorites.includes(p.id));
    }
    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.startingPriceCr - b.startingPriceCr);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.startingPriceCr - a.startingPriceCr);
    }
    return list;
  }, [filters, onlyFavorites, favorites, sortBy]);

  const displayed = filtered.slice(0, visibleCount);

  return (
    <main className="py-12 lg:py-16 bg-[#F8F7FF] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#7048E8] uppercase">
            Sample Residential Catalog · Demo Listings
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-[#21165C]">
            Explore Group-Buying Properties
          </h1>
          <p className="mt-3 text-base text-[#666579]">
            Filter sample residential projects across Noida, Gurugram, Delhi, and Yamuna Expressway. Figures and inventory availability are illustrative demonstration records.
          </p>
        </div>

        <div className="mt-8" id="search">
          <PropertySearchBar
            initialFilters={filters}
            onFilterChange={handleFilterChange}
            navigateOnSubmit={false}
          />
        </div>

        {/* Results Toolbar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE8F2] pb-4">
          <div className="flex items-center gap-3 text-sm text-[#17162B]">
            <SlidersHorizontal className="h-4 w-4 text-[#7048E8]" />
            <span className="font-semibold tabular-nums">
              Showing {displayed.length} of {filtered.length} sample properties
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setOnlyFavorites((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                onlyFavorites
                  ? 'bg-purple-gradient text-white shadow-xs'
                  : 'border border-[#EAE8F2] bg-white text-[#35208F] hover:bg-[#F7F5FF]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
              <span>Shortlisted ({favorites.length})</span>
            </button>

            <select
              aria-label="Sort properties"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-xs font-semibold text-[#21165C] focus:border-[#7048E8] focus:outline-none"
            >
              <option value="default">Sort: Featured Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Grid or Empty State */}
        {filtered.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[#EAE8F2] bg-white p-12 text-center shadow-xs">
            <h2 className="font-display text-2xl font-bold text-[#21165C]">
              No Matching Sample Properties Found
            </h2>
            <p className="mt-2 text-sm text-[#666579] max-w-md mx-auto">
              Try clearing one or more filters or switching off the Shortlisted view to browse all available sample residences.
            </p>
            <button
              type="button"
              onClick={() => {
                setOnlyFavorites(false);
                handleFilterChange(EMPTY_FILTERS);
              }}
              className="mt-6 rounded-xl bg-purple-gradient px-6 py-3 text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayed.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>

            {visibleCount < filtered.length && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 6)}
                  className="rounded-xl border border-[#EAE8F2] bg-white px-8 py-3 text-sm font-semibold text-[#35208F] hover:bg-[#35208F] hover:text-white transition-colors shadow-2xs cursor-pointer"
                >
                  Load More Properties
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
