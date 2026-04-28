# Troubleshooting Guide

Common issues, error messages, and how to resolve them.

---

## MongoDB Connection Failures

### Symptom: `MongoDB connection error` in server logs or `500` response from auth routes

**Possible Causes:**
- `MONGODB_URI` is missing or incorrectly formatted in `.env`.
- MongoDB Atlas IP whitelist does not include the server IP.
- MongoDB Atlas cluster is paused (free tier hibernation).
- Network firewall blocks outbound port `27017`.

**Error Messages:**
```
MONGODB_URI not provided. Authentication will not work until configured.
Database connection failed. Your MONGODB_URI might be invalid or the database is unreachable.
```

**Resolution Steps:**
1. Verify `.env` contains a valid `MONGODB_URI`.
2. Check `http://localhost:3000/api/health` — `dbState` should be `1` and `hasUri` should be `true`.
3. If using Atlas, whitelist the server's IP address in **Network Access**.
4. If using a local MongoDB, ensure `mongod` is running: `mongod --dbpath /path/to/data`.
5. Test the connection string directly with `mongosh "<your-uri>"`.

---

## Gemini API Rate Limits & Errors

### Symptom: Chatbot or recommendation mode shows "Your Gemini API Key is invalid" or "API key not valid"

**Possible Causes:**
- `GEMINI_API_KEY` is missing, expired, or revoked.
- Daily/weekly quota exceeded (free tier has limits).
- Key is restricted by referrer or IP.
- Using an incompatible model name.

**Error Messages:**
```
API key not valid. Please pass a valid API key.
API_KEY_INVALID
```

**Resolution Steps:**
1. Confirm `GEMINI_API_KEY` is set in `.env`.
2. If the key was recently regenerated, rebuild the frontend (`npm run build`) so Vite inlines the new value.
3. Check quota usage in [Google AI Studio](https://aistudio.google.com/app/apikey).
4. Verify the model name is exactly `gemini-3-flash-preview` (check for typos if modified).
5. If the key is IP-restricted, ensure the deployed server IP matches.

### Symptom: Gemini responds with empty text or malformed JSON

**Possible Causes:**
- Model returned a non-JSON text block instead of the requested schema.
- `responseMimeType: "application/json"` is not being respected by the model.

**Resolution Steps:**
1. Check browser console / server logs for the raw Gemini response.
2. The frontend strips markdown fences (` ```json `) before `JSON.parse`, but edge cases may still fail.
3. Retry the request; transient model behavior can occur.
4. Consider adding a fallback prompt that explicitly demands valid JSON.

---

## JWT Expiration & Auth Issues

### Symptom: User is unexpectedly logged out after 7 days, or "Invalid credentials" error

**Possible Causes:**
- JWT token has expired (default expiry is `7d`).
- `JWT_SECRET` changed between server restarts (invalidates all existing tokens).
- Token was removed from `localStorage` (e.g., browser privacy mode, manual clear).

**Error Messages:**
```
Authentication failed
```

**Resolution Steps:**
1. Re-authenticate (sign in again) to receive a fresh token.
2. If `JWT_SECRET` was rotated intentionally, all users must re-login.
3. Ensure `JWT_SECRET` is stable across deployments; use environment management in your hosting platform.
4. If testing locally, use `localStorage.removeItem('token')` in DevTools to simulate a logout.

### Symptom: `Cannot read properties of null` when reading `user` from `localStorage`

**Resolution:**
- The `user` object is optional in the current implementation. Add a null-check before accessing `user.name`.

---

## CORS Errors

### Symptom: Browser console shows `Access-Control-Allow-Origin` errors on API calls

**Possible Causes:**
- Frontend and backend are on different origins in production without CORS configured.
- Backend is not sending the correct `Access-Control-Allow-Origin` header.

**Error Messages:**
```
Access to fetch at '...' from origin '...' has been blocked by CORS policy.
```

**Resolution Steps:**
1. If hosting frontend and backend separately, add `cors` middleware to `server.js`:
   ```bash
   npm install cors
   ```
   ```javascript
   import cors from 'cors';
   app.use(cors({ origin: 'https://your-frontend-domain.com' }));
   ```
2. If hosting together (monolithic), CORS should not be needed — ensure both share the same origin.
3. For local development, `cors({ origin: true })` or the Vite dev server proxy handles it automatically.

---

## Puppeteer Issues

### Symptom: Application fails to start or a feature crashes with Puppeteer-related errors

**Context:** Puppeteer (`^24.40.0`) is listed in `package.json` dependencies but is not currently used in any visible source code.

**Possible Causes:**
- Puppeteer requires a Chromium download on first install, which can fail behind a proxy or on restricted networks.
- Linux environments may lack required system dependencies for headless Chromium.
- Unused Puppeteer dependency increases install time and image size.

**Error Messages:**
```
Failed to launch the browser process!
Error: Could not find Chromium
```

**Resolution Steps:**
1. If Puppeteer is not needed, remove it to reduce install failures and bundle size:
   ```bash
   npm uninstall puppeteer
   ```
2. If Puppeteer is needed (e.g., planned PDF generation or scraping), set the download path:
   ```bash
   export PUPPETEER_CACHE_DIR=/path/to/cache
   npm install
   ```
3. On Linux servers, install Chromium dependencies:
   ```bash
   # Debian/Ubuntu
   sudo apt-get install -y ca-certificates fonts-liberation libappindicator3-1 libasound2 libatk-bridge2.0-0 libatk1.0-0 libc6 libcairo2 libcups2 libdbus-1-3 libexpat1 libfontconfig1 libgbm1 libgcc1 libglib2.0-0 libgtk-3-0 libnspr4 libnss3 libpango-1.0-0 libpangocairo-1.0-0 libstdc++6 libx11-6 libx11-xcb1 libxcb1 libxcomposite1 libxcursor1 libxdamage1 libxext6 libxfixes3 libxi6 libxrandr2 libxrender1 libxss1 libxtst6 lsb-release wget xdg-utils
   ```
4. Use `puppeteer-core` + a separate Chromium installation if you want to avoid the bundled download.

---

## Build & Dev Server Issues

### Symptom: `npm run dev` fails with Vite or tsx errors

**Resolution Steps:**
1. Ensure Node.js version is `18+`: `node --version`.
2. Delete `node_modules` and reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```
3. If `tsx` fails on Windows, verify `npm` is using the correct shell context.
4. Check that `.env` exists and contains at least `MONGODB_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`.

### Symptom: `npm run build` produces a blank page in production

**Resolution Steps:**
1. Ensure `NODE_ENV=production` is set before running `npm start`.
2. Verify the `dist/` folder was generated by `npm run build`.
3. Check that `index.html` exists in `dist/`.
4. If hosting on a subpath, configure `base` in `vite.config.js`:
   ```javascript
   export default { base: '/your-subpath/' };
   ```

---

## General Debug Workflow

1. Check `http://localhost:3000/api/health` — confirms server and DB state.
2. Check browser DevTools **Network** tab for failed requests and response bodies.
3. Check browser DevTools **Console** for JavaScript errors.
4. Check the terminal running `npm run dev` for backend stack traces.
5. Verify `.env` variables are loaded (add `console.log(process.env.MONGODB_URI ? 'OK' : 'MISSING')` in `server.js` temporarily).
