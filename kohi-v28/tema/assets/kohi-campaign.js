/* Campaign time and code. The end comes from the theme settings, so a visit never restarts it. */
(() => {
  if (window.kohiCampaign) return;
  window.kohiCampaign = true;

  const pad = (value) => String(value).padStart(2, '0');

  const close = (element) => {
    const after = element.querySelector('template[data-kc-after]');
    element.removeAttribute('data-kc-ends');
    if (after && after.content.childElementCount > 0) element.replaceChildren(after.content.cloneNode(true));
    else (element.closest('[data-kc-only]') || element).remove();
  };

  const tick = () => {
    const now = Math.floor(Date.now() / 1000);
    for (const element of document.querySelectorAll('[data-kc-ends]')) {
      const ends = Number(element.dataset.kcEnds);
      if (!ends) continue;
      const left = ends - now;
      if (left <= 0) { close(element); continue; }
      const clock = element.querySelector('[data-kc-left]');
      if (!clock) continue;
      const days = Math.floor(left / 86400);
      const parts = { d: String(days), h: pad(Math.floor(left / 3600) % 24), m: pad(Math.floor(left / 60) % 60), s: pad(left % 60) };
      for (const box of clock.querySelectorAll('[data-u]')) box.textContent = parts[box.dataset.u];
      clock.querySelector('[data-days]').hidden = days === 0;
    }
  };

  document.addEventListener('click', async (event) => {
    if (!(event.target instanceof Element)) return;
    const stop = event.target.closest('[data-kc-tick-stop]');
    if (stop) {
      const stopped = stop.closest('[data-kc-tick]').classList.toggle('is-stopped');
      stop.ariaLabel = stopped ? 'Reanudar avisos' : 'Pausar avisos';
      return;
    }
    const copy = event.target.closest('[data-kc-copy]');
    if (!copy) return;
    const said = copy.parentElement.querySelector('[data-kc-copied]');
    try {
      await navigator.clipboard.writeText(copy.dataset.kcCopy);
      said.textContent = 'Copiado';
    } catch (error) {
      said.textContent = 'Selecciónalo para copiarlo';
    }
  });

  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  document.addEventListener('shopify:section:load', tick);
  tick();
})();
