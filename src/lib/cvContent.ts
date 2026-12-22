// CV-driven content — parses the CV PDF at BUILD time so the PDF is the single
// source for the About bio + Experience timeline. Node-only (fs + unpdf); only
// runs in .astro frontmatter at build. See docs/features/cv-content.md.
import { readFile } from 'node:fs/promises';
import { extractText, getDocumentProxy } from 'unpdf';

export type CvRole = {
  title: string;
  company: string;
  start: string; // "MM/YYYY", or '' when the CV shows no dates
  end: string | null; // "MM/YYYY", or null = "Present"
  current: boolean;
  bullets: string[];
  stack: string[]; // inferred from the bullets (CV has no per-role tag field)
};

// Identity / contact block from the CV header — the single source for these
// across the site (Hero links, Footer links). All fields live on one line of
// the PDF, right before the Summary header.
export type CvContact = {
  name: string;
  // One-line positioning printed under the name ("Full stack developer who
  // made the leap into DevOps"). Drives the hero tagline + page title.
  headline: string;
  location: string;
  phone: string;
  email: string;
  linkedin: string;
  github: string;
};

// One skills group from the CV, e.g. { label: 'Platform', items: ['Kubernetes', ...] }.
export type CvSkillGroup = { label: string; items: string[] };

export type CvContent = {
  summary: string;
  experience: CvRole[];
  contact: CvContact;
  skills: CvSkillGroup[];
};

// Which PDF to read per locale (filesystem paths, relative to project root).
const CV_FILE: Record<string, string> = {
  en: 'public/CV.pdf',
  pt: 'public/CV_PT.pdf',
};

// Section headers differ by language; the parser slices between these.
type Headers = {
  sumStart: string;
  sumEnd: string;
  expStart: string;
  expEnd: string;
  skillsStart: string;
  skillsEnd: string;
  skillsSkip: string; // label of the group left out of the site (the Courses list)
};
const HEADERS: Record<string, Headers> = {
  en: {
    sumStart: 'Summary ',
    sumEnd: ' Skills & Certifications',
    expStart: 'Work Experience ',
    expEnd: ' Projects ',
    skillsStart: 'Skills & Certifications ',
    skillsEnd: ' Work Experience',
    skillsSkip: 'Courses',
  },
  pt: {
    sumStart: 'Resumo ',
    sumEnd: ' Competências e Certificações',
    expStart: 'Experiência Profissional ',
    expEnd: ' Projetos ',
    skillsStart: 'Competências e Certificações ',
    skillsEnd: ' Experiência Profissional',
    skillsSkip: 'Cursos',
  },
};

// Extract the PDF as one continuous string (mergePages → single block).
async function extractCvText(file: string): Promise<string> {
  const buf = await readFile(file);
  const pdf = await getDocumentProxy(new Uint8Array(buf));
  const { text } = await extractText(pdf, { mergePages: true });
  return Array.isArray(text) ? text.join('\n') : text;
}

// Grab whatever sits between two header strings (the core slicing trick).
// Headers may be title case or all caps. Only those two exact forms are tried,
// so a lowercase "projects" inside a bullet never ends a section.
function findHeader(text: string, header: string, from = 0): number {
  const i = text.indexOf(header, from);
  return i === -1 ? text.indexOf(header.toUpperCase(), from) : i;
}

function between(text: string, start: string, end: string): string {
  const s = findHeader(text, start);
  if (s === -1) return '';
  const from = s + start.length;
  const e = findHeader(text, end, from);
  return (e === -1 ? text.slice(from) : text.slice(from, e)).trim();
}

// Curated tech keywords, ordered. Curated (not a broad list) so we don't match
// '.NET' inside 'ASP.NET'; `.filter` preserves this order in the output.
const TECH = [
  'ASP.NET Core', '.NET 8', 'C#', 'Blazor', 'Entity Framework Core', 'MySQL',
  'Redis', 'Docker', 'YARP', 'Angular', 'CQRS', 'Azure', 'Terraform',
  'DevExpress', 'JWT', 'ABAC', 'Clean Architecture', 'SOLID',
  'Kubernetes', 'Ansible', 'AWS', 'Claude Code',
];

