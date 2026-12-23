# Feature: Terminal workspace (Direction A)

The v3 visual pass. Same identity (one terminal, green phosphor, one amber
accent, CRT on), but the page now behaves like a **tmux session** instead of a
web template wearing a terminal skin. Chosen by the user from three directions
produced with `/impeccable` (bold refinement vs two replacement worlds).

## Why

The v2 site read as "uninspired" for concrete reasons:

- The hero contradicted the CV (it said backend/.NET; the CV says DevOps).
- Flat hierarchy: section headings were 16px, the same as body lead text.
- Glow on every heading, so nothing was special.
- Web-template parts inside a terminal: pill tabs, pill chips, rounded cards
  with hover glow, a 30-pill tag cloud for skills.
- An empty 78vh hero inside a 1080px cap, and the live GitHub proof sat at the
  very bottom.

## What it is

| Area | Before | After |
|------|--------|-------|
| Nav | pill tabs | reverse-video tmux **status bar** (`0:whoami 1:about …`), active window marked, scrolls sideways on mobile instead of disappearing |
| Hero | name + neofetch box | two **panes**: left `whoami` with a block-character name (real text for AT), right a live `git log` pane from GitHub |
| Section headings | 16px prompt line + glow | numbered **reverse-video bar** whose number matches the status-bar window |
| Chips / tabs / links | `border-radius: 9999px` | square blocks |
| Skills | amber pill cloud | `skills.yaml` listing (amber keys and `-` markers) |
| Glow | every green heading | the hero name only |
| Width | 1080px window | 1360px window |

## Motion

The design-motion-principles skill is not installed, so motion follows
impeccable's guidance: one authored moment, exponential ease-out, everything
visible by default.

- **Panes attach** in sequence on first load (left pane, then the log pane),
  then the tagline types on. Content is in the HTML from the start; the motion
  only plays over it.
- Status bar marks the window in view (IntersectionObserver), no animation.
- CRT layer unchanged.
- `prefers-reduced-motion`: no attach, no typing, static caret, no CRT motion.

## Data

See [cv-content.md](cv-content.md) and [github-data.md](github-data.md).
whoami values come from the CV (name, headline, latest role, OS) and GitHub
(top languages); each falls back to its `src/i18n/ui.ts` string.

## Implementation map

| What | Where |
|------|-------|
| Tokens (scale, square radii, reverse video, name-only glow, 1360px) | `src/styles/tokens.css` |
| Selection / scrollbar / caret theming, `.sr-only`, mobile tabs kept | `src/styles/global.css` |
| Window list (numbers + names, one source for nav and bars) | `src/lib/windows.ts` |
| Status-bar nav + in-view marker | `src/components/Nav.astro`, `LangToggle.astro` |
| Numbered section bars | `src/components/Section.astro` |
| Section order (proof first) | `src/components/Home.astro` |
| Hero panes, block name, motion | `src/components/Hero.astro`, `src/lib/blockFont.ts` |
| Live log pane | `src/components/HeroLog.tsx` |
| Skills listing, experience scale, square cards, stats row | `Stack.astro`, `Experience.astro`, `ProjectsCarousel.css`, `Activity.css` |
| Client services listing, demo preview state | `client/ClientServices.astro`, `client/SampleCard.astro` |
| whoami / title / entry copy from the CV | `src/lib/identity.ts`, `src/lib/cvContent.ts` (headline), `BaseLayout.astro`, `EntryMoment.astro` |

Every CV/GitHub-sourced string falls back to its `src/i18n/ui.ts` value when
the CV can't be parsed or GitHub has no data.

## Round 2 — tiles (v3.1, 2026-12-22)

User feedback on the first pass, and what changed in response:

| Feedback | Change |
|---|---|
| "the color is too saturated" | Accents toned down, same hues: green `#00ff00` → `#00cc00` (pure hue 120, just darker; round 2's mint `#6fd987` was rejected), amber `#ffb000` → `#dcae5f`, body `#b9f3c0` → `#bfe8bf`; heatmap ramp follows. This overrides the old "colours non-negotiable" pin. Ratios in DESIGN.md §2 (all text ≥ 4.7:1). |
| "i like the rectangle theme … looks like the hyprland tiles. spread it portfolio wide" | Every pane, recruiter and client, is a tile (`Section.astro`) inside a slice (`Slice.astro`): one 1px border, one gap (`--tile-gap`, `--tile-gap-out`). The tile in view gets the green border (`[data-active]`); the rest stay dim. No glow. |
| "i dont like the section separators" | No bars, rules or `hr`s between sections; the gap is the separator. The tile's name sits in its top border, btop style (`┌─ 2:experience ── [cv] ┐`). The footer's top rule and the rule under the prompt in skills/services are gone. |
| Slice order (whoami + about · experience · projects + github · skills) | `windows.ts` and `Home.astro`: four slices; the git log moves out of the hero to sit beside the activity panel. |
| Experience collapsible, starting collapsed, with bold CV terms as skills | Collapsed rows list `CvRole.highlights` (the bold words per role). |
| "nothing at first, then … the command is written … then the content appears" / "it shouldnt fade in" | Window 2+: on entry the command types (≤600ms), then the output prints block by block with hard cuts (≤500ms), no opacity transitions, paragraphs not typed. Triggers at 80% viewport height, so no extra scrolling; finishes instantly on scroll-past, focus, nav jumps and deep links. Window 1 is never delayed; reduced motion and no-JS are static. |

The OG card (`scripts/og.mjs` → `public/og.png`) is regenerated with the new
palette.
