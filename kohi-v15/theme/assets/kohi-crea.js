/* Crea tu propio ritual: the total follows every choice, and one button sends everything to the cart. */
const coin = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const euro = (cents) => coin.format(cents / 100);
const safe = (text) => String(text ?? '').replace(/[&<>"]/g, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[sign]);
const short = (variant) => variant.t.split(',')[0].split(' · ')[0];

const readGoods = (root) => {
  const trial = document.querySelector('[data-kc-prueba] script[data-catalogo]');
  if (!trial) return { trial: false, goods: JSON.parse(root.querySelector('[data-goods]').textContent) };
  const { cdn } = JSON.parse(document.querySelector('[data-kc-prueba] script[data-config]').textContent);
  const goods = JSON.parse(trial.textContent)
    .filter((item) => item.s === 'prueba' && !item.pack && item.v.some((variant) => variant.c))
    .map((item) => ({ h: item.h, n: item.n, k: item.d, dose: item.o, dig: item.dig, slot: item.f[0] === 'matcha' ? 'tea' : 'extra', img: item.i[0] && `${cdn}${item.i[0]}?width=480`, v: item.v.filter((variant) => variant.c) }))
    .filter((item) => item.h !== 'kohi-cha-digital-ritual-pack');
  return { trial: true, goods };
};

const start = (root) => {
  if (root.dataset.ready) return;
  root.dataset.ready = '1';
  const { trial, goods } = readGoods(root);
  const find = (name) => root.querySelector(`[data-${name}]`);
  const teas = goods.filter((item) => item.slot === 'tea');
  const extras = goods.filter((item) => item.slot === 'extra');
  if (!teas.length) { find('closed').hidden = false; return; }

  let tea = teas[0];
  let size = tea.v[0];
  const more = new Map();
  const lines = () => [[tea, size], ...more.values()];

  find('teas').innerHTML = teas.map((item, index) => `<label><input type="radio" name="tea" value="${index}"${index ? '' : ' checked'}>${item.img ? `<img src="${safe(item.img)}" alt="" loading="lazy" width="480" height="600">` : ''}<b>${safe(item.n)}</b><small>Desde ${euro(Math.min(...item.v.map((variant) => variant.c)))}</small></label>`).join('');
  const drawSizes = () => {
    find('sizes').innerHTML = tea.v.map((variant, index) => `<label><input type="radio" name="size" value="${index}"${variant === size ? ' checked' : ''}><span><b>${safe(short(variant) || 'Único')}</b>${euro(variant.c)}${tea.dose && variant.g ? `<small>${Math.floor(variant.g / tea.dose)} preparaciones</small>` : ''}</span></label>`).join('');
  };
  find('extras').innerHTML = extras.map((item, index) => `<label><input type="checkbox" name="extra" value="${index}"><span><b>${safe(item.n)}</b><small>${item.dig ? 'Edición digital, en preparación' : safe(short(item.v[0]))}</small></span>${euro(item.v[0].c)}</label>`).join('');
  root.querySelector('[data-step="extras"]').hidden = !extras.length;
  for (const item of goods.filter((entry) => entry.slot === 'tool')) {
    const row = [...root.querySelectorAll('[data-tool]')].find((entry) => entry.dataset.tool === item.tool);
    if (row) row.querySelector('[data-state]').outerHTML = `<label><input type="checkbox" name="tool" value="${goods.indexOf(item)}"> ${euro(item.v[0].c)}</label>`;
  }

  const draw = () => {
    const chosen = lines();
    const total = chosen.reduce((sum, [, variant]) => sum + variant.c, 0);
    const parcel = chosen.reduce((sum, [item, variant]) => sum + (item.dig ? 0 : variant.c), 0);
    const left = Number(root.dataset.goal) - parcel;
    find('lines').innerHTML = chosen.map(([item, variant]) => `<li><span>${safe(item.n)}<small>${item.dig ? 'Edición digital' : safe(short(variant))}</small></span>${euro(variant.c)}</li>`).join('');
    const box = find('total');
    if (box.textContent !== euro(total)) {
      box.textContent = euro(total);
      if (document.documentElement.dataset.kcMotion === 'play') box.animate?.([{ opacity: 0.2, transform: 'translateY(.2em)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    }
    find('ship-note').textContent = left > 0 ? `Más el envío, ${euro(Number(root.dataset.ship))} a Península y Baleares. Te faltan ${euro(left)} para que sea gratis.` : 'Envío gratis a Península y Baleares.';
  };

  find('form').addEventListener('change', ({ target }) => {
    if (target.name === 'tea') {
      tea = teas[target.value];
      size = tea.v.find((variant) => variant.g === size.g) || tea.v[0];
      drawSizes();
    } else if (target.name === 'size') {
      size = tea.v[target.value];
    } else {
      const item = target.name === 'extra' ? extras[target.value] : goods[target.value];
      if (target.checked) more.set(item, [item, item.v[0]]);
      else more.delete(item);
    }
    find('say').textContent = '';
    draw();
  });
  find('form').addEventListener('submit', (event) => event.preventDefault());

  find('add').addEventListener('click', async ({ currentTarget: button }) => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    document.dispatchEvent(new CustomEvent('kohi:medida', { detail: { name: 'ritual_creado', data: { productos: lines().length } } }));
    if (trial) {
      document.dispatchEvent(new CustomEvent('kohi:probar', { detail: lines().map(([item, variant]) => ({ h: item.h, id: variant.id, q: 1 })) }));
      return;
    }
    button.setAttribute('aria-disabled', 'true');
    find('say').textContent = '';
    const { CartLinesUpdateEvent } = await import('@shopify/events');
    const items = lines().map(([, variant]) => ({ id: variant.id, quantity: 1 }));
    const pending = CartLinesUpdateEvent.createPromise();
    button.dispatchEvent(new CartLinesUpdateEvent({ action: 'add', context: 'product', lines: items.map(({ id, quantity }) => ({ merchandiseId: String(id), quantity })), promise: pending.promise }));
    try {
      const sections = [...document.querySelectorAll('cart-items-component')].map((el) => el.dataset.sectionId).filter(Boolean).join(',');
      const response = await fetch(Theme.routes.cart_add_url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items, sections, sections_url: location.pathname }) });
      const added = await response.json();
      if (!response.ok || added.status) throw new Error(added.description || added.message);
      const cart = await (await fetch(`${Theme.routes.cart_url}.js`, { headers: { Accept: 'application/json' } })).json();
      pending.resolve({ cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart), detail: { sections: added.sections ?? undefined, items: cart.items, itemCount: cart.item_count, source: 'kohi-crea', didError: false } });
      find('say').textContent = 'Tu ritual ya está en el carrito.';
    } catch (error) {
      pending.reject(error);
      find('say').textContent = error instanceof TypeError || error instanceof SyntaxError || !error.message ? 'No hemos podido añadirlo. Vuelve a intentarlo.' : error.message;
    } finally {
      button.removeAttribute('aria-disabled');
    }
  });

  find('app').hidden = false;
  drawSizes();
  draw();
};
const boot = (scope) => scope.querySelectorAll('[data-kc-crea]').forEach(start);
document.addEventListener('shopify:section:load', (event) => boot(event.target));
boot(document);