function inferStack(bullets: string[]): string[] {
  const joined = bullets.join(' ');
  return TECH.filter((t) => joined.includes(t));
}

// Date range — the boundary between the role header (title, company) and its
// bullets. The end is a date, or a word (Present/Presente) which means "current".
const DATE = /(\d{2}\/\d{4})\s*-\s*(\d{2}\/\d{4}|[A-Za-zê]+)/;

// Parse the Work Experience block into roles. NOTE: handles the single current
// role this CV has (matches the first date range); multi-role CVs would need
// iterating over every date match. A parse miss returns [] → caller falls back.
function parseExperience(block: string): CvRole[] {
  const m = block.match(DATE);
  if (!m || m.index === undefined) return [];

  const [title, ...rest] = block.slice(0, m.index).trim().split(',');
  const company = rest.join(',').trim();

  const bullets = block
    .slice(m.index + m[0].length)
    .split(/[●•]/) // EN CV uses ●, PT CV uses •
    .map((b) => b.trim().replace(/-\s+(?=[A-Za-zê])/g, '-')) // fix "Code- First"
    .filter(Boolean);

  // end is a real date only if it matches MM/YYYY; otherwise it's "Present(e)" → null.
  const end = /^\d{2}\/\d{4}$/.test(m[2]) ? m[2] : null;

  return [
    {
      title: title.trim(),
      company,
      start: m[1],
      end,
      current: end === null,
      bullets,
      stack: inferStack(bullets),
    },
  ];
}

