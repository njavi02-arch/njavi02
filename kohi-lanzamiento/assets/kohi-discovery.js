(() => {
  if (document.documentElement.dataset.kohiDiscoveryReady) return;
  document.documentElement.dataset.kohiDiscoveryReady = '1';
  const update = (root) => {
    const selected = root.querySelector('input[type="radio"]:checked');
    const result = root.querySelector('[data-kc-recommendation]');
    const link = root.querySelector('[data-kc-recommend-link]');
    if (selected && result && link) {
      result.textContent = result.dataset[selected.value] || '';
      link.href = selected.value === 'pro' ? link.dataset.pro : link.dataset.retail;
    }
    const count = Number(root.querySelector('[data-kc-servings]')?.value || 1);
    root.querySelectorAll('[data-kc-amount]').forEach((el) => {
      el.textContent = String(Number(el.dataset.kcAmount) * count);
    });
  };
  document.addEventListener('change', (event) => {
    const root = event.target.closest('[data-kc-discovery]');
    if (root) update(root);
  });
  document.addEventListener('shopify:section:load', (event) => {
    // V18 editor reload QA: include the event target itself.
    if (event.target.matches?.("[data-kc-discovery]")) update(event.target);
    event.target.querySelectorAll('[data-kc-discovery]').forEach(update);
  });
  document.querySelectorAll('[data-kc-discovery]').forEach(update);
})();

/* V11: accent-insensitive search, no network requests and no customer data. */
(() => {
  if (document.documentElement.dataset.kohiRecipeSearchReady) return;
  document.documentElement.dataset.kohiRecipeSearchReady = '1';
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
  const filter = root => {
    const input = root.querySelector('[data-kc-recipe-search]');
    const status = root.querySelector('[data-kc-search-status]');
    if (!input || !status) return;
    const words = normalize(input.value).split(/\s+/).filter(Boolean);
    let visible = 0;
    root.querySelectorAll('[data-kc-recipe]').forEach(recipe => {
      const content = normalize(recipe.textContent);
      const match = words.every(word => content.includes(word));
      recipe.hidden = !match;
      if (match) visible++;
    });
    status.textContent = words.length ? (visible ? status.dataset.count + ' ' + visible : status.dataset.none) : '';
  };
  document.addEventListener('input', event => {
    if (!event.target.matches('[data-kc-recipe-search]')) return;
    const root = event.target.closest('[data-kc-discovery]');
    if (root) filter(root);
  });
  document.addEventListener('shopify:section:load', event => {
    if (event.target.matches?.("[data-kc-discovery]")) filter(event.target);
    event.target.querySelectorAll('[data-kc-discovery]').forEach(filter);
  });
  document.querySelectorAll('[data-kc-discovery]').forEach(filter);
})();

/* KC V7 NEEDS FILTER: no remote tracking, no draft products in the index. */
(() => {
  if (document.documentElement.dataset.kohiNeedsReady) return;
  document.documentElement.dataset.kohiNeedsReady = '1';
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const apply = root => {
    const form = root.querySelector('[data-kc-needs-form]');
    const status = root.querySelector('[data-kc-needs-status]');
    if (!form || !status) return;
    const words = norm(form.querySelector('[data-kc-needs-query]')?.value).split(/\s+/).filter(Boolean);
    const filters = Array.from(form.querySelectorAll('[data-kc-needs-filter]')).filter(el => el.value).map(el => norm(el.dataset.kcKey + ': ' + el.value));
    let count = 0;
    root.querySelectorAll('[data-kc-needs-item]').forEach(item => {
      const tags = norm(item.dataset.kcTags).split('|');
      const text = norm(item.dataset.kcName + ' ' + item.dataset.kcTags);
      const match = words.every(word => text.includes(word)) && filters.every(tag => tags.includes(tag));
      item.hidden = !match;
      if (match) count++;
    });
    status.textContent = count ? status.dataset.count + ' ' + count : status.dataset.empty;
  };
  document.addEventListener('input', event => { const root = event.target.closest('[data-kc-needs]'); if(root) apply(root); });
  document.addEventListener('change', event => { const root = event.target.closest('[data-kc-needs]'); if(root) apply(root); });
  /* KC V8 SAFE CONTEXT: keep the current local filter selection on submit. */
  document.addEventListener('submit', event => {
    if (!event.target.matches('[data-kc-needs-form]')) return;
    const root = event.target.closest('[data-kc-needs]');
    if (root) { event.preventDefault(); apply(root); }
  });
  document.addEventListener('change', event => {
    if (!event.target.matches('[data-kc-discovery] input[type="radio"]')) return;
    const discovery = event.target.closest('[data-kc-discovery]');
    const root = discovery?.querySelector('[data-kc-needs]');
    const use = root?.querySelector('[data-kc-key="Uso"]');
    if (!use || !event.target.name.startsWith('kc-use-')) return;
    const value = {water:'Té',latte:'Latte',food:'Cocina',pro:''}[event.target.value];
    if (value !== undefined) { use.value = value; apply(root); }
  });
  document.addEventListener('reset', event => { const root = event.target.closest('[data-kc-needs]'); if(root) requestAnimationFrame(() => apply(root)); });
  document.addEventListener('shopify:section:load', event => event.target.querySelectorAll('[data-kc-needs]').forEach(apply));
  document.querySelectorAll('[data-kc-needs]').forEach(apply);
})();
