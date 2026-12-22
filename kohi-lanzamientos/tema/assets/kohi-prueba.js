/*
  Private trial shop. The order lives in this browser only: it never calls the cart, a discount or the checkout.
  The layout prints it in the preview of the theme. Pages mark where it goes with data-kt-mount:
  "tienda" is the whole shop, "premium" the buying box of Matcha Premium and "destacados" a row of cards.
*/
(() => {
  const root = document.querySelector('[data-kc-prueba]');
  if (!root) return;
  const read = (name) => JSON.parse(root.querySelector(`script[data-${name}]`).textContent);
  const config = read('config');
  const items = read('catalogo');
  const byHandle = new Map(items.map((item) => [item.h, item]));
  const mounts = [...document.querySelectorAll('[data-kt-mount]')];
  const shop = mounts.find((mount) => mount.dataset.ktMount === 'tienda');
  const base = shop ? '' : `${config.root}?view=kc-tienda`;
  const view = shop || document;
  const fill = (box, html) => { box.innerHTML = base ? html.replaceAll('href="#/', `href="${base}#/`) : html; };
  const drawer = root.querySelector('[data-cesta]');
  const drawerBody = root.querySelector('[data-cesta-cuerpo]');
  const drawerPay = root.querySelector('[data-cesta-pago]');
  const said = root.querySelector('[data-aviso]');
  const KEY = 'kohi-tienda-prueba';
  const MAX = 50;
  const coin = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  const euro = (cents) => coin.format(cents / 100);
  const count = new Intl.NumberFormat('es-ES');
  const safe = (text) => String(text).replace(/[&<>"]/g, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[sign]);
  const photo = (file, width) => `${config.cdn}${file}?width=${width}`;
  const picture = (file, alt = '', width = 480, sizes = '') => (file ? `<img src="${photo(file, width)}" srcset="${[240, 480, 720, 1080].map((w) => `${photo(file, w)} ${w}w`).join(', ')}" sizes="${sizes || `${width / 2}px`}" alt="${safe(alt)}" loading="lazy">` : '');
  const cover = (item, alt = '', width = 480, sizes = '') => (item.pack ? `<span class="kt-trio">${item.i.map((file) => picture(file, '', 240)).join('')}</span>` : item.i[0] ? picture(item.i[0], alt, width, sizes) : `<span class="kt-nopic">${safe(item.n)}</span>`);
  /* Small answers to what the shopper just did. They never hold an action back, and stop with the motion switch. */
  const moving = () => document.documentElement.dataset.kcMotion === 'play';
  const move = (element, frames, duration = 320) => { if (element?.animate && moving()) element.animate(frames, { duration, easing: 'cubic-bezier(.22,.8,.2,1)' }); };
  const put = (element, text) => {
    if (element.textContent === text) return;
    const answer = element.textContent !== '';
    element.textContent = text;
    if (answer) move(element, [{ opacity: 0.2, transform: 'translateY(.22em)' }, { opacity: 1, transform: 'none' }]);
  };
  const icon = (name) => root.querySelector(`template[data-icono="${name}"]`)?.innerHTML || '';

  const families = [
    ['todo', 'Todo'], ['matcha', 'Matcha'], ['lattes', 'Lattes'], ['accesorios', 'Accesorios'], ['packs', 'Packs y ofertas'],
    ['digital', 'Guías digitales'], ['protein', 'Protein'], ['professional', 'Profesionales'],
  ];
  /* Inside a family. Each group is a test on the product, so a new product finds its place without a second list. */
  const named = (...words) => (item) => words.some((word) => item.n.includes(word));
  const groups = {
    matcha: [
      ['premium', 'Premium', named('Premium'), 'El de cada día: solo, con leche o en la cocina.'],
      ['ceremonial', 'Ceremonial', named('Ceremonial'), 'Para batirlo con agua y tomarlo despacio.'],
      ['culinario', 'Culinario', named('Culinario'), 'Intenso, para postres, masas y bebidas.'],
      ['ecologico', 'Ecológico', named('Ecológico'), 'Las variedades ecológicas de nuestro catálogo.'],
      ['especiales', 'Especiales', named('Collagen', 'Mystery'), 'Matcha con colágeno y ediciones sorpresa.'],
    ],
    lattes: [
      ['clasicos', 'Clásicos', named('Mix'), 'Matcha latte sin más sabores.'],
      ['sabores', 'De sabores', named('Coco', 'Fresa', 'Mango', 'Vainilla'), 'Coco, fresa, mango y vainilla.'],
    ],
    packs: [
      ['iniciacion', 'Para empezar', named('Primer', 'Starter', 'Daily'), 'Packs con utensilios, en preparación.'],
      ['descubrir', 'Para descubrir', named('Latte Experience', 'Complete'), 'Varios sabores o guías en un solo pack.'],
      ['regalos', 'Para regalar', named('Gift', 'Complete', 'Latte Experience'), 'Ideas para regalar.'],
    ],
    professional: [
      ['hosteleria', 'Hostelería', named('Profesional'), 'Cafeterías, restaurantes, hoteles y obradores.'],
      ['vending', 'Máquinas y vending', named('Vending'), 'Bases y preparados para máquinas.'],
    ],
  };
  const groupOf = (family, key) => groups[family]?.find(([name]) => name === key);
  const flavours = { coco: 'Coco', fresa: 'Fresa', kiwi: 'Kiwi', mango: 'Mango', maracuya: 'Maracuyá', melocoton: 'Melocotón', naranja: 'Naranja', vainilla: 'Vainilla' };
  const aliases = { 'productos-digitales': 'digital', guias: 'digital', 'professional-vending': 'professional', proximo: 'protein', profesionales: 'professional', ofertas: 'packs', regalos: 'packs' };
  const states = {
    prueba: '', proximo: 'Próximamente', profesional: 'Precio para negocios, a consultar', falta: 'En preparación', origen: 'Próximamente', precio: 'Muy pronto',
  };
  const uses = { te: 'Té con agua', latte: 'Latte', cocina: 'Cocina', shaker: 'Shaker', maquina: 'Máquina de vending' };
  const budgets = { 10: [0, 1000], 25: [1000, 2500], 50: [2500, 5000], mas: [5000, Infinity] };
  const sellable = (item) => (item.s === 'prueba' ? item.v.filter((variant) => variant.c) : []);
  const short = (variant) => variant.t.split(',')[0];

  /* Search and filters */
  const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const text = new Map(items.map((item) => [item.h, plain([item.n, item.k, item.d, item.q || '', ...(item.u || []).map((use) => uses[use]), ...item.f.map((family) => families.find(([key]) => key === family)?.[1] || '')].join(' '))]));
  const blank = () => ({ q: '', formato: '', precio: '', sabor: '', uso: '', estado: '', orden: '' });
  let find = blank();
  const fits = (variant) => {
    const [from, to] = budgets[find.precio] || [0, Infinity];
    return (!find.formato || variant.g === Number(find.formato)) && (!find.precio || (variant.c > from && variant.c <= to));
  };
  const search = (family, group = '') => {
    const inGroup = groupOf(family, group)?.[2];
    const words = plain(find.q).split(/\s+/).filter(Boolean);
    const list = items.filter((item) => (family === 'todo' || words.length || item.f.includes(family))
      && (!inGroup || words.length || inGroup(item))
      && (!find.sabor || plain(item.n).includes(find.sabor))
      && words.every((word) => text.get(item.h).includes(word))
      && (!find.uso || item.u?.includes(find.uso))
      && (!find.estado || (find.estado === 'si') === (item.s === 'prueba'))
      && (!(find.formato || find.precio) || item.v.some(fits)));
    const least = (item) => Math.min(...sellable(item).map((variant) => variant.c), Infinity);
    if (find.orden === 'menor') list.sort((a, b) => least(a) - least(b));
    if (find.orden === 'mayor') list.sort((a, b) => (least(b) === Infinity ? -1 : least(b)) - (least(a) === Infinity ? -1 : least(a)));
    if (find.orden === 'nombre') list.sort((a, b) => a.n.localeCompare(b.n, 'es'));
    return list;
  };

  /* Order */
  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Array.isArray(saved.lines)) return { lines: saved.lines.filter((line) => describe(line.k) && Number.isInteger(line.q) && line.q > 0 && line.q <= MAX), out: Array.isArray(saved.out) ? saved.out : [] };
    } catch (error) { /* A private window may refuse storage: the order then lasts until the page closes. */ }
    return { lines: [], out: [] };
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(order)); } catch (error) { /* See load. */ } };

  function describe(key) {
    const [kind, name, id] = String(key).split('|');
    if (kind === 'club') {
      const plan = config.plans.find((item) => item.name === name);
      if (!plan) return null;
      return { key, kind, plan, item: byHandle.get('matcha-premium'), name: 'Matcha Premium, suscripción', format: `${planSize(plan)}, ${every(plan)}`, cents: plan.cents, grams: plan.grams * plan.units, physical: true, premium: true };
    }
    const item = byHandle.get(name);
    const variant = item?.v.find((option) => String(option.id) === id);
    if (!item || item.s !== 'prueba' || !variant?.c) return null;
    return { key, kind: 'item', item, variant, name: item.n, format: item.dig ? 'Edición digital' : variant.t, cents: variant.c, grams: item.h === 'matcha-premium' ? variant.g : 0, physical: !item.dig, premium: item.h === 'matcha-premium' };
  }
  const weight = (grams) => (grams >= 1000 ? `${count.format(grams / 1000)} kg` : `${grams} g`);
  function every(plan) { return plan.months > 1 ? `cada ${plan.months} meses` : 'cada mes'; }
  function planSize(plan) { return plan.units > 1 ? `${plan.units} × ${weight(plan.grams)}` : weight(plan.grams); }

  let order = load();

  const work = (source = order) => {
    const lines = source.lines.map((line) => ({ ...describe(line.k), q: line.q }));
    const once = lines.filter((line) => line.kind === 'item');
    const club = lines.filter((line) => line.kind === 'club');
    const sum = (list) => list.reduce((total, line) => total + line.cents * line.q, 0);
    const base = sum(once.filter((line) => line.physical));
    const shippable = sum(lines.filter((line) => line.physical));
    const member = new Set(club.flatMap((line) => line.plan.gifts));
    const premium = once.some((line) => line.premium);
    const reached = config.gifts.some((gift) => gift.rule === 'amount' && gift.on && gift.cents && base >= gift.cents);
    const goals = config.gifts.filter((gift) => gift.on && !member.has(gift.slot)).map((gift) => ({ ...gift, won: gift.rule === 'premium' ? premium || reached : base >= gift.cents, left: Math.max(0, gift.cents - base) }));
    goals.push({ slot: 'ship', short: 'Envío gratis', phrase: 'disfrutar del envío gratuito', icon: 'ship', rule: 'amount', cents: config.shipGoal, won: shippable >= config.shipGoal, left: Math.max(0, config.shipGoal - shippable) });
    goals.sort((a, b) => (a.rule === 'premium' ? 0 : a.cents) - (b.rule === 'premium' ? 0 : b.cents));
    const gifts = config.gifts.filter((gift) => member.has(gift.slot) || goals.some((goal) => goal.slot === gift.slot && goal.won))
      .filter((gift) => !lines.some((line) => line.item.h === gift.handle))
      .map((gift) => ({ ...gift, member: member.has(gift.slot) }));
    const grams = lines.reduce((total, line) => total + line.grams * line.q, 0);
    const free = shippable >= config.shipGoal;
    return {
      lines, goals, base, shippable, grams, club, total: sum(lines), units: lines.reduce((total, line) => total + line.q, 0),
      gifts: gifts.filter((gift) => !source.out.includes(gift.slot)), refused: gifts.filter((gift) => source.out.includes(gift.slot)),
      ship: shippable ? (free ? 0 : config.shipPrice) : null,
    };
  };

  const setLine = (key, quantity) => {
    const line = describe(key);
    if (!line) return 'Esta referencia no se puede añadir.';
    const wanted = Math.max(0, Math.min(MAX, quantity));
    const current = order.lines.find((entry) => entry.k === key);
    if (line.grams) {
      const others = work({ ...order, lines: order.lines.filter((entry) => entry.k !== key) }).grams;
      const mine = line.grams * (current?.q || 0);
      const room = (config.limit || 5000) - others - mine;
      if (wanted > (current?.q || 0) && line.grams * wanted - mine > room) return room > 0 ? `Cada cesta admite hasta ${weight(config.limit || 5000)} de Matcha Premium. Todavía puedes añadir ${weight(room)}.` : `Tu cesta ya tiene ${weight(config.limit || 5000)} de Matcha Premium, el máximo por pedido.`;
      if (others + line.grams * wanted > config.pool) return `Solo quedan ${weight(config.pool - others - line.grams * (current?.q || 0))} de Matcha Premium en total.`;
    }
    fresh = wanted > (current?.q || 0) ? key : '';
    if (!wanted) order.lines = order.lines.filter((entry) => entry.k !== key);
    else if (current) current.q = wanted;
    else order.lines.push({ k: key, q: wanted });
    save();
    return quantity > MAX ? `El máximo por producto es ${MAX} unidades.` : '';
  };
  let fresh = '';
  let shownFill = 0;
  let shownUnits = null;
  let wonBefore = [];
  const quantityOf = (key) => order.lines.find((line) => line.k === key)?.q || 0;

  /* Cart */
  const stepper = (key, q, name) => `<div class="kt-qty" role="group" aria-label="Cantidad de ${safe(name)}"><button type="button" data-menos="${safe(key)}" aria-label="Quitar una unidad">−</button><output>${q}</output><button type="button" data-mas="${safe(key)}" aria-label="Añadir una unidad">+</button></div>`;

  const goalsHtml = (now) => {
    if (!now.lines.length) return '';
    const shown = now.goals.filter((goal) => goal.rule !== 'premium' || goal.won);
    const next = shown.find((goal) => !goal.won);
    const done = shown.filter((goal) => goal.won).length;
    let fill = 100;
    if (next) {
      const index = shown.indexOf(next);
      const floor = index > 0 && shown[index - 1].rule !== 'premium' ? shown[index - 1].cents : 0;
      fill = ((index + Math.max(0, Math.min(1, (next.cents - next.left - floor) / (next.cents - floor)))) / shown.length) * 100;
    }
    const hint = now.goals.find((goal) => goal.rule === 'premium' && !goal.won);
    const text = next ? `Te faltan <strong>${euro(next.left)}</strong> para ${safe(next.phrase)}.` : 'Tu pedido ya disfruta de todas las ventajas.';
    const ship = now.goals.find((goal) => goal.slot === 'ship');
    const shipping = !next || next === ship ? '' : ship.won ? '<p class="kc-goals__hint">Ya tienes el envío gratuito.</p>' : `<p class="kc-goals__hint">Te faltan ${euro(ship.left)} para disfrutar del envío gratuito.</p>`;
    return `<section class="kc-goals" aria-label="Ventajas de tu pedido"><p class="kc-goals__next" role="status">${text}</p>${shipping}
      ${hint ? `<p class="kc-goals__hint">Con Matcha Premium en compra puntual te regalamos ${safe(hint.name)}. <a href="#/p/matcha-premium">Ver Matcha Premium</a></p>` : ''}
      <div class="kc-goals__line" style="--kc-fill:${fill.toFixed(2)}%"><ol role="list">${shown.map((goal, index) => `<li style="--kc-spot:${(((index + 1) / shown.length) * 100).toFixed(2)}%"${goal.won ? ' data-won' : ''}><span class="kc-goals__dot">${icon(goal.icon)}</span><span class="kc-goals__name">${safe(goal.short)}</span><span class="kc-goals__amount"><span class="visually-hidden">${goal.won ? 'Conseguido' : 'Pendiente'} </span>${goal.rule === 'premium' ? 'Premium' : `${count.format(goal.cents / 100)} €`}</span></li>`).join('')}</ol></div></section>`;
  };

  const giftHtml = (gift) => `<li class="kt-line kt-line--gift"><div class="kt-line__pic">${gift.photo ? `<img src="${safe(gift.photo)}" alt="" loading="lazy">` : ''}</div>
    <div class="kt-line__copy"><p class="kt-line__name">${safe(gift.name)}</p><p>${safe(gift.kind)}</p><p class="kc-gift-tag">${gift.member ? 'Incluido en tu plan' : 'Regalo exclusivo'}</p><button type="button" class="kt-link" data-sin-regalo="${gift.slot}">Quitar</button></div>
    <p class="kt-line__price"><s>${euro(gift.ref)}</s> <strong>${euro(0)}</strong><small>Gratis</small></p></li>`;

  const suggestions = (now) => {
    const inside = new Set(now.lines.map((line) => line.item.h));
    const next = now.goals.find((goal) => !goal.won && goal.rule !== 'premium');
    const lattes = now.lines.some((line) => line.item.lat);
    const pool = [];
    for (const item of items) {
      if (item.s !== 'prueba') continue;
      const gifted = now.gifts.some((gift) => gift.handle === item.h);
      if (gifted || (inside.has(item.h) && item.h !== 'matcha-premium') || item.pack?.some((part) => inside.has(part))) continue;
      const formats = item.v.filter((variant) => variant.c && variant.g < 1000 && !quantityOf(`item|${item.h}|${variant.id}`));
      if (!formats.length || item.h === 'kohi-cha-digital-ritual-pack' || item.h === 'kohi-cha-matcha-masterclass') continue;
      const helps = next && !item.dig ? formats.find((variant) => variant.c >= next.left) : null;
      const pick = helps || formats[0];
      let score = 0;
      if (item.h === 'matcha-premium') score += now.lines.some((line) => line.premium) ? 2 : 9;
      if (item.lat) score += lattes ? 4 : 5;
      if (item.pack) score += 1;
      if (item.h === 'kohi-cha-culinario') score += 4;
      if (item.h === 'kohi-cha-art-of-matcha') score += 4;
      if (helps) score += 3 - Math.min(3, (pick.c - next.left) / 700);
      pool.push({ item, pick, score, reason: helps ? `Con esto consigues ${next.slot === 'ship' ? 'el envío gratuito' : next.name}.` : '' });
    }
    const chosen = [];
    for (const option of pool.sort((a, b) => b.score - a.score)) {
      if (chosen.length === 4) break;
      if (['lat', 'pack', 'dig'].some((kind) => option.item[kind] && chosen.some((entry) => entry.item[kind]))) continue;
      chosen.push(option);
    }
    return chosen;
  };

  /* Highest saving of the plans over the same grams bought once. */
  function bestSaving() {
    const premium = byHandle.get('matcha-premium');
    return Math.max(...config.plans.map((plan) => { const once = premium.v.find((variant) => variant.g === plan.grams).c * plan.units; return Math.round(((once - plan.cents) / once) * 100); }));
  }

  const recsHtml = (now) => {
    const list = suggestions(now);
    return list.length ? `<section class="kt-recs"><h3 class="kc-cart-title">Completa tu ritual</h3><ul role="list">${list.map(({ item, pick, reason }) => {
      const options = sellable(item);
      return `<li data-sugerencia="${item.h}"><a class="kt-recs__pic" href="#/p/${item.h}" tabindex="-1" aria-hidden="true">${cover(item, '', 240)}</a><div><strong>${safe(item.n)}</strong>${options.length > 1 ? `<select data-formato-extra aria-label="Formato de ${safe(item.n)}">${options.map((variant) => `<option value="${variant.id}"${variant === pick ? ' selected' : ''}>${safe(short(variant))} · ${euro(variant.c)}</option>`).join('')}</select>` : `<span>${item.dig ? 'Edición digital' : safe(pick.t)} · ${euro(pick.c)}</span>`}${reason ? `<small>${safe(reason)}</small>` : ''}</div><button type="button" data-extra aria-label="Añadir ${safe(item.n)}">Añadir</button></li>`;
    }).join('')}</ul></section>` : '';
  };

  const rowsHtml = (now) => {
    const value = now.gifts.reduce((total, gift) => total + gift.ref, 0);
    return `<dl class="kc-rows"><div><dt>Productos</dt><dd>${euro(now.total)}</dd></div>${now.gifts.length ? `<div><dt>${now.gifts.length === 1 ? '1 regalo' : `${now.gifts.length} regalos`} <small>valorados en ${euro(value)}</small></dt><dd>${euro(0)}</dd></div>` : ''}${now.ship === null ? '' : `<div><dt>Envío a España</dt><dd>${now.ship ? euro(now.ship) : 'Gratuito'}</dd></div>`}<div class="kt-total"><dt>Total</dt><dd>${euro(now.total + (now.ship || 0))}</dd></div></dl>`;
  };

  const lineHtml = (line) => `<li class="kt-line"><a class="kt-line__pic" href="#/p/${line.item.h}" tabindex="-1" aria-hidden="true">${cover(line.item, '', 240)}</a>
    <div class="kt-line__copy"><p class="kt-line__name">${safe(line.name)}</p><p>${safe(line.format)}</p><div class="kt-line__do">${stepper(line.key, line.q, line.name)}<button type="button" class="kt-link" data-quitar="${safe(line.key)}" aria-label="Quitar ${safe(line.name)}, ${safe(line.format)}">Quitar</button></div></div>
    <p class="kt-line__price">${euro(line.cents * line.q)}${line.q > 1 ? `<small>${euro(line.cents)} cada uno</small>` : ''}${line.kind === 'club' ? '<small>por entrega</small>' : ''}</p></li>`;

  /* The line just added, the way to the next advantage and an advantage just won. */
  const celebrate = (now) => {
    const line = drawerBody.querySelector('.kc-goals__line');
    const won = now.goals.filter((goal) => goal.won).map((goal) => goal.slot);
    if (line && moving()) {
      const next = line.style.getPropertyValue('--kc-fill');
      line.style.setProperty('--kc-fill', `${shownFill}%`);
      void line.offsetWidth;
      line.style.setProperty('--kc-fill', next);
      shownFill = parseFloat(next);
      if (won.some((slot) => !wonBefore.includes(slot))) {
        move([...line.querySelectorAll('[data-won] .kc-goals__dot')].pop(), [{ scale: 1 }, { scale: 1.28 }, { scale: 1 }], 620);
      }
    }
    wonBefore = won;
    if (fresh && drawer.open) {
      move(drawerBody.querySelector(`[data-mas="${CSS.escape(fresh)}"]`)?.closest('.kt-line'), [{ backgroundColor: 'rgb(32 61 48 / .14)' }, { backgroundColor: 'rgb(32 61 48 / 0)' }], 1100);
      fresh = '';
    }
  };

  const drawCart = (now) => {
    for (const badge of document.querySelectorAll('[data-unidades]')) { badge.textContent = now.units; badge.toggleAttribute('data-vacia', !now.units); if (shownUnits !== null && now.units > shownUnits) move(badge, [{ transform: 'scale(1)' }, { transform: 'scale(1.4)' }, { transform: 'scale(1)' }], 420); }
    shownUnits = now.units;
    if (!now.lines.length) {
      fill(drawerBody, '<div class="kt-empty"><p>Tu carrito está vacío.</p><a class="kc-btn" href="#/p/matcha-premium">Empezar por Matcha Premium</a><a class="kt-link" href="#/catalogo/todo">Ver todo el catálogo</a></div>');
      drawerPay.innerHTML = '';
      shownFill = 0;
      wonBefore = [];
      return;
    }
    fill(drawerBody, `${goalsHtml(now)}<ul class="kt-lines" role="list">${now.lines.map(lineHtml).join('')}</ul>
      ${now.gifts.length ? `<h3 class="kc-cart-title">Regalos de nuestra parte</h3><ul class="kt-lines" role="list">${now.gifts.map(giftHtml).join('')}</ul>` : ''}
      ${now.refused.length ? '<button type="button" class="kt-link" data-con-regalos>Recuperar mis regalos</button>' : ''}
      ${recsHtml(now)}
      ${now.club.length ? '' : '<div class="kc-cart-club"><p><strong>Suscríbete y ahorra</strong><span>El mismo Matcha Premium, hasta un ${bestSaving()} % menos en cada entrega.</span></p><a href="${config.root}?view=kc-suscripcion">Ver los planes</a></div>'}
      <button type="button" class="kt-link" data-vaciar>Vaciar el carrito</button>`);
    fill(drawerPay, `${rowsHtml(now)}<a class="kc-btn kt-pay" href="#/resumen">Finalizar compra · ${euro(now.total + (now.ship || 0))}</a><p class="kt-small">Prueba sin pago. No se crea ningún pedido.</p>`);
    celebrate(now);
  };

  /* Pages */
  const card = (item) => {
    const options = sellable(item);
    const pick = options.find(fits) || options[0];
    return `<li class="kt-card" data-tarjeta="${item.h}"><a class="kt-card__pic" href="#/p/${item.h}" tabindex="-1" aria-hidden="true">${cover(item, '', 480, '(min-width: 990px) 24vw, 46vw')}</a>
      <a class="kt-card__name" href="#/p/${item.h}">${safe(item.n)}</a><p class="kt-card__kind">${safe(item.k)}</p><p class="kt-card__copy">${safe(item.d)}</p>
      <div class="kt-card__buy">${pick ? `<p class="kt-card__price"><strong data-importe></strong> <span data-detalle></span></p>
        ${options.length > 1 ? `<fieldset class="kt-chips"><legend class="visually-hidden">Formato de ${safe(item.n)}</legend>${options.map((variant) => `<label><input type="radio" name="f-${item.h}" value="${variant.id}" data-formato${variant === pick ? ' checked' : ''}><span>${safe(short(variant))}</span></label>`).join('')}</fieldset>` : `<p class="kt-card__one">${item.dig ? 'Descarga digital' : safe(short(pick))}</p>`}
        <div class="kt-qty" role="group" aria-label="Cantidad de ${safe(item.n)}"><button type="button" data-tarjeta-cantidad="-1" aria-label="Quitar una unidad">−</button><output data-tarjeta-cuantas>1</output><button type="button" data-tarjeta-cantidad="1" aria-label="Añadir una unidad">+</button></div>
        <button type="button" class="kc-btn" data-rapida>Añadir al carrito <span data-boton></span></button>`
    : `<p class="kt-card__state">${safe(states[item.s])}</p><a class="kt-link" href="${item.l || `#/p/${item.h}`}" aria-label="${item.l ? 'Avísame cuando esté disponible' : 'Ver la ficha de'} ${safe(item.n)}">${item.l ? 'Avísame' : 'Ver la ficha'}</a>`}</div></li>`;
  };
  /* Family photographs: they fill two cells of the grid and step aside while someone searches or filters. */
  const scenes = {
    matcha: ['kohi-v46-textura.webp', 'Matcha en polvo y cucharilla de bambú, de cerca', ''],
    lattes: ['kohi-v46-lattes.webp', 'Cuatro matcha latte con hielo: fresa, mango, vainilla y coco', 'Sugerencia de presentación. La fruta no va incluida.'],
    packs: ['kohi-v46-portada.webp', 'Vaso de matcha latte y cuenco de matcha recién batido', 'Los utensilios no van incluidos.'],
  };
  const sceneHtml = (family) => {
    if (!scenes[family] || find.q.trim() || ['formato', 'precio', 'sabor', 'uso', 'estado', 'orden'].some((name) => find[name])) return '';
    const [file, alt, note] = scenes[family];
    return `<li class="kt-scene"><figure>${picture(file, alt, 1080, '(min-width: 990px) 48vw, 100vw')}${note ? `<figcaption>${note}</figcaption>` : ''}</figure></li>`;
  };
  /* Weight printed on the bag of each catalogue picture. A picture never stands for another weight without saying so. */
  const printed = { 'kohi-cha-ceremonial-ecologico': '30 g', 'kohi-cha-ceremonial-ecologico-top-grade': '30 g', 'kohi-cha-premium-ecologico': '50 g', 'kohi-cha-matcha-ceremonial': '100 g', 'kohi-cha-collagen': '100 g', 'kohi-cha-culinario': '1 kg', 'kohi-cha-ceremonial-japones-ecologico': '1 kg', 'kohi-cha-japones-ecologico': '1 kg' };
  const shown = (item) => printed[item.h] || (item.lat ? '100 g' : item.f.includes('protein') ? '250 g' : item.h.includes('vending') ? '1 kg' : '');
  const bagged = (item, variant) => item.h === 'matcha-premium' && variant?.g >= 500;
  const photoNote = (item, variant, file) => {
    if (file.startsWith('kohi-v46-latte')) return 'Sugerencia de presentación. El sabor viene de los aromas; la fruta no va incluida.';
    if (item.h === 'pack-starter') return 'El contenido del pack está por confirmar.';
    if (item.s === 'precio') return 'El tamaño está por confirmar.';
    if (item.h === 'kohi-cha-matcha-masterclass') return 'El contenido está en preparación.';
    if (item.dig) return '';
    if (bagged(item, variant) && file === item.i[1]) return `La foto muestra el matcha en polvo. El formato de ${short(variant)} se entrega en bolsa.`;
    if (item.h === 'matcha-premium' && file !== item.i[0]) return 'Los utensilios no van incluidos.';
    if (item.h === 'matcha-premium' && variant.g !== 30) return `La foto muestra el tarro de 30 g.`;
    const size = shown(item);
    if (size && variant.t && short(variant) !== size) return `La foto muestra la bolsa de ${size}. El envase de ${short(variant)} puede ser distinto.`;
    return 'El envase puede variar.';
  };
  const drawPhotoNote = () => {
    const note = view.querySelector('[data-nota-foto]');
    if (!note) return;
    const { item, variant } = productNow();
    note.textContent = photoNote(item, variant || {}, view.querySelector('[data-ver-foto][aria-pressed="true"]')?.dataset.verFoto || item.i[0]);
  };
  const cardNow = (box) => {
    const item = byHandle.get(box.dataset.tarjeta);
    const id = box.querySelector('[data-formato]:checked')?.value || String(sellable(item)[0]?.id);
    return { item, variant: item.v.find((option) => String(option.id) === id), q: Number(box.dataset.cuantas || 1) };
  };
  const drawCards = () => {
    for (const box of view.querySelectorAll('[data-tarjeta]')) {
      const button = box.querySelector('[data-rapida]');
      if (!button) continue;
      const { item, variant, q } = cardNow(box);
      put(box.querySelector('[data-importe]'), euro(variant.c));
      box.querySelector('[data-detalle]').textContent = item.o && variant.g ? `${count.format(cups(variant.g, item.o))} tazas` : '';
      box.querySelector('[data-tarjeta-cuantas]').textContent = q;
      button.querySelector('[data-boton]').textContent = `· ${euro(variant.c * q)}`;
      button.setAttribute('aria-label', `Añadir al carrito ${q > 1 ? `${q} de ` : ''}${item.n}, ${short(variant)}, ${euro(variant.c * q)}`);
    }
  };
  const doors = [
    ['#/catalogo/matcha', 'Matcha', 'Premium, ceremonial, culinario y ecológico', '77cf19eb6762_kohi-cha-ceremonial-catalogo-referencia.webp'],
    ['#/catalogo/lattes', 'Lattes', 'Clásicos y de sabores', 'kohi-v46-lattes.webp'],
    ['#/catalogo/packs', 'Packs y ofertas', 'Para empezar, descubrir o regalar', 'kohi-v46-portada-movil.webp'],
    [`${config.root}?view=kc-suscripcion`, 'Suscripciones', 'Tu Matcha Premium, a mejor precio', 'kohi-v20-diario.webp'],
    ['#/catalogo/accesorios', 'Accesorios', 'Lo que acompaña a la taza', 'kohi-v46-utensilios.webp'],
    ['#/catalogo/digital', 'Guías digitales', 'Recetas, técnica y retos', 'kohi-v46-recetario-portada.webp'],
    ['#/catalogo/protein', 'Protein', 'Cinco sabores, próximamente', '7e3511b3e74e_kohi-protein-kiwi.webp'],
    ['#/catalogo/professional', 'Profesionales', 'Cafeterías, hoteles y vending', '064bf774f64b_kohi-v24-consult.webp'],
  ];
  const doorsHtml = () => `<ul class="kt-doors" role="list">${doors.map(([link, name, copy, file]) => `<li><a href="${link}">${picture(file, '', 480, '(min-width: 990px) 24vw, 46vw')}<span><b>${name}</b><small>${copy}</small></span></a></li>`).join('')}</ul>`;
  /* A family that is not on sale yet always leaves an open door: products that can be bought today, or the page for businesses. */
  const instead = (family) => ({ protein: ['matcha-premium', 'kohi-cha-collagen'], packs: ['pack-latte', 'kohi-cha-digital-ritual-pack'], professional: [] }[family] || ['matcha-premium', 'pack-latte', 'kohi-cha-matcha-recipe-book']);
  const businessHtml = () => `<section class="kt-part kt-business"><h2>¿Tienes una cafetería, un hotel o un obrador?</h2><p>Cuéntanos qué cantidad necesitas y te preparamos un precio.</p><a class="kc-btn" href="${config.root}?view=kc-profesional">Pedir una propuesta</a></section>`;
  /* Families with something on its way lead to its place in Próximos lanzamientos. */
  const soonHtml = (family, list) => (list.some((item) => item.l && item.s !== 'prueba') && !find.q.trim() ? `<p class="kt-soon"><a class="kt-link" href="${config.soon}${{ lattes: '#matcha-lattes', protein: '#matcha-protein', accesorios: '#accesorios' }[family] || ''}">Ver todos los próximos lanzamientos</a></p>` : '');
  const gridHtml = (family, group = '') => {
    const list = search(family, group);
    const closed = list.length && !find.q.trim() && !active() && !list.some((item) => item.s === 'prueba');
    const now = !closed ? '' : family === 'professional' ? businessHtml() : `<section class="kt-part"><h2>Disponible ahora</h2><ul class="kt-grid" role="list">${instead(family).map((handle) => byHandle.get(handle)).filter((item) => sellable(item).length).map(card).join('')}</ul></section>`;
    return `<p class="kt-count" data-cuenta>${list.length === 1 ? '1 producto' : `${list.length} productos`}</p>${list.length ? `<ul class="kt-grid" role="list">${group ? '' : sceneHtml(family)}${list.map(card).join('')}</ul>` : '<div class="kt-empty"><p>No hemos encontrado nada con esos filtros.</p><button type="button" class="kc-btn" data-limpiar>Ver todo el catálogo</button></div>'}${now}${soonHtml(family, list)}`;
  };
  const choice = (name, label, options) => `<label>${label}<select data-filtro="${name}">${options.map(([value, caption]) => `<option value="${value}"${find[name] === value ? ' selected' : ''}>${caption}</option>`).join('')}</select></label>`;
  const active = () => ['formato', 'precio', 'sabor', 'uso', 'estado', 'orden'].filter((name) => find[name]).length;

  const factsHtml = (item) => {
    const facts = item.x;
    const parts = [['Descripción', `<p>${safe(item.d)}</p>${item.u ? `<p>Va bien para: ${item.u.map((use) => uses[use].toLowerCase()).join(', ')}.</p>` : ''}`]];
    if (facts) {
      parts.push(['Ingredientes y alérgenos', `<p>${safe(facts.ing)}</p><p>${facts.al ? `<strong>${safe(facts.al)}.</strong>` : 'Sin alérgenos declarados. Consulta siempre la etiqueta del envase.'}</p>`]);
      parts.push(['Origen', '<p>Indicaremos aquí el origen de cada lote en cuanto tengamos su documentación.</p>']);
      parts.push(['Preparación', `<p>${safe(facts.pr)}</p>`]);
      parts.push(['Conservación', `<p>${safe(facts.co)} Duración prevista: ${safe(facts.vida)}.</p>`]);
    }
    const doubts = item.dig ? [['¿Cómo se entrega?', 'Se descarga después de la compra.'], ['¿Se envía algo a casa?', 'No. Es una edición digital y no tiene gastos de envío.']]
      : item.s === 'prueba' ? [...(item.o ? [['¿Cuántas tazas salen?', `Con ${item.o} g cada una, ${sellable(item).filter((variant) => variant.g).map((variant) => `${cups(variant.g, item.o)} del formato de ${short(variant)}`).join(', ')}.`]] : []), ...(facts ? [['¿Lleva cafeína?', 'Sí. El matcha contiene cafeína de forma natural.']] : []), ['¿Cuánto cuesta el envío?', `${euro(config.shipPrice)} a la península, gratuito desde ${count.format(config.shipGoal / 100)} €.`], ['¿Se repite el pedido?', item.h === 'matcha-premium' ? 'Solo si eliges la suscripción. La compra puntual no se repite.' : 'No. Cada compra es independiente.']] : [];
    if (doubts.length) parts.push(['Preguntas frecuentes', `<dl>${doubts.map(([ask, reply]) => `<dt>${ask}</dt><dd>${reply}</dd>`).join('')}</dl>`]);
    return `<div class="kt-facts">${parts.map(([title, html], index) => `<details${index ? '' : ' open'}><summary>${title}</summary><div>${html}</div></details>`).join('')}${facts ? '<p class="kt-small">La etiqueta del envase que recibas es siempre la referencia.</p>' : ''}</div>`;
  };

  const crumbsHtml = (path, here) => `<nav class="kt-crumbs" aria-label="Estás en"><ol>${[[config.root, 'Inicio'], ...path].map(([link, name]) => `<li><a href="${link}">${safe(name)}</a></li>`).join('')}<li aria-current="page">${safe(here)}</li></ol></nav>`;

  /* How close two products of one family are: the same grade first, then the same use. */
  const kin = (item, other) => ['Premium', 'Ceremonial', 'Culinario', 'Ecológico', 'Mix'].filter((word) => item.n.includes(word) && other.n.includes(word)).length * 3 + (item.u || []).filter((use) => other.u?.includes(use)).length;
  const matches = (item) => (item.s !== 'prueba' ? instead(item.f[0]) : item.dig ? ['matcha-premium'] : item.lat ? ['pack-latte', 'matcha-premium'] : item.f[0] === 'matcha' ? ['kohi-cha-matcha-recipe-book', 'kohi-cha-latte-vainilla'] : item.pack ? ['matcha-premium', 'kohi-cha-latte-mix'] : ['matcha-premium']);

  const pages = {
    catalogo(asked = 'todo', part = '') {
      const wanted = aliases[asked] || asked;
      const [family, name] = families.find(([key]) => key === wanted) || families[0];
      const group = groupOf(family, part);
      const heading = group ? `${name} ${group[1].toLowerCase()}` : family === 'todo' ? 'Catálogo' : name;
      const tastes = Object.entries(flavours).filter(([key]) => items.some((item) => (family === 'todo' || item.f.includes(family)) && plain(item.n).includes(key)));
      if (find.sabor && !tastes.some(([key]) => key === find.sabor)) find.sabor = '';
      const sizes = [...new Set(items.flatMap((item) => sellable(item).map((variant) => variant.g)).filter(Boolean))].filter((grams) => grams !== 90).sort((a, b) => a - b);
      return {
        title: heading,
        html: `<header class="kt-head">${crumbsHtml(family === 'todo' ? [] : [['#/catalogo/todo', 'Catálogo'], ...(group ? [[`#/catalogo/${family}`, name]] : [])], heading)}<h1 tabindex="-1">${heading}</h1>${group ? `<p>${group[3]}</p>` : ''}
          <form class="kt-search" role="search" data-buscador><label class="visually-hidden" for="kt-q">Buscar en el catálogo</label><input id="kt-q" type="search" placeholder="Buscar: Premium, fresa, recetario" value="${safe(find.q)}" autocomplete="off" enterkeyhint="search"></form>
          <nav aria-label="Familias"><ul role="list">${families.map(([key, label]) => `<li><a href="#/catalogo/${key}"${key === family ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul></nav>
          ${groups[family] ? `<nav class="kt-groups" aria-label="Dentro de ${name}"><ul role="list"><li><a href="#/catalogo/${family}"${group ? '' : ' aria-current="page"'}>Todo</a></li>${groups[family].map(([key, label]) => `<li><a href="#/catalogo/${family}/${key}"${key === part ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul></nav>` : ''}
          ${family === 'todo' && !find.q && !active() ? doorsHtml() : ''}
          <details class="kt-filters" data-filtros${active() || innerWidth > 989 ? ' open' : ''}><summary>Filtros y orden</summary><div>
            ${choice('formato', 'Formato', [['', 'Todos'], ...sizes.map((grams) => [String(grams), weight(grams)])])}
            ${choice('precio', 'Precio', [['', 'Todos'], ['10', 'Hasta 10 €'], ['25', 'De 10 a 25 €'], ['50', 'De 25 a 50 €'], ['mas', 'Más de 50 €']])}
            ${tastes.length > 1 ? choice('sabor', 'Sabor', [['', 'Todos'], ...tastes]) : ''}
            ${choice('uso', 'Preparación', [['', 'Todas'], ...Object.entries(uses)])}
            ${choice('estado', 'Disponibilidad', [['', 'Todo'], ['si', 'Se puede añadir'], ['no', 'Próximamente']])}
            ${choice('orden', 'Ordenar', [['', 'Destacados'], ['menor', 'Precio más bajo'], ['mayor', 'Precio más alto'], ['nombre', 'Nombre']])}
          </div></details></header>${family === 'todo' ? '<h2 class="kt-all-title">Todos los productos</h2>' : ''}<div data-rejilla="${family}" data-grupo="${group ? part : ''}">${gridHtml(family, group ? part : '')}</div>`,
      };
    },
    p(handle, brief = false) {
      const item = byHandle.get(handle);
      if (!item) return pages.catalogo();
      const options = sellable(item);
      const buyable = options.length > 0;
      const premium = item.h === 'matcha-premium';
      const colours = item.s === 'precio';
      const asked = item.v.filter((variant) => buyable && !variant.c).map(short);
      const related = items.filter((other) => other.h !== item.h && other.s === 'prueba' && !other.pack && other.f[0] === item.f[0]).sort((a, b) => kin(item, b) - kin(item, a)).slice(0, 4);
      const partners = items.filter((other) => other.h !== item.h && other.s === 'prueba' && !related.includes(other) && matches(item).includes(other.h));
      const gallery = item.pack ? cover(item) : item.i.length ? `<div class="kt-gallery__main" data-foto>${picture(item.i[0], item.n, 1080, '(min-width: 990px) 50vw, 100vw')}</div><button type="button" class="kt-link kt-zoom" data-ampliar>Ampliar la foto</button>${item.i.length > 1 ? `<div class="kt-gallery__small">${item.i.map((file, index) => `<button type="button" data-ver-foto="${file}" aria-label="Ver la foto ${index + 1}" aria-pressed="${index === 0}">${picture(file, '', 240)}</button>`).join('')}</div>` : ''}` : cover(item);
      const choices = buyable ? options : item.v;
      const formats = choices.length > 1 ? `<fieldset class="kt-formats"><legend>${colours ? 'Color' : 'Formato'}</legend>${choices.map((variant, index) => `<label><input type="radio" name="formato" value="${variant.id}"${index ? '' : ' checked'}><span><b>${safe(short(variant))}</b>${variant.c ? euro(variant.c) : ''}${item.o && variant.c ? `<small>${count.format(cups(variant.g, item.o))} tazas</small>` : ''}</span></label>`).join('')}</fieldset>` : '';
      const extras = `${buyable && options.length > 1 ? compareHtml(item) : ''}
          ${item.pack ? `<section class="kt-part"><h2>Qué incluye</h2><ul class="kt-grid" role="list">${item.pack.map((part) => card(byHandle.get(part))).join('')}</ul></section>` : ''}
          ${related.length ? `<section class="kt-part"><h2>${item.lat ? 'Otros lattes' : item.dig ? 'Otras guías' : item.f[0] === 'matcha' ? 'Otros matchas' : 'De la misma familia'}</h2><ul class="kt-grid" role="list">${related.map(card).join('')}</ul></section>` : ''}
          ${partners.length ? `<section class="kt-part"><h2>${buyable ? 'Para acompañarlo' : 'Disponible ahora'}</h2><ul class="kt-grid" role="list">${partners.map(card).join('')}</ul></section>` : ''}
          ${item.s === 'profesional' ? businessHtml() : ''}
          ${buyable ? `<div class="kt-fixed" data-fija inert>${options.length > 1 ? `<select data-formato-fijo aria-label="Formato">${options.map((variant) => `<option value="${variant.id}">${safe(short(variant))}</option>`).join('')}</select>` : ''}<button type="button" class="kc-btn" data-comprar>Añadir <span data-total></span></button></div>` : ''}`;
      return {
        title: item.n,
        html: `<article class="kt-product" data-producto="${item.h}"${brief ? ' data-breve' : ''}><div class="kt-gallery">${gallery}${item.i.length ? '<p class="kt-small" data-nota-foto></p>' : ''}</div>
          <div class="kt-buy">${brief ? `<h2>${safe(item.n)}</h2><p>${safe(item.d)}</p>` : `${crumbsHtml([['#/catalogo/todo', 'Catálogo'], [`#/catalogo/${item.f[0]}`, families.find(([key]) => key === item.f[0])[1]]], item.n)}<h1 tabindex="-1">${safe(item.n)}</h1><p>${safe(item.d)}</p>`}
          ${buyable ? `<p class="kt-buy__price"><strong data-precio></strong> <span data-porcion></span></p>${formats}${premium ? '<fieldset class="kt-mode" data-modo></fieldset>' : ''}
            <div class="kt-buy__go" data-compra><div class="kt-qty" role="group" aria-label="Cantidad"><button type="button" data-cantidad="-1" aria-label="Quitar una unidad">−</button><output data-cuantas>1</output><button type="button" data-cantidad="1" aria-label="Añadir una unidad">+</button></div><button type="button" class="kc-btn" data-comprar><span>Añadir<span class="kt-wide"> al carrito</span></span> <span data-total></span></button></div>
            <p class="kt-small" data-stock></p>${asked.length ? `<p class="kt-small">También en ${asked.join(' y ')}, a consultar.</p>` : ''}${premium ? `<p class="kt-gift">Con Matcha Premium te llevas ${safe(config.gifts[0].name)}.</p>` : ''}${brief ? `<a class="kt-link" href="#/p/${item.h}">Ver la ficha completa</a>` : ''}`
    : `<p class="kt-buy__state">${safe(states[item.s])}</p>${formats}<p class="kt-small">${item.s === 'profesional' ? 'Se vende a negocios, con un precio según el volumen. No entra en el carrito de particulares.' : colours ? 'Lo estamos terminando. Todavía no se puede comprar.' : item.s === 'origen' ? 'Lo abriremos cuando tengamos la documentación de su origen.' : 'Puedes conocerlo, pero todavía no se puede añadir al carrito.'}</p>${item.l ? `<a class="kc-btn" href="${item.l}">Avísame cuando esté disponible</a>` : ''}`}
          ${brief ? '' : factsHtml(item)}</div></article>${brief ? '' : extras}`,
      };
    },
    club() {
      return {
        title: 'Suscripción',
        html: `<header class="kt-head">${crumbsHtml([['#/catalogo/todo', 'Catálogo']], 'Suscripción')}<h1 tabindex="-1">Suscríbete y ahorra</h1><p>El mismo Matcha Premium, cada mes, cada dos o cada tres. Todavía no se puede contratar: aquí puedes ver cómo quedaría en tu carrito.</p></header>${plansHtml()}<p><a class="kt-link" href="${config.root}?view=kc-suscripcion">Condiciones, envío y cómo cancelar</a></p>`,
      };
    },
    resumen() {
      const now = work();
      if (!now.lines.length) return { title: 'Resumen', html: '<div class="kt-empty"><h1 tabindex="-1">Tu carrito está vacío.</h1><a class="kc-btn" href="#/p/matcha-premium">Empezar por Matcha Premium</a></div>' };
      return {
        title: 'Resumen de tu compra',
        html: `<div class="kt-summary"><h1 tabindex="-1">Resumen de tu compra</h1><p>Hasta aquí llega la prueba. En la tienda real, el siguiente paso sería el pago seguro de Shopify.</p>
          <ul class="kt-lines" role="list">${now.lines.map((line) => `<li class="kt-line"><div class="kt-line__pic">${cover(line.item, '', 240)}</div><div class="kt-line__copy"><p class="kt-line__name">${safe(line.name)}</p><p>${safe(line.format)}</p><p>${line.q} ${line.q === 1 ? 'unidad' : 'unidades'}</p></div><p class="kt-line__price">${euro(line.cents * line.q)}</p></li>`).join('')}${now.gifts.map((gift) => giftHtml(gift).replace(/<button.*?<\/button>/, '')).join('')}</ul>
          ${rowsHtml(now)}${now.club.length ? `<p>Tu suscripción se repetiría así: ${now.club.map((line) => `${planSize(line.plan)}, ${euro(line.cents * line.q)} más envío ${every(line.plan)}`).join('; ')}.</p>` : ''}
          <div class="kt-actions"><button type="button" class="kc-btn" data-abrir>Cambiar el carrito</button><a class="kt-link" href="#/catalogo/todo">Seguir comprando</a></div></div>`,
      };
    },
  };

  const cups = (grams, dose) => Math.floor(grams / dose);
  function compareHtml(item) {
    const dose = item.o;
    return `<section class="kt-part"><h2>Compara los formatos</h2><div class="kt-scroll" tabindex="0" role="region" aria-label="Formatos"><table class="kt-table"><thead><tr><th scope="col">Formato</th><th scope="col">Precio</th><th scope="col">Por gramo</th>${dose ? `<th scope="col">Tazas de ${dose} g</th><th scope="col">Por taza</th>` : ''}</tr></thead><tbody>${sellable(item).map((variant) => `<tr><th scope="row">${safe(variant.t)}</th><td>${euro(variant.c)}</td><td>${euro(variant.c / variant.g)}</td>${dose ? `<td>${cups(variant.g, dose)}</td><td>${euro((variant.c / variant.g) * dose)}</td>` : ''}</tr>`).join('')}</tbody></table></div></section>`;
  }
  function plansHtml() {
    const premium = byHandle.get('matcha-premium');
    return `<ul class="kt-plans" role="list">${config.plans.map((plan) => {
      const single = premium.v.find((variant) => variant.g === plan.grams)?.c * plan.units;
      return `<li><h3>${safe(plan.name)}</h3><p>${planSize(plan)} de Matcha Premium ${every(plan)}</p><p class="kt-plans__price"><strong>${euro(plan.cents)}</strong> por entrega${single > plan.cents ? `<span>${euro(single)} en compra única, ${euro(single - plan.cents)} menos</span>` : ''}</p><button type="button" class="kc-btn" data-anadir="club|${safe(plan.name)}" data-abre aria-label="Probar ${safe(plan.name)} en el carrito">Probar en el carrito</button></li>`;
    }).join('')}</ul>`;
  }

  const productNow = () => {
    const box = view.querySelector('[data-producto]');
    if (!box) return null;
    const item = byHandle.get(box.dataset.producto);
    const id = box.querySelector('input[name="formato"]:checked')?.value || (sellable(item)[0] || item.v[0])?.id;
    return { box, item, variant: item.v.find((variant) => String(variant.id) === String(id)) };
  };
  let chosen = 1;
  /* One purchase or a subscription. Only the formats with a plan offer the second one. */
  let mode = 'una';
  const planFor = (variant) => config.plans.filter((plan) => plan.grams === variant.g);
  const planNow = () => config.plans.find((plan) => `plan-${plan.name}` === mode);
  const drawMode = (item, variant) => {
    const box = view.querySelector('[data-modo]');
    if (!box) return;
    const plans = planFor(variant);
    if (!plans.some((plan) => `plan-${plan.name}` === mode)) mode = 'una';
    const keep = document.activeElement?.name === 'modo';
    const option = (value, name, price, text) => `<label><input type="radio" name="modo" value="${safe(value)}"${mode === value ? ' checked' : ''}><span><b>${name}</b><strong>${price}</strong><small>${text}</small></span></label>`;
    box.innerHTML = `<legend>Cómo lo quieres</legend>${option('una', 'Compra puntual', euro(variant.c), 'Una sola entrega. No se repite.')}${plans.map((plan) => {
      const once = variant.c * plan.units;
      return option(`plan-${plan.name}`, plan.units > 1 ? `Suscripción, ${planSize(plan)}` : 'Suscríbete y ahorra', euro(plan.cents), `${every(plan).replace('c', 'C')}. Ahorras ${euro(once - plan.cents)} por entrega (${Math.round(((once - plan.cents) / once) * 100)} %).`);
    }).join('')}${plans.length ? `<p class="kt-small">La suscripción se cobra con cada entrega, más el envío. <a href="${config.root}?view=kc-suscripcion">Condiciones y cómo cancelar</a></p>` : `<p class="kt-small">Hay suscripción en ${config.plans.filter((plan) => plan.units === 1).map((plan) => weight(plan.grams)).join(' y ')}.</p>`}`;
    if (keep) box.querySelector('input:checked').focus();
  };
  /* Bags of Premium have no picture yet: the jar steps aside and the powder is shown instead. */
  const showPack = (item, variant) => {
    if (item.h === 'matcha-premium') view.querySelector(`[data-ver-foto="${item.i[bagged(item, variant) ? 1 : 0]}"]`)?.click();
  };
  const drawProduct = () => {
    const now = productNow();
    drawPhotoNote();
    if (!now?.variant?.c) return;
    const { box, item, variant } = now;
    drawMode(item, variant);
    const plan = planNow();
    const cents = plan ? plan.cents : variant.c;
    const grams = plan ? plan.grams * plan.units : variant.g;
    put(box.querySelector('[data-precio]'), euro(cents));
    box.querySelector('[data-cuantas]').textContent = chosen;
    const each = item.o ? `${euro((cents / grams) * item.o)} por taza de ${item.o} g` : '';
    const hundred = grams && !item.pack ? `${euro((cents / grams) * 100)} / 100 g` : '';
    for (const total of view.querySelectorAll('[data-total]')) total.textContent = `· ${euro(cents * chosen)}`;
    const fixed = view.querySelector('[data-formato-fijo]');
    if (fixed) fixed.value = String(variant.id);
    box.querySelector('[data-porcion]').textContent = [hundred, item.o ? `${count.format(cups(grams, item.o))} tazas` : '', each].filter(Boolean).join(' · ');
    box.querySelector('[data-stock]').textContent = item.h === 'matcha-premium' ? 'Disponible. Lo envasamos cuando llega tu pedido.' : item.dig ? 'Se descarga después de la compra.' : '';
  };

  /* Moving around */
  const say = (text) => { said.textContent = ''; requestAnimationFrame(() => { said.textContent = text; }); };
  const warn = (text) => {
    drawerBody.querySelector('.kt-warn')?.remove();
    if (!text) return;
    const note = document.createElement('p');
    note.className = 'kt-warn';
    note.textContent = text;
    drawerBody.prepend(note);
    drawerBody.scrollTop = 0;
  };
  const openCart = () => { if (!drawer.open) drawer.showModal(); drawCart(work()); };
  const refresh = () => {
    drawCart(work());
    drawProduct();
    drawCards();
    if (shop && location.hash.startsWith('#/resumen')) fill(shop, pages.resumen().html);
  };
  /* The buying bar appears on small screens while the main button is out of sight. */
  let watcher;
  const watchBuy = () => {
    watcher?.disconnect();
    const main = view.querySelector('[data-compra]');
    const fixed = view.querySelector('[data-fija]');
    if (!main || !fixed) return;
    watcher = new IntersectionObserver(([entry]) => { fixed.inert = entry.isIntersecting; }, { threshold: 0.6 });
    watcher.observe(main);
  };

  let started = false;
  const settle = () => {
    chosen = 1;
    mode = 'una';
    drawProduct();
    drawCards();
    watchBuy();
    drawCart(work());
  };
  const go = () => {
    const old = location.hash.match(/^#(?:kg|familia)-([a-z0-9]+(?:-[a-z0-9]+)*)(?:--([a-z]+))?/);
    const [, page = 'catalogo', value, part] = old ? ['', 'catalogo', old[1], old[2]] : location.hash.split('/');
    const result = (Object.hasOwn(pages, page) ? pages[page] : pages.catalogo)(value ? decodeURIComponent(value) : undefined, page === 'catalogo' ? part : undefined);
    if (drawer.open) drawer.close();
    fill(shop, result.html);
    settle();
    if (started) {
      shop.scrollIntoView({ block: 'start', behavior: 'instant' });
      shop.querySelector('h1')?.focus({ preventScroll: true });
    }
    started = true;
  };
  /* Outside the shop, each page keeps its own sections and receives the buying pieces it asked for. */
  const favourites = ['matcha-premium', 'kohi-cha-matcha-ceremonial', 'kohi-cha-latte-vainilla', 'kohi-cha-culinario'];
  const embed = () => {
    for (const mount of mounts) {
      if (mount.dataset.ktMount === 'premium') fill(mount, pages.p('matcha-premium', true).html);
      if (mount.dataset.ktMount === 'destacados') fill(mount, `<h2>${safe(mount.dataset.titulo || 'Nuestros favoritos').replace(/\*(.+?)\*/g, '<em>$1</em>')}</h2><ul class="kt-grid" role="list">${favourites.map((handle) => card(byHandle.get(handle))).join('')}</ul><a class="kc-btn kt-all" href="${config.root}?view=kc-catalogo">Ver todo el catálogo</a>`);
    }
    settle();
  };

  const drawGrid = () => {
    const grid = view.querySelector('[data-rejilla]');
    fill(grid, gridHtml(grid.dataset.rejilla, grid.dataset.grupo));
    drawCards();
    say(grid.querySelector('[data-cuenta]').textContent);
  };
  document.addEventListener('input', (event) => { if (event.target.id === 'kt-q') { find.q = event.target.value; drawGrid(); } });
  document.addEventListener('submit', (event) => { if (event.target.matches('[data-buscador]')) { event.preventDefault(); event.target.querySelector('input').blur(); } });
  document.addEventListener('click', (event) => {
    if (event.target === drawer) return drawer.close();
    const button = event.target.closest?.('.kt button');
    if (!button) return;
    const data = button.dataset;
    let message = '';
    const inCart = drawerBody.contains(button);
    const box = button.closest('[data-tarjeta]');
    const extra = button.closest('[data-sugerencia]');
    if ('abrir' in data) return openCart();
    if ('cerrar' in data) return drawer.close();
    if ('limpiar' in data) { find = blank(); if (location.hash === '#/catalogo/todo') go(); else location.hash = '#/catalogo/todo'; return; }
    if ('ampliar' in data) {
      const large = document.createElement('dialog');
      large.className = 'kc kt kt-large';
      large.setAttribute('aria-label', 'Foto ampliada');
      const file = view.querySelector('[data-ver-foto][aria-pressed="true"]')?.dataset.verFoto || productNow().item.i[0];
      large.innerHTML = `<button type="button" class="kc-btn" data-cerrar-foto>Cerrar</button><img src="${photo(file, 2048)}" alt="${safe(productNow().item.n)}">`;
      large.addEventListener('click', () => large.close());
      large.addEventListener('close', () => { large.remove(); button.focus(); });
      document.body.append(large);
      large.showModal();
      return;
    }
    if ('verFoto' in data) {
      const frame = view.querySelector('[data-foto]');
      const last = frame.querySelector('img')?.currentSrc;
      frame.innerHTML = picture(data.verFoto, productNow().item.n, 1080, '(min-width: 990px) 50vw, 100vw');
      const next = frame.querySelector('img');
      /* The last picture stays behind until the next one is ready, so the frame is never empty. */
      if (last && next && moving()) {
        frame.style.background = `url("${last}") center / cover`;
        next.style.opacity = 0;
        next.decode().catch(() => {}).then(() => {
          next.style.opacity = '';
          move(next, [{ opacity: 0, scale: 1.02 }, { opacity: 1, scale: 1 }], 520);
        });
      }
      for (const other of view.querySelectorAll('[data-ver-foto]')) other.setAttribute('aria-pressed', String(other === button));
      drawPhotoNote();
      return;
    }
    if ('cantidad' in data) { chosen = Math.max(1, Math.min(MAX, chosen + Number(data.cantidad))); return drawProduct(); }
    if ('tarjetaCantidad' in data) { box.dataset.cuantas = Math.max(1, Math.min(MAX, Number(box.dataset.cuantas || 1) + Number(data.tarjetaCantidad))); return drawCards(); }
    if ('rapida' in data) {
      const { item, variant, q } = cardNow(box);
      const key = `item|${item.h}|${variant.id}`;
      message = setLine(key, quantityOf(key) + q);
      box.dataset.cuantas = 1;
      refresh();
      openCart();
      warn(message);
      return say(message || `${item.n} añadido`);
    }
    if ('comprar' in data) {
      const { item, variant } = productNow();
      const plan = item.h === 'matcha-premium' ? planNow() : null;
      const key = plan ? `club|${plan.name}` : `item|${item.h}|${variant.id}`;
      message = setLine(key, quantityOf(key) + chosen);
      if (message) { refresh(); view.querySelector('[data-stock]').textContent = message; return say(message); }
      chosen = 1;
      drawProduct();
      openCart();
      return say(`${item.n} añadido`);
    }
    if (extra) data.anadir = `item|${extra.dataset.sugerencia}|${extra.querySelector('select')?.value || sellable(byHandle.get(extra.dataset.sugerencia))[0].id}`;
    const key = data.anadir || data.mas || data.menos || data.quitar;
    if (key) {
      const before = quantityOf(key);
      message = setLine(key, 'quitar' in data ? 0 : before + ('menos' in data ? -1 : 1)) || ('anadir' in data ? 'Añadido al carrito' : '');
      if ('abre' in data) openCart();
    } else if ('sinRegalo' in data) { order.out = [...new Set([...order.out, data.sinRegalo])]; save(); }
    else if ('conRegalos' in data) { order.out = []; save(); }
    else if ('vaciar' in data) { order = { lines: [], out: [] }; save(); message = 'Carrito vacío'; }
    else return;
    const again = data.mas ? `[data-mas="${CSS.escape(data.mas)}"]` : data.menos ? `[data-menos="${CSS.escape(data.menos)}"]` : '';
    const top = drawerBody.scrollTop;
    refresh();
    drawerBody.scrollTop = top;
    if (inCart) warn(message.startsWith('Cada cesta') || message.startsWith('Tu cesta') ? message : '');
    if (inCart) ((again && drawerBody.querySelector(again)) || drawer.querySelector('h2')).focus({ preventScroll: true });
    if (message) say(message);
  });
  document.addEventListener('change', (event) => {
    const field = event.target;
    if (!field.closest('.kt')) return;
    if (field.name === 'formato') {
      const { item, variant } = productNow();
      if (item.h === 'matcha-premium') showPack(item, variant);
      if (item.s === 'precio') view.querySelector(`[data-ver-foto="${item.i[item.v.indexOf(variant)]}"]`)?.click();
      drawProduct();
    }
    if (field.name === 'modo') { mode = field.value; drawProduct(); }
    if (field.matches('[data-formato]')) drawCards();
    if (field.matches('[data-formato-fijo]')) { view.querySelector(`input[name="formato"][value="${field.value}"]`).checked = true; showPack(productNow().item, productNow().variant); drawProduct(); }
    if (field.matches('[data-filtro]')) { find[field.dataset.filtro] = field.value; drawGrid(); }
  });
  /* Other pieces of the page, such as "Crea tu propio ritual", hand over their choice with an event. */
  document.addEventListener('kohi:probar', (event) => {
    const failed = event.detail.map(({ h, id, q }) => setLine(`item|${h}|${id}`, quantityOf(`item|${h}|${id}`) + (q || 1))).filter(Boolean);
    refresh();
    openCart();
    warn(failed[0] || '');
    say(failed[0] || 'Tu ritual está en el carrito');
  });
  drawer.addEventListener('click', (event) => { const link = event.target.closest('a[href^="#/"]'); if (link && link.hash === location.hash) drawer.close(); });
  window.addEventListener('storage', (event) => { if (event.key === KEY) { order = load(); refresh(); } });
  window.addEventListener('pageshow', (event) => { if (event.persisted) { order = load(); refresh(); } });

  /* The cart button of the header opens this cart instead of the empty one of the shop. It listens on window to go before the theme. */
  const door = '#header-group :is([data-testid="cart-drawer-trigger"], a[href$="/cart"])';
  window.addEventListener('click', (event) => {
    if (!event.target.closest?.(door)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openCart();
  }, true);
  for (const button of document.querySelectorAll(door)) button.insertAdjacentHTML('beforeend', '<span class="kt-badge" data-unidades aria-hidden="true"></span>');
  /* The bar of the Shopify preview covers the foot of the screen: the buying buttons stay above it. */
  const liftOver = () => document.documentElement.style.setProperty('--kt-lift', `${document.getElementById('PBarNextFrameWrapper')?.offsetHeight || 0}px`);
  new MutationObserver(liftOver).observe(document.body, { childList: true, attributes: true, subtree: false });
  window.addEventListener('load', liftOver);
  liftOver();

  for (const link of document.querySelectorAll('a[href*="view=kc-formatos#premium"]')) link.href = `${config.root}?view=kc-tienda#/p/matcha-premium`;
  for (const native of document.querySelectorAll('[data-kt-native]')) native.remove();
  const premium = mounts.find((mount) => mount.dataset.ktMount === 'premium');
  if (premium) premium.id = 'premium';
  if (shop) {
    window.addEventListener('hashchange', go);
    go();
  } else {
    embed();
    if (premium && location.hash === '#premium') premium.scrollIntoView({ behavior: 'instant' });
  }
  if (location.pathname.endsWith('/cart')) openCart();
})();
