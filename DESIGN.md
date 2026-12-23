# Design

Canonical visual system for the portfolio. Tokens here are the single source of truth, implemented in [src/styles/tokens.css](src/styles/tokens.css). Chrome is committed by the brief. Colours were pinned too ("non-negotiable") until the user explicitly overrode that pin on 2026-12-22 ("the color is too saturated"): the hues stay, the saturation came down (§2). Section numbers (`§n`) are stable anchors referenced from [docs/features/audience-views.md](docs/features/audience-views.md).

> **Direction change (2026-06-25):** terminal-window treatment — green-on-black phosphor, one amber accent, CRT on by default. Superseded the earlier "restrained, no-CRT" system.
>
> **v2 (2026-07-01):** adds the **two-audience** layer. The same terminal serves two **programs** — *recruiter* (the v1 content) and *client* (outcome-first freelance) — chosen at an in-terminal entry moment and swapped by a single attribute. The v1 visual system below is unchanged and becomes the recruiter program; v2 adds the entry moment (§4), switch affordance (§5), client program (§7), program-aware chrome (§3), and the program-switch motion (§8). Identity (name, contact) comes from the CV, not hard-coded strings.
>
> **v3 "terminal workspace" (2026-12-22):** same palette and font, bolder structure. The page behaves like a **tmux session**: reverse-video status-bar nav with numbered windows, numbered reverse-video section bars, a two-pane hero (block-letter `whoami` + live `git log`), square blocks instead of pills, glow on the hero name only, 1360px window. Plan and rationale: [docs/features/terminal-workspace.md](docs/features/terminal-workspace.md).

> **v3.1 "tiles" (2026-12-22, round 2 of user feedback):** desaturated palette (§2); every pane is a **Hyprland-style tile** with its label inset in the top border, and the **gap between tiles is the only separator** (§3a); window 2+ **prints on scroll** — the command types, then the output pops in with hard cuts (§8). The reverse-video section bars are gone. Recruiter slices: 1 `whoami` + about · 2 experience (collapsible, starts collapsed) · 3 projects + GitHub (the git log sits beside the activity panel, not in the hero) · 4 skills. Where §6 below still describes the two-pane `whoami` + `git log` hero, v3.1 wins.

## §1 — Concept & tone

- **Metaphor:** the whole page is one terminal window. Every section is introduced by a shell command (`$ cat about.md`) and its "output" is the content.
- **Voice:** dry, confident, engineer-to-engineer. Comments use `#`. No marketing fluff.
- **Not** a working REPL — terminal *styling* over a real scrolling site. Sticky nav, normal scroll, no required typing.
- **Two audiences, one page (v2):** recruiters want technical depth; freelance clients want outcomes. They get opposite content via a **content switch, not navigation** — no router, no separate URLs. Both programs live in the static HTML; one shows at a time. The two are never merged.

## §2 — Color & typography

Dark phosphor. sRGB hex. v3.1: the user overrode the old "committed by brief" colour pin, so the pure `#00ff00` / `#ffb000` pair is toned down: green stays the original pure hue (HSL 120) just darker (`#00cc00`) with every green tint in that same hue-120 family, amber is softened (S≈64%); same hues, same roles. Ratios are WCAG 2.x contrast against `--bg` `#0a0a0a` (and `--panel` where text sits on it). Green is the hero; amber is a sparing second accent only. No other hues.

| Token | Value | Role |
|-------|-------|------|
| `--bg` | `#0a0a0a` | Terminal screen |
| (page bg) | `#060806` | Behind the window — faint green radial glow at top |
| `--panel` | `#0d110d` | Strips, stat boxes |
| `--border` | `#1b291b` | Hairline rules inside a tile (table rows) — never between sections (1.30:1, decorative) |
| `--tile-line` | `#2e4a2e` | Inactive tile border (2.01:1, decorative) |
| `--green` | `#00cc00` | Primary: prompts, headings, key accents, active tile border — **9.09:1** (8.74 on panel) |
| `--fg` | `#bfe8bf` | Body text, soft green — **14.62:1** (14.06 on panel) |
| `--muted` | `#5a965a` | Secondary text, labels, inactive tile labels — **5.60:1** (5.39 on panel), AA body |
| `--dim` | `#528c52` | Tertiary: timestamps, comments, file perms — **4.93:1** (4.74 on panel), AA body |
| `--accent` | `#dcae5f` | Amber — the ONE second color: `:~$` marks, chips, CV button — **9.68:1** (9.23 on panel) |
| `--rev-bg` / `--rev-fg` | `--green` / `--bg` | **Reverse video**: status bar, hover/selected states. Screen-black on green 9.09:1 |
| `--rev-accent-bg` | `--accent` | Amber reverse block: the CV download and resume action only. Screen-black on amber 9.68:1 |

