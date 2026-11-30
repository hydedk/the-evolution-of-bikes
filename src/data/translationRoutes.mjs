const roots = [
  ['/', '/en/', '/de/'],
  ['/historier/', '/en/stories/', '/de/geschichten/'],
  ['/perioder/', '/en/periods/', '/de/epochen/'],
  ['/cykler/', '/en/bikes/', '/de/fahrraeder/'],
  ['/komponenter/', '/en/components/', '/de/komponenten/'],
  ['/om/', '/en/about/', '/de/ueber/'],
  ['/fortael-din-historie/', '/en/share-your-story/', '/de/deine-geschichte/'],
  ['/privatliv/', '/en/privacy/', '/de/datenschutz/'],
  ['/tema/', '/en/themes/', '/de/themen/'],
];
const languages = ['da', 'en', 'de'];

/** Same-content candidates only. Availability is supplied by the actual routes. */
export function translationGroup(path, available) {
  path = path.replace(/\/+$/, '') + '/';
  let candidates = roots.find(group => group.includes(path));
  if (!candidates) {
    for (const group of [...roots.slice(1, 5), roots[8]]) {
      const prefix = group.find(prefix => prefix && path.startsWith(prefix));
      if (!prefix) continue;
      const slug = path.slice(prefix.length);
      if (/^[^/]+\/$/.test(slug)) candidates = group.map(prefix => prefix ? prefix + slug : null);
      break;
    }
  }
  if (!candidates) return {};
  return Object.fromEntries(candidates.flatMap((href, index) => href && available(href) ? [[languages[index], href]] : []));
}
