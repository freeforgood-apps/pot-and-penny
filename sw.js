// Keeps the app working offline. VERSION always equals APP_VERSION in index.html.
const VERSION = '0.4.0';
const PREFIX = 'pot-and-penny-';
const CACHE = PREFIX + VERSION;
const PAGE = './';
const FILES = [PAGE, 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
// On a stuck connection (a store basement), stop waiting and open the saved page.
const WAIT_MS = 4000;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache:'reload'})))).then(() => self.skipWaiting()));
});

// Other apps share this web address, so only this app's own old caches are cleared.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

const home = new URL(PAGE, self.registration.scope).pathname;

// The newest page when online, the saved one when offline, stuck, or the site has a problem.
async function openPage(event) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(PAGE);
  const fresh = fetch(event.request, {cache:'no-cache'}).then(async res => {
    if (res.ok) await cache.put(PAGE, res.clone()).catch(() => {});
    return res;
  });
  event.waitUntil(fresh.catch(() => {}));
  if (!saved) return fresh;
  const late = new Promise(done => setTimeout(done, WAIT_MS, null));
  const res = await Promise.race([fresh.catch(() => null), late]);
  return res && res.ok ? res : saved;
}

self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(home)) return;
  if (req.mode === 'navigate') {
    if (url.pathname === home || url.pathname === home + 'index.html') event.respondWith(openPage(event));
    return;
  }
  event.respondWith(caches.open(CACHE).then(c => c.match(req, {ignoreSearch:true})).then(hit => hit || fetch(req)));
});
