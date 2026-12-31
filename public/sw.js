/* 5 A.M LAB. Bump CACHE on each release. Do not persist API responses, pages, invitation URLs or uploads. */
const PREFIX='5am-shell-', CACHE=PREFIX+'2.47.0';
const assets=['/offline.html','/manifest.webmanifest','/apple-touch-icon.png','/icon-192.png','/icon-512.png','/maskable-512.png',...['barlow-400','barlow-600','barlow-700','barlow-condensed-700','barlow-condensed-800'].flatMap(x=>['latin','vietnamese','extra'].map(lang=>'/fonts/'+x.replace(/-(\d+)$/,'-'+lang+'-$1')+'-normal.woff2'))];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets.map(path=>new Request(path,{cache:'reload',credentials:'omit'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('message',e=>{if(e.data==='activate-5am')e.waitUntil(self.skipWaiting())});
self.addEventListener('fetch',e=>{
 const r=e.request,url=new URL(r.url);
 if(r.method!=='GET'||url.origin!==location.origin)return;
 if(r.mode==='navigate'&&['/','/index.html'].includes(url.pathname)){
  e.respondWith(fetch(r).catch(async()=> (await caches.open(CACHE)).match('/offline.html')));return
 }
 if(!url.search&&assets.includes(url.pathname))e.respondWith((async()=>await (await caches.open(CACHE)).match(r)||fetch(r))())
});
