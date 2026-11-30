import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { germanStoryPage } from '../src/data/germanStoryPage.mjs';
import { parse, walkSync, TEXT_NODE } from 'ultrahtml';

const normalize = value => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export async function validateEnglishStoryAdditions(outputDir, translations) {
  for (const [slug, translation] of Object.entries(translations)) {
    const source = await readFile(join(outputDir, 'historier', slug, 'index.html'), 'utf8');
    // The same strict DOM check pins each translation to its approved Danish copy.
    germanStoryPage(source, translation);
    const output = parse(await readFile(join(outputDir, 'en', 'stories', slug, 'index.html'), 'utf8'));
    const texts = [], attributes = [];
    walkSync(output, node => {
      if (node.type === TEXT_NODE && !['style', 'script'].includes(node.parent?.name)) texts.push(node.value);
      if (node.attributes) for (const key of ['alt', 'aria-label', 'title']) if (node.attributes[key]) attributes.push(normalize(node.attributes[key]));
    });
    const text = normalize(texts.join(' '));
    for (const copy of translation.texts) if (!text.includes(normalize(copy))) throw Error(`Missing English passage: ${slug}: ${copy}`);
    for (const copy of translation.attributes) if (!attributes.includes(normalize(copy))) throw Error(`Missing English attribute: ${slug}: ${copy}`);
  }
}

// Complete Astro-rendered shells from the Danish HTML in this very build.
// No running server, network fetch, or independently cached article is needed.
export async function completeGermanStories(outputDir, slugs, translations, linkForPage) {
  let completed = 0;
  for (const slug of slugs) {
    const target = join(outputDir, 'de', 'geschichten', slug, 'index.html');
    let shell = await readFile(target, 'utf8');
    const marker = `<template data-german-story-source="${slug}"></template>`;
    if (!shell.includes(marker)) continue; // The existing Willard renderer is independent.
    const source = await readFile(join(outputDir, 'historier', slug, 'index.html'), 'utf8');
    const page = germanStoryPage(source, translations[slug], linkForPage);
    if (page.unpublished) throw Error(`Unreleased Danish source: ${slug}`);
    const body = page.main.replace(/^<main\b[^>]*>/, '').replace(/<\/main>$/, '');
    shell = shell.replace(/<main\b[^>]*>(?=<template data-german-story-source)/, () => page.main.match(/^<main\b[^>]*>/)[0]);
    shell = shell.replace(marker, () => body).replace('</head>', () => page.styles + '</head>');
    if (page.bodyClass) shell = shell.replace('<body', () => `<body class="${page.bodyClass}"`);
    // The normal metadata pass subsequently supplies the canonical sharing data.
    shell = shell.replace(/<meta\b[^>]*(?:property="og:image"|name="twitter:image")[^>]*>/g, '');
    if (page.image) shell = shell.replace('</head>', () => `<meta property="og:image" content="${page.image}"></head>`);
    await writeFile(target, shell);
    completed++;
  }
  return completed;
}
