require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
const rateLimit = require('express-rate-limit');

const transportRoutes    = require('./routes/transport');
const sustainabilityRoutes = require('./routes/sustainability');
const chatRoutes         = require('./routes/chat');
const dashboardRoutes    = require('./routes/dashboard');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Security ──────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));

// ── CORS — allow all localhost ports (for dev) ─────────────
app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (Postman, curl) and all localhost
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return cb(null, true);
    }
    cb(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
app.options('*', cors()); // pre-flight

// ── Rate limiting ──────────────────────────────────────────
app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { error: 'Too many requests. Try again later.' },
}));

// ── Routes ────────────────────────────────────────────────
app.use('/api/transport',      transportRoutes);
app.use('/api/sustainability', sustainabilityRoutes);
app.use('/api/chat',           chatRoutes);
app.use('/api/dashboard',      dashboardRoutes);

// ── Health check ──────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const gmKey = process.env.GOOGLE_MAPS_API_KEY;
  const aiKey = process.env.GEMINI_API_KEY;
  res.json({
    status: 'OK',
    service: 'EcoLife360 API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    config: {
      googleMapsLive: !!(gmKey && !gmKey.includes('YOUR_')),
      aiChatLive:     !!(aiKey && !aiKey.includes('YOUR_')),
    },
  });
});

// ── 404 ───────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

// ── Error handler ─────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// ── Start ─────────────────────────────────────────────────
app.listen(PORT, () => {
  const gmKey = process.env.GOOGLE_MAPS_API_KEY;
  const aiKey = process.env.GEMINI_API_KEY;
  const gmLive = gmKey && !gmKey.includes('YOUR_');
  const aiLive = aiKey && !aiKey.includes('YOUR_');

  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║   🌱  EcoLife360 Backend  v1.0           ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║   URL  : http://localhost:${PORT}            ║`);
  console.log(`║   Maps : ${gmLive ? '✅ Google Maps (live data)  ' : '⚠️  Mock data (add API key)  '}║`);
  console.log(`║   AI   : ${aiLive ? '✅ Gemini (full AI chat)    ' : '⚠️  Fallback (add API key)  '}║`);
  console.log('╚══════════════════════════════════════════╝\n');

  if (!gmLive) {
    console.log('  👉 For LIVE Google Maps data:');
    console.log('     1. Get key at: https://console.cloud.google.com');
    console.log('     2. Enable: Directions API + Geocoding API');
    console.log('     3. Add to backend/.env: GOOGLE_MAPS_API_KEY=AIza...\n');
  }
  if (!aiLive) {
    console.log('  👉 For full AI chat (Gemini):');
    console.log('     1. Get key at: https://aistudio.google.com');
    console.log('     2. Add to backend/.env: GEMINI_API_KEY=AIza......\n');
  }
});

module.exports = app;
