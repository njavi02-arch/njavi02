/* The cart takes up to 5 kg of Matcha Premium between all its formats. Shopify caps it too, but near the limit it
   makes room by dropping the small formats without a word. Every way of adding or changing goes through fetch,
   so this asks first and answers like Shopify does, with a sentence the theme already knows how to show. */
(() => {
  const data = document.querySelector('[data-kc-tope]');
  if (!data || window.kohiTope) return;
  window.kohiTope = true;
  const { limit, formats } = JSON.parse(data.textContent);
  const native = window.fetch.bind(window);
  const kilos = (grams) => (grams >= 1000 ? `${new Intl.NumberFormat('es-ES').format(grams / 1000)} kg` : `${grams} g`);
  const gramsOf = (id) => formats[String(id)] || 0;
  const full = (left) => {
    const message = left > 0
      ? `Cada cesta admite hasta ${kilos(limit)} de Matcha Premium. Todavía puedes añadir ${kilos(left)}.`
      : `Tu cesta ya tiene ${kilos(limit)} de Matcha Premium, el máximo por pedido.`;
    return new Response(JSON.stringify({ status: 422, message, description: message, errors: message }), { status: 422, headers: { 'Content-Type': 'application/json' } });
  };
  const read = (body) => {
    if (typeof body === 'string') {
      try { return JSON.parse(body); } catch (error) { return Object.fromEntries(new URLSearchParams(body)); }
    }
    return body instanceof FormData || body instanceof URLSearchParams ? Object.fromEntries(body) : null;
  };

  window.fetch = async (input, options = {}) => {
    const url = typeof input === 'string' ? input : input?.url || String(input);
    const action = url.match(/\/cart\/(add|change)(?:\.js)?(?:\?|$)/)?.[1];
    const sent = action && read(options.body);
    if (!sent) return native(input, options);
    try {
      const wanted = (sent.items || [sent]).map((item) => ({ ...item, q: Number(item.quantity ?? 1) }));
      if (action === 'add' && !wanted.some((item) => gramsOf(item.id))) return native(input, options);
      const cart = await (await native(`${window.Shopify?.routes?.root || '/'}cart.js`, { headers: { Accept: 'application/json' } })).json();
      const total = cart.items.reduce((sum, line) => sum + gramsOf(line.variant_id) * line.quantity, 0);
      let next = total;
      if (action === 'add') {
        next += wanted.reduce((sum, item) => sum + gramsOf(item.id) * item.q, 0);
      } else {
        const line = sent.line ? cart.items[Number(sent.line) - 1] : cart.items.find((item) => item.key === sent.id || String(item.variant_id) === String(sent.id));
        if (line) next += gramsOf(line.variant_id) * (wanted[0].q - line.quantity);
      }
      if (next > limit && next > total) return full(limit - total);
    } catch (error) { /* If the cart cannot be read, Shopify keeps the last word. */ }
    return native(input, options);
  };
})();
