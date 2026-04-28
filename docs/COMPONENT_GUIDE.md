# Component Guide

Inventory of all React components, their responsibilities, props, and AI integration points.

## File Tree

```
src/
├── App.jsx              # Root layout, navigation, auth state
├── main.jsx             # React DOM entry point
├── index.css            # Tailwind base styles
└── components/
    ├── Auth.jsx           # Sign in / Sign up form
    ├── Chatbot.jsx        # Floating AI chat widget
    ├── Home.jsx           # Landing page with hero + features
    ├── LiveMode.jsx       # GPS-based recommendation flow
    ├── ManualMode.jsx     # Fully manual parameter entry
    └── ModeSelection.jsx  # Live vs Manual mode chooser
```

---

## `App.jsx` (Root Controller)

**Responsibilities:**
- Manages global view state (`currentView`)
- Manages auth state (`isLoggedIn`, `localStorage` token check)
- Renders sticky header with navigation + mobile hamburger menu
- Renders footer
- Conditionally renders page components via `AnimatePresence`
- Injects `<Chatbot />` globally (visible on all views)

**State:**
| State                  | Type      | Initial       | Purpose                              |
|------------------------|-----------|---------------|--------------------------------------|
| `currentView`          | `string`  | `'home'`      | Active page: `home|selector|live|manual|auth` |
| `isMobileMenuOpen`     | `boolean` | `false`       | Mobile nav toggle                    |
| `isLoggedIn`           | `boolean` | `false`       | Derived from `localStorage.token`    |
| `intendedDestination`  | `string`  | `'selector'`  | Where to redirect after auth success   |
| `authMode`             | `string`  | `'signin'`    | `'signin'` or `'signup'`             |

**Navigation Guards:**
- `handleProtectedNavigation(destination, defaultAuthMode)` — redirects unauthenticated users to `Auth` with the intended destination preserved.
- `goToModeSelection`, `goToLiveMode`, `goToManualMode` — all use the guard.

**Rendered Components by View:**
| `currentView` | Component Rendered        | Props Passed                          |
|---------------|---------------------------|---------------------------------------|
| `home`        | `<Home />`                | `onGetStarted={goToModeSelection}`    |
| `selector`    | `<ModeSelection />`       | `onSelectLive`, `onSelectManual`      |
| `live`        | `<LiveMode />`            | `onBack={goToModeSelection}`          |
| `manual`      | `<ManualMode />`          | `onBack={goToModeSelection}`          |
| `auth`        | `<Auth key={authMode} />` | `initialIsLogin`, `onAuthSuccess`     |

---

## `Home.jsx` (Landing Page)

**Props:**
| Prop           | Type       | Description                          |
|----------------|------------|--------------------------------------|
| `onGetStarted` | `function` | Callback to navigate to mode selector|

**Features:**
- Hero section with background image, CTA button.
- Three feature cards (Smart Analysis, Disease Prevention, Yield Optimization) using `motion` hover effects.
- No AI logic here.

---

## `Auth.jsx` (Authentication Form)

**Props:**
| Prop              | Type       | Default | Description                          |
|-------------------|------------|---------|--------------------------------------|
| `onAuthSuccess`   | `function` | —       | Called with user data on success     |
| `initialIsLogin`  | `boolean`  | `true`  | Start in sign-in or sign-up mode     |

**State:**
| State                | Type      | Description                          |
|----------------------|-----------|--------------------------------------|
| `isLogin`            | `boolean` | Toggle between sign-in / sign-up     |
| `formData`           | `object`  | `{ name, email, password, confirmPassword }` |
| `loading`            | `boolean` | Form submission in progress          |
| `error`              | `string`  | Validation / server error message    |

**Behavior:**
- Validates `password === confirmPassword` on sign-up.
- Calls `POST /api/auth/signin` or `POST /api/auth/signup`.
- Stores `token` and `user` in `localStorage` on success.
- Uses `AnimatePresence` for smooth name/confirmPassword field transitions.

---

## `ModeSelection.jsx` (Mode Chooser)

**Props:**
| Prop              | Type       | Description                          |
|-------------------|------------|--------------------------------------|
| `onSelectLive`    | `function` | Navigate to LiveMode                 |
| `onSelectManual`  | `function` | Navigate to ManualMode               |

