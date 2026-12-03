import 'dotenv/config';
import express from 'express';
import { Country, State, City } from 'country-state-city';
import {
  initDatabase,
  getStorageMode,
  listLeads,
  saveLead,
  updateLead,
  removeLead,
  listSearchHistory,
  addSearchHistory,
  removeSearchHistory,
  findUserByEmail,
  findUserById
} from './db/database.js';
import {
  verifyPassword,
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
  getSessionFromRequest,
  requireAuth
} from './services/authService.js';
import {
  getServerPlacesApiKey,
  searchBusinesses,
  refreshPlaceById
} from './services/googlePlacesService.js';

let appPromise = null;

export async function createApiApp() {
  await initDatabase();

  const app = express();

  // Support serverless runtimes (e.g. Vercel) that may pre-parse req.body before Express
  app.use((req, _res, next) => {
    if (req.body !== undefined && !req._body) {
      req._body = true;
    }
    next();
  });
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      placesApiConfigured: Boolean(getServerPlacesApiKey()),
      storageMode: getStorageMode()
    });
  });

  // ---- Authentication (Login only) ----
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email = '', password = '' } = req.body || {};
      const user = await findUserByEmail(email);
      if (!user || !verifyPassword(String(password), user.password_hash)) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      setSessionCookie(res, createSessionToken(user.id));
      res.json({ user: { id: user.id, name: user.name, email: user.email } });
    } catch (err) {
      res.status(500).json({ error: err.message || 'Login failed.' });
    }
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', async (req, res) => {
    try {
      const session = getSessionFromRequest(req);
      if (!session) return res.status(401).json({ error: 'Not logged in.' });
      const user = await findUserById(session.uid);
      if (!user) return res.status(401).json({ error: 'Not logged in.' });
      res.json({ user: { id: user.id, name: user.name, email: user.email } });
    } catch (err) {
      res.status(500).json({ error: err.message || 'Session check failed.' });
    }
  });

  // All remaining /api routes require login
  app.use('/api', requireAuth);

  // ---- Geography (all countries, states, cities) ----
  const byName = (a, b) => a.name.localeCompare(b.name);
  app.get('/api/geo/countries', (_req, res) => {
    res.json({
      countries: Country.getAllCountries()
        .map((c) => ({ code: c.isoCode, name: c.name }))
        .sort(byName)
    });
  });
  app.get('/api/geo/states/:countryCode', (req, res) => {
    res.json({
      states: State.getStatesOfCountry(req.params.countryCode)
        .map((s) => ({ code: s.isoCode, name: s.name }))
        .sort(byName)
    });
  });
  app.get('/api/geo/cities/:countryCode/:stateCode?', (req, res) => {
    const { countryCode, stateCode } = req.params;
    const list = stateCode
      ? City.getCitiesOfState(countryCode, stateCode)
      : City.getCitiesOfCountry(countryCode) || [];
    const names = [...new Set(list.map((c) => c.name))].sort((a, b) => a.localeCompare(b));
    res.json({ cities: names });
  });

  // Live Google Places API (New) Text Search endpoint
  app.post('/api/places/search', async (req, res) => {
    try {
      const {
        country = '',
        countryCode = '',
        state = '',
        district = '',
        city = '',
        area = '',
        category = '',
        includedType = '',
        websiteFilter = 'all',
        resultsPerPage = 20,
        pageToken = ''
      } = req.body || {};

      if (!String(category).trim()) {
        return res.status(400).json({ error: 'Business category is required.' });
      }

      const result = await searchBusinesses({
        country,
        countryCode,
        state,
        district,
        city,
        area,
        category,
        includedType,
        resultsPerPage,
        pageToken
      });

      const allPlaces = result.places;
      const withWebsiteCount = allPlaces.filter((p) => p.hasWebsite).length;
      const withoutWebsiteCount = allPlaces.filter((p) => !p.hasWebsite).length;

      let filteredPlaces = allPlaces;
      if (websiteFilter === 'with_website') {
        filteredPlaces = allPlaces.filter((p) => p.hasWebsite);
      } else if (websiteFilter === 'no_website') {
        filteredPlaces = allPlaces.filter((p) => !p.hasWebsite);
      }

      // Record initial searches in Search History (skip pagination continuations)
      let historyRecord = null;
      if (!pageToken) {
        historyRecord = await addSearchHistory({
          country: country || 'Unspecified',
          state,
          district,
          city,
          area,
          category,
          websiteFilter,
          resultsPerPage,
          totalResults: allPlaces.length,
          withWebsiteCount,
          withoutWebsiteCount,
          sourceMode: 'google_places_live',
          isDemo: false
        });
      }

      res.json({
        textQuery: result.textQuery,
        places: filteredPlaces,
        unfilteredCount: allPlaces.length,
        withWebsiteCount,
        withoutWebsiteCount,
        nextPageToken: result.nextPageToken,
        attribution: result.attribution,
        historyRecord
      });
    } catch (err) {
      const status = err.statusCode || 500;
      res.status(status).json({
        error: err.message || 'Failed to query Google Places API.',
        quotaExceeded: Boolean(err.quotaExceeded),
        missingApiKey: Boolean(err.missingApiKey),
        apiStatus: err.apiStatus || ''
      });
    }
  });

  // Refresh a saved lead via Place Details (New) using its canonical place_id
  app.get('/api/places/:placeId', async (req, res) => {
    try {
      const place = await refreshPlaceById(req.params.placeId);
      res.json({ place });
    } catch (err) {
      const status = err.statusCode || 500;
      res.status(status).json({
        error: err.message || 'Failed to refresh place details.',
        quotaExceeded: Boolean(err.quotaExceeded),
        missingApiKey: Boolean(err.missingApiKey)
      });
    }
  });

  // Saved Leads CRUD
  app.get('/api/leads', async (_req, res) => {
    try {
      const leads = await listLeads();
      res.json({ leads, storageMode: getStorageMode() });
    } catch (err) {
      res.status(500).json({ error: err.message || 'Failed to load leads.' });
    }
  });

  app.post('/api/leads', async (req, res) => {
    try {
      const lead = await saveLead(req.body || {});
      res.status(201).json({ lead });
    } catch (err) {
      res.status(400).json({ error: err.message || 'Failed to save lead.' });
    }
  });

  app.patch('/api/leads/:id', async (req, res) => {
    try {
      const lead = await updateLead(req.params.id, req.body || {});
      if (!lead) {
        return res.status(404).json({ error: 'Lead not found.' });
      }
      res.json({ lead });
    } catch (err) {
      res.status(400).json({ error: err.message || 'Failed to update lead.' });
    }
  });

  app.delete('/api/leads/:id', async (req, res) => {
    try {
      const deleted = await removeLead(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Lead not found.' });
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(400).json({ error: err.message || 'Failed to delete lead.' });
    }
  });

  // Search History CRUD
  app.get('/api/history', async (_req, res) => {
    try {
      const history = await listSearchHistory();
      res.json({ history, storageMode: getStorageMode() });
    } catch (err) {
      res.status(500).json({ error: err.message || 'Failed to load search history.' });
    }
  });

  app.post('/api/history', async (req, res) => {
    try {
      const record = await addSearchHistory(req.body || {});
      res.status(201).json({ record });
    } catch (err) {
      res.status(400).json({ error: err.message || 'Failed to create history record.' });
    }
  });

  app.delete('/api/history/:id', async (req, res) => {
    try {
      const deleted = await removeSearchHistory(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Search history record not found.' });
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(400).json({ error: err.message || 'Failed to delete history record.' });
    }
  });

  return app;
}

export function getApp() {
  if (!appPromise) {
    appPromise = createApiApp().catch((err) => {
      appPromise = null;
      throw err;
    });
  }
  return appPromise;
}
