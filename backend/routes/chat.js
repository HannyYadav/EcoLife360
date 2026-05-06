const express = require('express');
const router = express.Router();
const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Knowledge base for RAG-like responses
const KNOWLEDGE_BASE = `
You are EcoBot, the AI sustainability assistant for EcoLife360 — a personal sustainability dashboard 
for Indian users that tracks transport emissions, home energy use, water consumption, and waste.

Key facts for Indian context:
- India's electricity grid emits ~0.82 kg CO2 per kWh
- Average Indian electricity consumption: 90 kWh/month per household
- Metro systems (Delhi, Mumbai, Bengaluru) emit ~41g CO2/km/person
- Average Indian water use: 135L/person/day (recommended: 100L)
- Municipal solid waste in India: 0.5-1 kg/person/day

Transport emission factors (gCO2/km/person):
- Walking/Cycling: 0
- Metro: 41
- Electric Bus: 35
- Diesel Bus: 89
- Auto-rickshaw: 118
- CNG Car: 145
- Electric Car: 53
- Petrol Car: 192

Sustainability tips:
- Use metro/bus for distances over 3km
- Set AC to 24 degrees (saves 6% energy per degree above 18)
- Fix leaky taps (one dripping tap wastes 40L/day)
- Compost wet kitchen waste
- Use LED bulbs (70% less energy than incandescent)
- Rainwater harvesting can save 500-2000L per rain event
- Short shower (5 min) uses 50L vs 200L for a bath

Always respond with specific, actionable advice. Be encouraging. Use Indian context and INR for costs.
Keep responses concise (under 150 words) unless asked for detail.
`;

// Fallback responses for common questions
const FALLBACK_RESPONSES = {
  electricity: "To reduce electricity usage: (1) Set AC to 24 degrees, not 18 - saves 6% per degree. (2) Switch to LED bulbs - 70% less energy. (3) Unplug devices when not in use (phantom loads = 10% of bills). (4) Run appliances during off-peak hours (11pm-6am). You could save Rs 200-800/month with these changes!",
  water: "To save water: (1) Fix all dripping taps - one tap wastes 40L/day! (2) Use a bucket instead of shower - saves 100-150L per bath. (3) Reuse cooking/RO reject water for plants. (4) Run washing machine only with full loads. Target: under 100L/person/day.",
  waste: "To reduce waste: (1) Start composting kitchen scraps - reduces waste by 40%. (2) Carry cloth bags to eliminate plastic. (3) Segregate dry/wet/hazardous waste for recycling. (4) Buy in bulk to reduce packaging. India generates 62 million tonnes of waste yearly - your choices matter!",
  transport: "Greenest commute options in India: Metro (41g CO2/km) then Electric bus (35g) then CNG car (145g) vs petrol car (192g). For distances under 3km, cycling or walking is best. Switching from daily car to metro can save 1-2 tonnes of CO2 per year!",
  solar: "Solar panels in India: A 3 kW rooftop system costs Rs 1.5-2.5 lakh and saves Rs 15,000-25,000/year on bills. With net metering, you can sell excess power back to the grid. Payback period is typically 4-6 years. The PM Surya Ghar scheme offers subsidies up to Rs 78,000!",
  default: "I'm EcoBot, your sustainability assistant! I can help you with: reducing electricity bills, saving water, managing waste, choosing eco-friendly transport routes, and understanding your carbon footprint. What would you like to know?"
};

function getFallbackResponse(message) {
  const lower = message.toLowerCase();
  if (lower.includes('electric') || lower.includes('energy') || lower.includes('power') || lower.includes('ac')) return FALLBACK_RESPONSES.electricity;
  if (lower.includes('water') || lower.includes('shower') || lower.includes('tap') || lower.includes('leak')) return FALLBACK_RESPONSES.water;
  if (lower.includes('waste') || lower.includes('trash') || lower.includes('garbage') || lower.includes('recycle')) return FALLBACK_RESPONSES.waste;
  if (lower.includes('transport') || lower.includes('route') || lower.includes('commute') || lower.includes('drive') || lower.includes('metro')) return FALLBACK_RESPONSES.transport;
  if (lower.includes('solar') || lower.includes('panel') || lower.includes('rooftop')) return FALLBACK_RESPONSES.solar;
  return FALLBACK_RESPONSES.default;
}

// POST /api/chat/message
router.post('/message', async (req, res) => {
  const { message, context, history = [] } = req.body;

  if (!message) return res.status(400).json({ error: 'Message is required' });

  // Use Google Gemini API if available (free tier - get key at aistudio.google.com)
  if (GEMINI_API_KEY && GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY_HERE') {
    try {
      // Build conversation history in Gemini format (role: user | model)
      const geminiHistory = history.slice(-6).map(h => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.content }]
      }));

      const userText = message + (context ? '\n\n[User Context: ' + JSON.stringify(context) + ']' : '');

      const contents = [
        ...geminiHistory,
        { role: 'user', parts: [{ text: userText }] }
      ];

      const response = await axios.post(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + GEMINI_API_KEY,
        {
          systemInstruction: { parts: [{ text: KNOWLEDGE_BASE }] },
          contents,
          generationConfig: { maxOutputTokens: 400, temperature: 0.7 }
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000
        }
      );

      const aiResponse =
        (response.data.candidates && response.data.candidates[0] &&
         response.data.candidates[0].content &&
         response.data.candidates[0].content.parts &&
         response.data.candidates[0].content.parts[0] &&
         response.data.candidates[0].content.parts[0].text) ||
        getFallbackResponse(message);
      return res.json({ success: true, response: aiResponse, source: 'gemini' });
    } catch (err) {
      console.warn('Gemini API error:', err.message);
    }
  }

  // Fallback rule-based response (works without any API key)
  const fallback = getFallbackResponse(message);
  res.json({ success: true, response: fallback, source: 'fallback' });
});

module.exports = router;
