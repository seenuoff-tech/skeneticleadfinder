import React, { useMemo, useState } from 'react';
import { RotateCcw, Trash2, Search } from 'lucide-react';

const WEBSITE_FILTER_LABELS = {
  all: 'All Businesses',
  no_website: 'No Website Listed',
  with_website: 'With Website'
};

export default function SearchHistoryPage({
  history,
  onRerunSearch,
  onDeleteHistory,
  onNavigate
}) {
  const [queryFilter, setQueryFilter] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filteredHistory = useMemo(() => {
    const q = queryFilter.trim().toLowerCase();
    if (!q) return history;
    return history.filter((item) => {
      const locationStr = [
        item.area,
        item.city,
        item.district,
        item.state,
        item.country
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return (
        locationStr.includes(q) ||
        (item.category || '').toLowerCase().includes(q)
      );
    });
  }, [history, queryFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Search History Log
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Previous region and category queries recorded across the workspace
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={queryFilter}
              onChange={(e) => setQueryFilter(e.target.value)}
              placeholder="Filter location or category..."
              className="h-9 pl-8 pr-3 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 w-56 focus:outline-none focus:ring-2 focus:ring-[#092143]"
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="px-4 py-2 rounded-lg bg-[#092143] text-white text-xs font-medium hover:bg-[#11305E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Search
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredHistory.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-900">No search history entries found</p>
            <p className="text-xs text-slate-500 mt-1">
              Execute a query in Business Search to log locations and result counts here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Search Date</th>
                  <th className="py-3.5 px-4">Search Location</th>
                  <th className="py-3.5 px-4">Business Category</th>
                  <th className="py-3.5 px-4">Website Filter</th>
                  <th className="py-3.5 px-4 text-right">Results</th>
                  <th className="py-3.5 px-4 text-right">No Website</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredHistory.map((item) => {
                  const fullLocation = [
                    item.area,
                    item.city,
                    item.district,
                    item.state,
                    item.country
                  ]
                    .filter((part, idx, arr) => Boolean(part) && arr.indexOf(part) === idx)
                    .join(', ');

                  const isConfirming = confirmDeleteId === item.id;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="font-mono text-xs tabular-nums text-slate-800">
                          {new Date(item.searchedAt).toLocaleDateString()}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {item.isDemo ? 'Sample Data' : 'Live Google Places'}
                        </div>
                      </td>

                      <td className="py-4 px-4 min-w-[220px]">
                        <span className="font-medium text-slate-900">
                          {fullLocation || item.country}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                        {item.category}
                      </td>

                      <td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {WEBSITE_FILTER_LABELS[item.websiteFilter] || 'All Businesses'}
                      </td>

                      <td className="py-4 px-4 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                        {item.totalResults}
                      </td>

                      <td className="py-4 px-4 text-right font-mono text-xs font-semibold tabular-nums text-[#8A690E]">
                        {item.withoutWebsiteCount}
                      </td>

                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteHistory(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1.5 rounded-md bg-red-600 text-white text-xs font-medium hover:bg-red-700 cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onRerunSearch(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-[#092143] hover:bg-slate-50 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Re-run</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 cursor-pointer"
                              aria-label="Delete search history entry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
