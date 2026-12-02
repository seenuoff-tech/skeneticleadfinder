// Frontend API service layer for Skenetic Digital Lead Finder.
// All Google Places API (New) requests are proxied through the Node.js backend (/api/*)
// so API keys remain strictly on the server.

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const payload = await response.json().catch(() => ({}));

  if (response.status === 401) {
    window.dispatchEvent(new CustomEvent('auth-expired'));
  }

  if (response.status === 429 || payload?.quotaExceeded || payload?.apiStatus === 'RESOURCE_EXHAUSTED') {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }

  if (!response.ok) {
    const err = new Error(payload?.error || `Request failed with HTTP ${response.status}`);
    err.status = response.status;
    err.quotaExceeded = Boolean(payload?.quotaExceeded);
    err.missingApiKey = Boolean(payload?.missingApiKey);
    throw err;
  }

  return payload;
}

export function fetchSystemHealth() {
  return requestJson('/api/health');
}

export function searchGooglePlaces(params) {
  return requestJson('/api/places/search', {
    method: 'POST',
    body: JSON.stringify(params)
  });
}

export function refreshGooglePlace(placeId) {
  return requestJson(`/api/places/${encodeURIComponent(placeId)}`);
}

export function fetchSavedLeads() {
  return requestJson('/api/leads');
}

export function saveBusinessLead(leadPayload) {
  return requestJson('/api/leads', {
    method: 'POST',
    body: JSON.stringify(leadPayload)
  });
}

export function updateSavedLead(id, updates) {
  return requestJson(`/api/leads/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}

export function deleteSavedLead(id) {
  return requestJson(`/api/leads/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}

export function fetchSearchHistory() {
  return requestJson('/api/history');
}

export function createSearchHistoryRecord(entry) {
  return requestJson('/api/history', {
    method: 'POST',
    body: JSON.stringify(entry)
  });
}

export function deleteSearchHistoryRecord(id) {
  return requestJson(`/api/history/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}
