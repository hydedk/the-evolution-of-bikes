import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { releasedGermanStorySlugs } from '../src/data/germanRelease.mjs';
import { translationGroup } from '../src/data/translationRoutes.mjs';
import { completeGermanStories } from './build-german-stories.mjs';
import { testDirectory } from './test-temp-directory.mjs';

test('all three languages share the exact approved release time, including future dates', async () => {
  const plan = JSON.parse(await readFile(new URL('../src/data/storyPromotions.json', import.meta.url)));
  const translations = JSON.parse(await readFile(new URL('../src/data/germanStoryPageTranslations.json', import.meta.url)));
  for (const entry of plan.entries.filter(entry => entry.publishAt)) {
    const exact = new Date(entry.publishAt);
    const batch = await readFile(new URL('../src/data/approvedStories20261230.ts', import.meta.url), 'utf8');
    const inlineStory = batch.split('  "'+entry.slug+'": {')[1]?.split('\n  },')[0];
    if (entry.id === 'hist-001139' || inlineStory) {
      // This package carries reviewed German copy inline, like the existing
      // Willard package; it does not use a generated translation replacement.
      const source = inlineStory || await readFile(new URL('../src/data/approvedStoriesBalsamo20261201.ts', import.meta.url), 'utf8');
      assert.match(source, /"de"\s*:/);
      const inline = { [entry.slug]: {} };
      assert(!releasedGermanStorySlugs(inline, plan, new Date(+exact - 1)).has(entry.slug));
      assert.equal(releasedGermanStorySlugs(inline, plan, exact).has(entry.slug), entry.approved);
      const approved = { ...plan, entries: plan.entries.map(e => e === entry ? { ...e, approved: true } : e) };
      assert(releasedGermanStorySlugs(inline, approved, exact).has(entry.slug));
      assert(!releasedGermanStorySlugs(inline, { ...approved, enabled: false }, exact).has(entry.slug));
      continue;
    }
    assert(translations[entry.slug], entry.slug);
    assert(!releasedGermanStorySlugs(translations, plan, new Date(+exact - 1)).has(entry.slug), entry.slug);
    assert(releasedGermanStorySlugs(translations, plan, exact).has(entry.slug), entry.slug);
    const unapproved = { ...plan, entries: plan.entries.map(e => e === entry ? { ...e, approved: false } : e) };
    assert(!releasedGermanStorySlugs(translations, unapproved, exact).has(entry.slug), entry.slug);
    assert(!releasedGermanStorySlugs(translations, { ...plan, enabled: false }, exact).has(entry.slug), entry.slug);
  }
});

test('same-page language groups exclude unavailable translations and held catalogs', () => {
  const paths = new Set(['/historier/test/', '/en/stories/test/', '/de/geschichten/test/']);
  const expected = { da: '/historier/test/', en: '/en/stories/test/', de: '/de/geschichten/test/' };
  for (const path of paths) assert.deepEqual(translationGroup(path, href => paths.has(href)), expected);
  paths.delete(expected.de);
  assert.deepEqual(translationGroup(expected.da, href => paths.has(href)), { da: expected.da, en: expected.en });
  for (const path of ['/loeb/test/', '/teams/test/', '/bikes/test/', '/ryttere/test/', '/de/fahrer/test/']) {
    assert.deepEqual(translationGroup(path, () => true), {});
  }
});

test('production translation uses this build, retains layout/assets, and fails on source changes', async t => {
  const root = await testDirectory(t, 'teob-three-languages-');
  const target = join(root, 'de/geschichten/test/index.html');
  const source = join(root, 'historier/test/index.html');
  for (const path of ['de/geschichten/test', 'historier/test']) await mkdir(join(root, path), { recursive: true });
  const shell = '<html lang="de"><head></head><body><main data-german-story><template data-german-story-source="test"></template><section data-story-comments>Kommentare</section></main></body></html>';
  const html = '<html><head><link rel="stylesheet" href="/_astro/article.css"></head><body class="article"><main class="layout"><h1>Dansk titel</h1><p>Dansk tekst</p><img src="/_astro/photo.webp" alt="Dansk foto"></main></body></html>';
  const translations = { test: { title: 'Deutscher Titel', description: 'Beschreibung', sourceTexts: ['Dansk titel', 'Dansk tekst'], texts: ['Deutscher Titel', 'Deutscher Text'], sourceAttributes: ['Dansk foto'], attributes: ['Deutsches Foto'] } };
  await writeFile(target, shell); await writeFile(source, html);
  assert.equal(await completeGermanStories(root, ['test'], translations), 1);
  const output = await readFile(target, 'utf8');
  assert.match(output, /<main class="layout" data-german-story/);
  assert.match(output, /Deutscher Text/); assert.match(output, /_astro\/article.css/);
  assert.match(output, /_astro\/photo.webp/); assert.match(output, /Kommentare/);
  assert.doesNotMatch(output, /data-german-story-source|Dansk tekst/);
  await writeFile(target, shell); await writeFile(source, html.replace('Dansk tekst', 'Ny kildetekst'));
  await assert.rejects(completeGermanStories(root, ['test'], translations), /Source article changed/);
  await writeFile(source, html.replace('<body ', '<body data-unpublished-story '));
  await assert.rejects(completeGermanStories(root, ['test'], translations), /Unreleased Danish source/);
});
