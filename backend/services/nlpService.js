// NLP Service - Parses natural language transport queries
// Extracts: source, destination, preference

// Common Indian cities and landmarks
const CITY_ALIASES = {
  'delhi': 'New Delhi',
  'new delhi': 'New Delhi',
  'ncr': 'New Delhi',
  'bombay': 'Mumbai',
  'bangalore': 'Bengaluru',
  'bengaluru': 'Bengaluru',
  'blr': 'Bengaluru',
  'madras': 'Chennai',
  'calcutta': 'Kolkata',
  'gurgaon': 'Gurugram',
  'gurugram': 'Gurugram',
  'noida': 'Noida',
  'faridabad': 'Faridabad',
  'ghaziabad': 'Ghaziabad',
  'hyderabad': 'Hyderabad',
  'hyd': 'Hyderabad',
  'pune': 'Pune',
  'jaipur': 'Jaipur',
  'ahmedabad': 'Ahmedabad',
  'lucknow': 'Lucknow',
  'chandigarh': 'Chandigarh',
  'kolkata': 'Kolkata',
  'mumbai': 'Mumbai'
};

// Preference keywords
const PREFERENCE_KEYWORDS = {
  fastest:     ['fastest', 'quick', 'quickest', 'fast', 'speed', 'hurry', 'urgent', 'asap', 'time'],
  cheapest:    ['cheapest', 'cheap', 'affordable', 'budget', 'economical', 'cost', 'price', 'inexpensive', 'free', 'save money'],
  greenest:    ['eco', 'green', 'sustainable', 'environment', 'carbon', 'emission', 'clean', 'planet', 'nature', 'eco-friendly', 'ecological'],
  balanced:    ['best', 'balanced', 'optimal', 'recommended', 'suggest', 'good']
};

// From/To prepositions
const FROM_PATTERNS = [
  /\bfrom\s+([a-zA-Z\s,]+?)(?:\s+to\b|\s+towards\b)/i,
  /\bleaving\s+([a-zA-Z\s,]+?)(?:\s+to\b|\s+towards\b)/i,
  /\bstarting\s+(?:from\s+)?([a-zA-Z\s,]+?)(?:\s+to\b|\s+towards\b)/i,
  /^([a-zA-Z\s,]+?)\s+to\s+/i
];

const TO_PATTERNS = [
  /\bto\s+([a-zA-Z\s,]+?)(?:\s+via\b|\s+by\b|\s+using\b|[?!.]|$)/i,
  /\btowards\s+([a-zA-Z\s,]+?)(?:\s+via\b|\s+by\b|[?!.]|$)/i,
  /\breaching\s+([a-zA-Z\s,]+?)(?:\s+via\b|\s+by\b|[?!.]|$)/i,
  /\bgoing\s+to\s+([a-zA-Z\s,]+?)(?:\s+via\b|\s+by\b|[?!.]|$)/i
];

function normalizeCity(city) {
  if (!city) return null;
  const cleaned = city.trim().toLowerCase().replace(/[^a-z\s]/g, '');
  return CITY_ALIASES[cleaned] || city.trim();
}

function extractPreference(text) {
  const lower = text.toLowerCase();
  for (const [pref, keywords] of Object.entries(PREFERENCE_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) return pref;
  }
  return 'balanced';
}

function extractLocations(text) {
  let source = null;
  let destination = null;

  // Try FROM patterns
  for (const pattern of FROM_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      source = match[1].trim();
      break;
    }
  }

  // Try TO patterns
  for (const pattern of TO_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      destination = match[1].trim();
      break;
    }
  }

  return { source, destination };
}

function parseNLPQuery(query) {
  if (!query || typeof query !== 'string') {
    return { source: null, destination: null, preference: 'balanced', confidence: 0 };
  }

  const { source, destination } = extractLocations(query);
  const preference = extractPreference(query);

  const normalizedSource = normalizeCity(source);
  const normalizedDestination = normalizeCity(destination);

  // Confidence score
  let confidence = 0;
  if (normalizedSource) confidence += 40;
  if (normalizedDestination) confidence += 40;
  if (preference !== 'balanced') confidence += 20;

  return {
    source: normalizedSource,
    destination: normalizedDestination,
    preference,
    confidence,
    raw: {
      query,
      extractedSource: source,
      extractedDestination: destination
    }
  };
}

// Sustainability tips for AI responses
function getSustainabilityTip(mode, preference) {
  const tips = {
    metro: "Metro produces ~80% fewer emissions than a private car and avoids traffic congestion entirely.",
    bicycle: "Cycling is completely emission-free, great for your health, and fastest for short distances under 5km.",
    walking: "Walking has zero carbon footprint and is perfect for distances under 2km.",
    bus_diesel: "Buses share emissions across many passengers, making per-person footprint much lower than private vehicles.",
    car_electric: "Electric vehicles produce 70% fewer lifecycle emissions than petrol cars in India's current grid mix.",
    car_cng: "CNG vehicles emit ~30% less CO₂ than petrol, making them a cleaner fossil fuel option.",
    auto_rickshaw: "Consider sharing autos or switching to e-rickshaws which are now widely available.",
    cab_shared: "Shared cabs reduce per-person emissions by 50% compared to solo rides.",
    car_petrol: "Consider carpooling or switching to CNG/electric to reduce your carbon footprint.",
    motorcycle: "Motorcycles emit less than cars but more than public transport. Consider metro for longer commutes."
  };
  return tips[mode] || "Every sustainable choice contributes to a greener planet!";
}

module.exports = { parseNLPQuery, getSustainabilityTip, normalizeCity };
