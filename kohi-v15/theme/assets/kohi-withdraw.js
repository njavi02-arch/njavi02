/* Online withdrawal: details, express confirmation and a receipt the customer can keep. */
(() => {
  const KEY = 'kc-withdraw';
  const FIELDS = ['name', 'order', 'email', 'items'];

  const recall = () => {
    try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (error) { return null; }
  };

  const setupForm = (root) => {
    const form = root.querySelector('form');
    const details = form?.querySelector('[data-step="details"]');
    if (!details) return;
    const confirm = form.querySelector('[data-step="confirm"]');
    const next = form.querySelector('[data-next]');
    const back = form.querySelector('[data-back]');
    const send = form.querySelector('[data-send]');
    const field = (name) => form.querySelector(`[data-field="${name}"]`);
    const saved = recall();
    if (saved && root.querySelector('[data-errors]')) {
      for (const name of FIELDS) if (!field(name).value) field(name).value = saved[name] || '';
    }

    const show = (step) => {
      details.hidden = step !== 'details';
      confirm.hidden = step !== 'confirm';
      form.querySelector('[data-review]').hidden = step !== 'confirm';
      const heading = (step === 'confirm' ? confirm : details).querySelector('h2');
      heading.tabIndex = -1;
      return heading;
    };
    next.hidden = false;
    back.hidden = false;
    show('details');

    const review = () => {
      for (const name of FIELDS) field(name).value = field(name).value.trim();
      if (!form.reportValidity()) return;
      for (const name of FIELDS) {
        const line = form.querySelector(`[data-show="${name}"]`);
        line.textContent = field(name).value;
        line.parentElement.hidden = !field(name).value;
      }
      show('confirm').focus();
    };
    next.addEventListener('click', review);
    back.addEventListener('click', () => show('details').focus());
    details.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && event.target instanceof HTMLInputElement) { event.preventDefault(); review(); }
    });
    form.addEventListener('submit', (event) => {
      if (confirm.hidden) { event.preventDefault(); review(); return; }
      send.setAttribute('aria-disabled', 'true');
      const sent = new Date();
      form.querySelector('[data-sent]').value = sent.toISOString();
      const data = { sent: sent.toISOString() };
      for (const name of FIELDS) data[name] = field(name).value;
      try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (error) { /* The receipt falls back to its general text. */ }
    });
    /* Shopify stops the submit to run its spam check and then sends the form itself, without a second submit event.
       Only a second press of the button is refused here. If nothing has happened after a while, the button comes back. */
    send.addEventListener('click', (event) => {
      if (send.getAttribute('aria-disabled') === 'true') event.preventDefault();
      else setTimeout(() => send.removeAttribute('aria-disabled'), 15000);
    });
    window.addEventListener('pageshow', () => send.removeAttribute('aria-disabled'));
  };

  const setupReceipt = (root) => {
    const receipt = root.querySelector('[data-receipt]');
    if (!receipt) return;
    const data = recall();
    if (data) {
      for (const name of FIELDS) {
        const line = receipt.querySelector(`[data-show="${name}"]`);
        line.textContent = data[name] || '';
        line.parentElement.hidden = !data[name];
      }
    }
    receipt.focus();
    const lines = () => [...receipt.querySelectorAll('[data-line]')].filter((line) => !line.hidden).map((line) => line.innerText.replace(/\s*\n\s*/g, ': ').trim());
    const download = receipt.querySelector('[data-download]');
    download.hidden = false;
    download.addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob(['\ufeff', lines().join('\r\n\r\n')], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `justificante-desistimiento-${(data?.order || 'pedido').replace(/[^\w-]+/g, '') || 'pedido'}.txt`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    const print = receipt.querySelector('[data-print]');
    print.hidden = false;
    print.addEventListener('click', () => window.print());
  };

  for (const root of document.querySelectorAll('[data-kc-withdraw]')) { setupForm(root); setupReceipt(root); }
})();