**Features:**
- Two large cards: **Live Mode** (emerald theme) and **Manual Mode** (blue theme).
- Lists key capabilities for each mode using Lucide icons.
- Hover scale animation via `motion`.

---

## `LiveMode.jsx` (GPS + AI Recommendation)

**Props:**
| Prop      | Type       | Description                          |
|-----------|------------|--------------------------------------|
| `onBack`  | `function` | Return to ModeSelection              |

**Flow Steps:** `permission` → `input` → `result`

| Step        | UI Shown                                   | Action                               |
|-------------|--------------------------------------------|--------------------------------------|
| `permission`| Location detection options                 | Auto-detect GPS or use default fallback|
| `input`     | Soil parameter form (N, P, K, pH)          | User fills form, submits               |
| `result`    | Recommended crop + weather + soil cards    | Display Gemini response              |

**AI Integration:**
- **Model:** `gemini-3-flash-preview`
- **SDK:** `GoogleGenAI` from `@google/genai`
- **Prompt:** Requests weather estimation + crop recommendation for the detected location.
- **Response Schema (JSON):**
  ```json
  {
    "recommended_crop": "string",
    "temperature": "number",
    "humidity": "number",
    "rainfall": "number"
  }
  ```
- **Config:** `responseMimeType: "application/json"` with `responseSchema` enforced.

**Error Handling:**
- Geolocation failure falls back to default location (Ludhiana, India).
- Gemini API key errors surfaced as user-friendly messages.

---

## `ManualMode.jsx` (Fully Manual AI Recommendation)

**Props:**
| Prop      | Type       | Description                          |
|-----------|------------|--------------------------------------|
| `onBack`  | `function` | Return to ModeSelection              |

**Flow:**
- Single form with two sections: **Soil Parameters** (N, P, K, pH) and **Weather Parameters** (temperature, humidity, rainfall).
- No location detection.

**AI Integration:**
- **Model:** `gemini-3-flash-preview`
- **Prompt:** Provides all soil + weather values explicitly; requests only `recommended_crop`.
- **Response Schema (JSON):**
  ```json
  { "recommended_crop": "string" }
  ```
- **Result object includes:**
  - `recommended_crop`
  - Manual input weather values (`temperature`, `humidity`, `rainfall`)
  - Manual input soil values (`N`, `P`, `K`, `ph`)
  - `mode: "Manual"`, `soil_data_source: "User Input"`

---

## `Chatbot.jsx` (Floating AI Assistant)

**Props:** None (self-contained).

**State:**
| State       | Type        | Description                          |
|-------------|-------------|--------------------------------------|
| `isOpen`    | `boolean`   | Chat window open/closed              |
| `messages`  | `array`     | `{ id, text, sender: 'user'|'bot' }`  |
| `input`     | `string`    | Current message being typed          |
| `loading`   | `boolean`   | Waiting for Gemini response          |

**AI Integration:**
- **Model:** `gemini-3-flash-preview`
- **System Prompt:** "You are a helpful agricultural assistant named Croprecommendation Assistant. Answer the following question from a farmer concisely and accurately."
- **Usage:** Stateless — each message is an independent API call with the full prompt.
- **Error Fallback:** "Sorry, something went wrong. Please try again later."

**UI:**
- Fixed-position floating button (bottom-right).
- Expandable chat panel with message bubbles, auto-scroll, and typing indicator.

---

## AI Integration Summary

| Component   | Model                    | Purpose                              | Response Format |
|-------------|--------------------------|--------------------------------------|-----------------|
| `LiveMode`  | `gemini-3-flash-preview` | Weather estimation + crop rec        | JSON (4 fields) |
| `ManualMode`| `gemini-3-flash-preview` | Crop recommendation only             | JSON (1 field)  |
| `Chatbot`   | `gemini-3-flash-preview` | General agricultural Q&A             | Plain text      |

All AI components use `process.env.GEMINI_API_KEY` injected at build time by Vite.

---

## State Management Notes

- **No global state library** (no Redux, Zustand, or Context API).
- Auth persistence: `localStorage` (`token`, `user`).
- View routing: string `currentView` in `App.jsx`.
- Component-local state: `useState` everywhere.
- Animations: `framer-motion` (`motion/react`) with `AnimatePresence` for mount/unmount transitions.
