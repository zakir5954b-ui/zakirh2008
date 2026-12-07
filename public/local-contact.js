// This recovered frontend has no connection to the original contact backend.
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches('[data-contact-form]')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  form.dataset.state = 'error';
  const message = form.querySelector('[data-contact-message]');
  if (message) message.textContent = 'Local preview only. Your message was not sent.';
  const fallback = form.querySelector('[data-contact-fallback]');
  if (fallback) fallback.hidden = true;
}, true);
