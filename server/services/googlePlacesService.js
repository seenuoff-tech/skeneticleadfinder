// Server-side Google Places API (New) integration service.
// Never expose API keys to frontend clients.

const PLACES_SEARCH_TEXT_ENDPOINT = 'https://places.googleapis.com/v1/places:searchText';
const PLACES_DETAILS_BASE = 'https://places.googleapis.com/v1/places';
const ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

const SEARCH_FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.nationalPhoneNumber',
  'places.internationalPhoneNumber',
  'places.websiteUri',
  'places.rating',
  'places.userRatingCount',
  'places.googleMapsUri',
  'places.primaryType',
  'places.primaryTypeDisplayName',
  'places.businessStatus',
  'nextPageToken'
].join(',');

const DETAILS_FIELD_MASK = [
  'id',
  'displayName',
  'formattedAddress',
  'nationalPhoneNumber',
  'internationalPhoneNumber',
  'websiteUri',
  'rating',
  'userRatingCount',
  'googleMapsUri',
  'primaryTypeDisplayName',
  'businessStatus'
].join(',');

export function getServerPlacesApiKey() {
  return (
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_PLACES_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    ''
  ).trim();
}

export function normalizePlace(place, fallbackCategory = '') {
  const websiteUrl = typeof place.websiteUri === 'string' ? place.websiteUri.trim() : '';
  const phone =
    (typeof place.internationalPhoneNumber === 'string' && place.internationalPhoneNumber.trim()) ||
    (typeof place.nationalPhoneNumber === 'string' && place.nationalPhoneNumber.trim()) ||
    '';

  return {
    placeId: place.id || '',
    businessName: place.displayName?.text || 'Unnamed Business',
    category: place.primaryTypeDisplayName?.text || fallbackCategory || 'Business',
    phone,
    address: place.formattedAddress || '',
    websiteUrl,
    hasWebsite: Boolean(websiteUrl),
    rating: typeof place.rating === 'number' ? place.rating : null,
    totalReviews: typeof place.userRatingCount === 'number' ? place.userRatingCount : 0,
    googleMapsUri: place.googleMapsUri || '',
    primaryType: place.primaryType || '',
    primaryTypeDisplay: place.primaryTypeDisplayName?.text || '',
    businessStatus: place.businessStatus || 'OPERATIONAL',
    isDemo: false
  };
}

function buildTextQuery({ category, area, city, district, state, country }) {
  const locationParts = [area, city, district, state, country]
    .map((part) => String(part || '').trim())
    .filter(Boolean);

  // Deduplicate adjacent identical names (e.g. Chennai district + Chennai city)
  const uniqueLocationParts = locationParts.filter(
    (part, idx) => idx === 0 || part.toLowerCase() !== locationParts[idx - 1].toLowerCase()
  );

  const cleanCategory = String(category || '').trim();
  if (uniqueLocationParts.length === 0) {
    return cleanCategory;
  }
  return `${cleanCategory} in ${uniqueLocationParts.join(', ')}`;
}

async function fetchSearchPage({ apiKey, body }) {
  const response = await fetch(PLACES_SEARCH_TEXT_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': SEARCH_FIELD_MASK,
      'X-Goog-Maps-Solution-ID': ATTRIBUTION_ID
    },
    body: JSON.stringify(body)
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const apiStatus = payload?.error?.status || '';
    const apiMessage = payload?.error?.message || `Google Places API returned HTTP ${response.status}`;
    const isQuotaError = response.status === 429 || apiStatus === 'RESOURCE_EXHAUSTED';

    const error = new Error(apiMessage);
    error.statusCode = response.status;
    error.apiStatus = apiStatus;
    error.quotaExceeded = isQuotaError;
    throw error;
  }

  return payload;
}

