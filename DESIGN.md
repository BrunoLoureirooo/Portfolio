# Design

Canonical visual system for the portfolio. Tokens here are the single source of truth, implemented in [src/styles/tokens.css](src/styles/tokens.css). Colors and chrome are committed by the brief (non-negotiable) — identity preserved, not re-derived. Section numbers (`§n`) are stable anchors referenced from [docs/features/audience-views.md](docs/features/audience-views.md).

> **Direction change (2026-06-25):** terminal-window treatment — green-on-black phosphor, one amber accent, CRT on by default. Superseded the earlier "restrained, no-CRT" system.
>
> **v2 (2026-07-01):** adds the **two-audience** layer. The same terminal serves two **programs** — *recruiter* (the v1 content) and *client* (outcome-first freelance) — chosen at an in-terminal entry moment and swapped by a single attribute. The v1 visual system below is unchanged and becomes the recruiter program; v2 adds the entry moment (§4), switch affordance (§5), client program (§7), program-aware chrome (§3), and the program-switch motion (§8). Identity (name, contact) comes from the CV, not hard-coded strings.
>
> **v3 "terminal workspace" (2026-12-22):** same palette and font, bolder structure. The page behaves like a **tmux session**: reverse-video status-bar nav with numbered windows, numbered reverse-video section bars, a two-pane hero (block-letter `whoami` + live `git log`), square blocks instead of pills, glow on the hero name only, 1360px window. Plan and rationale: [docs/features/terminal-workspace.md](docs/features/terminal-workspace.md).

## §1 — Concept & tone

- **Metaphor:** the whole page is one terminal window. Every section is introduced by a shell command (`$ cat about.md`) and its "output" is the content.
- **Voice:** dry, confident, engineer-to-engineer. Comments use `#`. No marketing fluff.
- **Not** a working REPL — terminal *styling* over a real scrolling site. Sticky nav, normal scroll, no required typing.
- **Two audiences, one page (v2):** recruiters want technical depth; freelance clients want outcomes. They get opposite content via a **content switch, not navigation** — no router, no separate URLs. Both programs live in the static HTML; one shows at a time. The two are never merged.

## §2 — Color & typography

Dark phosphor. sRGB hex, committed by brief. Green is the hero; amber is a sparing second accent only. No other hues.

| Token | Value | Role |
|-------|-------|------|
| `--bg` | `#0a0a0a` | Terminal screen |
| (page bg) | `#060806` | Behind the window — faint green radial glow at top |
| `--panel` | `#0d110d` | Cards, stat boxes |
| `--border` | `#1b291b` | Hairline borders |
| `--green` | `#00ff00` | Primary: prompts, headings, key accents (the star) |
| `--fg` | `#b9f3c0` | Body text (soft, readable green) |
| `--muted` | `#5f8f68` | Secondary text, labels (≈5.2:1 on `--panel`, AA body) |
| `--dim` | `#56895f` | Tertiary: timestamps, comments, file perms (≈4.7:1 on `--panel`, AA body) |
| `--accent` | `#ffb000` | Amber — the ONE second color: `:~$` marks, tags, CV button, section command prompts |
| `--rev-bg` / `--rev-fg` | `--green` / `--bg` | **Reverse video** (v3): status bar, section bars, hover/selected states. Black on `#00ff00` ≈ 15:1 |
| `--rev-accent-bg` | `--accent` | Amber reverse block: the CV download and resume action only. Black on amber ≈ 11:1 |

**GitHub heatmap ramp** (GitHub's own greens): empty `#0d1f14` · 1 `#0e4429` · 2 `#006d32` · 3 `#26a641` · 4 `#39d353`.

Rules:
- Green is the hero; amber is sparing accent **only**. No third hue.
- Selection highlight = reverse video (green bg / screen-black text). Scrollbars and caret take the palette.
- **Glow on the hero name only** (`--glow-name`). `--glow-green` is retired (`none`); headings, numbers and cards don't glow. No zero-offset halos: the window uses an offset+blur `--shadow-window`.
- **Square.** `--radius-sm` / `--radius-md` are `0`: tabs, chips, cards, buttons, panes are square. Only the window frame (10px) and round dots (traffic lights, status dot) curve.
- `--status-available: #39d353` — the bright-green `● available for hire` line.

**One font, everywhere:** `JetBrains Mono` (400 / 500 / 700), fallback `ui-monospace, "SF Mono", Menlo, monospace`. This is a *literal* terminal, so single-mono is identity, not costume. Type scale (v3): 12 · 13 · **15 (body)** · 18 (lead, prose, skills) · 22 (section bars, role titles, service rows) · 32 (big numbers) · display `clamp(36px, …, 72px)` (client pitch, entry greeting). The hero name is **block letters** (█ cells, hand-made 5-row font in `src/lib/blockFont.ts`) sized by container query to fill its pane, capped at 24px per cell; real text is kept for screen readers. Prose measure 72ch. Tabular numbers on the clock, stats and section indexes.

## §3 — Shared chrome + program-aware path

Centered terminal window: `max-width: 1360px` (fluid page margin up to 40px), 1px border, 10px radius, offset+blur shadow (no glow).

1. **Title bar** (sticky): three traffic-light dots, centered title, right side `UTF-8` + **live ticking clock** (HH:MM:SS).
   - **Program-aware path:** the title's path segment reflects the active program — `~` (entry moment) · `~/dev` (recruiter) · `~/studio` (client). The controller swaps just that segment (`#tb-path`) on load + on every switch.
2. **Status bar** (sticky, below title; v3): the whole row is reverse video, like tmux. Left `[portfolio]`, then the program's **windows** `0:whoami 1:about …` (black on green; hover and the window in view invert, the in-view one gets tmux's `*`, set by an IntersectionObserver as `aria-current`). Right: switch (§5), square EN/PT toggle, amber `$ wget cv.pdf ↓` block. Mobile: actions on a dark row above, windows as one sideways-scrolling strip (never hidden).
3. **Content:** ~96px between sections, horizontal padding `--gutter` = `clamp(16px, 3.2vw, 48px)`.

