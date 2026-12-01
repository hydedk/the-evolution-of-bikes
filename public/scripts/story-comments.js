(() => {
  const section = document.querySelector('[data-story-comments]');
  const form = section?.querySelector('.story-comment-form');
  const status = section?.querySelector('.story-comment-status');
  if (!(section instanceof HTMLElement) || !(form instanceof HTMLFormElement) || !(status instanceof HTMLElement)) return;

  const german = section.dataset.language === 'de';
  const english = section.dataset.language === 'en';
  const copy = english ? {
    titlePrefix: 'Comment on:', locale: 'en-GB', anonymous: 'Anonymous reader',
    empty: 'There are no published comments on this story yet.',
    loadError: 'The comments cannot be loaded right now.',
    sending: 'Sending your contribution …', sendError: 'Your contribution could not be sent.',
    received: 'Thank you. Your contribution has been received and will be reviewed before it may appear on the website.',
    retry: 'Your contribution could not be sent. Please try again later.',
  } : german ? {
    titlePrefix: 'Kommentar zu:', locale: 'de-DE', anonymous: 'Anonymer Leser',
    empty: 'Zu dieser Geschichte gibt es noch keine veröffentlichten Kommentare.',
    loadError: 'Die Kommentare können gerade nicht geladen werden.',
    sending: 'Dein Beitrag wird gesendet …',
    sendError: 'Dein Beitrag konnte nicht gesendet werden.',
    received: 'Vielen Dank. Dein Beitrag ist angekommen und wird gelesen, bevor er gegebenenfalls auf der Website erscheint.',
    retry: 'Dein Beitrag konnte nicht gesendet werden. Bitte versuche es später erneut.',
  } : {
    titlePrefix: 'Kommentar til:', locale: 'da-DK', anonymous: 'Anonym læser',
    empty: 'Der er endnu ingen offentliggjorte kommentarer til historien.',
    loadError: 'Kommentarerne kunne ikke hentes lige nu.',
    sending: 'Sender dit bidrag …', sendError: 'Bidraget kunne ikke sendes.',
    received: 'Tak. Dit bidrag er modtaget og bliver læst, før det eventuelt vises på siden.',
    retry: 'Bidraget kunne ikke sendes. Prøv igen senere.',
  };
  const title = form.elements.namedItem('title');
  const place = form.elements.namedItem('place');
  if (title instanceof HTMLInputElement) title.value = `${copy.titlePrefix} ${document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || document.title}`.slice(0, 140);

  const commentsStatus = section.querySelector('.published-comments-status');
  const commentsList = section.querySelector('.published-comments-list');
  const commentsEndpoint = section.dataset.commentsUrl;
  const anonKey = section.dataset.anonKey;
  const canonicalUrl = section.dataset.canonicalUrl || `${window.location.origin}${window.location.pathname}`;
  if (place instanceof HTMLInputElement) place.value = (german || english ? canonicalUrl : window.location.href).slice(0, 160);

  const loadComments = async () => {
    if (!(commentsStatus instanceof HTMLElement) || !(commentsList instanceof HTMLElement) || !commentsEndpoint) return;
    try {
      const endpoint = new URL(commentsEndpoint);
      endpoint.searchParams.set('url', canonicalUrl);
      const response = await fetch(endpoint, {
        headers: anonKey ? { apikey: anonKey, authorization: `Bearer ${anonKey}` } : {},
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || copy.loadError);
      const comments = Array.isArray(result.comments) ? result.comments : [];
      commentsList.replaceChildren();
      if (!comments.length) {
        commentsStatus.textContent = copy.empty;
        return;
      }
      commentsStatus.hidden = true;
      comments.forEach((comment) => {
        const article = document.createElement('article');
        const text = document.createElement('p');
        const footer = document.createElement('footer');
        const name = document.createElement('strong');
        const date = document.createElement('time');
        text.textContent = String(comment.text || '');
        name.textContent = String(comment.name || copy.anonymous);
        date.dateTime = String(comment.published_at || '');
        date.textContent = comment.published_at
          ? new Intl.DateTimeFormat(copy.locale, { dateStyle: 'long' }).format(new Date(comment.published_at))
          : '';
        footer.append(name);
        if (date.textContent) footer.append(' · ', date);
        article.append(text, footer);
        commentsList.append(article);
      });
    } catch {
      commentsStatus.textContent = copy.loadError;
    }
  };

  loadComments();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const endpoint = section.dataset.submissionUrl;
    if (!(button instanceof HTMLButtonElement) || !endpoint) return;

    button.disabled = true;
    status.hidden = false;
    status.textContent = copy.sending;

    try {
      const response = await fetch(endpoint, { method: 'POST', body: new FormData(form) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(german ? copy.sendError : result.error || copy.sendError);
      form.reset();
      status.textContent = copy.received;
    } catch (error) {
      status.textContent = german ? copy.retry : error instanceof Error ? error.message : copy.retry;
      button.disabled = false;
    }
  });
})();
