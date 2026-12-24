/* Funnel steps that Shopify does not record by itself. Views of products, the cart, the checkout and purchases are
   already standard events of Shopify. These are published only when the visitor has accepted analytics, carry no
   personal data, and reach nobody until a pixel is connected in Shopify admin. */
(() => {
  if (window.kohiMedida) return;
  window.kohiMedida = (name, data = {}) => {
    if (window.Shopify?.customerPrivacy?.analyticsProcessingAllowed?.() !== true) return;
    window.Shopify.analytics?.publish?.(`kohi_${name}`, data);
  };
  /* Without this Shopify does not tell the page what the visitor chose about cookies. */
  window.Shopify?.loadFeatures?.([{ name: 'consent-tracking-api', version: '0.1' }]);
  document.addEventListener('change', (event) => {
    const field = event.target;
    if (field.matches?.('variant-picker input, variant-picker select, input[name="formato"], [data-formato], [data-kc-pick]')) {
      window.kohiMedida('formato_elegido', { formato: String(field.value) });
    }
  });
  document.addEventListener('kohi:medida', (event) => window.kohiMedida(event.detail.name, event.detail.data));

  /* Shopify answers a contact form on the plain home: go back to the view that sent it, which shows the answer. */
  const BACK = 'kohi-vuelta';
  const view = new URLSearchParams(location.search).get('view');
  document.addEventListener('submit', (event) => {
    if (!view || !event.target.matches('form[action*="/contact"]')) return;
    try { sessionStorage.setItem(BACK, view); } catch (error) { /* Private mode: the home is still a valid answer. */ }
  }, true);
  if (location.search.includes('contact_posted=true')) {
    let from = null;
    try { from = sessionStorage.getItem(BACK); sessionStorage.removeItem(BACK); } catch (error) { /* Nothing kept, nothing to restore. */ }
    if (from && !view) location.replace(`${location.pathname}?view=${encodeURIComponent(from)}&contact_posted=true`);
    else window.addEventListener('load', () => document.querySelector('form[action*="/contact"] [role="status"]')?.scrollIntoView({ block: 'center' }));
  }
})();
