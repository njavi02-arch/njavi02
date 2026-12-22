/* Quiet entrances for pictures, headings and lists. Nothing is hidden unless this script runs, motion is allowed
   and the element is still below the screen, so the shop reads and sells the same without it. */
(() => {
  if (window.kohiMotion) return;
  window.kohiMotion = true;

  const page = document.documentElement;
  const moving = () => page.dataset.kcMotion === 'play';
  const kinds = {
    title: ':is(.kc, .kc-about, .kc-pro24) :is(h1, h2)',
    pic: '.kc :is(.kc-band__pic, .kc-band__detail, .kc-open__photo, .kc-senses__pic, .kl-prem__pic, .kc-steps__side figure, .kc-about__media, .kc-chapter__photo, .kt-scene figure), .kc-about :is(.kc-about__spread-media, figure), .kc-pro24 figure',
    item: '.kc :is(.kc-band__text > p, .kc-band__text > .kc-btn, .kc-member tbody tr, .kc-tale__list article, .kc-perks li, .kc-vs tbody tr, .kc-steps li, .kc-from dl > div, .kfr-item, .kc-tone__row li, .kt-card, .kl-card)',
  };
  const quiet = 'dialog, [data-ficha], details details, .kt-drawer, .kt-bar, cart-drawer-component, [data-kc-in]';

  const rest = (element) => {
    element.removeAttribute('data-kc-in');
    element.removeAttribute('data-kc-go');
    element.style.removeProperty('--kc-n');
  };
  const watcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      watcher.unobserve(target);
      target.dataset.kcGo = '';
      setTimeout(rest, 1700, target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  const prepare = () => {
    if (!moving()) return;
    const edge = window.innerHeight;
    const found = [];
    for (const [kind, selector] of Object.entries(kinds)) {
      for (const element of document.querySelectorAll(selector)) {
        if (element.dataset.kcSeen || element.closest(quiet)) continue;
        element.dataset.kcSeen = '';
        const box = element.getBoundingClientRect();
        if (box.height && box.top > edge) found.push([element, kind, box]);
      }
    }
    for (const [element, kind, box] of found) {
      element.dataset.kcIn = kind;
      if (kind === 'item') {
        const row = [...element.parentElement.children].filter((other) => Math.abs(other.offsetTop - element.offsetTop) < 4);
        element.style.setProperty('--kc-n', box.width ? Math.min(row.indexOf(element), 4) : 0);
      }
      watcher.observe(element);
    }
  };
  const release = () => {
    watcher.disconnect();
    for (const element of document.querySelectorAll('[data-kc-in]')) rest(element);
  };

  /* A price that changes with the format answers softly instead of jumping. */
  const prices = new MutationObserver((changes) => {
    if (!moving()) return;
    for (const price of new Set(changes.map(({ target }) => (target.nodeType === 1 ? target : target.parentElement)?.closest('product-price')))) {
      price?.animate?.([{ opacity: 0.25 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
    }
  });
  for (const price of document.querySelectorAll('product-price')) prices.observe(price, { childList: true, characterData: true, subtree: true });

  new MutationObserver(() => { if (moving()) prepare(); else release(); }).observe(page, { attributes: true, attributeFilter: ['data-kc-motion'] });
  window.addEventListener('beforeprint', release);
  document.addEventListener('shopify:section:load', release);
  if (document.readyState === 'complete') prepare();
  else window.addEventListener('load', () => requestAnimationFrame(prepare));
})();
