# MedicureTour — Full-Stack Monorepo

Medical tourism and travel logistics platform structured into two independent applications:

- **`frontend/`** — React 19 + Vite + SCSS client application (Homepage, Medical + Travel Logistics, Only Travel Logistics, and Admin CMS).
- **`backend/`** — Node.js + Express + Mongoose (MongoDB Atlas) REST API.

## Directory Structure

```text
medicuretour/
├── frontend/        # React + Vite SPA (Vercel Root Directory: frontend)
├── backend/         # Node.js + Express + MongoDB API
├── .gitignore
├── package.json     # Optional root convenience scripts
└── README.md
```

## Running Locally

### 1. Backend (`backend/`)
1. Copy `backend/.env.example` to `backend/.env` and configure `MONGODB_URI`, `JWT_SECRET`, and `CORS_ORIGIN`.
2. Install dependencies & run tests:
   ```bash
   cd backend
   npm install
   npm test
   npm run dev
   ```
   API runs at `http://localhost:5000` (health check: `GET /api/v1/health`).

### 2. Frontend (`frontend/`)
1. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL=http://localhost:5000`.
2. Install dependencies & start dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Frontend runs at `http://localhost:5173`.

## Vercel Deployment Note
Because the React application now lives in `frontend/`, set **Root Directory** to `frontend` in your Vercel project settings (so Vercel reads `frontend/package.json` and `frontend/vercel.json`).