**Heatmap ramp** (v3.1: hue 120, screen-dark → `--green`): empty `#102010` · 1 `#0f3a0f` · 2 `#0b6b0b` · 3 `#08a008` · 4 `#00cc00`.

Rules:
- Green is the hero; amber is sparing accent **only**. No third hue.
- Selection highlight = reverse video (green bg / screen-black text). Scrollbars and caret take the palette.
- **Glow on the hero name only** (`--glow-name`). `--glow-green` is retired (`none`); headings, numbers and cards don't glow. No zero-offset halos: the window uses an offset+blur `--shadow-window`.
- **Square.** `--radius-sm` / `--radius-md` are `0`: tabs, chips, cards, buttons, panes are square. Only the window frame (10px) and round dots (traffic lights, status dot) curve.
- `--status-available: var(--green)` — the `● available for hire` line.

**One font, everywhere:** `JetBrains Mono` (400 / 500 / 700), fallback `ui-monospace, "SF Mono", Menlo, monospace`. This is a *literal* terminal, so single-mono is identity, not costume. Type scale (v3): 12 · 13 · **15 (body)** · 18 (lead, prose, skills) · 22 (role titles, service rows) · 32 (big numbers) · display `clamp(36px, …, 72px)` (client pitch, entry greeting). The hero name is **block letters** (█ cells, hand-made 5-row font in `src/lib/blockFont.ts`) sized by container query to fill its pane, capped at 24px per cell; real text is kept for screen readers. Prose measure 72ch. Tabular numbers on the clock, stats and section indexes.

## §3 — Shared chrome + program-aware path

Centered terminal window: `max-width: 1360px` (fluid page margin up to 40px), 1px border, 10px radius, offset+blur shadow (no glow).

1. **Title bar** (sticky): three traffic-light dots, centered title, right side `UTF-8` + **live ticking clock** (HH:MM:SS).
   - **Program-aware path:** the title's path segment reflects the active program — `~` (entry moment) · `~/dev` (recruiter) · `~/studio` (client). The controller swaps just that segment (`#tb-path`) on load + on every switch.
2. **Status bar** (sticky, below title; v3): the whole row is reverse video, like tmux. Left `[portfolio]`, then the program's **windows** `0:whoami 1:about …` (black on green; hover and the window in view invert, the in-view one gets tmux's `*`, set by an IntersectionObserver as `aria-current`). Right: switch (§5), square EN/PT toggle, amber `$ wget cv.pdf ↓` block. Mobile: actions on a dark row above, windows as one sideways-scrolling strip (never hidden).
3. **Content:** four slices (tmux windows) of tiles, `Slice.astro` + `Section.astro` (§3a).

### §3a — Tiles (v3.1)

Every pane on the page, in both programs, is a **tile** — a window in a tiling WM (Hyprland). `Slice.astro` lays one window's tiles out as a grid (`full` · `master` wide-left + narrow-right · `work` one across then two below; one column under 900px). `Section.astro` draws each tile.

| Token | Value | Role |
|-------|-------|------|
| `--tile-gap` | `0.625rem` (10px) | `gaps_in`: between tiles, and between slices |
| `--tile-gap-out` | `clamp(10px, 1.6vw, 20px)` | `gaps_out`: tiles to the window edge (the footer aligns to it) |
| `--tile-line` / `--tile-border` | `#2e4a2e` / `1px solid` | Inactive tile border |
| `--tile-line-active` | `--green` | Active (in-view) tile border |
| `--tile-pad` | `clamp(1rem, 2.4vw, 2.5rem)` | Inside a tile |

