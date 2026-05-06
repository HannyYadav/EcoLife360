#!/bin/bash
echo "============================================"
echo " EcoLife360 - Quick Start"
echo "============================================"
echo ""

echo "[1/3] Installing root dependencies..."
npm install
echo ""

echo "[2/3] Installing backend dependencies..."
cd backend && npm install && cd ..
echo ""

echo "[3/3] Installing frontend dependencies..."
cd frontend && npm install && cd ..
echo ""

echo "============================================"
echo " Setup Complete!"
echo "============================================"
echo ""
echo "NEXT STEPS:"
echo "  1. cp backend/.env.example backend/.env"
echo "  2. cp frontend/.env.example frontend/.env"
echo "  3. Add your Google Maps API key to both .env files"
echo "  4. Add your Gemini API key to backend/.env (free at aistudio.google.com)"
echo ""
echo "Then run: npm run dev"
echo ""
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:5000"
echo "============================================"
