import { CartLinesUpdateEvent } from '@shopify/events';

/* Adds a cart recommendation through the native cart, then lets Horizon redraw it. */
document.addEventListener('click', async (event) => {
  const button = event.target instanceof Element ? event.target.closest('[data-kc-add]') : null;
  if (!(button instanceof HTMLButtonElement) || button.getAttribute('aria-disabled') === 'true') return;

  const label = button.textContent;
  const message = button.closest('.kc-rec')?.querySelector('.kc-rec__msg');
  const id = button.dataset.kcAdd;
  const sections = [...document.querySelectorAll('cart-items-component')].map((el) => el.dataset.sectionId).filter(Boolean);
  const pending = CartLinesUpdateEvent.createPromise();

  button.setAttribute('aria-disabled', 'true');
  button.textContent = button.dataset.busy;
  if (message) message.textContent = '';
  button.dispatchEvent(
    new CartLinesUpdateEvent({
      action: 'add',
      context: 'cart',
      lines: [{ merchandiseId: id, quantity: 1 }],
      promise: pending.promise,
    })
  );

  try {
    const response = await fetch(Theme.routes.cart_add_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: [{ id: Number(id), quantity: 1 }], sections: sections.join(','), sections_url: location.pathname }),
    });
    const added = await response.json();
    if (!response.ok || added.status) throw new Error(added.description || added.message || button.dataset.error);
    const cart = await (await fetch(`${Theme.routes.cart_url}.js`, { headers: { Accept: 'application/json' } })).json();
    pending.resolve({
      cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart),
      detail: { sections: added.sections ?? undefined, items: cart.items, itemCount: cart.item_count, source: 'kohi-cart-rec', didError: false },
    });
  } catch (error) {
    pending.reject(error);
    if (message) message.textContent = error instanceof TypeError || error instanceof SyntaxError ? button.dataset.error : error.message;
  } finally {
    button.removeAttribute('aria-disabled');
    button.textContent = label;
  }
});

/* The chosen format is the one the button adds. */
document.addEventListener('change', (event) => {
  if (!(event.target instanceof HTMLSelectElement) || !event.target.matches('[data-kc-pick]')) return;
  const button = event.target.closest('.kc-rec')?.querySelector('[data-kc-add]');
  if (button) button.dataset.kcAdd = event.target.value;
});
