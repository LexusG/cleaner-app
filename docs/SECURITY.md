# Security

Route guards are UX only. All real enforcement lives in `firestore.rules`.

## What the rules enforce

- **users**: create only for yourself with role `cleaner|employer` and status `active` (no self-made admins). Owners may update profile fields but never `role`, `status`, `uid`, `email`, `createdAt`. Admins may only toggle `status` (disable/restore).
- **jobs**: only active employers create jobs, only their own (`employerId == auth.uid`), rate clamped 30–65, initial status `draft|open`. Employers edit only their own jobs. Assigned cleaners may only advance `assigned → in_progress → awaiting_confirmation`. Cleaners may only bump `applicantCount` on open jobs (the apply transaction). Admins may set status to `cancelled`. No deletes.
- **applications**: cleaners create only for themselves, only `submitted`, only against open jobs whose `employerId` matches. Cleaners may withdraw active applications; employers may set review states on applications for their jobs only. Reads restricted to the cleaner, the employer, or admins.
- **notifications / savedJobs / simulatedTransactions**: owner-scoped reads; disabled accounts (status != active) fail `isActive()` and cannot create jobs, applications, saved jobs, notifications, or transactions.
- **platformSettings**: world-readable, admin-writable.

## Documented limitations (client-only MVP)

1. **Job address field**: Firestore rules are document-level. A signed-out user reading an open job via the REST API sees `address` even though the UI hides it. Production fix: move private fields to `jobs/{id}/private/details` with its own rules, or serve job cards from a backend.
2. **Duplicate-application check** is a client query; the rules cannot cheaply verify "no existing application". A hostile client could double-apply. Impact: cosmetic (employer sees a duplicate). Production fix: deterministic doc ID (`cleanerId_jobId`) or a Cloud Function.
3. **Daily application limit** (Basic plan) is enforced in the app flow only. Production fix: trusted backend counter.
4. **Notifications are spoofable** — any active user can create a notification for any user. They carry no privileges; production should write them from a trusted backend.
5. **Simulated transaction amounts** aren't cross-checked against jobs. Irrelevant while simulated; real money must never be handled this way.
6. **Admin deletion of Auth users** is impossible from a browser client by design; disable is a Firestore flag. Real deletion needs the Admin SDK on a server.

## Testing rules

Use the Firebase emulator: `firebase emulators:start --only firestore` and `@firebase/rules-unit-testing` (see docs/TESTING.md).
