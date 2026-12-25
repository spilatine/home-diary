// Generated from pwa-tools/service-worker.js. Cache only the bundled static files.
const build='e5e7d49eb2963c30';
const prefix='tangban-shell-'+encodeURIComponent(self.registration.scope)+'-';
const cacheID=prefix+build;
const files=["index.html","app.js","style.css","park.svg","pwa.js","pwa.css","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
const url=file=>new URL(file,self.registration.scope).href;
const all=files.map(url);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheID);
  await cache.addAll(all.map(u=>new Request(u,{cache:'reload',credentials:'omit'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const id of await caches.keys()){
   if(id!==cacheID && (id.startsWith(prefix)||id==='tangban-v1'||id==='tangban-v2'))await caches.delete(id);
  }
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const u=new URL(req.url);
 u.search='';u.hash='';
 const key=u.href===url('./')?url('index.html'):u.href;
 if(!all.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheID);
  const hit=await cache.match(key);
  if(hit)return hit;
  const response=await fetch(key,{cache:'reload',credentials:'omit'});
  if(response.ok)await cache.put(key,response.clone());
  return response;
 })());
});
self.addEventListener('message',event=>{
 if(event.data!=='tangban-check'||!event.ports[0])return;
 event.waitUntil((async()=>{
  try{
   const cache=await caches.open(cacheID);
   const hasAll=async()=> (await Promise.all(all.map(u=>cache.match(u)))).every(x=>x&&x.ok);
   if(!await hasAll())await cache.addAll(all.map(u=>new Request(u,{cache:'reload',credentials:'omit'})));
   event.ports[0].postMessage({ok:await hasAll(),build});
  }catch{event.ports[0].postMessage({ok:false,build})}
 })());
});
