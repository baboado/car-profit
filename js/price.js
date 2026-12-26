// "His price" while watching, and the "I won it" screen.
import { t } from './i18n.js';
import { getOne } from './db.js';
import { readMoney, showMoney, bids, totalSpent } from './money.js';
import { markWon, auctionCost } from './steps.js';
import { h } from './ui.js';
import { go, money, save, backTo, today, goodDate } from './core.js';

const plain = (n) => (n == null || Number.isNaN(n) ? '' : showMoney(n).slice(1));

export function moneyField(label, value, onChange) {
  const note = h('span', { class: 'note', hidden: true }, t('numbersOnly'));
  const input = h('input', {
    value: plain(value), dir: 'ltr', inputmode: 'decimal', autocomplete: 'off', enterkeyhint: 'next', placeholder: '0', maxlength: 13,
    oninput: () => {
      const n = readMoney(input.value);
      if (!Number.isNaN(n)) note.hidden = true;
      onChange(n);
    },
    // Leaving the box tidies the number, so he can see how it was read.
    onblur: () => {
      const n = readMoney(input.value);
      note.hidden = !Number.isNaN(n);
      if (!Number.isNaN(n)) input.value = plain(n);
    },
    onkeydown: (e) => {
      if (e.key !== 'Enter') return;
      const all = [...document.querySelectorAll('main .cash input')];
      const next = all[all.indexOf(input) + 1];
      if (next) next.focus(); else input.blur();
    },
  });
  return h('label', { class: 'field' }, label, h('span', { class: 'cash', dir: 'ltr' }, h('b', { 'aria-hidden': 'true' }, '$'), input), note);
}

export function priceSection(car) {
  const price = { ...car.price };
  const safe = h('strong');
  const highest = h('strong');
  const missing = h('p', { class: 'hint' });
  const order = h('p', { class: 'note', hidden: true }, t('highBelowLow'));

  const showBid = (el, amount) => {
    const text = amount == null ? '—' : amount <= 0 ? t('dontBuy') : showMoney(amount);
    el.textContent = text;
    el.dir = amount > 0 ? 'ltr' : 'auto';
    el.parentElement.classList.toggle('no', amount != null && amount <= 0);
  };
  const update = () => {
    const result = bids(price);
    showBid(safe, result.safe);
    showBid(highest, result.highest);
    // Longer numbers get smaller, so they always fit. Both bids keep the same size.
    const letters = Math.max(safe.textContent.length, highest.textContent.length);
    [safe, highest].forEach((el) => el.style.setProperty('--letters', letters));
    missing.hidden = !result.missing.length || (result.safe == null && result.highest == null);
    missing.textContent = t('notFilled') + ' ' + result.missing.map(t).join(t('comma'));
    order.hidden = !(price.high < price.low && price.high != null);
  };
  const field = (key) => moneyField(t(key), price[key], (n) => {
    price[key] = n;
    update();
    // Something unreadable is saved as empty, never as a wrong number.
    car.price = Object.fromEntries(Object.entries(price).map(([k, v]) => [k, Number.isNaN(v) ? null : v]));
    save({ ...car });
  });

  const box = [
    h('div', { class: 'bids', 'aria-live': 'polite' },
      h('div', { class: 'bid' }, t('safeBid'), safe),
      h('div', { class: 'bid high' }, t('highestBid'), highest)),
    missing,
    h('section', { class: 'card' }, h('h3', {}, t('salePrice')), h('div', { class: 'pair' }, field('low'), field('high')), order),
    h('section', { class: 'card' }, h('h3', {}, t('allCosts')),
      h('div', { class: 'pair' }, field('repair'), field('auction'), field('transport'), field('selling'))),
    h('section', { class: 'card' }, h('h3', {}, t('profit')), field('profit')),
  ];
  // The section title already names this one.
  box.at(-1).querySelector('label').firstChild.remove();
  box.at(-1).querySelector('input').setAttribute('aria-label', t('profit'));
  update();
  return box;
}

export async function wonPage(id) {
  const car = await getOne('cars', id);
  if (!car) return go('cars');
  const already = car.paid != null;
  let paid = car.paid ?? null;
  let fees = already ? auctionCost(car, 'won-fees') : car.price?.auction ?? null;
  let transport = already ? auctionCost(car, 'won-transport') : car.price?.transport ?? null;

  let changed = false;
  const date = h('input', { type: 'date', value: car.bought || today(), min: '2000-01-01', max: today(), oninput: () => { changed = true; } });
  const tooMuch = h('p', { class: 'hint', hidden: true }, t('paidTooMuch'));
  const top = bids(car.price ?? {}).highest;
  const total = h('strong');
  const needPaid = h('p', { class: 'note', hidden: true }, t('needPaid'));
  const update = () => {
    const bad = [paid, fees, transport].some(Number.isNaN);
    total.replaceChildren(paid == null || bad ? '—' : money(totalSpent(markWon(car, paid, fees, transport))));
    if (paid != null) needPaid.hidden = true;
    tooMuch.hidden = !(top !== null && paid > top);
  };
  const paidField = moneyField(t('paid'), paid, (n) => { paid = n; changed = true; update(); });
  const onSave = async () => {
    if (paid == null) {
      needPaid.hidden = false;
      paidField.querySelector('input').focus();
    } else if ([paid, fees, transport].some(Number.isNaN)) {
      document.querySelector('main .field .note:not([hidden])')?.scrollIntoView({ block: 'center' });
    } else if (await save({ ...markWon(car, paid, fees, transport), bought: goodDate(date.value) ? date.value : car.bought || today() })) go('car/' + id);
  };
  update();
  return {
    title: t(already ? 'paid' : 'wonIt'),
    onBack: backTo('car/' + id, () => changed),
    hideTabs: true,
    body: [
      h('h2', {}, h('bdi', {}, car.name)),
      paidField, needPaid, tooMuch,
      moneyField(t('auction'), fees, (n) => { fees = n; changed = true; update(); }),
      moneyField(t('transport'), transport, (n) => { transport = n; changed = true; update(); }),
      h('label', { class: 'field' }, t('boughtOn'), date),
      h('div', { class: 'total' }, t('totalSpent'), total),
      h('button', { class: 'btn', onclick: onSave }, t('done')),
    ],
  };
}

// His guess, still there to look at or fix after he bought the car.
export async function pricesPage(id) {
  const car = await getOne('cars', id);
  if (!car) return go('cars');
  return { title: t('yourGuess'), onBack: () => go('car/' + id), body: priceSection(car) };
}
