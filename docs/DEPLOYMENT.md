# Deployment

## Vercel (recommended)

1. Push to GitHub.
2. Vercel → New Project → import the repo. Preset **Vite**; build `npm run build`; output `dist`.
3. Environment variables: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`.
4. Deploy. `vercel.json` contains the SPA rewrite (`/(.*) → /index.html`) so deep links work.
5. Firebase console → Authentication → Settings → Authorized domains → add `<project>.vercel.app` (and any custom domain).

## Firestore rules & indexes

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

`firebase.json` expects `firestore.rules` and `firestore.indexes.json` at the repo root. If you skip the CLI, paste the rules in the console and create indexes from the links Firestore prints on first query failure.

## Local production check

```bash
npm run build && npm run preview
```

## Notes

- The Firebase web config is not a secret; security comes from the rules.
- Stay on the Spark plan — nothing in this app requires billing.
