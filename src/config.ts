// Site-wide configuration knobs (documented in DESIGN.md "Configurable options").
// One canonical place so previews/tweaks don't hunt through components.
//
// `startView` and `available` are wired today. The other documented toggles
// (accent / crt) join here as they're built.

// Which program boots first:
//   'ask'       → show the entry moment (audience selector) on first visit
//   'recruiter' → force-boot the recruiter view, skip the selector
//   'client'    → force-boot the client view, skip the selector
// `localStorage.tp_view` overrides this on return visits — UNLESS startView is
// pinned to a specific program (then it always wins, for previewing).
export type StartView = 'ask' | 'recruiter' | 'client';
export const startView: StartView = 'ask';

// Hero whoami "Status" line. true → "● available for hire"; false → the line
// is left out entirely (no "not available" wording to maintain).
export const available = true;

// Booking CTA target (audience-views.md "Decisions to confirm" #6). Set to a
// scheduling link (Cal.com / Calendly) to send "book a call" straight there;
// null falls back to a pre-filled email so the CTA is never a dead anchor.
export const bookingUrl: string | null = null;

// Self-hosted booking modal (docs/features/call-booking.md) — code is done
// and tested, but going live is blocked on phone-verification + storage-quota
// issues on the dedicated Google account (docs/features/call-booking-setup.md).
// The modal itself ALWAYS opens and is fully browsable (calendar, time
// slots, the continue step) regardless of this flag — only the final action
// is gated: false stubs the last step (a clear "not live yet" note + mailto,
// no API call); true lets it actually submit to Google.
// Flip to true once GOOGLE_* secrets are live in Cloudflare Pages.
export const bookingLive = false;
