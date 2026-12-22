import { CartLinesUpdateEvent } from '@shopify/events';

/* Quick buying from the catalogue cards: the native cart adds the chosen variant and Horizon redraws its drawer.
   Without JavaScript the same form still posts to the cart. */
document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches('[data-kc-compra]')) return;
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  if (button.getAttribute('aria-disabled') === 'true') return;

  const say = form.querySelector('[data-say]');
  const choice = form.elements.id;
  const id = choice.value;
  const quantity = Math.max(1, Math.min(50, Number.parseInt(form.elements.quantity.value, 10) || 1));
  const sections = [...document.querySelectorAll('cart-items-component')].map((el) => el.dataset.sectionId).filter(Boolean);
  const pending = CartLinesUpdateEvent.createPromise();

  button.setAttribute('aria-disabled', 'true');
  say.textContent = '';
  form.dispatchEvent(new CartLinesUpdateEvent({ action: 'add', context: 'product', lines: [{ merchandiseId: id, quantity }], promise: pending.promise }));

  try {
    const response = await fetch(Theme.routes.cart_add_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: [{ id: Number(id), quantity }], sections: sections.join(','), sections_url: location.pathname }),
    });
    const added = await response.json();
    if (!response.ok || added.status) throw new Error(added.description || added.message || form.dataset.error);
    const cart = await (await fetch(`${Theme.routes.cart_url}.js`, { headers: { Accept: 'application/json' } })).json();
    pending.resolve({
      cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart),
      detail: { sections: added.sections ?? undefined, items: cart.items, itemCount: cart.item_count, source: 'kohi-catalogo', didError: false },
    });
    say.textContent = `${form.dataset.name}, ${choice.selectedOptions[0].textContent.split(',')[0]}: ya está en tu carrito.`;
    form.elements.quantity.value = 1;
  } catch (error) {
    pending.reject(error);
    say.textContent = error instanceof TypeError || error instanceof SyntaxError ? form.dataset.error : error.message;
  } finally {
    button.removeAttribute('aria-disabled');
  }
});
