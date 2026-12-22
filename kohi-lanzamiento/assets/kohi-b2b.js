/* Professional request: shows the fields of each need. The form works without this file. */
(() => {
  const form = document.querySelector('[data-kb-form]');
  if (!form) return;
  const need = form.querySelector('[data-kb-need]');
  const draw = () => {
    const now = need.selectedOptions[0].dataset.kcIntent;
    for (const part of form.querySelectorAll('[data-kb-only]')) {
      const on = part.dataset.kbOnly === now;
      part.hidden = !on;
      for (const field of part.querySelectorAll('input')) field.disabled = !on;
    }
  };
  need.addEventListener('change', draw);
  /* The guide of the home hands over what the business has answered. */
  const given = new URLSearchParams(location.search);
  const choose = (attribute, value) => {
    const option = value && [...form.querySelectorAll(`option[${attribute}]`)].find((entry) => entry.getAttribute(attribute) === value);
    if (option) option.parentElement.value = option.value;
  };
  choose('data-kc-sector', given.get('sector'));
  choose('data-kc-size', given.get('formato'));
  if (Number(given.get('kg')) > 0) form.querySelector('[data-kc-volume]').value = String(Math.round(Number(given.get('kg')) * 10) / 10);
  draw();
  /* Shopify returns to the page after sending and may drop the view of the address (see assets/kohi-medida.js). */
  form.addEventListener('submit', () => {
    try { sessionStorage.setItem('kohi-b2b', location.pathname + location.search); } catch (error) { /* A private window may refuse it: the message then shows only if the address was kept. */ }
    document.dispatchEvent(new CustomEvent('kohi:medida', { detail: { name: 'solicitud_profesional', data: { necesita: need.selectedOptions[0].dataset.kcIntent, sector: form.elements['contact[Sector]'].selectedOptions[0].dataset.kcSector || '' } } }));
  });
  document.querySelector('[data-kb-ok]')?.focus();
})();
