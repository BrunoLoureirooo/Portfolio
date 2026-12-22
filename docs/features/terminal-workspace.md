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
| Skills | amber pill cloud | dense TOML-style listing |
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
