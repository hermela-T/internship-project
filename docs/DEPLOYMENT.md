# Deployment Guide

How to build and deploy the Crop Recommendation System in development and production environments.

---

## Prerequisites

| Requirement   | Version | Notes                                  |
|---------------|---------|----------------------------------------|
| Node.js       | 18+     | Required for modern ESM + Vite 6       |
| npm           | 9+      | Comes with Node.js 18                  |
| MongoDB       | 5+      | Local install or MongoDB Atlas         |
| Google Gemini | —       | Free API key from [Google AI Studio](https://aistudio.google.com/app/apikey) |

---

## Environment Variables

Create a `.env` file in the project root. Never commit it to version control.

```env
# Required
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/crops?retryWrites=true&w=majority
JWT_SECRET=your_random_32_char_string_here
GEMINI_API_KEY=your_google_gemini_api_key_here

# Optional
PORT=3000
NODE_ENV=production
```

| Variable        | Required | Used In                     | Description                          |
|-----------------|----------|-----------------------------|--------------------------------------|
| `MONGODB_URI`   | Yes      | `server.js`, `auth.js`      | MongoDB connection string            |
| `JWT_SECRET`    | Yes      | `auth.js`                   | JWT signing key (min 32 chars)      |
| `GEMINI_API_KEY`  | Yes      | `LiveMode.jsx`, `ManualMode.jsx`, `Chatbot.jsx` | Google GenAI API key |
| `PORT`          | No       | `server.js`                 | Server port (default: `3000`)       |
| `NODE_ENV`      | No       | `server.js`                 | Switches dev/prod mode               |

> **Note on `GEMINI_API_KEY`:** Because Vite injects env vars into the client bundle at build time, the key is embedded in the frontend JavaScript. For a production-grade setup, move AI calls to a backend proxy route to keep the API key server-side.

---

## Development Mode

### Start the Dev Server

```bash
npm install
npm run dev
```

- `npm run dev` runs `tsx server/server.js` via the `tsx` runner.
- The Express backend serves the Vite SPA through middleware (`server.middlewareMode: true`).
- Open `http://localhost:3000`.
- Hot module reloading (HMR) is active for both frontend and backend code.

### Development Mode Details

| Behavior           | Dev (`NODE_ENV !== 'production'`)              |
|--------------------|------------------------------------------------|
| Frontend served by | Vite middleware inside Express                 |
| HMR                | Yes                                            |
| Source maps        | Yes (Vite default)                             |
| API routes         | Available at `/api/*`                          |
| File serving       | Dynamic bundling on request                    |

---

## Production Build

### Step 1: Build Frontend Assets

```bash
npm run build
```

- Vite compiles `src/` into optimized static files in `dist/`.
- Tree-shaking, minification, and CSS purging are applied automatically.
- `process.env.GEMINI_API_KEY` is inlined into the bundle at build time.

### Step 2: Start Production Server

```bash
npm start
```

- Runs `node server/server.js`.
- Express serves the pre-built `dist/` directory as static files.
- All SPA routes fall back to `dist/index.html` (single-page app routing).

### Production Mode Details

| Behavior           | Production (`NODE_ENV === 'production'`)       |
|--------------------|------------------------------------------------|
| Frontend served by | `express.static('dist')`                        |
| HMR                | No                                             |
| Source maps        | No (unless `build.sourcemap` enabled)          |
| API routes         | Available at `/api/*`                            |
| File serving       | Pre-built static files from `dist/`            |

---

## Hosting Options

### Backend + Frontend (Monolithic)

Deploy the entire project to a single Node.js host.

**Suitable platforms:**
- **Railway**, **Render**, **Heroku**, **Fly.io**
- **VPS** (DigitalOcean, Hetzner, AWS EC2)

**Steps:**
1. Set `NODE_ENV=production`.
2. Run `npm ci --production` (or full `npm install` if `tsx` is needed for custom scripts).
3. Run `npm run build` to generate `dist/`.
4. Start with `npm start`.
5. Configure the platform to expose `PORT` (or let it set one).

### Separate Frontend + Backend

If you want to host the frontend on a CDN and the backend separately:

**Frontend (Static Hosting):**
- Build: `npm run build`
- Deploy `dist/` to **Vercel**, **Netlify**, **Cloudflare Pages**, or **AWS S3 + CloudFront**.
- Set `GEMINI_API_KEY` as an environment variable in the build settings.

**Backend (API Only):**
- Deploy `server/` to **Railway**, **Render**, or a VPS.
- Ensure `MONGODB_URI` and `JWT_SECRET` are set.
- CORS may need to be enabled if the frontend and backend are on different domains.

> **Current codebase note:** CORS is not explicitly configured. If splitting frontend/backend, add `cors` middleware to Express.

---

## Database Setup (MongoDB Atlas)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write permissions.
3. Whitelist your server IP (or allow all `0.0.0.0/0` for cloud hosts).
4. Copy the connection string and set it as `MONGODB_URI`.

**Example Atlas URI:**
```
mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/crops?retryWrites=true&w=majority
```

---

## Health Checks

Use the health endpoint for uptime monitoring and load balancer health checks:

```bash
curl http://localhost:3000/api/health
```

**Expected response:**
```json
{
  "status": "ok",
  "dbState": 1,
  "hasUri": true,
  "error": null
}
```

- `dbState: 1` means MongoDB is connected.
- A monitoring tool should alert if `status` is not `"ok"` or `dbState` is not `1`.

---

## Troubleshooting

| Issue                              | Likely Cause                              | Fix                                          |
|------------------------------------|-------------------------------------------|----------------------------------------------|
| `Cannot connect to MongoDB`        | Invalid `MONGODB_URI` or IP not whitelisted| Check URI format; whitelist IP in Atlas       |
| `Frontend shows blank page`        | `dist/` not built or wrong `NODE_ENV`      | Run `npm run build`; set `NODE_ENV=production` |
| `API key errors in Live/Manual mode`| `GEMINI_API_KEY` missing or invalid       | Verify key in `.env`; rebuild if changed      |
| `CORS errors`                      | Split frontend/backend without CORS setup   | Add `cors` middleware to `server.js`           |
| `JWT token rejected`               | `JWT_SECRET` mismatch after redeploy       | Ensure `JWT_SECRET` is stable across restarts|
