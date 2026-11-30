import { englishStorySlugs } from './availableRoutes';
import { germanStorySlugs } from './germanStoryLinks';
import { germanComponentPreviews } from './germanComponentPreviews.mjs';
import { translationGroup } from './translationRoutes.mjs';
import { germanThemes } from './germanThemes.mjs';

const paths = new Set(Object.keys(import.meta.glob('../pages/**/*.astro'))
  .filter(path => !path.includes('['))
  .map(path => path.replace('../pages', '').replace(/(?:\/index)?\.astro$/, '/')));
for (const slug of englishStorySlugs) {
  paths.add(`/historier/${slug}/`);
  paths.add(`/en/stories/${slug}/`);
}
for (const slug of germanStorySlugs) paths.add(`/de/geschichten/${slug}/`);
if (germanStorySlugs.has('frances-willard-gladys')) paths.add('/de/epochen/1800-1899/');
for (const slug of Object.keys(germanComponentPreviews)) paths.add(`/de/komponenten/${slug ? slug + '/' : ''}`);
for (const slug of Object.keys(germanThemes)) for (const prefix of ['/tema/', '/en/themes/', '/de/themen/']) paths.add(prefix + slug + '/');

export const availablePageTranslations = (path: string) => translationGroup(path, href => paths.has(href));
