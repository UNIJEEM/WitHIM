const CACHE="withim-v1";
const SHELL=["./","index.html","config.js","manifest.json","icon-192.png","icon-512.png","apple-touch-icon.png"];
const LIBS=["app","auth","firestore"].map(n=>`https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}-compat.js`);
const STATIC=["www.gstatic.com","fonts.googleapis.com","fonts.gstatic.com","cdn.jsdelivr.net"];

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all([...SHELL,...LIBS].map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("withim-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});

const save=(req,res)=>{if(res.ok||res.type==="opaque"){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res};

self.addEventListener("fetch",e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=="GET")return;
  if(url.origin===location.origin){
    // newest version when online, saved copy when offline
    e.respondWith(fetch(req,{cache:"no-cache"}).then(r=>save(req,r)).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));
  }else if(STATIC.includes(url.hostname)){
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(x=>save(req,x))));
  }
});
