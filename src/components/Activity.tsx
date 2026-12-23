// Activity — the live GitHub island (Preact, hydrated client:visible).
//
// Renders stats, heatmap and languages — all live via the shared
// useGitHubData poller. Server-rendered by Astro for first paint, then
// refreshed every ~5 min. Recent commits live in the GitLog tile beside this
// one. See docs/features/github-data.md.
import { useLayoutEffect, useRef } from 'preact/hooks';
import type { GitHubData } from '../lib/github';
import { useGitHubData } from '../lib/useGitHubData';
import { useTranslations } from '../i18n/utils';
import './Activity.css';

type T = ReturnType<typeof useTranslations>;

// "…fetchedAt" → "live · synced 2m ago". Composed from dictionary parts because
// the relative-time number is only known at runtime.
function syncedLabel(d: GitHubData, t: T): string {
  const mins = Math.floor((Date.now() - new Date(d.fetchedAt).getTime()) / 60000);
  const ago =
    mins < 1 ? t('activity.ago.now')
    : mins < 60 ? `${mins}${t('activity.ago.m')}`
    : `${Math.floor(mins / 60)}${t('activity.ago.h')}`;
  const tag = d.live ? t('activity.tag.live') : t('activity.tag.mock');
  return `${tag} · ${t('activity.synced')} ${ago}`;
}

interface Props {
  initial: GitHubData; // build-time data: the first paint AND the starting state
  locale: string | undefined; // passed from the .astro shell (islands can't read Astro.currentLocale)
}

export default function Activity({ initial, locale }: Props) {
  // The shared hook seeds from `initial` (so hydration matches the server HTML)
  // and swaps in fresh data on each 5-min poll — languages included now.
  const data = useGitHubData(initial);
  const t = useTranslations(locale);

  // Where the heatmap overflows (phones/tablets) open on the right edge, the most
  // recent weeks, with older ones a scroll left away. `pinned` stays true until the
  // reader scrolls away from the end, so poller re-renders and resizes re-snap to
  // the end only while they haven't.
  const scrollRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const snapToEnd = () => {
    const el = scrollRef.current;
    if (el && pinned.current) el.scrollLeft = el.scrollWidth;
  };
  // On mount, honour where the reader already is (the inline script in GitHub.astro has already snapped it to the end, so scrollLeft 0 here means the reader went there).
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el) pinned.current = el.scrollWidth - el.clientWidth - el.scrollLeft < 2;
  }, []);
  useLayoutEffect(snapToEnd, [data.cells]);
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(snapToEnd);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stats = [
    { value: data.totalContributions.toLocaleString(), label: t('activity.stat.contributions') },
    { value: `${data.currentStreak}d`, label: t('activity.stat.current') },
    { value: `${data.longestStreak}d`, label: t('activity.stat.longest') },
    { value: String(data.prsMerged), label: t('activity.stat.prs') },
  ];

  return (
    <div class="activity">
      <p class="gh__note">
        # {data.live ? t('activity.live') : t('activity.mock')}
        <span class="activity__synced">{syncedLabel(data, t)}</span>
      </p>

      <ul class="gh__stats">
        {stats.map((s) => (
          <li class="stat" key={s.label}>
            <span class="stat__value">{s.value}</span>
            <span class="stat__label">{s.label}</span>
          </li>
        ))}
      </ul>

      <figure class="heatmap">
        <figcaption class="heatmap__caption">
          {data.totalContributions.toLocaleString()} {t('activity.heatmap.caption')}
        </figcaption>
        <div
          class="heatmap__scroll"
          ref={scrollRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            pinned.current = el.scrollWidth - el.clientWidth - el.scrollLeft < 2;
          }}
        >
          <div class="heatmap__grid" role="img" aria-label={`${data.totalContributions} ${t('activity.heatmap.caption')}`}>
            {data.cells.map((c, i) => (
              <span class="heatmap__cell" data-level={c.level} key={i} />
            ))}
          </div>
        </div>
        <div class="heatmap__legend" aria-hidden="true">
          <span>{t('activity.heatmap.less')}</span>
          {[0, 1, 2, 3, 4].map((l) => (
            <span class="heatmap__cell" data-level={l} key={l} />
          ))}
          <span>{t('activity.heatmap.more')}</span>
        </div>
      </figure>

      <div class="gh__panels">
        <section class="panel" aria-label={t('activity.panel.langs')}>
          <p class="panel__cmd">{t('activity.cmd.langs')}</p>
          <ul class="langs">
            {data.langs.map((l) => (
              <li class="lang" key={l.name}>
                <span class="lang__name">{l.name}</span>
                <span class="lang__pct">{l.pct}%</span>
                <span class="lang__track">
                  <span class="lang__fill" style={{ width: `${l.pct}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