// Parse the Skills block ("Label: a · b · c Label2: d · e ...") into groups.
// The merged PDF text is one line, so wrapped lines are already joined by spaces.
// A label is one word followed by ":" and a space; items split on "·" (but not
// inside parentheses). The `skip` group (Courses) is dropped by label, not position.
function parseSkills(block: string, skip: string): CvSkillGroup[] {
  const labels = [...block.matchAll(/(?:^|\s)([^\s:·]+):\s/g)];
  const groups: CvSkillGroup[] = [];
  labels.forEach((m, i) => {
    const label = m[1];
    if (label.toLowerCase() === skip.toLowerCase()) return;
    const start = (m.index ?? 0) + m[0].length;
    const end = labels[i + 1]?.index ?? block.length;
    const items = block
      .slice(start, end)
      .split(/·(?![^(]*\))/) // "·" not followed by a ")" before any "(" → outside parens
      .map((x) => x.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    if (items.length) groups.push({ label, items });
  });
  return groups;
}

// One visual line of the PDF: its left edge and text.
type Line = { x: number; text: string };

async function extractCvLines(file: string): Promise<Line[]> {
  const buf = await readFile(file);
  const pdf = await getDocumentProxy(new Uint8Array(buf));
  const lines: Line[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const { items } = await (await pdf.getPage(n)).getTextContent();
    const rows = new Map<number, { x: number; str: string }[]>();
    for (const it of items) {
      if (!('str' in it) || !it.str) continue;
      const y = Math.round(it.transform[5]);
      rows.set(y, [...(rows.get(y) ?? []), { x: it.transform[4], str: it.str }]);
    }
    for (const [, row] of [...rows].sort((a, b) => b[0] - a[0])) {
      row.sort((a, b) => a.x - b.x);
      const text = row.map((r) => r.str).join('').replace(/\s+/g, ' ').trim();
      if (!text) continue;
      lines.push({ x: row[0].x, text });
    }
  }
  return lines;
}

// For a CV without date ranges: a role header is a non-bullet line at the left
// margin; bullet lines start with a dot and their wrapped lines are indented.
function parseUndatedRoles(lines: Line[], h: Headers): CvRole[] {
  const is = (l: Line, header: string) =>
    l.text.toUpperCase() === header.trim().toUpperCase();
  const from = lines.findIndex((l) => is(l, h.expStart));
  if (from === -1) return [];
  const to = lines.findIndex((l, i) => i > from && is(l, h.expEnd));
  const block = lines.slice(from + 1, to === -1 ? undefined : to);
  const margin = Math.min(...block.map((l) => l.x));

  const roles: CvRole[] = [];
  for (const { x, text } of block) {
    const role = roles[roles.length - 1];
    if (/^[●•]/.test(text)) {
      role?.bullets.push(text.replace(/^[●•]\s*/, ''));
    } else if (x > margin + 1 && role?.bullets.length) {
      role.bullets[role.bullets.length - 1] += ` ${text}`;
    } else {
      const current = /\s(Current|Present|Atual)$/i.test(text);
      const [title, ...rest] = text.replace(/\s(Current|Present|Atual)$/i, '').split(',');
      roles.push({
        title: title.trim(),
        company: rest.join(',').trim(),
        start: '',
        end: null,
        current,
        bullets: [],
        stack: [],
      });
    }
  }
  return roles.map((r) => ({ ...r, stack: inferStack(r.bullets) }));
}

// Pull the identity block out of the CV header (the text before "Summary").
// Each field is matched independently, so a missing/odd field yields '' rather
// than breaking the others. URLs are captured whole; the rest by shape.
function parseContact(header: string): CvContact {
  const first = (re: RegExp) => header.match(re)?.[0]?.trim() ?? '';
  // Leading all-caps run; each word 2+ letters so it can't eat the capital
  // that starts the next, mixed-case word (e.g. the "M" of "Marinha").
  const name = first(/^[A-ZÀ-Ý]{2,}(?:\s+[A-ZÀ-Ý]{2,})*/);
  // Links may be printed with or without the protocol.
  const url = (re: RegExp) => {
    const found = first(re);
    return found && !/^https?:/i.test(found) ? `https://${found}` : found;
  };
  // The lead is whatever sits between the name and the first "•". With a comma
  // it is a location ("Leiria, Portugal"); without one it is the headline. The
  // phone number shares that slot (it comes before the first "•"), so strip it.
  const phone = first(/\+\d[\d ]{6,}\d/);
  const lead = header.slice(name.length).split('•')[0]?.replace(phone, '').trim() ?? '';
  return {
    name,
    headline: lead.includes(',') ? '' : lead,
    location: lead.includes(',') ? lead : '',
    phone,
    email: first(/[\w.+-]+@[\w-]+\.[\w.-]+/),
    linkedin: url(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[^\s•]+/i),
    github: url(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s•]+/i),
  };
}

// A blank contact — the fallback shape when parsing can't run at all.
const EMPTY_CONTACT: CvContact = {
  name: '', headline: '', location: '', phone: '', email: '', linkedin: '', github: '',
};

// Public entry: read the locale's CV and parse it. Any failure — missing file,
// extraction error, or headers that moved — returns empty content so callers
// fall back to their static defaults. The build never breaks on a bad parse.
export async function getCvContent(locale: string | undefined): Promise<CvContent> {
  const key = locale === 'pt' ? 'pt' : 'en';
  const h = HEADERS[key];
  try {
    const text = await extractCvText(CV_FILE[key]);
    const headerEnd = findHeader(text, h.sumStart);
    const header = headerEnd === -1 ? '' : text.slice(0, headerEnd);
    const experience = parseExperience(between(text, h.expStart, h.expEnd));
    return {
      summary: between(text, h.sumStart, h.sumEnd),
      experience: experience.length
        ? experience
        : parseUndatedRoles(await extractCvLines(CV_FILE[key]), h),
      contact: parseContact(header),
      skills: parseSkills(between(text, h.skillsStart, h.skillsEnd), h.skillsSkip),
    };
  } catch (err) {
    console.warn('[cv] parse failed, using fallback:', err);
    return { summary: '', experience: [], contact: EMPTY_CONTACT, skills: [] };
  }
}
