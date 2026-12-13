/* توضيح PDF — offline support. Pages: network first, then the saved copy. Libraries and fonts: saved copy first. */
const V='tawdih-v2';
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
const CORE=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','icon-maskable-512.png',
 CDN+'pdf.js/3.11.174/pdf.min.js',CDN+'pdf.js/3.11.174/pdf.worker.min.js',CDN+'pdf-lib/1.17.1/pdf-lib.min.js'];
const LONG=/^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{}))))
 .then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function put(req,res){if(res&&(res.ok||res.type==='opaque')){const c=await caches.open(V);await c.put(req,res.clone())}return res}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.cache==='no-store')return;const u=new URL(r.url);
 if(r.mode==='navigate'&&u.origin===location.origin){
  e.respondWith((async()=>{try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),5000);const res=await fetch(new Request(r.url,{cache:'no-cache',credentials:'same-origin',signal:ctl.signal}));clearTimeout(t);
   if(res.ok){const c=await caches.open(V);await c.put('./',res.clone())}return res}
   catch(err){return (await caches.match('./'))||(await caches.match(r))||Response.error()}})());return}
 if(u.origin===location.origin||LONG.test(r.url)){
  e.respondWith((async()=>{const hit=await caches.match(r);if(hit){if(u.origin===location.origin)e.waitUntil(fetch(r).then(x=>put(r,x)).catch(()=>{}));return hit}
   try{return await put(r,await fetch(r))}catch(err){return Response.error()}})())}});