- **Label in the top border**, btop / tmux `pane-border-status` style: `┌─ 2:experience ──── [cv] ┐`. The name (bold, left) and an optional `[meta]` data-source tag (right) sit centred on the real 1px border with the screen colour behind them, so the line stops either side. Long labels ellipsize. Number and name come from `src/lib/windows.ts` — the same list the status bar reads — so tab `2:experience` lands on tile `2:experience`; second panes read `3.2:github`. Labels are `aria-hidden`; an sr-only `h2` (or the content's own heading via `labelledBy`) names the section.
- **Active tile:** the tile in view gets `[data-active]` → green border and label; the rest keep the dim border. A colour swap only — **no glow**, no animation.
- **No separators.** The gap is the only thing between sections: no standalone bars, `hr`s, top/bottom rules, or reverse-video section headers, and no rule above the footer. `--border` hairlines are allowed only as table rules inside a tile.
- Inside a tile: square everything (radius 0), no pills, no glow, palette tokens only.

**State model (v2):** a single attribute `data-view` on `<html>` gates everything — `ask` | `recruiter` | `client` — persisted in `localStorage.tp_view`. Both programs ship in the static HTML, each in a `[data-view-content]` wrapper; CSS shows exactly one (no fetch, no re-render). A blocking `<head>` script sets `data-view` **before first paint** (no selector flash). With JS off / for crawlers the attribute is unset → CSS defaults to the **recruiter** program (real content, never a dead selector).

## §4 — Entry moment

Shown when `data-view='ask'` (first visit, or `startView` pinned to `ask`). **Not a modal** — an in-terminal boot/`whoami` sequence: the title bar + clock stay visible, nav hidden. Dim `Last login` → `whoami` prompt → big green **"Hi, I'm Bruno"** (no glow; `--glow-name` is the hero name only) → one-line positioning sentence → `./welcome.sh --select-audience` with a blinking caret → two real `<button>` cards:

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
- **5 Skills** (`cat skills.yaml`) — the file itself: each CV group a lowercase YAML key (`platform:`), items a `  - Kubernetes` list at 18px (columns on wide screens). Keys, `:` and `-` in amber (syntax colour), values in fg; the glyphs are aria-hidden, the dl/ul structure stays real.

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
- **Scroll reveal (v3.1, Section.astro):** when a tile in window 2+ crosses 80% down the viewport, its command **types** char by char (≤600ms), then its output **prints block by block** — paragraphs, rows, cards pop in whole at full opacity with **hard cuts, no fades** (≤500ms of output). Fires on entry, so it costs **no extra scrolling** and never hijacks the scroll. Window 1 is never delayed. Scrolling past, tabbing in, a nav jump, an in-page link, `hashchange` or a deep link finishes it instantly. Reduced motion and no-JS: static, everything shown. Hiding is opacity-only, so layout and the accessibility tree never change.
- **Window-1 print (v3.2, replaces the hero entrance above):** window 1 (`whoami` + about) prints the same way, but **when its program opens** instead of on scroll: on load when the recruiter view is on screen, and each time it is picked (audience selector, nav switch). `whoami` types → the hero's output pops in block by block → the tagline types; about's `cat about.md` types right after the hero's output, then prints (whole slice ≈1.1s). The "Last login" banner and prompt show from the first paint (an inline guard holds the rest so the module script never flashes it). Focus, a deep link or scrolling past finishes it; reduced motion and no-JS show everything. The client pitch has no typed command and keeps its own typewriter.
- **Hover:** borders go green (or amber); card title rows flip to reverse video. No lift, no glow. Snappy (~150ms).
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

## Note — About as markdown (round 4)

The About tile is drawn as the `about.md` it cats. Syntax marks (`#`, `**`, `- `, `[`, `](`, `)`) are **amber (`--accent`)** and `aria-hidden`; prose stays `--fg`, bold terms `--fg` bold, link text `--green`, the shown URL `--muted`. Amber here is a format identifier, like editor highlighting, so it stays on the marks only. Bold terms come from i18n `about.keyterms` and only where the CV summary contains them. No `` `code` `` spans: the bio has no code-like term, and none is invented. Wrapped list items hang-indent.
