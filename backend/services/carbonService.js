// Carbon emission factors (gCO2 per km) based on UK DEFRA & international standards
// Source: https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors

const EMISSION_FACTORS = {
  // gCO2e per km per person
  car_petrol: 192,        // Average petrol car
  car_diesel: 171,        // Average diesel car
  car_electric: 53,       // Electric car (India grid mix)
  car_cng: 145,           // CNG car (common in India)
  motorcycle: 103,        // Petrol motorcycle
  bus_diesel: 89,         // Diesel bus (shared)
  bus_electric: 35,       // Electric/CNG bus
  metro: 41,              // Metro/subway (India average)
  auto_rickshaw: 118,     // Auto-rickshaw (petrol/CNG avg)
  bicycle: 0,             // Zero emissions
  walking: 0,             // Zero emissions
  cab_shared: 96,         // Shared cab/carpooling
  cab_private: 192        // Private cab (same as car)
};

// Sustainability scores (0–100, higher = greener)
const ECO_SCORES = {
  walking: 100,
  bicycle: 98,
  metro: 85,
  bus_electric: 82,
  bus_diesel: 72,
  cab_shared: 60,
  car_electric: 58,
  auto_rickshaw: 45,
  car_cng: 40,
  motorcycle: 38,
  car_diesel: 25,
  car_petrol: 22,
  cab_private: 22
};

// Average speed (km/h) for Indian urban conditions
const AVG_SPEEDS = {
  walking: 5,
  bicycle: 15,
  metro: 35,
  bus_diesel: 22,
  bus_electric: 22,
  auto_rickshaw: 20,
  car_petrol: 28,
  car_diesel: 28,
  car_electric: 28,
  car_cng: 28,
  motorcycle: 30,
  cab_shared: 25,
  cab_private: 28
};

// Cost per km in INR (approximate)
const COST_PER_KM = {
  walking: 0,
  bicycle: 0.5,
  metro: 2.5,
  bus_diesel: 1.8,
  bus_electric: 1.8,
  auto_rickshaw: 12,
  car_petrol: 8,
  car_diesel: 7,
  car_electric: 3,
  car_cng: 5,
  motorcycle: 4,
  cab_shared: 6,
  cab_private: 14
};

function calculateEmissions(mode, distanceKm) {
  const factor = EMISSION_FACTORS[mode] || 150;
  return Math.round((factor * distanceKm) / 1000 * 100) / 100; // kg CO2e
}

function calculateTime(mode, distanceKm, trafficFactor = 1.0) {
  const speed = AVG_SPEEDS[mode] || 25;
  return Math.round((distanceKm / speed) * 60 * trafficFactor); // minutes
}

function calculateCost(mode, distanceKm) {
  const rate = COST_PER_KM[mode] || 10;
  return Math.round(rate * distanceKm);
}

function getEcoScore(mode) {
  return ECO_SCORES[mode] || 50;
}

function getTransportModes() {
  return [
    { id: 'metro',         label: 'Metro',          icon: '🚇', category: 'public' },
    { id: 'bus_diesel',    label: 'Bus',             icon: '🚌', category: 'public' },
    { id: 'car_petrol',    label: 'Car (Petrol)',    icon: '🚗', category: 'private' },
    { id: 'car_electric',  label: 'Car (Electric)',  icon: '⚡', category: 'private' },
    { id: 'car_cng',       label: 'Car (CNG)',       icon: '🚙', category: 'private' },
    { id: 'auto_rickshaw', label: 'Auto Rickshaw',   icon: '🛺', category: 'shared' },
    { id: 'cab_shared',    label: 'Shared Cab',      icon: '🚖', category: 'shared' },
    { id: 'motorcycle',    label: 'Motorcycle',      icon: '🏍️',  category: 'private' },
    { id: 'bicycle',       label: 'Bicycle',         icon: '🚲', category: 'active' },
    { id: 'walking',       label: 'Walking',         icon: '🚶', category: 'active' }
  ];
}

module.exports = {
  EMISSION_FACTORS,
  ECO_SCORES,
  AVG_SPEEDS,
  COST_PER_KM,
  calculateEmissions,
  calculateTime,
  calculateCost,
  getEcoScore,
  getTransportModes
};
