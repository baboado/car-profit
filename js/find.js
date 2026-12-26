// "Find cars": opens IAAI's own search. The app never reads IAAI, he picks the cars himself.
import { t } from './i18n.js';
import { getOne, put } from './db.js';
import { iaaiSearch } from './link.js';
import { h } from './ui.js';
import { go, attempt } from './core.js';

export async function findPage() {
  const saved = await getOne('settings', 'wants');
  const wants = h('textarea', { rows: 5, dir: 'auto', oninput: () => attempt(() => put('settings', { id: 'wants', value: wants.value })) });
  wants.value = saved?.value ?? t('wantsDefault');
  const open = (word, look, link) => h('a', { class: 'btn ' + look, href: link, target: '_blank', rel: 'noopener noreferrer' }, t(word));
  return {
    title: t('findCars'),
    onBack: () => go('cars'),
    body: [
      h('section', { class: 'card' },
        h('h3', {}, t('openOnIaai')),
        open('rentalCars', '', iaaiSearch('InventoryTypes', 'Rental Vehicles')),
        open('clearCars', '', iaaiSearch('SaleDocument', 'Clear')),
        open('allCars', 'light', 'https://www.iaai.com/Search')),
      h('label', { class: 'field' }, t('wants'), wants),
      h('p', { class: 'tip' }, t('saveSearchTip')),
      h('a', { class: 'btn', href: '#/new' }, '+ ' + t('foundOne')),
    ],
  };
}
