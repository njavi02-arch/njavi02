/* Films: muted loops that behave like photographs in motion. Every theme video uses this element. */
(() => {
  if (customElements.get('kohi-film')) return;

  const KEY = 'kc-motion';
  const FADE = 0.75;
  const films = new Set();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let choice = null;
  try { choice = localStorage.getItem(KEY); } catch (error) { choice = null; }

  const moving = () => (choice ? choice === 'play' : !reduced.matches && !navigator.connection?.saveData);

  /* One switch in the footer for films and for the ticker, which reads html[data-kc-motion]. */
  const label = () => {
    document.documentElement.dataset.kcMotion = moving() ? 'play' : 'rest';
    const still = films.size === 0 && !document.querySelector('[data-kc-tick]');
    for (const button of document.querySelectorAll('button[data-kc-motion]')) {
      button.hidden = still;
      button.textContent = moving() ? button.dataset.less : button.dataset.more;
    }
  };

  const refresh = () => {
    for (const film of films) film.update();
    label();
  };

  /* Low power mode or a strict browser: the still remains and the first gesture starts the films. */
  let waiting = false;
  const waitForGesture = () => {
    if (waiting) return;
    waiting = true;
    const gestures = ['pointerdown', 'touchend', 'keydown'];
    const resume = () => {
      waiting = false;
      for (const type of gestures) document.removeEventListener(type, resume);
      refresh();
    };
    for (const type of gestures) document.addEventListener(type, resume, { passive: true });
  };

  class KohiFilm extends HTMLElement {
    static observedAttributes = ['data-film', 'data-rest'];

    #near = false;
    #visible = false;
    #loaded = false;
    #observers = [];
    #abort = null;

    connectedCallback() {
      this.#abort = new AbortController();
      films.add(this);
      const watch = (margin, change) => {
        const observer = new IntersectionObserver((entries) => {
          change(entries[entries.length - 1].isIntersecting);
          this.update();
        }, { rootMargin: margin });
        observer.observe(this);
        this.#observers.push(observer);
      };
      watch('25% 0px', (value) => { this.#near = value; });
      watch('0px', (value) => { this.#visible = value; });
      this.#prepare();
      label();
    }

    disconnectedCallback() {
      films.delete(this);
      for (const observer of this.#observers.splice(0)) observer.disconnect();
      this.#abort.abort();
      this.#video?.pause();
      this.#near = false;
      this.#visible = false;
      label();
    }

    attributeChangedCallback(name, before, after) {
      if (!this.isConnected || before === after) return;
      if (name === 'data-rest') { this.update(); return; }
      /* Another film took this place, as when the product variant changes. */
      if (before !== null) queueMicrotask(() => this.#restart());
    }

    get #video() { return this.querySelector('video'); }
    get #frame() { return this.querySelector('iframe'); }

    #restart() {
      if (!this.isConnected) return;
      this.#abort.abort();
      this.#abort = new AbortController();
      this.classList.remove('is-live', 'is-closing');
      const video = this.#video;
      if (video?.hasAttribute('src')) {
        video.removeAttribute('src');
        video.load();
      }
      this.#loaded = false;
      this.#prepare();
      this.update();
    }

    #prepare() {
      const options = { signal: this.#abort.signal };
      const video = this.#video;
      if (!video) {
        if (this.#frame) window.addEventListener('message', (event) => this.#hear(event), options);
        return;
      }
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.loop = true;
      video.controls = false;
      if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
        const next = (now, data) => {
          if (options.signal.aborted) return;
          this.#show(video, data.mediaTime);
          video.requestVideoFrameCallback(next);
        };
        video.requestVideoFrameCallback(next);
      } else {
        video.addEventListener('timeupdate', () => this.#show(video, video.currentTime), options);
      }
    }

    /* The smallest file that covers the film on this screen. A phone tries the stream first, which adapts to its connection; the rest are fallbacks. */
    #load() {
      this.#loaded = true;
      const video = this.#video;
      if (!video) {
        const frame = this.#frame;
        if (!frame) return;
        frame.addEventListener('load', () => this.#greet(), { signal: this.#abort.signal });
        frame.src = frame.dataset.src;
        return;
      }
      const ratio = parseFloat(getComputedStyle(this).getPropertyValue('--film-ratio')) || 0;
      const needed = Math.max(this.clientWidth, this.clientHeight * ratio) * (innerWidth < 750 ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      const files = [...video.querySelectorAll('source[data-src]')]
        .filter((file) => video.canPlayType(file.type) !== '')
        .map((file) => ({ url: file.dataset.src, width: Number(file.dataset.width) || 0, stream: !file.type.startsWith('video/') }));
      const enough = files.filter((file) => file.width >= needed).sort((a, b) => a.width - b.width);
      const smaller = files.filter((file) => file.width < needed).sort((a, b) => b.width - a.width);
      const queue = [...enough, ...smaller].sort((a, b) => (innerWidth < 750 ? b.stream - a.stream : a.stream - b.stream));
      const next = () => {
        const file = queue.shift();
        if (!file) return;
        video.preload = 'auto';
        video.src = file.url;
        this.update();
      };
      video.addEventListener('error', next, { signal: this.#abort.signal });
      next();
    }

    update() {
      const active = moving() && !document.hidden && !this.hasAttribute('data-rest');
      /* On a phone the page comes first and the film after it: it is the heaviest file by far. */
      if (active && this.#near && !this.#loaded) {
        if (innerWidth >= 750 || document.readyState === 'complete') this.#load();
        else window.addEventListener('load', () => setTimeout(() => this.update(), 1200), { once: true, signal: this.#abort.signal });
      }
      const video = this.#video;
      if (!video) {
        if (this.#loaded) this.#command(active && this.#visible);
        return;
      }
      if (active && this.#visible) {
        if (video.paused && video.hasAttribute('src')) {
          video.play().catch((error) => { if (error.name === 'NotAllowedError') waitForGesture(); });
        }
      } else if (!video.paused) {
        video.pause();
      }
    }

    /* The still is frame 0: the end dissolves into it and the next pass begins on the same picture. */
    #show(video, time) {
      if (video.paused) return;
      this.classList.add('is-live');
      if (!this.hasAttribute('data-blend')) return;
      const closing = this.classList.contains('is-closing');
      if (!closing && video.duration > 4 && video.duration - time < FADE) {
        this.classList.add('is-closing');
      } else if (closing && time < video.duration / 2) {
        this.classList.add('is-cut');
        this.classList.remove('is-closing');
        void video.offsetWidth;
        this.classList.remove('is-cut');
      }
    }

    /* YouTube and Vimeo: the player stays behind the still until it is really playing. */
    #post(message) { this.#frame?.contentWindow?.postMessage(JSON.stringify(message), new URL(this.#frame.dataset.src).origin); }

    #greet() {
      if (this.#frame.dataset.host === 'youtube') this.#post({ event: 'listening' });
      else this.#post({ method: 'addEventListener', value: 'play' });
      this.update();
    }

    #command(play) {
      if (this.#frame.dataset.host === 'youtube') this.#post({ event: 'command', func: play ? 'playVideo' : 'pauseVideo', args: '' });
      else this.#post({ method: play ? 'play' : 'pause' });
    }

    #hear(event) {
      const frame = this.#frame;
      if (!frame?.contentWindow || event.source !== frame.contentWindow) return;
      let data = event.data;
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch (error) { return; }
      }
      if (data?.event === 'ready') this.#greet();
      if (data?.event === 'play' || data?.info?.playerState === 1 || (data?.event === 'onStateChange' && data.info === 1)) this.classList.add('is-live');
    }
  }

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest('button[data-kc-motion]')) return;
    choice = moving() ? 'pause' : 'play';
    try { localStorage.setItem(KEY, choice); } catch (error) { /* The choice lasts for this page only. */ }
    refresh();
  });
  reduced.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('shopify:section:load', label);

  customElements.define('kohi-film', KohiFilm);
  label();
})();
