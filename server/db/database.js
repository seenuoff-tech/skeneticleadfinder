import mysql from 'mysql2/promise';
import { SAMPLE_SAVED_LEADS, SAMPLE_SEARCH_HISTORY } from '../../src/data/sampleData.js';

const VALID_LEAD_STATUSES = ['New', 'Contacted', 'Interested', 'Follow-up', 'Converted'];
const VALID_WEBSITE_FILTERS = ['all', 'with_website', 'no_website'];

let pool = null;
let storageMode = 'memory-demo';
let memoryLeads = SAMPLE_SAVED_LEADS.map((lead) => ({ ...lead }));
let memoryHistory = SAMPLE_SEARCH_HISTORY.map((item) => ({ ...item }));
let nextLeadId = 2000;
let nextHistoryId = 1000;

export async function initDatabase() {
  const host = process.env.MYSQL_HOST;
  const user = process.env.MYSQL_USER;
  const database = process.env.MYSQL_DATABASE || 'skenetic_lead_finder';

  if (!host || !user) {
    storageMode = 'memory-demo';
    return { mode: storageMode };
  }

  try {
    const ssl = process.env.MYSQL_SSL === 'true'
      ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
      : undefined;
    const baseConfig = {
      host,
      port: Number(process.env.MYSQL_PORT || 3306),
      user,
      password: process.env.MYSQL_PASSWORD || '',
      ssl
    };

    const makePool = () =>
      mysql.createPool({
        ...baseConfig,
        database,
        waitForConnections: true,
        connectionLimit: process.env.VERCEL ? 3 : 10,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 10000
      });

    pool = makePool();
    try {
      await pool.query('SELECT 1');
    } catch (dbErr) {
      if (dbErr?.code !== 'ER_BAD_DB_ERROR') throw dbErr;
      await pool.end().catch(() => {});
      const bootstrap = await mysql.createConnection(baseConfig);
      await bootstrap.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
      await bootstrap.end();
      pool = makePool();
      await pool.query('SELECT 1');
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS saved_leads (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        place_id VARCHAR(255) NOT NULL,
        business_name VARCHAR(255) NOT NULL,
        category VARCHAR(120) DEFAULT NULL,
        phone_number VARCHAR(64) DEFAULT NULL,
        formatted_address VARCHAR(500) DEFAULT NULL,
        website_url VARCHAR(500) DEFAULT NULL,
        has_website TINYINT(1) NOT NULL DEFAULT 0,
        rating DECIMAL(2, 1) DEFAULT NULL,
        total_reviews INT UNSIGNED NOT NULL DEFAULT 0,
        google_maps_uri VARCHAR(500) DEFAULT NULL,
        country VARCHAR(100) DEFAULT NULL,
        state VARCHAR(100) DEFAULT NULL,
        district VARCHAR(100) DEFAULT NULL,
        city VARCHAR(100) DEFAULT NULL,
        area VARCHAR(150) DEFAULT NULL,
        lead_status ENUM('New', 'Contacted', 'Interested', 'Follow-up', 'Converted') NOT NULL DEFAULT 'New',
        contact_person VARCHAR(150) DEFAULT NULL,
        follow_up_date DATE DEFAULT NULL,
        notes TEXT DEFAULT NULL,
        is_demo TINYINT(1) NOT NULL DEFAULT 0,
        last_refreshed_at DATETIME DEFAULT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_saved_leads_place_id (place_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS search_history (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        country VARCHAR(100) NOT NULL,
        state VARCHAR(100) DEFAULT NULL,
        district VARCHAR(100) DEFAULT NULL,
        city VARCHAR(100) DEFAULT NULL,
        area VARCHAR(150) DEFAULT NULL,
        category VARCHAR(120) NOT NULL,
        website_filter ENUM('all', 'with_website', 'no_website') NOT NULL DEFAULT 'all',
        results_per_page SMALLINT UNSIGNED NOT NULL DEFAULT 20,
        total_results INT UNSIGNED NOT NULL DEFAULT 0,
        with_website_count INT UNSIGNED NOT NULL DEFAULT 0,
        without_website_count INT UNSIGNED NOT NULL DEFAULT 0,
        source_mode ENUM('google_places_live', 'sample_demo') NOT NULL DEFAULT 'google_places_live',
        is_demo TINYINT(1) NOT NULL DEFAULT 0,
        searched_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(255) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_users_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    storageMode = 'mysql';
    return { mode: storageMode };
  } catch (err) {
    console.warn('[Database] MySQL unavailable, falling back to demo memory store:', err.message);
    pool = null;
    storageMode = 'memory-demo';
    return { mode: storageMode };
  }
}

export function getStorageMode() {
  return storageMode;
}

const TRANSIENT_DB_ERRORS = new Set([
  'ECONNRESET',
  'PROTOCOL_CONNECTION_LOST',
  'ETIMEDOUT',
  'EPIPE',
  'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR'
]);

async function runPool(method, sql, params) {
  const exec = () => (params !== undefined ? pool[method](sql, params) : pool[method](sql));
  try {
    return await exec();
  } catch (err) {
    const isTransient = TRANSIENT_DB_ERRORS.has(err?.code) || Boolean(err?.fatal) || /ECONNRESET|Connection lost/i.test(err?.message || '');
    if (!isTransient) throw err;
    return await exec();
  }
}

// ---- Users ----
let memoryUsers = [];
let nextUserId = 1;

export async function findUserByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (pool) {
    const [rows] = await runPool('query', 'SELECT * FROM users WHERE email = ? LIMIT 1', [normalized]);
    return rows[0] || null;
  }
  return memoryUsers.find((u) => u.email === normalized) || null;
}

export async function findUserById(id) {
  if (pool) {
    const [rows] = await runPool('query', 'SELECT * FROM users WHERE id = ? LIMIT 1', [Number(id)]);
    return rows[0] || null;
  }
  return memoryUsers.find((u) => u.id === Number(id)) || null;
}

export async function createUser({ name, email, passwordHash }) {
  const normalized = String(email || '').trim().toLowerCase();
  if (pool) {
    const [result] = await runPool(
      'query',
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, normalized, passwordHash]
    );
    return { id: result.insertId, name, email: normalized };
  }
  const user = { id: nextUserId++, name, email: normalized, password_hash: passwordHash };
  memoryUsers.push(user);
  return { id: user.id, name, email: normalized };
}

function mapLeadRow(row) {
  return {
    id: row.id,
    placeId: row.place_id,
    businessName: row.business_name,
    category: row.category || '',
    phone: row.phone_number || '',
    address: row.formatted_address || '',
    websiteUrl: row.website_url || '',
    hasWebsite: Boolean(row.has_website),
    rating: row.rating !== null ? Number(row.rating) : null,
    totalReviews: Number(row.total_reviews || 0),
    googleMapsUri: row.google_maps_uri || '',
    country: row.country || '',
    state: row.state || '',
    district: row.district || '',
    city: row.city || '',
    area: row.area || '',
    leadStatus: row.lead_status || 'New',
    contactPerson: row.contact_person || '',
    followUpDate: row.follow_up_date
      ? new Date(row.follow_up_date).toISOString().slice(0, 10)
      : '',
    notes: row.notes || '',
    isDemo: Boolean(row.is_demo),
    lastRefreshedAt: row.last_refreshed_at ? new Date(row.last_refreshed_at).toISOString() : null,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString()
  };
}

function mapHistoryRow(row) {
  return {
    id: row.id,
    country: row.country,
    state: row.state || '',
    district: row.district || '',
    city: row.city || '',
    area: row.area || '',
    category: row.category,
    websiteFilter: row.website_filter || 'all',
    resultsPerPage: Number(row.results_per_page || 20),
    totalResults: Number(row.total_results || 0),
    withWebsiteCount: Number(row.with_website_count || 0),
    withoutWebsiteCount: Number(row.without_website_count || 0),
    sourceMode: row.source_mode || 'google_places_live',
    isDemo: Boolean(row.is_demo),
    searchedAt: row.searched_at ? new Date(row.searched_at).toISOString() : new Date().toISOString()
  };
}

export async function listLeads() {
  if (pool) {
    const [rows] = await runPool('execute', 'SELECT * FROM saved_leads ORDER BY updated_at DESC, id DESC');
    return rows.map(mapLeadRow);
  }
  return [...memoryLeads].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export async function saveLead(payload) {
  const placeId = String(payload.placeId || '').trim();
  const businessName = String(payload.businessName || '').trim();
  if (!placeId || !businessName) {
    throw new Error('placeId and businessName are required.');
  }

  const leadStatus = VALID_LEAD_STATUSES.includes(payload.leadStatus) ? payload.leadStatus : 'New';
  const websiteUrl = String(payload.websiteUrl || '').trim();
  const hasWebsite = Boolean(payload.hasWebsite ?? Boolean(websiteUrl));

  if (pool) {
    await runPool('execute', 
      `INSERT INTO saved_leads (
        place_id, business_name, category, phone_number, formatted_address,
        website_url, has_website, rating, total_reviews, google_maps_uri,
        country, state, district, city, area, lead_status, contact_person,
        follow_up_date, notes, is_demo, last_refreshed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
        business_name = VALUES(business_name),
        phone_number = VALUES(phone_number),
        formatted_address = VALUES(formatted_address),
        website_url = VALUES(website_url),
        has_website = VALUES(has_website),
        rating = VALUES(rating),
        total_reviews = VALUES(total_reviews),
        google_maps_uri = VALUES(google_maps_uri),
        last_refreshed_at = NOW()`,
      [
        placeId,
        businessName,
        payload.category || null,
        payload.phone || null,
        payload.address || null,
        websiteUrl || null,
        hasWebsite ? 1 : 0,
        payload.rating !== null && payload.rating !== undefined ? Number(payload.rating) : null,
        Number(payload.totalReviews || 0),
        payload.googleMapsUri || null,
        payload.country || null,
        payload.state || null,
        payload.district || null,
        payload.city || null,
        payload.area || null,
        leadStatus,
        payload.contactPerson || null,
        payload.followUpDate || null,
        payload.notes || null,
        payload.isDemo ? 1 : 0
      ]
    );

    const [rows] = await runPool('execute', 'SELECT * FROM saved_leads WHERE place_id = ? LIMIT 1', [placeId]);
    return mapLeadRow(rows[0]);
  }

  const existingIndex = memoryLeads.findIndex((item) => item.placeId === placeId);
  const now = new Date().toISOString();

  if (existingIndex >= 0) {
    const updated = {
      ...memoryLeads[existingIndex],
      businessName,
      category: payload.category || memoryLeads[existingIndex].category,
      phone: payload.phone ?? memoryLeads[existingIndex].phone,
      address: payload.address ?? memoryLeads[existingIndex].address,
      websiteUrl,
      hasWebsite,
      rating: payload.rating ?? memoryLeads[existingIndex].rating,
      totalReviews: payload.totalReviews ?? memoryLeads[existingIndex].totalReviews,
      googleMapsUri: payload.googleMapsUri ?? memoryLeads[existingIndex].googleMapsUri,
      lastRefreshedAt: now,
      updatedAt: now
    };
    memoryLeads[existingIndex] = updated;
    return updated;
  }

  const newLead = {
    id: nextLeadId++,
    placeId,
    businessName,
    category: payload.category || '',
    phone: payload.phone || '',
    address: payload.address || '',
    websiteUrl,
    hasWebsite,
    rating: payload.rating !== undefined && payload.rating !== null ? Number(payload.rating) : null,
    totalReviews: Number(payload.totalReviews || 0),
    googleMapsUri: payload.googleMapsUri || '',
    country: payload.country || '',
    state: payload.state || '',
    district: payload.district || '',
    city: payload.city || '',
    area: payload.area || '',
    leadStatus,
    contactPerson: payload.contactPerson || '',
    followUpDate: payload.followUpDate || '',
    notes: payload.notes || '',
    isDemo: Boolean(payload.isDemo),
    lastRefreshedAt: now,
    createdAt: now,
    updatedAt: now
  };
  memoryLeads.unshift(newLead);
  return newLead;
}

export async function updateLead(id, updates) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error('Invalid lead ID.');
  }

  const leadStatus = updates.leadStatus && VALID_LEAD_STATUSES.includes(updates.leadStatus)
    ? updates.leadStatus
    : undefined;

  if (pool) {
    const [existingRows] = await runPool('execute', 'SELECT * FROM saved_leads WHERE id = ? LIMIT 1', [numericId]);
    if (existingRows.length === 0) return null;
    const current = existingRows[0];

    await runPool('execute', 
      `UPDATE saved_leads SET
        lead_status = ?,
        notes = ?,
        contact_person = ?,
        follow_up_date = ?,
        phone_number = ?,
        website_url = ?,
        has_website = ?,
        rating = ?,
        total_reviews = ?,
        formatted_address = ?,
        google_maps_uri = ?,
        last_refreshed_at = ?
      WHERE id = ?`,
      [
        leadStatus ?? current.lead_status,
        updates.notes !== undefined ? String(updates.notes) : current.notes,
        updates.contactPerson !== undefined ? String(updates.contactPerson) : current.contact_person,
        updates.followUpDate !== undefined ? (updates.followUpDate || null) : current.follow_up_date,
        updates.phone !== undefined ? String(updates.phone) : current.phone_number,
        updates.websiteUrl !== undefined ? String(updates.websiteUrl) : current.website_url,
        updates.hasWebsite !== undefined ? (updates.hasWebsite ? 1 : 0) : current.has_website,
        updates.rating !== undefined ? updates.rating : current.rating,
        updates.totalReviews !== undefined ? Number(updates.totalReviews) : current.total_reviews,
        updates.address !== undefined ? String(updates.address) : current.formatted_address,
        updates.googleMapsUri !== undefined ? String(updates.googleMapsUri) : current.google_maps_uri,
        updates.refreshed ? new Date() : current.last_refreshed_at,
        numericId
      ]
    );

    const [rows] = await runPool('execute', 'SELECT * FROM saved_leads WHERE id = ? LIMIT 1', [numericId]);
    return mapLeadRow(rows[0]);
  }

  const index = memoryLeads.findIndex((item) => item.id === numericId);
  if (index === -1) return null;

  const current = memoryLeads[index];
  const now = new Date().toISOString();
  const updated = {
    ...current,
    ...(leadStatus ? { leadStatus } : {}),
    ...(updates.notes !== undefined ? { notes: String(updates.notes) } : {}),
    ...(updates.contactPerson !== undefined ? { contactPerson: String(updates.contactPerson) } : {}),
    ...(updates.followUpDate !== undefined ? { followUpDate: String(updates.followUpDate || '') } : {}),
    ...(updates.phone !== undefined ? { phone: String(updates.phone) } : {}),
    ...(updates.websiteUrl !== undefined ? { websiteUrl: String(updates.websiteUrl) } : {}),
    ...(updates.hasWebsite !== undefined ? { hasWebsite: Boolean(updates.hasWebsite) } : {}),
    ...(updates.rating !== undefined ? { rating: updates.rating } : {}),
    ...(updates.totalReviews !== undefined ? { totalReviews: Number(updates.totalReviews) } : {}),
    ...(updates.address !== undefined ? { address: String(updates.address) } : {}),
    ...(updates.googleMapsUri !== undefined ? { googleMapsUri: String(updates.googleMapsUri) } : {}),
    ...(updates.refreshed ? { lastRefreshedAt: now } : {}),
    updatedAt: now
  };
  memoryLeads[index] = updated;
  return updated;
}

export async function removeLead(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error('Invalid lead ID.');
  }

  if (pool) {
    const [result] = await runPool('execute', 'DELETE FROM saved_leads WHERE id = ?', [numericId]);
    return result.affectedRows > 0;
  }

  const before = memoryLeads.length;
  memoryLeads = memoryLeads.filter((item) => item.id !== numericId);
  return memoryLeads.length < before;
}

