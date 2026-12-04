/* HEIGHTEN PWA: cache one complete, immutable build; never mix releases. */
const VERSION = "v1.5.0-6267e7813b57";
const ROOT = self.registration.scope;
const PREFIX = 'heighten-pwa:' + ROOT + ':';
const CACHE = PREFIX + VERSION;
const FILES = [
  "index.html",
  "manifest.webmanifest",
  "pwa.js",
  "pwa.css",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  ".build/v1410/q00",
  ".build/v1410/q01",
  ".build/v1410/q02",
  ".build/v1410/q03",
  ".build/v1410/q04",
  ".build/v1410/q05",
  ".build/v1410/q06",
  ".build/v1410/q07",
  ".build/v1410/q08",
  ".build/v1410/q09",
  ".build/v1410/q10"
];
const INTEGRITY = {
  "index.html": "sha256-tuGBEW4HNam+JwW1J44O29RVBvtOmu1FCnD2+GU+W2o=",
  "manifest.webmanifest": "sha256-o8zS4HV2g83X3peJufrvyww9pawZ+t7OD0/KBI35fEU=",
  "pwa.js": "sha256-t4ZbSPOXs+mptxZ/ISMoJTjqbavXWfw/Cl5JtTCRNIk=",
  "pwa.css": "sha256-KqTrG30N8JSCwgmHItgfy5bOheNS9xX/jW+0QPHIBWo=",
  "icons/apple-touch-icon.png": "sha256-O6mCSfr3YhFogTif4Zl83OvrELSkHf+ADCgqsQPSX+s=",
  "icons/icon-192.png": "sha256-SHZwGP8RYn2EMNX28jJyVFZ5191dZm5X7W9bLRmSJjc=",
  "icons/icon-512.png": "sha256-g9DFgZKL2lYjpz/Ps6M0ySm3TCk7KAWMXjZhagWFtnQ=",
  "icons/maskable-512.png": "sha256-g9DFgZKL2lYjpz/Ps6M0ySm3TCk7KAWMXjZhagWFtnQ=",
  ".build/v1410/q00": "sha256-1Z3VHmqxOmZa3UCSCH/FPN5yuJwNgNv9NMIr6AZ5gwU=",
  ".build/v1410/q01": "sha256-Xhlt+v2f/gubrY/DmLFxmG9ra8lUFCAjqFL0Q8SO+jU=",
  ".build/v1410/q02": "sha256-KsdBBhwF5R9zL7GMKRWk3pNf8omw5mjlpy/igcAzd8Q=",
  ".build/v1410/q03": "sha256-BY0AclxnmFByqS9Nyuq2iO3NKNrnYnp6fTN9zcNVD0Q=",
  ".build/v1410/q04": "sha256-7kfsQtH1q2H/Gtsk12V5TpYnc2zslcwTrnVdPNGaAdA=",
  ".build/v1410/q05": "sha256-tneYB3pCE+nmVtp7UhFYWubBDhfZhImJ3A7xfCnFcJ4=",
  ".build/v1410/q06": "sha256-KMDCsrcZngs/Kpv3IYPlvFUfj2Th2SlpXaj4Z4gKgno=",
  ".build/v1410/q07": "sha256-TQOn9ieEgXkLQPJ6mDirTYKk6F2tfWrNRs1kq69CLsU=",
  ".build/v1410/q08": "sha256-zGwRAxvDBhUHxb2WyBfuQri78L6vPKZ9TKeXxZZWtAg=",
  ".build/v1410/q09": "sha256-bkUOKgHqcyczDfRz5khuwNut1a2galwhRO1/VgmUTQw=",
  ".build/v1410/q10": "sha256-rZ8P047KW4hty3XUL9pp/cNPAD71xwkIS8FP9DJSL9s="
};
const urls = FILES.map(path => new URL(path, ROOT).href);
const known = new Set(urls);
const index = new URL('index.html', ROOT).href;
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(path => new Request(new URL(path,ROOT), {cache:'reload', integrity:INTEGRITY[path]})));
  })());
  // No skipWaiting: active sessions keep their complete previous release.
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if(event.request.method!=='GET') return;
  const url = new URL(event.request.url);
  if(!url.href.startsWith(ROOT)) return;
  if(event.request.mode==='navigate' && (url.pathname===new URL(ROOT).pathname || url.pathname===new URL(index).pathname)) {
    event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(index) || fetch(event.request);})());
    return;
  }
  if(known.has(url.href)) event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(url.href) || fetch(event.request);})());
});
