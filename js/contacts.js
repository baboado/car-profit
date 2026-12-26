// People he works with. Starts empty, and only holds numbers he typed.
import { t } from './i18n.js';
import { getAll, getOne, put, remove, newId } from './db.js';
import { callLink, whatsappLink } from './link.js';
import { h, icon, ask } from './ui.js';
import { go, attempt } from './core.js';

const TYPES = ['transport', 'body', 'paint', 'parts', 'other'];

export async function contactsPage() {
  const all = await getAll('contacts');
  all.sort((a, b) => TYPES.indexOf(a.type) - TYPES.indexOf(b.type) || a.name.localeCompare(b.name));
  return {
    title: t('contacts'),
    body: [
      h('a', { class: 'btn', href: '#/contact' }, '+ ' + t('addContact')),
      ...(all.length ? all.map((c) => {
        const call = callLink(c.phone);
        const chat = whatsappLink(c.phone);
        return h('section', { class: 'card' },
          h('div', { class: 'row' }, h('div', { class: 'name' }, h('bdi', {}, c.name)), h('a', { class: 'small', href: '#/contact/' + c.id }, t('edit'))),
          h('div', { class: 'who' }, h('span', { class: 'chip lost' }, t('k_' + c.type)), h('bdi', { dir: 'ltr' }, c.phone)),
          h('div', { class: 'pair' },
            call && h('a', { class: 'btn', href: call }, icon('contacts'), t('call')),
            chat && h('a', { class: 'btn whatsapp', href: chat, target: '_blank', rel: 'noopener noreferrer' }, icon('chat'), t('whatsapp'))));
      }) : [h('div', { class: 'empty' }, icon('contacts'), t('noContacts'))]),
    ],
  };
}

export async function contactPage(id) {
  const contact = id ? await getOne('contacts', id) : { id: newId(), type: 'transport', name: '', phone: '' };
  if (!contact) return go('contacts');
  let savedName = contact.name;

  const changed = () => {
    if (name.value.trim()) savedName = name.value.trim();
    contact.name = savedName;
    contact.phone = phone.value.trim();
    needName.hidden = true;
    code.hidden = !callLink(contact.phone) || !!whatsappLink(contact.phone);
    return savedName ? attempt(() => put('contacts', { ...contact })) : Promise.resolve(false);
  };
  const name = h('input', { value: contact.name, dir: 'auto', autocomplete: 'off', oninput: changed });
  const phone = h('input', { value: contact.phone, type: 'tel', dir: 'ltr', autocomplete: 'off', oninput: changed });
  const needName = h('p', { class: 'note', hidden: true }, t('needContact'));
  const code = h('p', { class: 'hint', hidden: !callLink(contact.phone) || !!whatsappLink(contact.phone) }, t('needCode'));
  const buttons = TYPES.map((key) => h('button', {
    class: 'pick', 'aria-pressed': String(key === contact.type),
    onclick: () => {
      contact.type = key;
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(TYPES[i] === key)));
      changed();
    },
  }, t('k_' + key)));

  const onDone = async () => {
    if (!name.value.trim()) {
      needName.hidden = false;
      name.focus();
    } else if (await changed()) go('contacts');
  };
  const onBack = async () => {
    if (savedName ? await changed() : !phone.value.trim() || await ask(t('leave'), t('yesLeave'))) go('contacts');
  };
  const onDelete = async () => {
    if (await ask(t('sure'), t('yesDelete')) && await attempt(() => remove('contacts', id))) go('contacts');
  };
  return {
    title: t(id ? 'edit' : 'addContact'),
    onBack,
    hideTabs: true,
    body: [
      h('div', { class: 'picks' }, ...buttons),
      h('label', { class: 'field' }, t('name'), name), needName,
      h('label', { class: 'field' }, t('phone'), phone), code,
      h('button', { class: 'btn', onclick: onDone }, t('done')),
      id && h('button', { class: 'btn danger', onclick: onDelete }, t('del')),
    ],
  };
}
