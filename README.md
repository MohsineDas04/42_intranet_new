# 42 Intranet (Worldwide)

An unofficial 42 Intranet web application built with Next.js App Router, Tailwind CSS, and the official 42 API v2 (`api.intra.42.fr`).

## Features

- **42 Intra OAuth 2.0 Sign-In**: Any 42 student or staff member worldwide can sign in with their official `intra.42.fr` account.
- **Worldwide Exact-Login Profile Lookup**: Enter any exact 42 login (e.g., `mlakhlil`) to fetch and render an official Intra-style profile page.
- **Official Intra Profile Layout**:
  - Coalition cover banner, emblem, rank, score, and dynamic accent color
  - Circular avatar with live cluster availability dot, selected `%login` title, wallet (`₳`), evaluation points, cursus switcher, grade, pool, Black Hole countdown, and `level X - Y%` progress bar
  - 32-week **Logtime Heatmap** + 30-day & 12-month cluster hours
  - Filterable **Projects** list with marks and retries
  - **Skills Radar** chart & skill level bars
  - Interactive **Holy Graph** (42 Common Core Circles 0–6)
  - **Achievements**, **Recent Cluster Locations**, **Coalitions**, **Campuses**, and **Groups**
- **Worldwide Campuses Directory**: Browse all active 42 campuses globally and inspect campus students.
- **Dark / Light Mode** toggle & `2 req/s` rate-limited 42 API queue + server cache.

## Environment Variables

Create `.env.local` locally or configure these in Vercel Project Settings:

```env
FT_CLIENT_ID=your_42_app_uid
FT_CLIENT_SECRET=your_42_app_secret
AUTH_SECRET=a_long_random_32_byte_hex_secret
REQUIRE_AUTH=false
```

In your 42 OAuth application (`https://profile.intra.42.fr/oauth/applications`), add your callback URLs to **Redirect URI**:
- Local development: `http://localhost:3000/api/auth/callback`
- Vercel production: `https://<your-vercel-domain>/api/auth/callback`

## Run Locally

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Add `FT_CLIENT_ID`, `FT_CLIENT_SECRET`, and `AUTH_SECRET` in Vercel Environment Variables.
4. Deploy, then add `https://<your-vercel-domain>/api/auth/callback` to your 42 OAuth app's Redirect URIs.
