// The list of cars, one car, and the add/edit form.
import { t } from './i18n.js';
import { getAll, getOne, remove, newId, testing } from './db.js';
import { cleanLink, readShared, sameCar } from './link.js';
import { shrinkPhoto } from './photo.js';
import { h, icon, ask, toast } from './ui.js';
import { bids, profit, totalSpent, daysBetween } from './money.js';
import { go, chip, money, save, attempt, today } from './core.js';
import { canStepBack, stepBack } from './steps.js';
import { priceSection } from './price.js';
import { costsSection, soldSection } from './costs.js';
import { backupDue, lastBackup, saveBackup } from './backup.js';
import { installBanner } from './install.js';

// The one number that matters most at each step.
function keyNumber(car) {
  const made = profit(car);
  const safe = car.status === 'watching' ? bids(car.price ?? {}).safe : null;
  const [label, value, look] = made !== null ? [made < 0 ? 'lossWord' : 'profitWord', made, made < 0 ? 'red' : 'green']
    : safe !== null ? ['safeBid', safe, safe > 0 ? '' : 'red']
      : car.paid != null ? ['totalSpent', totalSpent(car), ''] : [];
  if (!label) return null;
  return h('div', { class: 'key ' + look }, t(label), ' ', h('b', {}, label === 'safeBid' && safe <= 0 ? t('dontBuy') : money(value)));
}

function auctionDay(car) {
  if (car.status !== 'watching' || !car.auctionDate) return null;
  const days = daysBetween(car.auctionDate, today()) * -1;
  const when = days < 0 ? t('auctionOver') : days === 0 ? t('today') : days === 1 ? t('tomorrow') : car.auctionDate.split('-').reverse().join('/');
  return h('div', { class: 'key' + (days === 0 || days === 1 ? ' soon' : '') }, t('auctionDay'), ' ', h('b', {}, h('bdi', {}, when)));
}

// Cars going to auction soonest come first, finished cars last.
function order(a, b) {
  const group = (car) => (['sold', 'lost'].includes(car.status) ? 2 : car.status === 'watching' && car.auctionDate >= today() ? 0 : 1);
  return group(a) - group(b) || (group(a) === 0 ? a.auctionDate.localeCompare(b.auctionDate) : 0) || b.created - a.created;
}

export async function carsPage(render) {
  const cars = (await getAll('cars')).sort(order);
  const cards = cars.map((car) =>
    h('a', { class: 'car', href: '#/car/' + car.id },
      car.photo ? h('img', { src: car.photo, alt: '', loading: 'lazy', decoding: 'async' }) : h('div', { class: 'nophoto' }, icon('cars')),
      h('div', {}, h('div', { class: 'name' }, h('bdi', {}, car.name)), chip(car.status), auctionDay(car), keyNumber(car))));
  const search = h('input', {
    class: 'search', type: 'search', dir: 'auto', placeholder: t('search'), 'aria-label': t('search'), autocomplete: 'off',
    oninput: () => {
      const word = search.value.trim().toLowerCase();
      cards.forEach((card, i) => { card.hidden = !cars[i].name.toLowerCase().includes(word); });
    },
  });
  return {
    title: t('app'),
    body: [
      installBanner(),
      !testing && backupDue(cars, lastBackup()) && h('section', { class: 'tip' }, h('b', {}, t('backupTime')),
        h('button', { class: 'btn', onclick: async () => { if (await saveBackup()) render(); } }, t('backup'))),
      h('a', { class: 'btn', href: '#/new' }, '+ ' + t('addCar')),
      h('a', { class: 'btn light', href: '#/find' }, icon('search'), t('findCars')),
      cars.length > 8 && search,
      ...(cars.length ? cards : [h('div', { class: 'empty' }, icon('cars'), t('noCars'))]),
    ],
  };
}

// Five small bars that show how far the car has come.
function track(status) {
  const steps = ['watching', 'won', 'fixing', 'forSale', 'sold'];
  return h('div', { class: 'track', 'aria-hidden': 'true' }, ...steps.map((_, i) => h('i', { class: i <= steps.indexOf(status) && 'on' })));
}

export async function carPage(id, render) {
  const car = await getOne('cars', id);
  if (!car) return go('cars');
  const link = cleanLink(car.link);
  const onDelete = async () => {
    if (!await ask(t('sure'), t('yesDelete'))) return;
    if (await attempt(() => remove('cars', id))) go('cars');
  };
  const moveTo = async (changed) => { if (await save(changed)) render(); };
  const onStepBack = async () => {
    // Going back from Won or Sold removes what he typed there, so ask first.
    const question = { won: 'undoWon', sold: 'undoSold' }[car.status];
    if (question && !await ask(t(question), t('yesUndo'))) return;
    moveTo(stepBack(car));
  };
  const next = { won: ['fixing', 'startFixing'], fixing: ['forSale', 'putForSale'] }[car.status];
  const owned = !['watching', 'lost'].includes(car.status);
  return {
    title: t('cars'),
    onBack: () => go('cars'),
    body: [
      car.photo && h('img', { class: 'photo', src: car.photo, alt: '' }),
      h('h2', {}, h('bdi', {}, car.name)),
      h('div', { class: 'where' }, chip(car.status), auctionDay(car)),
      car.status !== 'lost' && track(car.status),
      ...(car.status === 'watching' ? priceSection(car) : []),
      car.status === 'watching' && h('a', { class: 'btn', href: '#/won/' + id }, t('wonIt')),
      car.status === 'watching' && h('button', { class: 'btn light', onclick: () => moveTo({ ...car, status: 'lost' }) }, t('lostIt')),
      ...(car.status === 'sold' ? soldSection(car) : []),
      car.status === 'forSale' && h('a', { class: 'btn', href: '#/sell/' + id }, t('sellIt')),
      car.status !== 'lost' && h('a', { class: 'btn light', href: '#/parts/' + id }, t('parts') + (car.parts?.length ? ` (${car.parts.length})` : '')),
      owned && costsSection(car),
      next && h('button', { class: 'btn', onclick: () => moveTo({ ...car, status: next[0] }) }, t(next[1])),
      next && h('a', { class: 'btn light', href: '#/sell/' + id }, t('sellIt')),
      h('hr'),
      h('div', { class: 'more' },
        link && h('a', { class: 'btn light', href: link, target: '_blank', rel: 'noopener noreferrer' }, t('openIaai')),
        owned && h('a', { class: 'btn light', href: '#/prices/' + id }, t('yourGuess')),
        h('a', { class: 'btn light', href: '#/edit/' + id }, t('editCar')),
        canStepBack(car) && h('button', { class: 'btn light', onclick: onStepBack }, t('stepBack')),
        h('button', { class: 'btn danger', onclick: onDelete }, t('del'))),
    ],
  };
}

