// HeroLog — the right-hand tmux pane in the hero: a live `git log` of recent
// commits across GitHub (Preact island, hydrated client:idle).
//
// Same data pipeline as the GitHub section (Activity.tsx): Astro renders it
// at build time with getGitHubData(), then the shared useGitHubData hook
// polls /api/activity every ~5 min. This puts live proof of work in the first
// viewport instead of at the bottom of the page. See docs/features/github-data.md.
import type { GitHubData } from '../lib/github';
import { useGitHubData } from '../lib/useGitHubData';
import { useTranslations } from '../i18n/utils';

interface Props {
  initial: GitHubData; // build-time data: first paint + starting state
  locale: string | undefined; // islands can't read Astro.currentLocale
}

export default function HeroLog({ initial, locale }: Props) {
  const data = useGitHubData(initial);
  const t = useTranslations(locale);
  const tag = data.live ? t('activity.tag.live') : t('activity.tag.mock');

  return (
    <div class="herolog">
      <p class="herolog__cmd">
        <span class="herolog__mark">$</span> {t('hero.log.cmd')}
        <span class={`herolog__tag${data.live ? ' is-live' : ''}`}>{tag}</span>
      </p>
      <ol class="herolog__list" aria-label={t('hero.log.label')}>
        {data.commits.map((c) => (
          <li class="herolog__row" key={c.hash}>
            <span class="herolog__hash">{c.hash}</span>
            <span class="herolog__repo">{c.repo}</span>
            <span class="herolog__meta">{c.meta}</span>
            <span class="herolog__msg">{c.msg}</span>
          </li>
        ))}
      </ol>
      {/* One dim summary line (a shell comment), not big metric cards. */}
      <p class="herolog__sum">
        # {data.totalContributions.toLocaleString()} {t('activity.stat.contributions')} ·{' '}
        {data.prsMerged} {t('activity.stat.prs')} ·{' '}
        <a href="#github">{t('hero.log.more')} ↓</a>
      </p>
    </div>
  );
}
