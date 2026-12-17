# Lead Troopers — New Website

Premium lead-generation agency site for [Lead Troopers](https://leadtroopers.com) (Mumbai).

## Stack

- **Frontend:** React (CRA + Craco), Tailwind CSS, Framer Motion
- **Backend:** FastAPI + MongoDB (Motor)
- **Email:** Resend API
- **Auth:** JWT + bcrypt

## Local setup

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env   # then fill in values
uvicorn server:app --reload --port 8001
```

### Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm start
```

App runs at `http://localhost:3000` and talks to the API at `REACT_APP_BACKEND_URL`.

## Project layout

```
frontend/     React app (pages, components, styles)
backend/      FastAPI API, email, SEO routes, seeds
tests/        Shared test helpers
```

## Shared hosting (MilesWeb / `leadtroopers.live`)

Your server has **PHP 8.2 + MySQL**, no Node CLI, no Mongo, no Passenger.

**Git-only deploy uses `main` only** (no extra branches): see [`hosting/GIT-DEPLOY.md`](hosting/GIT-DEPLOY.md).

```bat
powershell -ExecutionPolicy Bypass -File scripts\prepare-site.ps1
git add site && git commit -m "Update production site" && git push origin main
```

```bash
# on MilesWeb
bash ~/deploys/leadtroopers-new-website/scripts/server-pull.sh
```

## Notes

- Emergent platform scripts, visual-edits package, and managed email proxy have been removed.
- Configure `RESEND_API_KEY` for outbound lead / newsletter emails.
- Set `SITE_URL` / `REACT_APP_SITE_URL` to your production domain.
