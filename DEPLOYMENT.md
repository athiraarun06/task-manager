# TaskFlow Manager — Deployment Guide

Deploy **backend → MongoDB Atlas → Render**, then **frontend → Vercel**, then **link CORS**.

---

## Prerequisites

- GitHub account with this project pushed to a repository
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account (free tier)
- [Render](https://render.com) account
- [Vercel](https://vercel.com) account

---

## Step 1 — Push code to GitHub

From the project root (`taskflow-manager/`):

```bash
git init
git add .
git commit -m "Prepare TaskFlow Manager for deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/taskflow-manager.git
git push -u origin main
```

Ensure `.env` files are **not** committed (they are in `.gitignore`).

---

## Step 2 — MongoDB Atlas setup

### 2.1 Create a cluster

1. Log in to [MongoDB Atlas](https://cloud.mongodb.com).
2. Click **Build a Database** → choose **M0 FREE**.
3. Pick a cloud region close to your Render region (e.g. `Oregon (us-west-2)`).
4. Name the cluster (e.g. `TaskFlowCluster`) → **Create**.

### 2.2 Create a database user

1. **Database Access** → **Add New Database User**.
2. Authentication: **Password**.
3. Username: e.g. `taskflow_user`.
4. Generate a strong password → **save it** (you need it for `MONGODB_URI`).
5. Privileges: **Read and write to any database** (or restrict to `taskflow`).

### 2.3 Allow network access

1. **Network Access** → **Add IP Address**.
2. For Render: click **Allow Access from Anywhere** (`0.0.0.0/0`).
   - Required because Render uses dynamic IPs on the free tier.
3. **Confirm**.

### 2.4 Get connection string

1. **Database** → **Connect** on your cluster.
2. Choose **Drivers** → Node.js.
3. Copy the connection string:

   ```
   mongodb+srv://taskflow_user:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

4. Replace `<password>` with your real password (URL-encode special characters: `@` → `%40`, `#` → `%23`, etc.).
5. Add a database name before the query string:

   ```
   mongodb+srv://taskflow_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/taskflow?retryWrites=true&w=majority
   ```

This full string is your **`MONGODB_URI`** for Render.

---

## Step 3 — Production changes in the backend (already in repo)

These files were updated for production:

| File | What changed |
|------|----------------|
| `backend/config/cors.js` | **New** — allows `CLIENT_URL` + localhost |
| `backend/server.js` | Uses CORS config, `trust proxy`, binds `0.0.0.0` |
| `backend/utils/validateEnv.js` | Warns if `CLIENT_URL` missing in production |
| `backend/.env.example` | Documents `CLIENT_URL` |
| `backend/package.json` | `engines.node >= 18` |

You do **not** need to edit these unless you customize behavior.

### Optional: tighten CORS after you know your Vercel URL

**File to edit:** Render dashboard only (not a file in git)

Environment variable:

```env
CLIENT_URL=https://your-project.vercel.app,http://localhost:5173
```

Multiple origins are comma-separated, no spaces required (spaces are trimmed).

---

## Step 4 — Deploy backend on Render

### 4.1 Create Web Service

1. [dashboard.render.com](https://dashboard.render.com) → **New +** → **Web Service**.
2. Connect your GitHub repo.
3. Configure:

| Setting | Value |
|---------|--------|
| **Name** | `taskflow-api` (or your choice) |
| **Region** | Same region as Atlas if possible |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | Free (or paid) |

> **Important:** Root Directory must be `backend` so Render runs `server.js` from the correct folder.

### 4.2 Render environment variables

In **Environment** → **Add Environment Variable**:

| Key | Value | Notes |
|-----|--------|--------|
| `NODE_ENV` | `production` | Required |
| `MONGODB_URI` | `mongodb+srv://...` | From Atlas Step 2.4 |
| `JWT_SECRET` | long random string | e.g. `openssl rand -base64 32` |
| `CLIENT_URL` | `http://localhost:5173` | Temporary until Vercel URL exists |
| `PORT` | *(leave unset)* | Render sets `PORT` automatically |

Do **not** set `PORT` manually on Render.

### 4.3 Deploy

1. Click **Create Web Service**.
2. Wait for build → **Live**.
3. Copy your API URL, e.g. `https://taskflow-api.onrender.com`.

### 4.4 Verify API

Open in browser or curl:

```bash
curl https://taskflow-api.onrender.com/api/health
```

Expected:

```json
{"success":true,"message":"TaskFlow Manager API is running"}
```

---

## Step 5 — Deploy frontend on Vercel

### 5.1 Import project

1. [vercel.com/new](https://vercel.com/new) → import your GitHub repo.
2. Configure:

| Setting | Value |
|---------|--------|
| **Framework Preset** | Vite |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |

`frontend/vercel.json` already handles React Router SPA rewrites.

### 5.1b Deploy frontend on Netlify (alternative)

Repo includes `netlify.toml` at the project root. In [Netlify](https://app.netlify.com):

| Setting | Value |
|---------|--------|
| **Base directory** | `frontend` *(or leave empty — `netlify.toml` sets `base = "frontend"`)* |
| **Build command** | `npm run build` |
| **Publish directory** | `dist` |

**Environment variable** (Site settings → Environment variables):

| Key | Value |
|-----|--------|
| `VITE_API_URL` | `https://YOUR-RENDER-APP.onrender.com/api` |

Then **Trigger deploy** → **Clear cache and deploy site**.

`frontend/public/_redirects` fixes **Page not found** on `/login`, `/dashboard`, etc.

---

### 5.2 Vercel environment variables

**Settings → Environment Variables** (Production):

| Key | Value |
|-----|--------|
| `VITE_API_URL` | `https://taskflow-api.onrender.com/api` |

Replace with your actual Render URL. Must include `/api` at the end.

Apply to: **Production** (and Preview if you want preview deploys to work).

### 5.3 Deploy

1. Click **Deploy**.
2. Copy your live URL, e.g. `https://taskflow-manager.vercel.app`.

---

## Step 6 — Connect CORS (Render ↔ Vercel)

After Vercel is live, update Render:

1. Render → your web service → **Environment**.
2. Edit **`CLIENT_URL`**:

   ```env
   https://taskflow-manager.vercel.app,http://localhost:5173
   ```

   Use your exact Vercel URL (no trailing slash).

3. **Save Changes** — Render redeploys automatically.

### Files involved (summary)

| Platform | What you edit |
|----------|----------------|
| Render | Environment variables only |
| Vercel | `VITE_API_URL` environment variable only |
| Repo | Already configured; no code change needed for CORS URL |

---

## Step 7 — End-to-end test

1. Open `https://your-app.vercel.app/register`.
2. Create an account.
3. Create a task on the dashboard.
4. Refresh — data should persist (Atlas + API).

If login fails with a network/CORS error, recheck `CLIENT_URL` and `VITE_API_URL`.

---

## Build & start commands reference

### Render (backend)

| Phase | Command |
|-------|---------|
| Build | `npm install` |
| Start | `npm start` → runs `node server.js` |

### Vercel (frontend)

| Phase | Command |
|-------|---------|
| Install | `npm install` |
| Build | `npm run build` |
| Output | `dist/` (static files) |

### Local (for comparison)

```bash
# Backend
cd backend && npm run dev

# Frontend
cd frontend && npm run dev
```

---

## Common deployment errors and fixes

### 1. `Database connection error` / `ECONNREFUSED` on Render

**Cause:** Wrong `MONGODB_URI`, password not URL-encoded, or Atlas IP not whitelisted.

**Fix:**

- Atlas → **Network Access** → allow `0.0.0.0/0`.
- Encode special characters in password (`@`, `#`, `%`, etc.).
- Include database name: `...mongodb.net/taskflow?retryWrites=...`.

---

### 2. CORS error in browser console

```
Access to XMLHttpRequest ... has been blocked by CORS policy
```

**Cause:** `CLIENT_URL` on Render does not match your Vercel URL exactly.

**Fix:**

- Set `CLIENT_URL=https://your-app.vercel.app` (https, no trailing slash).
- Include preview URL if testing preview deploys.
- Redeploy Render after saving env vars.

---

### 3. Login/API returns 404 or HTML instead of JSON

**Cause:** `VITE_API_URL` missing `/api` or wrong Render URL.

**Fix:**

```env
VITE_API_URL=https://taskflow-api.onrender.com/api
```

Redeploy Vercel after changing env vars (rebuild required for Vite).

---

### 4. `Application failed to respond` / 502 on Render

**Cause:** Server not listening on Render’s `PORT` or crash on startup.

**Fix:**

- Do not hardcode port 5001 in production; use `process.env.PORT` (already in `server.js`).
- Check Render **Logs** for `Missing required environment variables`.
- Ensure **Root Directory** is `backend`.

---

### 5. Render free tier cold start (slow first request)

**Cause:** Free web services spin down after inactivity (~15 min).

**Fix:**

- Wait 30–60 seconds on first load.
- Upgrade to paid instance for always-on, or use a cron ping (optional).

---

### 6. `JWT_SECRET is not configured` / 401 on all routes

**Cause:** `JWT_SECRET` not set on Render.

**Fix:** Add `JWT_SECRET` in Render environment variables and redeploy.

---

### 7. Vercel routes 404 on refresh (`/dashboard`, `/login`)

**Cause:** SPA routing without rewrite rules.

**Fix:** `frontend/vercel.json` is included — ensure Root Directory is `frontend` so Vercel picks it up.

---

### 8. `Invalid resource ID` when updating tasks

**Cause:** Malformed task ID in URL (unrelated to deploy usually).

**Fix:** Clear browser cache / re-login; verify API returns valid MongoDB ObjectIds.

---

### 9. Atlas authentication failed

**Cause:** Wrong username/password in connection string.

**Fix:** Reset user password in Atlas → update `MONGODB_URI` on Render → redeploy.

---

### 10. Environment variables not applied on Vercel

**Cause:** Vite embeds env at **build time**.

**Fix:**

- Set `VITE_API_URL` before deploy, or trigger **Redeploy** after adding variables.
- Variables must start with `VITE_` to be exposed to the client.

---

## Security checklist (production)

- [ ] Strong `JWT_SECRET` (32+ random characters)
- [ ] Atlas user with least privilege (not admin if avoidable)
- [ ] `CLIENT_URL` lists only your real frontend URLs
- [ ] Never commit `.env` files to GitHub
- [ ] Rotate JWT secret if exposed

---

## Quick reference URLs

After deploy, save these:

| Service | URL |
|---------|-----|
| API health | `https://YOUR-RENDER-APP.onrender.com/api/health` |
| Frontend | `https://YOUR-PROJECT.vercel.app` |
| Atlas | MongoDB Atlas → Database → Browse Collections |

---

## Deployment order (recommended)

1. MongoDB Atlas cluster + user + IP + connection string  
2. Render backend with `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV`  
3. Test `/api/health`  
4. Vercel frontend with `VITE_API_URL`  
5. Update Render `CLIENT_URL` with Vercel URL  
6. Register → login → create tasks  
