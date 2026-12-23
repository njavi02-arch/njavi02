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

  /* After the professional request Shopify may come back to the plain home: return to the page that shows the answer. */
  if (location.search.includes('contact_posted=true')) {
    let from = null;
    try { from = sessionStorage.getItem('kohi-b2b'); sessionStorage.removeItem('kohi-b2b'); } catch (error) { /* Nothing kept, nothing to restore. */ }
    if (from && from.includes('view=') && !location.search.includes('view=')) location.replace(`${from}&contact_posted=true#solicitud`);
  }
})();
