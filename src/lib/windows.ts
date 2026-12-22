// tmux "windows" — the ordered section list for each program. One list feeds
// both the status-bar nav (Nav.astro: "3:projects") and the numbered section
// bars (Section.astro: [3] projects), so the two numbers can never disagree.
// Reorder sections here AND in Home.astro (which renders them).
//
// `id` is the section's anchor; `key` is the i18n key for its short name.
export const recruiterWindows = [
  { id: 'hero', key: 'nav.whoami' },
  { id: 'about', key: 'nav.about' },
  { id: 'experience', key: 'nav.experience' },
  { id: 'projects', key: 'nav.projects' },
  { id: 'github', key: 'nav.github' },
  { id: 'stack', key: 'nav.skills' },
] as const;

export const clientWindows = [
  { id: 'c-hero', key: 'nav.c.pitch' },
  { id: 'services', key: 'nav.c.services' },
  { id: 'work', key: 'nav.c.work' },
  { id: 'c-about', key: 'nav.c.about' },
  { id: 'contact', key: 'nav.c.contact' },
] as const;

type Window = (typeof recruiterWindows)[number] | (typeof clientWindows)[number];

// Index + name key for a section id (each id lives in exactly one program).
export function windowOf(id: string): { n: number; key: Window['key'] } | undefined {
  for (const list of [recruiterWindows, clientWindows]) {
    const n = list.findIndex((w) => w.id === id);
    if (n !== -1) return { n, key: list[n].key };
  }
  return undefined;
}
