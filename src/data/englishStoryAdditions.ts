import translations from './englishStoryPageTranslations.json';

// Full translations of the nine older stories that previously had no English
// route. Reuse the established English story layout and the original images.
export const englishStoryAdditions = Object.fromEntries(Object.entries(translations).map(([slug, copy]) => {
  const label = copy.texts[0].split(' · ');
  const year = label.pop()!;
  return [slug, {
    year, label: label.join(' · '), title: copy.texts[1], intro: copy.texts[2],
    caption: copy.texts[3], alt: copy.attributes[0],
    sections: Array.from({ length: 5 }, (_, index) => [copy.texts[4 + index * 2], copy.texts[5 + index * 2]]),
    sources: [] as [string, string][],
  }];
}));
