import { CartLinesUpdateEvent } from '@shopify/events';

/* Quick buying from the home, the catalogue and the formats: the native cart adds the chosen variant and Horizon redraws
   and opens its drawer. A price shown with a code takes that code to the cart, unless the shopper already has one.
   "Comprar ahora" adds the same product and goes on to Shopify's checkout with the whole cart.
   One press is one purchase: a form that is working ignores the next one. Without JavaScript it still posts to the cart. */
const OFFLINE = 'Parece que no tienes conexión. Tu carrito no ha cambiado: vuelve a pulsar cuando la recuperes.';
const SLOW = 'Está tardando demasiado. Mira tu carrito antes de volver a pulsar: puede que ya se haya añadido.';
const ask = async (url, body) => {
  const response = await fetch(url, {
    ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}),
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  const answer = await response.json();
  if (!response.ok || answer.status) throw Object.assign(new Error(answer.description || answer.message || ''), { shop: true });
  return answer;
};
const words = (error, usual) => {
  if (!navigator.onLine) return OFFLINE;
  if (error.name === 'TimeoutError' || error.name === 'AbortError') return SLOW;
  if (!error.shop || !error.message) return usual;
  if (/variant|variante/i.test(error.message)) return 'Este formato no está a la venta ahora mismo. Prueba otro o vuelve más tarde.';
  return error.message;
};
const withCode = async (code, extra = {}) => {
  let cart = await ask(`${Theme.routes.cart_url}.js`);
  if (code && !cart.discount_codes?.length) {
    try { cart = await ask(Theme.routes.cart_update_url, { discount: code, ...extra }); } catch (error) { /* The product is in the cart. The code can still be typed there or at checkout. */ }
  }
  return cart;
};
const toCheckout = () => { location.assign(`${window.Shopify?.routes?.root || '/'}checkout`); };

document.addEventListener('click', (event) => {
  const step = event.target instanceof Element && event.target.closest('[data-kc-compra] [data-step]');
  if (!step) return;
  const field = step.closest('form').elements.quantity;
  field.value = Math.max(1, Math.min(Number(field.max) || 50, (Number.parseInt(field.value, 10) || 1) + Number(step.dataset.step)));
});

document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches('[data-kc-compra]') || event.defaultPrevented) return;
  event.preventDefault();
  if (form.dataset.busy) return;

  const now = event.submitter?.hasAttribute('data-pagar');
  const buttons = form.querySelectorAll('button[type="submit"]');
  const say = form.querySelector('[data-say]');
  const amount = form.elements.quantity;
  const id = form.elements.id.value;
  const most = Number(amount?.max) || 50;
  const quantity = Math.max(1, Math.min(most, Number.parseInt(amount?.value, 10) || 1));
  const notes = Object.fromEntries([...new FormData(form)].filter(([key]) => key.startsWith('properties[')).map(([key, value]) => [key.slice(11, -1), value]));
  const extra = Object.keys(notes).length ? { properties: notes } : {};
  if (!id) { say.textContent = 'Este formato no está a la venta ahora mismo.'; return; }
  if (!navigator.onLine) { say.textContent = OFFLINE; return; }
  const sections = [...document.querySelectorAll('cart-items-component')].map((el) => el.dataset.sectionId).filter(Boolean).join(',');
  const redraw = { sections, sections_url: location.pathname };
  const pending = CartLinesUpdateEvent.createPromise();
  pending.promise.catch(() => { /* The words go next to the button. */ });

  form.dataset.busy = '1';
  for (const button of buttons) button.setAttribute('aria-disabled', 'true');
  const pressed = event.submitter;
  const label = pressed?.innerHTML;
  if (pressed) pressed.textContent = now ? 'Abriendo el pago…' : 'Añadiendo…';
  say.textContent = '';
  const free = () => {
    delete form.dataset.busy;
    for (const button of buttons) button.removeAttribute('aria-disabled');
    if (pressed) pressed.innerHTML = label;
  };

  if (now) {
    try {
      await ask(Theme.routes.cart_add_url, { items: [{ id: Number(id), quantity, ...extra }] });
      await withCode(form.dataset.code);
      toCheckout();
      setTimeout(() => { free(); say.innerHTML = `El pago no se ha abierto. <a href="${window.Shopify?.routes?.root || '/'}checkout">Abrir el pago</a>`; }, 12000);
    } catch (error) {
      free();
      say.textContent = words(error, form.dataset.error);
    }
    return;
  }

  form.dispatchEvent(new CartLinesUpdateEvent({ action: 'add', context: 'product', lines: [{ merchandiseId: id, quantity }], promise: pending.promise }));
  try {
    const added = await ask(Theme.routes.cart_add_url, { items: [{ id: Number(id), quantity, ...extra }], ...redraw });
    const cart = await withCode(form.dataset.code, redraw);
    pending.resolve({
      cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart),
      detail: { sections: cart.sections ?? added.sections ?? undefined, items: cart.items, itemCount: cart.item_count, source: 'kohi-catalogo', didError: false },
    });
    say.textContent = `${form.dataset.name}: ya está en tu carrito.`;
    setTimeout(() => { if (!form.dataset.busy) say.textContent = ''; }, 6000);
    if (amount) amount.value = 1;
  } catch (error) {
    pending.reject(error);
    say.textContent = words(error, form.dataset.error);
  } finally {
    free();
  }
});
