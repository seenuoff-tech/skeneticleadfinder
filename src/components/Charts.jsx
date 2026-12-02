import React, { useState } from 'react';

export function WebsiteBreakdownChart({ withWebsite, withoutWebsite }) {
  const [hoveredSlice, setHoveredSlice] = useState(null);
  const total = withWebsite + withoutWebsite;
  const noWebPct = total > 0 ? Math.round((withoutWebsite / total) * 100) : 0;
  const withWebPct = total > 0 ? 100 - noWebPct : 0;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const noWebDash = total > 0 ? (withoutWebsite / total) * circumference : 0;
  const withWebDash = total > 0 ? (withWebsite / total) * circumference : 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Website Availability Split</h3>
          <p className="text-xs text-slate-500 mt-1">
            Proportion of discovered businesses without a website on Google Business Profile
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
          {total} Total
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-8 my-auto">
        <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90" aria-label="Website availability donut chart">
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="16"
            />
            {total > 0 && (
              <>
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#092143"
                  strokeWidth="16"
                  strokeDasharray={`${withWebDash} ${circumference}`}
                  strokeDashoffset={0}
                  className="transition-opacity duration-200 cursor-pointer"
                  style={{ opacity: hoveredSlice && hoveredSlice !== 'with' ? 0.45 : 1 }}
                  onMouseEnter={() => setHoveredSlice('with')}
                  onMouseLeave={() => setHoveredSlice(null)}
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="16"
                  strokeDasharray={`${noWebDash} ${circumference}`}
                  strokeDashoffset={-withWebDash}
                  className="transition-opacity duration-200 cursor-pointer"
                  style={{ opacity: hoveredSlice && hoveredSlice !== 'without' ? 0.45 : 1 }}
                  onMouseEnter={() => setHoveredSlice('without')}
                  onMouseLeave={() => setHoveredSlice(null)}
                />
              </>
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-2xl font-bold font-mono tabular-nums text-[#092143]">
              {hoveredSlice === 'with' ? `${withWebPct}%` : `${noWebPct}%`}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              {hoveredSlice === 'with' ? 'With Website' : 'No Website'}
            </span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-4">
          <div
            onMouseEnter={() => setHoveredSlice('without')}
            onMouseLeave={() => setHoveredSlice(null)}
            className="flex items-center justify-between py-2.5 border-b border-slate-100 cursor-default"
          >
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-sm bg-[#D4AF37] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-slate-900">No Website Listed</p>
                <p className="text-xs text-slate-500">Primary web development prospects</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold font-mono tabular-nums text-slate-900">{withoutWebsite}</p>
              <p className="text-xs font-mono tabular-nums text-[#8A690E]">{noWebPct}%</p>
            </div>
          </div>

          <div
            onMouseEnter={() => setHoveredSlice('with')}
            onMouseLeave={() => setHoveredSlice(null)}
            className="flex items-center justify-between py-2.5 cursor-default"
          >
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-sm bg-[#092143] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-slate-900">With Website</p>
                <p className="text-xs text-slate-500">Redesign or SEO candidates</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold font-mono tabular-nums text-slate-900">{withWebsite}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500">{withWebPct}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SearchCategoryBarChart({ history }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const items = history.slice(0, 6).map((item) => ({
    label: item.category.split(' ')[0],
    fullLabel: `${item.category} · ${item.city || item.district || item.country}`,
    withWebsite: item.withWebsiteCount || 0,
    withoutWebsite: item.withoutWebsiteCount || 0,
    total: item.totalResults || 0
  }));

  const maxVal = Math.max(10, ...items.map((i) => i.total));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Discovery by Recent Search</h3>
          <p className="text-xs text-slate-500 mt-1">
            Comparison of businesses with websites vs. without websites across recent queries
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#D4AF37]" aria-hidden="true" />
            No Website
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#092143]" aria-hidden="true" />
            With Website
          </span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Run a search to populate category discovery charts.
        </div>
      ) : (
        <div className="space-y-3.5">
          {items.map((item, idx) => {
            const noWebWidth = Math.round((item.withoutWebsite / maxVal) * 100);
            const withWebWidth = Math.round((item.withWebsite / maxVal) * 100);
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={`${item.fullLabel}-${idx}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="group"
              >
                <div className="flex items-center justify-between text-xs mb-1.5 gap-4">
                  <span className="font-medium text-slate-700 truncate">{item.fullLabel}</span>
                  <span className="font-mono tabular-nums text-slate-600 shrink-0">
                    <span className="text-[#8A690E] font-semibold">{item.withoutWebsite} no site</span>
                    {' · '}
                    <span>{item.total} total</span>
                  </span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-sm overflow-hidden flex">
                  <div
                    className="h-full bg-[#D4AF37] transition-opacity duration-150"
                    style={{
                      width: `${noWebWidth}%`,
                      opacity: hoveredIdx !== null && !isHovered ? 0.55 : 1
                    }}
                    title={`No Website: ${item.withoutWebsite}`}
                  />
                  <div
                    className="h-full bg-[#092143] transition-opacity duration-150"
                    style={{
                      width: `${withWebWidth}%`,
                      opacity: hoveredIdx !== null && !isHovered ? 0.55 : 1
                    }}
                    title={`With Website: ${item.withWebsite}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function LeadPipelineChart({ leads }) {
  const stages = ['New', 'Contacted', 'Interested', 'Follow-up', 'Converted'];
  const counts = stages.map((stage) => ({
    stage,
    count: leads.filter((l) => l.leadStatus === stage).length
  }));
  const maxStage = Math.max(1, ...counts.map((c) => c.count));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Lead Pipeline Distribution</h3>
          <p className="text-xs text-slate-500 mt-1">Current outreach stage breakdown across saved leads</p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500">{leads.length} Saved</span>
      </div>

      <div className="grid grid-cols-5 gap-3 items-end pt-2">
        {counts.map((item) => {
          const heightPx = Math.max(12, Math.round((item.count / maxStage) * 92));
          const isConverted = item.stage === 'Converted';
          return (
            <div key={item.stage} className="flex flex-col items-center">
              <span className="text-sm font-semibold font-mono tabular-nums text-slate-900 mb-2">
                {item.count}
              </span>
              <div className="w-full max-w-[44px] h-24 flex items-end justify-center bg-slate-50 rounded-md p-1">
                <div
                  className={`w-full rounded-sm transition-all duration-300 ${
                    isConverted ? 'bg-[#D4AF37]' : 'bg-[#092143]'
                  }`}
                  style={{ height: `${heightPx}px` }}
                />
              </div>
              <span className="text-xs text-slate-600 mt-2 text-center truncate w-full">
                {item.stage}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
