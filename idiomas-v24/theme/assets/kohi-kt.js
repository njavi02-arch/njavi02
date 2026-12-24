/*
 * Texts that the shop's scripts write after the page has loaded, in the visitor's language.
 * The server already sends the page translated (snippets/kohi-kt.liquid). This file is only loaded outside Spanish: it looks
 * up each new text in the dictionary of the language, with its numbers written as "#", and keeps the visitor in their language.
 */
(async () => {
const script = document.querySelector('script[data-kt-dic]');
const root = script.dataset.ktRoot;
const english = script.dataset.ktLang === 'en';
const ATTRIBUTES = ['alt', 'aria-label', 'placeholder', 'title', 'data-label'];
const NUMBER = /\d+(?:[.,/:]\d+)*/g;
const LETTERS = /[A-Za-zÀ-ž]{2}/;
const SPANISH = /[¿¡ñ]|(^| )(de|del|el|los|las|una|tu|para|con|que|al|la|tus|su|solo|cada|pagar|ti|Cada|sin|gratis)( |$)/;
const HIDDEN = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT', 'CODE']);

const { m: exact, r: patterns } = await (await fetch(script.dataset.ktDic)).json();
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rules = patterns.map(([from, to]) => [new RegExp(`^${from.split('{#}').map(escape).join('(.+?)')}$`), to]);

function find(text, depth = 0) {
  if (Object.hasOwn(exact, text)) return exact[text];
  if (depth > 2) return null;
  const edge = text.match(/^([\s:.,;·()/→←×+−–-]*)(.*?)([\s:.,;·()→*]*)$/s);
  if (edge && (edge[1] || edge[3]) && edge[2]) {
    const inner = find(edge[2], depth + 1);
    if (inner !== null) return edge[1] + inner + edge[3];
  }
  for (const [rule, to] of rules) {
    const hit = text.match(rule);
    if (hit) {
      const parts = hit.slice(1).map((part) => find(part, depth + 1) ?? part);
      /* A piece still in Spanish means that this pattern was not meant for this text. */
      if (parts.some((part, i) => part === hit[i + 1] && SPANISH.test(part))) continue;
      let i = 0;
      return to.replace(/\{#\}/g, () => parts[i++]);
    }
  }
  if (text.includes(' · ')) {
    const parts = text.split(' · ');
    const done = parts.map((part) => find(part, depth + 1));
    if (done.some((part) => part !== null)) return done.map((part, i) => part ?? parts[i]).join(' · ');
  }
  return null;
}

function translate(raw) {
  const text = raw.replace(/\s+/g, ' ').trim();
  if (!LETTERS.test(text)) return null;
  const numbers = text.match(NUMBER) || [];
  const found = find(text.replace(NUMBER, '#'));
  if (found === null) return null;
  let i = 0;
  const done = found.replace(/#/g, () => {
    const number = numbers[i++] ?? '';
    return english ? number.replace(/[.,]/g, (mark) => (mark === ',' ? '.' : ',')) : number;
  });
  return done === text ? null : raw.replace(raw.trim(), () => done);
}

const written = new WeakMap();
function text(node) {
  if (HIDDEN.has(node.parentNode?.nodeName) || written.get(node) === node.data) return;
  const done = translate(node.data);
  if (done === null) return;
  written.set(node, done);
  node.data = done;
}

function local(path) {
  if (root === '/' || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/cdn/')) return path;
  if (path === root || ['/', '?', '#'].some((next) => path.startsWith(root + next))) return path;
  return root + path;
}

function attributes(element) {
  for (const name of ATTRIBUTES) {
    const value = element.getAttribute(name);
    const done = value && translate(value);
    if (done) element.setAttribute(name, done);
  }
  const href = element.nodeName === 'A' && element.getAttribute('href');
  if (href && local(href) !== href) element.setAttribute('href', local(href));
}

function walk(start) {
  if (start.nodeType === Node.TEXT_NODE) return text(start);
  if (start.nodeType !== Node.ELEMENT_NODE && start.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return undefined;
  if (HIDDEN.has(start.nodeName)) return undefined;
  if (start.nodeType === Node.ELEMENT_NODE) attributes(start);
  const tree = document.createTreeWalker(start, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  while (tree.nextNode()) {
    if (tree.currentNode.nodeType === Node.TEXT_NODE) text(tree.currentNode);
    else attributes(tree.currentNode);
  }
  return undefined;
}

walk(document.body);
const title = document.querySelector('title');
if (title) walk(title);
const watcher = new MutationObserver((changes) => {
  for (const change of changes) {
    if (change.type === 'childList') change.addedNodes.forEach(walk);
    else if (change.type === 'characterData') text(change.target);
    else attributes(change.target);
  }
});
if (title) watcher.observe(title, { childList: true });
watcher.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATTRIBUTES, 'href'] });
})();
