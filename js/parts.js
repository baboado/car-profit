// Damaged parts: pick from the list or type one, search eBay, mark as bought.
import { t, partWord } from './i18n.js';
import { getOne, newId } from './db.js';
import { ebayLink } from './link.js';
import { partCost, partCostId, removePart } from './steps.js';
import { h, ask } from './ui.js';
import { go, money, save } from './core.js';

const COMMON = ['bumper', 'headlight', 'hood', 'fender', 'grille', 'radiator', 'door', 'mirror'];
export const partName = (part) => (part.key ? partWord(part.key) : part.name);

export async function partsPage(id) {
  let car = await getOne('cars', id);
  if (!car) return go('cars');
  const owned = car.paid != null;
  const picks = h('div', { class: 'picks' });
  const list = h('div');
  const input = h('input', { dir: 'auto', autocomplete: 'off', enterkeyhint: 'done', 'aria-label': t('otherPart'), placeholder: t('otherPart') });

  const change = async (next) => {
    const old = car;
    car = next; // at once, so two quick taps both count
    draw();
    if (!await save(next)) {
      car = old;
      draw();
    }
  };
  const add = (part) => change({ ...car, parts: [...(car.parts ?? []), { id: newId(), ...part }] });
  const drop = async (part) => { if (await ask(t('sure'), t('yesDelete'))) change(removePart(car, part.id)); };

  const draw = () => {
    const parts = car.parts ?? [];
    picks.replaceChildren(...COMMON.map((key) => {
      const part = parts.find((p) => p.key === key);
      return h('button', { class: 'pick', 'aria-pressed': String(!!part), onclick: () => (part ? drop(part) : add({ key })) }, partWord(key));
    }));
    list.replaceChildren(...parts.map((part) => {
      const cost = partCost(car, part.id);
      const buy = `#/cost/${id}/${partCostId(part.id)}`;
      return h('section', { class: 'card part' },
        h('div', { class: 'row' }, h('h3', {}, h('bdi', {}, partName(part))), cost && h('span', { class: 'chip sold' }, t('bought'), ' ', money(cost.amount))),
        h('a', { class: 'btn' + (cost ? ' light' : ''), target: '_blank', rel: 'noopener noreferrer', href: ebayLink(car.name, part.key ? partWord(part.key, 'en') : part.name) }, t('findEbay')),
        h('div', { class: 'pair' },
          owned ? h('a', { class: 'btn light', href: buy }, t(cost ? 'editPrice' : 'iBought')) : null,
          h('button', { class: 'btn danger', onclick: () => drop(part) }, t('del'))));
    }));
  };
  draw();

  const onAdd = (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) return input.focus();
    input.value = '';
    add({ name });
  };
  return {
    title: t('parts'),
    onBack: () => go('car/' + id),
    body: [
      h('p', { class: 'tip' }, t('checkNumber')),
      h('h3', {}, t('tapDamaged')),
      picks,
      h('form', { class: 'addline', onsubmit: onAdd }, input, h('button', { class: 'btn' }, t('add'))),
      list,
    ],
  };
}
