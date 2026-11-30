import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dynamicEnglishStorySlugs } from '../src/data/englishDynamicStorySlugs.mjs';

test('nine complete English additions retain their approved source texts and image attributes', async () => {
  const english = JSON.parse(await readFile(new URL('../src/data/englishStoryPageTranslations.json', import.meta.url)));
  const german = JSON.parse(await readFile(new URL('../src/data/germanStoryPageTranslations.json', import.meta.url)));
  assert.equal(Object.keys(english).length, 9);
  for (const [slug, copy] of Object.entries(english)) {
    assert(dynamicEnglishStorySlugs.includes(slug), slug);
    assert.deepEqual(copy.sourceTexts, german[slug].sourceTexts, slug);
    assert.deepEqual(copy.sourceAttributes, german[slug].sourceAttributes, slug);
    assert.equal(copy.texts.length, copy.sourceTexts.length, slug);
    assert.equal(copy.attributes.length, copy.sourceAttributes.length, slug);
    assert(copy.texts.every(text => typeof text === 'string' && text.trim()), slug);
    assert(copy.attributes.every(text => typeof text === 'string' && text.trim()), slug);
    assert.equal(copy.title, copy.texts[1]); assert.equal(copy.description, copy.texts[2]);
  }
});
