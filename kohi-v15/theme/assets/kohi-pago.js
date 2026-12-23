import { CartLinesUpdateEvent } from '@shopify/events';

/* Way from the cart to Shopify's checkout, in the drawer and on the cart page. "Finalizar compra" always answers: it says
   that the payment is opening, waits for a quantity that is being saved, and after a while gives the direct link.
   "Quitar y continuar" takes out only the lines that cannot be sold (or a gift that lost its conditions). */
const root = window.Shopify?.routes?.root || '/';
let timer;
const place = (button) => {
  const area = button.closest('.cart__ctas') || button.parentElement;
  let said = area.querySelector('[data-kc-pago-di]');
  if (!said) {
    said = document.createElement('p');
    said.className = 'kc-pago-di';
    said.dataset.kcPagoDi = '';
    said.setAttribute('role', 'alert');
    button.after(said);
  }
  return said;
};
const say = (html) => { const button = document.getElementById('checkout'); if (button) place(button).innerHTML = html; };
const rest = () => {
  clearTimeout(timer);
  for (const button of document.querySelectorAll('#checkout[data-kc-abriendo]')) {
    delete button.dataset.kcAbriendo;
    button.removeAttribute('aria-busy');
    const text = button.querySelector('.button-text');
    if (text && button.kcLabel) text.innerHTML = button.kcLabel;
  }
};
const busy = (button, words) => {
  const text = button.querySelector('.button-text');
  if (!button.dataset.kcAbriendo) button.kcLabel = text?.innerHTML;
  button.dataset.kcAbriendo = '1';
  button.setAttribute('aria-busy', 'true');
  if (text) text.textContent = words;
};

window.addEventListener('submit', (event) => {
  const button = event.submitter;
  if (button?.name !== 'checkout') return;
  if (!navigator.onLine) {
    event.preventDefault();
    event.stopImmediatePropagation();
    say('No tienes conexión. Tu carrito está guardado: vuelve a pulsar cuando la recuperes.');
    return;
  }
  say('');
  /* The theme may hold this submit while it saves a quantity, and then it sends it again by itself. */
  setTimeout(() => {
    const live = document.getElementById('checkout');
    if (!live) return;
    busy(live, event.defaultPrevented ? 'Guardando la cantidad…' : 'Abriendo el pago…');
    clearTimeout(timer);
    timer = setTimeout(() => {
      rest();
      say(`El pago no se ha abierto. Vuelve a pulsar o <a href="${root}checkout">abre el pago desde aquí</a>.`);
    }, 12000);
  }, 0);
}, true);
/* A quantity that Shopify refuses keeps the shopper in the cart: the button comes back and the reason is on the line. */
document.addEventListener('shopify:cart:error', rest);
window.addEventListener('pageshow', rest);

document.addEventListener('click', async (event) => {
  const button = event.target instanceof Element && event.target.closest('[data-kc-limpiar]');
  if (!button || button.getAttribute('aria-disabled') === 'true') return;
  event.preventDefault();
  const label = button.textContent;
  const said = place(button);
  const updates = Object.fromEntries(button.dataset.kcLimpiar.split(' ').filter(Boolean).map((key) => [key, 0]));
  const sections = [...document.querySelectorAll('cart-items-component')].map((el) => el.dataset.sectionId).filter(Boolean).join(',');
  const pending = CartLinesUpdateEvent.createPromise();
  pending.promise.catch(() => { /* The words go next to the button. */ });
  button.setAttribute('aria-disabled', 'true');
  button.textContent = 'Quitando…';
  said.textContent = '';
  document.querySelector('cart-items-component')?.parentElement.dispatchEvent(new CartLinesUpdateEvent({ action: 'update', context: 'cart', lines: [], promise: pending.promise }));
  try {
    const response = await fetch(`${root}cart/update.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ updates, sections, sections_url: location.pathname }),
      signal: AbortSignal.timeout(15000),
    });
    const cart = await response.json();
    if (!response.ok || cart.status) throw new Error('cart');
    pending.resolve({
      cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart),
      detail: { sections: cart.sections ?? undefined, items: cart.items, itemCount: cart.item_count, source: 'kohi-pago', didError: false },
    });
    if (!cart.sections) location.reload();
  } catch (error) {
    pending.reject(error);
    button.removeAttribute('aria-disabled');
    button.textContent = label;
    said.innerHTML = `No hemos podido quitarlo. Vuelve a pulsar o <a href="${root}cart">abre el carrito completo</a>.`;
  }
});
