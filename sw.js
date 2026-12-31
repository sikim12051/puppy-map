// 앱 파일만 저장해 두 번째부터 빠르게 열리게 한다. 지도 그림과 바깥 사이트는 저장하지 않는다.
const CACHE = "puppycamp-107627671a23";
const FILES = ["./","app.js","apple-touch-icon.png","cafe.jpg","camp.jpg","campgrounds.js","dog.jpg","fire.jpg","food.jpg","icon-192.png","icon-512.png","index.html","korea.js","local.js","manifest.webmanifest","naver-map.js","outing-places.js","park.jpg","places.js","public-places.js","puppymap.js","style.css","tour-places.js","vendor/LEAFLET-LICENSE.txt","vendor/leaflet.css","vendor/leaflet.js","web.css","web.js"];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("puppycamp-") && k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const url = new URL(event.request.url);
  if (event.request.method!=="GET" || url.origin!==location.origin) return;
  event.respondWith(caches.open(CACHE).then(c=>c.match(event.request,{ignoreSearch:true})).then(hit=>hit || fetch(event.request)));
});
