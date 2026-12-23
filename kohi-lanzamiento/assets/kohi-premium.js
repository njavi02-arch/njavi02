/* Recalculates servings, duration and price per serving. The figures without script use the default dose. */
(() => {
  if (window.kohiPremium) return;
  window.kohiPremium = true;
  const lasts = (days) => {
    const [count, one, many] = days < 21 ? [days, 'día', 'días'] : days < 70 ? [days / 7, 'semana', 'semanas'] : [days / 30.4, 'mes', 'meses'];
    const n = Math.round(count);
    return `${n} ${n === 1 ? one : many}`;
  };
  document.addEventListener('change', (event) => {
    const box = event.target.closest?.('[data-kc-premium]');
    if (!box) return;
    const dose = Number(box.querySelector('[data-dose]').value);
    const week = Number(box.querySelector('[data-week]').value);
    const money = new Intl.NumberFormat(box.dataset.locale || 'es', { style: 'currency', currency: box.dataset.currency || 'EUR' });
    for (const row of box.querySelectorAll('[data-grams]')) {
      const grams = Number(row.dataset.grams);
      const cups = Math.floor(grams / dose);
      row.querySelector('[data-cups]').textContent = `${cups} tazas`;
      row.querySelector('[data-lasts]').textContent = lasts(Math.round((cups * 7) / week));
      const cup = row.querySelector('[data-cup]');
      if (cup) cup.textContent = money.format(((Number(row.dataset.price) / grams) * dose) / 100);
    }
  });
})();
