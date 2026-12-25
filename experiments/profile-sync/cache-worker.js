// Generated allowlist of immutable lab code only. No sessions or data requests.
const urls=new Set(files.map(path=>new URL(path,self.registration.scope).href));
const cacheName='profile-lab-static-v1';
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll([...urls])));
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onfetch=e=>{
  if(e.request.method==='GET' && urls.has(e.request.url)){
    e.respondWith(caches.open(cacheName).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
  }
};
