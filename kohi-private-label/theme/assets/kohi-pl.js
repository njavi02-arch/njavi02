/* Private Label configurator: which sizes fit each pack, an indicative drawing and the summary of the request.
   Nothing is sent from here: the choices are native fields of the contact form. The logo never leaves the device. */
(() => {
  const root = document.querySelector('[data-kpl]');
  if (!root || root.dataset.kplReady) return;
  root.dataset.kplReady = '';
  const en = root.lang === 'en';
  const t = (es, english) => (en ? english : es);
  const $ = (selector) => root.querySelector(selector);
  const $$ = (selector) => [...root.querySelectorAll(selector)];

  const SIZES = {
    lata: ['30g', 'medida'],
    tarro: ['30g', '50g', '70g', '100g', '150g', 'medida'],
    cristal: ['30g', '50g', '70g', '100g', '150g', 'medida'],
    bolsa: ['50g', '70g', '100g', '150g', '250g', '500g', '1kg', '5kg', 'medida'],
    otro: ['30g', '50g', '70g', '100g', '150g', '250g', '500g', '1kg', '5kg', 'medida'],
  };
  const COLOURS = [
    ['#f4eee1', t('Crema', 'Cream')], ['#203d30', t('Verde matcha', 'Matcha green')], ['#171a18', t('Negro', 'Black')],
    ['#ffffff', t('Blanco', 'White')], ['#a8b48c', t('Salvia', 'Sage')], ['#c98f74', t('Cobre', 'Copper')],
  ];
  const state = { brand: '', colour: 0, logo: '' };

  const chosen = (name) => root.querySelector(`input[name="contact[${name}]"]:checked`);
  const esc = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  const fit = () => {
    const pack = chosen('Envase').dataset.key;
    const inputs = $$('input[name="contact[Formato]"]');
    let moved = false;
    for (const input of inputs) input.disabled = !SIZES[pack].includes(input.dataset.key);
    if (inputs.find((input) => input.checked)?.disabled) {
      inputs.find((input) => !input.disabled).checked = true;
      moved = true;
    }
    const size = chosen('Formato').value;
    $('[data-kpl-note]').textContent = moved
      ? t(`Ese formato no encaja en este envase. Hemos marcado ${size}.`, `That size does not fit this pack. We have selected ${size}.`)
      : '';
    const units = chosen('Cantidad').value;
    $('[data-kpl-qty]').textContent = ['25', '50'].includes(units)
      ? t('Por debajo de 100 unidades no siempre es viable. Lo estudiamos y te lo decimos.', 'Fewer than 100 units is not always viable. We study it and let you know.')
      : '';
  };

  const draw = () => {
    const pack = chosen('Envase').dataset.key;
    const size = chosen('Formato').value;
    const [paper] = COLOURS[state.colour];
    const ink = ['#203d30', '#171a18'].includes(paper) ? '#faf7f0' : '#26302a';
    const name = esc(state.brand || t('Tu marca', 'Your brand'));
    const small = state.brand.length > 11 ? 17 : 25;
    const mark = (x, y, w, h) => {
      const top = state.logo
        ? `<image href="${state.logo}" x="${x + w * 0.2}" y="${y + h * 0.12}" width="${w * 0.6}" height="${h * 0.42}" preserveAspectRatio="xMidYMid meet"/>`
        : '';
      const line = state.logo ? y + h * 0.7 : y + h * 0.5;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${paper}"/>${top}
        <text x="${x + w / 2}" y="${line}" text-anchor="middle" fill="${ink}" font-family="var(--kc-book)" font-size="${small}">${name}</text>
        <text x="${x + w / 2}" y="${line + 20}" text-anchor="middle" fill="${ink}" font-size="11" letter-spacing="1.5">MATCHA · ${esc(size)}</text>`;
    };
    const shapes = {
      lata: `<rect x="62" y="150" width="196" height="112" rx="7" fill="#262826"/>${mark(62, 164, 196, 90)}<rect x="57" y="116" width="206" height="42" rx="7" fill="#1b1d1b"/><rect x="57" y="124" width="206" height="2" fill="#4a4e4a"/>`,
      tarro: `<rect x="84" y="102" width="152" height="162" rx="14" fill="#d9cfbd"/>${mark(84, 140, 152, 98)}<rect x="90" y="66" width="140" height="42" rx="6" fill="#1b1d1b"/>`,
      cristal: `<rect x="84" y="102" width="152" height="162" rx="16" fill="#cfd8cd" stroke="#8b998a"/><rect x="92" y="128" width="136" height="128" rx="10" fill="#6f8c2c"/>${mark(84, 146, 152, 92)}<rect x="94" y="66" width="132" height="40" rx="6" fill="#1b1d1b"/>`,
      bolsa: `<path d="M86 38h148l8 214q0 14-14 14H92q-14 0-14-14z" fill="#262826"/><path d="M85 62h150" stroke="#4a4e4a"/>${mark(102, 104, 116, 118)}`,
      otro: `<rect x="70" y="84" width="180" height="180" fill="#c9bba2"/><path d="M70 84l22-26h136l22 26z" fill="#b5a589"/>${mark(94, 122, 132, 104)}`,
    };
    $('[data-kpl-draw]').innerHTML = `<svg viewBox="0 0 320 300" aria-hidden="true"><ellipse cx="160" cy="268" rx="112" ry="9" fill="rgb(53 40 32/.16)"/>${shapes[pack]}</svg>`;
  };

  const summary = () => {
    const extras = $$('input[data-pers]:checked').map((input) => input.dataset.pers);
    const finish = chosen('Packaging').value;
    const rows = [
      [t('Matcha', 'Matcha'), chosen('Producto').value],
      [t('Envase', 'Pack'), `${chosen('Envase').value}, ${finish.toLowerCase()}`],
      [t('Formato', 'Size'), chosen('Formato').value],
      [t('Personalización', 'Customisation'), extras.join(', ') || t('Sin indicar', 'Not stated')],
      [t('Unidades', 'Units'), chosen('Cantidad').value],
      [t('Frecuencia', 'Frequency'), chosen('Frecuencia').value],
    ];
    if (state.brand) rows.unshift([t('Marca', 'Brand'), state.brand]);
    $('[data-kpl-list]').replaceChildren(...rows.map(([key, value]) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = key;
      dd.textContent = value;
      row.append(dt, dd);
      return row;
    }));
    $('[data-kpl-brand-out]').value = state.brand;
    $('[data-kpl-colour-out]').value = COLOURS[state.colour][1];
  };

  const update = () => { fit(); draw(); summary(); };

  $('[data-kpl-colours]').append(...COLOURS.map(([value, label], index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.style.background = value;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(index === state.colour));
    button.addEventListener('click', () => {
      state.colour = index;
      for (const [i, other] of [...button.parentElement.children].entries()) other.setAttribute('aria-pressed', String(i === index));
      update();
    });
    return button;
  }));

  $('[data-kpl-brand]').addEventListener('input', ({ target }) => { state.brand = target.value.trim(); update(); });
  $('[data-kpl-logo]').addEventListener('change', ({ target }) => {
    const [file] = target.files;
    if (state.logo) URL.revokeObjectURL(state.logo);
    state.logo = '';
    const valid = file && ['image/png', 'image/jpeg', 'image/webp'].includes(file.type) && file.size <= 5e6;
    if (file && !valid) {
      target.value = '';
      $('[data-kpl-logo-note]').textContent = t('Usa una imagen PNG, JPG o WebP de menos de 5 MB.', 'Use a PNG, JPG or WebP image under 5 MB.');
    } else if (file) {
      state.logo = URL.createObjectURL(file);
      $('[data-kpl-logo-note]').textContent = t('Solo la ves tú. Para enviarnos el archivo, pega un enlace en el formulario.', 'Only you can see it. To share the file, paste a link in the form.');
    }
    draw();
  });
  $('.kpl-steps').addEventListener('change', update);

  const date = $('[data-kpl-date]');
  if (date) date.min = new Date().toISOString().slice(0, 10);

  // Back from another page the browser restores the choices after this script has run.
  window.addEventListener('pageshow', update);

  $('[data-kpl-view]').hidden = false;
  $('[data-kpl-sum]').hidden = false;
  update();
  $('[data-kpl-ok]')?.focus();
})();
