const express = require('express');
const router  = express.Router();
const { getRouteOptions, hasRealKey } = require('../services/mapsService');
const {
  calculateEmissions, calculateTime, calculateCost,
  getEcoScore, getTransportModes,
} = require('../services/carbonService');
const { parseNLPQuery, getSustainabilityTip } = require('../services/nlpService');

// ── Real time resolver — uses Google data when available ───
function resolveTime(modeId, modeData, distanceKm, trafficFactor) {
  const estimated = calculateTime(modeId, distanceKm, trafficFactor);
  if (!modeData) return estimated;

  const { driving, transit, walking, cycling } = modeData;

  // Road modes — use real driving time adjusted per vehicle type
  const roadModes = {
    car_petrol:   1.0,
    car_diesel:   1.0,
    car_electric: 1.0,
    car_cng:      1.0,
    cab_private:  1.05,  // Slight overhead for pickup
    motorcycle:   0.85,  // Bikes filter through traffic faster
    auto_rickshaw:1.10,  // Slower, more stops
    cab_shared:   1.20,  // Detours to pick/drop other passengers
  };
  if (roadModes[modeId] && driving) {
    return Math.round(driving.durationInTrafficMinutes * roadModes[modeId]);
  }

  // Transit modes — real Google Transit time
  if (['metro', 'bus_diesel', 'bus_electric'].includes(modeId) && transit) {
    // Metro is slightly faster than bus (fewer stops, dedicated track)
    if (modeId === 'metro')        return Math.round(transit.durationMinutes * 0.9);
    if (modeId === 'bus_electric') return transit.durationMinutes;
    if (modeId === 'bus_diesel')   return Math.round(transit.durationMinutes * 1.05);
  }

  // Walking — real Google walking time
  if (modeId === 'walking' && walking) return walking.durationMinutes;

  // Cycling — real Google cycling time
  if (modeId === 'bicycle' && cycling) return cycling.durationMinutes;

  return estimated;
}

// ── Practicality rules ──────────────────────────────────────
function isPracticalMode(modeId, distanceKm) {
  if (modeId === 'walking')       return distanceKm <= 2;
  if (modeId === 'bicycle')       return distanceKm <= 15;
  if (modeId === 'metro')         return distanceKm <= 80;
  if (modeId === 'bus_diesel' || modeId === 'bus_electric') return distanceKm <= 300;
  if (modeId === 'auto_rickshaw') return distanceKm <= 30;
  if (modeId === 'cab_shared')    return distanceKm <= 200;
  return true;
}

function getRouteType(distanceKm) {
  if (distanceKm <= 5)   return 'local';
  if (distanceKm <= 30)  return 'city';
  if (distanceKm <= 150) return 'intercity';
  return 'longDistance';
}

