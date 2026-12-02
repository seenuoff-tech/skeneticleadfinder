import React from 'react';
import {
  Building2,
  Globe,
  GlobeLock,
  BookmarkCheck,
  ArrowUpRight,
  Search,
  RotateCcw
} from 'lucide-react';
import {
  WebsiteBreakdownChart,
  SearchCategoryBarChart,
  LeadPipelineChart
} from '../components/Charts.jsx';

export default function DashboardPage({
  leads,
  history,
  currentResults,
  onNavigate,
  onRerunSearch
}) {
  const totalBusinessesFound = history.reduce((sum, h) => sum + (h.totalResults || 0), 0);
  const totalWithWebsite = history.reduce((sum, h) => sum + (h.withWebsiteCount || 0), 0);
  const totalWithoutWebsite = history.reduce((sum, h) => sum + (h.withoutWebsiteCount || 0), 0);
  const totalSavedLeads = leads.length;
  const convertedCount = leads.filter((l) => l.leadStatus === 'Converted').length;
  const noWebsiteRate =
    totalBusinessesFound > 0
      ? Math.round((totalWithoutWebsite / totalBusinessesFound) * 100)
      : 0;

  const hasDemoItems =
    leads.some((l) => l.isDemo) || history.some((h) => h.isDemo);

  const kpis = [
    {
      label: 'Total Businesses Found',
      value: totalBusinessesFound,
      meta: `${history.length} completed searches`,
      icon: Building2,
      highlight: false
    },
    {
      label: 'Businesses With Website',
      value: totalWithWebsite,
      meta: `${100 - noWebsiteRate}% of discovered places`,
      icon: Globe,
      highlight: false
    },
    {
      label: 'No Website Listed',
      value: totalWithoutWebsite,
      meta: `${noWebsiteRate}% prime outreach targets`,
      icon: GlobeLock,
      highlight: true
    },
    {
      label: 'Total Saved Leads',
      value: totalSavedLeads,
      meta: `${convertedCount} converted clients`,
      icon: BookmarkCheck,
      highlight: false
    }
  ];

  return (
    <div className="space-y-6">
      {hasDemoItems && (
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-700">
            <span className="font-semibold text-[#092143]">Sample Demo Workspace Active:</span>{' '}
            Initial metrics, saved leads, and history rows below are realistic sample data for Skenetic Digital UI demonstration. Run a live search to append real Google Places API (New) results.
          </div>
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#092143] hover:text-[#9E7C16] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Run Live Search</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`rounded-xl p-5 border transition-colors ${
                kpi.highlight
                  ? 'bg-[#092143] border-[#092143] text-white'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <span
                  className={`text-xs font-medium ${
                    kpi.highlight ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {kpi.label}
                </span>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    kpi.highlight ? 'text-[#D4AF37]' : 'text-[#092143]'
                  }`}
                />
              </div>
              <p className="text-3xl font-bold font-mono tabular-nums tracking-tight">
                {kpi.value.toLocaleString()}
              </p>
              <p
                className={`text-xs mt-2 ${
                  kpi.highlight ? 'text-[#E2C45E]' : 'text-slate-500'
                }`}
              >
                {kpi.meta}
              </p>
            </div>
          );
        })}
      </section>

      {/* Primary Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WebsiteBreakdownChart
          withWebsite={totalWithWebsite}
          withoutWebsite={totalWithoutWebsite}
        />
        <SearchCategoryBarChart history={history} />
      </section>

      {/* Secondary Row: Recent Searches + Lead Pipeline */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Recent Searches</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Latest discovery queries across target regions
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-[#092143] hover:text-[#9E7C16] whitespace-nowrap cursor-pointer"
            >
              View All History
            </button>
          </div>

          {history.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-slate-600 mb-4">No searches recorded yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('search')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#092143] text-white text-xs font-medium"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Start Business Search</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-5">Location</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Results</th>
                    <th className="py-3 px-4 text-right">No Website</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {history.slice(0, 5).map((item) => {
                    const locationLabel = [item.area, item.city || item.district, item.country]
                      .filter(Boolean)
                      .join(', ');

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="font-medium text-slate-900 truncate max-w-[220px]">
                            {locationLabel}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {new Date(item.searchedAt).toLocaleDateString()}
                            {item.isDemo ? ' · Sample Data' : ' · Live Search'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                          {item.category}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900">
                          {item.totalResults}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#8A690E]">
                          {item.withoutWebsiteCount}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => onRerunSearch(item)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#092143] hover:text-[#9E7C16] whitespace-nowrap cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Re-run</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <LeadPipelineChart leads={leads} />

          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Active Session Results</h3>
              <p className="text-xs text-slate-500 mt-1">
                {currentResults.length > 0
                  ? `${currentResults.length} businesses loaded in your current Search Results view.`
                  : 'Run a business search to inspect live Google Business Profile records.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(currentResults.length > 0 ? 'results' : 'search')}
                className="px-4 py-2 rounded-lg bg-[#092143] text-white text-xs font-medium hover:bg-[#11305E] transition-colors cursor-pointer"
              >
                {currentResults.length > 0 ? 'Open Search Results' : 'Go to Business Search'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('export')}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Export Reports
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
