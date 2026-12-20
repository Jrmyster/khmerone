// Cache only completed, explicitly requested lesson packs in this scope.
const prefix='ko-atlas-v1-';
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const u=new URL(event.request.url);
  if(event.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith('/atlas/'))return;
  event.respondWith((async()=>{
    try{
      const response=await fetch(event.request);
      if(response.ok||response.status<500)return response;
    }catch{/* Try the saved lesson. */}
    for(const key of (await caches.keys()).filter(k=>k.startsWith(prefix))){
      const saved=await caches.open(key);
      if(!await saved.match('/atlas/'+key.slice(prefix.length)+'/'))continue;
      const hit=await saved.match(u.pathname);
      if(hit)return hit;
    }
    return new Response('Connect to open this lesson. / សូមភ្ជាប់អ៊ីនធឺណិតដើម្បីបើកមេរៀននេះ។',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
  })());
});