// ── POST /api/transport/route ──────────────────────────────
router.post('/route', async (req, res) => {
  try {
    let { origin, destination, preference, query } = req.body;

    if (query && (!origin || !destination)) {
      const parsed = parseNLPQuery(query);
      origin      = parsed.source      || origin;
      destination = parsed.destination || destination;
      preference  = parsed.preference  || preference || 'balanced';
    }

    if (!origin || !destination) {
      return res.status(400).json({
        error: 'Please provide both origin and destination',
        hint:  'Example: { "origin": "Delhi", "destination": "Noida" }',
      });
    }

    preference = preference || 'balanced';

    // Get route data — throws on API key errors, returns live or mock
    let routeData;
    try {
      routeData = await getRouteOptions(origin.trim(), destination.trim());
    } catch (apiErr) {
      // Surface Google Maps API errors clearly (key denied, billing, etc.)
      return res.status(502).json({
        error:    'Google Maps API error',
        message:  apiErr.message,
        hint:     'Check that your GOOGLE_MAPS_API_KEY has the Directions API enabled and billing is active.',
      });
    }

    const { distanceKm, durationMinutes, durationInTrafficMinutes, modeData } = routeData;
    const trafficFactor = durationInTrafficMinutes / Math.max(durationMinutes, 1);
    const routeType     = getRouteType(distanceKm);

    const maxTime = Math.max(durationInTrafficMinutes * 3, 120);
    const maxCost = Math.max(distanceKm * 15, 500);

    const modes     = getTransportModes();
    const allRoutes = modes.map(mode => {
      const practical  = isPracticalMode(mode.id, distanceKm);
      const emissions  = calculateEmissions(mode.id, distanceKm);
      const timeMin    = resolveTime(mode.id, modeData, distanceKm, trafficFactor);
      const cost       = calculateCost(mode.id, distanceKm);
      const ecoScore   = getEcoScore(mode.id);

      let score = 0;
      if (preference === 'fastest')
        score = 100 - Math.min((timeMin / maxTime) * 100, 100);
      else if (preference === 'cheapest')
        score = 100 - Math.min((cost / maxCost) * 100, 100);
      else if (preference === 'greenest')
        score = ecoScore;
      else
        score = (ecoScore * 0.4)
              + ((100 - Math.min((timeMin / maxTime) * 100, 100)) * 0.3)
              + ((100 - Math.min((cost / maxCost) * 100, 100)) * 0.3);

      // Flag whether this mode's time came from real Google data
      const timeIsLive = (() => {
        if (!modeData) return false;
        const roadModes = ['car_petrol','car_diesel','car_electric','car_cng','cab_private','motorcycle','auto_rickshaw','cab_shared'];
        if (roadModes.includes(mode.id) && modeData.driving) return true;
        if (['metro','bus_diesel','bus_electric'].includes(mode.id) && modeData.transit) return true;
        if (mode.id === 'walking'  && modeData.walking)  return true;
        if (mode.id === 'bicycle'  && modeData.cycling)  return true;
        return false;
      })();

      return {
        mode:         mode.id,
        label:        mode.label,
        icon:         mode.icon,
        category:     mode.category,
        distanceKm,
        timeMinutes:  timeMin,
        costINR:      cost,
        emissionsKg:  emissions,
        ecoScore,
        overallScore: Math.round(score),
        isPractical:  practical,
        timeIsLive,
        tip:          getSustainabilityTip(mode.id, preference),
      };
    });

    const sorted  = allRoutes.filter(r => r.isPractical).sort((a, b) => b.overallScore - a.overallScore);
    const best    = sorted[0];
    const carEmit = calculateEmissions('car_petrol', distanceKm);

    res.json({
      success: true,
      query:   { origin, destination, preference },
      routeInfo: {
        distanceKm,
        durationMinutes,
        durationInTrafficMinutes,
        trafficFactor:   Math.round(trafficFactor * 100) / 100,
        routeType,
        startAddress:    routeData.startAddress,
        endAddress:      routeData.endAddress,
        polyline:        routeData.polyline,
        steps:           routeData.steps,
        dataSource:      routeData.source,
        isLive:          routeData.source === 'google_maps_live',
        // Real times available per mode category
        liveModesAvailable: modeData ? {
          driving: !!modeData.driving,
          transit: !!modeData.transit,
          walking: !!modeData.walking,
          cycling: !!modeData.cycling,
        } : null,
      },
      routes:    sorted,
      bestRoute: best,
      stats: {
        totalModes:          sorted.length,
        avgEmissions:        Math.round(sorted.reduce((a, b) => a + b.emissionsKg, 0) / sorted.length * 100) / 100,
        emissionsSavedVsCar: Math.max(0, Math.round((carEmit - best.emissionsKg) * 100) / 100),
      },
    });
  } catch (err) {
    console.error('[Transport Route Error]', err);
    res.status(500).json({ error: 'Route calculation failed', message: err.message });
  }
});

// ── POST /api/transport/nlp ────────────────────────────────
router.post('/nlp', (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'query is required' });
  res.json({ success: true, parsed: parseNLPQuery(query) });
});

// ── GET /api/transport/modes ───────────────────────────────
router.get('/modes', (req, res) => {
  res.json({ success: true, modes: getTransportModes() });
});

// ── GET /api/transport/status ──────────────────────────────
router.get('/status', (req, res) => {
  res.json({
    googleMapsLive: hasRealKey(),
    keyConfigured:  !!process.env.GOOGLE_MAPS_API_KEY,
    message: hasRealKey()
      ? '✅ Google Maps API key detected — live multi-mode data active'
      : '⚠️  No valid API key — using realistic mock data. Set GOOGLE_MAPS_API_KEY in backend/.env',
  });
});

module.exports = router;
