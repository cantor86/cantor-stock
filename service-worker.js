// Cantor Stock only. Do not touch Cantor Hours or other caches.
const PREFIX = 'cantor-stock-';
const CACHE = PREFIX + 'v1.2.0';
const ROOT = new URL(self.registration.scope);
const APP = new URL('index.html', ROOT).href;
const ASSETS = ['index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'].map(p => new URL(p,ROOT).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==ROOT.origin)return;
  if(req.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL(APP).pathname)){
    event.respondWith(fetch(req).then(async res=>{if(res.ok){const copy=res.clone();try{const c=await caches.open(CACHE);await c.put(APP,copy)}catch(e){}}return res}).catch(async()=>(await caches.match(APP))||new Response('Cantor Stock is unavailable offline.',{status:503})));
  }else if(ASSETS.includes(url.href)){
    event.respondWith(caches.open(CACHE).then(async c=>(await c.match(req))||fetch(req)));
  }
});
