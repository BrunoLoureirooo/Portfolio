// Identity — the handful of "who is this" strings several components need
// (hero whoami, entry moment, page <title>), derived once from the CV so they
// can't drift apart. Build-time only (it reads the CV via getCvContent).
//
// Every field is '' when the CV doesn't supply it; the CALLER picks the
// fallback (usually the current i18n string), so this file never holds copy.
import { getCvContent } from './cvContent';

export type Identity = {
  name: string; // "Bruno Loureiro" (the CV prints it in caps)
  initials: string; // "BL"
  headline: string; // CV line under the name
  role: string; // "DevOps Engineer (Intern) @ 8x8" — latest role
};

// "BRUNO DA SILVA" → "Bruno da Silva". Short Portuguese particles stay lowercase.
function titleCase(caps: string): string {
  return caps
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (['da', 'de', 'do', 'das', 'dos', 'e'].includes(w) ? w : w[0].toUpperCase() + w.slice(1)))
    .join(' ');
}

export async function getIdentity(locale: string | undefined): Promise<Identity> {
  const { contact, experience } = await getCvContent(locale);
  const name = contact.name ? titleCase(contact.name) : '';
  // Initials from the capitalised words only (skips "da", "de", ...).
  const initials = name
    .split(' ')
    .filter((w) => /^[A-ZÀ-Ý]/.test(w))
    .map((w) => w[0])
    .join('');
  // Experience is newest first, so [0] is the current (or latest) role.
  const latest = experience[0];
  const role = latest ? [latest.title, latest.company].filter(Boolean).join(' @ ') : '';
  return { name, initials, headline: contact.headline, role };
}

// The terminal "Last login" banner, stamped with the build time: the site is
// static, so the build IS the last time the machine was touched. English on
// purpose in every locale: it mimics the real `login` banner, which isn't
// localised. e.g. "Last login: Tue, 22 Dec 2026 16:58 UTC on ttys001".
export function lastLoginLine(date = new Date()): string {
  return `Last login: ${date.toUTCString().replace(/:\d\d GMT$/, '')} UTC on ttys001`;
}
