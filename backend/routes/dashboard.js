const express = require('express');
const router = express.Router();

// GET /api/dashboard/summary - Returns sample/demo data for the dashboard
router.get('/summary', (req, res) => {
  const now = new Date();
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  // Generate last 6 months of mock data
  const energyHistory = [145, 132, 168, 121, 98, 112];
  const waterHistory = [3800, 3600, 4100, 3500, 3200, 3400];
  const wasteHistory = [28, 25, 30, 22, 19, 21];
  const scoreHistory = [62, 65, 58, 70, 74, 72];

  const historyLabels = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() - (5 - i));
    return months[d.getMonth()];
  });

  res.json({
    success: true,
    currentMonth: {
      energyKwh: 112,
      waterLiters: 3400,
      wasteKg: 21,
      sustainabilityScore: 72,
      transportEmissionsKg: 8.4,
      carbonFootprintTonnes: 0.62
    },
    trends: {
      energy: { current: 112, previous: 98, change: +14.3 },
      water: { current: 3400, previous: 3200, change: +6.25 },
      waste: { current: 21, previous: 19, change: +10.5 },
      score: { current: 72, previous: 74, change: -2.7 }
    },
    charts: {
      labels: historyLabels,
      energy: energyHistory,
      water: waterHistory,
      waste: wasteHistory,
      scores: scoreHistory
    },
    transportSummary: {
      totalTrips: 24,
      totalKm: 186,
      emissionsKg: 8.4,
      savingsVsCar: 12.3,
      mostUsedMode: 'metro',
      ecoTripsPercent: 67
    },
    achievements: [
      { id: 1, title: 'Eco Commuter', description: '10 metro trips this month', icon: '🚇', earned: true },
      { id: 2, title: 'Water Saver', description: 'Under 100L/day for 7 days', icon: '💧', earned: true },
      { id: 3, title: 'Zero Waste Week', description: 'Compost all wet waste for 7 days', icon: '♻️', earned: false },
      { id: 4, title: 'Solar Pioneer', description: 'Install rooftop solar', icon: '☀️', earned: false }
    ]
  });
});

module.exports = router;
