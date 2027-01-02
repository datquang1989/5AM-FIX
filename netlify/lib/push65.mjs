// Web Push for signed-in members. No device identifiers or credentials in Team exports.
import {getStore} from '@netlify/blobs';
import {createHash,randomUUID,ECDH} from 'node:crypto';
import {readRecord,writeRecord} from './safe-store.mjs';
import {eligible} from './roles42.mjs';
import {ready34,code} from './ready34.mjs';
import {build43} from './inbox43.mjs';
import {ratings26} from './ratings26.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
const key=x=>hash(JSON.stringify(x)).slice(0,24);
const registry='devices',groups=['registration','challenge','schedule','result','team'];
export const store65=()=>getStore({name:'p5am-push65',consistency:'strong'});
const err=(error,status=400)=>({error,status});
const binding=(a,h)=>key([a.epoch,a.issuance30||'legacy',String(a.memberId),h]);
const matches=(s,a,d,now)=>eligible(a,s)&&!a.guest36&&!a.locked&&!a.mustChange&&
 (a.sessions||[]).some(t=>t.exp>now&&binding(a,t.hash)===d.bind);
const engine=async()=>(await import('web-push')).default;
async function vapid(store,origin){
 const rec=await readRecord(store,'vapid');
 if(rec.data)return rec.data;
 if(!origin||!origin.startsWith('https://'))throw Error('Push needs HTTPS');
 const pair={...(await engine()).generateVAPIDKeys(),subject:origin};
 if(await writeRecord(store,'vapid',pair,null))return pair;
 const saved=await readRecord(store,'vapid');
 if(!saved.data)throw Error('No signing keys');
 return saved.data
}
export function clean65(sub){
 try{
  const ep=sub.endpoint;
  if(typeof ep!=='string'||ep.length>2200||!/^https:\/\/[a-z0-9.-]+\/[^\s\\#]+$/.test(ep))return null;
  const u=new URL(ep),h=u.hostname;
  if(u.href!==ep||!(h==='fcm.googleapis.com'||h==='updates.push.services.mozilla.com'||h==='web.push.apple.com'||h.endsWith('.push.apple.com')||h.endsWith('.notify.windows.com')))return null;
  const {auth,p256dh}=sub.keys;
  if(typeof auth!=='string'||typeof p256dh!=='string'||!/^[\w-]{22}$/.test(auth)||!/^[\w-]{87}$/.test(p256dh))return null;
  const pub=Buffer.from(p256dh,'base64url');if(pub[0]!==4)return null;
  ECDH.convertKey(pub,'prime256v1');
  return {endpoint:ep,keys:{auth,p256dh}}
 }catch{return null}
}
export async function deliver65(d,payload,pair){
 const sub=clean65(d.sub);
 if(!sub)return 410;
 try{
  const result=await (await engine()).sendNotification(sub,JSON.stringify(payload),{
   vapidDetails:pair,TTL:payload.alarm?120:1800,urgency:payload.alarm?'high':'normal',
   topic:payload.tag,timeout:4500
  });
  return result.statusCode
 }catch(e){return Number(e.statusCode)||503}
}
const ok=n=>n>=200&&n<300;
const expired=n=>n===404||n===410;
async function modify(store,fn){
 for(let i=0;i<5;i++){
  const rec=await readRecord(store,registry),list=rec.data||[],result=fn(list);
  if(result?.error)return result;
  if(await writeRecord(store,registry,list,rec.etag))return result||{ok:true}
 }
 return err('Thiết bị vừa thay đổi. Hãy thử lại.',409)
}
// Relinquish the old browser session on an account switch, including a new login without logout.
export async function detach65(auth,c,store=store65()){
 if(!c)return;
 const a=await auth.get(c.username,{type:'json'});if(!a)return;
 const bind=binding(a,hash(c.token));
 if(!(await store.get(registry,{type:'json'}))?.some(d=>d.bind===bind))return;
 const r=await modify(store,list=>{for(let i=list.length-1;i>=0;i--)if(list[i].bind===bind)list.splice(i,1)});
 if(r.error)throw Error('Device busy')
}
async function context65(s,auth,ids,now){
 const accounts=new Map(),ready=s.challenge24?.rooms32?.length?await ready34(s,auth):new Set();
 const ratings=ratings26(s).ratings;
 const all=[...new Set(ids)];
 for(let i=0;i<all.length;i+=12)await Promise.all(all.slice(i,i+12).map(async id=>{
  const a=await auth.get(code(id),{type:'json'});if(!a)return;
  const bell=await auth.get('bell43-'+key([id,a.epoch,a.issuance30||'legacy']),{type:'json'});
  accounts.set(id,{a,lead:bell?.lead??15})
 }));
 const cache=new Map();
 return {accounts,forId(id){
  if(!cache.has(id))cache.set(id,signals65(s,id,ready,now,accounts.get(id)?.lead??15,ratings[id]));
  return cache.get(id)
 }}
}
// Keep only opaque fingerprints. The lock screen never includes names, balances, free text or invitation URLs.
export function signals65(s,id,ready,now,lead,rating){
 const out=[],events=new Map(s.events.map(e=>[String(e.id),e]));
 const put=(base,version,group,body,priority,alarm=false)=>out.push({k:key([base,version]),group,body,priority,alarm});
 // The maximum lead is 60 minutes. Re-check every minute near personal start times.
 let wake=now+15*60000;
 for(const r of build43(s,id,ready,now,lead)){
  if(r.from&&r.to>now)wake=Math.min(wake,Math.max(now,r.from-60*60000));
  if(r.group==='wallet'||r.group==='team')continue;
  const e=events.get(String(r.dest.id)),court=r.status==='court'||(r.alarm&&r.dest.view==='schedule'&&/^Vòng [0-9]+(?: · Trận [0-9]+)? · Sân [0-9]+$/.test(r.round));
  if(e?.paused63&&['schedule','event'].includes(r.dest.view)){
   put('pause:'+e.id,e.paused63.at,'schedule','Hoạt động của bạn đang tạm dừng. Xem cập nhật từ ban tổ chức.',1);continue
  }
  if(r.alarm){
   if(r.from<=now-2*60000)continue;
   const when=new Date(r.from+25200000).toISOString().slice(11,16);
   put(r.base,[r.uid,r.from,r.place],'schedule','Sắp đến lượt lúc '+when+(court?' · '+r.round:'')+'. Kiểm tra lịch mới nhất.',0,true)
  }else if(court){
   put(r.base,[r.key,e?.ops63?.[0]?.at],'schedule','Lịch thi đấu hoặc sân của bạn vừa được cập nhật.',2)
  }else if(r.group==='registration'){
   const title={mini:'Mini Game',giai:'Giải đấu',tap:'Tập luyện'}[e?.kind]||'Hoạt động';
   put(r.base,r.key,r.group,r.status==='open'?title+' vừa mở đăng ký.':title+' · Có cập nhật về lịch hoặc đăng ký của bạn.',4)
  }else if(r.group==='challenge'){
   put(r.base,r.key,r.group,r.action?'Bạn có lời mời thách đấu hoặc ghép đội cần phản hồi.':'Kèo hoặc lời mời của bạn có cập nhật.',r.action?1:4)
  }
 }
 for(const n of s.news||[])if(n.pin&&n.title)put('news:'+n.id,[n.title,n.body,n.upd,n.link,n.imgs,n.date],'team','Có thông báo quan trọng được ghim trong Team.',3);
 if(rating){
  const history=rating.h.map(h=>[h.e,h.date,h.a,h.b,h.with,h.op]);
  put('result',[history,rating.s.toFixed(3),rating.d.toFixed(3)],'result','Kết quả hoặc điểm trình của bạn đã thay đổi. Mở Phong độ để xem.',5)
 }
 Object.defineProperty(out,'wake',{value:wake});
 return out.sort((a,b)=>a.priority-b.priority)
}
export async function pushAction65(s,auth,a,c,b,origin,store=store65(),send=deliver65,now=Date.now()){
 const id=String(a.memberId),bind=binding(a,hash(c.token));
 if(b.expected34!==id||b.memberId!==undefined||!matches(s,a,{bind},now))return err('Hãy đăng nhập lại bằng tài khoản thành viên.',403);
 const sub=clean65(b.subscription),op=b.op;
 if(op!=='status'&&!sub)return err('Đăng ký thiết bị không hợp lệ hoặc chưa được hỗ trợ.');
 const dev=sub&&key(sub.endpoint);
 const own=d=>d.id===id&&d.bind===bind&&d.dev===dev&&key(d.sub.keys)===key(sub.keys);
 if(op==='off')return modify(store,list=>{const i=list.findIndex(own);if(i>=0)list.splice(i,1)});
 if(!['status','save','test'].includes(op))return err('Thao tác không hợp lệ.');
 const pair=await vapid(store,origin);
 if(op==='status'){
  const d=sub&&(await store.get(registry,{type:'json'}))?.find(own);
  return {publicKey:pair.publicKey,active:!!d,groups:d?.groups||groups,last:d?.last||0,failed:!!d?.failed}
 }
 if(op==='test'){
  const r=await modify(store,list=>{
   const d=list.find(own);if(!d)return err('Bật thông báo trên máy này trước.',409);
   if(now-(d.test||0)<30000)return err('Đợi 30 giây rồi gửi thử lại.',429);
   d.test=now;return {d}
  });
  if(r.error)return r;
  const n=await send(r.d,{group:'test',body:'Đã nhận thông báo thử trên thiết bị này.',tag:'test65'},pair);
  if(expired(n))await modify(store,list=>{const i=list.findIndex(own);if(i>=0)list.splice(i,1)});
  return ok(n)?{ok:true}:err(expired(n)?'Đăng ký đã hết hạn. Hãy bật lại.':'Dịch vụ chưa nhận được tin thử. Thử lại sau.',503)
 }
 if(!Array.isArray(b.groups)||!b.groups.length||b.groups.length>groups.length||!b.groups.every(g=>groups.includes(g)))return err('Chọn ít nhất một nhóm thông báo.');
 const ctx=await context65(s,auth,[id],now);
 if(!matches(s,ctx.accounts.get(id)?.a,{bind},now))return err('Phiên đăng nhập đã thay đổi.',403);
 const seen=ctx.forId(id).map(row=>row.k);
 return modify(store,list=>{
  const i=list.findIndex(d=>d.dev===dev),old=list[i];
  if(old&&key(old.sub.keys)!==key(sub.keys))return err('Thiết bị cần đăng ký lại.',409);
  if(list.filter(d=>d.id===id&&d.dev!==dev&&d.bind!==bind).length>=5)return err('Đã đạt giới hạn thiết bị.',409);
  const d={id,dev,bind,sub,groups:[...new Set(b.groups)],seen,stamp:randomUUID(),test:old?.test||0,rev:s._rev||0};
  for(let j=list.length-1;j>=0;j--)if(list[j].dev===dev||list[j].bind===bind)list.splice(j,1);
  list.push(d);return {ok:true,groups:d.groups}
 })
}
// Claim changes atomically before delivery. Ignore stale acknowledgements on re-subscription.
export async function tick65(store,auth,s,send=deliver65,now=Date.now()){
 const rec=await readRecord(store,registry),list=rec.data;
 if(!list?.length||!s?.members)return {sent:0,idleUntil:now+900000};
 const pair=(await readRecord(store,'vapid')).data;if(!pair)return {sent:0};
 let idleUntil=now+15*60000;
 const initial=JSON.stringify(list);
 const ctx=await context65(s,auth,list.map(d=>d.id),now),keep=[],jobs=[];
 for(const d of list){
  if(!matches(s,ctx.accounts.get(d.id)?.a,d,now))continue;
  if((s._rev||0)<d.rev){idleUntil=now;keep.push(d);continue}
  keep.push(d);
  if(d.pending&&d.until>now){idleUntil=now;continue}
  const rows=ctx.forId(d.id),next=rows.map(x=>x.k);
  idleUntil=Math.min(idleUntil,rows.wake);
  const changed=rows.filter(x=>d.groups.includes(x.group)&&!d.seen.includes(x.k));
  if(!changed.length){d.seen=next;delete d.pending;delete d.until;continue}
  if(jobs.length>=36)continue;
  const first=changed[0],tag=key([d.dev,first.k]);
  const payload={tag,group:first.group,alarm:first.alarm,body:first.body+(changed.length>1?' Còn '+(changed.length-1)+' cập nhật khác.':'')};
  d.pending=randomUUID();d.until=now+55000;d.rev=s._rev||0;jobs.push({d,payload,next})
 }
 if(!jobs.length&&keep.length===list.length&&JSON.stringify(keep)===initial)return {sent:0,idleUntil};
 if(!await writeRecord(store,registry,keep,rec.etag))return {sent:0,conflict:true};
 if(!jobs.length)return {sent:0};
 let sent=0;
 for(let i=0;i<jobs.length;i+=12)await Promise.all(jobs.slice(i,i+12).map(async job=>{
  const {d,payload}=job;
  try{
   const a=await auth.get(code(d.id),{type:'json'});
   const live=(await store.get(registry,{type:'json'})).some(x=>x.pending===d.pending&&x.stamp===d.stamp);
   job.status=live&&matches(s,a,d,Date.now())?await send(d,payload,pair):410
  }catch{job.status=503}
  if(ok(job.status))sent++
 }));
 const done=await modify(store,devices=>{
  for(const {d,next,status} of jobs){
   const i=devices.findIndex(x=>x.stamp===d.stamp&&x.pending===d.pending);if(i<0)continue;
   if(expired(status)){devices.splice(i,1);continue}
   const x=devices[i];delete x.pending;delete x.until;
   if(ok(status)){x.seen=next;x.last=now;x.failed=0}
   else{x.failed=(x.failed||0)+1;if(x.failed>=3){x.seen=next;x.failed=3}}
  }
 });
 return {sent,attempted:jobs.length,conflict:!!done.error}
}

