# FraudGuard — Frontend Dashboard

A React + Leaflet fraud detection dashboard that connects to the deployed NestJS backend on Render.

**Live Frontend →** https://fraud-detection-blond.vercel.app/ 
**Live Backend API →** https://pgl-nest.onrender.com/docs/ 
**Swagger UI →** https://pgl-nest.onrender.com/docs/

---

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| React 18 | UI framework |
| React Router v6 | Client-side page routing |
| Axios | HTTP client — all API calls to NestJS backend |
| Leaflet + React-Leaflet | Interactive fraud heatmap |
| Vite | Build tool and dev server |
| Vercel | Frontend deployment |

---

## Project Structure

```
detection-frontend/
└── fraud-detection/
    ├── index.html                   Entry HTML — loads Leaflet CSS
    ├── vite.config.js               Vite + React plugin config
    ├── vercel.json                  Vercel SPA routing (prevents 404 on refresh)
    ├── package.json
    ├── .env                         VITE_API_URL=https://...onrender.com
    └── src/
        ├── main.jsx                 React root — wraps app in BrowserRouter
        ├── App.jsx                  Route definitions
        ├── styles.css               Global dark theme design system
        │
        ├── api/
        │   ├── client.js            Axios instance — baseURL from .env
        │   └── socket.js            ⚠ WebSocket stub — see note below
        │
        ├── common/
        │   └── constants/
        │       └── apiRoutes.js     All API endpoint URLs in one place
        │
        ├── components/
        │   ├── Header.jsx           Logo + live API health status
        │   ├── Navbar.jsx           Tab navigation using NavLink
        │   ├── StatCard.jsx         Reusable metric card with coloured accent bar
        │   ├── Table.jsx            Reusable flagged transactions table
        │   └── Heatmap.jsx          Leaflet map with heat layer + circle markers
        │
        └── pages/
            ├── Dashboard.jsx        Stats overview, reason bars, top users, recent table
            ├── FraudChecker.jsx     Search flagged transactions by userId
            ├── LiveAnalyser.jsx     Real-time single transaction fraud check
            ├── HeatmapPage.jsx      Full-page fraud location heatmap
            └── Ingest.jsx           Generate sample data + batch ingest UI
```

---

## Features

### ⬡ Dashboard
- Live fraud statistics pulled from `GET /api/v1/fraud/stats`
- Animated reason bars — HIGH_VELOCITY / DAILY_LIMIT_EXCEEDED / GEO_VELOCITY
- Top 10 flagged users with flag count and max risk score
- Recent flagged transactions table with risk score progress bar
- One-click refresh

### ⊘ Fraud Checker
- Search any `userId` to see all their flagged transactions
- Filter results by fraud reason
- Paginated results (20 per page) with Prev / Next controls
- Risk summary badges showing flag breakdown per user

### ⚡ Live Analyser
- Real-time single transaction fraud check via `POST /api/v1/fraud/analyse`
- All 3 fraud rules checked in parallel on the backend
- Three preset scenario buttons for instant demo:
  - **Velocity Scenario** — triggers HIGH_VELOCITY rule
  - **Daily Limit Scenario** — triggers DAILY_LIMIT_EXCEEDED rule
  - **Geo Scenario** — triggers GEO_VELOCITY rule (Lagos → New York)
- Result displayed with fraud reason, risk score, and full metadata
- Transaction ID auto-increments so you can click Analyse multiple times

### ⊕ Heatmap
- Dark CartoDB map via Leaflet
- Heat layer with green → amber → red gradient (low → high fraud density)
- Circle markers for top 50 fraud clusters — click to see userId + count
- Data from `GET /api/v1/fraud/heatmap`

### ⇪ Ingest
- Generate sample transactions (1 to 1,000,000) saved to server `/data/`
- Stream-process the generated file via `POST /api/v1/ingestion/file`
- Paste raw JSON array for direct batch ingestion
- Shows processed / flagged / errors / duration after each run

---

## WebSocket — Implementation Note

The file `src/api/socket.js` was scaffolded to support **real-time fraud alerts** pushed from the backend via WebSocket. The intent was to stream live Kafka consumer events (flagged transactions) directly to the dashboard without polling.

```js
// src/api/socket.js
export const connectSocket = (url) => {
  console.log('Socket reserved for Kafka real-time integration:', url)
}
```

**This was not fully implemented** because the backend does not expose a WebSocket gateway in the current deployment. The Kafka consumer on the backend processes fraud in real time locally (when `KAFKA_ENABLED=true`), but the NestJS WebSocket gateway (`@WebSocketGateway`) was not added to the deployed Render instance to keep the cloud infrastructure simple.

**What would complete this:**
1. Add `@nestjs/websockets` and `@nestjs/platform-socket.io` to the backend
2. Create a `FraudGateway` that emits `fraud.detected` events from `FraudService`
3. Connect from the frontend using `socket.io-client`
4. Render incoming alerts as live toast notifications on the Dashboard

This is documented here for transparency and represents a clear path for the next iteration.

---

## Environment Variables

| Variable | Example | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `https://pgl-nest.onrender.com` | NestJS backend URL |

Create a `.env` file in the root of `fraud-detection/`:

```env
VITE_API_URL=https://pgl-nest.onrender.com
```

---

## Local Development

```bash
# 1. Navigate to the frontend folder
cd detection-frontend/fraud-detection

# 2. Install dependencies
npm install

# 3. Set your backend URL
echo "VITE_API_URL=https://pgl-nest.onrender.com/docs/" > .env

# 4. Start dev server
npm run dev
# Opens at http://localhost:5173
```

---

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Add environment variable
vercel env add VITE_API_URL

# Production deploy
vercel --prod
```

The `vercel.json` file handles SPA routing so React Router works on page refresh:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

## API Endpoints Used

| Page | Method | Endpoint |
|------|--------|----------|
| Header | GET | `/health` |
| Dashboard | GET | `/api/v1/fraud/stats` |
| Dashboard | GET | `/api/v1/fraud/all` |
| Fraud Checker | GET | `/api/v1/fraud/check?userId=` |
| Live Analyser | POST | `/api/v1/fraud/analyse` |
| Heatmap | GET | `/api/v1/fraud/heatmap` |
| Ingest | POST | `/api/v1/ingestion/generate-sample` |
| Ingest | POST | `/api/v1/ingestion/file` |
| Ingest | POST | `/api/v1/ingestion/batch` |

---

## CORS

The NestJS backend is configured to accept requests from the Vercel frontend domain:

```typescript
// main.ts on the backend
app.enableCors({
  origin: [
    'http://localhost:5173',
    'https://fraud-detection-frontend.vercel.app',
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
})
```

---

## Dependencies

```json
{
  "dependencies": {
    "axios": "^1.6.0",
    "leaflet": "^1.9.4",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-leaflet": "^4.2.1",
    "react-router-dom": "^6.22.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0"
  }
}
```

---

## Submission Links

| Item | Link |
|------|------|
| Frontend (Vercel) | https://fraud-detection-frontend.vercel.app |
| Backend API (Render) | https://your-fraud-detection.onrender.com |
| Frontend GitHub | https://github.com/ezekiel780/detection-frontend |
| Backend GitHub | https://github.com/ezekiel780/fraud-detection |
