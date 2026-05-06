const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 300 }); // 5 min cache

// Always read fresh from env so hot-reloads work
function getApiKey() {
  return process.env.GOOGLE_MAPS_API_KEY;
}

function hasRealKey() {
  const key = getApiKey();
  return !!(
    key &&
    key.length > 10 &&
    !key.startsWith('YOUR_') &&
    !key.includes('YOUR_GOOGLE_MAPS')
  );
}

// ── Fetch directions for a specific travel mode ────────────
async function fetchDirections(origin, destination, mode = 'driving') {
  const key = getApiKey();
  const cacheKey = `dir_${mode}_${origin}_${destination}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    console.log(`[Maps] Cache hit (${mode}): ${origin} → ${destination}`);
    return cached;
  }

  console.log(`[Maps] Calling Directions API (${mode}): "${origin}" → "${destination}"`);

  const params = {
    origin,
    destination,
    mode,
    region: 'IN',
    language: 'en',
    key,
  };

  if (mode === 'driving') {
    params.departure_time = 'now';
    params.traffic_model  = 'best_guess';
  } else if (mode === 'transit') {
    params.departure_time = Math.floor(Date.now() / 1000) + 60;
    params.transit_mode   = 'subway|bus|rail';
  }

  try {
    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/directions/json',
      { params, timeout: 12000 }
    );

    const data = response.data;
    console.log(`[Maps] API (${mode}) status: ${data.status}`);

    if (data.status === 'REQUEST_DENIED') {
      const msg = data.error_message || 'Check: billing enabled, Directions API enabled';
      throw new Error(`Google Maps API key denied — ${msg}`);
    }
    if (data.status === 'ZERO_RESULTS') {
      console.warn(`[Maps] No ${mode} route found (ZERO_RESULTS)`);
      return null;
    }
    if (data.status !== 'OK' || !data.routes?.length) {
      console.warn(`[Maps] (${mode}) Unexpected status: ${data.status} — ${data.error_message || ''}`);
      return null;
    }

    const route  = data.routes[0];
    const leg    = route.legs[0];
    const distKm = Math.round(leg.distance.value / 100) / 10;
    const durMin = Math.round(leg.duration.value / 60);
    const durTrafficMin = leg.duration_in_traffic
      ? Math.round(leg.duration_in_traffic.value / 60)
      : durMin;

    const result = {
      distanceKm:               distKm,
      distanceMeters:           leg.distance.value,
      durationMinutes:          durMin,
      durationInTrafficMinutes: durTrafficMin,
      startAddress:             leg.start_address,
      endAddress:               leg.end_address,
      polyline:                 route.overview_polyline?.points || null,
      steps: (leg.steps || []).slice(0, 6).map(s => ({
        instruction: (s.html_instructions || '').replace(/<[^>]*>/g, ''),
        distance:    s.distance?.text || '',
        duration:    s.duration?.text || '',
      })),
      source: 'google_maps_live',
      mode,
    };

    cache.set(cacheKey, result);
    console.log(`[Maps] ✅ (${mode}) ${distKm} km, ${durMin} min (traffic: ${durTrafficMin} min)`);
    return result;
  } catch (err) {
    if (err.code === 'ECONNABORTED') {
      console.error(`[Maps] (${mode}) Request timed out`);
      return null;
    }
    throw err; // Re-throw API key / auth errors
  }
}

// ── Geocode ────────────────────────────────────────────────
async function geocode(address) {
  if (!hasRealKey()) return null;
  const cacheKey = `geo_${address}`;
  const cached   = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/geocode/json',
      {
        params: { address, region: 'IN', key: getApiKey() },
        timeout: 5000,
      }
    );
    const result = response.data.results?.[0];
    if (!result) return null;
    const coords = {
      lat:              result.geometry.location.lat,
      lng:              result.geometry.location.lng,
      formattedAddress: result.formatted_address,
    };
    cache.set(cacheKey, coords);
    return coords;
  } catch (err) {
    console.warn('[Geocode] Error:', err.message);
    return null;
  }
}

// ── Known Indian city-pair fallback for mock mode ─────────
const KNOWN_ROUTES = {
  'delhi_noida':            { km: 20,  min: 40,  trafficMin: 55  },
  'noida_delhi':            { km: 20,  min: 40,  trafficMin: 55  },
  'delhi_gurgaon':          { km: 32,  min: 50,  trafficMin: 70  },
  'gurgaon_delhi':          { km: 32,  min: 50,  trafficMin: 70  },
  'delhi_faridabad':        { km: 28,  min: 45,  trafficMin: 60  },
  'delhi_ghaziabad':        { km: 22,  min: 35,  trafficMin: 50  },
  'mumbai_pune':            { km: 148, min: 140, trafficMin: 170 },
  'pune_mumbai':            { km: 148, min: 140, trafficMin: 170 },
  'bengaluru_mysuru':       { km: 144, min: 165, trafficMin: 185 },
  'delhi_agra':             { km: 233, min: 180, trafficMin: 200 },
  'jaipur_delhi':           { km: 270, min: 240, trafficMin: 265 },
  'delhi_jaipur':           { km: 270, min: 240, trafficMin: 265 },
  'hyderabad_secunderabad': { km: 8,   min: 22,  trafficMin: 35  },
};

function buildKey(a, b) {
  return `${a.toLowerCase().replace(/[^a-z]/g, '')}_${b.toLowerCase().replace(/[^a-z]/g, '')}`;
}

function generateMockRouteData(origin, destination) {
  const key   = buildKey(origin, destination);
  const known = KNOWN_ROUTES[key];
  let km, min, trafficMin;

  if (known) {
    ({ km, min, trafficMin } = known);
    console.log(`[Maps] Mock: known route for ${origin}→${destination}`);
  } else {
    const seed = (origin + destination)
      .split('')
      .reduce((a, c) => a + c.charCodeAt(0), 0);
    km         = 15 + (seed % 55);
    min        = Math.round(km * 2.2);
    trafficMin = Math.round(km * 2.9);
    console.log(`[Maps] Mock: estimated route for ${origin}→${destination}: ${km} km`);
  }

  return {
    distanceKm:               km,
    distanceMeters:           km * 1000,
    durationMinutes:          min,
    durationInTrafficMinutes: trafficMin,
    startAddress:             `${origin}, India`,
    endAddress:               `${destination}, India`,
    polyline:                 null,
    steps: [
      { instruction: `Head towards ${destination}`,  distance: `${Math.round(km * 0.25)} km`, duration: `${Math.round(min * 0.2)} min` },
      { instruction: 'Continue on main road',         distance: `${Math.round(km * 0.5)} km`,  duration: `${Math.round(min * 0.5)} min` },
      { instruction: `Arrive at ${destination}`,      distance: '',                             duration: '' },
    ],
    source:   'mock_estimated',
    modeData: null,
  };
}

// ── Main export: fetch ALL modes in parallel ───────────────
async function getRouteOptions(origin, destination) {
  if (!hasRealKey()) {
    console.log('[Maps] No valid API key — using mock data');
    return generateMockRouteData(origin, destination);
  }

  console.log(`[Maps] API key present — fetching all 4 modes for ${origin} → ${destination}`);

  const [drivingResult, transitResult, walkingResult, cyclingResult] =
    await Promise.allSettled([
      fetchDirections(origin, destination, 'driving'),
      fetchDirections(origin, destination, 'transit'),
      fetchDirections(origin, destination, 'walking'),
      fetchDirections(origin, destination, 'bicycling'),
    ]);

  // Hard errors (REQUEST_DENIED, invalid key) bubble up immediately
  if (drivingResult.status === 'rejected') {
    throw drivingResult.reason;
  }

  const driving = drivingResult.value;
  const transit = transitResult.status  === 'fulfilled' ? transitResult.value  : null;
  const walking = walkingResult.status  === 'fulfilled' ? walkingResult.value  : null;
  const cycling = cyclingResult.status  === 'fulfilled' ? cyclingResult.value  : null;

  if (!driving) {
    console.warn('[Maps] Driving unavailable — falling back to mock');
    return generateMockRouteData(origin, destination);
  }

  if (transit) console.log(`[Maps] ✅ Transit: ${transit.durationMinutes} min`);
  else         console.log('[Maps] ℹ️  Transit: no route for this pair');
  if (walking) console.log(`[Maps] ✅ Walking: ${walking.durationMinutes} min`);
  if (cycling) console.log(`[Maps] ✅ Cycling: ${cycling.durationMinutes} min`);

  return {
    ...driving,
    modeData: { driving, transit, walking, cycling },
  };
}

module.exports = { getRouteOptions, fetchDirections, geocode, hasRealKey };
