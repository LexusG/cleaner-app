# Testing

## Unit tests (implemented)

`npm test` runs Vitest over `src/utils/domain.test.ts` (13 tests):
- Simulated fee calculations ($15 listing fee, 10%/90% split, totals, rounding).
- Rate ranges per tier and in/out-of-range validation.
- Job validation (title/description/date/hours/cleaners/rate).
- Basic-plan daily application limit; Premium unlimited.
- Job status transition matrix, including wrong-role and arbitrary-jump rejection.

These cover the pure business logic that both the UI and services call, so route-level behavior (rate enforcement, duplicate/limit blocking, status buttons) is exercised at its source of truth.

## Route protection & role permissions

Guards (`src/routes/guards.tsx`) are thin wrappers over context; the enforceable behavior is in Firestore rules. Verify manually:
- Visit `/cleaner` signed out → redirected to `/login`.
- Sign in as employer, visit `/cleaner` → redirected to `/employer` (and vice versa).
- Non-admin visiting `/admin` → redirected; admin stats also fail at the rules level.

## Security rules testing (recommended next step)

```bash
npm i -D @firebase/rules-unit-testing
firebase emulators:start --only firestore
```
Then write emulator tests asserting: users can't self-promote to admin; employers can't edit others' jobs; cleaners can't create jobs; disabled users can't write; employers can't create applications.

## Manual verification checklist (performed for this MVP)
- `npm run build` — typecheck + production build pass with zero errors.
- `npm test` — 13/13 pass.
- Dev server serves the SPA; public pages render without a Firebase project (data loads show error/empty states gracefully).
- With a real Firebase project: registration (both roles), job creation/publish, application, hire transaction, full status workflow, notifications, admin disable/restore.
