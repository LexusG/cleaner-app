# Swept The Job 🐊

A Miami-based marketplace MVP connecting cleaning professionals with employers. Employers post cleaning jobs; cleaners browse, apply, and get hired; both manage the job through completion; admins monitor the platform. **No real money moves anywhere** — all payment features are clearly labelled simulations.

Built with React 19, Vite, TypeScript, Tailwind CSS 4, React Router 7, Firebase Auth + Cloud Firestore (Spark free plan), Lucide icons, and deployed on Vercel.

## MVP scope

- **Cleaners**: profile with services/areas/availability, marketplace with search/filter/sort/pagination, apply/withdraw, saved jobs, schedule, simulated earnings, demo subscription plans (Basic 5 apps/day, Premium unlimited).
- **Employers**: post/edit/publish/cancel jobs with tiered rate validation, review applicants, hire (transactional), confirm completion, simulated fees.
- **Admins**: platform stats, user disable/restore, job moderation, application and simulated-transaction views.
- **Shared**: role-based dashboards, in-app Firestore notifications, mobile bottom navigation, skeleton loaders, empty/error states, WCAG-minded accessibility, reduced-motion support, Chompy the crocodile mascot.

Out of scope (documented in `docs/FUTURE_INTEGRATIONS.md`): Stripe, escrow, real subscriptions, Twilio, SendGrid, Cloud Functions, Storage uploads, chat, reviews, background checks, maps/GPS, refunds/disputes, payouts, identity verification, native apps, multi-city.

## Installation

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase config
npm run dev
```

### Environment variables (`.env.local`)

| Variable | Where to find it |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase console → Project settings → Your apps |
| `VITE_FIREBASE_AUTH_DOMAIN` | same |
| `VITE_FIREBASE_PROJECT_ID` | same |
| `VITE_FIREBASE_APP_ID` | same |

## Firebase setup (free Spark plan)

1. Create a project at https://console.firebase.google.com (no billing needed).
2. **Authentication** → Sign-in method → enable **Email/Password**.
3. **Firestore Database** → Create database (production mode, nearest region).
4. Add a **Web app** in Project settings and copy the config into `.env.local`.
5. Deploy rules and indexes (Firebase CLI):
   ```bash
   npm i -g firebase-tools
   firebase login
   firebase use <your-project-id>
   firebase deploy --only firestore:rules,firestore:indexes
   ```
   (Or paste `firestore.rules` into the console Rules tab and create indexes from the error links the first time each query runs.)

## Creating an admin

Public registration only creates `cleaner` / `employer` accounts, and rules block users from changing their own role. To create an admin:

1. Register a normal account in the app.
2. In the Firebase console → Firestore → `users/<uid>`, set `role` to `"admin"`.
3. Reload the app; you'll land on `/admin`.

## Scripts

- `npm run dev` — local dev server
- `npm run build` — typecheck + production build
- `npm run preview` — serve the production build
- `npm test` — vitest unit tests (fees, validation, transitions, limits)

## Vercel deployment

1. Push the repo to GitHub and import it in Vercel (framework preset: **Vite**).
2. Add the four `VITE_FIREBASE_*` environment variables in Vercel project settings.
3. Deploy. `vercel.json` rewrites all routes to `index.html` for client-side routing.
4. Add your Vercel domain to Firebase → Authentication → Settings → **Authorized domains**.

## Demo data

Create demo data through the UI: register one employer and two cleaners, post a couple of jobs across tiers/neighborhoods, apply with the cleaners, then walk the hire → start → finish → confirm flow. Simulated transactions appear under Payments Preview and the admin dashboard.

## Free-tier limitations & optimisations

Spark plan quotas (as of writing): 50K reads / 20K writes / 20K deletes per day. The app stays inside them via: paginated queries (12 jobs/page), `limit()` on every list, count aggregation queries for admin stats, a single realtime listener (notifications, capped at 20 docs) plus one on the signed-in user's own doc, debounced client-side search over the fetched page, and no full-collection scans. Hostile clients could still exhaust quotas — production needs backend rate limiting.

## Known limitations

- Daily application limits, notification creation, and simulated-transaction writes are client-enforced (with Firestore rules as a backstop where possible); tamper-proof enforcement needs a trusted backend (Cloud Functions — deliberately excluded from this MVP).
- Firestore rules are document-level: anyone who can read a job document can technically read its `address` field via the API even though the UI hides it pre-hire. See `docs/SECURITY.md` for the production fix.
- Search is client-side over the current page, not full-text.
- No email verification, reviews, chat, or real payments.

## Roadmap

Phase 2: Cloud Functions for trusted writes, Stripe Connect (listing fees, platform fee, payouts), Twilio/SendGrid notifications, reviews and ratings, real subscriptions. See `docs/FUTURE_INTEGRATIONS.md`.

## Docs

`docs/ARCHITECTURE.md` · `docs/FIRESTORE_SCHEMA.md` · `docs/SECURITY.md` · `docs/USER_FLOWS.md` · `docs/DESIGN_SYSTEM.md` · `docs/DEPLOYMENT.md` · `docs/FUTURE_INTEGRATIONS.md` · `docs/TESTING.md`
