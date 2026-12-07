# Task Manager Frontend

React + Vite SPA for the 7OPR3 semestral assignment, connecting to the Spring Boot JWT backend.

## Prerequisites
- Node.js 22+ / npm
- Spring Boot backend running on `http://localhost:8080` (with MariaDB running)

## Setup & Run

```bash
npm install
npm run dev
```

The app runs on `http://localhost:5173` (matching `app.cors.allowed-origin=http://localhost:5173` in the backend).

## Environment Variables

Configured in `.env` (see `.env.example`):

```env
VITE_API_URL=http://localhost:8080/api
```

## Scripts

- `npm run dev` — Start Vite dev server
- `npm test` — Run Vitest unit & component tests
- `npm run build` — Build production bundle to `dist/`
- `npm run lint` — Run oxlint

## Test Account

Seeded by `DataSeeder.java` on backend startup:
- **Username:** `admin`
- **Password:** `admin123`
