/* KOHI & CHA — Private Label. Vídeos, enlaces que preseleccionan un servicio y Private Label Studio.
   El formulario es nativo de Shopify: aquí solo se ordena en pasos, se dibuja la vista conceptual y se valida. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const en = document.querySelector('[data-kpl-studio]')?.dataset.lang === 'en';
  const t = (es, english) => (en ? english : es);

  /* Vídeo: se descarga al acercarse, en el tamaño que pide la pantalla, y se puede parar. */
  for (const box of document.querySelectorAll('[data-kpl-media]')) {
    const video = box.querySelector('[data-kpl-video]');
    if (!video || navigator.connection?.saveData) continue;
    let stopped = calm.matches;
    let loaded = false;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'kpl-pause';
    const label = () => {
      button.setAttribute('aria-label', stopped ? t('Reproducir vídeo', 'Play video') : t('Parar vídeo', 'Pause video'));
      button.classList.toggle('is-paused', stopped);
    };
    const load = () => {
      if (loaded) return;
      loaded = true;
      const sources = [...video.querySelectorAll('source')].sort((a, b) => a.dataset.w - b.dataset.w);
      const need = Math.min(1280, box.clientWidth * Math.min(devicePixelRatio, 1.5));
      const pick = sources.find((source) => +source.dataset.w >= need) ?? sources.at(-1);
      if (pick) video.src = pick.dataset.src;
    };
    const play = () => { load(); video.play().catch(() => { stopped = true; label(); }); };
    video.addEventListener('playing', () => video.classList.add('is-on'));
    button.addEventListener('click', () => { stopped = !stopped; if (stopped) video.pause(); else play(); label(); });
    label();
    box.append(button);
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !stopped) play();
      else if (loaded) video.pause();
    }, { rootMargin: '120px' }).observe(box);
  }

  /* Matchas: la foto grande sigue a la fila señalada. */
  const teas = document.querySelector('[data-kpl-teas]');
  if (teas) {
    const mark = ({ target }) => {
      const row = target.closest('li');
      if (row?.querySelector('.kpl-teas__pic')) for (const other of teas.children) other.classList.toggle('is-on', other === row);
    };
    teas.addEventListener('pointerover', mark);
    teas.addEventListener('focusin', mark);
  }

  const form = document.querySelector('[data-kpl-studio]');
  if (!form) return;
  const $ = (selector) => form.querySelector(selector);
  const $$ = (selector) => [...form.querySelectorAll(selector)];
  const steps = $$('fieldset[data-step]');
  const LAST = steps.length - 1;
  const KEY = 'kpl-ref';
  let step = 0;
  let logo = '';

  /* Referencia propia de cada solicitud: viaja en el correo y solo se enseña si Shopify acepta el envío. */
  const store = (value) => { try { if (value === undefined) return sessionStorage.getItem(KEY); sessionStorage.setItem(KEY, value); } catch { /* sin almacenamiento */ } return ''; };
  const ok = $('[data-kpl-ok]');
  if (ok) {
    const sent = store();
    if (sent) { const line = $('[data-kpl-ok-ref]'); line.querySelector('strong').textContent = sent; line.hidden = false; }
    ok.focus();
  }
  $('[data-kpl-err]')?.focus();
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const code = [...crypto.getRandomValues(new Uint8Array(5))].map((n) => abc[n % abc.length]).join('');
  const now = new Date();
  const ref = `PL-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${code}`;
  $('[data-kpl-ref]').value = ref;

  const picked = (name) => form.querySelector(`input[name="contact[${name}]"]:checked`);
  const value = (name) => (picked(name) ?? form.elements[`contact[${name}]`])?.value?.trim() ?? '';

  /* Qué envases admiten cada formato. Lo que no figura aquí se admite siempre. */
  const FITS = { tarro: [30, 150], lata: [30, 100], cristal: [30, 150], bolsa: [30, 5000], premium: [30, 100] };
  const grams = () => { const m = value('Formato').match(/^([\d.]+)\s*(k?)g$/i); return m ? m[1] * (m[2] ? 1000 : 1) : 0; };
  const fit = () => {
    const size = grams();
    let moved = '';
    for (const input of $$('input[name="contact[Envase]"]')) {
      const range = FITS[input.dataset.key];
      input.disabled = Boolean(size && range && (size < range[0] || size > range[1]));
      if (input.disabled && input.checked) moved = input.value;
    }
    if (moved) $$('input[name="contact[Envase]"]').find((input) => !input.disabled).checked = true;
    $('[data-kpl-fit]').textContent = $$('input[name="contact[Envase]"]:disabled').length
      ? t(`Los envases tachados no encajan con ${value('Formato')}. Si lo necesitas, pide una solicitud personalizada.`, `The packs crossed out do not fit ${value('Formato')}. If you need one, choose a custom request.`)
      : '';
  };

  /* Vista conceptual: foto del envase, color por encima y brillo encima del color. */
  const PLACE = {tarro: [28.0, 38.7, 43.9, 45.3], lata: [28.4, 43.1, 43.1, 36.6], cristal: [27.8, 48.9, 44.2, 31.4], bolsa: [30.7, 37.7, 38.4, 40.0], premium: [26.5, 44.8, 46.9, 32.5]};
  const dark = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 140; };
  const colour = () => {
    const hex = picked('Color').dataset.hex;
    if (hex !== 'libre') return hex;
    const own = value('Color propio');
    return /^#[\da-f]{6}$/i.test(own) ? own : '#b9b3a4';
  };
  const draw = () => {
    const key = picked('Envase').dataset.key;
    const shown = PLACE[key] ? key : 'cliente';
    const hex = colour();
    const pers = $$('input[data-pers]:checked').map((input) => input.dataset.pers);
    const plain = pers.includes('nada');
    const label = !plain && pers.includes('etiqueta') && !pers.includes('completa') && !['cristal', 'cliente'].includes(shown);
    for (const pack of $$('[data-pack]')) {
      pack.hidden = pack.dataset.pack !== shown;
      if (pack.hidden) continue;
      if (pack.dataset.w) {
        const [body, light] = pack.querySelectorAll('img');
        if (!body.src) { body.src = pack.dataset.w; light.src = pack.dataset.k; pack.querySelector('b').style.setProperty('--m', `url("${pack.dataset.k}")`); }
        pack.querySelector('b').style.backgroundColor = hex;
      } else pack.style.background = hex;
    }
    const text = $('[data-kpl-txt]');
    const [x, y, w, h] = PLACE[shown] ?? [27, 30, 46, 40];
    Object.assign(text.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
    text.hidden = plain;
    text.classList.toggle('is-label', label);
    text.classList.toggle('is-light', !label && dark(hex));
    const brand = value('Marca') || t('Tu marca', 'Your brand');
    const name = text.querySelector('strong');
    name.textContent = brand;
    name.style.fontSize = `${Math.min(w / 4.6, (w * 1.75) / Math.max(brand.length, 5))}cqw`;
    text.querySelector('span').textContent = `Matcha · ${value('Formato')}`;
    const image = text.querySelector('img');
    image.hidden = !logo;
    if (logo) image.src = logo;
    $('[data-kpl-caption]').textContent = `${value('Envase')} · ${value('Formato')} · ${value('Color')}`;
  };

  const rows = () => {
    const pers = $$('input[data-pers]:checked').map((input) => input.dataset.text).join(', ');
    const other = value('Otra cantidad');
    const otra = 'otra' in picked('Unidades').dataset;
    return [
      [0, t('Servicio', 'Service'), value('Servicio')], [0, 'Matcha', value('Matcha')], [1, t('Formato', 'Size'), value('Formato')],
      [2, t('Envase', 'Pack'), value('Envase')], [3, t('Personalización', 'Customisation'), pers || t('Sin indicar', 'Not stated')],
      [4, t('Marca y color', 'Brand and colour'), [value('Marca'), value('Color'), picked('Color').dataset.hex === 'libre' ? value('Color propio') : ''].filter(Boolean).join(', ')],
      [5, t('Unidades', 'Units'), otra && other ? other : value('Unidades')], [6, t('Frecuencia', 'Frequency'), value('Frecuencia')],
      [7, t('Empresa', 'Company'), [value('Empresa'), value('name'), value('email'), value('phone')].filter(Boolean).join(', ')],
      [7, t('Sector y país', 'Sector and country'), [value('Sector'), value('País')].filter(Boolean).join(', ')],
      [7, t('Fecha objetivo', 'Target date'), value('Fecha objetivo').split('-').reverse().join('/')],
    ].filter(([, , text]) => text);
  };
  const summary = () => {
    $('[data-kpl-sum]').replaceChildren(...rows().map(([index, key, text]) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      const edit = document.createElement('button');
      dt.textContent = key;
      dd.textContent = text;
      edit.type = 'button';
      edit.textContent = t('Cambiar', 'Change');
      edit.setAttribute('aria-label', `${t('Cambiar', 'Change')} ${key.toLowerCase()}`);
      edit.addEventListener('click', () => go(index));
      row.append(dt, dd, edit);
      return row;
    }));
  };

  const update = () => {
    fit();
    const free = $('[data-kpl-free]');
    free.hidden = picked('Color').dataset.hex !== 'libre';
    free.querySelector('input').disabled = free.hidden;
    const otra = 'otra' in picked('Unidades').dataset;
    const other = $('[data-kpl-otra]');
    other.hidden = !otra;
    other.querySelector('input').required = otra;
    other.querySelector('input').disabled = !otra;
    draw();
    if (step === LAST) summary();
  };

  const go = (index, focus = true) => {
    step = Math.max(0, Math.min(LAST, index));
    form.dataset.paso = step;
    steps.forEach((fieldset, i) => { fieldset.hidden = i !== step; });
    $('[data-kpl-count]').textContent = `${step + 1} ${t('de', 'of')} ${steps.length} · ${steps[step].dataset.step}`;
    $('[data-kpl-line]').style.transform = `scaleX(${(step + 1) / steps.length})`;
    $('[data-kpl-back]').hidden = step === 0;
    $('[data-kpl-next]').hidden = step === LAST;
    if (step === LAST) summary();
    if (focus) {
      steps[step].querySelector('legend').focus({ preventScroll: true });
      $('[data-kpl-bar]').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    }
  };
  const valid = (index) => {
    const wrong = [...steps[index].querySelectorAll('input,select,textarea')].find((field) => !field.checkValidity());
    if (!wrong) return true;
    if (step !== index) go(index, false);
    wrong.reportValidity();
    return false;
  };

  form.addEventListener('change', (event) => {
    const { target } = event;
    if (target.dataset.pers && target.checked) {
      for (const input of $$('input[data-pers]')) if (input !== target && (target.dataset.pers === 'nada' || input.dataset.pers === 'nada')) input.checked = false;
    }
    update();
  });
  form.addEventListener('input', ({ target }) => { if (target.matches('[data-kpl-brand],[name="contact[Color propio]"]')) draw(); });
  $('[data-kpl-logo]').addEventListener('change', ({ target }) => {
    const [file] = target.files;
    if (logo) URL.revokeObjectURL(logo);
    logo = '';
    const good = file && ['image/png', 'image/jpeg', 'image/webp'].includes(file.type) && file.size <= 5e6;
    $('[data-kpl-logo-note]').textContent = file && !good
      ? t('Usa una imagen PNG, JPG o WebP de menos de 5 MB.', 'Use a PNG, JPG or WebP image under 5 MB.')
      : t('El logotipo se queda en tu dispositivo, no se envía. Para mandárnoslo, pega un enlace al final.', 'The logo stays on your device and is not sent. To share it, paste a link at the end.');
    if (good) logo = URL.createObjectURL(file); else target.value = '';
    draw();
  });
  $('[data-kpl-next]').addEventListener('click', () => { if (valid(step)) go(step + 1); });
  $('[data-kpl-back]').addEventListener('click', () => go(step - 1));
  form.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || step === LAST || !event.target.matches('input,select')) return;
    event.preventDefault();
    if (valid(step)) go(step + 1);
  });
  form.noValidate = true;
  form.addEventListener('submit', (event) => {
    if (steps.some((_, index) => !valid(index))) { event.preventDefault(); event.stopImmediatePropagation(); return; }
    store(ref);
  }, true);

  /* Los enlaces de servicios y matchas llegan al Studio con esa opción marcada. */
  const choose = (name) => { const select = $('[data-kpl-serv]'); const option = [...select.options].find((o) => o.value.toLowerCase() === name.toLowerCase()); if (option) select.value = option.value; };
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-kpl-servicio],a[data-kpl-matcha]');
    if (!link) return;
    if (link.dataset.kplServicio) choose(link.dataset.kplServicio);
    const tea = $$('input[name="contact[Matcha]"]').find((input) => input.value === link.dataset.kplMatcha);
    if (tea) tea.checked = true;
    update();
    go(0, false);
  });
  const wanted = new URLSearchParams(location.search).get('servicio');
  if (wanted) choose(wanted);

  $('[data-kpl-date]').min = now.toISOString().slice(0, 10);
  for (const element of $$('[data-kpl-js],[data-kpl-bar],[data-kpl-nav],[data-kpl-view]')) element.hidden = false;
  form.classList.add('is-ready');
  go(0, false);
  update();
  /* Al volver atrás, el navegador restaura las respuestas después de este script. */
  addEventListener('pageshow', update);
})();
