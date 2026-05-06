const express = require('express');
const router = express.Router();

// ── Sustainability Score Calculator ───────────────────────
function calculateSustainabilityScore({ energyKwh, waterLiters, wasteKg, habits }) {
  // Benchmarks (Indian household average per day)
  const BENCHMARKS = {
    energy: { excellent: 3, good: 6, average: 10, poor: 16 },    // kWh/day
    water: { excellent: 50, good: 100, average: 150, poor: 250 }, // L/day
    waste: { excellent: 0.3, good: 0.7, average: 1.2, poor: 2 }  // kg/day
  };

  // Energy score (0–100)
  let energyScore = 100;
  if (energyKwh > BENCHMARKS.energy.poor) energyScore = 10;
  else if (energyKwh > BENCHMARKS.energy.average) energyScore = 30;
  else if (energyKwh > BENCHMARKS.energy.good) energyScore = 60;
  else if (energyKwh > BENCHMARKS.energy.excellent) energyScore = 80;

  // Water score (0–100)
  let waterScore = 100;
  if (waterLiters > BENCHMARKS.water.poor) waterScore = 10;
  else if (waterLiters > BENCHMARKS.water.average) waterScore = 30;
  else if (waterLiters > BENCHMARKS.water.good) waterScore = 60;
  else if (waterLiters > BENCHMARKS.water.excellent) waterScore = 80;

  // Waste score (0–100)
  let wasteScore = 100;
  if (wasteKg > BENCHMARKS.waste.poor) wasteScore = 10;
  else if (wasteKg > BENCHMARKS.waste.average) wasteScore = 30;
  else if (wasteKg > BENCHMARKS.waste.good) wasteScore = 60;
  else if (wasteKg > BENCHMARKS.waste.excellent) wasteScore = 80;

  // Habits bonus (max 20 points)
  const habitBonus = habits ? Math.min(habits.length * 4, 20) : 0;

  // Weighted overall score
  const overall = Math.round(
    (energyScore * 0.4) + (waterScore * 0.35) + (wasteScore * 0.25) + habitBonus * 0.1
  );

  return {
    overall: Math.min(overall, 100),
    energy: energyScore,
    water: waterScore,
    waste: wasteScore,
    habitBonus,
    grade: overall >= 80 ? 'A' : overall >= 65 ? 'B' : overall >= 50 ? 'C' : overall >= 35 ? 'D' : 'F',
    label: overall >= 80 ? 'Eco Champion' : overall >= 65 ? 'Eco Aware' : overall >= 50 ? 'Developing' : overall >= 35 ? 'Needs Work' : 'Critical'
  };
}

// ── AI Recommendations Engine ─────────────────────────────
function generateRecommendations({ energyKwh, waterLiters, wasteKg, habits = [] }) {
  const recs = [];

  // Energy recommendations
  if (energyKwh > 8) {
    recs.push({
      category: 'energy',
      icon: '⚡',
      priority: 'high',
      title: 'Reduce AC/Cooling Usage',
      action: 'Set AC to 24°C instead of 18°C',
      saving: `Save up to ${Math.round(energyKwh * 0.25 * 8)} INR/month`,
      impact: `${Math.round(energyKwh * 0.25 * 0.82 * 30)} kg CO₂/month saved`,
      co2Saved: Math.round(energyKwh * 0.25 * 0.82 * 30)
    });
  }
  if (energyKwh > 5) {
    recs.push({
      category: 'energy',
      icon: '💡',
      priority: 'medium',
      title: 'Switch to LED Bulbs',
      action: 'Replace all incandescent bulbs with LEDs',
      saving: 'Save 300–500 INR/month',
      impact: '15–20% reduction in lighting energy',
      co2Saved: Math.round(energyKwh * 0.15 * 0.82 * 30)
    });
  }
  if (!habits.includes('solar')) {
    recs.push({
      category: 'energy',
      icon: '☀️',
      priority: 'low',
      title: 'Consider Solar Panels',
      action: 'Install rooftop solar (2–5 kW system)',
      saving: 'Save ₹800–2000/month long-term',
      impact: '50–100% reduction in grid energy',
      co2Saved: Math.round(energyKwh * 0.6 * 0.82 * 30)
    });
  }

  // Water recommendations
  if (waterLiters > 120) {
    recs.push({
      category: 'water',
      icon: '💧',
      priority: 'high',
      title: 'Fix Leaky Taps',
      action: 'Check and repair all dripping faucets',
      saving: 'Save 20–50L/day per leak',
      impact: 'Up to 15,000L saved per year per tap',
      co2Saved: 2
    });
  }
  if (waterLiters > 80) {
    recs.push({
      category: 'water',
      icon: '🚿',
      priority: 'medium',
      title: 'Reduce Shower Time',
      action: 'Limit showers to 5 minutes using a timer',
      saving: `Save ~${Math.round(waterLiters * 0.2)}L/day`,
      impact: '20% reduction in water usage',
      co2Saved: 1
    });
  }
  if (!habits.includes('rainwater')) {
    recs.push({
      category: 'water',
      icon: '🌧️',
      priority: 'low',
      title: 'Rainwater Harvesting',
      action: 'Set up a simple rooftop rainwater collection system',
      saving: 'Save 500–2000L per rain event',
      impact: 'Reduces municipal water dependency',
      co2Saved: 3
    });
  }

  // Waste recommendations
  if (wasteKg > 0.8) {
    recs.push({
      category: 'waste',
      icon: '♻️',
      priority: 'high',
      title: 'Start Composting',
      action: 'Compost kitchen wet waste (vegetables, fruit peels)',
      saving: 'Reduce waste by 30–50%',
      impact: '0.3–0.5 kg less methane-producing waste/day',
      co2Saved: Math.round(wasteKg * 0.4 * 2.5 * 30)
    });
  }
  if (wasteKg > 0.5) {
    recs.push({
      category: 'waste',
      icon: '🛍️',
      priority: 'medium',
      title: 'Switch to Reusable Bags',
      action: 'Use cloth/jute bags for all shopping',
      saving: 'Eliminate ~4 plastic bags/day',
      impact: 'Reduce plastic waste significantly',
      co2Saved: 2
    });
  }
  if (!habits.includes('recycling')) {
    recs.push({
      category: 'waste',
      icon: '🗂️',
      priority: 'medium',
      title: 'Segregate Dry & Wet Waste',
      action: 'Keep separate bins for wet/dry/hazardous waste',
      saving: 'Enables full recycling of 60% of dry waste',
      impact: 'Up to 60% of your waste can be recycled',
      co2Saved: 5
    });
  }

  // Sort by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return recs.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
}

