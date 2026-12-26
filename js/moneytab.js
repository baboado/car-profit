import { t } from './i18n.js';
import { getAll } from './db.js';
import { summary, totalSpent, profit } from './money.js';
import { h } from './ui.js';
import { money, bigMoney, today } from './core.js';
import { fillProfit } from './costs.js';
import { backupSection } from './backup.js';

export async function moneyPage(render) {
  const cars = await getAll('cars');
  const year = today().slice(0, 4);
  const { years, unsold, inCars } = summary(cars);
  const sold = cars.filter((c) => profit(c) !== null && c.sale.date.startsWith(year)).sort((a, b) => b.sale.date.localeCompare(a.sale.date));
  const older = Object.keys(years).filter((y) => y !== year).sort().reverse();
  const list = (items, amount) => items.map((c) =>
    h('a', { class: 'row tap', href: '#/car/' + c.id }, h('bdi', {}, c.name), amount(c)));
  const signed = (n) => h('b', { class: n < 0 ? 'red' : 'green' }, money(n));

  const top = fillProfit(h('div', { class: 'profit big' }), years[year] ?? 0);
  top.firstChild.replaceWith(`${t(years[year] < 0 ? 'yearLoss' : 'yearProfit')} ${year}`);
  return {
    title: t('money'),
    body: [
      top,
      sold.length > 0 && h('section', { class: 'card' }, h('h3', {}, t('sold')), ...list(sold, (c) => signed(profit(c)))),
      h('section', { class: 'card' },
        h('h3', {}, t('inCars')),
        h('div', { class: 'huge' }, bigMoney(inCars, 'span')),
        ...list(unsold, (c) => h('span', {}, money(totalSpent(c))))),
      older.length > 0 && h('section', { class: 'card' }, h('h3', {}, t('olderYears')),
        ...older.map((y) => h('div', { class: 'row' }, h('bdi', {}, y), signed(years[y])))),
      backupSection(render),
    ],
  };
}