**Section heading = numbered reverse-video bar** (v3): full window width, green field, `[n]` index cell (inverted), window name in 22px bold, `$ command` right-aligned. The number and name come from `src/lib/windows.ts`, the same list the status bar reads, so `3:projects` always lands on bar `3 projects`. The accessible heading text is the plain section title.

**State model (v2):** a single attribute `data-view` on `<html>` gates everything — `ask` | `recruiter` | `client` — persisted in `localStorage.tp_view`. Both programs ship in the static HTML, each in a `[data-view-content]` wrapper; CSS shows exactly one (no fetch, no re-render). A blocking `<head>` script sets `data-view` **before first paint** (no selector flash). With JS off / for crawlers the attribute is unset → CSS defaults to the **recruiter** program (real content, never a dead selector).

## §4 — Entry moment

Shown when `data-view='ask'` (first visit, or `startView` pinned to `ask`). **Not a modal** — an in-terminal boot/`whoami` sequence: the title bar + clock stay visible, nav hidden. Dim `Last login` → `whoami` prompt → big green glowing **"Hi, I'm Bruno"** → one-line positioning sentence → `./welcome.sh --select-audience` with a blinking caret → two real `<button>` cards:

- **▸ recruiter** — green-leaning, footer chip `$ open ~/dev`.
- **▸ client** — amber-leaning, footer chip `$ open ~/studio`.

Card tints telegraph the two worlds before entry. Choosing one persists `tp_view`, scrolls to top, moves focus into the chosen program, and restarts that program's typewriter. Cards carry a visible per-card focus ring (green / amber).

## §5 — Switch affordance

Always in the status bar after the windows: a **dashed-border square block** (distinct from the windows) — `→ client` (amber) on the recruiter program, `→ recruiter` (green) on the client program. Both render; CSS shows the one that flips to the *other* program. Same swap behavior as the entry cards. Lets a curious recruiter peek at the freelance side and vice versa.

## §6 — Recruiter program (the v1 content — preserve)

Rendered in `[data-view-content="recruiter"]`. The default program. Windows in order (v3: proof before the skills list):

- **0 Hero** (`whoami`) — two tmux panes filling the first viewport. Left (active, green border): dim last-login, typed `whoami`, **block-letter name** (the only glow), **amber typewriter tagline** (CV headline), compact two-column facts (OS, Role, Shell, Location, Langs, `Status ● available for hire` when `available`), square action blocks (amber reverse `resume.pdf ↓`, `~/github`, `↳ email`). Right: **live `git log`** (HeroLog island, same data/poll as GitHub) with a `live`/`mock` tag and one dim summary line linking to window 4. Panes stack below 900px.
- **1 About** (`cat about.md`) — CV summary, 18px, 72ch.
- **2 Experience** (`git log --author=bruno --all`) — vertical timeline; square nodes (newest bright green), amber period, **22px** green `Role @ Company`, 15px bullets, muted stack line.
- **3 Projects** (`ls -la ~/projects`) — square cards, most recently pushed first; title row runs edge to edge and flips to reverse video on hover/focus (no lift, no glow); square amber chips.
- **4 GitHub** (`gh activity --live`) — one rule-split stats row (not look-alike cards), 53×7 heatmap (GitHub ramp), commits + languages panels (square flat bars). Live via the edge Function; mock fallback.
- **5 Skills** (`cat ~/.config/skills.toml`) — dense listing: `[Group]` in amber, items inline `a · b · c` at 18px, one row per CV group.

Status-bar windows: `0:whoami 1:about 2:experience 3:projects 4:github 5:skills`.

## §7 — Client program (outcome-first)

Rendered in `[data-view-content="client"]`. Guiding test for every section: *would a busy studio owner understand this in 5 seconds?* No engineering jargon. Five sections:

