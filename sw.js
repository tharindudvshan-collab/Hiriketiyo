// HIRIKETIYO service worker: caches the app shell so the site opens fast and works offline.
// Change VERSION whenever you update any file, so visitors receive the new version.
// Only the small shell is pre-cached. Photos are cached the first time they are viewed, so a first visit on a phone
// is never slowed down by a big background download.
const VERSION='hiriketiyo-v92';
const CORE=[
 "./",
 "index.html",
 "privacy-policy.html",
 "terms-and-conditions.html",
 "refund-policy.html",
 "style.css",
 "ceylon.css",
 "mandala.js",
 "brand.js",
 "perf.js",
 "responsive-img.js",
 "app.js",
 "content-map.js",
 "data.js",
 "partner-apply.js",
 "do.js",
 "surfpartners.js",
 "services.js",
 "stay.js",
 "slideshow.js",
 "trip.js",
 "recolor.js",
 "shop.js",
 "shop-v2.js",
 "productline.js",
 "logo3d.js",
 "kites.js",
 "flagbar.js",
 "manifest.webmanifest",
 "icons/icon-192.png"
];
// one missing file must not stop the worker from installing
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
const good=res=>res&&res.status===200&&res.type==='basic';
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin===location.origin&&u.pathname.endsWith('admin.html'))return;
  if(u.origin===location.origin){
    if(r.mode==='navigate'){const home=!/\.html$/.test(u.pathname)||u.pathname.endsWith('/index.html');e.respondWith(fetch(r).then(res=>{if(good(res)){const cp=res.clone();caches.open(VERSION).then(c=>c.put(home?'index.html':r,cp))}return res}).catch(()=>caches.match(home?'index.html':r).then(h=>h||caches.match('index.html'))));return}
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(good(res)){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res})));return}
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(VERSION).then(c=>c.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})))}
});
