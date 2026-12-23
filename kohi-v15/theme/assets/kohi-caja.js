/* Buying box of Matcha Premium (snippets/kohi-caja.liquid): the chosen format writes the price, the state, the most that
   can be taken and the bar at the foot of a phone. Buying itself is assets/kohi-compra-rapida.js. In the private preview,
   while no format can be sold, the box feeds the rehearsal cart so the whole path can still be walked. */
(() => {
  if (window.kohiCaja) return;
  window.kohiCaja = true;
  const trial = () => document.querySelector('[data-kc-prueba] script[data-catalogo]');
  const words = { agotado: 'Agotado por ahora. Prueba otro formato.', cerrado: 'La venta online todavía no está abierta.' };

  for (const box of document.querySelectorAll('[data-kc-caja]')) {
    const form = box.querySelector('form');
    const at = (name) => box.querySelector(`[${name}]`);
    const bar = at('data-kc-fija');
    const add = at('data-principal');
    const rehearsal = box.dataset.abiertos === '0' && trial();
    let past = false;

    const draw = () => {
      const now = form.querySelector('[name="id"]:checked');
      if (!now) return;
      const { size, state, final, full, code, most, cups, ship, url } = now.dataset;
      const open = state === 'abierto' || Boolean(rehearsal);
      const none = box.dataset.abiertos === '0' && !rehearsal;
      at('data-precio').textContent = final;
      at('data-antes').hidden = !full;
      at('data-antes').textContent = full ? `En tienda ${full}` : '';
      at('data-oferta').hidden = !code;
      at('data-oferta').textContent = code ? `Precio con el código ${code}, en tu primera compra. Se aplica solo.` : '';
      at('data-tazas').textContent = cups;
      at('data-envio').textContent = ship;
      const said = at('data-estado');
      said.toggleAttribute('data-ok', open);
      said.textContent = rehearsal ? 'Ensayo privado: puedes llenar el carrito, sin pagar.' : open ? 'Disponible' : words[state];
      for (const piece of box.querySelectorAll('[data-solo-abierto]')) piece.hidden = !open;
      at('data-pagar').hidden = !open || Boolean(rehearsal);
      at('data-solo-cerrado').hidden = !none;
      at('data-ficha-url').hidden = !url;
      if (url) at('data-ficha-url').href = url;
      form.dataset.code = code;
      form.dataset.name = `Matcha Premium de ${size}`;
      form.elements.quantity.max = most;
      if (Number(form.elements.quantity.value) > Number(most)) form.elements.quantity.value = most;
      at('data-fija-formato').textContent = `Matcha Premium · ${size}`;
      at('data-fija-precio').textContent = final;
      bar.inert = !(past && open);
    };
    form.addEventListener('change', (event) => { if (event.target.name === 'id') { at('data-say').textContent = ''; draw(); } });
    at('data-fija-anadir').addEventListener('click', () => add.click());

    /* The rehearsal goes first, so the real cart is never asked for something that Shopify would refuse. */
    if (rehearsal) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const grams = Number(form.querySelector('[name="id"]:checked').dataset.g);
        const tea = JSON.parse(trial().textContent).find((item) => item.h === 'matcha-premium');
        const jar = tea?.v.find((variant) => variant.g === grams);
        if (jar) document.dispatchEvent(new CustomEvent('kohi:probar', { detail: [{ h: tea.h, id: jar.id, q: Number(form.elements.quantity.value) || 1 }] }));
      });
    }
    /* The bar comes when the main button has gone up out of sight, and leaves before the foot of the page. */
    const foot = document.querySelector('footer');
    /* On the page made for buying, the bar is there from the start: price and button without scrolling. */
    const always = box.hasAttribute('data-siempre');
    let low = false;
    new IntersectionObserver(([entry]) => { past = !entry.isIntersecting && (always || entry.boundingClientRect.top < 0) && !low; draw(); }, { threshold: 0 }).observe(add);
    if (foot) new IntersectionObserver(([entry]) => { low = entry.isIntersecting; if (low) past = false; else past = always || add.getBoundingClientRect().bottom < 0; draw(); }).observe(foot);
    draw();
  }
})();
