import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { germanStoryPage as renderGermanStory } from '../src/data/germanStoryPage.mjs';
import { createGermanPageLink } from '../src/data/germanPageLinks.mjs';

const linkOptions = { storySlugs: new Set(), periodSlugs: new Set(['1950-1959']), bikeSlugs: new Set(['wonder-saint-etienne']) };
const defaultLinks = createGermanPageLink(linkOptions);
const germanStoryPage = (source, translation, links = defaultLinks) => renderGermanStory(source, translation, links);

const source = '<html><head><style>h1{color:red}</style><meta property="og:image" content="/image.jpg"></head><body><main><h1>En titel</h1><p>Brødtekst &amp; mere.</p><figure><img src="/image.jpg" alt="Et billede"><figcaption>Foto: Arkivet.</figcaption></figure><a href="/historier/anden/">En historie</a><a href="/perioder/1950-1959/">En periode</a><section class="story-sources"><p>Intern research</p></section><section class="story-comments">Danske kommentarer</section></main></body></html>';
const translation = { title:'Ein Titel', description:'Beschreibung', sourceTexts:['En titel','Brødtekst & mere.','Foto: Arkivet.','En historie','En periode'], texts:['Ein Titel','Fließtext & mehr.','Foto: Archiv.','Eine Geschichte','Eine Epoche'], sourceAttributes:['Et billede'], attributes:['Ein Bild'] };

test('all 177 records have complete paired text and attributes', async () => {
  const records = JSON.parse(await readFile(new URL('../src/data/germanStoryPageTranslations.json', import.meta.url), 'utf8'));
  assert.equal(Object.keys(records).length,177);
  for (const [slug, record] of Object.entries(records)) {
    assert.ok(record.title && record.description,slug);
    for (const [keys, values] of [[record.sourceTexts,record.texts],[record.sourceAttributes,record.attributes]]) {
      assert.equal(keys.length,values.length,slug);
      assert.equal(new Set(keys).size,keys.length,slug);
      assert.ok(values.every(value => typeof value === 'string' && value.trim()),slug);
    }
  }
});
test('preserves layout and image credit, excludes research and source comments', () => {
  const result = germanStoryPage(source,translation);
  assert.match(result.main,/Fließtext &amp; mehr\./);
  assert.match(result.main,/Foto: Archiv\./);
  assert.match(result.main,/alt="Ein Bild"/);
  assert.match(result.styles,/h1\{color:red\}/);
  assert.doesNotMatch(result.main,/Intern research|Danske kommentarer|Brødtekst/);
});
test('uses existing German periods and clearly identifies Danish story destinations', () => {
  const result = germanStoryPage(source,translation).main;
  assert.match(result,/href="\/de\/epochen\/1950-1959\/"/);
  assert.match(result,/href="\/historier\/anden\/" hreflang="da" aria-label="Eine Geschichte \(auf Dänisch\)"/);
  assert.match(germanStoryPage(source.replace('/perioder/1950-1959/','/'),translation).main,/href="\/de\/"/);
});

test('available German article links keep their translated text without a Danish label', () => {
  const links = createGermanPageLink({ ...linkOptions, storySlugs: new Set(['anden']) });
  const result = germanStoryPage(source, translation, links).main;
  assert.match(result, /href="\/de\/geschichten\/anden\/" hreflang="de">Eine Geschichte<\/a>/);
  assert.doesNotMatch(result, /auf Dänisch/);
});

test('same-site links preserve query, fragment and base path; unavailable pages keep a Danish destination', () => {
  const links = createGermanPageLink({ ...linkOptions, base: '/museum', storySlugs: new Set(['anden']) });
  assert.deepEqual(links('https://teob.dk/historier/anden/?from=article#details'), { href: '/museum/de/geschichten/anden/?from=article#details', language: 'de' });
  assert.deepEqual(links('/museum/perioder/1950-1959/#chronik'), { href: '/museum/de/epochen/1950-1959/#chronik', language: 'de' });
  assert.deepEqual(links('//teob.dk/cykler/wonder-saint-etienne/'), { href: '/museum/de/fahrraeder/wonder-saint-etienne/', language: 'de' });
  assert.deepEqual(links('/historier/not-released/#more'), { href: '/museum/historier/not-released/#more', language: 'da' });
  assert.deepEqual(links('/perioder/1800-1899/'), { href: '/museum/perioder/1800-1899/', language: 'da' });
  assert.deepEqual(links('/cykler/unknown/'), { href: '/museum/cykler/unknown/', language: 'da' });
});

test('external sources, license documents, explicit German links and in-page anchors remain untouched', () => {
  for (const href of ['https://commons.wikimedia.org/wiki/File:Image.jpg', 'https://teob.dk.example/cykler/wonder-saint-etienne/', '/licenses/GFDL-1.2.txt', '/de/geschichten/anden/', '#details', 'mailto:example@example.com']) {
    assert.equal(defaultLinks(href), undefined, href);
  }
  assert.deepEqual(defaultLinks('/komponenter/'), { href: '/komponenter/', language: 'da' });
});

test('absolute bicycle image sources use an available German page without changing the image', () => {
  const html = source.replace('/historier/anden/', 'https://teob.dk/cykler/wonder-saint-etienne/?view=frame#photo');
  const result = germanStoryPage(html, translation).main;
  assert.match(result, /href="\/de\/fahrraeder\/wonder-saint-etienne\/\?view=frame#photo" hreflang="de"/);
  assert.match(result, /src="\/image.jpg" alt="Ein Bild"/);
});
test('new or deleted source passages require renewed review', () => {
  assert.throws(()=>germanStoryPage(source.replace('</main>','<p>Ny tekst</p></main>'),translation),/needs review/);
  assert.throws(()=>germanStoryPage(source.replace('<p>Brødtekst &amp; mere.</p>',''),translation),/review removed passages/);
});

test('component previews are linked only when explicitly available, preserving production fallback', () => {
  const local = createGermanPageLink({ ...linkOptions, componentOverview: true, componentSlugs: new Set(['campagnolo-valentino']) });
  assert.deepEqual(local('/komponenter/'), { href: '/de/komponenten/', language: 'de' });
  assert.deepEqual(local('/komponenter/campagnolo-valentino/?from=bike#details'), { href: '/de/komponenten/campagnolo-valentino/?from=bike#details', language: 'de' });
  assert.deepEqual(defaultLinks('/komponenter/campagnolo-valentino/'), { href: '/komponenter/campagnolo-valentino/', language: 'da' });
  assert.deepEqual(local('/komponenter/not-translated/'), { href: '/komponenter/not-translated/', language: 'da' });
});
test('missing body or image translation never falls back to Danish', () => {
  assert.throws(()=>germanStoryPage(source,{...translation,texts:[null,...translation.texts.slice(1)]}),/needs review/);
  assert.throws(()=>germanStoryPage(source,{...translation,attributes:[]}),/needs review/);
});
