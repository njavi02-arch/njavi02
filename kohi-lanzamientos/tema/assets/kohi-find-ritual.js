/* Encuentra tu matcha ideal. Todo se calcula en el navegador; no guarda ni envía respuestas. */
(() => {
  const DOSE = 2;
  const start = (root) => {
    if (root.dataset.ready) return;
    root.dataset.ready = '1';
    const steps = [...root.querySelectorAll('[data-step]')];
    const box = root.querySelector('[data-steps]');
    const result = root.querySelector('[data-result]');
    const count = root.querySelector('[data-count]');
    const back = root.querySelector('[data-back]');
    const refs = [...root.querySelectorAll('[data-ref]')].map((el, order) => ({
      el, order,
      name: el.dataset.name,
      why: el.dataset.why,
      url: el.dataset.url,
      uses: el.dataset.uses.split(',').map((x) => x.trim()),
      strength: Number(el.dataset.strength),
      pure: el.dataset.pure === 'true',
      sizes: el.dataset.sizes.split(',').map(Number).filter((x) => x > 0).sort((a, b) => a - b),
      prices: new Map(el.dataset.prices.split(',').filter(Boolean).map((x) => x.split(':').map(Number)))
    }));
    if (!steps.length || !refs.length) return;
    /* In the private preview the trial catalogue brings the real prices and the page of each product. */
    const trial = document.querySelector('[data-kc-prueba] script[data-catalogo]');
    if (trial) {
      const goods = JSON.parse(trial.textContent);
      for (const ref of refs) {
        const item = goods.find((entry) => entry.s === 'prueba' && entry.n.endsWith(ref.name));
        if (!item) {
          /* Not on sale yet: the answer leads to its launch page, where it can be followed. */
          const soon = goods.find((entry) => entry.l && entry.n.endsWith(ref.name));
          if (soon) ref.url = soon.l;
          continue;
        }
        const sold = item.v.filter((variant) => variant.c && variant.g < 500);
        ref.prices = new Map(sold.map((variant) => [variant.g, variant.c]));
        ref.trial = { h: item.h, v: new Map(sold.map((variant) => [variant.g, variant.id])) };
        ref.url = `${result.dataset.shop}#/p/${item.h}`;
      }
    }
    let answers = {};
    let at = 0;
    box.hidden = false;

    const show = (index, focus) => {
      at = index;
      steps.forEach((step, i) => { step.hidden = i !== at; });
      steps[at].querySelectorAll('button').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.value === answers[steps[at].dataset.step]));
      });
      count.textContent = `Pregunta ${at + 1} de ${steps.length}`;
      back.hidden = at === 0;
      box.hidden = false;
      result.hidden = true;
      if (focus) steps[at].querySelector('legend').focus({ preventScroll: true });
    };

    const score = (ref) => {
      const place = ref.uses.indexOf(answers.uso);
      const use = place < 0 ? 0 : 6 - 2 * place;
      const wanted = Number(answers.fuerza);
      const strength = wanted ? 2 - Math.abs(wanted - ref.strength) : 0;
      /* Someone new to matcha starts better with a mild cup, unless it is for cooking. */
      const gentle = answers.nivel === 'nuevo' && answers.uso !== 'cocina' && ref.strength === 3 ? -2 : 0;
      return use + strength + gentle;
    };

    const sizeFor = (ref) => {
      const sizes = ref.prices.size ? [...ref.prices.keys()].sort((a, b) => a - b) : ref.sizes;
      if (answers.gasto === 'menos' || (answers.nivel === 'nuevo' && answers.gasto === 'medio')) return sizes[0];
      if (!ref.pure) return answers.gasto === 'taza' ? sizes.at(-1) : sizes[Math.floor((sizes.length - 1) / 2)];
      const weeks = (grams) => grams / DOSE / Number(answers.ritmo);
      if (answers.gasto === 'taza') return sizes.filter((x) => weeks(x) <= 20).at(-1) ?? sizes[0];
      return sizes.reduce((best, x) => (Math.abs(weeks(x) - 8) < Math.abs(weeks(best) - 8) ? x : best));
    };

    const finish = () => {
      const ranked = refs.map((ref) => ({ ref, points: score(ref) })).sort((a, b) => b.points - a.points || a.ref.order - b.ref.order);
      const { ref } = ranked[0];
      const grams = sizeFor(ref);
      const cents = ref.prices.get(grams);
      const money = (value) => new Intl.NumberFormat(result.dataset.locale || 'es', { style: 'currency', currency: result.dataset.currency || 'EUR' }).format(value / 100);
      const facts = [['Formato', `${grams} g`]];
      if (ref.pure) {
        const cups = Math.floor(grams / DOSE);
        const weeks = Math.max(1, Math.round(cups / Number(answers.ritmo)));
        facts.push(['Tazas', `${cups}, con ${DOSE} g por taza`], ['Te duraría', weeks === 1 ? 'Alrededor de una semana' : `Unas ${weeks} semanas`]);
      } else {
        facts.push(['Dosis', 'La que indique la etiqueta del preparado']);
      }
      if (cents) {
        facts.push(['Precio', money(cents)]);
        if (ref.pure) facts.push(['Por taza', money(Math.round((cents * DOSE) / grams))]);
      } else {
        facts.push(['Precio', 'Lo mostraremos al abrir la venta']);
      }
      result.querySelector('[data-title]').textContent = ref.name;
      result.querySelector('[data-why]').textContent = ref.why;
      result.querySelector('[data-facts]').replaceChildren(...facts.map(([term, value]) => {
        const row = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = term;
        dd.textContent = value;
        row.append(dt, dd);
        return row;
      }));
      const image = ref.el.querySelector('img')?.cloneNode();
      if (image) { image.sizes = '220px'; image.alt = ''; image.loading = 'eager'; }
      result.querySelector('[data-pic]').replaceChildren(...(image ? [image] : []));
      const main = result.querySelector('[data-main]');
      const second = result.querySelector('[data-second]');
      main.href = ref.url || result.dataset.ritual;
      main.textContent = ref.url ? 'Ver la ficha' : 'Aprender a prepararlo';
      const add = result.querySelector('[data-add]');
      add.hidden = !ref.trial;
      add.onclick = () => document.dispatchEvent(new CustomEvent('kohi:probar', { detail: [{ h: ref.trial.h, id: ref.trial.v.get(grams), q: 1 }] }));
      document.dispatchEvent(new CustomEvent('kohi:medida', { detail: { name: 'matcha_encontrado', data: { matcha: ref.name, formato: grams } } }));
      second.href = ref.url ? result.dataset.ritual : result.dataset.club;
      second.textContent = ref.url ? 'Aprender a prepararlo' : 'Ver la suscripción';
      const others = ranked.slice(1).filter((x) => x.points > 2).slice(0, 2).map((x) => x.ref.name);
      result.querySelector('[data-alt]').textContent = others.length ? `También encajaría: ${others.join(' o ')}.` : '';
      result.querySelector('[data-tools]').textContent = answers.uso === 'cocina'
        ? 'Para prepararlo te bastan un colador fino y una báscula de cocina.'
        : 'Para prepararlo necesitas un colador fino y un batidor de bambú o un espumador.';
      box.hidden = true;
      result.hidden = false;
      result.querySelector('[data-title]').focus({ preventScroll: true });
      const top = result.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * 0.6) result.scrollIntoView({ block: 'start' });
    };

    root.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.value !== undefined) {
        answers[steps[at].dataset.step] = button.dataset.value;
        if (at + 1 < steps.length) show(at + 1, true);
        else finish();
      } else if (button.hasAttribute('data-back')) {
        show(at - 1, true);
      } else if (button.hasAttribute('data-restart')) {
        answers = {};
        show(0, true);
      }
    });
    show(0, false);
  };
  const boot = (scope) => scope.querySelectorAll('[data-kfr]').forEach(start);
  document.addEventListener('shopify:section:load', (event) => boot(event.target));
  boot(document);
})();
