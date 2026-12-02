import React, { useMemo, useState } from 'react';
import {
  Search,
  Star,
  ExternalLink,
  Pencil,
  Trash2,
  RefreshCw,
  Globe,
  GlobeLock,
  X
} from 'lucide-react';
import { LEAD_STATUSES } from '../data/locations.js';

const STATUS_DOT_COLOR = {
  New: 'text-slate-700',
  Contacted: 'text-blue-700',
  Interested: 'text-[#8A690E]',
  'Follow-up': 'text-amber-700',
  Converted: 'text-emerald-700'
};

export default function MyLeadsPage({
  leads,
  onUpdateLead,
  onDeleteLead,
  onRefreshPlace,
  onNavigate
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [websiteFilter, setWebsiteFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingLead, setEditingLead] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [refreshingId, setRefreshingId] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(leads.map((l) => l.category).filter(Boolean)));
    return unique.sort();
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== 'All' && lead.leadStatus !== statusFilter) return false;
      if (websiteFilter === 'no_website' && lead.hasWebsite) return false;
      if (websiteFilter === 'with_website' && !lead.hasWebsite) return false;
      if (categoryFilter !== 'all' && lead.category !== categoryFilter) return false;
      if (!q) return true;

      return (
        lead.businessName.toLowerCase().includes(q) ||
        (lead.city || '').toLowerCase().includes(q) ||
        (lead.address || '').toLowerCase().includes(q) ||
        (lead.phone || '').toLowerCase().includes(q) ||
        (lead.notes || '').toLowerCase().includes(q)
      );
    });
  }, [leads, searchTerm, statusFilter, websiteFilter, categoryFilter]);

  const handleQuickStatusChange = async (lead, nextStatus) => {
    await onUpdateLead(lead.id, { leadStatus: nextStatus });
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    if (!editingLead) return;
    setSavingEdit(true);
    try {
      await onUpdateLead(editingLead.id, {
        leadStatus: editingLead.leadStatus,
        contactPerson: editingLead.contactPerson,
        followUpDate: editingLead.followUpDate,
        notes: editingLead.notes
      });
      setEditingLead(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRefresh = async (lead) => {
    if (!lead.placeId || lead.placeId.startsWith('sample_demo_')) return;
    setRefreshingId(lead.id);
    try {
      await onRefreshPlace(lead);
    } finally {
      setRefreshingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', ...LEAD_STATUSES].map((status) => {
              const active = statusFilter === status;
              const count =
                status === 'All'
                  ? leads.length
                  : leads.filter((l) => l.leadStatus === status).length;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#092143] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status} <span className="font-mono tabular-nums opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search leads or notes..."
                className="h-9 pl-8 pr-3 rounded-lg border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 w-52 focus:outline-none focus:ring-2 focus:ring-[#092143]"
              />
            </div>

            <select
              aria-label="Filter by website availability"
              value={websiteFilter}
              onChange={(e) => setWebsiteFilter(e.target.value)}
              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
            >
              <option value="all">All Website States</option>
              <option value="no_website">No Website Listed</option>
              <option value="with_website">With Website</option>
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredLeads.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-900">No leads match your filters</p>
            <p className="text-xs text-slate-500 mt-1">
              Adjust your search filters or discover new businesses in Business Search.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('search')}
              className="mt-4 px-4 py-2 rounded-lg bg-[#092143] text-white text-xs font-medium hover:bg-[#11305E] cursor-pointer"
            >
              Find Businesses
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Business</th>
                  <th className="py-3.5 px-4">Contact &amp; Website</th>
                  <th className="py-3.5 px-4">Rating</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Notes</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredLeads.map((lead) => {
                  const isDemo = Boolean(lead.isDemo);
                  const isConfirmingDelete = confirmDeleteId === lead.id;

                  return (
                    <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors align-top">
                      <td className="py-4 px-5 min-w-[220px]">
                        <div className="font-semibold text-slate-900">{lead.businessName}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {lead.category}
                          {lead.city ? ` · ${lead.city}` : ''}
                          {isDemo ? ' · Sample Demo' : ''}
                        </div>
                        <div className="text-xs text-slate-500 mt-1 max-w-[260px] leading-relaxed">
                          {lead.address}
                        </div>
                      </td>

                      <td className="py-4 px-4 min-w-[190px] space-y-1.5">
                        <div className="font-mono text-xs tabular-nums text-slate-800">
                          {lead.phone || 'No phone listed'}
                        </div>
                        {lead.hasWebsite ? (
                          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
                            <Globe className="w-3.5 h-3.5 shrink-0" />
                            <a
                              href={lead.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline truncate max-w-[170px]"
                            >
                              {lead.websiteUrl.replace(/^https?:\/\//, '')}
                            </a>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A690E]">
                            <GlobeLock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                            <span>No Website Listed</span>
                          </div>
                        )}
                        {lead.contactPerson && (
                          <div className="text-xs text-slate-600">
                            Contact: {lead.contactPerson}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        {lead.rating !== null && lead.rating !== undefined ? (
                          <div className="space-y-0.5">
                            <div className="inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums text-slate-900">
                              <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                              <span>{Number(lead.rating).toFixed(1)}</span>
                            </div>
                            <div className="text-xs font-mono tabular-nums text-slate-500">
                              {(lead.totalReviews || 0).toLocaleString()} reviews
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">N/A</span>
                        )}
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Lead status for ${lead.businessName}`}
                          value={lead.leadStatus}
                          onChange={(e) => handleQuickStatusChange(lead, e.target.value)}
                          className={`h-8 px-2.5 rounded-md border border-slate-300 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#092143] ${
                            STATUS_DOT_COLOR[lead.leadStatus] || 'text-slate-800'
                          }`}
                        >
                          {LEAD_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                        {lead.followUpDate && (
                          <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-1.5">
                            Follow-up: {lead.followUpDate}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 min-w-[210px] max-w-[260px]">
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                          {lead.notes || 'No outreach notes added yet.'}
                        </p>
                      </td>

                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteLead(lead.id);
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
                          <div className="inline-flex items-center gap-1.5">
                            {lead.googleMapsUri && (
                              <a
                                href={lead.googleMapsUri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 rounded-md border border-slate-200 text-slate-600 hover:text-[#092143] hover:bg-slate-50"
                                title="Open in Google Maps"
                                aria-label={`Open ${lead.businessName} in Google Maps`}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {!isDemo && lead.placeId && (
                              <button
                                type="button"
                                disabled={refreshingId === lead.id}
                                onClick={() => handleRefresh(lead)}
                                className="p-2 rounded-md border border-slate-200 text-slate-600 hover:text-[#092143] hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                                title="Refresh Place Details from Google"
                                aria-label={`Refresh ${lead.businessName} from Google`}
                              >
                                <RefreshCw
                                  className={`w-3.5 h-3.5 ${
                                    refreshingId === lead.id ? 'animate-spin' : ''
                                  }`}
                                />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setEditingLead({ ...lead })}
                              className="p-2 rounded-md border border-slate-200 text-slate-600 hover:text-[#092143] hover:bg-slate-50 cursor-pointer"
                              title="Edit lead notes & status"
                              aria-label={`Edit ${lead.businessName}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(lead.id)}
                              className="p-2 rounded-md border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 cursor-pointer"
                              title="Delete lead"
                              aria-label={`Delete ${lead.businessName}`}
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

      {/* Edit Lead Modal */}
      {editingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-[#092143] text-white flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold truncate">
                  {editingLead.businessName}
                </h3>
                <p className="text-xs text-[#E2C45E] truncate">
                  Update CRM Pipeline &amp; Outreach Notes
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingLead(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-status" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Lead Status
                  </label>
                  <select
                    id="edit-status"
                    value={editingLead.leadStatus}
                    onChange={(e) =>
                      setEditingLead({ ...editingLead, leadStatus: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                  >
                    {LEAD_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-followup" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Follow-up Date
                  </label>
                  <input
                    id="edit-followup"
                    type="date"
                    value={editingLead.followUpDate || ''}
                    onChange={(e) =>
                      setEditingLead({ ...editingLead, followUpDate: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-contact" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Contact Person / Decision Maker
                </label>
                <input
                  id="edit-contact"
                  type="text"
                  value={editingLead.contactPerson || ''}
                  onChange={(e) =>
                    setEditingLead({ ...editingLead, contactPerson: e.target.value })
                  }
                  placeholder="e.g., Owner or Practice Manager name"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                />
              </div>

              <div>
                <label htmlFor="edit-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Outreach Notes
                </label>
                <textarea
                  id="edit-notes"
                  rows={4}
                  value={editingLead.notes || ''}
                  onChange={(e) =>
                    setEditingLead({ ...editingLead, notes: e.target.value })
                  }
                  placeholder="Record call outcomes, pitch details, or proposal links..."
                  className="w-full p-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#092143]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingLead(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-lg bg-[#092143] text-white text-xs font-medium hover:bg-[#11305E] cursor-pointer disabled:opacity-60"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
