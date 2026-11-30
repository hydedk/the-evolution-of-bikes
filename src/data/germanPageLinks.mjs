// Only map known, available pages. External sources and document fragments stay intact.
export function createGermanPageLink({ base = '', storySlugs, periodSlugs, bikeSlugs, componentSlugs = new Set(), componentOverview = false, themeSlugs = new Set(), themeOverview = false, supportPages = false }) {
  const roots = { '/': '/de/', '/om/': '/de/ueber/', '/historier/': '/de/geschichten/', '/perioder/': '/de/epochen/', '/cykler/': '/de/fahrraeder/' };
  if (componentOverview) roots['/komponenter/'] = '/de/komponenten/';
  if (themeOverview) roots['/tema/'] = '/de/themen/';
  if (supportPages) {
    roots['/privatliv/'] = '/de/datenschutz/';
    roots['/fortael-din-historie/'] = '/de/deine-geschichte/';
  }
  const sections = {
    historier: ['geschichten', storySlugs],
    perioder: ['epochen', periodSlugs],
    cykler: ['fahrraeder', bikeSlugs],
    komponenter: ['komponenten', componentSlugs],
    tema: ['themen', themeSlugs],
  };
  return href => {
    if (!href || !/^(?:\/|https?:\/\/)/i.test(href)) return undefined;
    let url;
    try { url = new URL(href, 'https://teob.dk'); } catch { return undefined; }
    if (!['http:', 'https:'].includes(url.protocol) || url.hostname !== 'teob.dk' || url.port || url.username || url.password) return undefined;
    const path = base && url.pathname.startsWith(base + '/') ? url.pathname.slice(base.length) : url.pathname;
    const suffix = url.search + url.hash;
    if (roots[path]) return { href: base + roots[path] + suffix, language: 'de' };
    const match = path.match(/^\/(historier|perioder|cykler|komponenter|tema)\/([^/]+)\/?$/);
    if (match) {
      const [section, slugs] = sections[match[1]];
      return slugs.has(match[2])
        ? { href: `${base}/de/${section}/${match[2]}/${suffix}`, language: 'de' }
        : { href: base + path + suffix, language: 'da' };
    }
    if (/^\/(?:komponenter|tema)(?:\/|$)/.test(path)) return { href: base + path + suffix, language: 'da' };
    return undefined;
  };
}
