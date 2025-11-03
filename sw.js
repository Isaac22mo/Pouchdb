const cacheName = 'cache-offline-v1';
const filesOffline = [
  '/',
  '/Pouchdb/index.html',
  '/Pouchdb/main.js',
  '/Pouchdb/styles/main.css',
  '/Pouchdb/scripts/app.js',
  '/Pouchdb/images/icons/192.png',
  '/Pouchdb/images/icons/512.png'
];


self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(cacheName)
        .then(cache => cache.addAll(filesOffline))
        .catch(err => console.log('Falló registro de cache', err))
    );
});

// Interceptar peticiones y servir desde cache si existe
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
        .then(response => response || fetch(event.request))
        .catch(err => console.log('Error al recuperar recurso:', err))
    );
});
