-- Skenetic Digital Lead Finder - MySQL Database Schema
-- Compatible with MySQL 8.0+
--
-- Google Places API Terms & Storage Compliance:
-- - `place_id` is stored as the canonical Google Maps Place identifier (permanent storage permitted).
-- - CRM lead records store business contact information curated by Skenetic Digital sales workflows
--   and support on-demand refresh via Place Details (New) using `place_id`.

CREATE DATABASE IF NOT EXISTS skenetic_lead_finder
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE skenetic_lead_finder;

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
  UNIQUE KEY uq_saved_leads_place_id (place_id),
  INDEX idx_saved_leads_status (lead_status),
  INDEX idx_saved_leads_has_website (has_website),
  INDEX idx_saved_leads_city (city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
  PRIMARY KEY (id),
  INDEX idx_search_history_searched_at (searched_at DESC),
  INDEX idx_search_history_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
