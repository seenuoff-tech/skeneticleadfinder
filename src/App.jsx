import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Layout from './components/Layout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import BusinessSearchPage from './pages/BusinessSearchPage.jsx';
import SearchResultsPage from './pages/SearchResultsPage.jsx';
import MyLeadsPage from './pages/MyLeadsPage.jsx';
import SearchHistoryPage from './pages/SearchHistoryPage.jsx';
import ExportPage from './pages/ExportPage.jsx';
import { BUSINESS_CATEGORIES } from './data/locations.js';
import {
  SAMPLE_PREVIEW_RESULTS,
  SAMPLE_SAVED_LEADS,
  SAMPLE_SEARCH_HISTORY
} from './data/sampleData.js';
import {
  fetchSystemHealth,
  fetchSavedLeads,
  fetchSearchHistory,
  searchGooglePlaces,
  saveBusinessLead,
  updateSavedLead,
  deleteSavedLead,
  deleteSearchHistoryRecord,
  refreshGooglePlace
} from './services/apiClient.js';

const PAGE_HEADERS = {
  dashboard: {
    title: 'Executive Dashboard',
    subtitle: 'Lead discovery velocity, website gaps, and Skenetic Digital outreach pipeline'
  },
  search: {
    title: 'Business Search',
    subtitle: 'Query Google Business Profiles by country, state, district, city, and category'
  },
  results: {
    title: 'Search Results',
    subtitle: 'Inspect business details, website availability, ratings, and save qualified leads'
  },
  leads: {
    title: 'My Leads',
    subtitle: 'Manage saved prospects, outreach statuses, follow-ups, and notes'
  },
  history: {
    title: 'Search History',
    subtitle: 'Review past searches and re-run target region queries'
  },
  export: {
    title: 'Export Center',
    subtitle: 'Download filtered business reports in Excel (.xlsx), PDF, or CSV format'
  }
};

