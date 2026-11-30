(() => {
  const input = document.querySelector('#story-images');
  const summary = document.querySelector('#file-summary');
  const form = document.querySelector('.reader-story-form');
  const status = document.querySelector('#form-status');
  if (!(input instanceof HTMLInputElement) || !(summary instanceof HTMLElement) || !(form instanceof HTMLFormElement) || !(status instanceof HTMLElement)) return;

  const showStatus = (heading, text) => {
    const strong = document.createElement('strong');
    strong.textContent = heading;
    status.replaceChildren(strong, document.createTextNode(' ' + text));
  };
  form.addEventListener('invalid', event => {
    const field = event.target;
    if (!('validity' in field) || !('setCustomValidity' in field)) return;
    field.setCustomValidity('');
    if (field.validity.valueMissing) field.setCustomValidity(field.type === 'checkbox' ? 'Bitte bestätige diese Einwilligung.' : field.tagName === 'SELECT' ? 'Bitte wähle eine Option.' : 'Bitte fülle dieses Feld aus.');
    else if (field.validity.typeMismatch && field.type === 'email') field.setCustomValidity('Bitte gib eine gültige E-Mail-Adresse ein.');
    else if (field.validity.tooShort) field.setCustomValidity(`Bitte gib mindestens ${field.minLength} Zeichen ein.`);
    else if (field.validity.tooLong) field.setCustomValidity(`Bitte gib höchstens ${field.maxLength} Zeichen ein.`);
  }, true);
  const clearValidity = event => event.target.setCustomValidity?.('');
  form.addEventListener('input', clearValidity);
  form.addEventListener('change', clearValidity);

  input.addEventListener('change', () => {
    const files = Array.from(input.files ?? []);
    if (files.length > 8 || files.some(file => file.size > 10 * 1024 * 1024)) {
      input.value = '';
      summary.textContent = files.length > 8 ? 'Bitte wähle höchstens acht Bilder.' : 'Mindestens ein Bild ist größer als 10 MB.';
      return;
    }
    summary.textContent = files.length ? `${files.length} ${files.length === 1 ? 'Bild ausgewählt' : 'Bilder ausgewählt'}.` : 'Keine Bilder ausgewählt.';
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const endpoint = form.dataset.submissionUrl;
    const button = form.querySelector('button[type="submit"]');
    if (!endpoint || !(button instanceof HTMLButtonElement)) return;
    button.disabled = true;
    showStatus('Die Geschichte wird gesendet …', 'Bitte warte, während Text und Bilder sicher übertragen werden.');
    try {
      const response = await fetch(endpoint, { method: 'POST', body: new FormData(form) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = response.status === 413 ? 'Die Einsendung ist zu groß. Bitte prüfe die Bildgrößen.' : response.status === 429 ? 'Es gab zu viele Versuche. Bitte versuche es später erneut.' : response.status === 400 || response.status === 422 ? 'Bitte prüfe deine Angaben und versuche es erneut.' : 'Bitte versuche es später erneut.';
        showStatus('Die Geschichte wurde nicht gesendet.', message);
        button.disabled = false;
        return;
      }
      form.reset();
      summary.textContent = 'Keine Bilder ausgewählt.';
      const reference = typeof result.id === 'string' || typeof result.id === 'number' ? ` unter der Nummer ${result.id}` : '';
      showStatus('Vielen Dank für deine Geschichte.', `Sie ist${reference} eingegangen. Wir melden uns, falls Angaben fehlen.`);
    } catch {
      showStatus('Die Geschichte wurde nicht gesendet.', 'Bitte versuche es später erneut.');
      button.disabled = false;
    }
  });
})();
