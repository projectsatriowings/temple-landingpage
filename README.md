# TempleOS Promotional Site — 3D Preview Carousel & Sync

## Commands

- `npm run dev` — starts Vite and one background screenshot refresh. Saved previews stay available offline.
- `npm run dev:vite` — starts only Vite.
- `npm run previews:capture` — runs one headless Chromium capture pass and updates `public/previews/manifest.json` if image hashes change.
- `npm run preview` serves the production build locally.
- `npm run build` — production Vite build.

## Setup

1. Use Node.js 24 and install dependencies. Chromium is optional for screenshot refresh only:
   ```bash
   npm ci
   npx playwright install chromium
   ```
2. Only for a custom demo source, copy `.env.example` to `.env.local` and add demo credentials only (never commit `.env.local` or `.auth/`):
   - `TEMPLEOS_SOURCE_URL`
   - `TEMPLEOS_ADMIN_EMAIL` / `TEMPLEOS_ADMIN_PASSWORD` (`/admin/overview`, `/admin/communications`)
   - `TEMPLEOS_COUNTER_EMAIL` / `TEMPLEOS_COUNTER_PASSWORD` (`/admin/counter-home`)
   - `TEMPLEOS_PRIEST_EMAIL` / `TEMPLEOS_PRIEST_PASSWORD` (`/admin/priest-home`)
   - `TEMPLEOS_ACCOUNTANT_EMAIL` / `TEMPLEOS_ACCOUNTANT_PASSWORD` (`/admin/accountant-home`)
   - `TEMPLEOS_DEVOTEE_EMAIL` / `TEMPLEOS_DEVOTEE_PASSWORD` (`/website`, `/mobile`)
   - Optional fallback: `TEMPLEOS_DEMO_EMAIL` / `TEMPLEOS_DEMO_PASSWORD`

## Safety Guarantees

- Headless Chromium only (never touches personal Chrome tabs).
- Validates HTTP status, final route URL, no visible password/login input, and no error markers before replacing any PNG.
- Keeps existing fallback/previous screenshot on any failure and logs the reason per route.
- Removes any `Super Admin` rows cleanly before capture.
- Atomic file replacement with hash comparison. Static screenshots and manifest ship under public/previews. Playwright is only used for capture. The default source uses Quick Demo Login.
