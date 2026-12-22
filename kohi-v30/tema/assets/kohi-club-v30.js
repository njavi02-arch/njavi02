if (!customElements.get('kohi-club-plan')) {
  const KEY = 'kohi-ritual-seleccion';
  class KohiClubPlan extends HTMLElement {
    connectedCallback() {
      this.stop?.abort();
      this.stop = new AbortController();
      const { signal } = this.stop;
      this.locale = document.documentElement.lang || 'es-ES';
      this.addEventListener('input', () => this.update(), { signal });
      this.addEventListener('change', () => this.update(), { signal });
      this.addEventListener('click', (event) => this.press(event), { signal });
      this.restore();
      this.update();
      const summary = this.querySelector('.krb-sum');
      const bar = this.querySelector('[data-bar]');
      if (summary && bar) {
        this.watch = new IntersectionObserver(([entry]) => {
          this.summarySeen = entry.isIntersecting || entry.boundingClientRect.top < 0;
          this.paintBar();
        });
        this.watch.observe(summary);
      }
    }
    disconnectedCallback() {
      this.stop?.abort();
      this.watch?.disconnect();
    }
    $(selector) { return this.querySelector(selector); }
    money(cents) {
      return (cents / 100).toLocaleString(this.locale, { style: 'currency', currency: this.dataset.currency });
    }
    set(selector, text) {
      const node = this.$(selector);
      if (node && node.textContent !== text) node.textContent = text;
    }
    row(name, text) {
      const row = this.$(`[data-${name}-row]`);
      if (!row) return;
      row.hidden = !text;
      row.querySelector('dd').textContent = text || '';
    }
    get cards() { return [...this.querySelectorAll('[data-ref]')]; }
    get chosen() {
      return this.cards.filter((card) => card.hasAttribute('data-on')).map((card) => {
        const size = card.querySelector('[data-size]').selectedOptions[0];
        return {
          ref: card.dataset.ref,
          name: card.dataset.name,
          real: card.hasAttribute('data-real'),
          id: size.value,
          grams: Number(size.dataset.grams),
          cents: Number(size.dataset.cents) || 0,
          plan: Number(size.dataset.plan) || 0,
          units: Number(card.querySelector('[data-units]').value),
        };
      });
    }
    mark(card, on) {
      card.toggleAttribute('data-on', on);
      const button = card.querySelector('[data-toggle]');
      button.setAttribute('aria-pressed', String(on));
      button.textContent = on ? this.dataset.remove : this.dataset.add;
    }
    press(event) {
      const button = event.target.closest?.('button');
      if (!button) return;
      if (button.matches('[data-toggle]')) {
        const card = button.closest('[data-ref]');
        this.mark(card, !card.hasAttribute('data-on'));
        this.set('[data-message]', '');
        this.update();
      } else if (button.matches('[data-drop]')) {
        const card = this.cards.find((item) => item.dataset.ref === button.dataset.drop);
        if (card) this.mark(card, false);
        this.update();
        this.$('.krb-sum').focus({ preventScroll: true });
      } else if (button.getAttribute('aria-disabled') === 'true') {
        this.set('[data-message]', this.countText(this.chosen.length));
      } else if (button.matches('[data-save]')) {
        this.save();
      } else if (button.matches('[data-start]')) {
        this.start(button);
      }
    }
    countText(size) {
      const left = Number(this.dataset.min) - size;
      if (left <= 0) return this.dataset.complete;
      return left === 1 ? this.dataset.missingOne : this.dataset.missing.replace('{n}', left);
    }
    update() {
      if (!this.$('.krb-sum')) return;
      for (const card of this.cards) {
        const limit = Number(card.querySelector('[data-size]').selectedOptions[0]?.dataset.limit || 1);
        const units = card.querySelector('[data-units]');
        for (const option of units.options) option.disabled = Number(option.value) > limit;
        if (Number(units.value) > limit) units.value = String(limit);
      }
      const items = this.chosen;
      const min = Number(this.dataset.min);
      const grams = items.reduce((sum, item) => sum + item.grams * item.units, 0);
      const priced = items.length > 0 && items.every((item) => item.real && item.cents > 0);
      const once = items.reduce((sum, item) => sum + item.cents * item.units, 0);
      const planned = priced && items.every((item) => item.plan > 0);
      const plan = items.reduce((sum, item) => sum + item.plan * item.units, 0);

      this.set('[data-count]', this.countText(items.length));
      this.$('[data-progress]').value = Math.min(items.length, min);
      const list = this.$('[data-lines]');
      list.replaceChildren(...items.map((item) => {
        const line = document.createElement('li');
        const text = document.createElement('span');
        const drop = document.createElement('button');
        text.textContent = `${item.name} · ${item.units > 1 ? `${item.units} × ` : ''}${item.grams} g`;
        drop.type = 'button';
        drop.dataset.drop = item.ref;
        drop.textContent = this.dataset.remove;
        drop.setAttribute('aria-label', `${this.dataset.remove}: ${item.name}`);
        line.append(text, drop);
        return line;
      }));
      this.row('grams', grams ? `${grams.toLocaleString(this.locale)} g` : '');
      this.row('once', priced ? this.money(once) : '');
      this.row('plan', planned ? this.money(plan) : '');
      this.row('save', planned && plan < once ? `${this.money(once - plan)} · ${((1 - plan / once) * 100).toLocaleString(this.locale, { maximumFractionDigits: 1 })} %` : '');
      this.row('next', items.length >= min ? this.nextDate() : '');
      this.estimate(grams);
      for (const button of this.querySelectorAll('[data-save],[data-start]')) {
        button.setAttribute('aria-disabled', String(items.length < min));
      }
      this.set('[data-bar-text]', `${items.length} / ${min}${grams ? ` · ${grams} g` : ''}`);
      this.count = items.length;
      this.paintBar();
    }
    paintBar() {
      const bar = this.$('[data-bar]');
      if (bar) bar.hidden = !this.count || Boolean(this.summarySeen);
    }
    nextDate() {
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth() + 3, 1);
      const last = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
      next.setDate(Math.min(now.getDate(), last));
      return next.toLocaleDateString(this.locale, { day: 'numeric', month: 'long', year: 'numeric' });
    }
    estimate(grams) {
      const cups = this.$('[data-krc-cups]');
      const weekly = cups.valueAsNumber * Number(this.$('[data-krc-dose]').value);
      if (!cups.validity.valid || !weekly) return this.set('[data-estimate]', this.dataset.invalid);
      const text = this.dataset.pace
        .replace('{need}', (weekly * 13).toLocaleString(this.locale))
        .replace('{weeks}', Math.floor(grams / weekly).toLocaleString(this.locale));
      this.set('[data-estimate]', text);
    }
    save() {
      const data = this.chosen.map(({ ref, id, units }) => ({ ref, id, units }));
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
        this.set('[data-message]', this.dataset.saved);
      } catch {
        this.set('[data-message]', this.dataset.error);
      }
    }
    restore() {
      let data;
      try { data = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return; }
      if (!Array.isArray(data)) return;
      for (const item of data) {
        const card = this.cards.find((node) => node.dataset.ref === item?.ref);
        const size = card && [...card.querySelector('[data-size]').options].find((option) => option.value === item.id);
        if (!size) continue;
        card.querySelector('[data-size]').value = item.id;
        if ([1, 2, 3].includes(item.units)) card.querySelector('[data-units]').value = String(item.units);
        this.mark(card, true);
      }
    }
    async start(button) {
      const items = this.chosen;
      const plan = Number(this.dataset.planId);
      if (!plan || items.length < Number(this.dataset.min) || !items.every((item) => item.real && item.plan > 0)) return;
      button.setAttribute('aria-disabled', 'true');
      this.set('[data-message]', '');
      try {
        const response = await fetch(Theme.routes.cart_add_url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ items: items.map((item) => ({ id: Number(item.id), quantity: item.units, selling_plan: plan })) }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.description || this.dataset.error);
        location.assign(Theme.routes.cart_url);
      } catch (error) {
        this.set('[data-message]', error instanceof TypeError || error instanceof SyntaxError ? this.dataset.error : error.message);
        button.setAttribute('aria-disabled', 'false');
      }
    }
  }
  customElements.define('kohi-club-plan', KohiClubPlan);
}
