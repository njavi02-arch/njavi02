/* Private shop walk-through. The order lives in this browser only: it never calls the cart, a discount or the checkout. */
(() => {
  const root = document.querySelector('[data-kc-prueba]');
  if (!root) return;
  const read = (name) => JSON.parse(root.querySelector(`script[data-${name}]`).textContent);
  const config = read('config');
  const items = read('catalogo');
  const byHandle = new Map(items.map((item) => [item.h, item]));
  const view = root.querySelector('[data-vista]');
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
  const icon = (name) => root.querySelector(`template[data-icono="${name}"]`)?.innerHTML || '';

  const families = [
    ['todo', 'Todos'], ['matcha', 'Matcha'], ['accesorios', 'Accesorios'], ['packs', 'Packs'], ['digital', 'Productos digitales'],
    ['regalos', 'Regalos'], ['professional', 'Professional'], ['proximo', 'Próximos lanzamientos'],
  ];
  const states = {
    prueba: '', proximo: 'Próximamente', profesional: 'Precio para negocios, a consultar', estudio: 'En estudio', falta: 'En preparación',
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
      return { key, kind, plan, item: byHandle.get('matcha-premium'), name: plan.name, format: `${planSize(plan)}, cada ${plan.months} meses`, cents: plan.cents, grams: plan.grams * plan.units, physical: true, premium: true };
    }
    const item = byHandle.get(name);
    const variant = item?.v.find((option) => String(option.id) === id);
    if (!item || item.s !== 'prueba' || !variant?.c) return null;
    return { key, kind: 'item', item, variant, name: item.n, format: item.dig ? 'Edición digital' : variant.t, cents: variant.c, grams: item.h === 'matcha-premium' ? variant.g : 0, physical: !item.dig, premium: item.h === 'matcha-premium' };
  }
  const weight = (grams) => (grams >= 1000 ? `${count.format(grams / 1000)} kg` : `${grams} g`);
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
      if (others + line.grams * wanted > config.pool) return `Solo quedan ${weight(config.pool - others - line.grams * (current?.q || 0))} de Matcha Premium sin reservar en esta prueba.`;
    }
    if (!wanted) order.lines = order.lines.filter((entry) => entry.k !== key);
    else if (current) current.q = wanted;
    else order.lines.push({ k: key, q: wanted });
    save();
    return quantity > MAX ? `El máximo por línea en esta prueba es ${MAX}.` : '';
  };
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
    return `<section class="kc-goals" aria-label="Ventajas de tu pedido"><p class="kc-goals__next" role="status">${text}</p>
      ${hint ? `<p class="kc-goals__hint">Con cualquier Matcha Premium te regalamos ${safe(hint.name)}. <a href="#/p/matcha-premium">Ver Matcha Premium</a></p>` : ''}
      <div class="kc-goals__line" style="--kc-fill:${fill.toFixed(2)}%"><ol role="list">${shown.map((goal, index) => `<li style="--kc-spot:${(((index + 1) / shown.length) * 100).toFixed(2)}%"${goal.won ? ' data-won' : ''}><span class="kc-goals__dot">${icon(goal.icon)}</span><span class="kc-goals__name">${safe(goal.short)}</span><span class="kc-goals__amount"><span class="visually-hidden">${goal.won ? 'Conseguido' : 'Pendiente'} </span>${goal.rule === 'premium' ? 'Premium' : `${count.format(goal.cents / 100)} €`}</span></li>`).join('')}</ol></div></section>`;
  };

  const giftHtml = (gift) => `<li class="kt-line kt-line--gift"><div class="kt-line__pic">${gift.photo ? `<img src="${safe(gift.photo)}" alt="" loading="lazy">` : ''}</div>
    <div class="kt-line__copy"><p class="kt-line__name">${safe(gift.name)}</p><p>${safe(gift.kind)}</p><p class="kc-gift-tag">${gift.member ? 'Incluido en tu plan' : 'Regalo exclusivo'}</p><button type="button" class="kt-link" data-sin-regalo="${gift.slot}">Quitar</button></div>
    <p class="kt-line__price"><s>${euro(gift.ref)}</s> <strong>${euro(0)}</strong></p></li>`;

  const suggestions = (now) => {
    const inside = new Set(now.lines.map((line) => line.item.h));
    const next = now.goals.find((goal) => !goal.won && goal.rule !== 'premium');
    const lattes = now.lines.some((line) => line.item.lat);
    const pool = [];
    for (const item of items) {
      if (item.s !== 'prueba' || item.pack) continue;
      const gifted = now.gifts.some((gift) => gift.handle === item.h);
      if (gifted || (inside.has(item.h) && !(item.h === 'matcha-premium'))) continue;
      const formats = item.v.filter((variant) => variant.c && variant.g < 1000 && !quantityOf(`item|${item.h}|${variant.id}`));
      if (!formats.length || item.h === 'kohi-cha-digital-ritual-pack' || item.h === 'kohi-cha-matcha-masterclass') continue;
      const helps = next && !item.dig ? formats.find((variant) => variant.c >= next.left) : null;
      const pick = helps || formats[0];
      let score = 0;
      if (item.h === 'matcha-premium') score += now.lines.some((line) => line.premium) ? 2 : 9;
      if (item.lat) score += lattes ? 4 : 5;
      if (item.h === 'kohi-cha-culinario') score += 4;
      if (item.h === 'kohi-cha-art-of-matcha') score += 4;
      if (helps) score += 3 - Math.min(3, (pick.c - next.left) / 700);
      pool.push({ item, pick, score, reason: helps ? `Con esto consigues ${next.slot === 'ship' ? 'el envío gratuito' : next.name}.` : '' });
    }
    const chosen = [];
    for (const option of pool.sort((a, b) => b.score - a.score)) {
      if (chosen.length === 3) break;
      if (option.item.lat && chosen.filter((entry) => entry.item.lat).length > 0) continue;
      chosen.push(option);
    }
    return chosen;
  };

  const recsHtml = (now) => {
    const list = suggestions(now);
    return list.length ? `<section class="kt-recs"><h3 class="kc-cart-title">Completa tu ritual</h3><ul role="list">${list.map(({ item, pick, reason }) => `<li><a class="kt-recs__pic" href="#/p/${item.h}" tabindex="-1" aria-hidden="true">${cover(item, '', 240)}</a><div><strong>${safe(item.n)}</strong><span>${item.dig ? 'Edición digital' : safe(pick.t)} · ${euro(pick.c)}</span>${reason ? `<small>${safe(reason)}</small>` : ''}</div><button type="button" data-anadir="item|${item.h}|${pick.id}" aria-label="Añadir ${safe(item.n)}, ${safe(pick.t)}">Añadir</button></li>`).join('')}</ul></section>` : '';
  };

  const rowsHtml = (now) => {
    const value = now.gifts.reduce((total, gift) => total + gift.ref, 0);
    return `<dl class="kc-rows"><div><dt>Productos</dt><dd>${euro(now.total)}</dd></div>${now.gifts.length ? `<div><dt>${now.gifts.length === 1 ? '1 regalo' : `${now.gifts.length} regalos`} <small>valor propuesto ${euro(value)}</small></dt><dd>${euro(0)}</dd></div>` : ''}${now.ship === null ? '' : `<div><dt>Envío a España</dt><dd>${now.ship ? euro(now.ship) : 'Gratuito'}</dd></div>`}<div class="kt-total"><dt>Total</dt><dd>${euro(now.total + (now.ship || 0))}</dd></div></dl>`;
  };

  const lineHtml = (line) => `<li class="kt-line"><a class="kt-line__pic" href="#/p/${line.item.h}" tabindex="-1" aria-hidden="true">${cover(line.item, '', 240)}</a>
    <div class="kt-line__copy"><p class="kt-line__name">${safe(line.name)}</p><p>${safe(line.format)}</p>${line.kind === 'club' ? '<p class="kc-gift-tag">Suscripción simulada</p>' : ''}<div class="kt-line__do">${stepper(line.key, line.q, line.name)}<button type="button" class="kt-link" data-quitar="${safe(line.key)}" aria-label="Quitar ${safe(line.name)}, ${safe(line.format)}">Quitar</button></div></div>
    <p class="kt-line__price">${euro(line.cents * line.q)}${line.q > 1 ? `<small>${euro(line.cents)} cada uno</small>` : ''}${line.kind === 'club' ? '<small>por entrega</small>' : ''}</p></li>`;

  const drawCart = (now) => {
    for (const badge of root.querySelectorAll('[data-unidades]')) badge.textContent = now.units;
    if (!now.lines.length) {
      drawerBody.innerHTML = `<div class="kt-empty"><p>Tu ritual está vacío.</p><a class="kc-btn" href="#/p/matcha-premium">Empezar por Matcha Premium</a><a class="kt-link" href="#/catalogo/todo">Ver todo el catálogo</a></div>`;
      drawerPay.innerHTML = '';
      return;
    }
    drawerBody.innerHTML = `${goalsHtml(now)}<ul class="kt-lines" role="list">${now.lines.map(lineHtml).join('')}</ul>
      ${now.gifts.length ? `<h3 class="kc-cart-title">Regalos de nuestra parte</h3><ul class="kt-lines" role="list">${now.gifts.map(giftHtml).join('')}</ul>` : ''}
      ${now.refused.length ? '<button type="button" class="kt-link" data-con-regalos>Recuperar mis regalos</button>' : ''}
      ${recsHtml(now)}
      ${now.club.length ? '' : '<div class="kc-cart-club"><p><strong>Convierte tu compra en un ritual</strong><span>Recibe Matcha Premium cada dos o tres meses.</span></p><a href="#/club">Comparar con la compra única</a></div>'}
      <button type="button" class="kt-link" data-vaciar>Vaciar la cesta</button>`;
    drawerPay.innerHTML = `${rowsHtml(now)}<a class="kc-btn kt-pay" href="#/resumen">Finalizar compra · ${euro(now.total + (now.ship || 0))}</a><p class="kt-small">Prueba sin pago. No se crea ningún pedido.</p>`;
  };

  /* Pages */
  const priceFrom = (item) => {
    const prices = item.v.filter((variant) => variant.c).map((variant) => variant.c);
    if (item.s !== 'prueba' || !prices.length) return states[item.s];
    return `${prices.length > 1 ? 'Desde ' : ''}${euro(Math.min(...prices))}`;
  };
  const card = (item) => {
    const formats = item.dig || item.pack || !item.v.length ? '' : item.v.map((variant) => variant.t.split(',')[0]).join(', ');
    return `<li class="kt-card"><a href="#/p/${item.h}"><span class="kt-card__pic">${cover(item, '', 480, '(min-width: 990px) 24vw, 46vw')}</span><strong>${safe(item.n)}</strong><span>${safe(priceFrom(item))}</span>${formats ? `<small>${safe(formats)}</small>` : ''}</a></li>`;
  };

  const pages = {
    catalogo(family = 'todo') {
      const list = family === 'todo' ? items : items.filter((item) => item.f.includes(family));
      const name = families.find(([key]) => key === family)?.[1] || 'Todos';
      return {
        title: family === 'todo' ? 'Catálogo' : name,
        html: `<header class="kt-head"><h1 tabindex="-1">${family === 'todo' ? 'Todo el catálogo' : safe(name)}</h1><nav aria-label="Familias"><ul role="list">${families.map(([key, label]) => `<li><a href="#/catalogo/${key}"${key === family ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul></nav></header>
          ${list.length ? `<ul class="kt-grid" role="list">${list.map(card).join('')}</ul>` : `<div class="kt-empty"><p>Todavía no hay accesorios en la tienda.</p><span>Batidor, cuenco y cuchara aparecerán aquí cuando existan como productos, con su foto y su precio.</span><a class="kt-link" href="#/catalogo/matcha">Ver los matchas</a></div>`}`,
      };
    },
    p(handle) {
      const item = byHandle.get(handle);
      if (!item) return pages.catalogo();
      const buyable = item.s === 'prueba';
      const first = item.v.find((variant) => variant.c) || item.v[0];
      const premium = item.h === 'matcha-premium';
      const related = items.filter((other) => other.h !== item.h && other.s === 'prueba' && !other.pack && (premium ? ['kohi-cha-latte-vainilla', 'kohi-cha-culinario', 'kohi-cha-art-of-matcha', 'kohi-cha-matcha-ceremonial'].includes(other.h) : other.h === 'matcha-premium' || (item.lat ? other.lat : item.dig ? other.dig : other.f[0] === item.f[0] && !other.lat))).slice(0, 4);
      const gallery = item.pack ? cover(item) : item.i.length ? `<div class="kt-gallery__main" data-foto>${picture(item.i[0], item.n, 1080, '(min-width: 990px) 50vw, 100vw')}</div>${item.i.length > 1 ? `<div class="kt-gallery__small">${item.i.map((file, index) => `<button type="button" data-ver-foto="${file}" aria-label="Ver la foto ${index + 1}" aria-pressed="${index === 0}">${picture(file, '', 240)}</button>`).join('')}</div>` : ''}` : cover(item);
      const formats = item.v.length && !item.dig && !item.pack ? `<fieldset class="kt-formats"><legend>Formato</legend>${item.v.map((variant) => `<label><input type="radio" name="formato" value="${variant.id}"${variant === first ? ' checked' : ''}${buyable && !variant.c ? ' disabled' : ''}><span><b>${safe(variant.t)}</b>${variant.c ? euro(variant.c) : buyable ? 'A consultar' : ''}</span></label>`).join('')}</fieldset>` : '';
      const modes = premium ? `<fieldset class="kt-mode"><legend>Cómo quieres comprarlo</legend><label><input type="radio" name="modo" value="una" checked><span><b>Compra única</b>Eliges formato y cantidad. No se repite.</span></label><label><input type="radio" name="modo" value="club"><span><b>Ritual Club</b>Entregas programadas a un precio menor.</span></label></fieldset>` : '';
      return {
        title: item.n,
        html: `<article class="kt-product" data-producto="${item.h}"><div class="kt-gallery">${gallery}</div>
          <div class="kt-buy"><h1 tabindex="-1">${safe(item.n)}</h1><p class="kt-buy__lead">${safe(item.d)}</p>
          ${modes}<div data-una>${formats}
          ${buyable ? `<p class="kt-buy__price"><strong data-precio></strong> <span data-porcion></span></p>
            <div class="kt-buy__go"><div class="kt-qty" role="group" aria-label="Cantidad"><button type="button" data-cantidad="-1" aria-label="Quitar una unidad">−</button><output data-cuantas>1</output><button type="button" data-cantidad="1" aria-label="Añadir una unidad">+</button></div><button type="button" class="kc-btn" data-comprar>Añadir a la cesta</button></div>
            <p class="kt-small" data-stock></p>${premium ? `<p class="kt-gift">Con Matcha Premium te llevas ${safe(config.gifts[0].name)}.</p>` : ''}`
    : `<p class="kt-buy__price"><strong>${safe(states[item.s])}</strong></p><p class="kt-small">${item.s === 'profesional' ? 'Se vende a negocios, con un precio según el volumen. No entra en la cesta de particulares.' : item.s === 'falta' ? 'No se puede añadir a la cesta todavía.' : 'Puedes conocerlo, pero todavía no se puede añadir a la cesta.'}</p>`}</div>
          ${premium ? `<div data-club hidden>${plansHtml(true)}</div>` : ''}
          ${item.i.length === 1 || premium ? '<p class="kt-small">Foto orientativa. El envase y la etiqueta finales pueden cambiar.</p>' : ''}</div></article>
          ${buyable && !item.dig && !item.pack && item.v.filter((variant) => variant.c).length > 1 ? compareHtml(item) : ''}
          ${item.pack ? `<section class="kt-part"><h2>Qué incluye</h2><ul class="kt-grid" role="list">${item.pack.map((part) => card(byHandle.get(part))).join('')}</ul></section>` : ''}
          ${related.length ? `<section class="kt-part"><h2>Combina bien con</h2><ul class="kt-grid" role="list">${related.map(card).join('')}</ul></section>` : ''}`,
      };
    },
    club() {
      return {
        title: 'Ritual Club',
        html: `<header class="kt-head"><h1 tabindex="-1">Tu ritual favorito, siempre contigo.</h1><p>Matcha Premium en casa cada dos o tres meses. Elige un plan y míralo en la cesta. Es una simulación: no se cobra ninguna cuota.</p></header>${plansHtml()}
          <section class="kt-part"><h2>Compra única o Ritual Club</h2><div class="kt-scroll" tabindex="0" role="region" aria-label="Comparación"><table class="kt-table"><thead><tr><td></td><th scope="col">Compra única</th><th scope="col">Ritual Club</th></tr></thead><tbody>
          <tr><th scope="row">Precio</th><td>El de cada formato</td><td>El de tu plan, en cada entrega</td></tr><tr><th scope="row">Entrega</th><td>Una vez</td><td>Cada 2 o 3 meses, según el plan</td></tr><tr><th scope="row">Envío</th><td colspan="2">${euro(config.shipPrice)}, gratuito desde ${count.format(config.shipGoal / 100)} €</td></tr><tr><th scope="row">Regalos</th><td>Según tu pedido</td><td>Los del plan</td></tr></tbody></table></div></section>`,
      };
    },
    resumen() {
      const now = work();
      if (!now.lines.length) return { title: 'Resumen', html: '<div class="kt-empty"><h1 tabindex="-1">Tu ritual está vacío.</h1><a class="kc-btn" href="#/p/matcha-premium">Empezar por Matcha Premium</a></div>' };
      return {
        title: 'Resumen de tu compra',
        html: `<div class="kt-summary"><h1 tabindex="-1">Resumen de tu compra</h1><p>Hasta aquí llega la prueba. En la tienda real, el siguiente paso sería el pago seguro de Shopify.</p>
          <ul class="kt-lines" role="list">${now.lines.map((line) => `<li class="kt-line"><div class="kt-line__pic">${cover(line.item, '', 240)}</div><div class="kt-line__copy"><p class="kt-line__name">${safe(line.name)}</p><p>${safe(line.format)}</p><p>${line.q} ${line.q === 1 ? 'unidad' : 'unidades'}</p></div><p class="kt-line__price">${euro(line.cents * line.q)}</p></li>`).join('')}${now.gifts.map((gift) => giftHtml(gift).replace(/<button.*?<\/button>/, '')).join('')}</ul>
          ${rowsHtml(now)}${now.club.length ? `<p>Tu suscripción se repetiría así: ${now.club.map((line) => `${safe(line.plan.name)}, ${euro(line.cents * line.q)} más envío cada ${line.plan.months} meses`).join('; ')}.</p>` : ''}
          <div class="kt-actions"><button type="button" class="kc-btn" data-abrir>Cambiar la cesta</button><a class="kt-link" href="#/catalogo/todo">Seguir comprando</a></div></div>`,
      };
    },
  };

  const cups = (grams) => Math.floor(grams / config.dose);
  function compareHtml(item) {
    return `<section class="kt-part"><h2>Compara los formatos</h2><div class="kt-scroll" tabindex="0" role="region" aria-label="Formatos"><table class="kt-table"><thead><tr><th scope="col">Formato</th><th scope="col">Precio</th><th scope="col">Por gramo</th>${item.lat ? '' : `<th scope="col">Tazas de ${config.dose} g</th><th scope="col">Por taza</th>`}</tr></thead><tbody>${item.v.filter((variant) => variant.c).map((variant) => `<tr><th scope="row">${safe(variant.t)}</th><td>${euro(variant.c)}</td><td>${euro(variant.c / variant.g)}</td>${item.lat ? '' : `<td>${cups(variant.g)}</td><td>${euro((variant.c / variant.g) * config.dose)}</td>`}</tr>`).join('')}</tbody></table></div></section>`;
  }
  function plansHtml(short = false) {
    const premium = byHandle.get('matcha-premium');
    return `<ul class="kt-plans${short ? ' kt-plans--short' : ''}" role="list">${config.plans.map((plan) => {
      const single = premium.v.find((variant) => variant.g === plan.grams)?.c * plan.units;
      const gifts = config.gifts.filter((gift) => plan.gifts.includes(gift.slot)).map((gift) => gift.name);
      return `<li><h3>${safe(plan.name)}</h3><p>${planSize(plan)} de Matcha Premium cada ${plan.months} meses</p><p class="kt-plans__price"><strong>${euro(plan.cents)}</strong> por entrega${single > plan.cents ? `<span>${euro(single)} en compra única, ${euro(single - plan.cents)} menos</span>` : ''}</p>${short ? '' : `<p>${safe(gifts.join(', '))}</p>`}<button type="button" class="kc-btn" data-anadir="club|${safe(plan.name)}" data-abre aria-label="Probar ${safe(plan.name)} en la cesta">Probar en la cesta</button></li>`;
    }).join('')}</ul>`;
  }

  const productNow = () => {
    const box = view.querySelector('[data-producto]');
    if (!box) return null;
    const item = byHandle.get(box.dataset.producto);
    const id = box.querySelector('input[name="formato"]:checked')?.value || item.v[0]?.id;
    return { box, item, variant: item.v.find((variant) => String(variant.id) === String(id)) };
  };
  let chosen = 1;
  const drawProduct = () => {
    const now = productNow();
    if (!now?.variant?.c) return;
    const { box, item, variant } = now;
    box.querySelector('[data-precio]').textContent = euro(variant.c * chosen);
    box.querySelector('[data-cuantas]').textContent = chosen;
    const each = item.f[0] === 'matcha' && !item.lat ? `${euro((variant.c / variant.g) * config.dose)} por taza de ${config.dose} g` : '';
    box.querySelector('[data-porcion]').textContent = [chosen > 1 ? `${euro(variant.c)} cada uno` : '', each].filter(Boolean).join(' · ');
    box.querySelector('[data-stock]').textContent = item.h === 'matcha-premium' ? `Todos los formatos salen del mismo fondo. Quedan ${weight(config.pool - work().grams)} sin reservar en esta prueba.` : item.dig ? 'En la prueba no se entrega ningún archivo.' : 'Sin existencias en Shopify. Solo se puede añadir en esta prueba.';
  };

  /* Moving around */
  const say = (text) => { said.textContent = ''; requestAnimationFrame(() => { said.textContent = text; }); };
  const openCart = () => { drawCart(work()); if (!drawer.open) drawer.showModal(); };
  const refresh = () => {
    drawCart(work());
    drawProduct();
    if (location.hash.startsWith('#/resumen')) view.innerHTML = pages.resumen().html;
  };
  let started = false;
  const go = () => {
    const [, page = 'catalogo', value] = location.hash.split('/');
    const result = (Object.hasOwn(pages, page) ? pages[page] : pages.catalogo)(value ? decodeURIComponent(value) : undefined);
    if (drawer.open) drawer.close();
    view.innerHTML = result.html;
    for (const link of root.querySelectorAll('.kt-bar nav a')) link.toggleAttribute('aria-current', location.hash.startsWith(link.hash));
    chosen = 1;
    drawProduct();
    drawCart(work());
    if (started) {
      root.scrollIntoView({ block: 'start', behavior: 'instant' });
      view.querySelector('h1')?.focus({ preventScroll: true });
    }
    started = true;
  };

  root.addEventListener('click', (event) => {
    if (event.target === drawer) return drawer.close();
    const button = event.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    let message = '';
    const inCart = drawerBody.contains(button);
    if ('abrir' in data) return openCart();
    if ('cerrar' in data) return drawer.close();
    if ('verFoto' in data) {
      view.querySelector('[data-foto]').innerHTML = picture(data.verFoto, productNow().item.n, 1080, '(min-width: 990px) 50vw, 100vw');
      for (const other of view.querySelectorAll('[data-ver-foto]')) other.setAttribute('aria-pressed', String(other === button));
      return;
    }
    if ('cantidad' in data) { chosen = Math.max(1, Math.min(MAX, chosen + Number(data.cantidad))); return drawProduct(); }
    if ('comprar' in data) {
      const { item, variant } = productNow();
      const key = `item|${item.h}|${variant.id}`;
      message = setLine(key, quantityOf(key) + chosen);
      if (message) { refresh(); view.querySelector('[data-stock]').textContent = message; return say(message); }
      chosen = 1;
      drawProduct();
      openCart();
      return say(`${item.n} añadido`);
    }
    const key = data.anadir || data.mas || data.menos || data.quitar;
    if (key) {
      const before = quantityOf(key);
      message = setLine(key, 'quitar' in data ? 0 : before + ('menos' in data ? -1 : 1)) || ('anadir' in data ? 'Añadido a tu ritual' : '');
      if ('abre' in data) openCart();
    } else if ('sinRegalo' in data) { order.out = [...new Set([...order.out, data.sinRegalo])]; save(); }
    else if ('conRegalos' in data) { order.out = []; save(); }
    else if ('vaciar' in data) { order = { lines: [], out: [] }; save(); message = 'Cesta vacía'; }
    else return;
    const again = data.mas ? `[data-mas="${CSS.escape(data.mas)}"]` : data.menos ? `[data-menos="${CSS.escape(data.menos)}"]` : '';
    const top = drawerBody.scrollTop;
    refresh();
    drawerBody.scrollTop = top;
    if (inCart) ((again && drawerBody.querySelector(again)) || drawer.querySelector('h2')).focus({ preventScroll: true });
    if (message) say(message);
  });
  root.addEventListener('change', (event) => {
    if (event.target.name === 'formato') drawProduct();
    if (event.target.name === 'modo') {
      view.querySelector('[data-una]').hidden = event.target.value !== 'una';
      view.querySelector('[data-club]').hidden = event.target.value !== 'club';
    }
  });
  drawer.addEventListener('click', (event) => { const link = event.target.closest('a[href^="#/"]'); if (link && link.hash === location.hash) drawer.close(); });
  window.addEventListener('hashchange', go);
  window.addEventListener('storage', (event) => { if (event.key === KEY) { order = load(); refresh(); } });
  go();
})();
