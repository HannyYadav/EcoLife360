# 🌱 EcoLife360 — AI Personal Sustainability Dashboard

> An end-to-end AI-powered sustainability platform that tracks your **entire day** — from your morning commute to your household energy usage — giving you a complete eco footprint picture.

---

## 🏗️ What's Inside

This project combines **two complete AI sustainability systems** into one unified dashboard:

| Feature | Description |
|---|---|
| 🗺️ **AI Transport Planner** | NLP-powered route finder comparing 10 transport modes with real-time CO₂ emissions |
| 🏡 **Home Sustainability Advisor** | Tracks energy, water & waste with AI recommendations and ML predictions |
| 🤖 **EcoBot Chatbot** | RAG-powered AI assistant using Google Gemini API |
| 📊 **Unified Dashboard** | Complete eco overview with achievements, charts, and monthly trends |

---

## 🚀 Quick Start (VS Code)

### Step 1 — Open the Project
```
File → Open Workspace from File → select EcoLife360.code-workspace
```

### Step 2 — Install Dependencies
Open the integrated terminal (`Ctrl+`` `) and run:
```bash
npm run install:all
```
This installs dependencies for root, backend, and frontend.

### Step 3 — Configure API Keys
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```
Edit both `.env` files and fill in your API keys (see below).

### Step 4 — Run the App
Use the VS Code task runner (`Ctrl+Shift+B`) → **"🚀 Start Full App"**

Or manually:
```bash
npm run dev
```

This starts:
- **Backend API** → http://localhost:5000
- **Frontend App** → http://localhost:5173

---

## 🔑 API Keys Required

### Google Maps API (for real-time routing)
1. Go to https://console.cloud.google.com/
2. Create a project → Enable APIs:
   - **Directions API**
   - **Geocoding API**
   - **Maps JavaScript API**
   - **Distance Matrix API**
3. Create credentials → API Key
4. Add to `backend/.env` and `frontend/.env`

> ⚡ **Without a key**: The app still works using **mock route data** with realistic estimates. All other features are fully functional.

### Google Gemini API (for AI chatbot)
1. Go to https://aistudio.google.com/
2. Create an API key
3. Add to `backend/.env`

> ⚡ **Without a key**: EcoBot falls back to intelligent rule-based responses covering all major sustainability topics.

---

## 📁 Project Structure

```
EcoLife360/
├── EcoLife360.code-workspace    ← Open this in VS Code
├── package.json                 ← Root scripts (runs both)
│
├── backend/                     ← Express.js API Server
│   ├── server.js                ← Main server entry
│   ├── routes/
│   │   ├── transport.js         ← Route calculation API
│   │   ├── sustainability.js    ← Score & recommendations
│   │   ├── chat.js              ← AI chatbot endpoint
│   │   └── dashboard.js        ← Overview data
│   ├── services/
│   │   ├── mapsService.js       ← Google Maps + mock fallback
│   │   ├── carbonService.js     ← CO₂ emission factors (DEFRA)
│   │   └── nlpService.js        ← NLP query parser
│   └── .env.example
│
└── frontend/                    ← React + Vite App
    ├── src/
    │   ├── App.jsx              ← Router + sidebar layout
    │   ├── pages/
    │   │   ├── Dashboard.jsx    ← Overview page
    │   │   ├── TransportPlanner.jsx ← Route comparison
    │   │   ├── HomeAdvisor.jsx  ← Sustainability tracker
    │   │   └── ChatPage.jsx     ← EcoBot chat
    │   ├── utils/api.js         ← Axios API calls
    │   └── styles/global.css    ← Design system
    └── .env.example
```

---

## 🧠 AI/ML Components

### 1. NLP Query Parser (`nlpService.js`)
- Extracts origin, destination & preference from natural language
- Example: *"Cheapest eco route from Gurgaon to Delhi"*
- No external dependencies — custom regex + keyword matching

### 2. Carbon Emission Engine (`carbonService.js`)
- Based on **UK DEFRA emission factors** (adapted for India)
- Covers 10 transport modes with per-km CO₂ calculations
- Sustainability scoring (0–100) per transport mode

### 3. Sustainability Score Model (`sustainability.js`)
- Weighted formula: `Score = f(energy*0.4 + water*0.35 + waste*0.25 + habits*0.1)`
- Benchmarks against Indian household averages
- Grades: A (eco champion) → F (critical)

### 4. Prediction Model (Linear Regression)
- Predicts next month usage from 6-month history
- Detects trends: increasing / decreasing / stable
- Pure JavaScript implementation, no ML library needed

### 5. EcoBot (Google Gemini + RAG)
- Uses `gemini-1.5-flash` model (free tier)
- System prompt with Indian sustainability knowledge base
- Falls back to rule-based responses if API unavailable

---

## 🌐 API Endpoints

### Transport
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/transport/route` | Calculate all route options |
| POST | `/api/transport/nlp` | Parse NLP query only |
| GET | `/api/transport/modes` | List all transport modes |

### Sustainability
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sustainability/score` | Calculate eco score + recommendations |
| POST | `/api/sustainability/predict` | Predict next month usage |
| GET | `/api/sustainability/tips` | Get sustainability tips |

### Chat & Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/message` | Send message to EcoBot |
| GET | `/api/dashboard/summary` | Get dashboard overview data |
| GET | `/api/health` | Health check |

---

## 📊 Emission Factors Used

Sources: UK DEFRA Greenhouse Gas Conversion Factors + India-specific adaptations

| Mode | gCO₂/km/person |
|------|----------------|
| Walking / Cycling | 0 |
| Metro | 41 |
| Electric Bus | 35 |
| Diesel Bus | 89 |
| CNG Car | 145 |
| Electric Car | 53 |
| Petrol Car | 192 |
| Auto Rickshaw | 118 |

---

## 🛠️ Tech Stack

**Backend**
- Node.js + Express.js
- Google Maps Directions API
- Google Gemini API
- Custom NLP parser
- NodeCache for API response caching

**Frontend**
- React 18 + Vite
- Recharts (line, bar, radar, pie charts)
- Lucide React (icons)
- React Router v6
- Axios

**Design System**
- Custom dark organic theme (CSS variables)
- Syne + DM Sans + DM Mono fonts
- Responsive sidebar layout

---

## 🎯 Usage Examples

### Transport NLP Queries
```
"Fastest eco route from Delhi to Noida"
"Cheapest way from Gurgaon to Connaught Place"
"Greenest commute from Bandra to Andheri"
"How to get from Whitefield to MG Road by metro"
```

### EcoBot Questions
```
"How can I reduce my electricity bill by 30%?"
"Should I install solar panels in Jaipur?"
"What is composting and how do I start?"
"Compare metro vs cab emissions for a 15km trip"
```

---

## 📦 Dependencies

### Backend
```json
express, cors, helmet, morgan, axios, dotenv,
express-rate-limit, node-cache, uuid
```

### Frontend
```json
react, react-dom, react-router-dom, recharts,
axios, lucide-react, @googlemaps/js-api-loader
```

---

## 🤝 Contributing / Extending

Want to add features? Here are ideas:
- [ ] User authentication + persistent data storage (MongoDB)
- [ ] Real-time traffic integration with live departure times
- [ ] MQTT integration for IoT smart meter data
- [ ] Push notifications for eco goal milestones
- [ ] Multi-city support with local emission factors
- [ ] PWA / mobile app version

---

*Built with 💚 for a greener planet*
