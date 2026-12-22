import { StandardEvents } from '@shopify/events';

/* Shows the selling plans Shopify allows for the chosen variant, and sends the chosen one with the product form. */
class KohiPurchase extends HTMLElement {
  #data;
  #variant;
  #abort;

  connectedCallback() {
    this.#data = JSON.parse(this.querySelector('[data-plans]').textContent);
    this.#abort = new AbortController();
    const { signal } = this.#abort;
    this.#variant = Number(this.closest('form')?.elements.id?.value) || Number(Object.keys(this.#data.once)[0]);
    this.addEventListener('change', () => this.#draw(), { signal });
    document.addEventListener(StandardEvents.productSelect, async (event) => {
      if (event.target instanceof Element && event.target.closest('product-card')) return;
      try {
        const { detail } = await event.promise;
        const id = Number(detail?.resource?.id);
        if (!(id in this.#data.once)) return;
        this.#variant = id;
        this.#draw();
      } catch { /* a newer choice replaced this one */ }
    }, { signal });
    this.#draw();
  }

  disconnectedCallback() {
    this.#abort?.abort();
  }

  #money(cents) {
    return new Intl.NumberFormat(this.dataset.locale, { style: 'currency', currency: this.dataset.currency }).format(cents / 100);
  }

  #draw() {
    const plans = this.#data.plans.filter((plan) => plan.v === this.#variant);
    const only = this.dataset.only === 'true';
    this.hidden = plans.length === 0;
    const select = this.querySelector('select');
    const chosen = Number(select.value);
    const plan = plans.find((item) => item.p === chosen) || plans[0];
    const wanted = Boolean(plan) && (only || this.querySelector('input[value="plan"]').checked);

    select.replaceChildren(...plans.map((item) => new Option(item.n, item.p, false, item === plan)));
    select.disabled = !wanted;
    this.querySelector('[data-plan]').hidden = !wanted;
    if (!plan) return;

    const once = this.#data.once[this.#variant];
    const saved = once - plan.u;
    const single = this.querySelector('[data-once]');
    if (single) single.textContent = this.#money(once);
    this.querySelector('[data-each]').textContent = this.#money(plan.u);
    this.querySelector('[data-saving]').textContent = saved > 0 ? `Ahorras ${this.#money(saved)} por entrega, un ${Math.round((saved / once) * 100)} %.` : 'Lo recibes sin volver a pedirlo.';
    this.querySelector('[data-terms]').textContent = `${plan.n}. Hoy pagas ${this.#money(plan.c)} y el cobro se repite con cada entrega, hasta que canceles. El envío se calcula al pagar. Gestionas la suscripción desde tu cuenta.`;
  }
}

if (!customElements.get('kohi-purchase')) customElements.define('kohi-purchase', KohiPurchase);
