/* Catalogue and page of a tea. The page: price, price per kilo, cups and total follow the format and the quantity.
   The catalogue: the chips show one family at a time and keep it in the address, so it can be shared. */
(() => {
  const page = document.querySelector('[data-kv]');
  if (page) {
    const euros = (cents) => `${(cents / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0€`;
    const amount = page.querySelector('[name="quantity"]');
    const write = () => {
      const size = page.querySelector('[data-formato]:checked');
      if (!size) return;
      const many = Math.max(1, Math.min(Number(amount.max), Number.parseInt(amount.value, 10) || 1));
      const { cents, kilo, tazas, envase, modo } = size.dataset;
      /* A format we have and one we order can share the page: the state, the terms, the button and the note of the line follow the choice. */
      if (modo) {
        for (const part of page.querySelectorAll('[data-solo]')) part.hidden = part.dataset.solo !== modo;
        const note = page.querySelector('[data-nota]');
        if (note) note.disabled = modo !== 'pedido';
      }
      page.querySelector('[data-precio]').textContent = euros(Number(cents));
      page.querySelector('[data-detalle]').textContent = `${envase[0].toUpperCase()}${envase.slice(1)}, ${kilo}\u00a0€/kg. IVA incluido.`;
      const cups = Number(tazas) * many;
      page.querySelector('[data-total]').textContent = [many > 1 ? `Total: ${euros(Number(cents) * many)}` : '', cups ? `${page.dataset.vasos === 'vasos' ? 'unos' : 'unas'} ${cups.toLocaleString('es-ES')} ${page.dataset.vasos}` : ''].filter(Boolean).join(', ').replace(/^u/, 'U');
    };
    page.addEventListener('click', (event) => {
      const step = event.target.closest('[data-step]');
      if (!step) return;
      if (!step.closest('[data-kc-compra]')) amount.value = Math.max(1, Math.min(Number(amount.max), (Number.parseInt(amount.value, 10) || 1) + Number(step.dataset.step)));
      setTimeout(write);
    });
    page.addEventListener('input', write);
    amount.addEventListener('change', () => { amount.value = Math.max(1, Math.min(Number(amount.max), Number.parseInt(amount.value, 10) || 1)); write(); });
    write();
  }

  const shop = document.querySelector('[data-kv-tienda]');
  const chips = shop ? [...shop.querySelectorAll('[data-filtro]')] : [];
  if (!chips.length) return;
  const cards = [...shop.querySelectorAll('[data-familias]')];
  const list = shop.querySelector('.kq-list > ul');
  const say = shop.querySelector('[data-cuantos]');
  const show = (name, keep) => {
    let total = 0;
    for (const card of cards) {
      const on = !name || (name === 'disponible' ? card.dataset.estado === 'venta' : name === 'bajo-pedido' ? card.dataset.estado === 'pedido' : card.dataset.familias.split(' ').includes(name));
      card.hidden = !on;
      if (on) total += 1;
    }
    list.dataset.cuantas = total;
    shop.querySelector('[data-vacio]').hidden = total > 0;
    for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset.filtro === name));
    say.textContent = `${total} ${total === 1 ? 'producto' : 'productos'}`;
    if (keep) history.replaceState(null, '', name ? `#familia-${name}` : location.pathname + location.search);
  };
  const read = () => {
    const name = location.hash.replace(/^#familia-/, '');
    const chip = chips.find((item) => item.dataset.filtro && item.dataset.filtro === (name === 'lattes' ? 'matcha-lattes-flavours' : name));
    if (chip) { show(chip.dataset.filtro); chip.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  };
  shop.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-filtro]');
    if (chip) show(chip.getAttribute('aria-pressed') === 'true' ? '' : chip.dataset.filtro, true);
  });
  window.addEventListener('hashchange', read);
  read();
})();
