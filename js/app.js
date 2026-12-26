// Starts the app and shows the right screen for the address (#/cars, #/car/ID, ...).
import { t, applyLang, switchLang } from './i18n.js';
import { h, icon } from './ui.js';
import { carsPage, carPage, formPage, shareIn } from './cars.js';
import { findPage } from './find.js';
import { wonPage, pricesPage } from './price.js';
import { partsPage } from './parts.js';
import { costPage, sellPage } from './costs.js';
import { contactsPage, contactPage } from './contacts.js';
import { moneyPage } from './moneytab.js';

const $ = (id) => document.getElementById(id);
const pages = {
  car: (id) => carPage(id, render), new: () => formPage(), edit: formPage, find: findPage, prices: pricesPage, won: wonPage,
  parts: partsPage, cost: costPage, sell: sellPage,
  contacts: contactsPage, contact: contactPage, money: () => moneyPage(render),
};

function drawTop({ title, onBack, hideTabs }) {
  const canSwitch = !hideTabs; // not while he is typing something
  $('top').replaceChildren(...[
    onBack && h('button', { onclick: onBack }, t('back')),
    h('h1', {}, title),
    canSwitch && h('button', { onclick: () => { switchLang(); render(); } }, t('otherLang')),
  ].filter(Boolean));
}

function drawTabs(current) {
  $('tabs').replaceChildren(...['cars', 'contacts', 'money'].map((tab) =>
    h('a', { href: '#/' + tab, 'aria-current': tab === current && 'page' }, icon(tab), t(tab))));
}

let drawing = 0;
async function render() {
  const mine = ++drawing;
  const [page, ...ids] = location.hash.replace(/^#\/?/, '').split('/');
  let view;
  try {
    view = await (Object.hasOwn(pages, page) ? pages[page](...ids) : carsPage(render));
  } catch (err) {
    console.error(err);
    view = { title: t('app'), body: [h('p', { class: 'empty' }, t('openFailed'))] };
  }
  if (!view || mine !== drawing) return;
  // Leaving a page answers any open question with "No".
  document.querySelectorAll('dialog').forEach((box) => box.dispatchEvent(new Event('cancel')));
  drawTop(view);
  drawTabs(page === 'money' ? 'money' : page.startsWith('contact') ? 'contacts' : 'cars');
  $('tabs').hidden = !!view.hideTabs;
  $('main').replaceChildren(...view.body.filter(Boolean));
  scrollTo(0, 0);
}

applyLang();
addEventListener('hashchange', render);
// Android can share a car from IAAI straight into the app (see manifest.webmanifest).
const sent = new URLSearchParams(location.search);
const sentText = ['title', 'text', 'url'].map((k) => sent.get(k)).filter(Boolean).join('\n');
if (sentText) {
  shareIn(sentText);
  history.replaceState(null, '', location.pathname + (sent.has('test') ? '?test' : '') + '#/new');
}
render();
navigator.storage?.persist?.(); // asks the phone not to clear the data

// Works without internet. Off on this Mac (unless ?sw) so changes show at once.
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
if ('serviceWorker' in navigator && (!local || location.search.includes('sw'))) {
  navigator.serviceWorker.register('sw.js').catch(console.error);
}
