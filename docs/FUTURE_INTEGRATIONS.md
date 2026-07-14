# Future Integrations (explained, not implemented)

Everything below requires a trusted backend (Cloud Functions or a server). The MVP deliberately ships none of it; the UI shows clearly labelled simulations instead.

## Stripe Connect (payments)
- **Listing payments**: on publish, create a Checkout Session for the $15 listing fee; a webhook (`checkout.session.completed`) flips the job to `open`. Never trust the client to mark fees paid.
- **Platform fees & payouts**: onboard cleaners as Connect Express accounts. On completion confirmation, create a PaymentIntent with `application_fee_amount` (10%) and `transfer_data.destination` (cleaner), replacing the simulated 90/10 split. Note: what the MVP simulates is a marketplace fee split, *not* escrow — real escrow has licensing implications; Stripe's destination charges are the standard alternative.
- **Webhooks**: signed webhook endpoint (Functions) is the source of truth for payment state; Firestore payment fields become backend-write-only via rules.
- **Refunds & disputes**: refund API + dispute webhooks feeding an admin queue; job/application state transitions for `refunded`/`disputed`.

## Subscriptions (real Basic/Premium)
Stripe Billing subscriptions; webhook syncs plan → custom claim or backend-written `users.plan` field; the daily application limit moves into a Function that increments an atomic per-day counter and rejects over-limit — the client check remains only as UX.

## Twilio SMS / SendGrid email
Firestore-triggered Functions fan out notification documents to SMS/email per user preference (Basic: daily digest; Premium: instant). Keep API keys in Function config, never in the client.

## Server-side enforcement checklist
- Application limits, duplicate applications, applicant counts → transactional Function.
- Notification creation → backend only.
- Private job address → subcollection readable by employer/assigned cleaner/admin.
- Admin user deletion → Admin SDK.
- Rate limiting / abuse (App Check + Functions).
