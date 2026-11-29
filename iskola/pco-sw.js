// PCO-kalkulátor – offline gyorsítótár. Hálózat előbb (hogy a frissítés megérkezzen), különben a mentett példány.
const CACHE='pco-v3';
const FILES=['./pco-kalkulator.html','./pco-manifest.webmanifest','./pco-ikon-180.png','./pco-ikon-192.png','./pco-ikon-512.png','./pco-ikon-maskable.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.includes('/iskola/pco'))return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