export async function searchBusinesses({
  country,
  countryCode,
  state,
  district,
  city,
  area,
  category,
  includedType,
  resultsPerPage = 20,
  pageToken = ''
}) {
  const apiKey = getServerPlacesApiKey();
  if (!apiKey) {
    const err = new Error(
      'Google Places API key is not configured on the server. Add GOOGLE_MAPS_API_KEY in Secrets to run live Google Business Profile searches.'
    );
    err.statusCode = 503;
    err.missingApiKey = true;
    throw err;
  }

  const textQuery = buildTextQuery({ category, area, city, district, state, country });
  if (!textQuery) {
    const err = new Error('Please enter a business category and location to search.');
    err.statusCode = 400;
    throw err;
  }

  const targetCount = Math.min(Math.max(Number(resultsPerPage) || 20, 1), 60);
  const perRequestSize = Math.min(targetCount, 20);

  const baseBody = {
    textQuery,
    languageCode: 'en',
    pageSize: perRequestSize
  };

  if (countryCode && /^[A-Za-z]{2}$/.test(countryCode)) {
    baseBody.regionCode = countryCode.toUpperCase();
  }

  if (includedType && includedType !== 'custom' && /^[a-z0-9_]+$/.test(includedType)) {
    baseBody.includedType = includedType;
  }

  let allPlaces = [];
  let currentToken = pageToken ? String(pageToken).trim() : '';
  let nextPageToken = '';
  let safetyLoops = 0;

  do {
    const requestBody = currentToken
      ? { ...baseBody, pageToken: currentToken }
      : baseBody;

    let data;
    try {
      data = await fetchSearchPage({ apiKey, body: requestBody });
    } catch (err) {
      // Some categories may not be a supported Places type — retry as plain text search
      if (requestBody.includedType && (err.statusCode === 400 || /type/i.test(err.message || ''))) {
        delete baseBody.includedType;
        delete requestBody.includedType;
        data = await fetchSearchPage({ apiKey, body: requestBody });
      } else {
        throw err;
      }
    }
    const rawPlaces = Array.isArray(data?.places) ? data.places : [];
    const normalized = rawPlaces.map((p) => normalizePlace(p, category));

    allPlaces = allPlaces.concat(normalized);
    nextPageToken = data?.nextPageToken || '';
    currentToken = nextPageToken;
    safetyLoops += 1;

    // Places API requires a short pause before nextPageToken becomes active when chaining pages
    if (allPlaces.length < targetCount && nextPageToken && safetyLoops < 3) {
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
  } while (allPlaces.length < targetCount && nextPageToken && safetyLoops < 3);

  const trimmedPlaces = allPlaces.slice(0, targetCount);

  return {
    textQuery,
    places: trimmedPlaces,
    nextPageToken: nextPageToken || null,
    attribution: 'Powered by Google Places API (New)'
  };
}

export async function refreshPlaceById(placeId) {
  const apiKey = getServerPlacesApiKey();
  if (!apiKey) {
    const err = new Error('Google Places API key is not configured on the server.');
    err.statusCode = 503;
    err.missingApiKey = true;
    throw err;
  }

  const cleanId = String(placeId || '').trim();
  if (!cleanId || !/^[A-Za-z0-9_-]+$/.test(cleanId)) {
    const err = new Error('Invalid Google Place ID format.');
    err.statusCode = 400;
    throw err;
  }

  const url = `${PLACES_DETAILS_BASE}/${encodeURIComponent(cleanId)}?languageCode=en`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': DETAILS_FIELD_MASK,
      'X-Goog-Maps-Solution-ID': ATTRIBUTION_ID
    }
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const apiStatus = payload?.error?.status || '';
    const apiMessage = payload?.error?.message || `Google Place Details returned HTTP ${response.status}`;
    const err = new Error(apiMessage);
    err.statusCode = response.status;
    err.apiStatus = apiStatus;
    err.quotaExceeded = response.status === 429 || apiStatus === 'RESOURCE_EXHAUSTED';
    throw err;
  }

  return normalizePlace(payload);
}
