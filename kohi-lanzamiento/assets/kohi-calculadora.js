/* Answers of the calculator. The figures come from the table that the server printed. */
(() => {
  const coin = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  const euro = (cents) => coin.format(cents / 100);
  const lasts = (days) => {
    const [count, one, many] = days < 21 ? [days, 'día', 'días'] : days < 70 ? [days / 7, 'semana', 'semanas'] : [days / 30.4, 'mes', 'meses'];
    const n = Math.round(count);
    return `${n} ${n === 1 ? one : many}`;
  };
  const start = (root) => {
    if (root.dataset.ready) return;
    root.dataset.ready = '1';
    const rows = [...root.querySelectorAll('tr[data-g]')].map((row) => ({ row, name: row.cells[0].textContent.trim(), g: Number(row.dataset.g), c: Number(row.dataset.c), club: Number(row.dataset.club), months: Number(row.dataset.months) }));
    if (!rows.length) return;
    const find = (name) => root.querySelector(`[data-${name}]`);
    const say = (name) => root.querySelector(`[data-say="${name}"]`);
    let now = rows[1] || rows[0];
    find('sizes').innerHTML = rows.map((item, index) => `<label><input type="radio" name="kc-calc" value="${index}"${item === now ? ' checked' : ''}><span>${item.name}</span></label>`).join('');
    const draw = () => {
      const dose = Number(find('dose').value);
      const day = Number(find('day').value);
      root.querySelector('[data-out="dose"]').textContent = `${String(dose).replace('.', ',')} g`;
      root.querySelector('[data-out="day"]').textContent = day;
      for (const item of rows) {
        const cups = Math.floor(item.g / dose);
        item.row.querySelector('[data-cell="cups"]').textContent = cups;
        item.row.querySelector('[data-cell="lasts"]').textContent = lasts(cups / day);
        const cup = item.row.querySelector('[data-cell="cup"]');
        if (cup) cup.textContent = euro((item.c / item.g) * dose);
        item.row.toggleAttribute('data-on', item === now);
      }
      const cups = Math.floor(now.g / dose);
      say('cups').textContent = cups;
      say('lasts').textContent = lasts(cups / day);
      for (const box of root.querySelectorAll('[data-price]')) box.hidden = !now.c;
      say('cup').textContent = euro((now.c / now.g) * dose);
      const less = Math.round(100 - ((now.c / now.g) / (rows[0].c / rows[0].g)) * 100);
      say('less').textContent = now === rows[0] ? 'Es la referencia' : `${less} % menos`;
      const club = say('club');
      club.hidden = !(now.club && now.c > now.club);
      if (!club.hidden) club.textContent = `Con la suscripción${root.dataset.planned === 'true' ? ' prevista' : ''}, ${now.name} costaría ${euro(now.club)} cada ${now.months} meses: ${euro(now.c - now.club)} menos por entrega y ${euro((now.club / now.g) * dose)} la taza.`;
    };
    root.addEventListener('input', (event) => {
      if (event.target.name === 'kc-calc') now = rows[event.target.value];
      draw();
    });
    root.addEventListener('change', () => document.dispatchEvent(new CustomEvent('kohi:medida', { detail: { name: 'calculadora_usada', data: { formato: now.g } } })));
    find('app').hidden = false;
    draw();
  };
  const boot = (scope) => scope.querySelectorAll('[data-kc-calc]').forEach(start);
  document.addEventListener('shopify:section:load', (event) => boot(event.target));
  boot(document);
})();
