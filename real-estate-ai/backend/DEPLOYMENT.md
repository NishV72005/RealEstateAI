# Deploying EstateAI (Frontend on Vercel, Backend on Render)

This file contains concise, copy-paste steps and the env var lists needed to deploy the repo you have.

**Overview**
- Frontend: Vercel (serve static Vite build)
- Backend: Render Web Service (Node.js)
- ML service (optional): Render Python service (FastAPI / Uvicorn) or separate host
- Database: Managed Postgres (Render DB, Supabase, AWS RDS, etc.)

---

**Frontend (Vercel)**
- In Vercel, "Import Project" and connect your git repo; set the root to the `frontend` folder.
- Build command: `npm run build`
- Output directory: `dist`
- Add environment variable in Vercel project settings:
  - `VITE_API_BASE_URL` = `https://your-backend.onrender.com` (use your Render URL)
- Deploy; copy the produced frontend URL (e.g. `https://your-frontend.vercel.app`) and use it for backend `FRONTEND_URL`.

**Backend (Render)**
- In Render dashboard, create a new Web Service and point it at the repo.
  - In the "Root Directory" set `backend`.
  - Name: `estate-ai-backend`
  - Branch: `main` (or your production branch)
- Build/Start:
  - Build command: `npm install`
  - Start command: `node server.js`
- Add environment variables in Render (Dashboard → Environment):
  - `PORT` (Render provides one automatically; you can omit)
  - `NODE_ENV=production`
  - `FRONTEND_URL` = `https://your-frontend.vercel.app`
  - `JWT_SECRET` = (strong secret)
  - `DATABASE_URL` = (from managed Postgres)
  - `MAIL_USER`, `MAIL_PASS` or `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `SMTP_PORT`, `SMTP_SECURE`
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` (optional)
- If using `DATABASE_URL` on Render/Heroku/Supabase, set `DB_SSL=false` only if your provider does not require TLS. Otherwise leave `DB_SSL` unset.

**Database**
- Provision a managed Postgres instance (e.g., Render Managed DB, Supabase, AWS RDS, or ElephantSQL).
- Obtain the `DATABASE_URL` (format: `postgres://user:pass@host:port/dbname`).
- Add to Render `DATABASE_URL` env var.
- On first backend start the app will create the required tables automatically (server runs `ensureAuthSchema()` at runtime). You can also run migrations manually if preferred.

**ML service (optional)**
- If you want predictions separate from the Node backend, deploy the `ml-service` folder as a Python service.
- In Render create a new Web Service with root `ml-service` (or deploy as a Docker service).
- Start command: `uvicorn app:app --host 0.0.0.0 --port $PORT`
- Ensure `price_model.pkl`, `location_encoder.pkl`, `furnishing_encoder.pkl`, `property_encoder.pkl` are present in the `ml-service` folder or fetched from object storage at startup.
- Expose the ML service URL and set `VITE_API_BASE_URL` or backend envs accordingly if frontend communicates directly.

**Local dev & testing**
- To run backend locally against a managed DB:

```powershell
# set env var (PowerShell example)
$env:DATABASE_URL = "postgres://user:pass@host:5432/estate_ai"
node server.js
```

- Or for local Postgres keep using local PG envs (`PGHOST`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGPORT`).

**What I changed for deployment**
- `backend/db.js`: now reads `DATABASE_URL` or `PG*` env vars and supports TLS for hosted Postgres.
  - File: [backend/db.js](backend/db.js#L1)
- Added this file: [backend/DEPLOYMENT.md](backend/DEPLOYMENT.md)

**Next recommended steps**
- Set `VITE_API_BASE_URL` in Vercel and `FRONTEND_URL`, `DATABASE_URL`, `JWT_SECRET` and any mail/Google credentials in Render.
- Deploy backend on Render and confirm `/mail-status` and `/` endpoints.
- Deploy frontend on Vercel and verify the UI calls the backend successfully.

**Notes & security**
- Never commit `.env` with secrets. Use Render/Vercel secret managers.
- Use strong `JWT_SECRET`. Rotate if leaked.
- Enable provider-managed TLS and health checks.

---

If you want, I can now:
- Create the Render/Vercel env var list in your repo as `backend/.env.example` (no secrets),
- Add a small `github/workflows/deploy.yml` CI that builds frontend and triggers Render/Vercel, or
- Proceed to create Dockerfiles for `backend` and `ml-service`.

Which next step should I do for you?