/* Sign-up window of the running promotion and the newsletter forms. What the visitor decided is kept only in their
   browser, under the name of each campaign, so a new campaign can greet them again. */
(() => {
  if (window.kohiPromo) return;
  window.kohiPromo = true;

  const DAY = 86400000;
  const read = (store, key) => { try { return JSON.parse(store.getItem(key)); } catch (error) { return null; } };
  const keep = (store, key, value) => { try { store.setItem(key, JSON.stringify(value)); } catch (error) { /* A private window may refuse; the page works the same. */ } };
  const tell = (name, data) => document.dispatchEvent(new CustomEvent('kohi:medida', { detail: { name, data } }));
  const app = document.querySelector('[data-kp]');
  const facts = JSON.parse(document.querySelector('[data-kp-datos]')?.textContent || 'null');
  const memory = facts && `kohi-promo-${facts.id}`;
  const past = facts ? read(localStorage, memory) || {} : {};
  const remember = (change) => { Object.assign(past, change); keep(localStorage, memory, past); };
  for (const form of document.querySelectorAll('[data-kp-form]')) form.noValidate = true;
  let back = null;
  let shut = [];

  /* Everything behind the window rests while it is open. Shopify's own check may appear outside, so it is freed on sending. */
  const release = () => { for (const element of shut) element.inert = false; shut = []; };
  const close = (why) => {
    if (!app || app.hidden) return;
    release();
    app.classList.remove('is-in');
    document.documentElement.style.overflow = '';
    setTimeout(() => { app.hidden = true; }, 350);
    if (why) { remember({ closed: Date.now() }); tell('promo_cierre', { campana: facts.id }); }
    back?.focus?.({ preventScroll: true });
    back = null;
  };
  const open = (via) => {
    if (!app || !app.hidden) return;
    back = document.activeElement;
    document.body.append(app);
    app.hidden = false;
    void app.offsetWidth;
    app.classList.add('is-in');
    document.documentElement.style.overflow = 'hidden';
    shut = [...document.body.children].filter((element) => element !== app && !element.inert && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(element.tagName));
    for (const element of shut) element.inert = true;
    app.querySelector('[role="dialog"]').focus({ preventScroll: true });
    tell('promo_vista', { campana: facts.id, via });
  };
  const done = () => {
    remember({ joined: Date.now() });
    const box = app.querySelector('[data-kp-done]');
    if (!box) return null;
    app.querySelector('[data-kp-ask]').hidden = true;
    box.hidden = false;
    return box;
  };

  /* Emails: format, and the slips people make when typing the usual providers. */
  const slips = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.es': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'yahoo.con': 'yahoo.com', 'iclod.com': 'icloud.com', 'icloud.con': 'icloud.com' };
  const check = (form) => {
    const mail = form.querySelector('input[type="email"]');
    const note = form.querySelector('[data-kp-error]');
    const consent = form.querySelector('[data-kp-consent]');
    mail.value = mail.value.trim();
    mail.removeAttribute('aria-invalid');
    note.textContent = '';
    const fail = (text, field) => { note.textContent = text; field.setAttribute('aria-invalid', 'true'); field.focus(); return false; };
    if (!mail.value) return fail('Escribe tu correo.', mail);
    if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(mail.value)) return fail('Revisa el correo: falta algo, por ejemplo nombre@correo.com.', mail);
    const [user, host] = mail.value.split('@');
    const better = slips[host.toLowerCase()];
    if (better && form.dataset.asked !== mail.value) {
      form.dataset.asked = mail.value;
      fail('¿Querías escribir ', mail);
      const fix = document.createElement('button');
      fix.type = 'button';
      fix.textContent = `${user}@${better}`;
      fix.onclick = () => { mail.value = fix.textContent; note.textContent = ''; mail.focus(); };
      note.append(fix, '? Si está bien, vuelve a pulsar el botón.');
      return false;
    }
    if (consent && !consent.checked) return fail('Marca la casilla para que podamos escribirte.', consent);
    return true;
  };

  /* Shopify's spam check listens to the same event and sends the form by itself, even when a later listener cancels it.
     So this one goes first, on window, and a form that is not right never reaches Shopify's. */
  window.addEventListener('submit', (event) => {
    const form = event.target;
    if (!form.matches?.('[data-kp-form]')) return;
    if (!check(form)) { event.preventDefault(); event.stopImmediatePropagation(); return; }
    keep(sessionStorage, 'kohi-form', { id: form.dataset.kpForm, url: location.pathname + location.search });
    release();
    form.setAttribute('aria-busy', 'true');
    setTimeout(() => form.removeAttribute('aria-busy'), 9000);
  }, true);

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-kp-close]')) return close(true);
    const opener = event.target.closest('[data-kp-open]');
    if (opener && app) {
      event.preventDefault();
      const dialog = opener.closest('dialog[open]');
      dialog?.close();
      open(opener.dataset.kpOpen || 'boton');
    }
    const claim = event.target.closest('[data-kp-claim]');
    if (claim && facts) {
      remember({ claimed: Date.now() });
      if (facts.live && !claim.href?.includes('codigo=')) fetch(`/discount/${facts.code}`, { credentials: 'same-origin', keepalive: true }).catch(() => { /* As above. */ });
    }
    if (event.target.closest('[data-kp-go]')) { tell('promo_clic', { campana: facts?.id }); if (app && !app.hidden) close(false); }
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && app && !app.hidden) { event.stopPropagation(); close(true); } }, true);

  /* Shopify answers every customer form of the page at once: only the one that was sent may speak. */
  const query = new URLSearchParams(location.search);

  /* A link with ?codigo=CODE puts that Shopify discount in the cart. Shopify decides whether it applies. */
  const gift = (query.get('codigo') || document.querySelector('[data-kp-auto]')?.dataset.kpAuto || '').toUpperCase();
  if (gift) {
    query.delete('codigo');
    history.replaceState(history.state, '', `${location.pathname}${query.size ? `?${query}` : ''}${location.hash}`);
    if (/^[A-Z0-9-]{4,30}$/.test(gift)) {
      fetch(`/discount/${gift}`, { credentials: 'same-origin' }).catch(() => { /* The code can still be typed at checkout. */ });
      if (gift === facts?.code) { remember({ claimed: Date.now() }); document.dispatchEvent(new CustomEvent('kohi:codigo', { detail: gift })); }
    }
  }
  const sent = read(sessionStorage, 'kohi-form');
  const posted = query.get('customer_posted') === 'true';
  const wrong = document.querySelector('[data-kp-form] [data-kp-error]:not(:empty)');
  if (sent && posted) {
    const from = new URL(sent.url, location.origin);
    if (from.searchParams.get('view') && !query.get('view')) {
      from.searchParams.set('customer_posted', 'true');
      from.hash = sent.id;
      location.replace(from);
      return;
    }
  }
  for (const form of document.querySelectorAll('[data-kp-form]')) {
    if (sent?.id === form.dataset.kpForm) continue;
    form.querySelector('[data-kp-ok]')?.remove();
    const note = form.querySelector('[data-kp-error]');
    if (note) note.textContent = '';
  }
  let answered = false;
  if (sent && (posted || wrong)) {
    try { sessionStorage.removeItem('kohi-form'); } catch (error) { /* See keep. */ }
    const form = document.querySelector(`[data-kp-form="${CSS.escape(sent.id)}"]`);
    const ok = form?.querySelector('[data-kp-ok]');
    if (ok) { tell('promo_alta', { campana: facts?.id || 'newsletter', desde: sent.id }); if (facts) remember({ joined: Date.now() }); }
    if (app?.contains(form)) {
      answered = true;
      const box = ok ? done() : null;
      open('respuesta');
      box?.focus();
    } else {
      form?.scrollIntoView({ block: 'center' });
      const other = ok?.closest('.kw')?.querySelector('[data-kw-again]');
      if (other && app) { done(); other.hidden = false; }
    }
    if (posted) { query.delete('customer_posted'); history.replaceState(null, '', `${location.pathname}${query.size ? `?${query}` : ''}${location.hash === `#${sent.id}` ? '' : location.hash}`); }
  }
  if (!facts || !app) return;
  if (past.joined && !answered) done();

  const rests = () => past.joined || past.claimed || facts.known || (past.closed && Date.now() - past.closed < facts.days * DAY);
  /* Shopify's cookie question goes first: two windows at once would cover the buying buttons of a phone. */
  const asked = () => { const banner = document.querySelector('#shopify-pc__banner'); return Boolean(banner && banner.getClientRects().length); };
  const busy = () => asked() || document.querySelector('dialog[open], .shopify-policy__container') || location.hash.startsWith('#/resumen') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
  /* On a phone it would cover the buying box: there it only opens when someone asks for it, from the bar on top. */
  if (!facts.quiet && !answered && !rests() && !matchMedia('(max-width: 749px)').matches) {
    let tries = 0;
    const greet = () => {
      if (rests() || (facts.ends && Date.now() / 1000 > facts.ends)) return;
      if (busy() || document.hidden) { tries += 1; if (tries < 40) setTimeout(greet, facts.delay); return; }
      open('sola');
    };
    setTimeout(greet, facts.delay);
  }
  /* When the campaign ends with the page open, its window goes. The next page already brings the newsletter one. */
  if (facts.ends) {
    const wait = () => {
      const left = facts.ends * 1000 - Date.now();
      if (left <= 0) { close(false); app.remove(); for (const element of document.querySelectorAll('[data-kp-only]')) element.remove(); return; }
      setTimeout(wait, Math.min(left + 500, 3600000));
    };
    wait();
  }
})();
