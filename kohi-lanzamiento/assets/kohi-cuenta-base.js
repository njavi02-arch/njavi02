/*
  Customer area, the part every page needs: session, what the customer keeps and the hearts.

  What is kept is one document with five maps (favourites, lists, recipes, preferences, notices read). Each record carries
  the time of its last change and wins over an older one, so two devices can change things at once and both changes stay.
  Removing leaves a mark ("x") instead of a gap; without it the other device would bring the record back.

  It lives in this browser and, for a signed-in customer, in customer metafields kohi_cuenta.* through the Customer
  Account API. The token decides whose data it is: this file never sends an identifier typed or stored by the browser
  that Shopify has not just returned for that token.
*/
(() => {
  const config = document.querySelector('[data-kc-cuenta-config]');
  if (!config || window.KohiCuenta) return;
  const set = JSON.parse(config.textContent);
  const API = `https://shopify.com/${set.shop}/account/customer/api/2026-10/graphql`;
  const AUTH = `https://shopify.com/authentication/${set.shop}`;
  const SPACE = 'kohi_cuenta';
  const PARTS = ['favoritos', 'listas', 'recetas', 'preferencias', 'leidas'];
  const FORGET = 90 * 864e5;
  const trial = document.documentElement.classList.contains('kt-on') ? window.KohiCuentaPrueba : null;

  /* A private window may refuse storage: the page then works until it closes. */
  const box = (area) => {
    const memory = {};
    return {
      get(key) { try { return JSON.parse(area().getItem(key)); } catch (error) { return memory[key] ?? null; } },
      put(key, value) {
        memory[key] = value;
        try { if (value === null) area().removeItem(key); else area().setItem(key, JSON.stringify(value)); return true; } catch (error) { return false; }
      },
    };
  };
  const tab = box(() => sessionStorage);
  const home = box(() => localStorage);
  /* The token and the trip are shared with assets/kohi-avisos.js, which answers when Shopify brings the customer back. */
  const TOKEN = 'kohi-avisos-token';
  const TRIP = 'kohi-avisos-viaje';
  const TRIED = 'kohi-cuenta-intento';
  const onTrial = () => !!trial?.active();
  const localKey = () => (onTrial() ? 'kohi-cuenta-local-prueba' : 'kohi-cuenta-local');

  /* ---------- Session ---------- */
  const ask = async (fields) => {
    const reply = await fetch(`${AUTH}/oauth/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: set.client, ...fields }) });
    if (!reply.ok) throw new Error(reply.status < 500 ? 'session' : 'network');
    return reply.json();
  };
  let refreshing = null;
  const token = async () => {
    const saved = tab.get(TOKEN);
    if (!saved) throw new Error('session');
    if (saved.until > Date.now() + 30000) return saved.access;
    if (!saved.refresh) { tab.put(TOKEN, null); throw new Error('session'); }
    /* Several requests may find the token out of date together; a refresh token works only once. */
    refreshing ||= ask({ grant_type: 'refresh_token', refresh_token: saved.refresh })
      .then((reply) => { tab.put(TOKEN, { access: reply.access_token, refresh: reply.refresh_token || saved.refresh, id: reply.id_token || saved.id, until: Date.now() + reply.expires_in * 1000 }); return reply.access_token; })
      .catch((error) => { if (error.message === 'session') tab.put(TOKEN, null); throw error; })
      .finally(() => { refreshing = null; });
    return refreshing;
  };
  const inside = () => onTrial() || !!tab.get(TOKEN);
  const gql = async (query, variables = {}) => {
    if (onTrial()) return trial.run(query, variables);
    const access = await token();
    let reply;
    try { reply = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: access }, body: JSON.stringify({ query, variables }) }); } catch (error) { throw new Error('network'); }
    if (reply.status === 401) { tab.put(TOKEN, null); throw new Error('session'); }
    const json = await reply.json().catch(() => ({}));
    if (!reply.ok || json.errors) throw new Error(json.errors?.[0]?.extensions?.code === 'ACCESS_DENIED' ? 'permission' : json.errors?.[0]?.message || 'network');
    return json.data;
  };
  const code = (size) => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(size)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const signIn = async (quiet = false) => {
    trial?.leave();
    const verifier = code(48);
    const state = code(18);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const challenge = btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (!tab.put(TRIP, { from: location.pathname + location.search + location.hash, verifier, state, quiet })) { say('Tu navegador no deja guardar datos en esta pestaña y sin eso no se puede entrar. Prueba fuera del modo privado.'); return; }
    const query = new URLSearchParams({ client_id: set.client, response_type: 'code', redirect_uri: set.back, scope: 'openid email customer-account-api:full', state, nonce: code(18), code_challenge: challenge, code_challenge_method: 'S256', locale: 'es' });
    if (quiet) query.set('prompt', 'none');
    location.assign(`${AUTH}/oauth/authorize?${query}`);
  };
  const signOut = () => {
    const id = tab.get(TOKEN)?.id;
    /* What was kept for this customer leaves the browser with them; their account still has it. */
    home.put(localKey(), null);
    tab.put(TOKEN, null);
    if (onTrial()) { trial.leave(); location.reload(); return; }
    location.assign(id ? `${AUTH}/logout?${new URLSearchParams({ id_token_hint: id, post_logout_redirect_uri: location.origin })}` : `${set.root}account/logout`);
  };

  /* ---------- What is kept ---------- */
  const blank = () => Object.fromEntries(PARTS.map((part) => [part, {}]));
  const newer = (a, b) => (!a ? b : !b ? a : b.t > a.t ? b : a);
  const mergeMap = (a = {}, b = {}) => {
    const out = {};
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const record = newer(a[key], b[key]);
      if (record.x && record.t < Date.now() - FORGET) continue;
      out[key] = record.items || a[key]?.items || b[key]?.items ? { ...record, items: mergeMap(a[key]?.items, b[key]?.items) } : record;
    }
    return out;
  };
  const merge = (a, b) => Object.fromEntries(PARTS.map((part) => [part, mergeMap(a?.[part], b?.[part])]));
  /* Order of keys must not count as a change. */
  const flat = (value) => JSON.stringify(value, (key, item) => (item && typeof item === 'object' && !Array.isArray(item) ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => (a < b ? -1 : 1))) : item));

  const load = () => { const saved = home.get(localKey()); return saved?.doc ? { owner: saved.owner || null, doc: merge(saved.doc, null) } : { owner: null, doc: blank() }; };
  let kept = load();
  let customer = null;
  const tell = () => document.dispatchEvent(new CustomEvent('kohi:cuenta'));
  const store = () => home.put(localKey(), kept);

  const READ = `query Guardado($ids: [HasMetafieldsIdentifier!]!) { customer { id metafields(identifiers: $ids) { key value compareDigest } } }`;
  const WRITE = `mutation Guardar($metafields: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $metafields) { userErrors { code message } } }`;
  const sync = async () => {
    for (let turn = 0; ; turn += 1) {
      const { customer: found } = await gql(READ, { ids: PARTS.map((key) => ({ namespace: SPACE, key })) });
      /* Another customer signed in on this browser: what the first one left here is not theirs. */
      if (kept.owner && kept.owner !== found.id) kept = { owner: found.id, doc: blank() };
      const remote = blank();
      const digests = {};
      for (const field of found.metafields) if (field) { try { remote[field.key] = JSON.parse(field.value) || {}; } catch (error) { /* A value that cannot be read is replaced by a good one. */ } digests[field.key] = field.compareDigest; }
      const doc = merge(remote, kept.doc);
      const changed = PARTS.filter((part) => flat(doc[part]) !== flat(remote[part]));
      if (changed.length) {
        const { metafieldsSet } = await gql(WRITE, { metafields: changed.map((key) => ({ ownerId: found.id, namespace: SPACE, key, type: 'json', value: JSON.stringify(doc[key]), compareDigest: digests[key] ?? null })) });
        const wrong = metafieldsSet.userErrors[0];
        if (wrong?.code === 'STALE_OBJECT' && turn < 3) continue;
        if (wrong) throw new Error(wrong.message);
      }
      customer = found.id;
      /* Something may have been kept here while the answer was coming. */
      kept = { owner: found.id, doc: merge(doc, kept.doc) };
      store();
      tell();
      return;
    }
  };
  let queue = Promise.resolve();
  const push = () => { queue = queue.catch(() => {}).then(sync); return queue; };

  /* Changes the document, keeps it here at once and then in the account. Answers "cuenta", "equipo" or "pendiente". */
  const change = async (edit) => {
    const now = Date.now();
    edit(kept.doc, now);
    store();
    tell();
    if (!inside()) return 'equipo';
    try { await push(); return 'cuenta'; } catch (error) { return error.message === 'session' ? 'equipo' : 'pendiente'; }
  };
  const alive = (map) => Object.entries(map || {}).filter(([, record]) => !record.x);

  /* ---------- Favourites ---------- */
  const MOST = 200;
  const has = (handle) => { const record = kept.doc.favoritos[handle]; return !!record && !record.x; };
  const favourites = () => alive(kept.doc.favoritos).map(([h, record]) => ({ h, ...record }));
  const keep = (handle, extra = {}) => change((doc, t) => { doc.favoritos[handle] = { t, a: t, ...extra }; });
  const drop = (handle) => change((doc, t) => { doc.favoritos[handle] = { t, x: 1 }; });

  /* ---------- Message line ---------- */
  const line = document.createElement('div');
  line.className = 'kq-say';
  line.setAttribute('role', 'status');
  document.body.append(line);
  let wait;
  const say = (text, link) => {
    line.innerHTML = '';
    line.append(Object.assign(document.createElement('span'), { textContent: text }));
    if (typeof link?.[1] === 'string') line.append(Object.assign(document.createElement('a'), { textContent: link[0], href: link[1] }));
    else if (link) line.append(Object.assign(document.createElement('button'), { type: 'button', textContent: link[0], onclick: () => { delete line.dataset.ve; link[1](); } }));
    line.dataset.ve = '';
    clearTimeout(wait);
    wait = setTimeout(() => delete line.dataset.ve, 5200);
  };

  /* ---------- Hearts ---------- */
  const heart = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.2S3.6 15.3 3.6 9.3A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.4 2.6c0 6-8.4 10.9-8.4 10.9Z"/></svg>';
  const fromLink = (element) => element.querySelector('a[href*="/products/"]')?.getAttribute('href').match(/\/products\/([^/?#]+)/)?.[1];
  const places = [
    { on: '.kt-card[data-tarjeta]', handle: (el) => el.dataset.tarjeta, name: '.kt-card__name', size: (el) => el.querySelector('select[data-formato], input[data-formato]:checked')?.value },
    { on: '.kl-card[data-lanz]', handle: (el) => el.dataset.lanz, name: '.kl-card__name' },
    { on: '.kg-card', handle: fromLink, name: '.kg-card__name', size: (el) => el.querySelector('select[name="id"]')?.value },
    { on: 'product-card[data-product-id]', handle: fromLink, name: '.product-card__link', size: () => null },
    { on: '.kt-product[data-producto]', handle: (el) => el.dataset.producto, name: 'h1', at: '.kt-buy__go', size: (el) => el.querySelector('input[name="formato"]:checked')?.value },
    { on: '.kl-one[data-lanz]', handle: (el) => el.dataset.lanz, name: 'h1', at: '.kl-one__go, .kl-one__line' },
    { on: 'main[data-template^="product"]', handle: () => location.pathname.match(/\/products\/([^/?#]+)/)?.[1], name: 'h1', at: 'form[action*="/cart/add"]', size: (el) => el.querySelector('form[action*="/cart/add"] [name="id"]')?.value },
  ];
  const paint = (button) => {
    const on = has(button.dataset.kqFav);
    if (button.getAttribute('aria-pressed') === String(on)) return;
    button.setAttribute('aria-pressed', String(on));
    const text = button.querySelector('span');
    if (text) text.textContent = on ? 'En tus favoritos' : 'Guardar en favoritos';
  };
  const decorate = () => {
    for (const place of places) {
      for (const element of document.querySelectorAll(place.on)) {
        if (element.querySelector(':scope [data-kq-fav]')) continue;
        const handle = place.handle(element);
        if (!handle) continue;
        const name = (element.querySelector(place.name)?.getAttribute('aria-label') || element.querySelector(place.name)?.textContent || '').trim();
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.kqFav = handle;
        button.className = place.at ? 'kq-fav kq-fav--line' : 'kq-fav';
        button.innerHTML = place.at ? `${heart}<span>Guardar en favoritos</span>` : heart;
        if (!place.at) button.setAttribute('aria-label', `Favorito: ${name}`);
        button.kqSize = () => place.size?.(element);
        button.kqName = name;
        const spot = place.at && element.querySelector(place.at);
        if (spot) spot.after(button);
        else if (place.at) continue;
        else { element.classList.add('kq-has'); element.append(button); }
        paint(button);
      }
    }
  };
  const draw = () => {
    for (const button of document.querySelectorAll('[data-kq-fav]')) paint(button);
    const total = favourites().length;
    for (const badge of document.querySelectorAll('[data-kq-count]')) {
      badge.textContent = total || '';
      badge.closest('a')?.setAttribute('aria-label', total ? `Mis favoritos, ${total} ${total === 1 ? 'guardado' : 'guardados'}` : 'Mis favoritos');
    }
  };
  /* The price when it was saved lets the account say later whether it has changed. Only the trial catalogue is on every page;
     in the shop the account page writes it the first time it shows the product. */
  let goods;
  const priceNow = (handle, size) => {
    goods ??= JSON.parse(document.querySelector('[data-kc-prueba] script[data-catalogo]')?.textContent || '[]');
    const item = goods.find((entry) => entry.h === handle);
    const sold = item?.s === 'prueba' ? item.v.filter((variant) => variant.c) : [];
    const variant = sold.find((entry) => entry.id === size) || sold[0];
    return variant ? { c: variant.c } : {};
  };
  const toggle = async (button) => {
    const handle = button.dataset.kqFav;
    const page = `${set.page}#favoritos`;
    if (has(handle)) {
      const old = kept.doc.favoritos[handle];
      drop(handle);
      const { t, ...rest } = old;
      say('Quitado de tus favoritos.', ['Deshacer', () => keep(handle, rest)]);
      return;
    }
    if (favourites().length >= MOST) { say(`Puedes guardar hasta ${MOST} favoritos. Quita alguno para añadir otro.`, ['Ver favoritos', page]); return; }
    const size = Number(button.kqSize?.()) || null;
    button.animate?.([{ scale: 0.8 }, { scale: 1 }], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260, easing: 'ease-out' });
    const where = keep(handle, { ...(size && { v: size }), ...(button.kqName && { n: button.kqName.slice(0, 80) }), ...priceNow(handle, size) });
    say(inside() ? 'Guardado en tus favoritos.' : 'Guardado en este dispositivo.', ['Ver favoritos', page]);
    if (await where === 'pendiente') say('Guardado en este dispositivo. Lo subiremos a tu cuenta cuando vuelva la conexión.');
  };
  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('[data-kq-fav]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    toggle(button);
  }, true);

  window.KohiCuenta = {
    set, trial, onTrial, inside, gql, signIn, signOut, change, push, alive, has, favourites, keep, drop, say, heart, merge, tab, home,
    doc: () => kept.doc,
    owner: () => customer,
    /* The account page asks once per tab whether Shopify already knows this customer. */
    greet() { if (!set.signed || !set.client || inside() || tab.get(TRIED)) return false; tab.put(TRIED, true); signIn(true); return true; },
  };
  document.addEventListener('kohi:cuenta', draw);
  window.addEventListener('storage', (event) => { if (event.key === localKey()) { kept = load(); tell(); } });
  let next = 0;
  new MutationObserver(() => { next ||= requestAnimationFrame(() => { next = 0; decorate(); }); }).observe(document.getElementById('MainContent') || document.body, { childList: true, subtree: true });
  decorate();
  draw();
  /* Something kept without connection goes up as soon as there is one. */
  if (inside() && !document.querySelector('[data-kq]')) push().catch(() => {});
  window.addEventListener('online', () => { if (inside()) push().catch(() => {}); });
})();
