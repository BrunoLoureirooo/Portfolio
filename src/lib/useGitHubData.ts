// Shared island logic. Every GitHub island (Projects, Activity, GitLog) needs
// the same "seed from server data, then poll every 5 min" behaviour, so it
// lives here once as a custom Preact hook.
//
// The poller itself is module-level: islands that import this file share one
// copy of the module (Vite bundles it into a shared chunk), so the whole page
// makes ONE /api/activity request per interval, however many islands mount.
import { useState, useEffect } from 'preact/hooks';
import type { GitHubData } from './github';

const POLL_MS = 5 * 60 * 1000;

let latest: GitHubData | undefined; // last good response, for late-hydrating islands
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<(d: GitHubData) => void>();

// One fetch, fanned out to every mounted island. If the endpoint is absent
// (e.g. `astro dev`) or the network blips, keep showing the last good value.
async function refresh() {
  try {
    const res = await fetch('/api/activity');
    if (!res.ok) return;
    latest = (await res.json()) as GitHubData;
    listeners.forEach((fn) => fn(latest!));
  } catch {
    /* network blip → keep last good data */
  }
}

// The first island to mount starts the poller (fetch now, then every 5 min);
// the last one to unmount stops it.
function subscribe(fn: (d: GitHubData) => void): () => void {
  listeners.add(fn);
  if (!timer) {
    refresh();
    timer = setInterval(refresh, POLL_MS);
  }
  return () => {
    listeners.delete(fn);
    if (!listeners.size) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/**
 * Seed state with the server-rendered `initial` (so hydration matches the
 * HTML), then follow the shared poller. Returns the current GitHubData.
 */
export function useGitHubData(initial: GitHubData): GitHubData {
  const [data, setData] = useState<GitHubData>(initial);

  useEffect(() => {
    if (latest) setData(latest); // an earlier island already fetched: catch up
    return subscribe(setData);
  }, []);

  return data;
}
