// GitLog — a live `git log` of recent commits across GitHub (Preact island,
// hydrated client:visible). It is its own tile, beside the Activity tile in
// window 3; the tile (Section.astro) draws the prompt line, so this island is
// only the output: one row per commit.
//
// Same data pipeline as Activity.tsx: Astro renders it at build time with
// getGitHubData(), then the shared useGitHubData poller refreshes it every
// ~5 min. See docs/features/github-data.md.
import type { GitHubData } from '../lib/github';
import { useGitHubData } from '../lib/useGitHubData';
import { useTranslations } from '../i18n/utils';
import './GitLog.css';

interface Props {
  initial: GitHubData; // build-time data: first paint + starting state
  locale: string | undefined; // islands can't read Astro.currentLocale
}

export default function GitLog({ initial, locale }: Props) {
  const { commits } = useGitHubData(initial);
  const t = useTranslations(locale);

  // Live data can come back with no recent pushes: say so, like a comment line.
  if (commits.length === 0) return <p class="gitlog__empty">{t('gitlog.empty')}</p>;

  return (
    <ol class="gitlog" aria-label={t('gitlog.label')}>
      {commits.map((c) => (
        <li class="gitlog__row" key={c.hash}>
          <span class="gitlog__hash">{c.hash}</span>
          <span class="gitlog__repo">{c.repo}</span>
          <span class="gitlog__meta">{c.meta}</span>
          <span class="gitlog__msg">{c.msg}</span>
        </li>
      ))}
    </ol>
  );
}
