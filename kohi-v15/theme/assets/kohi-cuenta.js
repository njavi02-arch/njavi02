/*
  Customer area (sections/kohi-cuenta.liquid). Each part is a function that returns its HTML when its address is opened:
  #pedidos, #pedido/1042, #favoritos, #lista/<id>… Data comes from the Customer Account API through kohi-cuenta-base.js;
  every group of data is asked for on its own, so one that fails leaves the others working and offers to try again.
*/
const kohiCuentaArea = () => {
  const root = document.querySelector('[data-kq]');
  const K = window.KohiCuenta;
  if (!root || !K) return;
  const read = (name) => JSON.parse(root.querySelector(`script[data-kq-${name}]`)?.textContent || 'null');
  const set = read('config');
  const recipes = read('recetas') || [];
  const view = root.querySelector('[data-vista]');
  const dialog = root.querySelector('[data-ventana]');
  const pane = root.querySelector('[data-ventana-cuerpo]');
  const to = set.to;
  const DAY = 864e5;

  /* ---------- Small tools ---------- */
  const safe = (text) => String(text ?? '').replace(/[&<>"']/g, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[sign]);
  const web = (url) => (/^(https:\/\/|\/|#)/.test(url || '') ? url : '');
  const coin = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  const euro = (cents) => coin.format(cents / 100);
  const money = (value) => (value ? new Intl.NumberFormat('es-ES', { style: 'currency', currency: value.currencyCode }).format(value.amount) : '');
  const cents = (value) => Math.round(Number(value?.amount || 0) * 100);
  const date = (value, year = true) => new Date(value).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', ...(year && { year: 'numeric' }) });
  const many = (number, one, more) => `${number} ${number === 1 ? one : more}`;
  const plain = (text) => String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const size = (url, width) => (url ? `${url.split('?')[0]}?${new URLSearchParams([...new URLSearchParams(url.split('?')[1] || '')].filter(([key]) => key !== 'width').concat([['width', width]]))}` : '');
  const photo = (url, alt = '', width = 480) => (url ? `<img src="${safe(size(url, width))}" alt="${safe(alt)}" loading="lazy" decoding="async">` : '');
  const grams = (text) => { const found = plain(text || '').match(/([\d.,]+)\s*(kg|g)\b/); return found ? Math.round(Number(found[1].replace(',', '.')) * (found[2] === 'kg' ? 1000 : 1)) : 0; };
  const digits = (id) => Number(String(id || '').split('/').pop().split('?')[0]) || null;
  const button = (text, action, data = {}, kind = 'line') => `<button type="button" class="${kind === 'link' ? 'kq-link' : `kc-btn${kind === 'line' ? ' kq-btn--line' : ''}`}" data-hacer="${action}"${Object.entries(data).map(([key, value]) => ` data-${key}="${safe(value)}"`).join('')}>${text}</button>`;
  const link = (text, href, kind = 'link') => `<a class="${kind === 'link' ? 'kq-link' : `kc-btn${kind === 'line' ? ' kq-btn--line' : ''}`}" href="${safe(href)}">${text}</a>`;
  const top = (title, lead = '', back = '') => `<header class="kq-top">${back}<h1 tabindex="-1">${title}</h1>${lead ? `<p>${lead}</p>` : ''}</header>`;
  const back = (text, href) => `<a class="kq-back" href="${href}">${text}</a>`;
  const empty = (title, text, ...actions) => `<div class="kq-empty"><h2>${title}</h2><p>${text}</p><div class="kq-do">${actions.join('')}</div></div>`;
  const row = (title, more, body) => `<section class="kq-part"><div class="kq-part__head"><h2>${title}</h2>${more}</div>${body}</section>`;

  /* ---------- Products ---------- */
  const familyOf = (name, kind) => {
    const text = plain(`${name} ${kind || ''}`);
    if (/profesional|vending/.test(text)) return 'profesional';
    if (/protein/.test(text)) return 'protein';
    if (/pack|collection|trio/.test(text)) return 'packs';
    if (/digital|ritual|art of|masterclass|recipe/.test(text)) return 'digital';
    if (/thermo|vaso|accesorio/.test(text)) return 'accesorios';
    if (/latte/.test(text)) return 'lattes';
    return 'matcha';
  };
  const families = { matcha: 'Matcha', lattes: 'Lattes', packs: 'Packs', accesorios: 'Accesorios', digital: 'Guías digitales', protein: 'Protein', profesional: 'Profesionales' };
  const usesOf = (item) => item.u || (item.f === 'lattes' ? ['latte'] : item.f === 'protein' ? ['shaker'] : /culinario/i.test(item.n) ? ['cocina'] : /ceremonial/i.test(item.n) ? ['te'] : item.f === 'matcha' ? ['te', 'latte', 'cocina'] : []);
  const goods = (() => {
    const mine = read('catalogo');
    if (mine) return mine.map((item) => ({ ...item, f: familyOf(item.n, item.k), v: item.v.map((variant) => ({ ...variant, g: grams(variant.t || item.n) })) }));
    const shop = document.querySelector('[data-kc-prueba]');
    if (!shop) return [];
    const { cdn } = JSON.parse(shop.querySelector('script[data-config]').textContent);
    return JSON.parse(shop.querySelector('script[data-catalogo]').textContent).map((item) => {
      const sold = item.s === 'prueba' ? item.v.filter((variant) => variant.c) : [];
      return { h: item.h, n: item.n, k: item.k, d: item.d, u: item.u, f: item.f[0] === 'professional' ? 'profesional' : item.f[0], img: item.i[0] ? cdn + item.i[0] : '', url: item.l && item.s !== 'prueba' ? item.l : `${to.tienda}#/p/${item.h}`, s: sold.length ? 'venta' : ['proximo', 'origen', 'falta', 'precio'].includes(item.s) ? 'proximo' : 'no', v: sold.map((variant) => ({ id: variant.id, t: item.dig ? '' : variant.t, c: variant.c, g: variant.g, a: 1 })) };
    });
  })();
  const byHandle = new Map(goods.map((item) => [item.h, item]));
  const byVariant = new Map(goods.flatMap((item) => item.v.map((variant) => [variant.id, { item, variant }])));
  const open = (item) => (item?.v || []).filter((variant) => variant.a);
  const pick = (item, id) => open(item).find((variant) => variant.id === id) || open(item)[0];
  const stateOf = (item) => (!item || item.s === 'no' ? 'No disponible ahora' : item.s === 'proximo' ? 'Próximo lanzamiento' : open(item).length ? '' : 'Temporalmente no disponible');
  const chooser = (item, chosen, name = 'formato') => {
    const list = open(item);
    if (list.length < 2) return `<p class="kq-one">${safe(list[0]?.t || '')}</p>`;
    return `<label class="kq-pick"><span class="visually-hidden">Formato de ${safe(item.n)}</span><select data-${name}>${list.map((variant) => `<option value="${variant.id}"${variant.id === chosen ? ' selected' : ''}>${safe(variant.t)} · ${euro(variant.c)}</option>`).join('')}</select></label>`;
  };
  const picture = (item, name) => (item?.img ? photo(item.img, '', 480) : `<span class="kq-nopic">${safe(name || item?.n || '')}</span>`);
  const card = (item, { chosen, reason = '', heart = true, tools = '', note = '', name = '', key = '' } = {}) => {
    const title = item?.n || name || 'Producto retirado';
    const state = stateOf(item);
    const variant = pick(item, chosen);
    const url = web(item?.url);
    return `<li class="kq-card" data-producto-cuenta="${safe(item?.h || key)}"${key ? ` data-clave="${safe(key)}"` : ''}>
      ${url ? `<a class="kq-card__pic" href="${safe(url)}" tabindex="-1" aria-hidden="true">${picture(item, title)}</a>` : `<span class="kq-card__pic">${picture(item, title)}</span>`}
      ${heart ? `<button type="button" class="kq-fav" data-kq-fav="${safe(item?.h || key)}" aria-label="Favorito: ${safe(title)}">${K.heart}</button>` : ''}
      <h3>${url ? `<a href="${safe(url)}">${safe(title)}</a>` : safe(title)}</h3>
      ${reason ? `<p class="kq-why">${reason}</p>` : ''}
      ${variant ? `${chooser(item, variant.id)}<p class="kq-price" data-precio-de>${euro(variant.c)}</p>${variant.p ? `<p class="kq-meta">Bajo pedido. Plazo de entrega: ${safe(variant.p)}</p>` : ''}` : `<p class="kq-state">${state}</p>`}
      ${note ? `<p class="kq-note">${note}</p>` : ''}
      <div class="kq-card__do">${variant ? button('Añadir al carrito', 'anadir', {}, 'full') : item?.s === 'proximo' || (item?.s === 'agotado' && !item.v?.length) ? bell(item) : ''}${tools}</div>
    </li>`;
  };
  const bell = (item) => `<button type="button" class="kc-btn kq-btn--line" data-seguir="${safe(item.h)}" aria-pressed="false"><span data-texto>Avísame</span><span class="visually-hidden"> de ${safe(item.n)}</span></button>`;
  const grid = (cards) => `<ul class="kq-grid" role="list">${cards.join('')}</ul>`;

  /* Puts products in the cart of the shop and says which ones it could not. The private preview uses its own trial cart. */
  const addToCart = async (lines) => {
    if (set.trial) { document.dispatchEvent(new CustomEvent('kohi:probar', { detail: lines.map(({ item, variant, q }) => ({ h: item.h, id: variant.id, q })) })); return []; }
    const failed = [];
    for (const { item, variant, q } of lines) {
      const reply = await fetch(`${K.set.root}cart/add.js`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [{ id: variant.id, quantity: q, ...(variant.p ? { properties: { Disponibilidad: `Bajo pedido. Plazo de entrega: ${variant.p}` } } : {}) }] }) }).catch(() => null);
      if (!reply?.ok) failed.push(item.n);
    }
    if (failed.length < lines.length) { if (failed.length) K.tab.put('kohi-cuenta-falta', failed); location.assign(to.carrito); }
    return failed;
  };

  /* ---------- Data of the customer ---------- */
  const ADDRESS = 'id firstName lastName address1 address2 city zip zoneCode territoryCode phoneNumber formatted';
  const ORDER = `id name number createdAt processedAt cancelledAt financialStatus fulfillmentStatus requiresShipping statusPageUrl
    totalPrice { amount currencyCode } subtotal { amount currencyCode } totalShipping { amount currencyCode } totalRefunded { amount currencyCode } totalTax { amount currencyCode }
    shippingAddress { formatted } taxInvoices { invoiceNumber url }
    returnInformation { returnableLineItems(first: 1) { nodes { quantity } } } returns(first: 5) { nodes { id name status } }
    lineItems(first: 50) { nodes { id title variantTitle quantity variantId requiresShipping customAttributes { key value } image { url altText } price { amount currencyCode } totalPrice { amount currencyCode } } }
    fulfillments(first: 10) { nodes { id createdAt estimatedDeliveryAt latestShipmentStatus trackingInformation { company number url } } }`;
  const queries = {
    inicio: [`query Inicio($ids: [HasMetafieldsIdentifier!]!) { customer { id firstName lastName creationDate tags emailAddress { emailAddress marketingState } phoneNumber { phoneNumber } defaultAddress { id } addresses(first: 50) { nodes { ${ADDRESS} } } metafields(identifiers: $ids) { key value } } }`, () => ({ ids: [{ namespace: 'kohi_avisos', key: 'productos' }] }), (data) => data.customer],
    pedidos: [`query Pedidos($after: String) { customer { id orders(first: 20, after: $after, sortKey: PROCESSED_AT, reverse: true) { nodes { ${ORDER} } pageInfo { hasNextPage endCursor } } } }`, () => ({ after: null }), (data) => data.customer.orders],
    suscripciones: [`query Suscripciones { customer { id subscriptionContracts(first: 20) { nodes { id status createdAt nextBillingDate appEligibleForCustomerActions lastPaymentStatus billingPolicy { interval intervalCount { count } } deliveryPolicy { interval intervalCount { count } } deliveryPrice { amount currencyCode } deliveryMethod { __typename ... on SubscriptionDeliveryMethodShipping { address { address1 address2 zip city } } } lines(first: 20) { nodes { id title variantTitle quantity currentPrice { amount currencyCode } image { url altText } } } orders(first: 10, reverse: true) { nodes { id name processedAt totalPrice { amount currencyCode } } } upcomingBillingCycles(first: 4) { nodes { cycleIndex billingAttemptExpectedDate skipped status } } } } } }`, () => ({}), (data) => data.customer.subscriptionContracts.nodes],
    saldo: ['query Saldo { customer { id storeCreditAccounts(first: 5) { nodes { id balance { amount currencyCode } expirableBalance { amount currencyCode } transactions(first: 20, reverse: true) { nodes { amount { amount currencyCode } balanceAfterTransaction { amount currencyCode } createdAt event } } } } } }', () => ({}), (data) => data.customer.storeCreditAccounts.nodes],
    pagos: ['query Pagos { customer { id creditCards(first: 20) { nodes { id brand lastDigits expiryMonth expiryYear expiresSoon default } } } }', () => ({}), (data) => data.customer.creditCards.nodes],
    ventajas: ['query Ventajas { customer { id metafield(namespace: "kohi_cuenta", key: "ventajas") { value } } }', () => ({}), (data) => { try { return JSON.parse(data.customer.metafield?.value || '[]'); } catch (error) { return []; } }],
  };
  let answers = {};
  const need = (name) => {
    const [query, variables, take] = queries[name];
    answers[name] ||= K.gql(query, variables()).then(take).catch((error) => { delete answers[name]; throw error; });
    return answers[name];
  };
  /* For the parts of a page that can do without an answer. */
  const maybe = (name) => need(name).catch(() => null);
  const forget = (...names) => { for (const name of names) delete answers[name]; };
  const act = async (query, variables) => {
    const data = await K.gql(query, variables);
    const wrong = Object.values(data)[0].userErrors?.[0];
    if (wrong) throw Object.assign(new Error('user'), { text: wrong.message });
  };

  /* ---------- Orders ---------- */
  const shipments = (order) => order.fulfillments.nodes;
  const arrived = (order) => shipments(order).length > 0 && shipments(order).every((parcel) => ['DELIVERED', 'PICKED_UP'].includes(parcel.latestShipmentStatus));
  /* The label exists but the carrier does not have the parcel yet. */
  const waiting = (order) => shipments(order).length > 0 && shipments(order).every((parcel) => ['LABEL_PURCHASED', 'LABEL_PRINTED', 'CONFIRMED'].includes(parcel.latestShipmentStatus));
  const statusOf = (order) => {
    if (order.cancelledAt) return 'Cancelado';
    if (order.financialStatus === 'REFUNDED') return 'Reembolsado';
    if (order.fulfillmentStatus === 'FULFILLED' || order.fulfillmentStatus === 'PARTIALLY_FULFILLED') {
      if (!order.requiresShipping) return 'Completado';
      const last = shipments(order).map((parcel) => parcel.latestShipmentStatus);
      if (waiting(order)) return 'Preparado, espera al transportista';
      if (last.some((state) => ['FAILURE', 'DELAYED'].includes(state))) return 'Con retraso o incidencia';
      if (last.includes('ATTEMPTED_DELIVERY')) return 'Han intentado entregarlo';
      if (last.includes('OUT_FOR_DELIVERY')) return 'En reparto';
      if (last.includes('READY_FOR_PICKUP')) return 'Listo para recoger';
      if (order.fulfillmentStatus === 'PARTIALLY_FULFILLED') return 'Enviado en parte';
      if (arrived(order)) return 'Entregado';
      return last.some((state) => ['IN_TRANSIT', 'CARRIER_PICKED_UP'].includes(state)) ? 'En camino' : 'Enviado';
    }
    if (order.financialStatus === 'PENDING') return 'Pendiente de pago';
    if (order.fulfillmentStatus === 'ON_HOLD') return 'En espera';
    return order.fulfillmentStatus === 'IN_PROGRESS' ? 'En preparación' : 'Pendiente de preparar';
  };
  /* A parcel whose carrier never says "delivered" stops being an open order after three weeks. */
  const moving = (order) => !['Cancelado', 'Reembolsado', 'Completado', 'Entregado'].includes(statusOf(order)) && Date.now() - new Date(order.processedAt) < (shipments(order).length ? 21 : 60) * DAY;
  const payment = { AUTHORIZED: 'Autorizado', EXPIRED: 'Caducado', PAID: 'Pagado', PARTIALLY_PAID: 'Pagado en parte', PARTIALLY_REFUNDED: 'Reembolsado en parte', PENDING: 'Pendiente', REFUNDED: 'Reembolsado', VOIDED: 'Anulado' };
  const asked = (line) => line.customAttributes?.find((note) => note.key === 'Disponibilidad')?.value;
  const steps = (order) => {
    if (order.cancelledAt || !order.requiresShipping) return '';
    const parcel = shipments(order)[0];
    const now = arrived(order) ? 4 : parcel && !waiting(order) ? 3 : 2;
    const names = ['Pedido', order.lineItems.nodes.some(asked) ? 'Lo pedimos para ti' : 'Preparación', 'Envío', 'Entrega'];
    return `<ol class="kq-steps" aria-label="Estado del pedido: ${statusOf(order)}">${names.map((name, index) => `<li data-paso="${index + 1 < now || now === 4 ? 'hecho' : index + 1 === now ? 'ahora' : 'falta'}">${name}</li>`).join('')}</ol>`;
  };
  const thumbs = (order, most = 4) => {
    const lines = order.lineItems.nodes;
    return `<div class="kq-thumbs">${lines.slice(0, most).map((line) => `<span>${line.image ? photo(line.image.url, '', 160) : ''}</span>`).join('')}${lines.length > most ? `<span class="kq-thumbs__more">+${lines.length - most}</span>` : ''}</div>`;
  };
  const named = (order) => order.lineItems.nodes.map((line) => `${line.title}${line.quantity > 1 ? ` × ${line.quantity}` : ''}`).join(', ');
  const tracking = (order) => shipments(order).flatMap((parcel) => parcel.trackingInformation.map((info) => ({ ...info, due: parcel.estimatedDeliveryAt })));
  const follow = (order) => {
    const info = tracking(order)[0];
    if (!info) return '';
    return web(info.url) ? `<a class="kc-btn" href="${safe(info.url)}" target="_blank" rel="noopener">Seguir el envío</a>` : `<p class="kq-track">${safe(info.company || 'Seguimiento')}: <strong>${safe(info.number)}</strong> ${button('Copiar', 'copiar', { texto: info.number }, 'link')}</p>`;
  };
  /* What a customer can ask for at each point. Every link opens the form with the order filled in; the store decides. */
  const request = (kind, order, text) => link(text, `${to.gestion}${to.gestion.includes('?') ? '&' : '?'}tipo=${kind}&pedido=${order.number}#solicitud`, 'line');
  const options = (order) => {
    if (order.cancelledAt || order.financialStatus === 'REFUNDED') return '';
    if (!order.requiresShipping) return request('problema', order, 'Tengo un problema');
    /* Long after the 14 days only the problem remains: a faulty product is always covered. */
    const recent = shipments(order).some((parcel) => Date.now() - new Date(parcel.createdAt) < 45 * DAY);
    if (arrived(order)) return (recent ? request('devolver', order, 'Pedir la devolución') : '') + request('problema', order, recent ? 'Llegó mal' : 'Tengo un problema');
    if (shipments(order).length && !waiting(order)) return request('seguimiento', order, 'No me llega') + request('devolver', order, 'Pedir la devolución');
    return request('cancelar', order, 'Pedir la cancelación') + request('direccion', order, 'Corregir la dirección');
  };
  const orderRow = (order) => `<li class="kq-order">
      <a class="kq-order__pics" href="#pedido/${order.number}" tabindex="-1" aria-hidden="true">${thumbs(order)}</a>
      <div><p class="kq-order__state">${statusOf(order)}</p><h2><a href="#pedido/${order.number}">${safe(named(order))}</a></h2><p class="kq-meta">Pedido ${safe(order.name)} · ${date(order.processedAt)} · ${money(order.totalPrice)}</p></div>
      <div class="kq-order__do">${button('Volver a comprar', 'repetir', { pedido: order.number })}${link('Ver pedido', `#pedido/${order.number}`)}</div>
    </li>`;

  /* ---------- What each customer should see first ---------- */
  const matchaLines = (orders) => orders.flatMap((order) => (order.cancelledAt ? [] : order.lineItems.nodes.map((line) => ({ ...line, when: order.processedAt, g: grams(line.variantTitle) * line.quantity })))).filter((line) => line.g && /matcha/i.test(line.title) && !/latte|protein|collagen/i.test(line.title));
  const answer = (name) => { const record = K.doc().preferencias[name]; return record && !record.x ? record.v : []; };
  const CUPS = { pocas: 2, diaria: 6, varias: 12 };
  /* Only with the cups the customer told us: without them there is no estimate. */
  const refill = (orders) => {
    const cups = CUPS[answer('consumo')[0]];
    const last = matchaLines(orders)[0];
    if (!cups || !last) return null;
    const all = matchaLines(orders).filter((line) => line.when === last.when).reduce((sum, line) => sum + line.g, 0);
    const weeks = Math.round(all / (set.dose * cups));
    return { line: last, g: all, weeks, due: new Date(last.when).getTime() + weeks * 7 * DAY };
  };
  const suggest = (orders = [], most = 8) => {
    const prep = answer('preparacion');
    const cold = answer('temperatura');
    const level = answer('experiencia')[0];
    const liked = new Set(K.favourites().map((entry) => byHandle.get(entry.h)?.f).filter(Boolean));
    const bought = new Set(orders.flatMap((order) => order.lineItems.nodes.map((line) => byVariant.get(digits(line.variantId))?.item.h)));
    const words = { te: 'lo tomas con agua', latte: 'te gusta con leche', cocina: 'lo usas en la cocina', shaker: 'lo preparas en shaker' };
    return goods.filter((item) => item.f !== 'profesional' && open(item).length && !K.has(item.h)).map((item) => {
      let score = 0;
      let reason = '';
      const use = usesOf(item).find((entry) => prep.includes(entry));
      if (use) { score += 4; reason = `Porque ${words[use]}.`; }
      if (item.h === 'matcha-premium') { score += 3; reason ||= 'Nuestro matcha de cada día.'; }
      if (level === 'empiezo' && (item.f === 'lattes' || /recipe/i.test(item.n))) { score += 2; reason ||= 'Fácil para empezar.'; }
      if (cold.includes('frio') && item.f === 'lattes') { score += 1; reason ||= 'Queda bien con hielo.'; }
      if (liked.has(item.f)) { score += 1; reason ||= `Porque has guardado otros de ${families[item.f].toLowerCase()}.`; }
      if (bought.has(item.h)) score -= 5;
      return { item, score, reason };
    }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, most);
  };
  const followed = (me) => {
    const field = me?.metafields?.find((entry) => entry?.key === 'productos');
    if (field) return JSON.parse(field.value);
    return K.onTrial() ? K.home.get('kohi-avisos-prueba')?.state?.productos || [] : [];
  };
  const launches = (me) => {
    const mine = followed(me);
    const future = answer('futuro');
    const wants = (item) => (mine.includes(item.h) ? 3 : 0) + (future.includes(item.f) ? 2 : 0) + (K.has(item.h) ? 2 : 0) + (usesOf(item).some((use) => answer('preparacion').includes(use)) ? 1 : 0);
    return goods.filter((item) => item.s === 'proximo' && item.f !== 'packs' && item.img).map((item) => ({ item, score: wants(item) })).sort((a, b) => b.score - a.score).map(({ item }) => item);
  };

  /* ---------- Benefits ---------- */
  const today = () => new Date().toISOString().slice(0, 10);
  /* The running sign-up promotion, while this customer can still use it: never after a first order. */
  const promo = JSON.parse(document.querySelector('[data-kp-datos]')?.textContent || 'null');
  const promoRow = (orders) => (promo && !orders ? `<li class="kq-perk"><div><h2>−${promo.pct} % en tu primera compra de Matcha Premium</h2><p>No se acumula con regalos, suscripciones ni otras promociones.</p><p class="kq-meta">${[promo.until ? `Hasta el ${promo.until}` : '', promo.live ? '' : 'Vista previa: sin activar'].filter(Boolean).join(' · ')}</p></div><div class="kq-do"><button type="button" class="kq-link" data-kp-open="cuenta">Conseguirlo</button></div></li>` : '');
  const perks = async () => {
    const shared = (set.perks || '').split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((part) => part[0]).map(([titulo, codigo, condiciones, caduca, minimo, productos]) => ({ titulo, codigo, condiciones, caduca, minimo, productos }));
    const own = K.inside() ? await maybe('ventajas') : [];
    return [...(own || []).map((perk) => ({ ...perk, own: true })), ...shared].filter((perk) => perk.titulo && (!perk.caduca || perk.caduca >= today()));
  };
  const perkRow = (perk) => `<li class="kq-perk"><div><h2>${safe(perk.titulo)}</h2><p>${safe(perk.condiciones)}</p><p class="kq-meta">${[perk.own ? 'Solo para ti' : '', perk.productos ? `Vale para ${perk.productos}` : '', perk.minimo ? `Compra mínima de ${euro(Number(String(perk.minimo).replace(',', '.')) * 100)}` : '', perk.caduca ? `Hasta el ${date(`${perk.caduca}T12:00`)}` : ''].filter(Boolean).map(safe).join(' · ')}</p></div>${perk.codigo ? `<div class="kq-do"><code>${safe(perk.codigo)}</code>${button('Copiar código', 'copiar', { texto: perk.codigo })}${link('Usar en mi carrito', `${K.set.root}discount/${encodeURIComponent(perk.codigo)}?redirect=${encodeURIComponent(to.carrito)}`, 'full')}</div>` : '<p class="kq-meta">Se aplica solo en el carrito.</p>'}</li>`;

  /* ---------- Notices ---------- */
  const notices = async () => {
    const list = [];
    const say = (id, when, title, text, href) => list.push({ id, when: new Date(when).getTime(), title, text, href });
    if (K.inside()) {
      const [me, orders, contracts, benefits] = await Promise.all([maybe('inicio'), maybe('pedidos'), maybe('suscripciones'), perks()]);
      for (const order of orders?.nodes || []) {
        if (Date.now() - new Date(order.processedAt) > 45 * DAY || order.cancelledAt) continue;
        const state = statusOf(order);
        const parcel = shipments(order)[0];
        if (parcel) say(`pedido-${order.number}-${plain(state).replace(/\W+/g, '-')}`, parcel.createdAt, `Pedido ${order.name}: ${state.toLowerCase()}`, named(order), `#pedido/${order.number}`);
      }
      for (const contract of contracts || []) {
        const left = new Date(contract.nextBillingDate) - Date.now();
        if (contract.status === 'ACTIVE' && left > 0 && left < 8 * DAY) say(`cobro-${contract.nextBillingDate.slice(0, 10)}`, Date.now(), `Tu próxima entrega se cobra el ${date(contract.nextBillingDate, false)}`, 'Puedes saltarla o pausar la suscripción antes de ese día.', '#suscripciones');
        if (contract.lastPaymentStatus === 'FAILED') say(`pago-${contract.id}`, Date.now(), 'No se ha podido cobrar tu suscripción', 'Revisa el método de pago para no perder la próxima entrega.', '#suscripciones');
      }
      for (const handle of followed(me)) { const item = byHandle.get(handle); if (item && open(item).length) say(`llega-${handle}`, Date.now(), `${item.n} ya se puede comprar`, 'Lo tenías entre tus avisos.', item.url); }
      for (const perk of benefits) if (perk.caduca && new Date(perk.caduca) - Date.now() < 7 * DAY) say(`caduca-${perk.codigo || perk.titulo}`, Date.now(), `${perk.titulo}: termina el ${date(`${perk.caduca}T12:00`, false)}`, perk.condiciones || '', '#descuentos');
    }
    for (const kept of K.favourites()) {
      const item = byHandle.get(kept.h);
      const variant = pick(item, kept.v);
      if (variant && kept.s && kept.s !== 'venta') say(`vuelve-${kept.h}`, Date.now(), `${item.n} ya está disponible`, 'Lo tienes en tus favoritos.', '#favoritos');
      else if (variant && kept.c && variant.c < kept.c) say(`baja-${kept.h}-${variant.c}`, Date.now(), `${item.n} ha bajado de precio`, `De ${euro(kept.c)} a ${euro(variant.c)}.`, '#favoritos');
    }
    const seen = K.doc().leidas;
    return list.map((entry) => ({ ...entry, read: !!seen[entry.id] })).sort((a, b) => a.read - b.read || b.when - a.when);
  };
  const badge = async () => {
    const unread = (await notices()).filter((entry) => !entry.read).length;
    const mark = root.querySelector('[data-sin-leer]');
    mark.hidden = !unread;
    mark.textContent = unread || '';
    mark.setAttribute('aria-label', `${unread} sin leer`);
  };

  /* ---------- Lists ---------- */
  const lists = () => K.alive(K.doc().listas).map(([id, list]) => ({ id, ...list, all: K.alive(list.items).map(([key, record]) => ({ key, ...record })) })).sort((a, b) => (a.a || 0) - (b.a || 0));
  const freshId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const keyOf = (handle, variant) => (variant ? `${handle}|${variant}` : handle);
  const newList = (name, items = []) => { const id = freshId(); K.change((doc, t) => { doc.listas[id] = { t, a: t, n: name.slice(0, 60), items: Object.fromEntries(items.map(([h, v]) => [keyOf(h, v), { t, h, ...(v && { v }) }])) }; }); return id; };
  const putInList = (id, handle, variant) => K.change((doc, t) => { doc.listas[id].items[keyOf(handle, variant)] = { t, h: handle, ...(variant && { v: variant }), n: byHandle.get(handle)?.n }; });
  const takeFromList = (id, key) => K.change((doc, t) => { doc.listas[id].items[key] = { t, x: 1 }; });
  const pack = (value) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(value)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unpack = (text) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (letter) => letter.charCodeAt(0))));
  const cover = (list) => `<div class="kq-thumbs">${list.all.slice(0, 4).map((entry) => `<span>${photo(byHandle.get(entry.h)?.img, '', 160)}</span>`).join('') || '<span></span>'}</div>`;

  /* ---------- Preferences ---------- */
  const questions = [
    ['experiencia', '¿Cómo te llevas con el matcha?', false, [['empiezo', 'Estoy empezando'], ['aveces', 'Lo preparo a veces'], ['siempre', 'Lo preparo a menudo']]],
    ['preparacion', '¿Cómo lo tomas?', true, [['te', 'Con agua'], ['latte', 'Con leche'], ['cocina', 'En recetas'], ['shaker', 'En shaker']]],
    ['temperatura', '¿Frío o caliente?', true, [['caliente', 'Caliente'], ['frio', 'Frío']]],
    ['consumo', '¿Cuántas tazas preparas?', false, [['pocas', 'De 1 a 3 por semana'], ['diaria', 'Una casi cada día'], ['varias', 'Varias al día']]],
    ['formato', '¿Qué tamaño prefieres?', false, [['30', '30 g, para probar'], ['100', '100 g'], ['250', '250 g'], ['500', '500 g o más']]],
    ['accesorios', '¿Te interesan los accesorios?', true, [['vaso', 'Vaso térmico'], ['utensilios', 'Utensilios para prepararlo']]],
    ['futuro', '¿Qué te gustaría ver llegar?', true, [['protein', 'Matcha con proteína'], ['lattes', 'Más lattes'], ['matcha', 'Más matchas para tomar solos'], ['accesorios', 'Accesorios']]],
  ];
  const form = () => `<form class="kq-prefs" data-preferencias>${questions.map(([name, title, several, options]) => `<fieldset><legend>${title}</legend><div class="kq-chips">${options.map(([value, text]) => `<label><input type="${several ? 'checkbox' : 'radio'}" name="${name}" value="${value}"${answer(name).includes(value) ? ' checked' : ''}><span>${text}</span></label>`).join('')}</div></fieldset>`).join('')}<p class="kq-meta" data-guardado role="status">Se guarda solo al elegir. Todo es opcional.</p>${button('Borrar mis respuestas', 'borrar-gustos', {}, 'link')}</form>`;

  /* ---------- Parts ---------- */
  const door = (title, text) => `${top(title)}<div class="kq-door"><p class="kq-lead">${text}</p>${button('Entrar o crear mi cuenta', 'entrar', {}, 'full')}<p class="kq-meta">Escribes tu correo y te enviamos un código. No hace falta contraseña. Crear una cuenta no significa aceptar correos comerciales.</p></div>`;
  const hello = (title, text) => `<header class="kq-hello">${set.photo ? photo(set.photo, '', 1600) : ''}<div><h1 tabindex="-1">${title}</h1><p>${text}</p></div></header>`;

  /* Without anything on sale yet, the first screen shows what is on its way instead of an empty row. */
  const starters = () => {
    const now = suggest([], 4);
    if (now.length) return row('Para empezar', link('Ver el catálogo', to.catalogo), grid(now.map(({ item, reason }) => card(item, { reason }))));
    const next = goods.filter((item) => item.s === 'proximo' && item.img).slice(0, 4);
    return next.length ? row('Pide que te avisemos', link('Ver mis avisos', '#lanzamientos'), grid(next.map((item) => card(item)))) : '';
  };

  const parts = {
    async inicio() {
      if (!K.inside()) {
        const kept = K.favourites().slice(-4).reverse();
        return `${hello('Tu ritual, a tu manera', 'Guarda lo que te gusta, sigue tus pedidos y repite sin empezar de cero.')}
          <div class="kq-door kq-door--wide"><div>${button('Entrar o crear mi cuenta', 'entrar', {}, 'full')}<p class="kq-meta">Escribes tu correo y te enviamos un código. Sin contraseñas.</p></div><p>Sin cuenta también puedes <a href="#favoritos">guardar favoritos</a>, <a href="#listas">hacer listas</a> y <a href="#recetas">guardar recetas</a> en este dispositivo. Cuando entres, se añadirán a tu cuenta.</p></div>
          ${kept.length ? row('Lo que has guardado aquí', link('Ver todo', '#favoritos'), grid(kept.map((entry) => card(byHandle.get(entry.h), { chosen: entry.v, key: entry.h, name: entry.n })))) : starters()}`;
      }
      const me = await need('inicio');
      const [page, contracts, benefits, unread] = await Promise.all([maybe('pedidos'), maybe('suscripciones'), perks(), notices().then((all) => all.filter((entry) => !entry.read))]);
      const orders = page?.nodes || [];
      const live = orders.filter(moving);
      const plan = (contracts || []).find((contract) => ['ACTIVE', 'PAUSED', 'FAILED'].includes(contract.status));
      const last = orders.find((order) => !order.cancelledAt);
      const away = last && Date.now() - new Date(last.processedAt) > 120 * DAY;
      const again = refill(orders);
      const kept = K.favourites().sort((a, b) => b.a - a.a);
      const known = questions.some(([name]) => answer(name).length);
      let line = 'Aquí tienes lo tuyo, en un solo sitio.';
      let first = '';
      if (!page) first = failed('pedidos', 'No hemos podido cargar tus pedidos.');
      else if (live.length) {
        line = live.length === 1 ? 'Tienes un pedido en marcha.' : `Tienes ${live.length} pedidos en marcha.`;
        first = live.map((order) => { const due = tracking(order)[0]?.due; return `<article class="kq-now"><div class="kq-now__head"><p class="kq-order__state">${statusOf(order)}</p><h2><a href="#pedido/${order.number}">${safe(named(order))}</a></h2><p class="kq-meta">Pedido ${safe(order.name)}${due ? ` · Entrega prevista: ${date(due, false)}` : ''}</p></div>${steps(order)}<div class="kq-do">${follow(order)}${link('Ver pedido', `#pedido/${order.number}`)}</div></article>`; }).join('');
      } else if (plan) line = plan.status === 'PAUSED' ? 'Tu suscripción está en pausa.' : 'Tu matcha llega solo. Tú decides cuándo.';
      else if (away) line = 'Hace tiempo que no preparamos nada juntos. Todo sigue donde lo dejaste.';
      else if (!orders.length) line = Date.now() - new Date(me.creationDate) < 30 * DAY ? 'Tu cuenta ya está lista.' : 'Tu primer ritual te está esperando.';
      if (last && !live.length && page) first += `<article class="kq-now"><div class="kq-now__row">${thumbs(last, 3)}<div class="kq-now__head"><p class="kq-order__state">${again && again.due < Date.now() + 10 * DAY ? 'Quizá te quede poco' : 'Tu último pedido'}</p><h2><a href="#pedido/${last.number}">${safe(named(last))}</a></h2><p class="kq-meta">${date(last.processedAt)} · ${money(last.totalPrice)} · ${statusOf(last)}</p></div></div>${again ? `<p class="kq-note">Por las tazas que nos dijiste, ${again.g} g te durarían unas ${again.weeks} semanas: hasta el ${date(again.due, false)}, más o menos.</p>` : ''}<div class="kq-do">${button('Volver a comprar', 'repetir', { pedido: last.number }, 'full')}${link('Ver todos los pedidos', '#pedidos')}</div></article>`;
      if (page && !orders.length) first = `<ol class="kq-start"><li><h2>Encuentra tu matcha</h2><p>Unas preguntas cortas y te decimos por cuál empezar.</p>${link('Encontrar el mío', to.encuentra, 'line')}</li><li><h2>Cuéntanos tus gustos</h2><p>${known ? 'Ya nos los has contado. Puedes cambiarlos cuando quieras.' : 'Así lo que ves aquí tendrá que ver contigo.'}</p>${link(known ? 'Cambiar mis gustos' : 'Contar mis gustos', '#recomendaciones', 'line')}</li><li><h2>Guarda lo que te llame</h2><p>Toca el corazón de cualquier producto y lo tendrás en todos tus dispositivos.</p>${link('Ver el catálogo', to.catalogo, 'line')}</li></ol>`;
      const picks = suggest(orders, 4);
      const coming = launches(me).slice(0, 4);
      const next = plan?.upcomingBillingCycles.nodes.find((cycle) => !cycle.skipped && cycle.status === 'UNBILLED');
      return `${hello(`Bienvenido a tu ritual${me.firstName ? `, ${safe(me.firstName)}` : ''}.`, line)}
        ${unread.length ? `<a class="kq-alert" href="#notificaciones"><span>${unread.length === 1 ? safe(unread[0].title) : `Tienes ${unread.length} avisos sin leer`}</span> <span>Ver</span></a>` : ''}
        ${first}
        ${plan ? row('Tu suscripción', link('Gestionar', '#suscripciones'), `<p class="kq-lead">${safe(plan.lines.nodes.map((line) => `${line.title}, ${line.variantTitle || ''}`).join(' y '))}. ${plan.status === 'PAUSED' ? 'En pausa: no se cobra ni se envía nada.' : next ? `Próxima entrega: ${date(next.billingAttemptExpectedDate, false)}.` : ''}</p>`) : ''}
        ${benefits.length || (page && promoRow(orders.length)) ? row('Tus descuentos', link('Ver todos', '#descuentos'), `<ul class="kq-lines" role="list">${promoRow(orders.length)}${benefits.slice(0, 2).map(perkRow).join('')}</ul>`) : ''}
        ${kept.length ? row('Tus favoritos', link(kept.length > 4 ? `Ver los ${kept.length}` : 'Ver favoritos', '#favoritos'), grid(kept.slice(0, 4).map((entry) => card(byHandle.get(entry.h), { chosen: entry.v, key: entry.h, name: entry.n })))) : ''}
        ${picks.length ? row(known ? 'Pensado para ti' : 'Por si te apetece', link(known ? 'Cambiar mis gustos' : 'Contar mis gustos', '#recomendaciones'), grid(picks.map(({ item, reason }) => card(item, { reason })))) : ''}
        ${coming.length ? row('Pide que te avisemos', link('Ver mis avisos', '#lanzamientos'), grid(coming.map((item) => card(item)))) : ''}
        <p class="kq-foot">¿Necesitas algo? ${link('Ayuda', '#ayuda')} ${link('Escríbenos', to.contacto)}</p>`;
    },

    async pedidos() {
      if (!K.inside()) return door('Mis pedidos', 'Entra para ver tus pedidos, seguir los envíos y repetir una compra.');
      const page = await need('pedidos');
      if (!page.nodes.length) return `${top('Mis pedidos')}${empty('Todavía no has hecho ningún pedido', 'Cuando hagas el primero podrás seguirlo desde aquí y repetirlo cuando quieras.', link('Ver el catálogo', to.catalogo, 'full'), link('Encontrar mi matcha', to.encuentra))}`;
      const live = page.nodes.filter(moving);
      const rest = page.nodes.filter((order) => !live.includes(order));
      return `${top('Mis pedidos')}${live.length ? `<h2 class="kq-sub">En marcha</h2><ul class="kq-lines" role="list">${live.map(orderRow).join('')}</ul>` : ''}${rest.length ? `${live.length ? '<h2 class="kq-sub">Anteriores</h2>' : ''}<ul class="kq-lines" role="list">${rest.map(orderRow).join('')}</ul>` : ''}${page.pageInfo.hasNextPage ? `<p class="kq-more">${button('Ver pedidos más antiguos', 'mas-pedidos')}</p>` : ''}`;
    },

    async gestiones() {
      const outside = link('Hacerlo sin entrar', to.gestion, 'line');
      if (!K.inside()) return `${door('Gestionar mi pedido', 'Entra con el correo de la compra y verás qué puedes pedir para cada pedido.')}<div class="kq-do">${outside}</div>`;
      const page = await need('pedidos');
      if (!page.nodes.length) return `${top('Gestionar mi pedido')}${empty('No hay pedidos en esta cuenta', 'Si compraste con otro correo, entra con ese o usa el formulario.', outside, link('Ver el catálogo', to.catalogo, 'line'))}`;
      return `${top('Gestionar mi pedido', 'Cancelaciones, devoluciones y problemas. Revisamos cada solicitud antes de cambiar nada en tu pedido.')}<ul class="kq-lines" role="list">${page.nodes.map((order) => `<li class="kq-part"><p class="kq-order__state">${statusOf(order)}</p><h2><a href="#pedido/${order.number}">${safe(named(order))}</a></h2><p class="kq-meta">Pedido ${safe(order.name)} · ${date(order.processedAt)} · ${money(order.totalPrice)}</p>${steps(order)}<div class="kq-do">${follow(order)}${options(order)}</div></li>`).join('')}</ul>${page.pageInfo.hasNextPage ? `<p class="kq-more">${button('Ver pedidos más antiguos', 'mas-pedidos')}</p>` : ''}<p class="kq-foot">${link('Plazos y condiciones', to.devoluciones)} ${link('Desistir de la compra', to.desistimiento)}</p>`;
    },

    async pedido(number) {
      if (!K.inside()) return door('Tu pedido', 'Entra con el correo de la compra para ver este pedido.');
      const page = await need('pedidos');
      const order = page.nodes.find((entry) => String(entry.number) === number);
      if (!order) return `${top('Pedido no encontrado', '', back('Mis pedidos', '#pedidos'))}<p>Este pedido no está en tu cuenta. Si lo hiciste con otro correo, entra con ese correo.</p>`;
      const official = web(order.statusPageUrl);
      const fake = K.onTrial();
      const canReturn = order.returnInformation.returnableLineItems.nodes.length > 0;
      const sum = (name, value) => (value ? `<div><dt>${name}</dt><dd>${value}</dd></div>` : '');
      return `${top(`Pedido ${safe(order.name)}`, `${statusOf(order)}. Hecho el ${date(order.processedAt)}.`, back('Mis pedidos', '#pedidos'))}
        ${steps(order)}
        <div class="kq-do">${follow(order)}${button('Volver a comprar', 'repetir', { pedido: order.number }, tracking(order).length ? 'line' : 'full')}</div>
        <section class="kq-part"><h2>Productos</h2><ul class="kq-lines" role="list">${order.lineItems.nodes.map((line) => `<li class="kq-line"><span class="kq-line__pic">${line.image ? photo(line.image.url, '', 200) : ''}</span><div><h3>${safe(line.title)}</h3><p class="kq-meta">${safe([line.variantTitle, many(line.quantity, 'unidad', 'unidades')].filter(Boolean).join(' · '))}</p>${asked(line) ? `<p class="kq-meta">${safe(asked(line))}</p>` : ''}</div><p class="kq-price">${money(line.totalPrice)}</p></li>`).join('')}</ul></section>
        <div class="kq-two">
          <section class="kq-part"><h2>Importe</h2><dl class="kq-sums">${sum('Productos', money(order.subtotal))}${order.requiresShipping ? sum('Envío', cents(order.totalShipping) ? money(order.totalShipping) : 'Gratis') : ''}${cents(order.totalRefunded) ? sum('Reembolsado', `−${money(order.totalRefunded)}`) : ''}${sum('Total', money(order.totalPrice))}${cents(order.totalTax) ? sum('Impuestos incluidos', money(order.totalTax)) : ''}${sum('Pago', payment[order.financialStatus])}</dl></section>
          <section class="kq-part"><h2>${order.requiresShipping ? 'Entrega' : 'Entrega digital'}</h2>${order.requiresShipping ? `<p>${(order.shippingAddress?.formatted || []).map(safe).join('<br>')}</p>${shipments(order).map((parcel) => `<p class="kq-meta">Enviado el ${date(parcel.createdAt, false)}${parcel.estimatedDeliveryAt ? `. Entrega prevista: ${date(parcel.estimatedDeliveryAt, false)}` : ''}</p>`).join('')}` : '<p>La descarga está en el correo de confirmación.</p>'}</section>
        </div>
        <section class="kq-part"><h2>Gestiones</h2><div class="kq-do">${options(order)}</div><ul class="kq-links" role="list">
          ${order.taxInvoices.length ? order.taxInvoices.map((invoice) => `<li><a href="${safe(web(invoice.url))}" target="_blank" rel="noopener">Descargar la factura ${safe(invoice.invoiceNumber)}</a></li>`).join('') : `<li><a href="${to.contacto}">Pedir la factura</a> <span>Dinos el número ${safe(order.name)}.</span></li>`}
          ${fake ? '<li><span>En un pedido real, aquí se abre el documento y la página de devoluciones de Shopify.</span></li>' : `<li><a href="${safe(official)}">Ver el pedido en Shopify</a> <span>${canReturn ? 'Desde ahí también puedes pedir la devolución.' : waiting(order) || !shipments(order).length ? 'Desde ahí también puedes pedir la cancelación.' : 'Con el recibo y el estado oficial.'}</span></li>`}
          ${order.returns.nodes.map((entry) => `<li>Devolución ${safe(entry.name)}: ${{ OPEN: 'abierta', CLOSED: 'terminada', REQUESTED: 'pedida', DECLINED: 'rechazada', CANCELED: 'cancelada' }[entry.status] || ''}</li>`).join('')}
          <li><a href="${to.devoluciones}">Devoluciones</a> <span>Plazos y cómo hacerlo.</span></li>
          <li><a href="${to.desistimiento}">Desistir de la compra</a> <span>Con el formulario oficial.</span></li>
</ul></section>`;
    },

    async favoritos() {
      const all = K.favourites();
      const lead = K.inside() ? 'Se guardan en tu cuenta: los verás igual en el móvil y en el ordenador.' : 'Se guardan en este dispositivo. <button type="button" class="kq-link" data-hacer="entrar">Entra</button> para tenerlos en todos.';
      if (!all.length) return `${top('Mis favoritos')}${empty('Aún no has guardado nada', 'Toca el corazón de un producto y aparecerá aquí, con su precio y su formato.', link('Ver el catálogo', to.catalogo, 'full'), link('Ver mis avisos', '#lanzamientos'))}`;
      const items = all.map((entry) => ({ entry, item: byHandle.get(entry.h) }));
      const present = [...new Set(items.map(({ item }) => item?.f).filter(Boolean))];
      if (!present.includes(find.f)) find.f = '';
      const price = ({ entry, item }) => pick(item, entry.v)?.c ?? Infinity;
      const shown = items.filter(({ item }) => !find.f || item?.f === find.f).sort((a, b) => (find.o === 'menor' ? price(a) - price(b) : find.o === 'mayor' ? (price(b) === Infinity ? -1 : price(b)) - (price(a) === Infinity ? -1 : price(a)) : b.entry.a - a.entry.a));
      return `${top('Mis favoritos', lead)}
        ${all.length > 1 ? `<div class="kq-tools">${present.length > 1 ? `<label>Familia<select data-filtrar="f"><option value="">Todas</option>${present.map((family) => `<option value="${family}"${find.f === family ? ' selected' : ''}>${families[family]}</option>`).join('')}</select></label>` : ''}<label>Ordenar<select data-filtrar="o">${[['', 'Últimos guardados'], ['menor', 'Precio: de menor a mayor'], ['mayor', 'Precio: de mayor a menor']].map(([value, text]) => `<option value="${value}"${find.o === value ? ' selected' : ''}>${text}</option>`).join('')}</select></label></div>` : ''}
        ${grid(shown.map(({ entry, item }) => {
    const variant = pick(item, entry.v);
    const note = variant && entry.s && entry.s !== 'venta' ? 'Ya está disponible.' : variant && entry.c && variant.id === (entry.v || variant.id) && variant.c !== entry.c ? `${variant.c < entry.c ? 'Ha bajado' : 'Ha subido'}: costaba ${euro(entry.c)} cuando lo guardaste.` : entry.v && variant && variant.id !== entry.v ? 'El formato que guardaste no está disponible ahora.' : '';
    return card(item, { chosen: entry.v, key: entry.h, name: entry.n, note, tools: item ? button('Añadir a una lista', 'a-lista', {}, 'link') : '' });
  }))}`;
    },

    async listas() {
      const all = lists();
      const make = '<form class="kq-new" data-nueva-lista><label for="kq-lista">Nombre de la lista</label><div><input id="kq-lista" name="nombre" maxlength="60" required placeholder="Para el despacho, regalos…"><button type="submit" class="kc-btn">Crear lista</button></div></form>';
      return `${top('Mi lista de deseos', `Haz las que quieras: para casa, para regalar, para más adelante. Solo las ves tú${K.inside() ? '' : ', en este dispositivo'}.`)}
        ${all.length ? `<ul class="kq-lines" role="list">${all.map((list) => `<li class="kq-order"><a class="kq-order__pics" href="#lista/${list.id}" tabindex="-1" aria-hidden="true">${cover(list)}</a><div><h2><a href="#lista/${list.id}">${safe(list.n)}</a></h2><p class="kq-meta">${many(list.all.length, 'producto', 'productos')}</p></div><div class="kq-order__do">${link('Abrir', `#lista/${list.id}`, 'line')}</div></li>`).join('')}</ul>` : ''}
        <section class="kq-part">${all.length ? '<h2>Hacer otra</h2>' : ''}${make}</section>`;
    },

    async lista(id) {
      const list = lists().find((entry) => entry.id === id);
      if (!list) return `${top('Esta lista ya no existe', '', back('Mi lista de deseos', '#listas'))}`;
      const others = lists().filter((entry) => entry.id !== id);
      const buyable = list.all.filter((entry) => open(byHandle.get(entry.h)).length);
      return `${top(safe(list.n), `${many(list.all.length, 'producto', 'productos')}. Solo la ves tú.`, back('Mi lista de deseos', '#listas'))}
        <div class="kq-do">${buyable.length > 1 ? button('Añadir todo al carrito', 'lista-entera', { lista: id }, 'full') : ''}${button('Cambiar el nombre', 'renombrar', { lista: id }, 'link')}${list.all.length ? button('Compartir', 'compartir', { lista: id }, 'link') : ''}${button('Borrar la lista', 'borrar-lista', { lista: id }, 'link')}</div>
        ${list.all.length ? `<ul class="kq-lines" role="list" data-lista-abierta="${safe(id)}">${list.all.map((entry) => {
    const item = byHandle.get(entry.h);
    const variant = pick(item, entry.v);
    return `<li class="kq-line kq-line--list" data-producto-cuenta="${safe(entry.h)}" data-clave="${safe(entry.key)}"><a class="kq-line__pic" href="${safe(web(item?.url) || '#listas')}" tabindex="-1" aria-hidden="true">${photo(item?.img, '', 200)}</a><div><h2 class="kq-line__name">${safe(item?.n || entry.n || 'Producto retirado')}</h2>${variant ? chooser(item, variant.id) : `<p class="kq-state">${stateOf(item)}</p>`}</div><div class="kq-line__do">${variant ? button('Añadir al carrito', 'anadir') : ''}${others.length ? `<label class="kq-pick"><span class="visually-hidden">Mover ${safe(item?.n || '')} a otra lista</span><select data-mover><option value="">Mover a…</option>${others.map((other) => `<option value="${safe(other.id)}">${safe(other.n)}</option>`).join('')}</select></label>` : ''}${button('Quitar', 'quitar-de-lista', { lista: id }, 'link')}</div></li>`;
  }).join('')}</ul>` : empty('Esta lista está vacía', 'Añade productos desde tus favoritos, con «Añadir a una lista».', link('Ir a mis favoritos', '#favoritos', 'full'), link('Ver el catálogo', to.catalogo))}`;
    },

    async compartida(text) {
      let list;
      try { list = unpack(text); } catch (error) { list = null; }
      const items = (Array.isArray(list?.i) ? list.i : []).slice(0, 100).map(([h, v]) => ({ item: byHandle.get(h), v: Number(v) || null })).filter(({ item }) => item);
      if (!items.length) return `${top('No podemos abrir esta lista')}<p>El enlace está incompleto o sus productos ya no están. Pide que te lo envíen otra vez.</p>`;
      return `${top(safe(String(list.n || 'Una lista').slice(0, 60)), 'Alguien ha compartido esta lista contigo. Es una copia: lo que cambies no le afecta.')}<div class="kq-do">${button('Guardar en mis listas', 'guardar-compartida', { texto: text }, 'full')}</div>${grid(items.map(({ item, v }) => card(item, { chosen: v })))}`;
    },

    async descuentos() {
      const all = await perks();
      const lead = 'Solo verás descuentos que puedes usar de verdad.';
      const welcome = promoRow(K.inside() ? (await maybe('pedidos'))?.nodes?.length : 0);
      if (all.length || welcome) return `${top('Mis descuentos', lead)}<ul class="kq-lines" role="list">${welcome}${all.map(perkRow).join('')}</ul>${K.inside() ? '' : `<p class="kq-foot">${button('Entrar', 'entrar', {}, 'link')} para ver los que sean solo para ti.</p>`}`;
      return `${top('Mis descuentos')}${empty('Ahora mismo no tienes descuentos', `Cuando tengas uno estará aquí, con sus condiciones y la fecha en que termina. No hace falta que busques códigos.${K.inside() ? '' : ' Entra en tu cuenta para ver si hay alguno solo para ti.'}`, K.inside() ? link('Ver el catálogo', to.catalogo, 'full') : button('Entrar o crear mi cuenta', 'entrar', {}, 'full'), K.inside() ? link('Decidir qué correos recibo', '#privacidad') : link('Ver el catálogo', to.catalogo))}`;
    },

    async suscripciones() {
      if (!K.inside()) return door('Mis suscripciones', 'Entra para ver tu suscripción, saltar una entrega, pausarla o cancelarla.');
      const all = await need('suscripciones');
      if (!all.length) return `${top('Mis suscripciones')}${empty('No tienes ninguna suscripción', set.plansOpen ? 'Recibe tu Matcha Premium cada cierto tiempo, a un precio menor. La cambias o la cancelas desde aquí.' : 'Estamos preparando la suscripción a Matcha Premium. Todavía no se puede contratar. Cuando se pueda, la gestionarás desde aquí y podrás cancelarla sin dar explicaciones.', link(set.plansOpen ? 'Ver los planes' : 'Ver cómo será', to.planes, set.plansOpen ? 'full' : 'line'))}`;
      const words = { ACTIVE: 'Activa', PAUSED: 'En pausa', CANCELLED: 'Cancelada', EXPIRED: 'Terminada', FAILED: 'Con un problema de cobro', STALE: 'Sin actividad' };
      const often = ({ interval, intervalCount }) => { const number = intervalCount?.count || 1; const names = { DAY: ['día', 'días'], WEEK: ['semana', 'semanas'], MONTH: ['mes', 'meses'], YEAR: ['año', 'años'] }[interval]; return number === 1 ? `cada ${names[0]}` : `cada ${number} ${names[1]}`; };
      return `${top('Mis suscripciones')}${all.map((contract) => {
    const active = contract.status === 'ACTIVE' || contract.status === 'FAILED';
    const live = active || contract.status === 'PAUSED';
    const total = contract.lines.nodes.reduce((sum, line) => sum + cents(line.currentPrice) * line.quantity, 0);
    const cycles = contract.upcomingBillingCycles.nodes.filter((cycle) => cycle.status === 'UNBILLED').slice(0, 3);
    const where = contract.deliveryMethod?.address;
    return `<article class="kq-plan" data-contrato="${safe(contract.id)}"><p class="kq-order__state">${words[contract.status]}</p>
          <ul class="kq-lines" role="list">${contract.lines.nodes.map((line) => `<li class="kq-line"><span class="kq-line__pic">${line.image ? photo(line.image.url, '', 200) : ''}</span><div><h2 class="kq-line__name">${safe(line.title)}</h2><p class="kq-meta">${safe(line.variantTitle || '')} · ${many(line.quantity, 'unidad', 'unidades')} · ${often(contract.deliveryPolicy)}</p></div><p class="kq-price">${money(line.currentPrice)}</p></li>`).join('')}</ul>
          ${contract.lastPaymentStatus === 'FAILED' ? '<p class="kq-note">El último cobro no ha funcionado. Revisa el método de pago.</p>' : ''}
          <dl class="kq-sums"><div><dt>Cada entrega</dt><dd>${euro(total)}${cents(contract.deliveryPrice) ? ` más ${money(contract.deliveryPrice)} de envío` : ', envío incluido'}</dd></div>${live && active && cycles.length ? `<div><dt>Próximo cobro</dt><dd>${date((cycles.find((cycle) => !cycle.skipped) || cycles[0]).billingAttemptExpectedDate)}</dd></div>` : ''}${where ? `<div><dt>Se envía a</dt><dd>${safe([where.address1, where.address2, `${where.zip} ${where.city}`].filter(Boolean).join(', '))}</dd></div>` : ''}<div><dt>Desde</dt><dd>${date(contract.createdAt)}</dd></div></dl>
          ${active && cycles.length && contract.appEligibleForCustomerActions ? `<h3>Próximas entregas</h3><ul class="kq-cycles" role="list">${cycles.map((cycle) => `<li><span>${date(cycle.billingAttemptExpectedDate)}${cycle.skipped ? ' <b>Saltada: no se cobra</b>' : ''}</span>${button(cycle.skipped ? 'Recuperarla' : 'Saltar esta', cycle.skipped ? 'recuperar' : 'saltar', { ciclo: cycle.cycleIndex }, 'link')}</li>`).join('')}</ul>` : ''}
          ${live ? `<div class="kq-do">${contract.appEligibleForCustomerActions ? `${active ? button('Pausar', 'pausar') : button('Reactivar', 'reactivar', {}, 'full')}${button('Cancelar la suscripción', 'cancelar', {}, 'link')}` : ''}${K.onTrial() ? '' : link('Cambiar pago o dirección en Shopify', set.account)}</div><p class="kq-meta">Para cambiar de producto, cantidad o frecuencia, <a href="${to.contacto}">escríbenos</a>.</p>` : ''}
          ${contract.orders.nodes.length ? `<details><summary>Entregas anteriores</summary><ul class="kq-links" role="list">${contract.orders.nodes.map((order) => `<li>${safe(order.name)} · ${date(order.processedAt)} · ${money(order.totalPrice)}</li>`).join('')}</ul></details>` : ''}
        </article>`;
  }).join('')}<p class="kq-foot">${link('Condiciones para cancelar', to.cancelar)}</p>`;
    },

    async club() {
      if (!set.trial && !set.club) return parts.inicio();
      return `${top('Ritual Club', 'Vista privada. Los clientes no ven esta página.')}
        <p class="kq-lead">Así se organizaría el club. No está activo: nadie acumula nada y ninguna ventaja está prometida.</p>
        <ul class="kq-levels" role="list"><li><h2>Ritual Member</h2><p>Para quien crea su cuenta.</p></li><li><h2>Ritual Premium</h2><p>Para quien compra a menudo o tiene suscripción.</p></li><li><h2>Ritual Privé</h2><p>Para los clientes más fieles, por invitación.</p></li></ul>
        <section class="kq-part"><h2>Lo que falta por decidir</h2><ul class="kq-links" role="list"><li>Qué hace subir de nivel: compras, importe o suscripción.</li><li>Qué ofrece cada nivel y cuánto cuesta a la tienda.</li><li>Si habrá puntos, cuánto valen y cuándo caducan.</li><li>Qué pasa con los puntos de un pedido devuelto.</li></ul></section>
        <section class="kq-part"><h2>Lo que enseñará cuando exista</h2><p>El nivel, lo que falta para el siguiente, los movimientos, las recompensas y sus condiciones. Los números saldrán de Shopify, no del navegador.</p></section>`;
    },

    async saldo() {
      if (!K.inside()) return door('Saldo y tarjetas regalo', 'Entra para ver si tienes saldo en la tienda.');
      let accounts;
      try { accounts = await need('saldo'); } catch (error) { if (error.message !== 'permission') throw error; accounts = null; }
      const full = (accounts || []).filter((account) => cents(account.balance) || account.transactions.nodes.length);
      const events = { ADJUSTMENT: 'Ajuste de la tienda', ORDER_CANCELLATION: 'Pedido cancelado', ORDER_PAYMENT: 'Pago de un pedido', ORDER_REFUND: 'Reembolso', PAYMENT_FAILURE: 'Pago fallido', PAYMENT_RETURNED: 'Pago devuelto', RECURRING_PAYMENT: 'Suscripción', TAX_FINALIZATION: 'Impuestos' };
      const gift = row('Tarjetas regalo', '', '<p>Todavía no vendemos tarjetas regalo. Cuando las haya, su saldo se verá en el enlace que llega con cada tarjeta.</p>');
      if (!accounts) return `${top('Saldo y tarjetas regalo')}<p class="kq-lead">Si te hemos dado saldo, lo verás al pagar y en <a href="${set.account}">tu cuenta de Shopify</a>.</p>${gift}`;
      if (!full.length) return `${top('Saldo y tarjetas regalo')}${empty('No tienes saldo', 'Si alguna vez te devolvemos dinero como saldo de la tienda, lo verás aquí con todos sus movimientos.')}${gift}`;
      return `${top('Saldo y tarjetas regalo')}${full.map((account) => `<p class="kq-big">${money(account.balance)}</p><p>Se usa al pagar, después de entrar con tu correo.${cents(account.expirableBalance) ? ` ${money(account.expirableBalance)} tienen fecha de caducidad.` : ''}</p><ul class="kq-lines" role="list">${account.transactions.nodes.map((move) => `<li class="kq-move"><span>${events[move.event]}<br><small>${date(move.createdAt)}</small></span><span>${money(move.amount)}<br><small>Quedan ${money(move.balanceAfterTransaction)}</small></span></li>`).join('')}</ul>`).join('')}${gift}`;
    },

    async recomendaciones() {
      const page = K.inside() ? await maybe('pedidos') : null;
      const orders = page?.nodes || [];
      const again = refill(orders);
      const picks = suggest(orders, 8);
      return `${top('Mis recomendaciones', 'Salen de lo que nos cuentas aquí, de tus favoritos y de tus compras. De nada más.')}
        ${again ? `<p class="kq-note">Por las tazas que nos dijiste, los ${again.g} g de ${safe(again.line.title)} que compraste el ${date(again.line.when, false)} te durarían hasta el ${date(again.due, false)}, más o menos.</p>` : ''}
        <div data-elegidos>${picks.length ? grid(picks.map(({ item, reason }) => card(item, { reason }))) : '<p>Cuéntanos algo de lo que te gusta y te haremos propuestas.</p>'}</div>
        <section class="kq-part"><h2>Tus gustos</h2>${form()}</section>`;
    },

    async lanzamientos() {
      const me = K.inside() ? await maybe('inicio') : null;
      const all = launches(me);
      const present = [...new Set(all.map((item) => item.f))];
      if (!present.includes(find.l)) find.l = '';
      return `${top('Avisos de productos', 'Toca «Avísame» y te escribiremos el día que se pueda comprar. No damos fechas hasta estar seguros.')}
        <div class="kq-tools"><label>Familia<select data-filtrar="l"><option value="">Todas</option>${present.map((family) => `<option value="${family}"${find.l === family ? ' selected' : ''}>${families[family]}</option>`).join('')}</select></label>${link('Ver y cambiar mis avisos', to.avisos)}</div>
        ${grid(all.filter((item) => !find.l || item.f === find.l).map((item) => card(item)))}`;
    },

    async recetas() {
      const mine = K.doc().recetas;
      const saved = recipes.filter((recipe) => mine[recipe.id] && !mine[recipe.id].x);
      const kinds = { caliente: 'Calientes', fria: 'Frías', fruta: 'Con fruta', cuchara: 'Con cuchara' };
      const rest = recipes.filter((recipe) => !saved.includes(recipe) && (!find.r || recipe.cat === find.r));
      const show = (recipe) => `<li class="kq-card"><a class="kq-card__pic" href="#receta/${recipe.id}" tabindex="-1" aria-hidden="true">${photo(recipe.img, '', 480)}</a>${saveRecipe(recipe)}<h3><a href="#receta/${recipe.id}">${safe(recipe.n)}</a></h3><p class="kq-why">${safe(recipe.intro)}</p></li>`;
      return `${top('Mis recetas guardadas')}
        ${saved.length ? grid(saved.map(show)) : '<p class="kq-lead">Aún no has guardado ninguna. Toca el corazón de las que quieras tener a mano.</p>'}
        ${recipes.length > saved.length ? `<section class="kq-part"><div class="kq-part__head"><h2>${saved.length ? 'Otras recetas' : 'Para empezar'}</h2><label class="kq-pick"><span class="visually-hidden">Tipo de receta</span><select data-filtrar="r"><option value="">Todas</option>${[...new Set(recipes.map((recipe) => recipe.cat))].map((kind) => `<option value="${kind}"${find.r === kind ? ' selected' : ''}>${kinds[kind] || kind}</option>`).join('')}</select></label></div>${rest.length ? grid(rest.map(show)) : '<p>Ya tienes guardadas todas las de este tipo.</p>'}</section>` : ''}`;
    },

    async receta(id) {
      const recipe = recipes.find((entry) => entry.id === id);
      if (!recipe) return `${top('No encontramos esta receta', '', back('Mis recetas', '#recetas'))}`;
      const items = recipe.prod.map((handle) => byHandle.get(handle)).filter((item) => item && item.s !== 'no');
      const on = K.doc().recetas[id] && !K.doc().recetas[id].x;
      return `<article class="kq-recipe">${top(safe(recipe.n), safe(recipe.intro), back('Mis recetas', '#recetas'))}<div class="kq-do">${button(on ? 'Quitar de mis recetas' : 'Guardar la receta', 'receta', { receta: id }, on ? 'line' : 'full')}</div>
        <div class="kq-two"><div class="kq-recipe__pic">${photo(recipe.img, '', 1080)}</div><div><h2>Ingredientes</h2><ul>${recipe.ing.map((line) => `<li>${safe(line)}</li>`).join('')}</ul><h2>Preparación</h2><ol>${recipe.pasos.map((line) => `<li>${safe(line)}</li>`).join('')}</ol>${recipe.url ? `<p>${link('Abrirla en grande, con raciones', recipe.url)}</p>` : ''}${recipe.tip ? `<p class="kq-note">${safe(recipe.tip)}</p>` : ''}</div></div>
        ${items.length ? row('Lo que necesitas', '', grid(items.map((item) => card(item)))) : ''}</article>`;
    },

    async notificaciones() {
      const all = await notices();
      return `${top('Mis notificaciones', 'Pedidos, suscripción y novedades de lo que has guardado.')}
        ${all.length ? `${all.some((entry) => !entry.read) ? `<div class="kq-do">${button('Marcar todo como leído', 'leer-todo', {}, 'link')}</div>` : ''}<ul class="kq-lines" role="list">${all.map((entry) => `<li class="kq-notice"${entry.read ? '' : ' data-nuevo'}><div><h2><a href="${safe(entry.href)}" data-leer="${safe(entry.id)}">${safe(entry.title)}</a></h2><p>${safe(entry.text)}</p></div>${entry.read ? '' : button('Marcar como leída', 'leer', { aviso: entry.id }, 'link')}</li>`).join('')}</ul>` : empty('No tienes notificaciones', 'Aquí verás cuándo sale un pedido, cuándo vuelve un favorito y cuándo llega un lanzamiento que sigues.', link('Ver mis avisos', '#lanzamientos', 'line'))}
        <p class="kq-foot">${link('Elegir qué correos recibo', '#privacidad')} ${link('Avisos de lanzamientos', to.avisos)}</p>`;
    },

    async valoraciones() {
      if (!set.trial) return parts.inicio();
      return `${top('Mis valoraciones', 'Vista privada. Los clientes no ven esta página.')}<p class="kq-lead">La tienda no tiene todavía un sistema de reseñas, así que aquí no se puede opinar ni se enseña ninguna opinión.</p><section class="kq-part"><h2>Lo que hace falta</h2><ul class="kq-links" role="list"><li>Elegir una aplicación de reseñas que compruebe que quien opina ha comprado.</li><li>Decidir quién revisa las reseñas y con qué normas.</li><li>Conectar aquí los productos recibidos que aún no se han valorado.</li></ul></section>`;
    },

    async datos() {
      if (!K.inside()) return door('Mis datos personales', 'Entra para ver y cambiar tus datos.');
      const me = await need('inicio');
      return `${top('Mis datos personales')}
        <form class="kq-form" data-datos><div class="kq-fields"><label>Nombre<input name="firstName" autocomplete="given-name" maxlength="60" value="${safe(me.firstName)}"></label><label>Apellidos<input name="lastName" autocomplete="family-name" maxlength="80" value="${safe(me.lastName)}"></label></div><p class="kq-error" role="alert" data-error hidden></p><button type="submit" class="kc-btn">Guardar los cambios</button></form>
        <section class="kq-part"><h2>Correo y teléfono</h2><dl class="kq-sums"><div><dt>Correo</dt><dd>${safe(me.emailAddress?.emailAddress)}</dd></div><div><dt>Teléfono</dt><dd>${safe(me.phoneNumber?.phoneNumber || 'No lo tenemos')}</dd></div></dl><p class="kq-meta">El correo es tu llave de entrada, así que se cambia en Shopify, donde se comprueba que es tuyo.</p>${K.onTrial() ? '' : link('Cambiar correo o teléfono', `${set.account}/profile`)}</section>
        <section class="kq-part"><h2>Seguridad</h2><p>No tienes contraseña: cada vez que entras te enviamos un código a tu correo. No se lo des a nadie; nunca te lo pediremos.</p>${button('Cerrar sesión', 'salir', {}, 'line')}</section>`;
    },

    async direcciones() {
      if (!K.inside()) return door('Mis direcciones', 'Entra para guardar tus direcciones y pagar más rápido.');
      const me = await need('inicio');
      const all = me.addresses.nodes;
      return `${top('Mis direcciones', all.length ? 'La principal es la que se propone al pagar.' : '')}
        ${all.length ? `<ul class="kq-places" role="list">${all.map((entry) => `<li data-direccion="${safe(entry.id)}">${entry.id === me.defaultAddress?.id ? '<p class="kq-order__state">Principal</p>' : ''}<p>${entry.formatted.map(safe).join('<br>')}</p>${entry.phoneNumber ? `<p>${safe(entry.phoneNumber)}</p>` : ''}<div class="kq-do">${button('Cambiar', 'direccion', {}, 'link')}${entry.id === me.defaultAddress?.id ? '' : button('Hacer principal', 'principal', {}, 'link')}${button('Borrar', 'borrar-direccion', {}, 'link')}</div></li>`).join('')}</ul><div class="kq-do">${button('Añadir una dirección', 'direccion', {}, 'full')}</div>` : empty('Aún no has guardado ninguna dirección', 'Guárdala una vez y no tendrás que volver a escribirla al pagar.', button('Añadir una dirección', 'direccion', {}, 'full'))}`;
    },

    async pagos() {
      if (!K.inside()) return door('Métodos de pago', 'Entra para ver tus tarjetas guardadas.');
      const cards = await need('pagos');
      const names = { VISA: 'Visa', MASTERCARD: 'Mastercard', AMERICAN_EXPRESS: 'American Express' };
      return `${top('Métodos de pago', 'Las tarjetas las guarda Shopify. Nosotros solo vemos los cuatro últimos números.')}
        ${cards.length ? `<ul class="kq-lines" role="list">${cards.map((entry) => `<li class="kq-move"><span><b>${safe(names[entry.brand.toUpperCase()] || entry.brand)} terminada en ${safe(entry.lastDigits)}</b><br><small>Caduca en ${String(entry.expiryMonth).padStart(2, '0')}/${entry.expiryYear}${entry.expiresSoon ? '. Le queda poco' : ''}</small></span>${entry.default ? '<span>Principal</span>' : ''}</li>`).join('')}</ul>` : empty('No tienes tarjetas guardadas', 'Podrás guardar una al pagar un pedido, si quieres.')}
        ${K.onTrial() ? '' : `<p class="kq-foot">${link('Gestionar las tarjetas en Shopify', `${set.account}/profile`)}</p>`}`;
    },

    async privacidad() {
      const me = K.inside() ? await need('inicio') : null;
      const on = me?.emailAddress?.marketingState === 'SUBSCRIBED';
      const mail = me ? `<section class="kq-part"><h2>Correos que recibes</h2>
          <div class="kq-switch"><div><h3>Sobre tus pedidos</h3><p>Confirmación, envío y suscripción. Van siempre: sin ellos no sabrías qué pasa con tu compra.</p></div><span>Siempre</span></div>
          <div class="kq-switch"><div><h3 id="kq-mail">Novedades y ofertas</h3><p>${safe(set.consent)}</p></div><label class="kq-toggle"><input type="checkbox" role="switch" aria-labelledby="kq-mail" data-correo${on ? ' checked' : ''}><span data-si="Sí" data-no="No"></span></label></div>
          <p>${link('Avisos de cada lanzamiento', to.avisos)}</p></section>` : `<div class="kq-door">${button('Entrar para elegir mis correos', 'entrar', {}, 'full')}</div>`;
      return `${top('Privacidad y preferencias', 'Qué sabemos de ti y qué puedes hacer con ello.')}${mail}
        <section class="kq-part"><h2>Lo que has guardado</h2><p>${many(K.favourites().length, 'favorito', 'favoritos')}, ${many(lists().length, 'lista', 'listas')}, ${many(K.alive(K.doc().recetas).length, 'receta', 'recetas')} y tus gustos. ${me ? 'Está en tu cuenta. Solo lo usamos para enseñarte esta página y elegir recomendaciones.' : 'Está solo en este navegador.'}</p><div class="kq-do">${button('Descargarlo', 'descargar', {}, 'line')}${button('Borrarlo todo', 'borrar-guardado', {}, 'link')}</div></section>
        <section class="kq-part"><h2>Tus derechos</h2><p>Puedes pedirnos una copia de todos tus datos, corregirlos o borrar la cuenta. Los pedidos se conservan el tiempo que exige la ley.</p><div class="kq-do">${link('Pedirlo', to.contacto, 'line')}${link('Política de privacidad', to.privacidad)}</div></section>`;
    },

    async ayuda() {
      return `${top('Ayuda')}<ul class="kq-help" role="list">
        <li><h2>¿Dónde está mi pedido?</h2><p>En Mis pedidos verás en qué paso está y, cuando salga, el enlace del transportista.</p>${link('Ver mis pedidos', '#pedidos')}</li>
        <li><h2>Quiero devolver algo</h2><p>En Gestionar mi pedido eliges el pedido y nos dices qué necesitas. Si has cambiado de opinión, el envío de vuelta lo pagas tú. Si el producto llegó mal, lo pagamos nosotros.</p>${link('Gestionar mi pedido', '#gestiones')} ${link('Cómo devolver', to.devoluciones)} ${link('Desistir de la compra', to.desistimiento)}</li>
        <li><h2>Envíos y plazos</h2><p>Cuánto cuesta, cuánto tarda y adónde enviamos.</p>${link('Ver los envíos', to.envios)}</li>
        <li><h2>No me llega el código para entrar</h2><p>Mira en correo no deseado y comprueba que has escrito bien la dirección. El código caduca pronto: si ha pasado un rato, pide otro.</p></li>
        <li><h2>No encuentro un pedido</h2><p>Solo aparecen los hechos con el correo de esta cuenta. Si usaste otro, entra con ese.</p></li>
        <li><h2>Cómo preparar el matcha</h2><p>Cantidad, temperatura y batido, paso a paso.</p>${link('Ver la preparación', to.preparar)} ${link('Recetas', '#recetas')}</li>
      </ul><div class="kq-do">${link('Escríbenos', to.contacto, 'full')}${link('Preguntas frecuentes', to.preguntas)}</div>`;
    },

    async menu() {
      const copy = root.querySelector('.kq-nav').cloneNode(true);
      copy.classList.replace('kq-nav', 'kq-index');
      for (const entry of copy.querySelectorAll('[id]')) entry.id = `m-${entry.id}`;
      for (const entry of copy.querySelectorAll('[aria-labelledby]')) entry.setAttribute('aria-labelledby', `m-${entry.getAttribute('aria-labelledby')}`);
      return `${top('Mi cuenta')}${copy.outerHTML}`;
    },
  };
  const saveRecipe = (recipe) => { const on = !!K.doc().recetas[recipe.id] && !K.doc().recetas[recipe.id].x; return `<button type="button" class="kq-fav" data-hacer="receta" data-receta="${recipe.id}" aria-pressed="${on}" aria-label="Guardar la receta: ${safe(recipe.n)}">${K.heart}</button>`; };
  const failed = (name, text) => `<div class="kq-fail" role="alert"><p>${text}</p>${button('Volver a intentarlo', 'reintentar', { dato: name })}</div>`;

  /* ---------- Showing a part ---------- */
  const find = { f: '', o: '', l: '', r: '' };
  let turn = 0;
  let shown = '';
  const routeNow = () => { const [name, ...rest] = decodeURIComponent(location.hash.slice(1)).split('/'); return parts[name] ? [name, rest.join('/')] : ['inicio', '']; };
  const parent = { pedido: 'pedidos', lista: 'listas', compartida: 'listas', receta: 'recetas' };
  const mark = (name) => {
    const here = parent[name] || name;
    for (const entry of root.querySelectorAll('[data-ir]')) entry.toggleAttribute('aria-current', false);
    for (const entry of root.querySelectorAll(`[data-ir="${here}"]`)) entry.setAttribute('aria-current', 'page');
    const tabs = root.querySelector('.kq-tabs');
    if (!tabs.querySelector('[aria-current]')) tabs.querySelector('[data-ir="menu"]').setAttribute('aria-current', 'true');
  };
  const frame = () => { root.dataset.sesion = K.inside() ? 'dentro' : 'fuera'; for (const entry of root.querySelectorAll('[data-solo-dentro]')) entry.hidden = !K.inside(); };
  const draw = async (fresh = true) => {
    const mine = ++turn;
    const [name, id] = routeNow();
    frame();
    if (fresh) { mark(name); view.setAttribute('aria-busy', 'true'); if (shown) view.dataset.espera = ''; }
    let html;
    try { html = await parts[name](id); } catch (error) {
      if (error.message === 'session') { answers = {}; frame(); html = door('Tu sesión ha terminado', 'Por seguridad, vuelve a entrar para seguir donde estabas.'); } else html = `${top('No hemos podido cargar esta página')}${failed('', navigator.onLine === false ? 'Parece que no hay conexión.' : 'Puede ser un fallo de un momento. Lo que has guardado sigue en su sitio.')}`;
    }
    if (mine !== turn) return;
    const focus = !fresh && view.contains(document.activeElement) ? [...view.querySelectorAll('button, a, select, input')].indexOf(document.activeElement) : -1;
    view.innerHTML = html;
    view.removeAttribute('aria-busy');
    delete view.dataset.espera;
    shown = location.hash;
    mark(name);
    document.dispatchEvent(new Event('kohi:pinta-avisos'));
    document.title = `${view.querySelector('h1')?.textContent || 'Mi cuenta'} – KOHI & CHA`;
    if (fresh && draw.ready) { window.scrollTo({ top: Math.max(0, root.getBoundingClientRect().top + scrollY - 90), behavior: 'instant' }); view.querySelector('h1')?.focus({ preventScroll: true }); } else if (focus >= 0) [...view.querySelectorAll('button, a, select, input')][Math.min(focus, view.querySelectorAll('button, a, select, input').length - 1)]?.focus({ preventScroll: true });
    draw.ready = true;
    keepPrices();
    badge().catch(() => {});
  };
  /* A favourite saved from a page without prices gets its price and state the first time the account knows them. */
  const keepPrices = () => {
    const missing = K.favourites().filter((entry) => !entry.s && byHandle.get(entry.h));
    if (!missing.length) return;
    K.change((doc) => { for (const entry of missing) { const item = byHandle.get(entry.h); const variant = pick(item, entry.v); const record = doc.favoritos[entry.h]; record.t += 1; record.s = variant ? 'venta' : item.s; if (variant && !record.c) record.c = variant.c; } });
  };

  /* ---------- Windows ---------- */
  const show = (html) => { pane.innerHTML = html; pane.querySelector('h2').id = 'kq-ventana'; pane.querySelector('h2').tabIndex = -1; if (!dialog.open) dialog.showModal(); pane.querySelector('[autofocus], h2').focus(); };
  const sure = (title, text, yes, run, no = 'No, volver') => { show(`<h2>${title}</h2><p>${text}</p><div class="kq-do"><button type="button" class="kc-btn" data-si-seguro>${yes}</button>${button(no, 'cerrar', {}, 'link')}</div>`); pane.querySelector('[data-si-seguro]').onclick = (event) => busy(event.currentTarget, async () => { await run(); dialog.close(); }); };
  const reorder = async (number) => {
    const order = (await need('pedidos')).nodes.find((entry) => String(entry.number) === String(number));
    const lines = order.lineItems.nodes.map((line, index) => {
      const known = byVariant.get(digits(line.variantId));
      const item = known?.item || goods.find((entry) => plain(entry.n) === plain(line.title));
      const variant = known?.variant.a ? known.variant : null;
      return { line, index, item, variant, options: open(item) };
    });
    const any = lines.some(({ options }) => options.length);
    show(`<h2>Volver a comprar</h2><p>${any ? 'Marca lo que quieras repetir. Los precios son los de hoy y no se paga nada hasta que tú lo confirmes.' : 'Ninguno de estos productos está a la venta ahora mismo.'}</p>
      <form data-repetir><ul class="kq-lines" role="list">${lines.map(({ line, index, item, variant, options }) => {
    const now = variant || options[0];
    const changed = variant && cents(line.price) !== variant.c ? `Antes costaba ${money(line.price)}.` : !variant && options.length ? `El formato de entonces (${safe(line.variantTitle || 'único')}) no está disponible. Elige otro.` : '';
    return `<li class="kq-again" data-fila="${index}">${now ? `<input type="checkbox" id="kq-r${index}" name="si"${variant ? ' checked' : ''}>` : '<span></span>'}<span class="kq-line__pic">${line.image ? photo(line.image.url, '', 160) : ''}</span><div><label for="kq-r${index}">${safe(line.title)}</label>${now ? `${options.length > 1 ? chooser(item, now.id, 'formato') : `<p class="kq-meta">${safe(now.t)} · ${euro(now.c)}</p>`}<label class="kq-units">Unidades<input type="number" name="q" min="1" max="50" value="${Math.min(50, line.quantity)}" inputmode="numeric"></label>` : `<p class="kq-state">${stateOf(item)}</p>`}${changed ? `<p class="kq-note">${changed}</p>` : ''}</div></li>`;
  }).join('')}</ul><p class="kq-total" data-total></p><p class="kq-error" role="alert" data-error hidden></p><div class="kq-do">${any ? '<button type="submit" class="kc-btn">Añadir al carrito</button>' : link('Ver el catálogo', to.catalogo, 'full')}${button('Cerrar', 'cerrar', {}, 'link')}</div></form>`);
    const box = pane.querySelector('form');
    const chosen = () => lines.flatMap(({ index, item, options }) => { const box2 = box.querySelector(`[data-fila="${index}"]`); if (!box2.querySelector('[name="si"]')?.checked) return []; const id = Number(box2.querySelector('[data-formato]')?.value) || null; const old = lines[index].variant; return [{ item, variant: options.find((entry) => entry.id === (id || old?.id)) || options[0], q: Math.max(1, Math.min(50, Number(box2.querySelector('[name="q"]').value) || 1)) }]; });
    const total = () => { const list = chosen(); box.querySelector('[data-total]').textContent = list.length ? `Total de los productos: ${euro(list.reduce((sum, entry) => sum + entry.variant.c * entry.q, 0))}` : ''; const go = box.querySelector('[type="submit"]'); if (go) go.disabled = !list.length; };
    box.addEventListener('input', total);
    box.addEventListener('submit', (event) => { event.preventDefault(); busy(box.querySelector('[type="submit"]'), async () => { const list = chosen(); const lost = await addToCart(list); if (set.trial) dialog.close(); else if (lost.length === list.length) complain(box, 'No se ha podido añadir. Puede que se haya agotado o que tu carrito haya llegado al máximo.'); }); });
    total();
  };
  /* The first two digits of a Spanish postcode are the province. */
  const provinces = { '01': 'VI', '02': 'AB', '03': 'A', '04': 'AL', '05': 'AV', '06': 'BA', '07': 'PM', '08': 'B', '09': 'BU', 10: 'CC', 11: 'CA', 12: 'CS', 13: 'CR', 14: 'CO', 15: 'C', 16: 'CU', 17: 'GI', 18: 'GR', 19: 'GU', 20: 'SS', 21: 'H', 22: 'HU', 23: 'J', 24: 'LE', 25: 'L', 26: 'LO', 27: 'LU', 28: 'M', 29: 'MA', 30: 'MU', 31: 'NA', 32: 'OR', 33: 'O', 34: 'P', 35: 'GC', 36: 'PO', 37: 'SA', 38: 'TF', 39: 'S', 40: 'SG', 41: 'SE', 42: 'SO', 43: 'T', 44: 'TE', 45: 'TO', 46: 'V', 47: 'VA', 48: 'BI', 49: 'ZA', 50: 'Z', 51: 'CE', 52: 'ML' };
  const editAddress = async (id) => {
    const me = await need('inicio');
    const old = me.addresses.nodes.find((entry) => entry.id === id);
    const main = id && id === me.defaultAddress?.id;
    const field = (name, text, fill, value, more = '') => `<label${more.includes('wide') ? ' class="kq-wide"' : ''}>${text}<input name="${name}" autocomplete="${fill}" value="${safe(value)}" ${more.replace('wide', '')}></label>`;
    if (old && old.territoryCode && old.territoryCode !== 'ES') { sure('Esta dirección es de otro país', 'Por ahora aquí solo se cambian direcciones de España. Puedes cambiarla en tu cuenta de Shopify.', 'Abrir Shopify', async () => location.assign(`${set.account}/profile`)); return; }
    show(`<h2>${old ? 'Cambiar la dirección' : 'Nueva dirección'}</h2><form class="kq-form" data-direccion-form novalidate><div class="kq-fields">${field('firstName', 'Nombre', 'given-name', old?.firstName ?? me.firstName, 'required maxlength="60"')}${field('lastName', 'Apellidos', 'family-name', old?.lastName ?? me.lastName, 'required maxlength="80"')}${field('address1', 'Calle y número', 'address-line1', old?.address1, 'wide required maxlength="120"')}${field('address2', 'Piso, puerta (opcional)', 'address-line2', old?.address2, 'wide maxlength="80"')}${field('zip', 'Código postal', 'postal-code', old?.zip, 'required inputmode="numeric" maxlength="5"')}${field('city', 'Localidad', 'address-level2', old?.city, 'required maxlength="80"')}${field('phoneNumber', 'Teléfono para el reparto (opcional)', 'tel', old?.phoneNumber, 'wide type="tel" maxlength="16"')}</div>${main || !me.addresses.nodes.length ? '' : '<label class="kq-check"><input type="checkbox" name="main"> <span>Usarla como principal</span></label>'}<p class="kq-error" role="alert" data-error hidden></p><div class="kq-do"><button type="submit" class="kc-btn">Guardar la dirección</button>${button('Cerrar', 'cerrar', {}, 'link')}</div></form>`);
    const box = pane.querySelector('form');
    box.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(box));
      const wantsMain = !!data.main || main || !me.addresses.nodes.length;
      delete data.main;
      for (const key of Object.keys(data)) data[key] = data[key].trim();
      const missing = [...box.querySelectorAll('[required]')].find((input) => !input.value.trim());
      for (const input of box.querySelectorAll('[aria-invalid]')) input.removeAttribute('aria-invalid');
      const wrong = (input, text) => { input.setAttribute('aria-invalid', 'true'); input.focus(); complain(box, text); };
      if (missing) return wrong(missing, `Falta: ${missing.closest('label').firstChild.textContent.toLowerCase()}.`);
      if (!/^\d{5}$/.test(data.zip) || !provinces[data.zip.slice(0, 2)]) return wrong(box.zip, 'El código postal debe tener cinco números y ser de España.');
      let phone = data.phoneNumber.replace(/[\s().-]/g, '');
      if (phone && /^[6789]\d{8}$/.test(phone)) phone = `+34${phone}`;
      if (phone && !/^\+\d{8,15}$/.test(phone)) return wrong(box.phoneNumber, 'Revisa el teléfono: nueve números, o con el prefijo del país.');
      const input = { ...data, phoneNumber: phone || null, address2: data.address2 || null, territoryCode: 'ES', zoneCode: provinces[data.zip.slice(0, 2)] };
      busy(box.querySelector('[type="submit"]'), async () => {
        try {
          await (old ? act('mutation CambiarDireccion($id: ID!, $address: CustomerAddressInput!, $main: Boolean) { customerAddressUpdate(addressId: $id, address: $address, defaultAddress: $main) { userErrors { message } } }', { id, address: input, main: wantsMain }) : act('mutation CrearDireccion($address: CustomerAddressInput!, $main: Boolean) { customerAddressCreate(address: $address, defaultAddress: $main) { userErrors { message } } }', { address: input, main: wantsMain }));
        } catch (error) { if (error.message === 'session') throw error; complain(box, error.text ? `Shopify no la ha aceptado: ${error.text}` : 'No se ha guardado: ha fallado la conexión. Lo que has escrito sigue aquí.'); return; }
        dialog.close();
        forget('inicio');
        K.say('Dirección guardada.');
        draw(false);
      });
      return undefined;
    });
  };
  const chooseList = (handle, variant) => {
    const all = lists();
    show(`<h2>Añadir a una lista</h2>${all.length ? `<ul class="kq-choose" role="list">${all.map((list) => `<li><button type="button" data-en="${safe(list.id)}">${safe(list.n)} <small>${many(list.all.length, 'producto', 'productos')}</small></button></li>`).join('')}</ul>` : ''}<form class="kq-new"><label for="kq-otra">${all.length ? 'O en una nueva' : 'Ponle nombre a tu primera lista'}</label><div><input id="kq-otra" name="nombre" maxlength="60" required><button type="submit" class="kc-btn">Crear y añadir</button></div></form>`);
    const done = (id) => { dialog.close(); K.say('Añadido a la lista.', ['Ver la lista', `#lista/${id}`]); };
    for (const entry of pane.querySelectorAll('[data-en]')) entry.onclick = () => { putInList(entry.dataset.en, handle, variant); done(entry.dataset.en); };
    pane.querySelector('form').onsubmit = (event) => { event.preventDefault(); const name = event.target.nombre.value.trim(); if (!name) return; done(newList(name, [[handle, variant]])); };
  };
  const complain = (box, text) => { const place = box.querySelector('[data-error]'); place.textContent = text; place.hidden = false; };

  /* ---------- Actions ---------- */
  const wrongText = (error) => (error.message === 'session' ? 'Tu sesión ha terminado. Vuelve a entrar.' : error.text ? `Shopify no lo ha aceptado: ${error.text}` : 'No se ha podido hacer: ha fallado la conexión. Inténtalo otra vez.');
  const busy = async (element, run) => {
    if (element?.getAttribute('aria-busy') === 'true') return;
    element?.setAttribute('aria-busy', 'true');
    try { await run(); } catch (error) { K.say(wrongText(error)); if (error.message === 'session') { if (dialog.open) dialog.close(); draw(); } } finally { element?.removeAttribute('aria-busy'); }
  };
  const productOf = (element) => { const box = element.closest('[data-producto-cuenta]'); const item = byHandle.get(box.dataset.productoCuenta); return { box, item, variant: pick(item, Number(box.querySelector('[data-formato]')?.value) || lineVariant(box)) }; };
  const lineVariant = (box) => Number(box.dataset.clave?.split('|')[1]) || null;
  const contractOf = (element) => element.closest('[data-contrato]').dataset.contrato;
  const contract = (query, field, text) => async (id, more = {}) => { await act(query, { id, ...more }); forget('suscripciones'); K.say(text); await draw(false); };
  const CONTRACT = (name, mutation) => `mutation ${name}($id: ID!) { ${mutation}(subscriptionContractId: $id) { userErrors { message } } }`;
  const CYCLE = (name, mutation) => `mutation ${name}($id: ID!, $index: Int!) { ${mutation}(billingCycleInput: { contractId: $id, selector: { index: $index } }) { userErrors { message } } }`;
  const pause = contract(CONTRACT('Pausar', 'subscriptionContractPause'), '', 'Suscripción en pausa. No se cobrará nada hasta que la reactives.');
  const resume = contract(CONTRACT('Reactivar', 'subscriptionContractActivate'), '', 'Suscripción reactivada.');
  const cancel = contract(CONTRACT('Cancelar', 'subscriptionContractCancel'), '', 'Suscripción cancelada. No habrá más cobros.');
  const skip = contract(CYCLE('Saltar', 'subscriptionBillingCycleSkip'), '', 'Entrega saltada. No se cobrará.');
  const unskip = contract(CYCLE('Recuperar', 'subscriptionBillingCycleUnskip'), '', 'Entrega recuperada.');
  const copy = async (text, said) => { try { await navigator.clipboard.writeText(text); K.say(said); } catch (error) { show(`<h2>Cópialo a mano</h2><p>Tu navegador no nos deja copiarlo.</p><input class="kq-copy" readonly value="${safe(text)}" aria-label="Texto para copiar" autofocus>`); pane.querySelector('input').select(); } };
  const where = (answered) => (answered === 'pendiente' ? 'Guardado en este dispositivo. Lo subiremos a tu cuenta cuando vuelva la conexión.' : '');

  const actions = {
    cerrar: () => dialog.close(),
    entrar: (element) => busy(element, () => K.signIn()),
    salir: () => K.signOut(),
    reintentar: () => { answers = {}; draw(false); },
    anadir: (element) => busy(element, async () => { const { item, variant } = productOf(element); const lost = await addToCart([{ item, variant, q: 1 }]); if (lost.length) K.say('No se ha podido añadir. Puede que se haya agotado o que tu carrito haya llegado al máximo.'); }),
    repetir: (element) => busy(element, () => reorder(element.dataset.pedido)),
    'mas-pedidos': (element) => busy(element, async () => {
      const page = await need('pedidos');
      const next = queries.pedidos[2](await K.gql(queries.pedidos[0], { after: page.pageInfo.endCursor }));
      answers.pedidos = Promise.resolve({ nodes: [...page.nodes, ...next.nodes], pageInfo: next.pageInfo });
      await draw(false);
    }),
    copiar: (element) => copy(element.dataset.texto, 'Copiado.'),
    'a-lista': (element) => { const { item, box, variant } = productOf(element); chooseList(item?.h || box.dataset.productoCuenta, variant?.id); },
    'lista-entera': (element) => busy(element, async () => {
      const list = lists().find((entry) => entry.id === element.dataset.lista);
      const lines = list.all.map((entry) => { const item = byHandle.get(entry.h); return { item, variant: pick(item, entry.v), q: 1 }; }).filter((entry) => entry.variant);
      const lost = await addToCart(lines);
      if (lost.length) K.say(`No se ha podido añadir: ${lost.join(', ')}.`);
      else if (lines.length < list.all.length) K.say(`Añadidos ${lines.length}. Los demás no están a la venta ahora.`);
    }),
    renombrar: (element) => {
      const list = lists().find((entry) => entry.id === element.dataset.lista);
      show(`<h2>Cambiar el nombre</h2><form class="kq-new"><label for="kq-otra">Nombre de la lista</label><div><input id="kq-otra" name="nombre" maxlength="60" required value="${safe(list.n)}" autofocus><button type="submit" class="kc-btn">Guardar</button></div></form>`);
      pane.querySelector('form').onsubmit = (event) => { event.preventDefault(); const name = event.target.nombre.value.trim(); if (!name) return; K.change((doc, t) => { Object.assign(doc.listas[list.id], { n: name, t }); }); dialog.close(); };
    },
    'borrar-lista': (element) => { const list = lists().find((entry) => entry.id === element.dataset.lista); sure(`¿Borrar «${safe(list.n)}»?`, list.all.length ? `Se quitarán sus ${many(list.all.length, 'producto', 'productos')}. Tus favoritos no cambian.` : 'Está vacía.', 'Sí, borrarla', async () => { K.change((doc, t) => { doc.listas[list.id] = { t, x: 1 }; }); location.hash = '#listas'; K.say('Lista borrada.'); }); },
    'quitar-de-lista': (element) => { const key = element.closest('[data-clave]').dataset.clave; const old = K.doc().listas[element.dataset.lista].items[key]; takeFromList(element.dataset.lista, key); K.say('Quitado de la lista.', ['Deshacer', () => K.change((doc, t) => { doc.listas[element.dataset.lista].items[key] = { ...old, t }; })]); },
    compartir: (element) => {
      const list = lists().find((entry) => entry.id === element.dataset.lista);
      const url = `${location.origin}${K.set.page}#compartida/${pack({ n: list.n, i: list.all.map((entry) => [entry.h, entry.v || 0]) })}`;
      show(`<h2>Compartir la lista</h2><p>Quien abra el enlace verá el nombre de la lista y sus productos. No verá quién eres ni los cambios que hagas después.</p><div class="kq-do"><button type="button" class="kc-btn" data-si-seguro>${navigator.share ? 'Compartir' : 'Copiar el enlace'}</button>${button('Cerrar', 'cerrar', {}, 'link')}</div>`);
      pane.querySelector('[data-si-seguro]').onclick = async () => { if (navigator.share) { try { await navigator.share({ title: list.n, url }); dialog.close(); } catch (error) { if (error.name !== 'AbortError') copy(url, 'Enlace copiado.'); } } else { await copy(url, 'Enlace copiado.'); if (!pane.querySelector('.kq-copy')) dialog.close(); } };
    },
    'guardar-compartida': (element) => { const list = unpack(element.dataset.texto); location.hash = `#lista/${newList(String(list.n || 'Lista compartida'), list.i.filter(([h]) => byHandle.has(h)).slice(0, 100).map(([h, v]) => [h, Number(v) || null]))}`; },
    receta: async (element) => { const id = element.dataset.receta; const on = K.doc().recetas[id] && !K.doc().recetas[id].x; const answered = K.change((doc, t) => { doc.recetas[id] = on ? { t, x: 1 } : { t }; }); K.say(on ? 'Quitada de tus recetas.' : 'Receta guardada.'); const text = where(await answered); if (text) K.say(text); },
    leer: (element) => K.change((doc, t) => { doc.leidas[element.dataset.aviso] = { t }; }),
    'leer-todo': async () => { const all = await notices(); K.change((doc, t) => { for (const entry of all) doc.leidas[entry.id] = { t }; }); },
    'borrar-gustos': () => { K.change((doc, t) => { for (const name of Object.keys(doc.preferencias)) doc.preferencias[name] = { t, x: 1 }; }); draw(false); K.say('Respuestas borradas.'); },
    direccion: (element) => busy(element, () => editAddress(element.closest('[data-direccion]')?.dataset.direccion)),
    principal: (element) => busy(element, async () => { await act('mutation CambiarDireccion($id: ID!, $address: CustomerAddressInput, $main: Boolean) { customerAddressUpdate(addressId: $id, address: $address, defaultAddress: $main) { userErrors { message } } }', { id: element.closest('[data-direccion]').dataset.direccion, address: {}, main: true }); forget('inicio'); K.say('Es tu dirección principal.'); await draw(false); }),
    'borrar-direccion': (element) => { const id = element.closest('[data-direccion]').dataset.direccion; sure('¿Borrar esta dirección?', 'Los pedidos que ya has hecho no cambian.', 'Sí, borrarla', async () => { await act('mutation BorrarDireccion($id: ID!) { customerAddressDelete(addressId: $id) { userErrors { message } } }', { id }); forget('inicio'); K.say('Dirección borrada.'); await draw(false); }); },
    pausar: (element) => { const id = contractOf(element); sure('¿Pausar la suscripción?', 'No se cobrará ni se enviará nada hasta que la reactives. No caduca.', 'Sí, pausarla', () => pause(id)); },
    reactivar: (element) => { const id = contractOf(element); sure('¿Reactivar la suscripción?', 'Volverán los cobros y las entregas. Verás la fecha del próximo cobro al terminar.', 'Sí, reactivarla', () => resume(id)); },
    cancelar: (element) => { const id = contractOf(element); sure('¿Cancelar la suscripción?', 'No habrá más cobros ni entregas. Un pedido que ya se haya cobrado sigue su curso.', 'Sí, cancelarla', () => cancel(id)); },
    saltar: (element) => busy(element, () => skip(contractOf(element), { index: Number(element.dataset.ciclo) })),
    recuperar: (element) => busy(element, () => unskip(contractOf(element), { index: Number(element.dataset.ciclo) })),
    descargar: () => { const file = URL.createObjectURL(new Blob([JSON.stringify(K.doc(), null, 2)], { type: 'application/json' })); Object.assign(document.createElement('a'), { href: file, download: 'kohi-cha-lo-que-he-guardado.json' }).click(); setTimeout(() => URL.revokeObjectURL(file), 1000); },
    'borrar-guardado': () => sure('¿Borrar todo lo que has guardado?', 'Se borran tus favoritos, listas, recetas y gustos, en todos tus dispositivos. No se puede deshacer. Tus pedidos y tus datos no cambian.', 'Sí, borrarlo todo', async () => { const answered = await K.change((doc, t) => { for (const map of Object.values(doc)) for (const key of Object.keys(map)) map[key] = { t, x: 1 }; }); K.say(where(answered) || 'Borrado.'); }),
  };

  root.addEventListener('click', (event) => {
    const seen = event.target.closest('[data-leer]');
    if (seen) K.change((doc, t) => { doc.leidas[seen.dataset.leer] = { t }; });
    const element = event.target.closest('[data-hacer]');
    if (element && actions[element.dataset.hacer]) actions[element.dataset.hacer](element);
    else if (event.target === dialog) dialog.close();
  });
  root.addEventListener('submit', (event) => {
    const box = event.target;
    if (box.matches('[data-nueva-lista]')) { event.preventDefault(); const name = box.nombre.value.trim(); if (name) location.hash = `#lista/${newList(name)}`; }
    if (box.matches('[data-datos]')) {
      event.preventDefault();
      busy(box.querySelector('[type="submit"]'), async () => {
        try { await act('mutation Nombre($input: CustomerUpdateInput!) { customerUpdate(input: $input) { userErrors { message } } }', { input: { firstName: box.firstName.value.trim(), lastName: box.lastName.value.trim() } }); } catch (error) { if (error.message === 'session') throw error; complain(box, wrongText(error)); return; }
        box.querySelector('[data-error]').hidden = true;
        forget('inicio');
        K.say('Datos guardados.');
      });
    }
  });
  root.addEventListener('change', (event) => {
    const field = event.target;
    if (field.matches('[data-filtrar]')) { find[field.dataset.filtrar] = field.value; draw(false); }
    if (field.matches('[data-formato]') && field.closest('[data-producto-cuenta]')) {
      const { box, variant, item } = productOf(field);
      const price = box.querySelector('[data-precio-de]');
      if (price) price.textContent = euro(variant.c);
      const list = box.closest('[data-lista-abierta]')?.dataset.listaAbierta;
      if (list) { const old = box.dataset.clave; const next = keyOf(item.h, variant.id); if (old !== next) K.change((doc, t) => { const items = doc.listas[list].items; items[next] = { t, h: item.h, v: variant.id, n: item.n }; items[old] = { t, x: 1 }; }); } else if (K.has(item.h)) K.change((doc, t) => { Object.assign(doc.favoritos[item.h], { t, v: variant.id, c: variant.c }); });
    }
    if (field.matches('[data-mover]') && field.value) {
      const key = field.closest('[data-clave]').dataset.clave;
      const from = field.closest('[data-lista-abierta]').dataset.listaAbierta;
      const target = field.value;
      K.change((doc, t) => { doc.listas[target].items[key] = { ...doc.listas[from].items[key], t }; doc.listas[from].items[key] = { t, x: 1 }; });
      K.say(`Movido a ${lists().find((list) => list.id === target).n}.`, ['Ver la lista', `#lista/${target}`]);
    }
    if (field.closest('[data-preferencias]')) {
      const box = field.closest('form');
      K.change((doc, t) => { doc.preferencias[field.name] = { t, v: [...box.querySelectorAll(`[name="${field.name}"]:checked`)].map((input) => input.value) }; }).then((answered) => { const said = box.querySelector('[data-guardado]'); if (said) said.textContent = where(answered) || (answered === 'cuenta' ? 'Guardado en tu cuenta.' : 'Guardado en este dispositivo.'); });
      Promise.resolve(K.inside() ? maybe('pedidos') : null).then((page) => { const place = view.querySelector('[data-elegidos]'); if (place) place.innerHTML = grid(suggest(page?.nodes || [], 8).map(({ item, reason }) => card(item, { reason }))); });
    }
    if (field.matches('[data-correo]')) {
      const on = field.checked;
      busy(field, async () => {
        try { await act(on ? 'mutation AceptarCorreo { customerEmailMarketingSubscribe { userErrors { message } } }' : 'mutation RetirarCorreo { customerEmailMarketingUnsubscribe { userErrors { message } } }'); } catch (error) { field.checked = !on; throw error; }
        forget('inicio');
        K.say(on ? 'Recibirás novedades y ofertas.' : 'No te enviaremos novedades ni ofertas.');
      });
    }
  });
  window.addEventListener('hashchange', () => { if (dialog.open) dialog.close(); draw(); });
  /* What the customer keeps can change here, in another tab or on another device: the part on screen follows. */
  const alive = ['inicio', 'favoritos', 'listas', 'lista', 'recetas', 'receta', 'notificaciones', 'privacidad'];
  let later = 0;
  document.addEventListener('kohi:cuenta', () => { if (!draw.ready || !alive.includes(routeNow()[0])) return; clearTimeout(later); later = setTimeout(() => draw(false), 60); });

  /* ---------- Private preview ---------- */
  const trial = root.querySelector('[data-prueba]');
  if (trial && K.trial) {
    const who = trial.querySelector('[data-prueba-quien]');
    who.insertAdjacentHTML('beforeend', K.trial.people.map(({ key, label }) => `<option value="${key}">${label}</option>`).join(''));
    who.value = K.trial.active() || '';
    const fault = trial.querySelector('[data-prueba-fallo]');
    fault.checked = K.trial.failing();
    fault.addEventListener('change', () => { K.trial.fail(fault.checked); answers = {}; draw(false); });
    who.addEventListener('change', () => {
      K.home.put('kohi-cuenta-local-prueba', null);
      K.home.put('kohi-avisos-prueba', null);
      if (who.value) { K.trial.enter(who.value); K.home.put('kohi-avisos-prueba-activa', true); } else { K.trial.leave(); K.home.put('kohi-avisos-prueba-activa', null); }
      location.reload();
    });
  }

  if (K.greet()) return;
  draw();
  if (K.inside()) K.push().catch(() => {});
};
/* The layout prints kohi-cuenta-base.js after this section, so its deferred script runs later. */
if (window.KohiCuenta) kohiCuentaArea(); else document.addEventListener('DOMContentLoaded', kohiCuentaArea, { once: true });
