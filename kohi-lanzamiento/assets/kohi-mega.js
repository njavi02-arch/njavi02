/* "Comprar matcha" opens its panel on hover with a mouse. The button beside it opens it with the keyboard or a tap. */
(() => {
  /* A link to a part of a family (#familia-matcha--ceremonial) goes to the family where the page has no such part. */
  const settle = () => { const [, family] = location.hash.match(/^#(familia-[a-z]+)--/) || []; if (family) document.getElementById(family)?.scrollIntoView(); };
  window.addEventListener('hashchange', settle);
  settle();
  const panel = document.getElementById('kc-mega');
  const link = document.querySelector('[data-kc-mega]');
  if (!panel?.showPopover || !link) return;
  const entry = link.closest('li');
  const button = entry.querySelector('.kc-mega-open');
  const header = document.querySelector('#header-component');
  let timer;
  let hovered = false;
  const open = () => panel.matches(':popover-open');
  const later = (action, wait) => { clearTimeout(timer); timer = setTimeout(action, wait); };
  const place = () => panel.style.setProperty('--kc-mega-top', `${Math.max(0, Math.round((header || entry).getBoundingClientRect().bottom))}px`);

  panel.addEventListener('beforetoggle', (event) => {
    if (event.newState === 'open') place();
    button?.setAttribute('aria-expanded', String(event.newState === 'open'));
    if (event.newState === 'closed') hovered = false;
  });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    for (const zone of [entry, panel]) {
      zone.addEventListener('pointerenter', () => {
        clearTimeout(timer);
        if (zone === entry && !open()) later(() => { if (!open()) { panel.showPopover(); hovered = true; } }, 140);
      });
      zone.addEventListener('pointerleave', () => { if (hovered || !open()) later(() => { if (open()) panel.hidePopover(); }, 260); });
    }
  }
  panel.addEventListener('click', (event) => { if (event.target.closest('a')) panel.hidePopover(); });
  window.addEventListener('resize', () => { if (open()) place(); });
  window.addEventListener('scroll', () => { if (open()) place(); }, { passive: true });
})();
