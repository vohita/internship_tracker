# 🎯 InternTrack — Internship Application Tracker

A full-stack web app to track all your internship and job applications across LinkedIn, Naukri, Internshala, and more.

**Tech stack:** React · Node.js · Express · SQLite · JWT Auth

---

## Features

- ✅ User registration & login (JWT auth)
- ✅ Add, edit, delete applications
- ✅ Track status: Wishlist → Applied → Assessment → Interview → Offer / Rejected
- ✅ One-click status updates inline
- ✅ Dashboard with charts (status breakdown, by platform)
- ✅ Search & filter applications
- ✅ Store notes, stipend, URL, location per application
- ✅ SQLite database (zero setup, just works)

---

## Project Structure

```
internship-tracker/
├── client/               ← React frontend
│   ├── public/
│   └── src/
│       ├── components/   ← Navbar
│       ├── context/      ← AuthContext
│       └── pages/        ← Auth, Dashboard, Applications
└── server/               ← Node.js + Express backend
    ├── index.js          ← API routes + DB setup
    └── tracker.db        ← Auto-created SQLite database
```

---

## Local Setup (Run on your computer)

### Prerequisites
- Node.js v18+ installed ([nodejs.org](https://nodejs.org))
- Git installed

### Steps

```bash
# 1. Clone your repo
git clone https://github.com/YOUR_USERNAME/internship-tracker.git
cd internship-tracker

# 2. Install all dependencies
npm run install-all

# 3. Set up server environment
cd server
cp .env.example .env
# Edit .env and change JWT_SECRET to any long random string

# 4. Run both frontend + backend together
cd ..
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## Push to GitHub

```bash
# Inside the project folder
git init
git add .
git commit -m "Initial commit: InternTrack app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/internship-tracker.git
git push -u origin main
```

---

## Deploy Free on Railway (Recommended — easiest full-stack hosting)

Railway hosts both your Node.js backend and React frontend together for free.

1. Go to [railway.app](https://railway.app) → Sign in with GitHub
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your `internship-tracker` repo
4. Railway auto-detects Node.js
5. Add environment variables:
   - `JWT_SECRET` → any long random string (e.g. `mySuperSecretKey123!`)
   - `CLIENT_URL` → your Railway app URL (set after deploy)
6. Done — Railway gives you a live URL like `interntrack.up.railway.app`

**For the React frontend**, build it and serve it from Express OR deploy on Vercel separately:

### Deploy frontend on Vercel (free)

```bash
cd client
# Add this to client/.env
echo "REACT_APP_API_URL=https://your-railway-backend-url.up.railway.app" > .env

npm run build
```

1. Go to [vercel.com](https://vercel.com) → Sign in with GitHub
2. Import your repo → set **Root Directory** to `client`
3. Add environment variable: `REACT_APP_API_URL` = your Railway backend URL
4. Deploy → get URL like `interntrack.vercel.app`

---

## Resume bullet points (copy these!)

> **InternTrack — Full Stack Internship Tracker** | [GitHub](https://github.com/you/internship-tracker) | [Live Demo](https://interntrack.vercel.app)
>
> - Built a full-stack web application using React, Node.js, Express, and SQLite to track job applications across platforms like LinkedIn, Naukri, and Internshala
> - Implemented JWT-based authentication with secure password hashing using bcryptjs
> - Designed a RESTful API with 10+ endpoints supporting CRUD operations, search, and analytics
> - Integrated Recharts for data visualization including status breakdown and platform analytics
> - Deployed backend on Railway and frontend on Vercel with CI/CD via GitHub

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| GET | /api/applications | List all applications |
| GET | /api/applications/stats | Dashboard stats |
| POST | /api/applications | Create application |
| PUT | /api/applications/:id | Update application |
| DELETE | /api/applications/:id | Delete application |
