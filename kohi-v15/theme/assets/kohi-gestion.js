/* After-sales form: shows only the fields each request needs and accepts ?tipo=&pedido= from the customer area. */
(() => {
  const KEY = 'kohi-gestion';
  for (const root of document.querySelectorAll('[data-kohi-gestion]')) {
    const form = root.querySelector('form[data-kg-form]');
    if (!form) continue;

    const done = form.querySelector('[data-kg-done]');
    if (done) {
      let sent = null;
      try { sent = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (error) { /* The general text is enough. */ }
      if (sent) done.querySelector('[data-kg-receipt]').textContent = [sent.type, sent.order, new Date(sent.at).toLocaleString(document.documentElement.lang || 'es')].join(' · ');
      done.focus();
      continue;
    }

    const type = form.querySelector('[data-kg-type]');
    const asks = new URLSearchParams(location.search);
    const wanted = type.querySelector(`option[data-kg="${CSS.escape(asks.get('tipo') || '')}"]`);
    if (wanted) wanted.selected = true;
    const order = (asks.get('pedido') || '').replace(/[^0-9]/g, '').slice(0, 12);
    if (order) form.querySelector('#kg-order').value = `#${order}`;

    const picked = (select) => select.selectedOptions[0]?.dataset.kg;
    const refresh = () => {
      const now = [picked(type), picked(form.querySelector('[data-kg-as]'))];
      if (now[0] === 'devolver') now.push(picked(form.querySelector('[data-kg-pack]')));
      for (const part of form.querySelectorAll('[data-kg-show]')) {
        part.hidden = !part.dataset.kgShow.split(' ').some((name) => now.includes(name)) || (part.dataset.kgHide ? now.includes(part.dataset.kgHide) : false);
        /* A hidden field must not reach the mailbox with a value nobody chose. */
        for (const field of part.querySelectorAll('select')) field.disabled = part.hidden;
      }
    };
    form.addEventListener('change', refresh);
    window.addEventListener('pageshow', refresh);
    refresh();

    form.addEventListener('submit', () => {
      try { sessionStorage.setItem(KEY, JSON.stringify({ type: type.selectedOptions[0].textContent.trim(), order: form.querySelector('#kg-order').value.trim(), at: Date.now() })); } catch (error) { /* Private mode: no receipt line. */ }
    });
    if (wanted || order) document.getElementById('solicitud')?.scrollIntoView();
  }
})();
