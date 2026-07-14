# Architecture

## Overview

Client-only SPA: React 19 + Vite + TypeScript, talking directly to Firebase Auth and Cloud Firestore with the modular SDK. No custom backend (deliberate MVP constraint — free Spark plan, no Cloud Functions).

```
Browser (React SPA) ──► Firebase Auth (email/password)
        │
        └────────────► Cloud Firestore (rules-enforced)
```

## Layers

- **`src/services/`** — the only place Firebase is called. One module per domain (`authService`, `userService`, `jobService`, `applicationService`, `notificationService`, `savedJobService`, `adminService`, `simulatedPaymentService`). UI components never import `firebase/*` directly.
- **`src/utils/`** — pure business logic (fee math, job validation, status-transition table, formatting). Fully unit tested; no Firebase imports, so tests run in plain Node.
- **`src/context/`** — `AuthContext` (Firebase user + live Firestore profile via one `onSnapshot`) and `ToastContext`. No other global state; pages fetch their own data.
- **`src/routes/`** — `AppRoutes` + guards (`ProtectedRoute`, `RoleRoute`, `GuestOnly`). Guards are UX only; real enforcement is in `firestore.rules`.
- **`src/features/`** — feature-based pages (auth, jobs, applications, dashboard, profiles, admin, simulatedPayments, public, notifications-in-layout).
- **`src/components/`** — `ui` (buttons, fields, cards, badges, modal, avatar), `skeletons`, `layout` (public shell, app shell with sidebar + mobile bottom nav), `Chompy` mascot.

## Key decisions

- **Transactions for consistency**: applying (create application + increment `applicantCount`) and hiring (accept + reject others + assign + status change) run inside Firestore transactions so concurrent actions can't double-hire or apply to a closed job.
- **Denormalised display fields** (`jobTitle`, `cleanerName`, `employerName` on applications/jobs) avoid N+1 profile reads in lists. They are write-once display copies, acceptable staleness.
- **Status machines**: `utils/statusTransitions.ts` is the single source of truth for job lifecycle; `jobService.changeJobStatus` asserts it, and the rules mirror the cleaner-side transitions.
- **Listeners**: exactly two realtime listeners (own user doc, latest 20 notifications). Everything else is one-shot `getDocs` with `limit()`.
- **Count queries**: admin stats use `getCountFromServer` (1 read each) instead of collection scans.
