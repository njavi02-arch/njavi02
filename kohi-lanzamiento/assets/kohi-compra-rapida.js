import { CartLinesUpdateEvent } from '@shopify/events';

/* Quick buying from the catalogue, the campaign and the formats: the native cart adds the chosen variant and Horizon
   redraws and opens its drawer. A price shown with a code takes that code to the cart, unless the shopper already has one.
   Without JavaScript the same form still posts to the cart. */
const post = async (url, body) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  const answer = await response.json();
  if (!response.ok || answer.status) throw new Error(answer.description || answer.message || '');
  return answer;
};

document.addEventListener('click', (event) => {
  const step = event.target instanceof Element && event.target.closest('[data-kc-compra] [data-step]');
  if (!step) return;
  const field = step.closest('form').elements.quantity;
  field.value = Math.max(1, Math.min(Number(field.max) || 50, (Number.parseInt(field.value, 10) || 1) + Number(step.dataset.step)));
});

document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches('[data-kc-compra]')) return;
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  if (button.getAttribute('aria-disabled') === 'true') return;

  const say = form.querySelector('[data-say]');
  const choice = form.elements.id;
  const amount = form.elements.quantity;
  const id = choice.value;
  const quantity = Math.max(1, Math.min(50, Number.parseInt(amount?.value, 10) || 1));
  const format = choice.selectedOptions ? `, ${choice.selectedOptions[0].textContent.split(',')[0]}` : '';
  const sections = [...document.querySelectorAll('cart-items-component')].map((el) => el.dataset.sectionId).filter(Boolean).join(',');
  const pending = CartLinesUpdateEvent.createPromise();

  button.setAttribute('aria-disabled', 'true');
  say.textContent = '';
  form.dispatchEvent(new CartLinesUpdateEvent({ action: 'add', context: 'product', lines: [{ merchandiseId: id, quantity }], promise: pending.promise }));

  try {
    const added = await post(Theme.routes.cart_add_url, { items: [{ id: Number(id), quantity }], sections, sections_url: location.pathname });
    let html = added.sections;
    let cart = await (await fetch(`${Theme.routes.cart_url}.js`, { headers: { Accept: 'application/json' } })).json();
    if (form.dataset.code && !cart.discount_codes?.length) {
      try {
        cart = await post(Theme.routes.cart_update_url, { discount: form.dataset.code, sections, sections_url: location.pathname });
        html = cart.sections ?? html;
      } catch (error) { /* The product is in the cart. The code can still be typed there or at checkout. */ }
    }
    pending.resolve({
      cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart),
      detail: { sections: html ?? undefined, items: cart.items, itemCount: cart.item_count, source: 'kohi-catalogo', didError: false },
    });
    say.textContent = `${form.dataset.name}${format}: ya está en tu carrito.`;
    setTimeout(() => { if (button.getAttribute('aria-disabled') !== 'true') say.textContent = ''; }, 6000);
    if (amount) amount.value = 1;
  } catch (error) {
    pending.reject(error);
    say.textContent = error instanceof TypeError || error instanceof SyntaxError || !error.message ? form.dataset.error : error.message;
  } finally {
    button.removeAttribute('aria-disabled');
  }
});
