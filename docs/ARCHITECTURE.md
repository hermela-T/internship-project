# Architecture Overview

High-level system design for the Crop Recommendation System.

## System Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          Client (Browser)                            │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │              React SPA (Vite Dev Server / Static Build)        │   │
│  │  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐         │   │
│  │  │  Home   │ │ ModeSel  │ │ LiveMode │ │ ManualMd │         │   │
│  │  └─────────┘ └──────────┘ └──────────┘ └──────────┘         │   │
│  │  ┌─────────┐ ┌──────────┐                                    │   │
│  │  │  Auth   │ │ Chatbot  │                                    │   │
│  │  └─────────┘ └──────────┘                                    │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼ HTTP/REST
┌─────────────────────────────────────────────────────────────────────┐
│                         Express Server                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌────────────────────┐ │
│  │  /api/health    │  │  /api/auth/*    │  │  Vite Middleware   │ │
│  │  (status check) │  │  (JWT, bcrypt)  │  │  (dev mode only)   │ │
│  └─────────────────┘  └─────────────────┘  └────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
    ┌─────────────────┐           ┌─────────────────────┐
    │    MongoDB      │           │   Google Gemini AI   │
    │  (Mongoose)     │           │  (@google/genai)     │
    └─────────────────┘           └─────────────────────┘
```

## Tech Stack

| Layer        | Technology                        | Version    |
|--------------|-----------------------------------|------------|
| Frontend     | React, Vite, Tailwind CSS         | React 19, Vite 6 |
| Animation    | Framer Motion (`motion/react`)    | ^12.23.24  |
| Icons        | Lucide React                      | ^0.546.0   |
| Backend      | Node.js, Express.js               | Express 4  |
| Database     | MongoDB via Mongoose              | ^9.3.1     |
| AI           | Google GenAI SDK                  | ^1.29.0    |
| Auth         | JWT, bcryptjs                     | JWT ^9.0.3 |
| Dev Server   | tsx (for server hot-reload)       | ^4.21.0    |

## Data Flow

### 1. Authentication Flow

```
User ──► Auth.jsx ──► POST /api/auth/signup|signin ──► Express
                                                     │
                                                     ▼
                                              Mongoose + MongoDB
                                                     │
                                              JWT token (7d expiry)
                                                     │
                                              localStorage.setItem('token')
```

- `Auth.jsx` toggles between sign-in and sign-up modes.
- On success, `token` and `user` are stored in `localStorage`.
- `App.jsx` checks `localStorage.getItem('token')` on mount to set `isLoggedIn`.
- Logout removes `token` and `user` from `localStorage`.

### 2. Live Recommendation Flow

```
User ──► LiveMode.jsx ──► Browser Geolocation API
                              │
                              ▼
                        Soil Input (N, P, K, pH)
                              │
                              ▼
                        Google Gemini Prompt
                        (weather estimation + crop recommendation)
                              │
                              ▼
                        JSON Result Display
```

- Step 1: Detect location (GPS or default fallback: Ludhiana, India).
- Step 2: Collect soil parameters.
- Step 3: Call Gemini with a structured prompt requesting `recommended_crop`, `temperature`, `humidity`, `rainfall`.
- Step 4: Parse JSON response and render results card.

### 3. Manual Recommendation Flow

```
User ──► ManualMode.jsx ──► Soil + Weather Input (all manual)
                                    │
                                    ▼
                              Google Gemini Prompt
                              (crop recommendation only)
                                    │
                                    ▼
                              JSON Result Display
```

- All parameters (soil + weather) are entered manually.
- Gemini prompt requests only `recommended_crop`.
- Result displays crop name + all input parameters for verification.

### 4. Chatbot Flow

```
User ──► Chatbot.jsx (floating widget) ──► Google Gemini
                                              │
                                              ▼
                                        Concise agricultural answer
```

- Stateless conversational interface.
- Each message is sent independently to Gemini with a system prompt defining the assistant as a Crop Recommendation Assistant.

## Configuration

### Environment Variables

| Variable        | Used By                              | Purpose                                 |
|-----------------|---------------------------------------|------------------------------------------|
| `MONGODB_URI`   | `server.js`, `auth.js`               | Database connection                       |
| `JWT_SECRET`    | `auth.js`                             | JWT signing key                           |
| `GEMINI_API_KEY`| `LiveMode.jsx`, `ManualMode.jsx`, `Chatbot.jsx` | Google GenAI API calls              |
| `PORT`          | `server.js`                           | Server listening port (default 3000)      |
| `NODE_ENV`      | `server.js`                           | Switches Vite middleware vs static serve    |

## Routing Strategy

The frontend uses **client-side string-based routing** (not React Router). `App.jsx` maintains `currentView` state (`home`, `selector`, `live`, `manual`, `auth`) and conditionally renders components inside an `AnimatePresence` wrapper.

## Development vs Production

| Mode           | Server Behavior                                      |
|----------------|------------------------------------------------------|
| Development    | `tsx server/server.js` — Vite middleware serves SPA  |
| Production     | `node server/server.js` — Static `dist/` files served |

Build the frontend with `npm run build` (Vite) before production deployment.
