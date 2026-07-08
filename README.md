# 🎬 MovieVault

A modern fullstack movie library platform built with **React, Redux Toolkit, Express, TypeScript, and MongoDB**.

Manage your personal movie collection, discover films through the TMDB API, organize your library with favorites and watch status, write personal reviews, explore interactive analytics, and track every change through a persistent activity log.

---

## ✨ Highlights

- 🔐 JWT Authentication
- 🎬 TMDB Movie Discovery
- ❤️ Favorites
- ⭐ Personal Reviews
- 📊 Analytics Dashboard
- 📝 Persistent Activity Log
- 👤 User-owned Collections
- 🌙 Dark Futuristic UI

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Screenshots](#screenshots)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [API Overview](#api-overview)
- [Security Notes](#security-notes)
- [Project Status](#project-status)
- [Future Improvements](#future-improvements)

---

## Overview

MovieVault lets each authenticated user maintain a private movie library. Add films manually or auto-fill metadata from the TMDB database, then organize by watch status and favorites, write personal ratings and notes, and explore your collection through interactive charts. Every library action (add, edit, delete, favorite, status change) is recorded in a MongoDB-backed activity log tied to your account.

---

## Key Features

- **JWT Authentication** — register and sign in; sessions persist for 7 days and survive page reloads
- **User-owned libraries** — every movie and activity record belongs to the authenticated user; no cross-account access
- **TMDB movie discovery** — search the TMDB database and auto-fill title, poster, synopsis, rating, director, and runtime
- **Manual movie creation** — add any film via form with full metadata control
- **Full CRUD** — create, read, update, and delete movies; changes are immediately reflected in the Redux store
- **Favorites** — star any film; filter the entire library to favorites with one click
- **Watch status** — track each film as Watchlist, Watching, or Watched; filter and count per status
- **Personal reviews** — attach a personal rating (1–10), freeform notes, and a watched date, separate from the TMDB rating
- **Analytics dashboard** — genre distribution, movies by decade, top directors, TMDB rating histogram, personal rating histogram, watch-status breakdown, and watched-by-month timeline
- **Recharts visualizations** — responsive pie charts and horizontal/vertical bar charts with custom tooltips
- **Persistent activity log** — MongoDB-backed audit trail of up to 50 events per user, survives sign-out and page reload
- **Dark futuristic UI** — glassmorphism dark theme with CSS custom properties, badge system, and smooth hover transitions
- **Responsive design** — sidebar collapses to icon-mode at ≤ 900 px; layout stacks vertically at ≤ 720 px

---

## Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 18 | UI component framework |
| TypeScript | End-to-end static typing |
| Vite | Dev server (with API proxy) and production bundler |
| Redux Toolkit | Global state — movies, auth, activity |
| React Redux | React bindings (`useAppSelector`, `useAppDispatch`) |
| Axios | HTTP client with JWT request interceptor |
| Recharts | SVG chart library (PieChart, BarChart, ResponsiveContainer) |
| react-hot-toast | Toast notifications for CRUD feedback |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express | HTTP server and routing |
| TypeScript | Static typing throughout |
| MongoDB | Document database |
| Mongoose | ODM — schema validation and query helpers |
| jsonwebtoken | Stateless JWT issuance and verification |
| bcryptjs | Password hashing (salt rounds = 10) |
| dotenv | Environment variable loading |

### External API

| Service | Purpose |
|---|---|
| [TMDB API](https://developer.themoviedb.org/) | Movie search, metadata, poster images, ratings — proxied server-side |

---

## Architecture

**High-Level System Architecture**

```
┌──────────────────────────────┐        ┌──────────────────────────────────┐
│        React Client           │        │          Express API               │
│   Vite dev: localhost:5173    │        │       localhost:4000               │
│                               │        │                                   │
│  Redux Store                  │        │  POST /api/auth/register          │
│  ├─ moviesSlice               │──────▶ │  POST /api/auth/login             │
│  ├─ authSlice                 │  /api  │  GET  /api/auth/me                │
│  └─ activitySlice             │        │                                   │
│                               │        │  GET|POST|PUT|DELETE /api/movies  │
│  Axios interceptor            │        │  GET /api/discover/search         │
│  └─ reads mcc_token from      │        │  GET /api/discover/movie/:id      │
│     localStorage              │        │  GET|POST /api/activity           │
│     and sets Bearer header    │        │                                   │
└──────────────────────────────┘        │  requireAuth middleware            │
                                         │  └─ verifies JWT → req.userId     │
                                         │                                   │
                                         │  MongoDB (Mongoose)               │
                                         │  ├─ User                          │
                                         │  ├─ Movie  { owner: ObjectId }    │
                                         │  └─ Activity { user: ObjectId }   │
                                         │                                   │
                                         │  TMDB proxy                       │
                                         │  └─ API key stays server-side     │
                                         └──────────────────────────────────┘
```

**Key design decisions:**

- The Vite dev server proxies all `/api` requests to Express, keeping the client origin consistent
- The JWT is stored in `localStorage` under key `mcc_token` and injected into every Axios request
- `req.userId` is set by the `requireAuth` middleware from the verified token — never read from the request body
- All Movie and Activity queries filter by `{ owner: req.userId }` or `{ user: req.userId }` — a user cannot read or modify another user's data
- The TMDB API key lives only in `server/.env` and never appears in any API response or client bundle

---

## Screenshots

### Login
![Login](docs/screenshots/login.png)
Login — sign in or register, with JWT-based sessions that persist across reloads.

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)
Dashboard — overall application metrics, Redux-powered statistics, and collection overview.

### Movie Library
![Movie Library](docs/screenshots/library.png)
Movie Library — full CRUD interface with filtering, sorting, favorites, watch status, and TMDB integration.

### TMDB Discovery
![TMDB Discovery](docs/screenshots/discovery.png)
TMDB Discovery — search the TMDB catalog and add films to your library with auto-filled metadata.

### Analytics
![Analytics](docs/screenshots/analytics.png)
Analytics — live charts generated from Redux state, covering genres, decades, directors, and ratings.

### Activity Log
![Activity Log](docs/screenshots/activity.png)
Activity Log — persistent audit trail of every library action, tied to your account.

### Settings
![Settings](docs/screenshots/settings.png)
Settings — authentication details, system status, and technical overview.

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** — local instance (`mongodb://127.0.0.1:27017`) or a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string
- **TMDB API key** — free at [themoviedb.org](https://developer.themoviedb.org/docs/getting-started)

### Environment Variables

Create `server/.env` (the client needs no `.env` in development):

```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/movie-control-center
JWT_SECRET=replace_with_a_long_random_string
TMDB_API_KEY=your_tmdb_v3_api_key_here
```

### Install and Run

**1. Start the backend**

```bash
cd server
npm install
npm run dev
# Server runs at http://localhost:4000
```

**2. Start the frontend** (separate terminal)

```bash
cd client
npm install
npm run dev
# App runs at http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173), register an account, and start building your library.

---

## Available Scripts

### Client (`/client`)

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server with hot-reload |
| `npm run build` | Type-check then bundle for production |
| `npm run preview` | Preview the production build locally |

### Server (`/server`)

| Script | Description |
|---|---|
| `npm run dev` | Start ts-node-dev with auto-restart on save |
| `npm run build` | Compile TypeScript → `dist/` |
| `npm start` | Run compiled `dist/server.js` |

---

## API Overview

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

### Auth — `/api/auth`

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/register` | — | Create account; returns JWT + user |
| `POST` | `/login` | — | Sign in; returns JWT + user |
| `GET` | `/me` | ✓ | Return the authenticated user |

### Movies — `/api/movies`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/` | ✓ | List all movies owned by the current user |
| `POST` | `/` | ✓ | Create a new movie |
| `PUT` | `/:id` | ✓ | Update a movie (owner enforced) |
| `DELETE` | `/:id` | ✓ | Delete a movie (owner enforced) |

### Discovery — `/api/discover`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/search?query=` | ✓ | Search TMDB by title |
| `GET` | `/movie/:tmdbId` | ✓ | Fetch full TMDB metadata for one film |

### Activity — `/api/activity`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/` | ✓ | Return the user's last 50 activity events |
| `POST` | `/` | ✓ | Record a new activity event |

#### Activity event types

`created` · `updated` · `deleted` · `favorited` · `unfavorited` · `status_changed` · `review_updated`

---

## Security Notes

- Passwords are hashed with **bcryptjs** before storage — plaintext passwords are never persisted
- JWTs are signed with `JWT_SECRET`, expire after 7 days, and validated on every protected request
- Movie and activity queries enforce ownership: `{ owner: req.userId }` — guessing another user's MongoDB ObjectId grants no access
- The TMDB API key is stored only in `server/.env`; the browser never receives it
- CORS is configured to the frontend origin only

---

## Project Status

**Current Version:** **v1.0**

MovieVault has reached its first stable portfolio release.

### Completed

- ✅ JWT Authentication
- ✅ User-owned movie collections
- ✅ Full CRUD operations
- ✅ TMDB integration
- ✅ Analytics dashboard
- ✅ Persistent activity log
- ✅ Personal reviews
- ✅ Favorites
- ✅ Responsive dark UI

The project is considered feature complete for version 1.0. Future enhancements are listed below but are not required for the current release.

---

## Future Improvements

- [ ] Docker deployment
- [ ] Public live demo
- [ ] Bundle optimization and lazy loading
- [ ] Movie recommendation engine
- [ ] Better duplicate detection using stored tmdbId
- [ ] Image uploads for custom posters
- [ ] Server-side pagination

---

## Author

**Yarin Zafrani**

Software Engineering Student

- GitHub: [github.com/yarinzf](https://github.com/yarinzf)