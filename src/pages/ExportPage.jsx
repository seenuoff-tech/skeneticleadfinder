import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, FileText, FileDown, Check } from 'lucide-react';
import { LEAD_STATUSES } from '../data/locations.js';
import {
  EXPORT_COLUMNS,
  exportToCsv,
  exportToExcel,
  exportToPdf
} from '../services/exportService.js';

export default function ExportPage({ leads, currentResults }) {
  const [source, setSource] = useState(
    currentResults.length > 0 ? 'results' : 'leads'
  );
  const [websiteFilter, setWebsiteFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('All');
  const [minRating, setMinRating] = useState('0');
  const [selectedColumns, setSelectedColumns] = useState(() =>
    EXPORT_COLUMNS.filter((c) => c.defaultSelected).map((c) => c.key)
  );
  const [lastExportMessage, setLastExportMessage] = useState('');

  const rawRows = source === 'results' ? currentResults : leads;

  const filteredRows = useMemo(() => {
    const ratingThreshold = Number(minRating || 0);
    return rawRows.filter((row) => {
      if (websiteFilter === 'no_website' && row.hasWebsite) return false;
      if (websiteFilter === 'with_website' && !row.hasWebsite) return false;
      if (source === 'leads' && statusFilter !== 'All' && row.leadStatus !== statusFilter) {
        return false;
      }
      if (ratingThreshold > 0 && (row.rating === null || row.rating < ratingThreshold)) {
        return false;
      }
      return true;
    });
  }, [rawRows, source, websiteFilter, statusFilter, minRating]);

  const toggleColumn = (key) => {
    setSelectedColumns((prev) => {
      if (prev.includes(key)) {
        if (prev.length === 1) return prev;
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const handleExport = (format) => {
    if (filteredRows.length === 0) return;
    const slug = source === 'results' ? 'search-results' : 'my-leads';

    if (format === 'xlsx') {
      exportToExcel(filteredRows, selectedColumns, slug);
      setLastExportMessage(`Downloaded Excel workbook (${filteredRows.length} rows).`);
    } else if (format === 'csv') {
      exportToCsv(filteredRows, selectedColumns, slug);
      setLastExportMessage(`Downloaded CSV file (${filteredRows.length} rows).`);
    } else if (format === 'pdf') {
      exportToPdf(filteredRows, selectedColumns, slug);
      setLastExportMessage(`Downloaded branded PDF report (${filteredRows.length} rows).`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuration & Export Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#092143]">
                Configure Export Dataset
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Filter records and choose columns before generating XLSX, PDF, or CSV files.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-[#092143]">
              {filteredRows.length} matching records
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Data Source
              </span>
              <div className="inline-flex w-full p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setSource('leads')}
                  className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    source === 'leads'
                      ? 'bg-[#092143] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  My Leads ({leads.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSource('results')}
                  className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    source === 'results'
                      ? 'bg-[#092143] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Search Results ({currentResults.length})
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="export-website-filter" className="block text-xs font-medium text-slate-700 mb-1.5">
                Website Availability
              </label>
              <select
                id="export-website-filter"
                value={websiteFilter}
                onChange={(e) => setWebsiteFilter(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
              >
                <option value="all">All Businesses</option>
                <option value="no_website">No Website Listed Only</option>
                <option value="with_website">With Website Only</option>
              </select>
            </div>

            {source === 'leads' && (
              <div>
                <label htmlFor="export-status-filter" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Lead Status
                </label>
                <select
                  id="export-status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                >
                  <option value="All">All Statuses</option>
                  {LEAD_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="export-rating-filter" className="block text-xs font-medium text-slate-700 mb-1.5">
                Minimum Google Rating
              </label>
              <select
                id="export-rating-filter"
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
              >
                <option value="0">Any Rating</option>
                <option value="3.5">3.5+ Stars</option>
                <option value="4.0">4.0+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Included Export Columns
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EXPORT_COLUMNS.map((col) => {
                const checked = selectedColumns.includes(col.key);
                return (
                  <label
                    key={col.key}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#092143] bg-slate-50 text-slate-900 font-medium'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleColumn(col.key)}
                      className="accent-[#092143]"
                    />
                    <span className="truncate">{col.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Download Panel */}
        <div className="bg-[#092143] text-white rounded-xl p-6 flex flex-col justify-between gap-6">
          <div>
            <h3 className="font-display text-lg font-semibold">Download Reports</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Generate formatted client outreach lists ready for Skenetic Digital sales teams.
            </p>
            <div className="mt-5 py-4 border-y border-white/10 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Rows to export</span>
                <span className="font-mono font-semibold tabular-nums text-[#E2C45E]">
                  {filteredRows.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">No Website prospects</span>
                <span className="font-mono font-semibold tabular-nums text-white">
                  {filteredRows.filter((r) => !r.hasWebsite).length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Selected columns</span>
                <span className="font-mono font-semibold tabular-nums text-white">
                  {selectedColumns.length}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              disabled={filteredRows.length === 0}
              onClick={() => handleExport('xlsx')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-[#D4AF37] text-[#092143] text-xs font-bold hover:bg-[#E2C45E] transition-colors cursor-pointer disabled:opacity-40"
            >
              <span className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export Excel (.xlsx)</span>
              </span>
              <FileDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={filteredRows.length === 0}
              onClick={() => handleExport('pdf')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-white text-[#092143] text-xs font-semibold hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-40"
            >
              <span className="flex items-center gap-2.5">
                <FileText className="w-4 h-4" />
                <span>Export Branded PDF (.pdf)</span>
              </span>
              <FileDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={filteredRows.length === 0}
              onClick={() => handleExport('csv')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-white/25 text-white text-xs font-medium hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40"
            >
              <span className="flex items-center gap-2.5">
                <FileDown className="w-4 h-4 text-[#D4AF37]" />
                <span>Export CSV (.csv)</span>
              </span>
              <span className="text-[11px] text-slate-300">UTF-8</span>
            </button>

            {lastExportMessage && (
              <div className="flex items-center gap-2 text-xs text-[#E2C45E] pt-1">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{lastExportMessage}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preview Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Export Preview (First 15 Filtered Rows)
          </h3>
          <span className="text-xs text-slate-500">
            Source: {source === 'results' ? 'Current Search Results' : 'My Saved Leads'}
          </span>
        </div>

        {filteredRows.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No records match your current export filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-5">Business Name</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Website Status</th>
                  <th className="py-3 px-4 text-right">Rating</th>
                  <th className="py-3 px-4 text-right">Reviews</th>
                  <th className="py-3 px-5">Lead Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredRows.slice(0, 15).map((row) => (
                  <tr key={row.placeId || row.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-medium text-slate-900">
                      {row.businessName}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                      {row.phone || 'Not Available'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={
                          row.hasWebsite
                            ? 'text-emerald-700 font-medium'
                            : 'text-[#8A690E] font-semibold'
                        }
                      >
                        {row.hasWebsite ? 'With Website' : 'No Website Listed'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                      {row.rating !== null && row.rating !== undefined ? row.rating : 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {(row.totalReviews || 0).toLocaleString()}
                    </td>
                    <td className="py-3 px-5 text-slate-700">
                      {row.leadStatus || 'Unsaved'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
