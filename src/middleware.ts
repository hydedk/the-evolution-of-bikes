import { defineMiddleware } from 'astro:middleware';
import { addAnalytics } from '../scripts/analytics.mjs';

const submissionUrl = import.meta.env.PUBLIC_STORY_SUBMISSION_URL
  ?? 'https://fmxiyfhncvhnwzwipnxu.supabase.co/functions/v1/submit-reader-story';
const commentsUrl = import.meta.env.PUBLIC_STORY_COMMENTS_URL
  ?? 'https://fmxiyfhncvhnwzwipnxu.supabase.co/functions/v1/public-story-comments';
const anonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '';

const commentSection = (base: string, canonicalUrl: string, german = false, english = false) => `
<section class="story-comments" aria-labelledby="story-comments-title" data-story-comments data-language="${english ? 'en' : german ? 'de' : 'da'}" data-submission-url="${submissionUrl}" data-comments-url="${commentsUrl}" data-anon-key="${anonKey}" data-canonical-url="${canonicalUrl}">
  <div class="story-comments-copy">
    <p class="section-label">${english ? 'Comments and memories' : german ? 'Kommentare und Erinnerungen' : 'Kommentarer og erindringer'}</p>
    <h2 id="story-comments-title">${english ? 'Would you like to add something?' : german ? 'Möchtest du etwas ergänzen?' : 'Har du noget at tilføje?'}</h2>
    <p>${english ? 'A correction, a detail or a memory can improve the story. Contributions are read and approved before they may appear on the website.' : german ? 'Eine Korrektur, ein Detail oder eine Erinnerung kann die Geschichte verbessern. Beiträge werden gelesen und freigegeben, bevor sie gegebenenfalls auf der Website erscheinen.' : 'En rettelse, en detalje eller en erindring kan gøre historien bedre. Bidrag bliver læst og godkendt, før de eventuelt vises på siden.'}</p>
    <div class="published-comments" aria-live="polite">
      <p class="published-comments-status">${english ? 'Loading readers’ comments …' : german ? 'Leserkommentare werden geladen …' : 'Henter læsernes kommentarer …'}</p>
      <div class="published-comments-list"></div>
    </div>
  </div>
  <form class="story-comment-form" aria-describedby="story-comment-note story-comment-status">
    <label class="form-honeypot" aria-hidden="true">${english || german ? 'Website' : 'Hjemmeside'}<input name="website" tabindex="-1" autocomplete="off" /></label>
    <input name="title" type="hidden" />
    <input name="place" type="hidden" />
    <input name="submission_type" type="hidden" value="comment" />
    <input name="period" type="hidden" value="Kommentar til en historie" />
    <input name="credit" type="hidden" value="name" />
    <input name="rights_confirmed" type="hidden" value="yes" />
    <input name="editorial_consent" type="hidden" value="yes" />
    <div class="story-comment-fields">
      <label>${english ? 'Name <span>required</span>' : german ? 'Name <span>erforderlich</span>' : 'Navn <span>påkrævet</span>'}<input name="name" required maxlength="160" autocomplete="name" /></label>
      <label>${english ? 'Email <span>required</span>' : german ? 'E-Mail <span>erforderlich</span>' : 'E-mail <span>påkrævet</span>'}<input name="email" type="email" required maxlength="320" autocomplete="email" /></label>
    </div>
    <label>${english ? 'Your contribution <span>required</span>' : german ? 'Dein Beitrag <span>erforderlich</span>' : 'Dit bidrag <span>påkrævet</span>'}<textarea name="story" required minlength="20" maxlength="4000" rows="6" placeholder="${english ? 'Write your comment, correction or memory here.' : german ? 'Schreibe hier deinen Kommentar, deine Korrektur oder deine Erinnerung.' : 'Skriv din kommentar, rettelse eller erindring her.'}"></textarea></label>
    <label class="story-comment-consent"><input name="privacy_consent" value="yes" type="checkbox" required /><span>${english ? 'I have the right to share this text and agree that The Evolution of Bikes may review, edit and publish my contribution. My name, email address and text are handled as described in the' : german ? 'Ich bin berechtigt, den Text zu teilen, und stimme zu, dass The Evolution of Bikes den Beitrag prüfen, bearbeiten und gegebenenfalls veröffentlichen darf. Name, E-Mail-Adresse und Text werden wie in der' : 'Jeg har ret til at dele teksten og accepterer, at The Evolution of Bikes må gennemgå, redigere og eventuelt offentliggøre bidraget. Navn, e-mail og tekst behandles som beskrevet i'} <a href="${base}${english ? '/en/privacy/' : german ? '/de/datenschutz/' : '/privatliv/'}" hreflang="${english ? 'en' : german ? 'de' : 'da'}">${english ? 'privacy policy' : german ? 'Datenschutzerklärung' : 'privatlivspolitikken'}</a>${english ? '. My email address will never be displayed.' : german ? ' beschrieben verarbeitet. Meine E-Mail-Adresse wird niemals angezeigt.' : '. Min e-mailadresse bliver aldrig vist.'}</span></label>
    <p id="story-comment-note" class="story-comment-note">${english ? 'Comments are not published automatically. The editors may shorten or edit a contribution and will contact you about substantial changes.' : german ? 'Kommentare werden nicht automatisch veröffentlicht. Die Redaktion kann einen Beitrag kürzen oder sprachlich bearbeiten und meldet sich bei größeren Änderungen bei dir.' : 'Kommentarer offentliggøres ikke automatisk. Redaktionen kan forkorte eller sprogligt tilpasse et bidrag og kontakter dig ved større ændringer.'}</p>
    <p id="story-comment-status" class="story-comment-status" role="status" aria-live="polite" hidden></p>
    <button type="submit">${english ? 'Send for approval' : german ? 'Zur Freigabe senden' : 'Send til godkendelse'} <span aria-hidden="true">→</span></button>
  </form>
</section>`;

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const pathname = context.url.pathname;
  const marker = '/historier/';
  const markerIndex = pathname.indexOf(marker);
  const isStoryPage = markerIndex >= 0 && /^\/[^/]+\/$/.test(pathname.slice(markerIndex + marker.length - 1));

  if (!response.headers.get('content-type')?.includes('text/html')) return response;

  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const canonicalUrl = `https://teob.dk${pathname}`;
  const html = await response.text();
  const isUnpublishedStory = html.includes('data-unpublished-story');
  const isGermanStory = /^\/de\/geschichten\/[^/]+\/$/.test(pathname.slice(base.length)) && html.includes('data-german-story');
  const isInlineEnglishStory = /^\/en\/stories\/[^/]+\/$/.test(pathname.slice(base.length)) && html.includes('data-inline-story');
  const shouldAddComments = (isStoryPage || isGermanStory || isInlineEnglishStory) && !isUnpublishedStory;
  const commentCanonicalUrl = isGermanStory ? canonicalUrl.replace('/de/geschichten/', '/historier/') : isInlineEnglishStory ? canonicalUrl.replace('/en/stories/', '/historier/') : canonicalUrl;
  const scripts = `<script src="${base}/scripts/story-comments.js" defer></script>`;
  const withComments = shouldAddComments ? html.replace('</main>', `${commentSection(base, commentCanonicalUrl, isGermanStory, isInlineEnglishStory)}</main>`) : html;
  const withScripts = shouldAddComments ? withComments.replace('</body>', `${scripts}</body>`) : withComments;
  const body = pathname.startsWith(`${base}/admin/`) ? withScripts : addAnalytics(withScripts, base);

  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
});
