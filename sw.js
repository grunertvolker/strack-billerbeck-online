const CACHE="sb-workstatt-c92b312b631a-pwa1";const SHELL=["./", "./index.html", "./app.js", "./pwa.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];const DATA=["./sb088-c92b312b-kern.json.gz", "./sb088-c92b312b-band-I.json.gz", "./sb088-c92b312b-band-II.json.gz", "./sb088-c92b312b-band-III.json.gz", "./sb088-c92b312b-band-IV-1.json.gz", "./sb088-c92b312b-band-IV-2.json.gz", "./sb088-c92b312b-querverweise-I.json.gz", "./sb088-c92b312b-querverweise-II.json.gz", "./sb088-c92b312b-querverweise-III.json.gz", "./sb088-c92b312b-suchindex.json.gz"];
const allowed=new Set([...SHELL,...DATA].map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(SHELL);await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('sb-workstatt-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||!allowed.has(req.url))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(req);if(cached)return cached;
  const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response;
 })());
});
