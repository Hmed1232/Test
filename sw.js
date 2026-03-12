const CACHE_NAME = 'tgv-inspection-v1.0.0';

// Liste TOUS vos fichiers à mettre en cache
const urlsToCache = [
  '/',
  '/index.html',
  '/checklist.html',
  '/style.css',
  '/script.js',
  '/assets/tgv schema.png',
  
  // Plans de salle
  '/plans/R1_haut.jpg',
  '/plans/R1_bas.jpg',
  '/plans/R2_haut.jpg',
  '/plans/R2_bas.jpg',
  '/plans/R3_haut.jpg',
  '/plans/R3_bas.jpg',
  '/plans/R4.jpg',
  '/plans/R5_haut.jpg',
  '/plans/R5_bas.jpg',
  '/plans/R6_haut.jpg',
  '/plans/R6_bas.jpg',
  '/plans/R7_haut.jpg',
  '/plans/R7_bas.jpg',
  '/plans/R8_haut.jpg',
  '/plans/R8_bas.jpg',
  
  // Icônes (si vous les créez)
  '/icon-192.png',
  '/icon-512.png',
  
  // Bibliothèques externes (CDN)
  'https://cdnjs.cloudflare.com/ajax/libs/image-map-resizer/1.0.10/js/imageMapResizer.min.js',
  'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js'
];

// Installation du Service Worker
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installation...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Mise en cache des fichiers');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('[Service Worker] Installation terminée');
        return self.skipWaiting(); // Active immédiatement
      })
      .catch((error) => {
        console.error('[Service Worker] Erreur lors de la mise en cache:', error);
      })
  );
});

// Activation du Service Worker
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activation...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Supprimer les anciens caches
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Suppression ancien cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('[Service Worker] Activation terminée');
      return self.clients.claim(); // Prend le contrôle immédiatement
    })
  );
});

// Stratégie de récupération : Cache First (priorité au cache)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        // Si trouvé dans le cache, le retourner
        if (cachedResponse) {
          console.log('[Service Worker] Depuis cache:', event.request.url);
          return cachedResponse;
        }
        
        // Sinon, faire une requête réseau
        console.log('[Service Worker] Depuis réseau:', event.request.url);
        return fetch(event.request)
          .then((response) => {
            // Vérifier si la réponse est valide
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Cloner la réponse (car elle ne peut être utilisée qu'une fois)
            const responseToCache = response.clone();
            
            // Mettre en cache pour les prochaines fois
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });
            
            return response;
          })
          .catch((error) => {
            console.error('[Service Worker] Erreur réseau:', error);
            
            // Page de secours si hors ligne
            if (event.request.destination === 'document') {
              return caches.match('/index.html');
            }
          });
      })
  );
});

// Gestion des messages (optionnel, pour forcer la mise à jour)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});