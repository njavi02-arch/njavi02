/*
  Notices of launches. Three ways to keep them, always with the consent in sight:
  - signed-in customers: customer metafields kohi_avisos through the Customer Account API (OAuth with PKCE);
  - only an email: Shopify's own customer form, printed by snippets/kohi-avisos-app.liquid;
  - private preview: a trial customer kept in this browser, to see the whole path without touching the shop.
  A click never says "saved" before the place that keeps it has answered.
*/
(() => {
  const app = document.querySelector('[data-kc-avisos]');
  if (!app) return;
  const set = JSON.parse(app.querySelector('[data-ajustes]').textContent);
  const dialog = app.querySelector('dialog');
  const toast = app.querySelector('[data-mensaje]');
  const form = document.getElementById('kl-correo');
  const mine = document.querySelector('[data-kl-mis]');
  const $ = (name) => dialog.querySelector(`[data-${name}]`);
  const consent = $('texto-permiso').textContent.trim();
  const ALL = '*';
  const AUTH = `https://shopify.com/authentication/${set.shop}/oauth`;
  const API = `https://shopify.com/${set.shop}/account/customer/api/2026-10/graphql`;
  const SPACE = 'kohi_avisos';
  const nameOf = (target) => (target === ALL ? 'todos los próximos lanzamientos' : set.names[target]?.n || 'este producto');

  /* Browser storage may be refused in a private window: the page then works without memory. */
  const box = (area) => ({
    get(key) { try { return JSON.parse(area().getItem(key)); } catch (error) { return null; } },
    put(key, value) { try { if (value === null) area().removeItem(key); else area().setItem(key, JSON.stringify(value)); return true; } catch (error) { return false; } },
  });
  const tab = box(() => sessionStorage);
  const home = box(() => localStorage);
  const KEYS = { token: 'kohi-avisos-token', trip: 'kohi-avisos-viaje', told: 'kohi-avisos-dicho', mail: 'kohi-avisos-correo', trial: 'kohi-avisos-prueba', on: 'kohi-avisos-prueba-activa', tried: 'kohi-avisos-intento' };

  /* ---------- What is kept ---------- */
  const blank = () => ({ productos: [], todos: false, formatos: [], correo: false, registro: [] });
  const note = (state, action, extra = {}) => { state.registro = [...state.registro, { fecha: new Date().toISOString(), accion: action, ...extra }].slice(-200); };
  const unique = (list) => [...new Set(list)];

  const trialStore = {
    name: 'prueba',
    async read() { return { email: 'prueba.avisos@example.com', name: 'Cliente de prueba', subscribed: false, digests: {}, ...(home.get(KEYS.trial) || { state: blank() }) }; },
    async write(who, state) { if (!home.put(KEYS.trial, { state })) throw new Error('storage'); },
  };

  const token = async () => {
    const saved = tab.get(KEYS.token);
    if (!saved) return null;
    if (saved.until > Date.now() + 30000) return saved.access;
    if (!saved.refresh) { tab.put(KEYS.token, null); return null; }
    return keep(await ask({ grant_type: 'refresh_token', refresh_token: saved.refresh }), saved);
  };
  const ask = async (fields) => {
    const reply = await fetch(`${AUTH}/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: set.client, ...fields }) });
    if (!reply.ok) { tab.put(KEYS.token, null); throw new Error('session'); }
    return reply.json();
  };
  const keep = (reply, old = {}) => {
    tab.put(KEYS.token, { access: reply.access_token, refresh: reply.refresh_token || old.refresh, id: reply.id_token || old.id, until: Date.now() + reply.expires_in * 1000 });
    return reply.access_token;
  };
  const api = async (query, variables) => {
    const access = await token();
    if (!access) throw new Error('session');
    const reply = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: access }, body: JSON.stringify({ query, variables }) });
    if (reply.status === 401) { tab.put(KEYS.token, null); throw new Error('session'); }
    const json = await reply.json();
    if (!reply.ok || json.errors) throw new Error(json.errors?.[0]?.message || 'api');
    return json.data;
  };
  const TYPES = { productos: 'list.single_line_text_field', todos: 'boolean', formatos: 'list.single_line_text_field', correo: 'boolean', registro: 'json' };
  const accountStore = {
    name: 'cuenta',
    async read() {
      const { customer } = await api(`query Avisos($ids: [HasMetafieldsIdentifier!]!) { customer { id firstName tags emailAddress { emailAddress marketingState } metafields(identifiers: $ids) { key value compareDigest } } }`, { ids: Object.keys(TYPES).map((key) => ({ namespace: SPACE, key })) });
      const state = blank();
      const digests = {};
      for (const field of customer.metafields) if (field) { state[field.key] = JSON.parse(field.value); digests[field.key] = field.compareDigest; }
      /* Notices asked for by email before having an account arrive as tags: they join the list the first time. */
      if (!state.registro.length) {
        const asked = customer.tags.filter((tag) => tag.startsWith('aviso-')).map((tag) => tag.slice(6));
        const found = Object.keys(set.names).filter((handle) => asked.includes(tagOf(handle)));
        if (found.length || asked.includes('todos')) {
          state.productos = found;
          state.todos = asked.includes('todos');
          state.correo = customer.emailAddress?.marketingState === 'SUBSCRIBED';
        }
      }
      return { id: customer.id, name: customer.firstName || '', email: customer.emailAddress?.emailAddress || '', subscribed: customer.emailAddress?.marketingState === 'SUBSCRIBED', state, digests };
    },
    async write(who, state) {
      const metafields = Object.entries(TYPES).map(([key, type]) => ({ ownerId: who.id, namespace: SPACE, key, type, value: type === 'boolean' ? String(state[key]) : JSON.stringify(state[key]), compareDigest: who.digests[key] ?? null }));
      const { metafieldsSet } = await api('mutation Guardar($metafields: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $metafields) { userErrors { message code } } }', { metafields });
      if (metafieldsSet.userErrors.length) throw new Error(metafieldsSet.userErrors[0].code === 'STALE_OBJECT' ? 'stale' : metafieldsSet.userErrors[0].message);
      /* Shopify only sends to customers subscribed to email, so the consent is mirrored there. */
      if (state.correo && !who.subscribed) await api('mutation { customerEmailMarketingSubscribe { userErrors { code } } }');
      if (!state.correo && who.subscribed && who.state.correo) await api('mutation { customerEmailMarketingUnsubscribe { userErrors { code } } }');
    },
  };
  let store = home.get(KEYS.on) && document.documentElement.classList.contains('kt-on') ? trialStore : tab.get(KEYS.token) ? accountStore : null;
  let who = null;

  /* Reads the latest version, changes it and saves. A change made meanwhile in another tab makes it start again. */
  const change = async (edit) => {
    for (let turn = 0; ; turn += 1) {
      who = await store.read();
      const next = structuredClone(who.state);
      if (edit(next) === false) return who.state;
      try {
        await store.write(who, next);
        who = { ...who, state: next, subscribed: next.correo };
        draw();
        return next;
      } catch (error) {
        if (error.message !== 'stale' || turn > 2) throw error;
      }
    }
  };
  const allow = (state) => { if (!state.correo) { state.correo = true; note(state, 'autoriza-correo', { texto: consent }); } };
  const add = (target, sizes = []) => (state) => {
    const fresh = target === ALL ? !state.todos : !state.productos.includes(target);
    const wanted = sizes.map((size) => `${target}|${size}`).filter((size) => !state.formatos.includes(size));
    if (!fresh && !wanted.length && state.correo) return false;
    allow(state);
    if (fresh) { if (target === ALL) state.todos = true; else state.productos = unique([...state.productos, target]); note(state, 'alta', { referencia: target === ALL ? 'todos' : target }); }
    if (wanted.length) { state.formatos = unique([...state.formatos, ...wanted]); note(state, 'formatos', { referencia: target, formatos: sizes }); }
    return true;
  };
  const drop = (target) => (state) => {
    if (target === ALL) state.todos = false;
    else { state.productos = state.productos.filter((handle) => handle !== target); state.formatos = state.formatos.filter((size) => !size.startsWith(`${target}|`)); }
    note(state, 'baja', { referencia: target === ALL ? 'todos' : target });
  };

  /* ---------- Signing in ---------- */
  const code = (size) => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(size)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const here = () => location.pathname + location.search + location.hash;
  const signIn = async (trip = {}, quiet = false) => {
    const verifier = code(48);
    const state = code(18);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const challenge = btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (!tab.put(KEYS.trip, { from: here(), ...trip, verifier, state, quiet })) { say('Tu navegador no deja guardar datos en esta pestaña. Déjanos tu correo y te avisamos por ahí.'); return; }
    const query = new URLSearchParams({ client_id: set.client, response_type: 'code', redirect_uri: set.back, scope: 'openid email customer-account-api:full', state, nonce: code(18), code_challenge: challenge, code_challenge_method: 'S256', locale: 'es' });
    if (quiet) query.set('prompt', 'none');
    if (trip.email) query.set('login_hint', trip.email);
    location.assign(`${AUTH}/authorize?${query}`);
  };
  /* Shopify brings the customer back with a code; what they were doing goes on from there. */
  const comeBack = async () => {
    const answer = new URLSearchParams(location.search);
    const trip = tab.get(KEYS.trip);
    if (!answer.get('state') || !(answer.get('code') || answer.get('error'))) return;
    for (const key of ['code', 'state', 'error', 'error_description']) answer.delete(key);
    const given = new URLSearchParams(location.search);
    history.replaceState(null, '', `${location.pathname}${answer.size ? `?${answer}` : ''}`);
    if (!trip || trip.state !== given.get('state')) return;
    tab.put(KEYS.trip, null);
    if (given.get('error')) {
      if (trip.quiet && trip.target) await signIn({ ...trip, email: set.email }, false);
      else if (trip.from && trip.from !== here()) location.replace(trip.from);
      return;
    }
    keep(await ask({ grant_type: 'authorization_code', redirect_uri: set.back, code: given.get('code'), code_verifier: trip.verifier }));
    store = accountStore;
    home.put(KEYS.on, null);
    if (trip.target && trip.yes) {
      await change(add(trip.target, trip.sizes));
      tab.put(KEYS.told, { target: trip.target });
    } else if (trip.target) tab.put(KEYS.told, { target: trip.target, ask: true, sizes: trip.sizes });
    if (trip.from && trip.from !== here()) location.replace(trip.from);
  };

  /* ---------- Window ---------- */
  let now = { target: null, sizes: [] };
  const steps = (...names) => { for (const step of dialog.querySelectorAll('[data-paso]')) step.hidden = !names.includes(step.dataset.paso); };
  const open = (title, text) => {
    $('titulo').textContent = title;
    $('entrada').textContent = text;
    $('entrada').hidden = !text;
    if (!dialog.open) dialog.showModal();
    $('titulo').focus();
  };
  const say = (text) => { toast.textContent = text; toast.dataset.ve = ''; clearTimeout(say.wait); say.wait = setTimeout(() => delete toast.dataset.ve, 5200); };
  const tagOf = (handle) => handle.replace(/^kohi-cha-/, '');
  const label = () => { $('etiquetas').value = ['aviso', $('novedades').checked ? 'newsletter' : 'solo-avisos', ...(now.target === ALL ? [] : [`aviso-${tagOf(now.target)}`]), ...(now.target === ALL || $('mas').checked ? ['aviso-todos'] : []), ...now.sizes.map((size) => `formato-${size}`)].join(', '); };
  const askHow = () => {
    const seen = home.get(KEYS.mail) || [];
    /* Shopify's form keeps the products of a new email only: with an email it already knows, more are added in the account. */
    if (seen.length) {
      steps('cuenta', 'prueba');
      if (seen.includes(now.target)) open('Ya tienes este aviso', 'Lo pediste por correo desde este dispositivo. Para cambiarlo o quitarlo, entra con el mismo correo.');
      else open(`Añadir ${nameOf(now.target)}`, 'Ya nos dejaste tu correo. Entra con él y tendrás todos tus avisos juntos.');
      return;
    }
    $('mas').checked = false;
    $('novedades').checked = false;
    $('mas').closest('label').hidden = now.target === ALL;
    label();
    steps('correo', 'cuenta', 'permiso', 'prueba');
    open(now.target === ALL ? 'Avísame de todos los lanzamientos' : set.names[now.target]?.r ? 'Avísame cuando vuelva a estar disponible' : 'Avísame cuando esté disponible', now.target === ALL ? 'Te escribiremos cuando se pueda comprar algo nuevo.' : `${nameOf(now.target)}. Te escribiremos el día que se pueda comprar.`);
  };
  const askConsent = (email) => {
    steps('aceptar');
    $('aceptar').textContent = now.target === ALL ? 'Acepto y quiero los avisos' : 'Acepto y quiero el aviso';
    open(now.target === ALL ? 'Avísame de todos los lanzamientos' : `Aviso de ${nameOf(now.target)}`, `${email ? `Te escribiremos a ${email}. ` : ''}${consent}`);
  };
  const done = () => {
    const sizes = now.target === ALL ? [] : set.names[now.target]?.f || [];
    const chosen = who?.state.formatos.filter((size) => size.startsWith(`${now.target}|`)) || [];
    const offer = store && sizes.length > 1 && !chosen.length;
    if (offer) $('formatos').innerHTML = sizes.map((size) => `<label><input type="checkbox" value="${size.replace(/"/g, '&quot;')}" data-formato-extra><span>${size.replace(/</g, '&lt;')}</span></label>`).join('');
    steps('hecho', ...(offer ? ['formatos'] : []));
    open('Estás en la lista.', now.target === ALL ? 'Te avisaremos de cada lanzamiento, en cuanto se pueda comprar.' : `Te escribiremos cuando se pueda comprar ${nameOf(now.target)}.`);
    if (!store) $('entrada').textContent += ' Si ya nos habías dado antes este correo, entra en tu cuenta para comprobar que está añadido.';
  };
  const failed = (error) => {
    if (error.message === 'session') { store = home.get(KEYS.on) ? trialStore : null; draw(); if (now.target) askHow(); else say('Tu sesión ha terminado. Vuelve a entrar.'); return; }
    say('No hemos podido guardarlo. Inténtalo otra vez dentro de un momento.');
  };
  const busy = async (button, work) => {
    if (button?.getAttribute('aria-busy') === 'true') return;
    button?.setAttribute('aria-busy', 'true');
    try { await work(); } catch (error) { failed(error); } finally { button?.removeAttribute('aria-busy'); }
  };

  const follow = (button) => busy(button, async () => {
    const target = button.dataset.seguir;
    now = { target, sizes: [...document.querySelectorAll('.kl-one [data-formato]:checked')].map((input) => input.value) };
    if (target === ALL || button.closest('.kl-card')) now.sizes = [];
    if (button.getAttribute('aria-pressed') === 'true') {
      if (!store) { askHow(); return; }
      await change(drop(target));
      say(target === ALL ? 'Ya no te avisaremos de todos los lanzamientos.' : `Aviso cancelado: ${nameOf(target)}.`);
      return;
    }
    if (store) {
      who = await store.read();
      if (!who.state.correo) { askConsent(who.email); return; }
      await change(add(target, now.sizes));
      if (mine) say(`Añadido: ${nameOf(target)}.`); else done();
      return;
    }
    if (set.signed && set.client) { askConsent(set.email); return; }
    askHow();
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.matches('[data-seguir]')) follow(button);
    else if (button.closest('dialog') === dialog && button.matches('[data-cerrar]')) dialog.close();
    else if (button.matches('[data-aceptar]')) busy(button, async () => {
      if (!store) { await signIn({ ...now, yes: true, email: set.email }, true); return; }
      await change(add(now.target, now.sizes));
      if (mine) { dialog.close(); say('Hecho. Te avisaremos por correo.'); } else done();
    });
    else if (button.matches('[data-entrar]')) busy(button, () => signIn({ ...now, yes: !$('permiso').closest('[hidden]') && $('permiso').checked, email: form.querySelector('[type="email"]').value }));
    else if (button.matches('[data-entrar-cuenta]')) busy(button, () => signIn({}, false));
    else if (button.matches('[data-probar]')) busy(button, async () => {
      home.put(KEYS.on, true);
      store = trialStore;
      who = await store.read();
      draw();
      if (dialog.open && now.target) askConsent(who.email);
    });
    else if (button.matches('[data-baja-total]')) busy(button, async () => {
      await change((state) => { state.productos = []; state.formatos = []; state.todos = false; state.correo = false; note(state, 'baja', { referencia: 'todo' }); });
      say('Hemos cancelado todos tus avisos.');
    });
    else if (button.matches('[data-salir]')) {
      const id = tab.get(KEYS.token)?.id;
      const trial = store === trialStore;
      tab.put(KEYS.token, null);
      home.put(KEYS.on, null);
      if (trial || !id) location.reload();
      else location.assign(`https://shopify.com/authentication/${set.shop}/logout?${new URLSearchParams({ id_token_hint: id, post_logout_redirect_uri: location.origin })}`);
    }
  });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  $('mas').addEventListener('change', label);
  $('novedades').addEventListener('change', label);
  dialog.addEventListener('change', (event) => {
    if (!event.target.matches('[data-formato-extra]') || !store) return;
    const sizes = [...dialog.querySelectorAll('[data-formato-extra]:checked')].map((input) => input.value);
    busy(null, () => change((state) => {
      state.formatos = [...state.formatos.filter((size) => !size.startsWith(`${now.target}|`)), ...sizes.map((size) => `${now.target}|${size}`)];
      note(state, 'formatos', { referencia: now.target, formatos: sizes });
    }));
  });
  document.addEventListener('change', (event) => {
    const input = event.target.closest('[data-pref]');
    if (!input || !store) return;
    busy(null, async () => {
      const on = input.checked;
      try {
        await change((state) => {
          if (input.dataset.pref === 'correo') { if (on) allow(state); else { state.correo = false; note(state, 'retira-correo'); } } else if (on) return add(ALL)(state);
          else drop(ALL)(state);
          return true;
        });
        say('Preferencias guardadas.');
      } catch (error) { input.checked = !on; throw error; }
    });
  });
  /* Shopify may ask "are you human?" over the page; an open window would hide the question. */
  form.addEventListener('submit', () => { tab.put(KEYS.trip, { mail: now.target, more: $('mas').checked }); dialog.close(); say('Enviando… Si aparece una comprobación de seguridad, complétala para terminar.'); });

  /* ---------- What the page shows ---------- */
  function draw() {
    const state = who?.state;
    for (const button of document.querySelectorAll('[data-seguir]')) {
      const target = button.dataset.seguir;
      const on = !!state && (target === ALL ? state.todos : state.productos.includes(target));
      const text = button.querySelector('[data-texto]');
      button.dataset.antes ||= text.textContent;
      button.setAttribute('aria-pressed', String(on));
      text.textContent = !on ? button.dataset.antes : target === ALL ? 'Te avisaremos de todos' : mine ? 'Quitar aviso' : 'Te avisaremos';
      if (button.hasAttribute('data-solo-baja')) button.hidden = !(on && mine);
    }
    if (!mine) return;
    mine.dataset.sesion = state ? 'dentro' : 'fuera';
    mine.querySelector('[data-fuera]').hidden = !!state;
    mine.querySelector('[data-dentro]').hidden = !state;
    if (!state) return;
    mine.querySelector('[data-saludo]').textContent = `${who.name ? `Hola, ${who.name}. ` : ''}${who.email ? `Tus avisos van a ${who.email}.` : ''}`;
    const group = (name) => mine.querySelector(`[data-grupo="${name}"]`);
    const place = { listos: [], sigo: [], otros: [] };
    for (const card of mine.querySelectorAll('.kl-card')) {
      const on = state.productos.includes(card.dataset.lanz);
      const ready = ['disponible', 'abierto'].includes(card.dataset.estado);
      place[on ? (ready ? 'listos' : 'sigo') : 'otros'].push(card);
    }
    for (const [name, cards] of Object.entries(place)) { group(name).querySelector('ul').append(...cards); if (name !== 'sigo') group(name).hidden = !cards.length; }
    const total = place.sigo.length;
    group('sigo').querySelector('[data-cuenta]').textContent = total ? `${total} ${total === 1 ? 'producto' : 'productos'}.` : '';
    mine.querySelector('[data-vacio]').hidden = total > 0;
    mine.querySelector('[data-pref="correo"]').checked = state.correo;
    mine.querySelector('[data-pref="todos"]').checked = state.todos;
    const last = state.registro.filter((entry) => ['autoriza-correo', 'retira-correo'].includes(entry.accion)).pop();
    mine.querySelector('[data-cuando]').textContent = last ? `${last.accion === 'autoriza-correo' ? 'Lo autorizaste' : 'Lo retiraste'} el ${new Date(last.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'Ahora mismo no tenemos tu permiso para escribirte.';
  }

  const start = async () => {
    draw();
    try { await comeBack(); } catch (error) { failed(error); }
    /* The email form sends the page back with its answer in the address. */
    const trip = tab.get(KEYS.trip);
    if (trip?.mail) {
      tab.put(KEYS.trip, null);
      now = { target: trip.mail, sizes: [] };
      if (dialog.querySelector('[data-error-correo]')) askHow();
      else if (dialog.querySelector('[data-guardado]')) { home.put(KEYS.mail, unique([...(home.get(KEYS.mail) || []), trip.mail, ...(trip.more ? [ALL] : [])])); done(); }
    }
    if (store) { try { who = await store.read(); draw(); } catch (error) { failed(error); } }
    /* Someone already signed in to the shop gets in without typing anything. One try per tab. */
    else if (mine && set.signed && set.client && !tab.get(KEYS.tried)) { tab.put(KEYS.tried, true); await signIn({}, true); }
    const told = tab.get(KEYS.told);
    if (told) { tab.put(KEYS.told, null); now = { target: told.target, sizes: told.sizes || [] }; if (told.ask && who && !who.state.correo) askConsent(who.email); else if (told.ask && who) { await change(add(now.target, now.sizes)); done(); } else done(); }
  };
  start();
  /* The customer area writes its own cards and asks for their buttons to be painted. */
  document.addEventListener('kohi:pinta-avisos', draw);

  /* The family on screen is marked in the row of families. */
  const links = [...document.querySelectorAll('.kl-nav a')];
  if (links.length) {
    const row = links[0].closest('ul');
    const spy = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const link of links) { const on = link.hash === `#${entry.target.id}`; link.toggleAttribute('aria-current', on); if (on) { link.setAttribute('aria-current', 'true'); row.scrollTo({ left: link.offsetLeft - row.clientWidth / 2 + link.clientWidth / 2, behavior: 'smooth' }); } }
      }
    }, { rootMargin: '-30% 0px -60% 0px' });
    for (const link of links) { const family = document.getElementById(link.hash.slice(1)); if (family) spy.observe(family); }
  }
})();
