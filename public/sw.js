/* 5 A.M LAB. Bump CACHE on each release. Do not persist API responses, pages, invitation URLs or uploads. */
const PREFIX='5am-shell-', CACHE=PREFIX+'2.69.0';
const assets=['/offline.html','/manifest.webmanifest','/apple-touch-icon.png','/icon-192.png','/icon-512.png','/maskable-512.png',...['barlow-400','barlow-600','barlow-700','barlow-condensed-700','barlow-condensed-800'].flatMap(x=>['latin','vietnamese','extra'].map(lang=>'/fonts/'+x.replace(/-(\d+)$/,'-'+lang+'-$1')+'-normal.woff2'))];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets.map(path=>new Request(path,{cache:'no-cache',credentials:'omit'}))))));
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


// v2.65 · No arbitrary URL or private data is accepted from a push message.
const titles65={registration:'Đăng ký hoạt động',challenge:'Thách đấu',team:'Tin quan trọng',schedule:'Lịch thi đấu',result:'Kết quả & điểm trình',test:'Thông báo thử'};
self.addEventListener('push',e=>{
 let msg={};try{msg=e.data.json()||{}}catch{}
 const group=Object.hasOwn(titles65,msg.group)?msg.group:'test';
 const body=typeof msg.body==='string'?msg.body.slice(0,190):'Mở ứng dụng để xem cập nhật.';
 e.waitUntil(self.registration.showNotification('5 A.M · '+titles65[group],{
  body,tag:/^[a-zA-Z0-9_-]{1,32}$/.test(msg.tag||'')?msg.tag:'5am-update',
  icon:'/icon-192.png',data:{group}
 }))
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil((async()=>{
  const g=e.notification.data?.group,group=Object.hasOwn(titles65,g)?g:'test';
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const current=tabs.find(c=>new URL(c.url).origin===self.location.origin&&new URL(c.url).hash.startsWith('#member22'));
  if(current){
   try{await current.focus();current.postMessage({type:'open65',group});return}catch{}
  }
  const dest=group==='result'?'#member22/insights':'?notice65='+group+'#member22';
  await self.clients.openWindow('/'+dest)
 })())
});

