// One file with everything, photos included.
import { t } from './i18n.js';
import { getAll, replaceAll, testing } from './db.js';
import { STATUSES } from './steps.js';
import { h, ask, toast } from './ui.js';
import { attempt, today } from './core.js';

const WEEK = 7 * 24 * 60 * 60 * 1000;
const KEY = testing ? 'test-lastBackup' : 'lastBackup';

export const makeBackup = async () => JSON.stringify({
  app: 'car-profit', version: 1, made: new Date().toISOString(), cars: await getAll('cars'), contacts: await getAll('contacts'), settings: await getAll('settings'),
});

const isText = (x) => typeof x === 'string';
const isMoney = (x) => x == null || (Number.isFinite(x) && x >= 0);
const isDate = (x) => x == null || x === '' || /^\d{4}-\d\d-\d\d$/.test(x);
const isList = (x, ok) => x == null || (Array.isArray(x) && x.every((i) => i && isText(i.id) && ok(i)));
const goodCar = (c) => c && isText(c.id) && isText(c.name) && STATUSES.includes(c.status) && Number.isFinite(c.created)
  && (!c.link || isText(c.link)) && (!c.photo || (isText(c.photo) && c.photo.startsWith('data:image/')))
  && isMoney(c.paid) && isDate(c.bought) && isDate(c.auctionDate) && Object.values(c.price ?? {}).every(isMoney)
  && isList(c.costs, (x) => isText(x.type) && isMoney(x.amount)) && isList(c.parts, (x) => isText(x.key) || isText(x.name))
  && (c.status !== 'sold' || (c.sale && Number.isFinite(c.sale.price) && isMoney(c.sale.fees) && /^\d{4}-\d\d-\d\d$/.test(c.sale.date)))
  && (['watching', 'lost'].includes(c.status) || c.paid != null);
const goodContact = (c) => c && isText(c.id) && isText(c.name) && isText(c.phone) && isText(c.type);

// Gives { cars, contacts }, or null when the file is not a good backup.
export function readBackup(text) {
  try {
    const { app, version, cars, contacts, settings } = JSON.parse(text);
    if (app !== 'car-profit' || version !== 1 || !cars.every(goodCar) || !contacts.every(goodContact)) return null;
    if (settings && !settings.every((s) => s && isText(s.id) && isText(s.value))) return null;
    return { cars, contacts, ...(settings && { settings }) };
  } catch {
    return null;
  }
}

// Due a week after the last backup, or a week after the first car if there never was one.
export function backupDue(cars, last, now = Date.now()) {
  return cars.length > 0 && now - (last || Math.min(...cars.map((c) => c.created))) >= WEEK;
}
export const lastBackup = () => Number(localStorage.getItem(KEY)) || 0;

export async function saveBackup() {
  let file;
  if (!await attempt(async () => {
    file = new File([await makeBackup()], `car-profit-${today()}.json`, { type: 'application/json' });
  })) return false;
  let shared = false;
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ files: [file] }); // iPhone: "Save to Files" or send it to someone
      shared = true;
    } catch (err) {
      if (err.name === 'AbortError') return false; // he closed the share box
    }
  }
  if (!shared) {
    const url = URL.createObjectURL(file);
    const a = h('a', { href: url, download: file.name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  localStorage.setItem(KEY, Date.now());
  toast(t('backupDone'), true);
  return true;
}

export function backupSection(onRestored) {
  const pick = h('input', {
    type: 'file', accept: '.json,application/json,application/octet-stream,text/plain',
    onchange: async () => {
      const file = pick.files[0];
      pick.value = '';
      if (!file) return;
      const data = readBackup(await file.text().catch(() => ''));
      if (!data) return toast(t('badBackup'));
      const now = await getAll('cars');
      const question = t('restoreAsk').replace('{new}', data.cars.length).replace('{now}', now.length);
      if (!await ask(question, t('yesRestore'))) return;
      if (await attempt(() => replaceAll(data))) {
        toast(t('restored'), true);
        onRestored();
      }
    },
  });
  const last = lastBackup();
  return h('section', { class: 'card' },
    h('h3', {}, t('backupTitle')),
    last ? h('p', { class: 'hint calm' }, t('lastBackup') + ' ', h('bdi', { dir: 'ltr' }, new Date(last).toLocaleDateString('en-GB'))) : null,
    h('button', { class: 'btn', onclick: async () => { if (await saveBackup()) onRestored(); } }, t('backup')),
    h('label', { class: 'btn light' }, t('restore'), pick));
}
