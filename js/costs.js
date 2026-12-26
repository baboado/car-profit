// Costs, "Sell it" and the result after the sale.
import { t } from './i18n.js';
import { getOne, newId } from './db.js';
import { showMoney, totalSpent, profit, breakEven, repairSpent, daysOwned } from './money.js';
import { markSold, saveCost, removeCost } from './steps.js';
import { h, ask } from './ui.js';
import { go, money, bigMoney, save, backTo, today, goodDate } from './core.js';
import { moneyField } from './price.js';
import { partName } from './parts.js';

const TYPES = ['parts', 'labor', 'paint', 'transport', 'fees', 'other'];

const partOf = (car, costId) => car.parts?.find((p) => 'part-' + p.id === costId);
function costLabel(car, cost) {
  const part = partOf(car, cost.id);
  return part ? partName(part) : t(cost.id === 'won-fees' ? 'auction' : 'c_' + cost.type);
}

export function costsSection(car) {
  const row = (label, amount, href) => h('a', { class: 'row tap', href }, h('bdi', {}, label), money(amount));
  return h('section', { class: 'card' },
    row(t('paid'), car.paid, '#/won/' + car.id),
    ...(car.costs ?? []).map((c) => row(costLabel(car, c), c.amount, `#/cost/${car.id}/${c.id}`)),
    h('div', { class: 'total' }, t('totalSpent'), h('strong', {}, money(totalSpent(car)))),
    h('a', { class: 'btn light', href: '#/cost/' + car.id }, '+ ' + t('addCost')),
    ...facts(car));
}

// Small facts under the total.
function facts(car) {
  const guess = car.price?.repair;
  const spent = repairSpent(car);
  const days = daysOwned(car, today());
  return [
    car.status !== 'sold' && h('div', { class: 'row strong' }, t('dontSellBelow'), money(breakEven(car))),
    guess != null && h('div', { class: 'row' }, t('repairGuess'), money(guess)),
    guess != null && h('div', { class: 'row' }, t('repairSpent'), h('b', { class: spent > guess ? 'red' : '' }, money(spent))),
    days !== null && h('div', { class: 'row' }, t('daysOwned'), h('bdi', {}, String(days))),
  ];
}

export async function costPage(id, costId) {
  const car = await getOne('cars', id);
  if (!car || car.paid == null) return go('cars');
  const old = car.costs?.find((c) => c.id === costId);
  const part = partOf(car, costId ?? '');
  if (costId && !old && !part) return go('car/' + id);
  // Parts and auction costs already know what they are for.
  const fixed = part ? 'parts' : costId?.startsWith('won-') ? old.type : null;
  const back = part ? 'parts/' + id : 'car/' + id;
  let amount = old?.amount ?? null;
  let type = fixed ?? old?.type ?? null;

  const needAmount = h('p', { class: 'note', hidden: true }, t('needAmount'));
  const needType = h('p', { class: 'note', hidden: true }, t('needType'));
  const field = moneyField(t('amount'), amount, (n) => { amount = n; needAmount.hidden = true; });
  const buttons = TYPES.map((key) => h('button', {
    class: 'pick', 'aria-pressed': String(key === type),
    onclick: () => {
      type = key;
      needType.hidden = true;
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(TYPES[i] === key)));
    },
  }, t('c_' + key)));
  const onDone = async () => {
    needAmount.hidden = !(amount === null || amount === 0);
    needType.hidden = !!type;
    if (!amount) return field.querySelector('input').focus(); // empty, 0 or not a number
    if (!type) return;
    const cost = { ...old, id: costId ?? newId(), type, amount, date: old?.date ?? today() };
    if (await save(saveCost(car, cost))) go(back);
  };
  const onDelete = async () => {
    if (await ask(t('sure'), t('yesDelete')) && await save(removeCost(car, costId))) go(back);
  };
  return {
    title: t(part ? 'iBought' : old ? 'edit' : 'addCost'),
    onBack: backTo(back, () => amount !== (old?.amount ?? null) || type !== (fixed ?? old?.type ?? null)),
    hideTabs: true,
    body: [
      (part || fixed) && h('h2', {}, h('bdi', {}, part ? partName(part) : costLabel(car, old))),
      field, needAmount,
      !fixed && h('h3', {}, t('whatFor')),
      !fixed && h('div', { class: 'picks' }, ...buttons),
      needType,
      h('button', { class: 'btn', onclick: onDone }, t('done')),
      old && h('button', { class: 'btn danger', onclick: onDelete }, t('del')),
    ],
  };
}

export async function sellPage(id) {
  const car = await getOne('cars', id);
  if (!car || car.paid == null) return go('cars');
  let price = car.sale?.price ?? null;
  let fees = car.sale ? car.sale.fees : car.price?.selling ?? null;
  let changed = false;

  const result = h('div', { class: 'profit' });
  const needPrice = h('p', { class: 'note', hidden: true }, t('needSalePrice'));
  const needDate = h('p', { class: 'note', hidden: true }, t('needDate'));
  const date = h('input', { type: 'date', value: car.sale?.date ?? today(), min: '2000-01-01', max: today(), oninput: () => { changed = true; needDate.hidden = true; } });
  const update = () => {
    const ready = price != null && !Number.isNaN(price) && !Number.isNaN(fees);
    fillProfit(result, ready ? profit(markSold(car, price, fees, date.value)) : null);
    if (price != null) needPrice.hidden = true;
  };
  const priceField = moneyField(t('soldFor'), price, (n) => { price = n; changed = true; update(); });
  const feesField = moneyField(t('selling'), fees, (n) => { fees = n; changed = true; update(); });
  const onDone = async () => {
    needPrice.hidden = price != null;
    needDate.hidden = goodDate(date.value);
    if (price == null || Number.isNaN(price)) return priceField.querySelector('input').focus();
    if (Number.isNaN(fees)) return feesField.querySelector('input').focus();
    if (!needDate.hidden) return;
    if (await save(markSold(car, price, fees, date.value))) go('car/' + id);
  };
  update();
  return {
    title: t('sellIt'),
    onBack: backTo('car/' + id, () => changed),
    hideTabs: true,
    body: [
      h('h2', {}, h('bdi', {}, car.name)),
      priceField, needPrice, feesField,
      h('label', { class: 'field' }, t('date'), date), needDate,
      result,
      h('button', { class: 'btn', onclick: onDone }, t('done')),
    ],
  };
}

export function fillProfit(el, amount) {
  el.classList.toggle('loss', amount < 0);
  el.classList.toggle('none', amount == null);
  el.replaceChildren(t(amount < 0 ? 'lossWord' : 'profitWord'), bigMoney(amount));
  return el;
}

export function soldSection(car) {
  const { low, high } = car.price ?? {};
  const guess = [low, high].filter((n) => n != null);
  return [
    fillProfit(h('div', { class: 'profit' }), profit(car)),
    h('div', { class: 'compare' },
      h('div', {}, t('yourGuess'), h('strong', { dir: 'ltr' }, guess.length ? [...new Set(guess)].map(showMoney).join(' – ') : '—')),
      h('div', {}, t('soldFor'), h('strong', { dir: 'ltr' }, showMoney(car.sale.price)))),
    h('section', { class: 'card' },
      h('div', { class: 'row' }, t('selling'), money(car.sale.fees)),
      h('div', { class: 'row' }, t('date'), h('bdi', { dir: 'ltr' }, car.sale.date)),
      h('a', { class: 'btn light', href: '#/sell/' + car.id }, t('editSale'))),
  ];
}