1. **Pitch / hero** (`./pitch.sh`) — leads with the canonical **"I help [audience] [service] so they can [outcome]"** statement (big green, second clause flipped to `--fg` for emphasis), amber typewriter sub-line + caret. Two CTAs max: amber `$ book a 20-min call →` + green-hover `↳ see a sample build`.
2. **Services** (`cat services.md`) — a **numbered listing** (amber `01–04`, 22px green outcome titles, dim `↳ outcome` tag), two columns on wide screens. Titles only: no body copy exists yet.
3. **Work** (`ls -la ~/demos`) — the proof, **visual-first**. One repeatable, data-driven `SampleCard` from the `samples` collection (sorted best-first), seeded with the **Outcast concept demo only**. Media | details; the media is a framed preview (title row with the demo host; a calm `$ curl host / ▸ open live demo` state until the lazy iframe paints); big green **demo facts** (`60s · 24/7 · 0`), capability chips, dim founder-pricing close. Adding work later = drop a `.md` (grows into a grid).
4. **About** (`whoami --client`) — short, client-centric "why me." Real background as trust language; honest that studio work is new. Optional FAQ toggle (planned).
5. **Contact** (`./contact.sh`) — green-wash panel, two CTAs max: amber `$ book a 20-min call →` + green-hover `↳ email bruno` (email from the CV).

Status-bar windows: `0:pitch 1:services 2:work 3:about 4:contact`.

> **Honesty rule (critical).** Bruno has **not shipped freelance work yet.** Nothing here may imply a delivered-client track record — no invented studio results, no "N studios shipped." Credibility comes from the real engineering background + an honest **first-client / founder-pricing** position. Samples are **concept demos**, never badged "live": the `samples` schema defaults `badge` to `concept demo` / `demo conceito`, and `facts` are **demo facts, not business results**.

**CTAs are capped at two per section everywhere.** Booking target is the `bookingUrl` config knob (Cal.com/Calendly when set), falling back to a pre-filled email so the CTA is never a dead anchor.

## §8 — Motion & program-switch

- **Program switch:** flips `data-view`, scrolls to top, moves focus into the new program, and **restarts that program's typewriter** (each hero listens for the `view:changed` event). Instant attribute → CSS swap, no cross-fade.
- **Nav scroll:** timer-based tween (ease-out cubic, ~300–700ms), offset for the sticky chrome — not `scrollTo` alone.
- **Live clock:** title bar, every second.
- **Hero entrance (the one authored moment, v3):** `whoami` types (~250ms) → the left pane's output **attaches** (top-down `clip-path` reveal, 520ms, `--ease-out-expo`, 300ms delay) → the log pane attaches (520ms delay) → the tagline types (from 700ms). Everything is in the HTML from the start.
- **Typewriter:** recruiter tagline + client sub-line type on load and on (re)show; blinking block caret (`step-end`).
- **Status bar:** the in-view window is marked by state change only (no animation).
- **Hover:** borders go green (or amber); bars and card title rows flip to reverse video. No lift, no glow. Snappy (~150ms).
- All transitions ease out (quart/expo), no bounce. Content is never gated behind a transition (full text ships; type-on is enhancement).

## §9 — CRT mode (toggleable, ON by default)

Fixed full-viewport overlay, `pointer-events:none`, above content: scanlines, corner vignette, a ~140px green scan band drifting top→bottom (~7s), barely-there flicker (~4s). Tasteful — atmosphere, not nausea.

## §10 — Accessibility & i18n

- Body `--fg` on `--bg` is AA-safe; the at-risk `--muted` / `--dim` were verified (≈5.2:1 / ≈4.7:1 on `--panel`) — restrict `--dim` to non-essential text.
- Real `<a>` / `<button>` elements; visible keyboard focus on every interactive element (incl. per-card rings on the entry selector). Focus is moved into the new program after a swap, never stranded.
- Semantic HTML; responsive (grids collapse, heatmap scrolls, tabs wrap). Primary client CTAs are ≥44px touch targets.
- `prefers-reduced-motion`: no type-on (full text shown), no pane attach, caret static, no CRT animation.
- Focus (v3): amber 2px outline on the dark screen; on the green status bar a screen-black ring inset into the item (the focused window also inverts), so focus is visible on both fields.
- **i18n:** `en` (default) + `pt` via Astro routing. UI chrome + fixed copy in [src/i18n/ui.ts](src/i18n/ui.ts) (EN canonical, PT mirror); the "I help" statement is one shared key. Samples are bilingual per entry (`{ en, pt }` frontmatter). CV-sourced personal data stays dynamic.

## §11 — Configurable toggles

One canonical home: [src/config.ts](src/config.ts) (+ tokens for color).

- **`startView`** — `ask` (default) · `recruiter` · `client`. Pins a program (skips the selector) for previewing; otherwise `tp_view` decides.
- **`bookingUrl`** — scheduling link for the client "book a call" CTA; `null` → pre-filled email fallback.
- **`accent`** — `amber` (default) · `cyan` `#22d3ee` · `magenta` `#ff4fd8` — retints every amber element together, incl. client primary CTAs (via `--accent`). *(token-level; wiring planned.)*
- **`crt`** — on/off (default on). *(planned.)*
- **`available`** — on/off, shows/hides the recruiter `● available for hire` line (wired in v3).

## Content note

All copy is realistic placeholder, swappable. GitHub data wires to the real API via the edge Function (mock fallback). Identity and contact come from the CV.
