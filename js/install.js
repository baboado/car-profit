// Helps him put the app on the home screen first, because an iPhone keeps
// the browser's data and the home screen app's data apart.
import { t } from './i18n.js';
import { h } from './ui.js';

let prompt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; });

export function installBanner() {
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (installed || local || !(iPhone || /Android/.test(navigator.userAgent))) return null;
  return h('section', { class: 'tip' }, h('b', {}, t('installFirst')), h('p', {}, t(iPhone ? 'installIphone' : 'installAndroid')),
    prompt && h('button', { class: 'btn', onclick: () => prompt.prompt() }, t('install')));
}
