import React, { useState } from 'react';
import {
  LayoutDashboard,
  Search,
  TableProperties,
  BookmarkCheck,
  History,
  FileDown,
  Menu,
  X,
  Plus,
  LogOut
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'search', label: 'Business Search', icon: Search },
  { id: 'results', label: 'Search Results', icon: TableProperties },
  { id: 'leads', label: 'My Leads', icon: BookmarkCheck },
  { id: 'history', label: 'Search History', icon: History },
  { id: 'export', label: 'Export', icon: FileDown }
];

export default function Layout({
  activePage,
  onNavigate,
  pageTitle,
  pageSubtitle,
  savedLeadsCount,
  resultsCount,
  quotaExceeded,
  placesApiConfigured,
  storageMode,
  user,
  onLogout,
  children
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (pageId) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#092143] text-white z-30">
          <div className="flex items-center gap-3 px-6 h-16 border-b border-white/10 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#D4AF37] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#092143]" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M12 2L19 7V17L12 22L5 17V7L12 2Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="font-display font-bold text-sm tracking-tight text-white block truncate">
                Skenetic Digital
              </span>
              <span className="text-[11px] text-[#E2C45E] block truncate">
                Lead Finder
              </span>
            </div>
          </div>

          <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              const count =
                item.id === 'leads'
                  ? savedLeadsCount
                  : item.id === 'results'
                  ? resultsCount
                  : null;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#D4AF37]' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {count !== null && count > 0 && (
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        isActive ? 'text-[#E2C45E]' : 'text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="px-5 py-4 border-t border-white/10 text-xs text-slate-300 space-y-1.5">
            <p className="font-medium text-white">Integration Summary</p>
            <p className="text-slate-400">
              Places API:{' '}
              <span className="text-slate-200">
                {placesApiConfigured ? 'Configured (Server)' : 'Key Pending'}
              </span>
            </p>
            <p className="text-slate-400">
              Storage:{' '}
              <span className="text-slate-200">
                {storageMode === 'mysql' ? 'MySQL Connected' : 'Sample Demo Store'}
              </span>
            </p>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/50"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative w-72 max-w-[85vw] bg-[#092143] text-white flex flex-col h-full shadow-xl">
              <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
                <span className="font-display font-bold text-sm text-white">
                  Skenetic Digital Lead Finder
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#D4AF37]' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
          <header className="bg-white border-b border-slate-200 h-16 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-lg font-semibold text-[#092143] truncate">
                  {pageTitle}
                </h1>
                {pageSubtitle && (
                  <p className="text-xs text-slate-500 truncate hidden sm:block">
                    {pageSubtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <span className="hidden md:inline text-xs text-slate-500 whitespace-nowrap">
                {user?.name || 'Skenetic Digital Workspace'}
              </span>
              <button
                type="button"
                onClick={() => handleNav('search')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#092143] text-white text-xs font-medium hover:bg-[#11305E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>New Search</span>
              </button>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-100 cursor-pointer"
                  aria-label="Log out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              )}
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
            {children}
          </main>

          <footer className="px-4 sm:px-8 py-4 border-t border-slate-200 bg-white text-xs text-slate-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <span>Skenetic Digital Lead Finder · Internal Lead Discovery &amp; Outreach Platform</span>
            <span>Place listings powered by Google Places API (New)</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
