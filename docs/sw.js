const V='ia-menu-v7';
const PRE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const limit=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('timeout')),ms);p.then(v=>{clearTimeout(t);ok(v)},er=>{clearTimeout(t);no(er)})});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  if(r.mode==='navigate'){
    e.respondWith(limit(fetch(r),3500).then(res=>{
      if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('./index.html',cp))}
      return res;
    }).catch(()=>caches.match('./index.html').then(h=>h||Response.error())));
    return;
  }
  const upd=fetch(r).then(res=>{
    if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
    return res;
  });
  e.waitUntil(upd.catch(()=>{}));
  e.respondWith(caches.match(r).then(hit=>hit||upd));
});