// Text shared from another app (Android), waiting to fill in a new car.
let shared = null;
export const shareIn = (text) => { shared = text; };

export async function formPage(id) {
  const car = id ? await getOne('cars', id) : { id: newId(), name: '', link: '', photo: '', status: 'watching', created: Date.now() };
  if (!car) return go('cars');
  let savedName = car.name;
  const others = (await getAll('cars')).filter((c) => c.id !== car.id);

  // Saves on every change, as soon as the car has a name.
  const changed = () => {
    if (name.value.trim()) savedName = name.value.trim();
    needName.hidden = true;
    badLink.hidden = !link.value.trim() || !!cleanLink(link.value);
    car.name = savedName;
    car.link = link.value.trim();
    car.auctionDate = date.value;
    haveIt.hidden = !others.some((c) => sameCar(c.link, car.link));
    return savedName ? save({ ...car }) : Promise.resolve(false);
  };
  // Fills the link, and the name too if the text has one and he has not typed any.
  const fillFrom = (text) => {
    const found = readShared(text);
    if (!found.link) return toast(t('noLink'));
    link.value = found.link;
    if (!name.value.trim() && found.name) name.value = found.name;
    changed();
  };
  const onPaste = async () => {
    try {
      fillFrom(await navigator.clipboard.readText());
    } catch {
      link.focus(); // the phone said no, so he can paste by hand
    }
  };
  const leave = () => go(savedName ? 'car/' + car.id : 'cars');
  const onDone = async () => {
    if (!name.value.trim()) {
      needName.hidden = false;
      name.focus();
    } else if (await changed()) leave();
  };
  const onBack = async () => {
    if (savedName ? await changed() : (!car.link && !car.photo) || await ask(t('leave'), t('yesLeave'))) leave();
  };
  const onPhoto = async () => {
    const file = file_.files[0];
    file_.value = '';
    if (!file) return;
    try {
      car.photo = await shrinkPhoto(file);
    } catch (err) {
      console.error(err);
      return toast(t('badPhoto'));
    }
    drawPhoto();
    changed();
  };
  const onRemovePhoto = async () => {
    if (!await ask(t('sure'), t('yesDelete'))) return;
    car.photo = '';
    drawPhoto();
    changed();
  };
  const drawPhoto = () => {
    photo.hidden = removeBtn.hidden = !car.photo;
    if (car.photo) photo.src = car.photo;
    photoText.textContent = t(car.photo ? 'changePhoto' : 'addPhoto');
  };

  const name = h('input', { value: car.name, dir: 'auto', autocomplete: 'off', placeholder: '2021 Toyota Camry', oninput: changed });
  const link = h('input', { value: car.link, dir: 'ltr', inputmode: 'url', autocomplete: 'off', autocapitalize: 'off', oninput: changed });
  const date = h('input', { type: 'date', value: car.auctionDate ?? '', oninput: changed });
  const haveIt = h('p', { class: 'hint', hidden: !others.some((c) => sameCar(c.link, car.link)) }, t('haveIt'));
  const needName = h('p', { class: 'note', hidden: true }, t('needName'));
  const badLink = h('p', { class: 'note', hidden: !car.link || !!cleanLink(car.link) }, t('badLink'));
  const file_ = h('input', { type: 'file', accept: 'image/*', onchange: onPhoto });
  const photoText = h('span');
  const photo = h('img', { class: 'photo', alt: '' });
  const removeBtn = h('button', { class: 'btn danger', onclick: onRemovePhoto }, t('removePhoto'));
  drawPhoto();
  if (!id && shared) {
    fillFrom(shared);
    shared = null;
  }

  return {
    title: t(id ? 'edit' : 'addCar'),
    onBack,
    hideTabs: true,
    body: [
      h('label', { class: 'field' }, t('link'), link), badLink, haveIt,
      navigator.clipboard?.readText && h('button', { class: 'btn light', onclick: onPaste }, t('pasteLink')),
      h('label', { class: 'field' }, t('carName'), name), needName,
      car.status === 'watching' && h('label', { class: 'field' }, t('auctionDay'), date),
      photo,
      h('label', { class: 'btn light' }, photoText, file_),
      removeBtn,
      h('div', { class: 'gap' }),
      h('button', { class: 'btn', onclick: onDone }, t('done')),
    ],
  };
}
