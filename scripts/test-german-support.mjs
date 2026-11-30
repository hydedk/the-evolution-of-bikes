import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { addAnalytics } from './analytics.mjs';
import { germanThemes } from '../src/data/germanThemes.mjs';
import { createGermanPageLink } from '../src/data/germanPageLinks.mjs';
import { translationGroup } from '../src/data/translationRoutes.mjs';

test('German production cookie controls follow the actual page language without preview markers or a release date', () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const html = '<html lang="de"><head></head><body><main data-german-component>Komponenten</main><footer></footer></body></html>';
    const output = addAnalytics(html);
    assert.match(output, /Cookies und Messung/);
    assert.match(output, /Cookie-Einstellungen/);
    assert.match(output, /href="\/de\/datenschutz\/"/);
    assert.doesNotMatch(output, /Cookies og måling|auf Dänisch/);
    assert.equal(addAnalytics(output), output);
    assert.equal(addAnalytics(html.replace('</head>', '<meta name="robots" content="noindex,nofollow"></head>')).includes('data-analytics-id'), false);
    for (const [lang, label, path] of [['da', 'Cookies og måling', '/privatliv/'], ['en', 'Cookies and measurement', '/en/privacy/']]) {
      const translated = addAnalytics(html.replace('lang="de"', `lang="${lang}"`));
      assert(translated.includes(label)); assert(translated.includes(`href="${path}"`));
    }
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previous;
  }
});

test('seven German themes keep the source identities and are separate from held rider/race catalogs', async () => {
  const taxonomy = await readFile(new URL('../src/data/taxonomy.ts', import.meta.url), 'utf8');
  const sourceIds = [...taxonomy.match(/export const themeIds = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.deepEqual(Object.keys(germanThemes), sourceIds);
  for (const copy of Object.values(germanThemes)) assert(copy.title && copy.intro);
  const paths = new Set(['/tema/ryttere/', '/en/themes/ryttere/', '/de/themen/ryttere/']);
  const group = translationGroup('/de/themen/ryttere/', href => paths.has(href));
  assert.deepEqual(group, { da: '/tema/ryttere/', en: '/en/themes/ryttere/', de: '/de/themen/ryttere/' });
  assert.deepEqual(translationGroup('/de/fahrer/', () => true), {});
});

test('available German support and theme links preserve query and fragment without inventing destinations', () => {
  const options = { storySlugs: new Set(), periodSlugs: new Set(), bikeSlugs: new Set(), themeSlugs: new Set(Object.keys(germanThemes)), themeOverview: true, supportPages: true };
  const link = createGermanPageLink(options);
  assert.deepEqual(link('/privatliv/?from=form#cookies'), { href: '/de/datenschutz/?from=form#cookies', language: 'de' });
  assert.deepEqual(link('/fortael-din-historie/'), { href: '/de/deine-geschichte/', language: 'de' });
  assert.deepEqual(link('/tema/'), { href: '/de/themen/', language: 'de' });
  assert.deepEqual(link('/tema/ryttere/'), { href: '/de/themen/ryttere/', language: 'de' });
  assert.deepEqual(link('/tema/not-translated/'), { href: '/tema/not-translated/', language: 'da' });
  assert.equal(link('https://example.org/privatliv/'), undefined);
});
