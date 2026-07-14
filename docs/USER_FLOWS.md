# User Flows

## Registration
Choose role (cleaner/employer) → account created in Auth + `users` doc → redirected to profile page to complete onboarding. Admins are created manually (README).

## Employer: post → hire → complete
1. Post Job form: tier selection suggests the allowed rate range; validation enforces it.
2. Save as **Draft** (free) or **Publish** (simulated $15 listing fee recorded).
3. Applications arrive with in-app notifications; employer can mark under review, shortlist, decline.
4. **Select cleaner** → transaction: application accepted, others rejected, job `assigned`, cleaner notified, no further applications possible (job is no longer `open`).
5. Cleaner starts (`in_progress`) and finishes (`awaiting_confirmation`); employer **confirms completion** → job `completed`, simulated platform fee (10%) and cleaner payout (90%) recorded.
6. Employer may cancel while `draft`, `open`, or `assigned`.

## Cleaner: browse → apply → work
1. Find Jobs: paginated open jobs, filters (tier, neighborhood, date, pay sort, property type, duration), debounced search, save/unsave.
2. Job detail shows rates, payout preview, and everything except the private address.
3. Apply (message + experience + availability confirmation). Basic plan: 5/day, tracked and blocked in the UI.
4. Withdraw any active application from Applications.
5. On hire: notification + job appears in Schedule with the address; advance status as work happens.

## Job status machine
`draft → open → assigned → in_progress → awaiting_confirmation → completed`, with `cancelled` reachable from draft/open/assigned (employer or admin). Transitions are validated in `utils/statusTransitions.ts`, `jobService`, and mirrored in Firestore rules.

## Admin
Overview stats → users (search by email, disable/restore) → jobs (cancel inappropriate) → applications → simulated transactions.

## Disabled accounts
On sign-in, a disabled profile hits a blocking screen (sign-out only); Firestore rules also reject their writes.
