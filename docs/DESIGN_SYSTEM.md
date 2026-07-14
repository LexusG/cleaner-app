# Design System

Tropical-Miami identity: energetic but professional. Duolingo is inspiration for friendly feedback tone and micro-interactions only — no copied UI.

## Palette (Tailwind v4 `@theme` tokens in `src/styles/index.css`)
- `navy-950/900/800/700` — deep navy: headers, sidebar, hero.
- `aqua-600/500/400/100/50` — primary actions, links, active nav.
- `lime-500/600/100` — success, earnings, "open" status.
- `coral-500/600/100` — CTAs (Get Started, Post Job), warnings, cancellations.
- `sand-50/100` — warm off-white backgrounds.
- `ink-900/600` — readable text / secondary text.

Statuses always pair color with a text label (never color alone).

## Typography
Nunito (Google Fonts) — rounded, friendly, professional at heavy weights. Headings font-black/extrabold; body regular/semibold.

## Components (`src/components/ui`)
Button (primary/secondary/coral/ghost/danger, loading spinner, active scale feedback), Field/Input/Textarea/Select, Card (optional hover elevation), JobStatusBadge/AppStatusBadge, Modal (native `<dialog>`, backdrop close, Escape), Avatar (photo URL or initials), DemoNote (mandatory payment disclaimer), ErrorState with retry.

## Chompy 🐊
Original SVG crocodile mascot (`src/components/Chompy.tsx`) with moods: `happy`, `wave` (onboarding/success), `sleepy` (empty states), `oops` (errors/404). Used selectively — onboarding, empty states, success, error recovery — never scattered as decoration.

## Motion
Small and fast: 160–200ms pop-in/slide-up, button `active:scale-[0.98]`, shimmer skeletons. Everything collapses under `prefers-reduced-motion: reduce`.

## Skeletons (`src/components/skeletons`)
Metric grid, job card/list, job detail, list rows (applications/notifications/cleaners), profile form, admin table. Sized to match final content to prevent layout shift; no full-page spinners.

## Accessibility
Semantic landmarks, labelled forms, `:focus-visible` outline, `role="alert"/"status"` for validation and toasts, `aria-live` toast region, min 44px touch targets (`min-h-11`), dialog semantics, contrast-checked palette, keyboard operable menus.
