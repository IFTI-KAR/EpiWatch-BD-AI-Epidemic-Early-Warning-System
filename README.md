# EpiWatch BD

**AI-Powered Epidemic Early-Warning & Health Surveillance System for Bangladesh**

![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-4.19-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Python](https://img.shields.io/badge/AI_Service-Flask_%2B_scikit--learn-3776AB?style=flat-square&logo=python&logoColor=white)
![Socket.io](https://img.shields.io/badge/Realtime-Socket.io-010101?style=flat-square&logo=socketdotio&logoColor=white)

EpiWatch BD is a three-tier disease surveillance platform that forecasts outbreak escalation before official declaration, computes district-level risk scores across all 64 districts of Bangladesh, classifies bilingual health news signals, and streams real-time public health alerts.

---

## Screenshots

![EpiWatch BD Authentication Portal](docs/screenshots/login.png)

---

## System Architecture

```mermaid
flowchart LR
    Client["React 19 + Leaflet + Recharts (:5173)"] <-->|"REST & Socket.io"| Server["Express + Mongoose API (:3000)"]
    Server <-->|"HTTP /predict & /analyze-news"| AI["Python Flask ML + NLP (:5001)"]
    Server <--> DB[("MongoDB + Optional Redis")]
```

---

## Core Features

- **64-District Interactive Risk Map**: Leaflet map plotting all 64 districts color-coded by risk tier (`LOW`, `MODERATE`, `HIGH`, `CRITICAL`) with drill-down popups.
- **District 30-Day Telemetry**: Historical risk trend visualizations (Recharts) paired with environmental inputs (temperature, rainfall, water level, humidity).
- **RandomForest Risk Forecasting**: Python `scikit-learn` `RandomForestRegressor` microservice (`POST /predict`) scoring environmental conditions into outbreak risk levels.
- **Bilingual NLP Intelligence Feed**: Bangla + English health headline classifier (`POST /analyze-news`) categorizing `WATERBORNE_SIGNAL`, `DENGUE_SIGNAL`, `RESPIRATORY_SIGNAL`, and `GENERAL_HEALTH`, alongside citizen SmartCity reporting (`POST /api/reports`).
- **Real-Time Alert Dispatch**: Socket.io live alert broadcasting for `active`, `acknowledged`, and `resolved` incident states with role-scoped acknowledgment.
- **Hospital Capacity Monitoring**: Bed availability and utilization percentage tracker with search and district filtering.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router DOM, Leaflet & React-Leaflet, Recharts, Lucide React, Socket.io Client |
| **Backend API** | Node.js, Express 4.19, Mongoose 8, Socket.io, Express Rate Limit, Express Validator, Morgan |
| **AI & NLP Service** | Python 3.9+, Flask, `scikit-learn` (`RandomForestRegressor`), Bangla/English NLP classifier |
| **Database & Cache** | MongoDB, Redis (optional — falls back to in-memory cache) |
| **Auth** | JWT (`jsonwebtoken`) + `bcryptjs` |

---

## API Reference

### Express Backend (`:3000`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate user and return JWT |
| `GET` | `/api/districts` | Fetch all 64 districts with risk scores |
| `GET` | `/api/districts/:id/risk` | Fetch district detail & 30-day history |
| `GET` | `/api/alerts` | List alerts (filterable by `status`) |
| `GET` | `/api/alerts/active` | List currently active alerts |
| `POST` | `/api/reports` | Submit citizen SmartCity health report |
| `GET` | `/api/hospitals` | List hospital bed capacity & utilization |

### Python AI Microservice (`:5001`)

| Method | Endpoint | Payload / Output |
| :--- | :--- | :--- |
| `POST` | `/predict` | Input `{avg_temp, rainfall_mm, water_level_m, humidity, month}` -> `{risk_score, risk_level}` |
| `POST` | `/analyze-news` | Input `{headline}` -> `{category, confidence}` |
| `GET` | `/health` | Service health check |

---

## Project Structure

```text
EpiWatch-BD-AI-Epidemic-Early-Warning-System/
├── ai-service/
│   ├── model/                   # RandomForest training script & risk_model.pkl
│   ├── nlp/classifier.py        # Bangla & English news signal classifier
│   ├── app.py                   # Flask microservice entry point
│   └── requirements.txt
├── client/
│   ├── src/
│   │   ├── components/          # Map, charts, alert & hospital panels
│   │   ├── context/             # Auth & realtime context providers
│   │   ├── pages/               # Dashboard, district detail, login & reports
│   │   └── services/            # Axios API clients
│   └── package.json
├── server/
│   ├── middleware/              # JWT auth & centralized error handler
│   ├── models/                  # Alert, District, Hospital, NewsArticle, RiskAssessment, User
│   ├── routes/                  # alerts, auth, hospitals, reports
│   ├── seed/seed.js             # Seeds 64 districts, hospitals, news & alerts
│   ├── services/aiService.js    # Bridge to Flask AI microservice
│   └── index.js
└── package.json                 # Root workspace helper scripts
```

---

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Health Official** | `health@epiwatch.bd` | `demo1234` |
| **City Admin** | `admin@epiwatch.bd` | `demo1234` |
| **Viewer** | `viewer@epiwatch.bd` | `demo1234` |

---

## Local Setup

### Prerequisites

- Node.js 18+
- Python 3.9+
- MongoDB (local instance, MongoDB Atlas, or Docker)

### 1. Environment Variables

Configure `server/.env`:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/epiwatchbd
JWT_SECRET=your-secret-here
AI_SERVICE_URL=http://localhost:5001
OPENWEATHER_KEY=
NEWS_API_KEY=
REDIS_URL=
ALERT_THRESHOLD=65
```

Configure `ai-service/.env`:

```env
FLASK_ENV=development
PORT=5001
```

### 2. Install, Train & Seed

```bash
git clone https://github.com/IFTI-KAR/EpiWatch-BD-AI-Epidemic-Early-Warning-System.git
cd EpiWatch-BD-AI-Epidemic-Early-Warning-System

# Install Node dependencies
npm run install:all

# Install Python AI dependencies & train model
cd ai-service && pip3 install -r requirements.txt
python3 model/train_model.py

# Seed MongoDB with 64 districts, hospitals & initial alerts
cd ../server && node seed/seed.js
```

### 3. Start Services

Run each service in a separate terminal:

```bash
# Terminal 1: Python AI Service (:5001)
npm run dev:ai

# Terminal 2: Express Backend (:3000)
npm run dev:server

# Terminal 3: React Frontend (:5173)
npm run dev:client
```
