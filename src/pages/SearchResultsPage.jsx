import React, { useMemo, useState } from 'react';
import {
  Star,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  Copy,
  Check,
  Globe,
  GlobeLock,
  Search,
  FileDown,
  Loader2
} from 'lucide-react';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'no_website', label: 'No Website Listed' },
  { id: 'with_website', label: 'With Website' }
];

export default function SearchResultsPage({
  results,
  searchMeta,
  savedLeads,
  onSaveLead,
  onLoadNextPage,
  loadingMore,
  onNavigate
}) {
  const [filterMode, setFilterMode] = useState(searchMeta?.websiteFilter || 'all');
  const [textFilter, setTextFilter] = useState('');
  const [sortBy, setSortBy] = useState('relevance');
  const [copiedId, setCopiedId] = useState('');
  const [savingId, setSavingId] = useState('');

  const savedPlaceIds = useMemo(
    () => new Set(savedLeads.map((l) => l.placeId)),
    [savedLeads]
  );

  const filteredResults = useMemo(() => {
    const q = textFilter.trim().toLowerCase();
    let list = results.filter((item) => {
      if (filterMode === 'no_website' && item.hasWebsite) return false;
      if (filterMode === 'with_website' && !item.hasWebsite) return false;
      if (!q) return true;
      return (
        item.businessName.toLowerCase().includes(q) ||
        (item.address || '').toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'rating') {
      list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'reviews') {
      list = [...list].sort((a, b) => (b.totalReviews || 0) - (a.totalReviews || 0));
    } else if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.businessName.localeCompare(b.businessName));
    }

    return list;
  }, [results, filterMode, textFilter, sortBy]);

  const noWebsiteTotal = results.filter((r) => !r.hasWebsite).length;
  const withWebsiteTotal = results.filter((r) => r.hasWebsite).length;

  const handleCopyPhone = (placeId, phone) => {
    if (!phone || !navigator.clipboard) return;
    navigator.clipboard.writeText(phone).then(() => {
      setCopiedId(placeId);
      setTimeout(() => setCopiedId(''), 1600);
    });
  };

  const handleSave = async (business) => {
    setSavingId(business.placeId);
    try {
      await onSaveLead(business);
    } finally {
      setSavingId('');
    }
  };

  if (results.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-2xl mx-auto">
        <Search className="w-8 h-8 text-[#092143] mx-auto mb-3" />
        <h2 className="font-display text-lg font-semibold text-slate-900">
          No Search Results Loaded
        </h2>
        <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
          Use Business Search to query Google Business Profiles by location and category, or load the illustrative sample preview dataset.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('search')}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#092143] text-white text-xs font-medium hover:bg-[#11305E] transition-colors cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Open Business Search</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Source / Attribution Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs sm:text-sm text-slate-700">
          {searchMeta?.isDemoPreview ? (
            <span>
              <strong className="text-[#092143]">Sample Preview Dataset:</strong> Illustrative records for UI testing only (not live Google Places results).
            </span>
          ) : (
            <span>
              <strong className="text-[#092143]">Query:</strong> {searchMeta?.textQuery || 'Google Places Search'} ·{' '}
              <span className="text-slate-500">Powered by Google Places API (New)</span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-600 shrink-0">
          <span>{results.length} loaded</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#8A690E] font-semibold">{noWebsiteTotal} no website</span>
          <span aria-hidden="true">·</span>
          <span>{withWebsiteTotal} with website</span>
        </div>
      </div>

      {/* Filter & Actions Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {FILTER_TABS.map((tab) => {
              const active = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#092143] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <input
            type="search"
            value={textFilter}
            onChange={(e) => setTextFilter(e.target.value)}
            placeholder="Filter by name, address, phone..."
            className="h-9 px-3 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 w-56 focus:outline-none focus:ring-2 focus:ring-[#092143]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="sort-results" className="text-xs text-slate-500">
            Sort:
          </label>
          <select
            id="sort-results"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
          >
            <option value="relevance">Google Relevance</option>
            <option value="rating">Highest Rating</option>
            <option value="reviews">Most Reviews</option>
            <option value="name">Business Name (A-Z)</option>
          </select>

          <button
            type="button"
            onClick={() => onNavigate('export')}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5 text-[#092143]" />
            <span>Export Results</span>
          </button>
        </div>
      </div>

      {/* Results Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Business</th>
                <th className="py-3.5 px-4">Phone</th>
                <th className="py-3.5 px-4">Address</th>
                <th className="py-3.5 px-4">Website Availability</th>
                <th className="py-3.5 px-4 text-right">Rating</th>
                <th className="py-3.5 px-4 text-right">Reviews</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredResults.map((biz) => {
                const isSaved = savedPlaceIds.has(biz.placeId);
                const isSaving = savingId === biz.placeId;

                return (
                  <tr key={biz.placeId} className="hover:bg-slate-50/70 transition-colors align-top">
                    <td className="py-4 px-5 min-w-[210px]">
                      <div className="font-semibold text-slate-900">{biz.businessName}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {biz.primaryTypeDisplay || biz.category}
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      {biz.phone ? (
                        <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-slate-800">
                          <span>{biz.phone}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyPhone(biz.placeId, biz.phone)}
                            className="p-1 text-slate-400 hover:text-[#092143] cursor-pointer"
                            title="Copy phone number"
                            aria-label={`Copy phone number for ${biz.businessName}`}
                          >
                            {copiedId === biz.placeId ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Not listed</span>
                      )}
                    </td>

                    <td className="py-4 px-4 min-w-[220px] max-w-[280px]">
                      <p className="text-xs text-slate-600 leading-relaxed">{biz.address || 'Address unavailable'}</p>
                    </td>

                    <td className="py-4 px-4 min-w-[180px]">
                      {biz.hasWebsite ? (
                        <div className="space-y-1">
                          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                            <Globe className="w-3.5 h-3.5 shrink-0" />
                            <span>Website Listed</span>
                          </div>
                          <div>
                            <a
                              href={biz.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-[#092143] hover:underline truncate block max-w-[190px]"
                            >
                              {biz.websiteUrl.replace(/^https?:\/\//, '')}
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A690E]">
                          <GlobeLock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                          <span>No Website Listed</span>
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      {biz.rating !== null && biz.rating !== undefined ? (
                        <span className="inline-flex items-center justify-end gap-1 font-mono text-xs font-semibold tabular-nums text-slate-900">
                          <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                          <span>{biz.rating.toFixed(1)}</span>
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">N/A</span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {(biz.totalReviews || 0).toLocaleString()}
                    </td>

                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {biz.googleMapsUri && (
                          <a
                            href={biz.googleMapsUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <span>Maps</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          disabled={isSaved || isSaving}
                          onClick={() => handleSave(biz)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isSaved
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default'
                              : 'bg-[#092143] text-white hover:bg-[#11305E]'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <BookmarkCheck className="w-3.5 h-3.5" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3.5 h-3.5 text-[#D4AF37]" />
                              <span>{isSaving ? 'Saving...' : 'Save Lead'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredResults.length === 0 && (
          <div className="p-8 text-center text-sm text-slate-500">
            No businesses match your current table filter.
          </div>
        )}
      </div>

      {searchMeta?.nextPageToken && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            disabled={loadingMore}
            onClick={onLoadNextPage}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#092143] hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            {loadingMore ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Loading More Places...</span>
              </>
            ) : (
              <span>Load More Results (Google Places Pagination)</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
