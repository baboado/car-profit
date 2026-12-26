// Small helpers every screen shares.
import { t } from './i18n.js';
import { put } from './db.js';
import { showMoney } from './money.js';
import { h, ask, toast } from './ui.js';

export const go = (path) => location.replace(location.href.split('#')[0] + '#/' + path);
export const chip = (status) => h('span', { class: 'chip ' + status }, t(status));
export const money = (n) => h('bdi', { dir: 'ltr' }, showMoney(n));
// A very big number. It gets smaller when it is long, so it always fits (see .fit in style.css).
export function bigMoney(n, tag = 'strong') {
  const text = n == null ? '—' : showMoney(n);
  const el = h(tag, { class: 'fit', dir: 'ltr' }, text);
  el.style.setProperty('--letters', text.length);
  return el;
}

// Runs something that changes saved data. Says so if it fails.
export async function attempt(action) {
  try {
    await action();
    return true;
  } catch (err) {
    console.error(err);
    toast(t('saveFailed'));
    return false;
  }
}
export const save = (car) => attempt(() => put('cars', car));

// The Back button on screens that save with "Done": asks first if he typed something.
export const backTo = (path, isChanged) => async () => {
  if (!isChanged() || await ask(t('leave'), t('yesLeave'))) go(path);
};

// Today on his phone's clock, as 2026-12-26.
export function today() {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

export const goodDate = (value) => /^\d{4}-\d\d-\d\d$/.test(value) && value >= '2000-01-01' && value <= today();
