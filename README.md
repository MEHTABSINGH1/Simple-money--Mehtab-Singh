# Simple Money AI 🪙
### *Your intelligent financial companion for smarter investing.*

A production-style AI-powered fintech assistant with LLM integration, intent detection, and Digital Gold investment flow.

## ✨ Features
- Real LLM integration (Gemini 1.5 Flash / GPT-4o-mini)
- Intent detection: GOLD_INVESTMENT, PURCHASE_INTENT, RISK_ANALYSIS, etc.
- Conversation memory with context-aware AI responses
- Digital Gold purchase, portfolio tracking, AI recommendations
- Premium dark glassmorphism UI with Framer Motion animations

## 🛠 Tech Stack
Frontend: React + Vite + Tailwind CSS + Framer Motion
Backend: FastAPI + SQLAlchemy + SQLite + LangChain
AI: Google Gemini 1.5 Flash or OpenAI GPT-4o-mini

## 🚀 Quick Start

### Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # Add your API key
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Visit http://localhost:5173

## 🔑 Environment Variables (backend/.env)
```
LLM_PROVIDER=gemini              # or openai
GOOGLE_API_KEY=your_key_here     # from aistudio.google.com (free)
OPENAI_API_KEY=sk-...            # optional alternative
GOLD_PRICE_PER_GRAM=7200
```

## 📡 Key API Endpoints
- POST /users/         — Create user profile
- POST /chat/          — AI chat with intent detection
- GET  /chat/{id}/history — Conversation history
- POST /gold/purchase  — Buy digital gold
- GET  /users/{id}/portfolio — Dashboard data

## 🧠 AI Intents
GOLD_INVESTMENT | PURCHASE_INTENT | RISK_ANALYSIS | SAVINGS_ADVICE | GENERAL_FINANCE
