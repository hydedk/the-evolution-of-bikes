import { defineConfig } from 'astro/config';
import { promotionIsDue, promotionLanguages } from './src/data/storyPromotion.mjs';
import { isUnreleasedHref } from './src/data/publicationBoundary.mjs';
import { readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { join, relative, sep, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addAnalytics } from './scripts/analytics.mjs';
import { germanComponentPreviews } from './src/data/germanComponentPreviews.mjs';
import { releasedGermanStorySlugs } from './src/data/germanRelease.mjs';
import { createGermanPageLink } from './src/data/germanPageLinks.mjs';
import { translationGroup } from './src/data/translationRoutes.mjs';
import { completeGermanStories, validateEnglishStoryAdditions } from './scripts/build-german-stories.mjs';
import { germanThemes } from './src/data/germanThemes.mjs';

const storyPromotionPlan = JSON.parse(await readFile(new URL('./src/data/storyPromotions.json', import.meta.url), 'utf8'));
const germanTranslations = JSON.parse(await readFile(new URL('./src/data/germanStoryPageTranslations.json', import.meta.url), 'utf8'));
const englishAdditions = JSON.parse(await readFile(new URL('./src/data/englishStoryPageTranslations.json', import.meta.url), 'utf8'));
const releasedGermanSlugs = releasedGermanStorySlugs(germanTranslations, storyPromotionPlan);
const siteUrl = 'https://teob.dk';
const languagePairs = {
  '/fortael-din-historie/': '/en/share-your-story/',
  '/privatliv/': '/en/privacy/',
  '/perioder/1900-1920/cykelsportens-vilde-vesten-1/': '/en/periods/1900-1920/cycling-wild-west-1/',
  '/perioder/1900-1920/cykelsportens-vilde-vesten-2/': '/en/periods/1900-1920/cycling-wild-west-2/',
  '/cykler/bernardi-ca-1980/': '/en/bikes/bernardi-ca-1980/',
  '/cykler/faggin-1986/': '/en/bikes/faggin-1986/',
  '/cykler/scapin-k6/': '/en/bikes/scapin-k6/',
  '/cykler/gios-super-record/': '/en/bikes/gios-super-record/',
  '/cykler/rossin-record/': '/en/bikes/rossin-record/',
  '/cykler/schroder-1965/': '/en/bikes/schroder-1965/',
  '/cykler/asmussen-super-prestige/': '/en/bikes/asmussen-super-prestige/',
  '/cykler/colnago-super-thron/': '/en/bikes/colnago-super-thron/',
  '/cykler/colnago-1993-tange-prestige/': '/en/bikes/colnago-1993-tange-prestige/',
  '/cykler/giame/': '/en/bikes/giame/',
  '/cykler/stella-veneta/': '/en/bikes/stella-veneta/',
  '/cykler/koga-miyata-gentsracer-aero/': '/en/bikes/koga-miyata-gentsracer-aero/',
  '/cykler/atala-sanremo/': '/en/bikes/atala-sanremo/',
  '/cykler/cycles-france-sport/': '/en/bikes/cycles-france-sport/',
  '/cykler/wonder-saint-etienne/': '/en/bikes/wonder-saint-etienne/',
  '/komponenter/campagnolo-cambio-corsa/': '/en/components/campagnolo-cambio-corsa/',
  '/komponenter/campagnolo-valentino/': '/en/components/campagnolo-valentino/',
  '/komponenter/shimano-600-ex-arabesque/': '/en/components/shimano-600-ex-arabesque/',
  '/': '/en/', '/om/': '/en/about/', '/historier/': '/en/stories/',
  '/historier/jaap-eden-verdensmester-paa-is-og-bane/': '/en/stories/jaap-eden-verdensmester-paa-is-og-bane/',
  '/historier/james-moore-foerste-cykelloeb-1868/': '/en/stories/james-moore-foerste-cykelloeb-1868/',
  '/historier/merckx-gimondi-mendrisio-1971/': '/en/stories/merckx-gimondi-mendrisio-1971/',
  '/historier/tour-of-guangxi-2026/': '/en/stories/tour-of-guangxi-2026/',
  '/historier/blodtransfusioner-ol-1984/': '/en/stories/blodtransfusioner-ol-1984/',
  '/historier/coppi-bartali-et-delt-italien/': '/en/stories/coppi-bartali-et-delt-italien/',
  '/historier/gresse-nasq-motorpace/': '/en/stories/gresse-nasq-motorpace/',
  '/historier/bert-oosterbosch-winschoten-1985/': '/en/stories/bert-oosterbosch-winschoten-1985/',
  '/perioder/': '/en/periods/', '/cykler/': '/en/bikes/', '/komponenter/': '/en/components/',
  '/historier/cykelsportens-vilde-vesten/': '/en/stories/cykelsportens-vilde-vesten/',
  '/historier/snyd-soem-tour-de-france-1904/': '/en/stories/snyd-soem-tour-de-france-1904/',
  '/historier/alfonsina-strada-giro-1924/': '/en/stories/alfonsina-strada-giro-1924/',
  '/historier/christian-christensen-tour-de-france-1913/': '/en/stories/christian-christensen-tour-de-france-1913/',
  '/historier/beryl-burton-12-timersrekord-1967/': '/en/stories/beryl-burton-12-timersrekord-1967/',
  '/historier/bordeaux-paris-1965/': '/en/stories/bordeaux-paris-1965/',
  '/historier/campagnolo-quick-release/': '/en/stories/campagnolo-quick-release/',
  '/historier/alfredo-binda-giro-1930/': '/en/stories/alfredo-binda-giro-1930/',
  '/historier/da-gearene-kom-og-oel-narrede-feltet/': '/en/stories/da-gearene-kom-og-oel-narrede-feltet/',
  '/historier/soevnloeshed-smoer-og-kolde-oel/': '/en/stories/soevnloeshed-smoer-og-kolde-oel/',
  '/historier/aldo-bini-maglia-nera-1948/': '/en/stories/aldo-bini-maglia-nera-1948/',
  '/historier/da-michelin-navnet-blev-et-problem/': '/en/stories/da-michelin-navnet-blev-et-problem/',
  '/historier/wim-van-est-aubisque-1951/': '/en/stories/wim-van-est-aubisque-1951/',
  '/historier/coppi-stelvio-1953/': '/en/stories/coppi-stelvio-1953/',
  '/historier/ivo-faltoni-mekaniker-giro-1954/': '/en/stories/ivo-faltoni-mekaniker-giro-1954/',
  '/historier/den-hvide-oedemark-og-hoensefarmerens-toerst/': '/en/stories/den-hvide-oedemark-og-hoensefarmerens-toerst/',
  '/historier/anquetil-poulidor-puy-de-dome-1964/': '/en/stories/anquetil-poulidor-puy-de-dome-1964/',
  '/historier/tour-feltets-dopingprotest-1966/': '/en/stories/tour-feltets-dopingprotest-1966/',
  '/historier/tom-simpson-mont-ventoux-1967/': '/en/stories/tom-simpson-mont-ventoux-1967/',
  '/historier/suntour-shimano-gearkrigen/': '/en/stories/suntour-shimano-gearkrigen/',
  '/historier/gunnar-asmussen-funny-bike/': '/en/stories/gunnar-asmussen-funny-bike/',
  '/historier/skibby-koppenberg-1987/': '/en/stories/skibby-koppenberg-1987/',
  '/historier/leroica-gamle-cykler-nye-veje/': '/en/stories/leroica-gamle-cykler-nye-veje/',
  '/historier/festina-sagen-tour-de-france-1998/': '/en/stories/festina-sagen-tour-de-france-1998/',
  '/historier/da-regntoejet-kom-med-op-i-solen/': '/en/stories/da-regntoejet-kom-med-op-i-solen/',
  '/historier/banecykling-ellegaard-1912/': '/en/stories/banecykling-ellegaard-1912/',
  '/historier/paris-roubaix-1949-to-vindere/': '/en/stories/paris-roubaix-1949-to-vindere/',
  '/historier/drillium-vaegtbesparelse/': '/en/stories/drillium-vaegtbesparelse/',
  '/historier/paris-brest-paris-1891-charles-terront/': '/en/stories/paris-brest-paris-1891-charles-terront/',
  '/historier/fredsloebet-1948/': '/en/stories/fredsloebet-1948/',
  '/historier/bartali-italien-1948/': '/en/stories/bartali-italien-1948/',
  '/historier/colnago-magni-pedalarm-1955/': '/en/stories/colnago-magni-pedalarm-1955/',
  '/historier/christine-lueber-tour-2015/': '/en/stories/christine-lueber-tour-2015/',
  '/historier/niels-fredborg-mexico-1968/': '/en/stories/niels-fredborg-mexico-1968/',
  '/historier/mogens-frey-tour-1970/': '/en/stories/mogens-frey-tour-1970/',
  '/perioder/1900-1920/': '/en/periods/1900-1920/',
  '/perioder/1920-1930/': '/en/periods/1920-1930/',
  '/perioder/1930-1939/': '/en/periods/1930-1939/',
  '/perioder/1940-1949/': '/en/periods/1940-1949/',
  '/perioder/1950-1959/': '/en/periods/1950-1959/',
  '/perioder/1960-1969/': '/en/periods/1960-1969/',
  '/perioder/1970-1979/': '/en/periods/1970-1979/',
  '/perioder/1980-1989/': '/en/periods/1980-1989/',
  '/perioder/1990-1999/': '/en/periods/1990-1999/',
  '/perioder/2000-2009/': '/en/periods/2000-2009/',
  '/perioder/2010-2019/': '/en/periods/2010-2019/',
};
const pairedPages = Object.fromEntries(Object.entries(languagePairs).flatMap(([da, en]) => [[da, { da, en }], [en, { da, en }]]));
const seoTitleOverrides = {
  '/en/bikes/asmussen-super-prestige/': 'Asmussen Super Prestige – Danish racing bicycle · The Evolution of Bikes',
  '/en/bikes/atala-sanremo/': 'Atala Sanremo – Italian vintage racing bicycle · The Evolution of Bikes',
  '/en/bikes/colnago-super-thron/': 'Colnago Super Thron 1995 – steel racing bicycle · The Evolution of Bikes',
  '/en/bikes/giame/': 'Giamé – Italian vintage racing bicycle · The Evolution of Bikes',
  '/en/bikes/gios-super-record/': 'GIOS Torino Super Record 1975 – racing bicycle · The Evolution of Bikes',
  '/en/bikes/koga-miyata-gentsracer-aero/': 'Koga-Miyata Gentsracer-Aero – racing bicycle · The Evolution of Bikes',
  '/en/bikes/rossin-record/': 'Rossin Record 1978 – Columbus SL racing bicycle · The Evolution of Bikes',
  '/en/bikes/schroder-1965/': 'Schrøder 1965 – Danish Reynolds 531 racer · The Evolution of Bikes',
  '/en/bikes/scapin-k6/': 'Scapin K6 2013 – carbon racing bicycle · The Evolution of Bikes',
  '/en/bikes/stella-veneta/': 'Stella Veneta 1947 – Italian racing bicycle · The Evolution of Bikes',
  '/en/bikes/wonder-saint-etienne/': 'Wonder Saint-Étienne 1937 – French racing bicycle · The Evolution of Bikes',
  '/en/components/campagnolo-cambio-corsa/': 'Campagnolo Cambio Corsa – shifting while riding · The Evolution of Bikes',
  '/en/components/campagnolo-valentino/': 'Campagnolo Valentino – accessible Italian gearing · The Evolution of Bikes',
  '/en/components/shimano-600-ex-arabesque/': 'Shimano 600 EX Arabesque – indexed-era components · The Evolution of Bikes',
  '/historier/alfredo-binda-giro-1930/': 'Giroen betalte Binda for at blive hjemme · The Evolution of Bikes',
  '/historier/anquetil-poulidor-puy-de-dome-1964/': 'Anquetil og Poulidor på Puy de Dôme · The Evolution of Bikes',
  '/historier/coppi-stelvio-1953/': 'Coppi og aftalen på Stelvio · The Evolution of Bikes',
  '/historier/da-michelin-navnet-blev-et-problem/': 'Da Michelin-navnet blev et problem · The Evolution of Bikes',
  '/historier/den-hvide-oedemark-og-hoensefarmerens-toerst/': 'Den hvide ødemark · The Evolution of Bikes',
  '/historier/festina-sagen-tour-de-france-1998/': 'Da Festina-sagen opløste Touren · The Evolution of Bikes',
  '/historier/ivo-faltoni-mekaniker-giro-1954/': 'Den 16-årige mekaniker i Giroen · The Evolution of Bikes',
  '/historier/tour-feltets-dopingprotest-1966/': 'Da Tour-feltet protesterede i 1966 · The Evolution of Bikes',
  '/historier/wim-van-est-aubisque-1951/': 'Wim van Est forsvandt ned ad bjerget · The Evolution of Bikes',
};
const seoDescriptionOverrides = {
  '/komponenter/': 'Mekanik med betydning: komponenter og opfindelser, der ændrede racercyklen og måden, rytterne brugte den på.',
  '/om/': 'Om den personlige cykelsamling bag The Evolution of Bikes og arbejdet med at bevare cyklernes historier, teknik og menneskelige spor.',
};

const lightboxScript = `
const initialiseLightbox = () => {
  const images = [...document.querySelectorAll('main figure img')]
    .filter((image) => !image.closest('a') && !image.hasAttribute('data-no-lightbox'));
  if (!images.length || document.querySelector('[data-image-lightbox]')) return;

  const isEnglish = document.documentElement.lang.startsWith('en');
  const isGerman = document.documentElement.lang.startsWith('de');
  const dialog = document.createElement('dialog');
  dialog.className = 'image-lightbox';
  dialog.setAttribute('data-image-lightbox', '');
  dialog.setAttribute('aria-label', isGerman ? 'Vergrößertes Bild' : isEnglish ? 'Enlarged image' : 'Forstørret billede');
  dialog.innerHTML = '<div class="image-lightbox__frame"><button class="image-lightbox__close" type="button"></button><img alt=""><p class="image-lightbox__caption"></p><p class="image-lightbox__hint"></p></div>';
  document.body.append(dialog);

  const fullImage = dialog.querySelector('img');
  const caption = dialog.querySelector('.image-lightbox__caption');
  const hint = dialog.querySelector('.image-lightbox__hint');
  const closeButton = dialog.querySelector('.image-lightbox__close');
  closeButton.textContent = '×';
  closeButton.setAttribute('aria-label', isGerman ? 'Bild schließen' : isEnglish ? 'Close image' : 'Luk billede');
  hint.textContent = isGerman ? 'Zum Zoomen auf das Bild klicken' : isEnglish ? 'Click the image to zoom' : 'Klik på billedet for at zoome';
  let opener;

  const open = (image) => {
    opener = image;
    fullImage.src = image.currentSrc || image.src;
    fullImage.alt = image.alt;
    const figureCaption = image.closest('figure')?.querySelector('figcaption');
    caption.textContent = figureCaption?.textContent?.trim() || image.alt;
    caption.hidden = !caption.textContent;
    dialog.classList.remove('is-zoomed');
    dialog.showModal();
    document.documentElement.classList.add('has-lightbox');
    closeButton.focus();
  };

  images.forEach((image) => {
    image.classList.add('lightbox-enabled');
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', (isGerman ? 'Bild vergrößern: ' : isEnglish ? 'Enlarge image: ' : 'Forstør billede: ') + image.alt);
    image.addEventListener('click', () => open(image));
    image.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open(image);
      }
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  fullImage.addEventListener('click', () => dialog.classList.toggle('is-zoomed'));
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('has-lightbox');
    opener?.focus();
  });
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialiseLightbox);
else initialiseLightbox();
`;

const socialMetadata = {
  name: 'social-metadata',
  hooks: {
    'astro:config:setup': async ({ config, command, injectRoute, injectScript }) => {
      // All languages share the release boundary; DEV can still inspect future copy.
      const localGermanSlugs = new Set();
      {
        for (const [slug, entrypoint] of Object.entries(germanComponentPreviews)) {
          injectRoute({ pattern: '/de/komponenten' + (slug ? '/' + slug : ''), entrypoint: fileURLToPath(new URL(entrypoint, import.meta.url)) });
        }
        for (const slug of command === 'dev' ? Object.keys(germanTranslations) : releasedGermanSlugs) {
          // Keep the existing, separately scheduled Willard package intact.
          if (slug === 'frances-willard-gladys') continue;
          localGermanSlugs.add(slug);
          injectRoute({
            pattern: '/de/geschichten/' + slug,
            entrypoint: fileURLToPath(new URL(command === 'dev' ? './src/components/GermanStoryPreview.astro' : './src/components/GermanStoryPage.astro', import.meta.url)),
          });
        }
      }
      for (const entry of storyPromotionPlan.entries) {
        if (!entry.publishAt || (command !== 'dev' && !promotionIsDue(entry, storyPromotionPlan))) continue;
        for (const language of promotionLanguages(entry)) {
          if (language === 'de' && localGermanSlugs.has(entry.slug)) continue;
          const prefix = { da: 'historier', en: 'en/stories', de: 'de/geschichten' }[language];
          injectRoute({ pattern: '/' + prefix + '/' + entry.slug, entrypoint: fileURLToPath(new URL('./src/components/TimedStoryPage.astro', import.meta.url)) });
          if (entry.id === 'hist-000540' && language === 'de') injectRoute({ pattern: '/de/epochen/1800-1899', entrypoint: fileURLToPath(new URL('./src/components/WillardPeriodDe.astro', import.meta.url)) });
        }
      }
      injectScript('page', lightboxScript);
    },
    'astro:build:done': async ({ dir }) => {
      const outputDir = fileURLToPath(dir);
      await rm(join(outputDir, 'admin'), { recursive: true, force: true });
      // Remove every held section before metadata and sitemap generation.
      const pruneWorkPages = async (directory) => {
        for (const entry of await readdir(directory, { withFileTypes: true })) {
          if (!entry.isDirectory()) continue;
          const target = resolve(directory, entry.name);
          const relativePath = relative(outputDir, target);
          if (relativePath.startsWith('..') || !target.startsWith(resolve(outputDir) + sep)) throw new Error('Output path escaped dist');
          const pagePath = '/' + relativePath.split(sep).join('/') + '/';
          if (isUnreleasedHref(pagePath)) await rm(target, { recursive: true, force: true });
          else await pruneWorkPages(target);
        }
      };
      await pruneWorkPages(outputDir);
      const staticSlugs = async section => new Set((await readdir(new URL(`./src/pages/${section}/`, import.meta.url)))
        .filter(name => name.endsWith('.astro') && name !== 'index.astro' && !name.startsWith('[')).map(name => name.slice(0, -6)));
      const periodSlugs = await staticSlugs('de/epochen');
      if (releasedGermanSlugs.has('frances-willard-gladys')) periodSlugs.add('1800-1899');
      const germanLink = createGermanPageLink({ storySlugs: releasedGermanSlugs, periodSlugs,
        bikeSlugs: await staticSlugs('de/fahrraeder'), componentSlugs: new Set(Object.keys(germanComponentPreviews).filter(Boolean)), componentOverview: true,
        themeSlugs: new Set(Object.keys(germanThemes)), themeOverview: true, supportPages: true });
      const completed = await completeGermanStories(outputDir, releasedGermanSlugs, germanTranslations, germanLink);
      console.log(`Completed ${completed} German stories from the Danish output of the same build.`);
      await validateEnglishStoryAdditions(outputDir, englishAdditions);
      const htmlFiles = [];
      const sitemapUrls = [];

      const collectHtml = async (directory) => {
        for (const entry of await readdir(directory, { withFileTypes: true })) {
          const path = join(directory, entry.name);
          if (entry.isDirectory()) await collectHtml(path);
          else if (entry.name.endsWith('.html')) htmlFiles.push(path);
        }
      };

      await collectHtml(outputDir);
      const pagePathForFile = file => {
        const path = relative(outputDir, file).split(sep).join('/');
        return path === 'index.html' ? '/' : '/' + path.replace(/index\.html$/, '');
      };
      const publicPaths = new Set();
      for (const file of htmlFiles) {
        const html = await readFile(file, 'utf8');
        if (!/name=["']robots["'][^>]*noindex/i.test(html) && !/http-equiv=["']refresh["']/i.test(html)) publicPaths.add(pagePathForFile(file));
      }

      for (const file of htmlFiles) {
        let html = await readFile(file, 'utf8');
        if (/name=["']robots["'][^>]*noindex/i.test(html) || /http-equiv=["']refresh["']/i.test(html)) continue;

        const metaContent = (attribute, value) => {
          const tag = html.match(new RegExp(`<meta[^>]+${attribute}=["']${value}["'][^>]*>`, 'i'))?.[0];
          return tag?.match(/content=(["'])(.*?)\1/i)?.[2];
        };
        const title = html.match(/<title>(.*?)<\/title>/is)?.[1]?.replace(/<[^>]+>/g, '').trim() || 'The Evolution of Bikes';
        const sourceDescription = metaContent('name', 'description') || 'Vintagecykling fortalt gennem cyklerne, løbene og menneskene.';
        const existingImage = metaContent('property', 'og:image');
        const firstContentImage = [...html.matchAll(/<img\b[^>]*>/gi)].find(([tag]) => !tag.includes('data-site-logo'))?.[0];
        const firstImage = firstContentImage?.match(/\bsrc=["']([^"']+)["']/i)?.[1];
        const imagePath = existingImage || firstImage || '/og.png';
        const image = imagePath.startsWith('http') ? imagePath : new URL(imagePath, `${siteUrl}/`).href;
        const relativePath = relative(outputDir, file).split(sep).join('/');
        const pagePath = relativePath === 'index.html' ? '/' : `/${relativePath.replace(/index\.html$/, '')}`;
        const declaredTranslations = {};
        for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
          if (!/rel=["']alternate["']/i.test(tag)) continue;
          const lang = tag.match(/hreflang=["'](da|en|de)["']/i)?.[1];
          const href = tag.match(/href=["']([^"']+)["']/i)?.[1];
          if (lang && href) {
            const url = new URL(href, siteUrl);
            if (url.origin === siteUrl && publicPaths.has(url.pathname)) declaredTranslations[lang] = url.pathname;
          }
        }
        const translations = { ...declaredTranslations, ...(pairedPages[pagePath] || {}), ...translationGroup(pagePath, path => publicPaths.has(path)) };
        for (const [lang, path] of Object.entries(translations)) if (!publicPaths.has(path)) delete translations[lang];
        const canonical = new URL(pagePath, `${siteUrl}/`).href;
        const isEnglish = pagePath.startsWith('/en/');
        const language = pagePath.startsWith('/de/') ? 'de-DE' : isEnglish ? 'en-GB' : 'da-DK';
        const locale = pagePath.startsWith('/de/') ? 'de_DE' : isEnglish ? 'en_GB' : 'da_DK';
        const escape = (value) => value.replace(/&(?!(?:amp|quot|#39|lt|gt);)/g, '&amp;').replace(/"/g, '&quot;');
        const pageTitle = seoTitleOverrides[pagePath] || title;
        const description = seoDescriptionOverrides[pagePath] || sourceDescription;
        const schemaTitle = pageTitle.replace(/\s+(?:·|–|\|)\s+The Evolution of Bikes$/, '');
        const isHome = ['/', '/en/', '/de/'].includes(pagePath);
        const isAbout = ['/om/', '/en/about/', '/de/ueber/'].includes(pagePath);
        const isGermanAbout = isAbout && language === 'de-DE';
        const isBike = /^\/(?:en\/bikes|de\/fahrraeder|cykler)\/[^/]+\/$/.test(pagePath);
        const isGermanBike = isBike && language === 'de-DE';
        const isGermanCollection = pagePath.startsWith('/de/fahrraeder/');
        const isGermanPeriods = pagePath.startsWith('/de/epochen/');
        const isGermanArchive = pagePath === '/de/geschichten/';
        const isStory = /^\/(?:en\/stories|de\/geschichten|historier)\/[^/]+\/$/.test(pagePath);
        const isPeriod = /^\/(?:en\/periods|de\/epochen|perioder)\/[^/]+\/$/.test(pagePath);
        const isComponent = /^\/(?:en\/components|de\/komponenten|komponenter)\/[^/]+\/$/.test(pagePath);
        const collectionPaths = new Set(['/historier/', '/perioder/', '/cykler/', '/komponenter/', '/en/stories/', '/en/periods/', '/en/bikes/', '/en/components/', '/de/fahrraeder/', '/de/epochen/', '/de/geschichten/', '/de/komponenten/']);
        const isArticle = isStory || isPeriod || isComponent;
        const ogType = isArticle ? 'article' : 'website';

        html = html
          .replace(/<meta\s+name=["']description["'][^>]*>/i, `<meta name="description" content="${escape(description)}">`)
          .replace(/<link\s+rel=["'](?:shortcut )?icon["'][^>]*>\s*/gi, '')
          .replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, '')
          .replace(/<link\s+rel=["']alternate["'][^>]*hreflang=["'][^"']+["'][^>]*>\s*/gi, '')
          .replace(/<meta\s+(?:property=["']og:[^"']+["']|name=["']twitter:[^"']+["'])[^>]*>\s*/gi, '')
          .replace(/<script\s+type=["']application\/ld\+json["'][^>]*>.*?<\/script>\s*/gis, '');

        const tags = [
          `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
          `<link rel="canonical" href="${canonical}">`,
          ...Object.entries(translations).map(([lang, path]) => `<link rel="alternate" hreflang="${lang}" href="${new URL(path, `${siteUrl}/`).href}">`),
          ...(translations.da ? [`<link rel="alternate" hreflang="x-default" href="${new URL(translations.da, `${siteUrl}/`).href}">`] : []),
          `<meta property="og:locale" content="${locale}">`,
          `<meta property="og:type" content="${ogType}">`,
          `<meta property="og:site_name" content="The Evolution of Bikes">`,
          `<meta property="og:title" content="${escape(pageTitle)}">`,
          `<meta property="og:description" content="${escape(description)}">`,
          `<meta property="og:url" content="${canonical}">`,
          `<meta property="og:image" content="${image}">`,
          `<meta property="og:image:alt" content="${escape(pageTitle)}">`,
          `<meta name="twitter:card" content="summary_large_image">`,
          `<meta name="twitter:title" content="${escape(pageTitle)}">`,
          `<meta name="twitter:description" content="${escape(description)}">`,
          `<meta name="twitter:image" content="${image}">`,
        ].join('');

        const publisher = { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'The Evolution of Bikes', url: `${siteUrl}/` };
        const curator = { '@type': 'Person', '@id': `${siteUrl}/#henning-renita-yde`, name: 'Henning Renita Yde' };
        const collection = {
          '@type': 'Collection', '@id': `${siteUrl}/#collection`, name: 'The Evolution of Bikes',
          description: isGermanAbout ? 'Eine persönliche Sammlung historischer Rennräder.' : isEnglish ? 'A personal collection of historic racing bicycles.' : 'En personlig samling af historiske racercykler.',
          url: `${siteUrl}/cykler/`, creator: { '@id': curator['@id'] },
        };
        const website = { '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: 'The Evolution of Bikes', url: `${siteUrl}/`, inLanguage: ['da-DK', 'en-GB', 'de-DE'] };
        const articleType = isComponent ? 'TechArticle' : 'Article';
        const productionYear = schemaTitle.match(/\b(18|19|20)\d{2}\b/)?.[0];
        const mainEntity = isHome
          ? { ...website, description, ...(pagePath === '/de/' ? { url: canonical, inLanguage: language } : {}) }
          : isAbout
            ? {
                '@type': 'AboutPage', '@id': `${canonical}#page`, name: schemaTitle, description, url: canonical, image, inLanguage: language,
                isPartOf: { '@id': `${siteUrl}/#website` }, breadcrumb: { '@id': `${canonical}#breadcrumb` },
                about: { '@id': collection['@id'] }, author: { '@id': curator['@id'] }, publisher: { '@id': publisher['@id'] },
              }
          : isBike
            ? {
                '@type': 'ItemPage', '@id': `${canonical}#page`, name: schemaTitle, description, url: canonical, image, inLanguage: language,
                isPartOf: { '@id': `${siteUrl}/#website` },
                mainEntity: {
                  '@type': 'IndividualProduct', '@id': `${canonical}#bicycle`, name: schemaTitle, description, image, url: canonical,
                  category: isGermanBike ? 'Historisches Rennrad' : isEnglish ? 'Historic racing bicycle' : 'Historisk racercykel',
                  ...(productionYear ? { productionDate: productionYear } : {}),
                },
              }
            : isArticle
              ? {
                  '@type': articleType, '@id': `${canonical}#article`, headline: schemaTitle, description, image, url: canonical,
                  mainEntityOfPage: canonical, inLanguage: language, author: { '@type': 'Person', name: 'Henning Renita Yde' }, publisher,
                }
              : collectionPaths.has(pagePath) || pagePath.startsWith('/de/themen/')
                ? { '@type': 'CollectionPage', '@id': `${canonical}#page`, name: schemaTitle, description, url: canonical, image, inLanguage: language, isPartOf: { '@id': `${siteUrl}/#website` } }
                : { '@type': 'WebPage', '@id': `${canonical}#page`, name: schemaTitle, description, url: canonical, image, inLanguage: language, isPartOf: { '@id': `${siteUrl}/#website` } };

        const sections = pagePath.split('/').filter(Boolean);
        const sectionNames = isEnglish
          ? { en: 'Home', stories: 'Stories', periods: 'Periods', bikes: 'Bicycles', components: 'Components', about: 'About', privacy: 'Privacy', 'share-your-story': 'Share your story' }
          : { historier: 'Historier', perioder: 'Perioder', cykler: 'Cykler', komponenter: 'Komponenter', om: 'Om', privatliv: 'Privatliv', 'fortael-din-historie': 'Fortæl din historie' };
        const breadcrumbs = pagePath.startsWith('/de/') && sections.length > 1 ? {
          '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Startseite', item: `${siteUrl}/de/` },
            ...sections.slice(1).map((section, index, all) => ({
              '@type': 'ListItem', position: index + 2,
              name: index === all.length - 1 ? schemaTitle : ({ geschichten: 'Geschichten', epochen: 'Epochen', fahrraeder: 'Fahrräder', komponenten: 'Komponenten', themen: 'Themen' }[section] || section),
              item: `${siteUrl}/${sections.slice(0, index + 2).join('/')}/`,
            })),
          ],
        } : pagePath !== '/de/' && sections.length ? {
          '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: isEnglish ? 'Home' : 'Forside', item: `${siteUrl}${isEnglish ? '/en/' : '/'}` },
            ...sections.slice(isEnglish ? 1 : 0).map((section, index, all) => {
              const relativeSections = sections.slice(0, (isEnglish ? 1 : 0) + index + 1);
              const isLast = index === all.length - 1;
              return {
                '@type': 'ListItem', position: index + 2,
                name: isLast ? schemaTitle : (sectionNames[section] || section.replaceAll('-', ' ')),
                item: new URL(`/${relativeSections.join('/')}/`, `${siteUrl}/`).href,
              };
            }),
          ],
        } : null;
        const schema = {
          '@context': 'https://schema.org',
          '@graph': [
            mainEntity,
            ...(!isHome ? [website] : []),
            ...(breadcrumbs ? [breadcrumbs] : []),
            ...(isAbout ? [publisher, curator, collection] : []),
          ],
        };
        const structuredData = `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`;

        html = html.replace(/<title>.*?<\/title>/is, `${tags}${structuredData}<title>${pageTitle}</title>`);
        await writeFile(file, addAnalytics(html));
        sitemapUrls.push(canonical);
      }

      const xmlEscape = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.sort().map((url) => `  <url><loc>${xmlEscape(url)}</loc></url>`).join('\n')}\n</urlset>\n`;
      await writeFile(join(outputDir, 'sitemap.xml'), sitemap);
    },
  },
};

export default defineConfig({
  site: siteUrl,
  base: '',
  output: 'static',
  integrations: [socialMetadata],
});