export default function App({ user, onLogout }) {
  const [activePage, setActivePage] = useState('dashboard');
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [placesApiConfigured, setPlacesApiConfigured] = useState(false);
  const [storageMode, setStorageMode] = useState('memory-demo');

  const [leads, setLeads] = useState(SAMPLE_SAVED_LEADS);
  const [history, setHistory] = useState(SAMPLE_SEARCH_HISTORY);

  const [searchParams, setSearchParams] = useState({
    country: 'India',
    countryCode: 'IN',
    state: 'Tamil Nadu',
    district: 'Chennai',
    city: 'Chennai',
    area: '',
    categoryId: 'dentist',
    category: 'Dental Clinics',
    customCategory: '',
    websiteFilter: 'all',
    resultsPerPage: 20
  });

  const [countries, setCountries] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [currentResults, setCurrentResults] = useState([]);
  const [searchMeta, setSearchMeta] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((current) => (current === msg ? '' : current));
    }, 3000);
  };

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitialData() {
      try {
        const [healthRes, leadsRes, historyRes, countriesRes] = await Promise.all([
          fetchSystemHealth(),
          fetchSavedLeads(),
          fetchSearchHistory(),
          fetch('/api/geo/countries').then((r) => (r.ok ? r.json() : null)).catch(() => null)
        ]);
        if (!active) return;
        setPlacesApiConfigured(Boolean(healthRes?.placesApiConfigured));
        setStorageMode(healthRes?.storageMode || 'memory-demo');
        if (Array.isArray(leadsRes?.leads)) {
          setLeads(leadsRes.leads);
        }
        if (Array.isArray(historyRes?.history)) {
          setHistory(historyRes.history);
        }
        if (Array.isArray(countriesRes?.countries)) {
          setCountries(countriesRes.countries);
        }
      } catch (err) {
        console.warn('Unable to reach backend on startup:', err.message);
      }
    }
    loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  const handleRunSearch = async (paramsToRun) => {
    setSearchLoading(true);
    setSearchError('');

    try {
      const catEntry = BUSINESS_CATEGORIES.find((c) => c.id === paramsToRun.categoryId);
      const includedType =
        paramsToRun.categoryId && paramsToRun.categoryId !== 'custom'
          ? paramsToRun.categoryId
          : '';
      const categoryQuery =
        paramsToRun.categoryId === 'custom'
          ? paramsToRun.category
          : catEntry?.queryTerm || paramsToRun.category;

      const data = await searchGooglePlaces({
        country: paramsToRun.country,
        countryCode: paramsToRun.countryCode,
        state: paramsToRun.state,
        district: paramsToRun.district,
        city: paramsToRun.city,
        area: paramsToRun.area,
        category: categoryQuery,
        includedType,
        websiteFilter: paramsToRun.websiteFilter,
        resultsPerPage: paramsToRun.resultsPerPage
      });

      setCurrentResults(data.places || []);
      setSearchMeta({
        textQuery: data.textQuery,
        websiteFilter: paramsToRun.websiteFilter,
        nextPageToken: data.nextPageToken || null,
        attribution: data.attribution,
        isDemoPreview: false,
        params: { ...paramsToRun, categoryQuery, includedType }
      });

      if (data.historyRecord) {
        setHistory((prev) => [data.historyRecord, ...prev]);
      }

      setActivePage('results');
      showToast(`Found ${data.places?.length || 0} matching businesses.`);
    } catch (err) {
      setSearchError(err.message || 'Unable to complete Google Places search.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleLoadNextPage = async () => {
    if (!searchMeta?.nextPageToken || !searchMeta?.params) return;
    setLoadingMore(true);
    try {
      const p = searchMeta.params;
      const data = await searchGooglePlaces({
        country: p.country,
        countryCode: p.countryCode,
        state: p.state,
        district: p.district,
        city: p.city,
        area: p.area,
        category: p.categoryQuery,
        includedType: p.includedType,
        websiteFilter: p.websiteFilter,
        resultsPerPage: p.resultsPerPage,
        pageToken: searchMeta.nextPageToken
      });

      setCurrentResults((prev) => {
        const existingIds = new Set(prev.map((item) => item.placeId));
        const uniqueNew = (data.places || []).filter((item) => !existingIds.has(item.placeId));
        return [...prev, ...uniqueNew];
      });
      setSearchMeta((prev) => ({
        ...prev,
        nextPageToken: data.nextPageToken || null
      }));
    } catch (err) {
      showToast(err.message || 'Could not load next page.');
    } finally {
      setLoadingMore(false);
    }
  };

  const handleLoadSamplePreview = () => {
    setSearchError('');
    setCurrentResults(SAMPLE_PREVIEW_RESULTS);
    setSearchMeta({
      textQuery: 'Dental Clinics in Chennai, Tamil Nadu, India (Sample Preview)',
      websiteFilter: searchParams.websiteFilter || 'all',
      nextPageToken: null,
      isDemoPreview: true,
      params: searchParams
    });
    setActivePage('results');
    showToast('Loaded illustrative sample preview dataset.');
  };

  const handleSaveLead = async (business) => {
    try {
      const { lead } = await saveBusinessLead({
        ...business,
        country: searchParams.country,
        state: searchParams.state,
        district: searchParams.district,
        city: searchParams.city,
        area: searchParams.area,
        leadStatus: 'New',
        isDemo: Boolean(business.isDemo)
      });

      setLeads((prev) => {
        const exists = prev.some((l) => l.placeId === lead.placeId);
        if (exists) {
          return prev.map((l) => (l.placeId === lead.placeId ? lead : l));
        }
        return [lead, ...prev];
      });
      showToast(`Saved "${business.businessName}" to My Leads.`);
    } catch (err) {
      showToast(err.message || 'Failed to save lead.');
    }
  };

  const handleUpdateLead = async (id, updates) => {
    try {
      const { lead } = await updateSavedLead(id, updates);
      setLeads((prev) => prev.map((l) => (l.id === id ? lead : l)));
      showToast('Lead updated.');
    } catch (err) {
      showToast(err.message || 'Failed to update lead.');
    }
  };

  const handleDeleteLead = async (id) => {
    try {
      await deleteSavedLead(id);
      setLeads((prev) => prev.filter((l) => l.id !== id));
      showToast('Lead removed.');
    } catch (err) {
      showToast(err.message || 'Failed to delete lead.');
    }
  };

  const handleRefreshPlace = async (lead) => {
    try {
      const { place } = await refreshGooglePlace(lead.placeId);
      const { lead: updated } = await updateSavedLead(lead.id, {
        phone: place.phone,
        websiteUrl: place.websiteUrl,
        hasWebsite: place.hasWebsite,
        rating: place.rating,
        totalReviews: place.totalReviews,
        address: place.address,
        googleMapsUri: place.googleMapsUri,
        refreshed: true
      });
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? updated : l)));
      showToast(`Refreshed "${lead.businessName}" from Google Places.`);
    } catch (err) {
      showToast(err.message || 'Failed to refresh place details.');
    }
  };

  const handleDeleteHistory = async (id) => {
    try {
      await deleteSearchHistoryRecord(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      showToast('Search history record deleted.');
    } catch (err) {
      showToast(err.message || 'Failed to delete history record.');
    }
  };

  const handleRerunSearch = (historyItem) => {
    const matchedCat = BUSINESS_CATEGORIES.find(
      (c) =>
        c.label.toLowerCase() === (historyItem.category || '').toLowerCase() ||
        c.queryTerm.toLowerCase() === (historyItem.category || '').toLowerCase()
    );
    const matchedCountry = countries.find(
      (c) => c.name.toLowerCase() === (historyItem.country || '').toLowerCase()
    );

    const nextParams = {
      country: historyItem.country || 'India',
      countryCode:
        matchedCountry?.code ||
        (historyItem.country === 'United States'
          ? 'US'
          : historyItem.country === 'United Kingdom'
          ? 'GB'
          : 'IN'),
      state: historyItem.state || '',
      district: historyItem.district || '',
      city: historyItem.city || '',
      area: historyItem.area || '',
      categoryId: matchedCat ? matchedCat.id : 'custom',
      category: historyItem.category || 'Dental Clinics',
      customCategory: matchedCat ? '' : historyItem.category || '',
      websiteFilter: historyItem.websiteFilter || 'all',
      resultsPerPage: historyItem.resultsPerPage || 20
    };

    setSearchParams(nextParams);
    setActivePage('search');
  };

  const headerInfo = PAGE_HEADERS[activePage] || PAGE_HEADERS.dashboard;

  return (
    <Layout
      activePage={activePage}
      onNavigate={setActivePage}
      pageTitle={headerInfo.title}
      pageSubtitle={headerInfo.subtitle}
      savedLeadsCount={leads.length}
      resultsCount={currentResults.length}
      quotaExceeded={quotaExceeded}
      placesApiConfigured={placesApiConfigured}
      storageMode={storageMode}
      user={user}
      onLogout={onLogout}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activePage}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {activePage === 'dashboard' && (
            <DashboardPage
              leads={leads}
              history={history}
              currentResults={currentResults}
              onNavigate={setActivePage}
              onRerunSearch={handleRerunSearch}
            />
          )}

          {activePage === 'search' && (
            <BusinessSearchPage
              searchParams={searchParams}
              onChangeParams={setSearchParams}
              onSearch={handleRunSearch}
              onLoadSamplePreview={handleLoadSamplePreview}
              loading={searchLoading}
              error={searchError}
              placesApiConfigured={placesApiConfigured}
            />
          )}

          {activePage === 'results' && (
            <SearchResultsPage
              results={currentResults}
              searchMeta={searchMeta}
              savedLeads={leads}
              onSaveLead={handleSaveLead}
              onLoadNextPage={handleLoadNextPage}
              loadingMore={loadingMore}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'leads' && (
            <MyLeadsPage
              leads={leads}
              onUpdateLead={handleUpdateLead}
              onDeleteLead={handleDeleteLead}
              onRefreshPlace={handleRefreshPlace}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'history' && (
            <SearchHistoryPage
              history={history}
              onRerunSearch={handleRerunSearch}
              onDeleteHistory={handleDeleteHistory}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'export' && (
            <ExportPage leads={leads} currentResults={currentResults} />
          )}
        </motion.div>
      </AnimatePresence>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#092143] text-white border border-[#D4AF37]/60 px-4 py-2.5 rounded-lg shadow-lg text-xs font-medium"
        >
          {toast}
        </div>
      )}
    </Layout>
  );
}
