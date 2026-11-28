/* MOAG offline support: keeps a copy of the app so it opens without internet. Data is not handled here. */
const CACHE="moag-app-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET") return;
  const url=new URL(req.url);
  const own=url.origin===self.location.origin, font=/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if(!own&&!font) return;                       // GitHub sync and previews always go straight to the network
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(req,{ignoreSearch:own});
    const net=fetch(req).then(res=>{ if(res&&(res.ok||res.type==="opaque")) cache.put(req,res.clone()); return res; });
    if(!hit) return net;
    // newest copy when the network answers quickly, saved copy otherwise
    return Promise.race([net,new Promise(r=>setTimeout(()=>r(hit),3000))]).catch(()=>hit);
  })());
});
