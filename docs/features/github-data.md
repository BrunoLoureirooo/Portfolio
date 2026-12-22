# Feature: GitHub data

Live GitHub proof (commits, contributions, languages, projects) with one data
shape used at build time, on the edge, and in the browser.

## Pieces

| File | Runs | Job |
|------|------|-----|
| `src/lib/github.ts` | build (Node) + edge | `fetchLiveData(token, user)` calls the GitHub REST + GraphQL APIs and returns `GitHubData`. No token, or any error → deterministic **mock** data with `live: false`. `getGitHubData()` is the build-time getter, **memoised**: every component in a build shares one fetch. |
| `functions/api/activity.ts` | Cloudflare Pages Function | `GET /api/activity`: holds `GITHUB_TOKEN` server-side, returns the same `GitHubData` JSON, edge-cached ~5 min. |
| `src/lib/useGitHubData.ts` | browser | Preact hook: seed state with the build-time data (so hydration matches the HTML), then poll `/api/activity` every 5 min. Missing endpoint / network error → keep the last good data. |
| `src/components/HeroLog.tsx` | island (`client:idle`) | Hero right pane: recent commits + one summary line. |
| `src/components/Activity.tsx` | island (`client:visible`) | GitHub section: stats row, heatmap, commits, languages. |
| `src/components/ProjectsCarousel.tsx` | island (`client:visible`) | Project cards (non-fork, non-archived, not the profile README repo; most recently pushed first). |

The hero's `Langs` fact also reads `getGitHubData().langs` (top 4) at build time.

## Config

- `GITHUB_TOKEN` — read-only token. Locally in `.env` / `.dev.vars` (never committed); on Cloudflare as a secret. Without it everything renders mock data, tagged `mock`.
- `GITHUB_USERNAME` — defaults to the owner's account.

## Running

- `pnpm build` / `pnpm preview` / `pnpm dev`: build-time data only (no Function, no polling refresh).
- `pnpm start`: wrangler runs the Function too, so polling works locally.

## Known trade-off

Each island runs its own `useGitHubData`, so a page with three islands makes
three `/api/activity` requests per poll. The edge cache absorbs them; sharing
one poller is a possible later cleanup.
