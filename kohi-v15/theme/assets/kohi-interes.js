/* Picker of launches (snippets/kohi-interes.liquid): turns the ticks into tags and refuses an empty choice. */
(() => {
  const KEY = 'kohi-avisos-correo';
  for (const box of document.querySelectorAll('[data-ki]')) {
    const form = box.querySelector('[data-ki-form]');
    const tags = box.querySelector('[data-ki-tags]');
    const none = box.querySelector('[data-ki-none]');
    const news = box.querySelector('[data-ki-news]');
    const chosen = () => [...box.querySelectorAll('[data-ki-uno]:checked')].map((input) => input.value);
    const write = () => {
      tags.value = [tags.dataset.kiBase, ...chosen().map((name) => `aviso-${name}`), news.checked ? 'newsletter' : 'solo-avisos'].join(',');
      if (chosen().length) none.hidden = true;
    };
    form.addEventListener('change', write);
    form.addEventListener('submit', (event) => {
      write();
      if (!chosen().length) {
        event.preventDefault();
        none.hidden = false;
        box.querySelector('[data-ki-uno]').focus();
        return;
      }
      try { sessionStorage.setItem('kohi-interes', JSON.stringify(chosen())); } catch (error) { /* private window */ }
    });
    /* A button "Avísame" elsewhere can then tell that this email was already left. */
    const ok = box.querySelector('[data-ki-ok]');
    if (ok) {
      ok.focus();
      try {
        const names = (JSON.parse(sessionStorage.getItem('kohi-interes')) || []).map((name) => `kohi-cha-${name}`);
        localStorage.setItem(KEY, JSON.stringify([...new Set([...(JSON.parse(localStorage.getItem(KEY)) || []), ...names])]));
      } catch (error) { /* private window */ }
    }
  }
})();
