import { CartLinesUpdateEvent } from '@shopify/events';

/*
 * Carries out the gift order that kohi-cart-goals prints. Liquid decides who earns a gift and a
 * Shopify discount makes it free; this file only adds the line, or takes it out when it is not free.
 */
const STORE = 'kohi-gifts';
const read = () => {
  try { return JSON.parse(sessionStorage.getItem(STORE)) || {}; } catch { return {}; }
};
const write = (memory) => {
  try { sessionStorage.setItem(STORE, JSON.stringify(memory)); } catch { /* private mode: gifts still work, choices are not kept */ }
};
const pairs = (text) =>
  (text || '').split(' ').filter(Boolean).map((pair) => {
    const cut = pair.indexOf('=');
    return { slot: pair.slice(0, cut), value: pair.slice(cut + 1) };
  });
const post = async (url, body) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok || data.status >= 400) throw new Error(data.description || data.message || 'cart');
  return data;
};

let busy = false;
let again = false;

async function sync() {
  if (busy) { again = true; return; }
  const plan = document.querySelector('[data-kc-gifts]');
  if (!plan) return;

  const memory = { declined: {}, refused: {}, ...read() };
  const base = plan.dataset.base;
  const drop = pairs(plan.dataset.drop);
  const add = pairs(plan.dataset.add);

  /* A gift that came back with a price is not offered again until the order changes. */
  for (const { slot } of drop) memory.refused[slot] = base;
  const wanted = add.filter(({ slot }) => !memory.declined[slot] && memory.refused[slot] !== base);
  write(memory);

  const back = plan.querySelector('[data-kc-gift-back]');
  if (back) back.hidden = !add.some(({ slot }) => memory.declined[slot]);
  if (!drop.length && !wanted.length) return;

  busy = true;
  const sections = [...document.querySelectorAll('cart-items-component')].map((el) => el.dataset.sectionId).filter(Boolean);
  const pending = CartLinesUpdateEvent.createPromise();
  pending.promise.catch(() => {});
  plan.dispatchEvent(
    new CartLinesUpdateEvent({
      action: 'update',
      context: 'cart',
      lines: wanted.map(({ value }) => ({ merchandiseId: value, quantity: 1 })),
      promise: pending.promise,
    })
  );

  try {
    const redraw = { sections: sections.join(','), sections_url: location.pathname };
    let done;
    if (drop.length) {
      const updates = Object.fromEntries(drop.map(({ value }) => [value, 0]));
      done = await post(`${Theme.routes.cart_update_url}.js`, { updates, ...redraw });
    }
    if (wanted.length) {
      for (const { slot } of wanted) memory.refused[slot] = base;
      write(memory);
      const items = wanted.map(({ slot, value }) => ({ id: Number(value), quantity: 1, properties: { _kc_gift: slot } }));
      done = await post(`${Theme.routes.cart_add_url}.js`, { items, ...redraw });
    }
    const cart = await (await fetch(`${Theme.routes.cart_url}.js`, { headers: { Accept: 'application/json' } })).json();
    pending.resolve({
      cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart),
      detail: { sections: done.sections ?? undefined, items: cart.items, itemCount: cart.item_count, source: 'kohi-gifts', didError: false },
    });
  } catch (error) {
    pending.reject(error);
    const said = plan.querySelector('[data-kc-gift-said]');
    if (said) said.textContent = 'No hemos podido actualizar tu regalo. Vuelve a abrir el carrito para intentarlo.';
  } finally {
    busy = false;
    if (again) { again = false; queue(); }
  }
}

let timer;
const queue = () => {
  clearTimeout(timer);
  timer = setTimeout(sync, 80);
};

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const removed = event.target.closest('[data-kc-gift-line] .cart-items__remove');
  if (removed) {
    const memory = { declined: {}, refused: {}, ...read() };
    memory.declined[removed.closest('[data-kc-gift-line]').dataset.kcGiftLine] = true;
    write(memory);
  }
  if (event.target.closest('[data-kc-gift-back]')) {
    write({});
    queue();
  }
  const apply = event.target.closest('[data-kc-apply]');
  if (apply) {
    const scope = apply.closest('cart-items-component') || document;
    const input = scope.querySelector('cart-discount-component input[name="discount"]');
    if (!input) return;
    const box = input.closest('details');
    if (box) box.open = true;
    input.value = apply.dataset.kcApply;
    input.form.requestSubmit();
  }
}, true);

const watch = () => {
  for (const cart of document.querySelectorAll('cart-items-component')) {
    const root = cart.closest('.shopify-section') || cart.parentElement;
    new MutationObserver(queue).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-add', 'data-drop', 'data-base'] });
  }
  queue();
};
watch();
