import type { ContentItem } from './taxonomy';
import { germanStories } from './germanStories';
import { germanBikes } from './germanBikes';
import { germanComponentTeasers } from './germanThemes.mjs';

const stories = new Map(germanStories.map(story => [story.slug, story]));
const bikes = new Map(germanBikes.map(bike => [bike.slug, bike]));

export const localizeGermanContent = (items: ContentItem[]): ContentItem[] => items.map(item => {
  const translated = item.type === 'historie' ? stories.get(item.id) : item.type === 'cykel' ? bikes.get(item.id) : undefined;
  if (item.type !== 'komponent' && !translated) throw Error(`Missing German content: ${item.id}`);
  const componentText = germanComponentTeasers[item.id as keyof typeof germanComponentTeasers];
  if (item.type === 'komponent' && !componentText) throw Error(`Missing German component: ${item.id}`);
  return { ...item, title: translated?.title ?? item.title, text: translated?.text ?? componentText,
    year: translated?.year ?? item.year.replace(/(\d{4})’erne/g, '$1er-Jahre').replace(/^Ca\./, 'ca.') };
});