export async function listSearchHistory() {
  if (pool) {
    const [rows] = await runPool('execute', 'SELECT * FROM search_history ORDER BY searched_at DESC, id DESC LIMIT 100');
    return rows.map(mapHistoryRow);
  }
  return [...memoryHistory].sort((a, b) => new Date(b.searchedAt) - new Date(a.searchedAt));
}

export async function addSearchHistory(entry) {
  const websiteFilter = VALID_WEBSITE_FILTERS.includes(entry.websiteFilter)
    ? entry.websiteFilter
    : 'all';

  if (pool) {
    const [result] = await runPool('execute', 
      `INSERT INTO search_history (
        country, state, district, city, area, category, website_filter,
        results_per_page, total_results, with_website_count, without_website_count,
        source_mode, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(entry.country || 'Unknown'),
        entry.state || null,
        entry.district || null,
        entry.city || null,
        entry.area || null,
        String(entry.category || 'Businesses'),
        websiteFilter,
        Number(entry.resultsPerPage || 20),
        Number(entry.totalResults || 0),
        Number(entry.withWebsiteCount || 0),
        Number(entry.withoutWebsiteCount || 0),
        entry.sourceMode === 'sample_demo' ? 'sample_demo' : 'google_places_live',
        entry.isDemo ? 1 : 0
      ]
    );

    const [rows] = await runPool('execute', 'SELECT * FROM search_history WHERE id = ? LIMIT 1', [result.insertId]);
    return mapHistoryRow(rows[0]);
  }

  const record = {
    id: nextHistoryId++,
    country: String(entry.country || ''),
    state: String(entry.state || ''),
    district: String(entry.district || ''),
    city: String(entry.city || ''),
    area: String(entry.area || ''),
    category: String(entry.category || ''),
    websiteFilter,
    resultsPerPage: Number(entry.resultsPerPage || 20),
    totalResults: Number(entry.totalResults || 0),
    withWebsiteCount: Number(entry.withWebsiteCount || 0),
    withoutWebsiteCount: Number(entry.withoutWebsiteCount || 0),
    sourceMode: entry.sourceMode === 'sample_demo' ? 'sample_demo' : 'google_places_live',
    isDemo: Boolean(entry.isDemo),
    searchedAt: new Date().toISOString()
  };
  memoryHistory.unshift(record);
  return record;
}

export async function removeSearchHistory(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new Error('Invalid history ID.');
  }

  if (pool) {
    const [result] = await runPool('execute', 'DELETE FROM search_history WHERE id = ?', [numericId]);
    return result.affectedRows > 0;
  }

  const before = memoryHistory.length;
  memoryHistory = memoryHistory.filter((item) => item.id !== numericId);
  return memoryHistory.length < before;
}