// ── Prediction Model (Simple Linear Trend) ───────────────
function predictNextMonth(history) {
  if (!history || history.length < 2) return null;

  const n = history.length;
  const xMean = (n - 1) / 2;
  const yMean = history.reduce((a, b) => a + b, 0) / n;

  let numerator = 0, denominator = 0;
  history.forEach((y, x) => {
    numerator += (x - xMean) * (y - yMean);
    denominator += (x - xMean) ** 2;
  });

  const slope = denominator ? numerator / denominator : 0;
  const intercept = yMean - slope * xMean;
  const predicted = intercept + slope * n;

  return {
    predicted: Math.max(0, Math.round(predicted * 10) / 10),
    trend: slope > 0.1 ? 'increasing' : slope < -0.1 ? 'decreasing' : 'stable',
    changePercent: Math.round((slope / yMean) * 100)
  };
}

// ── Routes ────────────────────────────────────────────────

// POST /api/sustainability/score
router.post('/score', (req, res) => {
  try {
    const { energyKwh = 0, waterLiters = 0, wasteKg = 0, habits = [] } = req.body;
    const score = calculateSustainabilityScore({ energyKwh, waterLiters, wasteKg, habits });
    const recommendations = generateRecommendations({ energyKwh, waterLiters, wasteKg, habits });

    // Carbon footprint
    const carbonFootprint = {
      energy: Math.round(energyKwh * 0.82 * 365) / 1000,      // tonnes CO2/year
      water: Math.round(waterLiters * 0.0003 * 365) / 1000,
      waste: Math.round(wasteKg * 0.9 * 365) / 1000,
    };
    carbonFootprint.total = Math.round((carbonFootprint.energy + carbonFootprint.water + carbonFootprint.waste) * 100) / 100;

    res.json({
      success: true,
      score,
      recommendations,
      carbonFootprint,
      benchmarks: {
        globalAvgTonnesCO2: 4.8,
        indiaAvgTonnesCO2: 1.9,
        yourTonnesCO2: carbonFootprint.total
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sustainability/predict
router.post('/predict', (req, res) => {
  try {
    const { energyHistory, waterHistory, wasteHistory } = req.body;
    res.json({
      success: true,
      predictions: {
        energy: predictNextMonth(energyHistory),
        water: predictNextMonth(waterHistory),
        waste: predictNextMonth(wasteHistory)
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sustainability/tips
router.get('/tips', (req, res) => {
  const tips = [
    { id: 1, category: 'energy', tip: 'Unplug electronics when not in use — phantom loads account for 10% of electricity bills' },
    { id: 2, category: 'energy', tip: 'Use a pressure cooker — it uses 70% less energy than boiling on open flame' },
    { id: 3, category: 'water', tip: 'Run dishwashers and washing machines only with full loads' },
    { id: 4, category: 'water', tip: 'Water plants in the early morning to reduce evaporation by 30%' },
    { id: 5, category: 'waste', tip: 'Buy in bulk to reduce packaging waste by up to 40%' },
    { id: 6, category: 'transport', tip: 'Combine errands into one trip — reduces fuel use and emissions by 30%' },
    { id: 7, category: 'food', tip: 'Reducing meat consumption by 50% can cut your food carbon footprint by 30%' },
    { id: 8, category: 'general', tip: 'Plant a tree — one tree absorbs ~22 kg CO₂ per year' }
  ];
  res.json({ success: true, tips });
});

module.exports = router;
