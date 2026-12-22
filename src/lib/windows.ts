// tmux-style windows and panes: the layout map for each program.
//
// A *window* is one slice of the page (one tab in the status-bar nav,
// "2:experience"). Each window holds one or more *panes*, drawn as tiles
// (Section.astro) whose title strip reads "2.1 experience". Nav links point
// at a window's first pane. One list feeds the nav AND the tile strips, so the
// numbers can never disagree. Reorder here AND in Home.astro (which renders).
//
// `id` = the pane's anchor; `key` = i18n key for its short name. Windows are
// numbered from 1, like tmux with `base-index 1`.
import type { UiKey } from '../i18n/utils';

type Pane = { id: string; key: UiKey };
type Win = { key: UiKey; panes: Pane[] };

export const recruiterWindows: Win[] = [
  { key: 'nav.whoami', panes: [{ id: 'hero', key: 'nav.whoami' }, { id: 'about', key: 'nav.about' }] },
  { key: 'nav.experience', panes: [{ id: 'experience', key: 'nav.experience' }] },
  {
    key: 'nav.projects',
    panes: [
      { id: 'projects', key: 'nav.projects' },
      { id: 'github', key: 'nav.github' },
      { id: 'gitlog', key: 'nav.gitlog' },
    ],
  },
  { key: 'nav.skills', panes: [{ id: 'stack', key: 'nav.skills' }] },
];

export const clientWindows: Win[] = [
  { key: 'nav.c.pitch', panes: [{ id: 'c-hero', key: 'nav.c.pitch' }] },
  { key: 'nav.c.services', panes: [{ id: 'services', key: 'nav.c.services' }] },
  { key: 'nav.c.work', panes: [{ id: 'work', key: 'nav.c.work' }] },
  { key: 'nav.c.about', panes: [{ id: 'c-about', key: 'nav.c.about' }] },
  { key: 'nav.c.contact', panes: [{ id: 'contact', key: 'nav.c.contact' }] },
];

// Nav tabs for a program: window number, label key, and the anchor of its
// first pane.
export function tabsOf(list: Win[]) {
  return list.map((w, i) => ({ n: i + 1, key: w.key, href: `#${w.panes[0].id}` }));
}

// Where a pane sits: "2.1"-style label parts plus its name key and the window
// it belongs to (each id lives in exactly one program).
export function paneOf(
  id: string,
): { win: number; pane: number; key: UiKey } | undefined {
  for (const list of [recruiterWindows, clientWindows]) {
    for (const [wi, w] of list.entries()) {
      const pi = w.panes.findIndex((p) => p.id === id);
      if (pi !== -1) return { win: wi + 1, pane: pi + 1, key: w.panes[pi].key };
    }
  }
  return undefined;
}
