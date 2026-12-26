import { t } from './i18n.js';

// Builds an element. Text is always added as text, never as HTML.
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

const paths = {
  cars: '<path d="M3 16v-4l2-1 2-5h10l2 5 2 1v4zM5 11h14"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
  contacts: '<path d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/>',
  chat: '<path d="M4 20l1.300-4A8 8 0 1 1 8 18.800z"/><path d="M8.500 11h7M8.500 14h4"/>',
  money: '<rect x="2.500" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.800"/><path d="M6 12h.01M18 12h.01"/>',
};

export function icon(name) {
  const box = document.createElement('template');
  box.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
  return box.content.firstChild;
}

export function ask(question, yesText) {
  return new Promise((resolve) => {
    const finish = (answer) => { box.remove(); resolve(answer); };
    const box = h('dialog', { oncancel: () => finish(false) },
      h('p', {}, question),
      h('button', { class: 'btn light', onclick: () => finish(false) }, t('no')),
      h('button', { class: 'btn danger full', onclick: () => finish(true) }, yesText));
    document.body.append(box);
    box.showModal();
  });
}

let timer;
export function toast(text, good = false) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.toggle('good', good);
  el.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('show'), 4000);
}
