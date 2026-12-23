/* Recipes: filter by type, quantities by servings, save in the customer area, keep the screen on and buy the matcha. */
(() => {
  const tell = (name, data) => document.dispatchEvent(new CustomEvent('kohi:medida', { detail: { name, data } }));
  const cdn = JSON.parse(document.querySelector('[data-kc-prueba] script[data-config]')?.textContent || '{}').cdn || '';
  const goods = (() => { const node = document.querySelector('[data-kc-prueba] script[data-catalogo]'); return node ? JSON.parse(node.textContent) : null; })();

  const library = document.querySelector('[data-kx-lista]');
  const filters = library?.querySelector('[data-kx-filtros]');
  if (filters) {
    const cards = [...library.querySelectorAll('.kx-card')];
    const pick = (family) => {
      let shown = 0;
      for (const card of cards) { card.hidden = !!family && card.dataset.familia !== family; if (!card.hidden) shown += 1; }
      library.querySelector('.kx-grid').toggleAttribute('data-filtrada', !!family);
      for (const button of filters.children) button.setAttribute('aria-pressed', String(button.dataset.kxFamilia === family));
      library.querySelector('[data-kx-cuantas]').textContent = `${shown} ${shown === 1 ? 'receta' : 'recetas'}`;
    };
    filters.hidden = false;
    filters.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      pick(button.dataset.kxFamilia);
      history.replaceState(history.state, '', button.dataset.kxFamilia ? `#${encodeURIComponent(button.dataset.kxFamilia.toLowerCase())}` : location.pathname + location.search);
    });
    const wanted = decodeURIComponent(location.hash.slice(1));
    const first = [...filters.children].find((button) => wanted && button.dataset.kxFamilia.toLowerCase() === wanted);
    if (first) pick(first.dataset.kxFamilia);
  }

  const page = document.querySelector('[data-kx-receta]');
  if (!page) return;
  const id = page.dataset.kxReceta;
  const tea = Number(page.dataset.matcha) || 0;
  const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
  const euro = (cents) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(cents / 100);
  tell('receta_vista', { receta: id });

  /* Quantities: only a number at the start of the line is multiplied, and the measure after it follows the number. */
  const box = page.querySelector('[data-kx-raciones]');
  const base = Number(box.dataset.kxRaciones) || 1;
  const lines = [...page.querySelectorAll('[data-kx-ing]')].map((node) => ({ node, text: node.textContent }));
  const measures = ['vaso', 'cucharadita', 'cucharada', 'puñado'];
  const write = (text, times) => text.replace(/^(\d+(?:[.,]\d+)?)(\s+)(\S+)/, (all, amount, gap, word) => {
    const total = Number(amount.replace(',', '.')) * times;
    const root = measures.find((measure) => word === measure || word === `${measure}s`);
    return `${number.format(total)}${gap}${root ? (total === 1 ? root : `${root}s`) : word}`;
  });
  let times = 1;
  box.hidden = false;
  box.addEventListener('click', (event) => {
    const button = event.target.closest('[data-kx-paso]');
    if (!button) return;
    times = Math.max(1, Math.min(6, times + Number(button.dataset.kxPaso)));
    for (const line of lines) line.node.textContent = write(line.text, times);
    const made = base * times;
    box.querySelector('output').textContent = `${made} ${made === 1 ? 'ración' : 'raciones'}`;
    box.querySelector('[data-kx-paso="-1"]').disabled = times === 1;
    box.querySelector('[data-kx-paso="1"]').disabled = times === 6;
  });

  /* Kept in the same place as the recipes of the customer area. */
  const save = page.querySelector('[data-kx-guardar]');
  const account = () => {
    const K = window.KohiCuenta;
    if (!K) return;
    const on = () => { const kept = K.doc().recetas[id]; return !!kept && !kept.x; };
    const draw = () => { save.setAttribute('aria-pressed', String(on())); save.textContent = on() ? 'Guardada en tus recetas' : 'Guardar la receta'; };
    save.hidden = false;
    save.addEventListener('click', () => { const was = on(); K.change((doc, t) => { doc.recetas[id] = was ? { t, x: 1 } : { t }; }); draw(); K.say(was ? 'Quitada de tus recetas.' : 'Receta guardada.'); });
    document.addEventListener('kohi:cuenta', draw);
    draw();
  };
  if (window.KohiCuenta) account(); else window.addEventListener('load', account, { once: true });

  /* Cooking with wet hands: the phone does not go dark while this is on. */
  const screenButton = page.querySelector('[data-kx-pantalla]');
  if (navigator.wakeLock) {
    let lock = null;
    let wanted = false;
    const draw = () => screenButton.setAttribute('aria-pressed', String(wanted));
    const hold = async () => { try { lock = await navigator.wakeLock.request('screen'); } catch (error) { wanted = false; } screenButton.textContent = wanted ? 'La pantalla no se apagará' : 'Mantener la pantalla encendida'; draw(); };
    screenButton.hidden = false;
    screenButton.addEventListener('click', async () => {
      wanted = !wanted;
      if (wanted) return hold();
      await lock?.release();
      lock = null;
      screenButton.textContent = 'Mantener la pantalla encendida';
      draw();
    });
    document.addEventListener('visibilitychange', () => { if (wanted && document.visibilityState === 'visible') hold(); });
  }

  /* What each format gives, and in the private preview the trial shop with its real prices. */
  const yields = (grams) => { const cups = tea ? Math.floor(grams / tea) : 0; return cups > 1 ? `Con ${number.format(grams)} g haces ${cups} raciones como esta.` : ''; };
  for (const row of page.querySelectorAll('[data-kx-ref]')) {
    const text = row.querySelector('[data-kx-rinde]');
    const pure = !row.dataset.kxRef.includes('latte');
    const item = goods?.find((entry) => entry.h === row.dataset.kxRef);
    const say = (grams) => { text.textContent = pure && grams ? yields(grams) : (pure ? '' : 'Preparado con sabor. Sigue la dosis de su etiqueta en lugar de la de esta receta.'); };
    if (item) {
      const sold = item.s === 'prueba' ? item.v.filter((variant) => variant.c && variant.g < 1000) : [];
      const place = item.l && !sold.length ? item.l : `${window.Shopify?.routes?.root || '/'}?view=kc-tienda#/p/${item.h}`;
      row.querySelector('h3 a').textContent = item.n;
      for (const link of row.querySelectorAll('a')) link.href = place;
      const pic = row.querySelector('.kx-buy__pic');
      if (!pic.firstElementChild && item.i?.[0]) pic.insertAdjacentHTML('beforeend', '<img alt="" loading="lazy">');
      if (pic.firstElementChild && item.i?.[0]) { const image = pic.firstElementChild; image.removeAttribute('srcset'); image.src = `${cdn}${item.i[0]}?width=480`; }
      if (sold.length) {
        const old = row.querySelector('form, .kx-small');
        const form = document.createElement('div');
        form.className = 'kx-buy__form';
        const select = document.createElement('select');
        select.setAttribute('aria-label', `Formato de ${item.n}`);
        for (const variant of sold) select.add(new Option(`${variant.t.split(',')[0]}, ${euro(variant.c)}`, variant.id));
        const add = document.createElement('button');
        add.type = 'button';
        add.className = 'kc-btn';
        add.textContent = 'Añadir al carrito';
        const now = () => sold.find((variant) => String(variant.id) === select.value);
        select.addEventListener('change', () => say(now().g));
        add.addEventListener('click', () => { document.dispatchEvent(new CustomEvent('kohi:probar', { detail: [{ h: item.h, id: now().id, q: 1 }] })); tell('receta_compra', { receta: id, producto: item.h }); });
        form.append(select, add);
        row.querySelector('.kx-line')?.remove();
        if (old) old.replaceWith(form); else row.lastElementChild.append(form);
        say(now().g);
      } else say(0);
      continue;
    }
    const real = row.querySelector('[data-kx-real] select');
    if (real) { const size = () => say(parseInt(real.selectedOptions[0].text, 10) || 0); real.addEventListener('change', size); size(); } else say(0);
    row.querySelector('[data-kx-real]')?.addEventListener('submit', () => tell('receta_compra', { receta: id, producto: row.dataset.kxRef }));
  }
})();
