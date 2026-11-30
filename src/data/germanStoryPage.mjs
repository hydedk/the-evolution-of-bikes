import { parse, renderSync, TEXT_NODE, ELEMENT_NODE } from 'ultrahtml';

const decode = value => value.replace(/&(?:amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi, entity => {
  const named = { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': '\u00a0' };
  return named[entity] ?? String.fromCodePoint(entity[2].toLowerCase() === 'x' ? parseInt(entity.slice(3, -1), 16) : Number(entity.slice(2, -1)));
});
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const normalize = value => decode(value).trim().replace(/\s+/g, ' ');
const classHas = (node, name) => (node.attributes?.class ?? '').split(/\s+/).includes(name);
const all = (node, predicate) => [...(predicate(node) ? [node] : []), ...(node.children ?? []).flatMap(child => all(child, predicate))];

// Reuse the actual Danish article DOM and scoped styles. A changed source fails
// closed until its translation has been checked; there is no Danish body fallback.
export function germanStoryPage(source, translation, linkForPage) {
  if (!translation.title || !translation.description) throw Error('Missing German story metadata');
  const document = parse(source);
  const main = all(document, node => node.name === 'main')[0];
  if (!main) throw Error('Missing source article');
  function removeEditorialSections(node) {
    if (!node.children) return;
    node.children = node.children.filter(child => !['story-comments', 'related-discovery', 'period-sources', 'story-sources', 'sources'].some(name => classHas(child, name)) && child.name !== 'script');
    node.children.forEach(removeEditorialSections);
  }
  removeEditorialSections(main);
  const texts = new Map(translation.sourceTexts.map((text, index) => [normalize(text), translation.texts[index]]));
  const attributes = new Map(translation.sourceAttributes.map((text, index) => [normalize(text), translation.attributes[index]]));
  const sourceTextKeys = new Set(all(main, node => node.type === TEXT_NODE && node.parent?.name !== 'style').map(node => normalize(node.value)).filter(Boolean));
  const removedSource = [...texts.keys()].filter(key => !sourceTextKeys.has(key));
  if (removedSource.length) throw Error(`Source article changed; review removed passages: ${JSON.stringify(removedSource)}`);
  const untranslated = [];
  function translate(node) {
    if (node.type === TEXT_NODE && node.parent?.name !== 'style') {
      const key = normalize(node.value);
      if (key) {
        const copy = texts.get(key);
        if (copy == null) untranslated.push(key);
        else node.value = node.value.replace(/\S[\s\S]*\S|\S/, escape(copy));
      }
    }
    if (node.type === ELEMENT_NODE) {
      for (const name of ['alt', 'aria-label', 'title']) {
        if (!node.attributes[name]) continue;
        const key = normalize(node.attributes[name]);
        const copy = attributes.get(key);
        if (copy == null) untranslated.push(`${name}: ${key}`);
        else node.attributes[name] = copy;
      }
      if (node.name === 'a') {
        const destination = linkForPage?.(node.attributes.href);
        if (destination) {
          node.attributes.href = destination.href;
          node.attributes.hreflang = destination.language;
        }
      }
    }
    (node.children ?? []).forEach(translate);
    if (node.name === 'a' && node.attributes.hreflang === 'da') {
      node.children.push({ type: TEXT_NODE, value: ' (auf Dänisch)', parent: node });
      node.attributes['aria-label'] = all(node, n => n.type === TEXT_NODE).map(n => decode(n.value)).join(' ').trim().replace(/\s+/g, ' ');
    }
  }
  translate(main);
  if (untranslated.length) throw Error(`German translation needs review: ${JSON.stringify(untranslated)}`);
  main.attributes['data-german-story'] = '';
  const styles = all(document, node => node.name === 'style' || (node.name === 'link' && node.attributes.rel === 'stylesheet')).map(renderSync).join('\n');
  const og = all(document, node => node.name === 'meta' && node.attributes.property === 'og:image')[0]?.attributes.content;
  const image = all(main, node => node.name === 'img')[0];
  const unpublished = all(document, node => node.name === 'body' && 'data-unpublished-story' in node.attributes).length > 0;
  const bodyClass = all(document, node => node.name === 'body')[0]?.attributes.class;
  return { main: renderSync(main), styles, image: og ?? image?.attributes.src, imageAlt: image?.attributes.alt ?? translation.title, unpublished, bodyClass };
}
