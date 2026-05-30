# SmartAttend — AI Face Recognition Attendance System

A full-stack, three-tier attendance platform that marks student attendance in real time
using webcam-based face recognition.

```
┌────────────────┐     REST/JSON      ┌──────────────────┐     REST/JSON     ┌────────────────────┐
│  Frontend      │ ─────────────────▶ │  Backend (API)   │ ────────────────▶ │  AI Service        │
│  React + Vite  │ ◀───────────────── │  Node / Express  │ ◀──────────────── │  FastAPI + dlib    │
│  (port 5173)   │                    │  (port 5000)     │                   │  (port 8000)       │
└────────────────┘                    └────────┬─────────┘                   └────────────────────┘
                                                │
                                                ▼
                                          ┌───────────┐
                                          │  MongoDB  │
                                          └───────────┘
```

## Project Structure

| Folder        | Stack                                   | Responsibility                                            |
| ------------- | --------------------------------------- | --------------------------------------------------------- |
| `ai-service/` | Python, FastAPI, `face_recognition`     | Face detection, 128-d embedding generation, face matching |
| `backend/`    | Node.js, Express, Mongoose (MongoDB)    | Auth, students, sessions, attendance, reports, AI proxy   |
| `frontend/`   | React 19, Vite, Tailwind v4, Zustand    | Admin dashboard, live camera, reports UI                  |

## Features

- 🔐 JWT auth (login / signup, access + refresh tokens, role-based access)
- 👥 Student management with face image upload & biometric registration
- 🎥 **Live camera recognition** — real-time face matching with on-screen bounding boxes
- 🗓️ Attendance sessions (start / end / cancel) with auto-marking
- 📝 Manual attendance correction
- 📊 Dashboard charts + daily reports with CSV export
- 🌗 Dark / light theme

## Prerequisites

- Node.js 18+
- Python 3.10+ (with build tools / CMake for `dlib`)
- MongoDB running locally or a connection string

## Getting Started

### 1. AI Service (port 8000)

```bash
cd ai-service
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

> The `face-recognition` package depends on `dlib`. On Debian/Ubuntu install
> `build-essential cmake libopenblas-dev` first if the build fails.

### 2. Backend API (port 5000)

```bash
cd backend
cp .env.example .env          # then fill in JWT secrets, Mongo URI, etc.
npm install
npm run dev
```

Required env vars (`backend/.env`): `JWT_SECRET`, `JWT_REFRESH_SECRET`,
`MONGODB_URI`, `AI_SERVICE_URL` (defaults to `http://localhost:8000`).

### 3. Frontend (port 5173)

```bash
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

The Vite dev server also proxies `/api` and `/uploads` to the backend
(`VITE_PROXY_TARGET`, default `http://localhost:5000`), so you can leave
`VITE_API_URL` pointing at the relative `/api` path if you prefer.

Open http://localhost:5173, create an admin account on `/signup`, then sign in.

## Frontend Routes

| Path             | Page            | Access      |
| ---------------- | --------------- | ----------- |
| `/login`         | Login           | Public      |
| `/signup`        | Sign up         | Public      |
| `/`              | Dashboard       | Auth        |
| `/students`      | Students list   | Admin       |
| `/students/:id`  | Student detail  | Admin       |
| `/attendance`    | Attendance log  | Auth        |
| `/live`          | Live Camera     | Admin       |
| `/reports`       | Reports / CSV   | Auth        |
| `/profile`       | Profile         | Auth        |
| `/settings`      | Settings        | Auth        |

## Build

```bash
cd frontend && npm run build      # outputs to frontend/dist
```

Routes are lazy-loaded (code-split per page) so heavy dependencies such as
`recharts` and `react-webcam` only load on the pages that use them.
