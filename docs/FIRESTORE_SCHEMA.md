# Firestore Schema

All timestamps are `serverTimestamp()`. TypeScript models live in `src/types/index.ts`.

## `users/{uid}`
| Field | Type | Notes |
| --- | --- | --- |
| uid, role, name, email, phone | string | role: `cleaner` \| `employer` \| `admin` (admin set manually) |
| status | `active` \| `disabled` | admin-controlled |
| createdAt | timestamp | |
| photoURL, bio | string? | cleaners; image URL only, no Storage |
| experienceYears, preferredRate | number? | cleaners |
| services | ServiceTier[]? | cleaners |
| serviceAreas, availability, languages | string[]? | cleaners |
| transportation | enum? | own_car / public_transit / rideshare / bike |
| demoPlan | `basic` \| `premium`? | cleaners, demo only |
| businessName, employerType, primaryLocation, description | ? | employers |

## `jobs/{jobId}`
title, description, tier, propertyType, neighborhood, **address (private — see SECURITY.md)**, date (`YYYY-MM-DD`), startTime (`HH:mm`), estimatedHours, cleanersNeeded, suppliesProvided, specialInstructions, hourlyRate, estimatedTotal, status (`draft|open|assigned|in_progress|awaiting_confirmation|completed|cancelled`), employerId, employerName, assignedCleanerId (null until hire), assignedCleanerName?, applicantCount, createdAt.

## `applications/{id}`
jobId, jobTitle, cleanerId, cleanerName, employerId, message, experienceSummary, availabilityConfirmed, status (`submitted|under_review|shortlisted|accepted|rejected|withdrawn`), createdAt.

## `notifications/{id}`
userId, type, title, body, link, read, createdAt.

## `savedJobs/{cleanerId_jobId}`
cleanerId, jobId, jobTitle, neighborhood, hourlyRate, date, createdAt. Deterministic ID prevents duplicates.

## `simulatedTransactions/{id}`
type (`listing_fee|platform_fee|cleaner_payout`), jobId, employerId, cleanerId|null, amount, `simulated: true`, `status: "simulated"`, createdAt. **Never represents real money.**

## `platformSettings/{id}`
Reserved for a future phase (configurable fees). Currently unused; fees are constants.

## Indexes

See `firestore.indexes.json` — composite indexes for every filtered/ordered query (jobs by status+sort, by status+tier/neighborhood/propertyType, by employer/assignedCleaner; applications by cleaner/employer/job; notifications, savedJobs, simulatedTransactions by owner+createdAt).
