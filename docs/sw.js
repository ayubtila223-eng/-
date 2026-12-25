const V='ia-menu-v40';
const PRE=["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "img/front.webp", "fonts/fonts.css", "fonts/9f286813e9.woff2", "fonts/db22166c3d.woff2", "fonts/ed56cbd3a8.woff2", "fonts/31399ed97e.woff2", "fonts/66cfc06567.woff2", "fonts/4f18573e82.woff2", "img/salads-01g-m.webp", "img/salads-02g-m.webp", "img/salads-03g-m.webp", "img/salads-04g-m.webp", "img/salads-05g-m.webp", "img/salads-06g-m.webp", "img/salads-07g-m.webp", "img/salads-08g-m.webp", "img/salads-09g-m.webp", "img/salads-10g-m.webp", "img/salads-11g-m.webp", "img/salads-12g-m.webp", "img/soups-01g-m.webp", "img/soups-02g-m.webp", "img/soups-03g-m.webp", "img/soups-04g-m.webp", "img/soups-kz-m.webp", "img/soups-06g-m.webp", "img/soups-07g-m.webp", "img/soups-08g-m.webp", "img/soups-09g-m.webp", "img/mains-12g-m.webp", "img/mains-13g-m.webp", "img/mains-05g-m.webp", "img/mains-06g-m.webp", "img/mains-01g-m.webp", "img/mains-02h-m.webp", "img/mains-03g-m.webp", "img/mains-04g-m.webp", "img/mains-08g-m.webp", "img/mains-09g-m.webp", "img/mains-10g-m.webp", "img/mains-11g-m.webp", "img/mains-14g-m.webp", "img/mains-15g-m.webp", "img/mains-16g-m.webp", "img/mains-17g-m.webp", "img/mains-18g-m.webp", "img/mains-19g-m.webp", "img/grill-01g-m.webp", "img/grill-02g-m.webp", "img/grill-03g-m.webp", "img/grill-04g-m.webp", "img/grill-05g-m.webp", "img/grill-06g-m.webp", "img/dessert-ss-m.webp", "img/dessert-01g-m.webp", "img/dessert-02g-m.webp", "img/dessert-03g-m.webp", "img/dessert-04h-m.webp", "img/dessert-05g-m.webp", "img/dessert-06g-m.webp", "img/drinks-01g-m.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(r.mode==='navigate'){
    const net=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('./index.html',cp))}return res});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith(caches.match('./index.html').then(h=>h?Promise.race([net,new Promise(ok=>setTimeout(()=>ok(h),1200))]).catch(()=>h):net));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})));
});
