/* Funnel steps that Shopify does not record by itself. Views of products, the cart, the checkout and purchases are
   already standard events of Shopify. These are published only when the visitor has accepted analytics, carry no
   personal data, and reach nobody until a pixel is connected in Shopify admin. */
(() => {
  if (window.kohiMedida) return;
  window.kohiMedida = (name, data = {}) => {
    if (window.Shopify?.customerPrivacy?.analyticsProcessingAllowed?.() !== true) return;
    window.Shopify.analytics?.publish?.(`kohi_${name}`, data);
  };
  document.addEventListener('change', (event) => {
    const field = event.target;
    if (field.matches?.('variant-picker input, variant-picker select, input[name="formato"], [data-formato], [data-kc-pick]')) {
      window.kohiMedida('formato_elegido', { formato: String(field.value) });
    }
  });
  document.addEventListener('kohi:medida', (event) => window.kohiMedida(event.detail.name, event.detail.data));
})();
