# EpiWatch BD 🇧🇩

> **National Preemptive Health Shield** — AI-powered disease early-warning system for Bangladesh

EpiWatch BD predicts disease outbreaks before they are officially declared, generates district-level epidemic risk scores, and coordinates urban response across Bangladesh's 64 districts.

---

## Architecture

```
React Frontend (Vite)          →  http://localhost:5173
Express Backend (Node.js)      →  http://localhost:3000
Python Flask AI Microservice   →  http://localhost:5001
MongoDB                        →  mongodb://localhost:27017/epiwatchbd
```

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB (local or Atlas) OR Docker

### 1. Start MongoDB (via Docker)
```bash
docker run -d --name epiwatchbd-mongo -p 27017:27017 mongo:7
```

### 2. Install & Seed
```bash
# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install

# Install Python AI service dependencies
cd ../ai-service && pip3 install -r requirements.txt

# Train the RandomForest model
python3 model/train_model.py

# Seed the database (64 districts, hospitals, news, alerts)
cd ../server && node seed/seed.js
```

### 3. Start All Services

**Terminal 1 — Python AI Service:**
```bash
cd ai-service && python3 app.py
```

**Terminal 2 — Express Backend:**
```bash
cd server && npm run dev
```

**Terminal 3 — React Frontend:**
```bash
cd client && npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Health Official | health@epiwatch.bd | demo1234 |
| City Admin | admin@epiwatch.bd | demo1234 |
| Viewer | viewer@epiwatch.bd | demo1234 |

---

## Features

### 🗺️ District Risk Map
- All 64 Bangladesh districts on an interactive Leaflet map
- Color-coded circles by risk level (LOW/MODERATE/HIGH/CRITICAL)
- Click any district → popup with risk score + link to detail page

### 📊 District Detail View
- 30-day risk score trend chart (Recharts)
- Environmental input table (temperature, rainfall, water level, humidity)
- Full history table

### 📰 NLP Intelligence Feed
- Bangla + English news articles classified by AI signal category
- Categories: WATERBORNE_SIGNAL, DENGUE_SIGNAL, RESPIRATORY_SIGNAL, GENERAL_HEALTH
- SmartCity citizen reporting form (POST /api/reports)

### 🚨 Alert Management
- Real-time alert push via Socket.io
- Filter by status: active / acknowledged / resolved
- One-click acknowledge for health officials

### 🏥 Hospital Capacity Dashboard
- All hospitals with bed availability and utilization %
- Color-coded progress bars (green → yellow → red)
- Search and district filter

---

## API Endpoints

### Express Backend (`:3000`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | JWT authentication |
| GET | `/api/districts` | All 64 districts with risk scores |
| GET | `/api/districts/:id/risk` | District detail + 30-day history |
| GET | `/api/alerts` | Alert history (filterable by status) |
| GET | `/api/alerts/active` | Active alerts only |
| POST | `/api/reports` | Submit citizen SmartCity report |
| GET | `/api/hospitals` | Hospital capacity list |

### Python AI Microservice (`:5001`)
| Method | Endpoint | Input | Output |
|--------|----------|-------|--------|
| POST | `/predict` | `{avg_temp, rainfall_mm, water_level_m, humidity, month}` | `{risk_score, risk_level}` |
| POST | `/analyze-news` | `{headline}` | `{category, confidence}` |
| GET | `/health` | — | Service status |

---

## Environment Variables

### `server/.env`
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/epiwatchbd
JWT_SECRET=your-secret-here
AI_SERVICE_URL=http://localhost:5001
OPENWEATHER_KEY=          # optional — uses mock if not set
NEWS_API_KEY=             # optional — uses mock if not set
REDIS_URL=                # optional — uses in-memory cache if not set
ALERT_THRESHOLD=65
```

### `ai-service/.env`
```env
FLASK_ENV=development
PORT=5001
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Leaflet.js, Recharts, Lucide |
| Backend | Node.js, Express.js, Socket.io, Mongoose |
| Database | MongoDB, Redis (optional) |
| AI/ML | Python, scikit-learn RandomForestRegressor |
| NLP | Rule-based Bangla+English classifier (BERT-compatible interface) |
| Auth | JWT (jsonwebtoken) |

---

*EpiWatch BD — Built for the hackathon, designed for Bangladesh.*
