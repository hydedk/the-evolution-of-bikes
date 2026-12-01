import promotionPlan from './storyPromotions.json';
import { promotionIsDue, promotionLanguages } from './storyPromotion.mjs';
import { createGermanPageLink } from './germanPageLinks.mjs';
import { germanComponentPreviews } from './germanComponentPreviews.mjs';
import translations from './germanStoryPageTranslations.json';
import { releasedGermanStorySlugs } from './germanRelease.mjs';
import { germanThemes } from './germanThemes.mjs';

// Preview all translations locally; production shares the dated release boundary.
export const germanStorySlugs = new Set<string>(import.meta.env.DEV
  ? Object.keys(translations)
  : releasedGermanStorySlugs(translations, promotionPlan));

// Inline DA/EN/DE packages use the same timed routes as translated packages.
for (const entry of promotionPlan.entries) {
  if (entry.publishAt && promotionLanguages(entry).includes('de') &&
      (import.meta.env.DEV || promotionIsDue(entry, promotionPlan))) {
    germanStorySlugs.add(entry.slug);
  }
}

const pageSlugs = (pages: Record<string, unknown>) => new Set(Object.keys(pages).map(path => path.split('/').at(-1)!.replace(/\.astro$/, '')).filter(slug => slug !== 'index'));
const periodSlugs = pageSlugs(import.meta.glob('../pages/de/epochen/*.astro'));
if (germanStorySlugs.has('frances-willard-gladys')) periodSlugs.add('1800-1899');
const bikeSlugs = pageSlugs(import.meta.glob('../pages/de/fahrraeder/*.astro'));
export const germanPageLink = createGermanPageLink({
  base: import.meta.env.BASE_URL.replace(/\/$/, ''), storySlugs: germanStorySlugs, periodSlugs, bikeSlugs,
  componentSlugs: new Set(Object.keys(germanComponentPreviews).filter(Boolean)),
  componentOverview: '' in germanComponentPreviews,
  themeSlugs: new Set(Object.keys(germanThemes)), themeOverview: true, supportPages: true,
});

export const germanStoryLink = (slug: string) => germanPageLink(`/historier/${slug}/`)!;
