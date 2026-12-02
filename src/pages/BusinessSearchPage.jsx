import React, { useEffect, useMemo, useState } from 'react';
import { Search, AlertCircle, Loader2, Eye } from 'lucide-react';
import { BUSINESS_CATEGORIES, CATEGORY_GROUPS, getDistricts } from '../data/locations.js';

const WEBSITE_FILTERS = [
  { id: 'all', label: 'All Businesses' },
  { id: 'no_website', label: 'No Website Listed' },
  { id: 'with_website', label: 'With Website' }
];

const RESULTS_PER_PAGE_OPTIONS = [10, 20, 40, 60];

export default function BusinessSearchPage({
  searchParams,
  onChangeParams,
  onSearch,
  onLoadSamplePreview,
  loading,
  error,
  placesApiConfigured
}) {
  const [customCategory, setCustomCategory] = useState(searchParams.customCategory || '');
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  const getJson = (url) =>
    fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))));

  useEffect(() => {
    getJson('/api/geo/countries').then((d) => setCountries(d.countries)).catch(() => {});
  }, []);

  const countryCode = searchParams.countryCode || 'IN';

  useEffect(() => {
    setStates([]);
    getJson(`/api/geo/states/${countryCode}`).then((d) => setStates(d.states)).catch(() => {});
  }, [countryCode]);

  const stateCode = useMemo(
    () => states.find((s) => s.name === searchParams.state)?.code || '',
    [states, searchParams.state]
  );

  useEffect(() => {
    setCities([]);
    if (!states.length && searchParams.state) return;
    getJson(`/api/geo/cities/${countryCode}${stateCode ? `/${stateCode}` : ''}`)
      .then((d) => setCities(d.cities))
      .catch(() => {});
  }, [countryCode, stateCode, states.length]);

  const availableDistricts = useMemo(
    () => getDistricts(searchParams.country, searchParams.state),
    [searchParams.country, searchParams.state]
  );

  const handleCountryChange = (code) => {
    const countryObj = countries.find((c) => c.code === code);
    onChangeParams({
      ...searchParams,
      country: countryObj?.name || '',
      countryCode: code,
      state: '',
      district: '',
      city: '',
      area: ''
    });
  };

  const handleStateChange = (stateName) => {
    onChangeParams({
      ...searchParams,
      state: stateName,
      district: '',
      city: '',
      area: ''
    });
  };

  const handleCategoryChange = (categoryId) => {
    const cat = BUSINESS_CATEGORIES.find((c) => c.id === categoryId);
    onChangeParams({
      ...searchParams,
      categoryId,
      category: categoryId === 'custom' ? customCategory : cat?.label || ''
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const resolvedCategory =
      searchParams.categoryId === 'custom'
        ? customCategory.trim()
        : searchParams.category;

    onSearch({
      ...searchParams,
      category: resolvedCategory,
      customCategory
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#092143]">
              Google Business Profile Lead Discovery
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Target specific regions and business categories to find prospects without a listed website.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
            Google Places API (New)
          </span>
        </div>

        <form onSubmit={handleSubmit} className="pt-6 space-y-6">
          {/* Location Hierarchy */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Target Geography
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="country-select" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Country
                </label>
                <select
                  id="country-select"
                  value={countryCode}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                >
                  {!countries.length && <option value={countryCode}>{searchParams.country || 'Loading...'}</option>}
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="state-select" className="block text-xs font-medium text-slate-700 mb-1.5">
                  State / Region
                </label>
                <select
                  id="state-select"
                  value={searchParams.state}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                >
                  <option value="">All States / Any</option>
                  {!states.length && searchParams.state && (
                    <option value={searchParams.state}>{searchParams.state}</option>
                  )}
                  {states.map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="district-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                  District / County
                </label>
                <input
                  id="district-input"
                  list="district-options"
                  value={searchParams.district}
                  onChange={(e) =>
                    onChangeParams({ ...searchParams, district: e.target.value })
                  }
                  placeholder="All Districts / Any (type or pick)"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                />
                <datalist id="district-options">
                  {availableDistricts.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>

              <div>
                <label htmlFor="city-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                  City {cities.length > 0 && <span className="text-slate-400">({cities.length} available)</span>}
                </label>
                <input
                  id="city-input"
                  list="city-options"
                  value={searchParams.city}
                  onChange={(e) =>
                    onChangeParams({ ...searchParams, city: e.target.value, area: '' })
                  }
                  placeholder="All Cities / Any (type or pick)"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                />
                <datalist id="city-options">
                  {cities.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          {/* Category & Filters */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Category &amp; Filtering
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="category-select" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Business Category
                </label>
                <select
                  id="category-select"
                  value={searchParams.categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                >
                  {CATEGORY_GROUPS.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.items.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <option value="custom">Custom Category...</option>
                </select>
              </div>

              <div>
                <label htmlFor="results-per-page" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Results Per Page
                </label>
                <select
                  id="results-per-page"
                  value={searchParams.resultsPerPage}
                  onChange={(e) =>
                    onChangeParams({
                      ...searchParams,
                      resultsPerPage: Number(e.target.value)
                    })
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                >
                  {RESULTS_PER_PAGE_OPTIONS.map((num) => (
                    <option key={num} value={num}>
                      {num} businesses
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {searchParams.categoryId === 'custom' && (
              <div className="mt-4">
                <label htmlFor="custom-category-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Custom Business Keyword
                </label>
                <input
                  id="custom-category-input"
                  type="text"
                  value={customCategory}
                  onChange={(e) => {
                    setCustomCategory(e.target.value);
                    onChangeParams({
                      ...searchParams,
                      category: e.target.value,
                      customCategory: e.target.value
                    });
                  }}
                  placeholder="e.g., Wedding Photographers, Solar Installers"
                  required
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                />
              </div>
            )}

            <div className="mt-4">
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Website Availability Filter
              </span>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {WEBSITE_FILTERS.map((filter) => {
                  const active = searchParams.websiteFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() =>
                        onChangeParams({ ...searchParams, websiteFilter: filter.id })
                      }
                      className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#092143] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 flex items-start gap-3 text-sm text-red-800">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Search request could not be completed</p>
                <p className="text-xs text-red-700 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* Submit Row */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              {placesApiConfigured
                ? 'Live queries execute securely via Node.js proxy with Google Places FieldMask optimization.'
                : 'Server API key not detected yet. Add GOOGLE_MAPS_API_KEY on the server to query live Places data.'}
            </p>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onLoadSamplePreview}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                <span>Load Sample Preview</span>
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#092143] text-white text-sm font-medium hover:bg-[#11305E] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
                    <span>Searching Places...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 text-[#D4AF37]" />
                    <span>Search Businesses</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4" aria-busy="true">
          <div className="h-4 w-56 bg-slate-200 rounded animate-pulse" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-12 w-full bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
