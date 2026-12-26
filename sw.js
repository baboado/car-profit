// Keeps a copy of the app on the phone so it opens without internet.
// VERSION and FILES are written by tools/version.py. Run it before putting changes online.
const VERSION = '590344c6b0';
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'js/app.js',
  'js/backup.js',
  'js/cars.js',
  'js/contacts.js',
  'js/core.js',
  'js/costs.js',
  'js/db.js',
  'js/find.js',
  'js/i18n.js',
  'js/install.js',
  'js/link.js',
  'js/money.js',
  'js/moneytab.js',
  'js/parts.js',
  'js/photo.js',
  'js/price.js',
  'js/steps.js',
  'js/ui.js',
];
const NAME = 'car-profit-' + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(NAME)
    .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

// Removes old copies of the app. His cars are in IndexedDB and are never touched here.
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n.startsWith('car-profit-') && n !== NAME).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(caches.open(NAME)
    .then((cache) => cache.match(request, { ignoreSearch: true }))
    .then((saved) => saved ?? fetch(request)));
});
