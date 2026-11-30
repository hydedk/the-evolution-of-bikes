import storyPromotions from './storyPromotions.json';
import { dynamicEnglishStorySlugs } from './englishDynamicStorySlugs.mjs';

const storyModules = import.meta.glob('../pages/en/stories/*.astro');
const bikeModules = import.meta.glob('../pages/en/bikes/*.astro');
const componentModules = import.meta.glob('../pages/en/components/*.astro');

const slugsFrom = (paths: string[]) => new Set(
  paths
    .map((path) => path.split('/').pop()?.replace(/\.astro$/, ''))
    .filter((slug): slug is string => Boolean(slug && slug !== 'index' && !slug.startsWith('['))),
);

export const englishStorySlugs = new Set([
  ...slugsFrom(Object.keys(storyModules)),
  ...dynamicEnglishStorySlugs,
  ...storyPromotions.entries.filter(entry => 'publishAt' in entry && (!entry.languages || entry.languages.includes('en'))).map(entry => entry.slug),
]);
export const englishBikeSlugs = slugsFrom(Object.keys(bikeModules));
export const englishComponentSlugs = slugsFrom(Object.keys(componentModules));
