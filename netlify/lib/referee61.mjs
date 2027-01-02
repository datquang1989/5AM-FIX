import {namesOf36} from './account-directory36.mjs';
// Referee assignments live alongside the authoritative event in one conditional state write.
// Never accept an assignment map, court, lineup or match object supplied by a scorer.
import {randomUUID,createHash} from 'node:crypto';
import {readRecord,writeRecord,snapshotBefore,conflict} from './safe-store.mjs';
import {code} from './ready34.mjs';
import {eligible,epoch,findMember,hasSession,log42} from './roles42.mjs';
import {prepareScores,legalScore} from './score-safety.mjs';
import {integrity60} from './integrity60.mjs';
const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'cache-control':'no-store'}});
const fail=(error,status=409)=>reply({error},status);
const stale=()=>fail('Phân công hoặc trận đấu đã thay đổi. Tải lại để kiểm tra.');
const byId=(s,id)=>s?.events?.find(e=>String(e.id)===String(id));
const pool=s=>Array.isArray(s?._ref61)?s._ref61:[];
const active=e=>e&&!e.lock&&!e.signupDraft23&&['mini','giai'].includes(e.kind)&&['upcoming','live'].includes(e.status)&&e.type!=='att'&&e.rounds?.some(r=>r.matches?.length);
const assigned=(s,e)=>pool(s).filter(t=>t.eventId===String(e.id)&&t.epoch===epoch(s));
const eligibleRef=(a,s,id)=>!!(a&&String(a.memberId)===id&&eligible(a,s)&&!a.guest36&&!a.locked&&!a.mustChange);
const issuance=a=>a.issuance30||'legacy';
const courtKey=x=>/^(?:[1-9]|[12]\d|3[0-2])$/.test(String(x))?String(x):'';
function court(e,r,m,i){
 const plan=['rrP','rrQ'].includes(e.type)&&e.plan?.courts?(i%e.plan.courts+1):'';
 const scheduled=m.ct&&m.at!=null?m.ct:r.ct&&Number.isFinite(r.at)?r.ct:m.ct||r.ct;
 return courtKey(m.live58?.ct||m.finish58?.ct||scheduled||plan)
}
function courts(e){
 const keys=new Set(Array.from({length:Math.max(0,Math.min(32,+e.nc||+e.plan?.courts||0))},(_,i)=>String(i+1)));
 e.rounds.forEach(r=>r.matches.forEach((m,i)=>{const k=court(e,r,m,i);if(k)keys.add(k)}));
 return [...keys].sort((a,b)=>a-b)
}
const eventKey=e=>JSON.stringify([e.kind,e.own,e.date,e.session,e.t0,e.t1]);
export function retain61(next,cur,restore=false){
 delete next._ref61;
 if(restore||!cur)return;
 const keep=pool(cur).filter(t=>{
  const a=byId(cur,t.eventId),e=byId(next,t.eventId),m=findMember(next,t.memberId);
  return active(a)&&active(e)&&eventKey(a)===eventKey(e)&&!(a.status==='live'&&e.status!=='live')&&t.epoch===epoch(next)&&m&&!m.inactive&&!m.guest&&courts(e).includes(t.ct)
 });
 if(keep.length)next._ref61=keep
}
export function window61(e,now=Date.now()){
 if(e?.paused63)return 'Giải đang tạm dừng. Chờ thông báo của Ban tổ chức.';
 if(!active(e)||e.status!=='live')return 'Chờ Chủ kèo bắt đầu sự kiện.';
 const minutes=x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x)?+x.slice(0,2)*60+ +x.slice(-2):null;
 const day=Date.parse(e.date+'T00:00:00+07:00'),start=minutes(e.t0)??0,end=minutes(e.t1)??1440;
 if(!Number.isFinite(day)||end<=start)return 'Chủ kèo cần kiểm tra ngày và giờ thi đấu.';
 if(now<day+start*60000)return 'Chưa đến giờ sự kiện.';
 if(now>=day+end*60000)return 'Đã hết giờ sự kiện.';
 return ''
}
function mine(s,a){
 const id=String(a.memberId);
 return pool(s).filter(t=>t.memberId===id&&t.epoch===epoch(s)&&t.issuance===issuance(a)&&active(byId(s,t.eventId)))
}
// This opaque partition key never grants access. Reissuing the account rotates it.
export const deskKey62=(s,a)=>signature(['desk62',epoch(s),a.memberId,issuance(a)]);
const receipt62=(t,b)=>signature([t.grant,b.nonce62,b.ticket,b.ri,b.mi,b.op,b.a,b.b]);
export function duties61(s,a){
 if(!eligibleRef(a,s,String(a.memberId)))return [];
 return mine(s,a).flatMap(t=>{
  const e=byId(s,t.eventId),why=window61(e);
  if(e.date<new Date(Date.now()+7*3600000).toISOString().slice(0,10))return [];
  return [{eventId:t.eventId,ct:t.ct,name:e.name,date:e.date,place:e.place||'',t0:e.t0||'',t1:e.t1||'',why}]
 })
}
async function store61(store,entry,s){
 s._rev=(s._rev||0)+1;
 if(JSON.stringify(s).length>4000000)return fail('Dữ liệu vượt giới hạn lưu.',413);
 await snapshotBefore('state',entry);
 return await writeRecord(store,'state',s,entry.etag,'Nghiệp vụ trọng tài',entry)?null:conflict()
}
const signature=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
async function directory(s,auth){
 const labels=namesOf36((await auth.get('account-names-v36',{type:'json'}))?.rows);
 const out=[],ms=s.members.filter(m=>!m.guest&&!m.inactive);
 for(let i=0;i<ms.length;i+=20)await Promise.all(ms.slice(i,i+20).map(async m=>{
  const id=String(m.id),a=await auth.get(code(id),{type:'json'});
  if(eligibleRef(a,s,id))out.push({id,name:m.name,username:labels.get(id)||a.username||id,issued:signature(issuance(a))})
 }));
 return out.sort((a,b)=>a.name.localeCompare(b.name,'vi'))
}
export async function manage61(store,auth,b,admin,hid,actor){
 const op=b.duty61,entry=await readRecord(store,'state'),s=entry.data,e=byId(s,op.eventId);
 if(!active(e)||!admin&&(!hid||e.own!==hid))return fail('Không có quyền phân công cho sự kiện này.',403);
 // Concurrent scoring elsewhere should not invalidate a pending handover.
 const stamp=signature([e.id,eventKey(e),e.status,e.type,courts(e),assigned(s,e).map(x=>x.grant)]);
 const view=async()=>{
  const people=await directory(s,auth);
  const rows=assigned(s,e).map(t=>({ct:t.ct,id:t.memberId,name:findMember(s,t.memberId)?.name||'Thành viên',valid:people.some(x=>x.id===t.memberId&&x.issued===signature(t.issuance))}));
  return {stamp,eventId:String(e.id),name:e.name,why:window61(e),people:people.map(({issued,...p})=>p),courts:courts(e),rows,rev:s._rev,history:(e.refLog61||[]).slice(0,40)}
 };
 if(op.op==='list')return reply(await view());
 if(op.stamp!=null?op.stamp!==stamp:b._rev!==s._rev)return stale();
 const ct=courtKey(op.ct);
 if(!ct||!courts(e).includes(ct)||!['grant','revoke'].includes(op.op))return fail('Chọn sân hợp lệ.',400);
 const current=assigned(s,e),prev=current.find(t=>t.ct===ct);
 const list=pool(s).filter(t=>t!==prev);
 let label='';
 if(op.op==='grant'){
  const id=String(op.memberId),a=await auth.get(code(id),{type:'json'});
  if(!eligibleRef(a,s,id))return fail('Chọn thành viên đã kích hoạt tài khoản.');
  if(current.some(t=>t.memberId===id&&t.ct!==ct))return fail('Thành viên đã phụ trách sân khác trong sự kiện. Thu hồi sân cũ trước.');
  list.push({eventId:String(e.id),ct,memberId:id,epoch:epoch(s),issuance:issuance(a),grant:randomUUID()});
  label=(prev?'Thay bằng ':'Phân công ')+findMember(s,id).name;
 }else{
  if(!prev)return stale();
  label='Thu hồi quyền'
 }
 s._ref61=list;
 const who=actor?.name||(admin?'Quản trị':'Chủ kèo '+hid);
 record61(e,ct,who,label+(prev?' · trước đó '+(findMember(s,prev.memberId)?.name||prev.memberId):''));
 const err=await store61(store,entry,s);if(err)return err;
 await log42(actor,'Trọng tài sân '+ct,label);
 return reply({ok:true,rev:s._rev})
}
function record61(e,ct,who,action){
 e.refLog61=[{at:Date.now(),ct,who,action},...(e.refLog61||[])].slice(0,200)
}
function lineup61(e,r,m){
  const whole=['noi','wc'].includes(m.fmt),db=m.fmt==='db';
  const side=k=>whole?e.teams?.[r.tie?.[k]]?.players:db?(k?m.ob:m.oa):(k?m.pairB:m.pairA);
  const a=side(0)||[],b=side(1)||[],ids=[...a,...b].map(String);
  return {whole,db,a,b,ids}
}
function board(s,e,t){
 const busy=new Set();
 for(const r of e.rounds)for(const m of r.matches)if(m.live58&&String(m.live58.ct)!==t.ct){
  for(const id of lineup61(e,r,m).ids)busy.add(id)
 }
 const me=t.memberId,items=[],why=window61(e),lookup=new Map(s.members.map(m=>[String(m.id),m.name]));
 const invalid=integrity60.review(e);
 const read=integrity60.scan61(e);
 for(const [ri,r] of e.rounds.entries())for(const [mi,m] of r.matches.entries()){
  if(court(e,r,m,mi)!==t.ct)continue;
  const {ok,done,q}=read(r,m);
  if(!ok)continue;
  const {whole,db,a,b,ids}=lineup61(e,r,m);
  const complete=a.length&&b.length&&(whole||db&&a.length===4&&b.length===4||!db&&a.length===b.length)&&ids.every(id=>lookup.has(id))&&(db||new Set(ids).size===ids.length);
  const blocked=invalid||(!complete?'Chờ Chủ kèo xếp đủ đội hình.':ids.includes(me)?'Bạn thi đấu trận này. Chủ kèo cần ghi điểm.':m.lk||m.finish58||done?'Trận đã chốt.':m.sa!=null||m.sb!=null?'Đang nhập trong Kết quả. Liên hệ Chủ kèo.':ids.some(i=>busy.has(i))?'Chờ VĐV kết thúc trận ở sân khác.':'');
  const name=(v,k)=>whole?(e.teams?.[r.tie?.[k]]?.name||'Chờ xếp đội'):v.map(i=>lookup.get(String(i))).filter(Boolean).join(' & ')||'Chờ xếp người';
  const ticket=signature([t.grant,t.seq62||0,e.id,eventKey(e),ri,mi,r.n,r.stage,r.tie,m.fmt,ids,q,t.ct,m.live58,m.sa,m.sb,m.lk,m.at,r.at]);
  items.push({ri,mi,round:r.n||ri+1,stage:r.stage||'group',fmt:m.fmt,a:name(a,0),b:name(b,1),ct:t.ct,ticket,blocked,done,run:!!m.live58,sa:m.live58?.a??m.sa,sb:m.live58?.b??m.sb,to:q.to,by:q.by})
 }
 const on=items.find(x=>x.run);
 if(on)for(const x of items)if(x!==on&&!x.done&&!x.blocked)x.blocked='Chờ trận đang đánh kết thúc.';
 return {eventId:t.eventId,name:e.name,ct:t.ct,why,items,rev:s._rev}
}
export async function ref61(store,auth,c,b){
 const denied=()=>fail('Bạn không còn quyền trên sân này. Hãy tải lại hoặc liên hệ Chủ kèo.',403);
 for(let attempt=0;attempt<4;attempt++){
  const entry=await readRecord(store,'state'),s=entry.data,a=await auth.get(c.username,{type:'json'});
  if(!s||!eligibleRef(a,s,b.expected34)||!hasSession(a,c.token))return denied();
  const t=mine(s,a).find(x=>x.eventId===b.eventId&&x.ct===b.ct);
  if(!t)return denied();
  const e=byId(s,t.eventId),p=board(s,e,t);
  const tag=b.nonce62;
  if(tag!==undefined&&(typeof tag!=='string'||!(/^[a-f0-9-]{36}$/i.test(tag))))return fail('Mã gửi không hợp lệ.',400);
  if(b.op==='board'){
   // Only expose receipt IDs to this active referee. Never include credentials in the board.
   const query=b.check62;
   const received62=query&&typeof query.nonce62==='string'&&t.receipts62?.some(r=>r.id===query.nonce62&&r.digest===receipt62(t,query));
   return reply({...p,received62:!!received62})
  }
  const receipt=tag&&receipt62(t,b),prior=tag&&t.receipts62?.find(r=>r.id===tag);
  if(prior)return prior.digest===receipt?reply({...p,ok:true,duplicate62:true}):stale();
  if(p.why)return fail(p.why,403);
  if(!['start','publish','finish'].includes(b.op)||b.memberId!==undefined)return fail('Thao tác không hợp lệ.',400);
  const x=p.items.find(x=>x.ri===b.ri&&x.mi===b.mi);
  if(!x||x.ticket!==b.ticket||x.done||x.run!==(b.op!=='start'))return stale();
  if(x.blocked)return fail(x.blocked);
  const at=Date.now(),next=structuredClone(s),event=byId(next,t.eventId),m=event.rounds[x.ri].matches[x.mi];
  const points=b.op==='start'?[0,0]:[b.a,b.b];
  if(!points.every(n=>Number.isInteger(n)&&n>=0&&n<=99))return fail('Điểm từ 0 đến 99.',400);
  if(b.op==='finish'){
   if(!legalScore(b.a,b.b,x.to,x.by))return fail('Tỷ số chưa đúng luật.',400);
   Object.assign(m,{sa:b.a,sb:b.b,lk:1,finish58:{at,ct:t.ct}});delete m.live58
  }else m.live58={ct:t.ct,at:m.live58?.at||at,a:points[0],b:points[1]};
  const err=prepareScores(next,s)||integrity60.review(event);if(err)return fail(err);
  // Commit the acknowledgement and the score in the same conditional write.
  const grant=next._ref61.find(row=>row.grant===t.grant);
  grant.seq62=(t.seq62||0)+1;
  if(receipt)grant.receipts62=[{id:tag,digest:receipt},...(t.receipts62||[])].slice(0,12);
  const actor=findMember(s,t.memberId);
  record61(event,t.ct,actor.name+' ('+t.memberId+')','Lượt '+x.round+' · trận '+(x.mi+1)+' · '+(b.op==='start'?'Bắt đầu':(b.op==='finish'?'Chốt ':'Điểm tạm ')+b.a+'–'+b.b));
  const out=await store61(store,entry,next);
  if(!out)return reply({...board(next,event,grant),ok:true});
  if(out.status!==409)return out
 }
 return stale()
}

