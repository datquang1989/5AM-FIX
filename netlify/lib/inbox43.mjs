// Personal snapshot, independent of team/ledger revisions. Never store invite links or passwords.
import {createHash} from 'node:crypto';
import {effectiveOpen,recordsOf,statusFor} from './rsvp.mjs';
import {queue24} from './challenge24.mjs';
import {invites32} from './invites32.mjs';
import {ready34} from './ready34.mjs';
import {legalScore} from './score-safety.mjs';
import {readRecord,writeRecord} from './safe-store.mjs';
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,24);
const sessions={sang:'Buổi sáng',chieu:'Buổi chiều',toi:'Buổi tối'};
const sports={mini:'Mini Game',giai:'Giải đấu',tap:'Tập luyện',don:'Kèo đơn',doi:'Kèo đôi',c12:'Kèo 1 chấp 2',mlp:'Team MLP'};
const join=(...x)=>x.filter(Boolean).join(' · ');
const has=(list,id)=>list?.some(i=>String(i)===id);
const dayVN=t=>new Date(t+25200000).toISOString().slice(0,10);
const short=d=>d?d.split('-').reverse().join('/'):'Chờ chốt ngày';
const clock=t=>new Date(t+25200000).toISOString().slice(11,16);
const at=(d,t)=>/^([01]?\d|2[0-3]):[0-5]\d$/.test(t||'')?Date.parse(d+'T'+t.padStart(5,'0')+':00+07:00'):NaN;
const tick=60000;
const stage=r=>({p3:'f',s2p:'s2'})[r.stage]||r.stage||'group';
function scoring(e,r){
 const ru={sys:'so',to:11,by:2,wc:11,noi:11,...e.rule,...e.sx?.[stage(r)]?.rule};
 const done=m=>{
  if(m.sa==null||m.sb==null||m.sa===m.sb)return false;
  if(!m.scoreV&&!e.scoreV)return true;
  return m.fmt==='db'?legalScore(m.sa,m.sb,21,2):['wc','noi'].includes(m.fmt)?legalScore(m.sa,m.sb,+ru[m.fmt],0):legalScore(m.sa,m.sb,+ru.to,+ru.by)
 };
 const games=r.matches||[],regular=games.filter(m=>m.fmt!=='db');
 const diff=ms=>ms.reduce((v,m)=>v+(m.sa>m.sb?1:-1),0);
 const db=regular.every(done)&&diff(regular)===0;
 const playable=m=>m.fmt!=='db'||db;
 const complete=games.length&&regular.every(done)&&games.filter(playable).every(done);
 const winner=complete&&(diff(games.filter(playable))||regular.reduce((s,m)=>s+m.sa-m.sb,0));
 return {ru,done,playable,winner}
}
// Same court offsets, simultaneous team rounds, deciding games and cross-midnight rules as slot30.
function duration(e,m,ru){
 const t={so11:20,ry11:12,ry15:16,ry21:24,wc11:13,noi11:13,...e.tm};
 const key=ru.sys==='rally'?'ry':'so';
 return Math.max(5,Math.round(m.fmt==='db'?t.ry21*.4:['noi','wc'].includes(m.fmt)?(e.tm?.[m.fmt+'11']??e.tm?.cp11??13)*ru[m.fmt]/11:t[key+ru.to]||t[key+'11']*ru.to/11))
}
export function slots43(e,id,names,now){
 const team=(e.teams||[]).findIndex(t=>has(t.players,id)),slots=[],wins=[0,0];
 const start=at(e.date,e.t0||({sang:'07:00',chieu:'13:00',toi:'18:00'}[e.session]||'07:00'));
 const need=Math.floor((e.legs||1)/2)+1;
 for(const [i,r] of (e.rounds||[]).entries()){
  if(e.legs>1&&Math.max(...wins)>=need&&!r.matches.some(m=>m.sa!=null||m.sb!=null))continue;
  const {ru,done,playable,winner}=scoring(e,r);
  if(winner)wins[winner>0?0:1]++;
  let pos=r.at;
  for(const [k,m] of (r.matches||[]).entries()){
   const own=!!m.ct&&Number.isFinite(m.at),ct=own?m.ct:r.ct,offset=own?m.at:pos;
   const standard=duration(e,m,ru),du=own?m.du||standard:standard;
   pos+=standard;
   if(!ct||!Number.isFinite(offset)||!playable(m)||done(m))continue;
   const left=m.fmt==='db'?m.oa:m.pairA,right=m.fmt==='db'?m.ob:m.pairB;
   const full=['wc','noi'].includes(m.fmt)&&team>=0&&r.tie?.includes(team);
   if(!full&&!has(left,id)&&!has(right,id))continue;
   const from=start+offset*tick,to=from+du*tick;
   if(!Number.isFinite(to)||to<=now||!(du>0))continue;
   const rival=full?e.teams[r.tie.find(x=>x!==team)]?.name:names(has(left,id)?right:left);
   const round=join('Vòng '+(r.n||i+1),r.matches.length>1?'Trận '+(k+1):'','Sân '+ct);
   slots.push({from,to,round,detail:join(short(dayVN(from)),clock(from),round,e.place?'Địa điểm '+e.place:'',rival?'Gặp '+rival:'',e.slock&&e.t0?'':'Dự kiến'),place:join(e.place,'Sân '+ct),tag:i+'-'+k})
  }
 }
 return slots.sort((a,b)=>a.from-b.from)
}
export function build43(s,id,ready,now,lead,wallet){
 const day=dayVN(now),rows=[],people=new Map(s.members.map(m=>[String(m.id),m.name]));
 const names=ids=>(ids||[]).filter(Boolean).map(i=>people.get(String(i))).filter(Boolean).join(' & ');
 const add=(base,group,title,detail,dest,priority,more={})=>{
  const row={base,group,title,detail,dest,priority,...more};
  if(row.calendar){row.uid=digest([id,base.replace(/^alarm:/,''),row.tag]);if(row.tag||row.end)row.end=row.to}
  row.key=digest([base,title,detail,more.version,more.from,more.to]);rows.push(row)
 };
 if(wallet?.due>0){
  const open=wallet.dues.filter(x=>x.left&&!x.reason);
  add('wallet45','wallet','Khoản cần đóng',open.length+' khoản · '+wallet.due.toLocaleString('vi-VN')+' ₫ · Xem chi tiết và kiểm tra trước khi nộp.',{view:'wallet'},4,{version:digest(open)})
 }
 const upcoming=(base,name,detail,dest,meta)=>{
  if(!lead||!meta.from||meta.from-now>lead*tick||now>=Math.min(meta.to,meta.from+15*tick))return;
  add('alarm:'+base,'schedule',now>=meta.from?'Đến giờ · '+name:'Sắp đến giờ · '+name,detail,dest,0,{...meta,alarm:true})
 };
 const q=queue24(s);
 if(q.rooms32?.length){
  const hub=invites32(s,q,{day,now,ready}).view(id);
  for(const r of [...hub.mine,...hub.closed]){
   const need=!r.yes.includes(id),by=people.get(String(r.owner))||'Thành viên';
   const open=r.status==='open',pending=r.status==='pending';
   if(!pending&&!open&&(r.date<day||r.owner!==id))continue;
   const type=r.kind==='team'||r.kind==='join'&&r.b.includes(id)?'Mời đồng đội':r.kind==='direct'?'Thách đấu trực tiếp':'Đề nghị nhận kèo';
   const title=open?'Đã lập đội · Tìm đối thủ':!pending?(r.status==='declined'?'Lời mời bị từ chối':'Lời mời đã khép lại'):need?by+' · '+type:'Đang chờ xác nhận · '+r.yes.length+'/'+(r.a.length+r.b.length);
   add('room:'+r.id,'challenge',title,join(sports[r.type],short(r.date),sessions[r.session],r.note),{view:'mine',room:r.id},pending&&need?1:5,{action:pending&&need,version:[r.status,r.yes,r.b]})
  }
 }
 for(const b of s.bets||[]){
  const side=has(b.a,id);
  if(!side&&!has(b.b,id)||b.date&&b.date<day||b.sa!=null&&b.sb!=null&&b.sa!==''&&b.sb!==''&&+b.sa!==+b.sb)continue;
  const base='bet:'+b.id,opp=names(side?b.b:b.a),partner=names((side?b.a:b.b||[]).filter(x=>String(x)!==id));
  const title=join(sports[b.type]||'Thách đấu',opp?'Gặp '+opp:'Chờ đối thủ');
  const detail=join(short(b.date),sessions[b.challengeSession24],b.note,partner?'Cùng '+partner:'');
  const dest={view:'bet',id:String(b.id),month:b.date?.slice(0,7)||''};
  // Only a leading time written by the invitation form counts. Never guess a time from free text.
  const from=b.date&&at(b.date,/^(\d{1,2}:\d{2})(?: · |$)/.exec(b.note||'')?.[1]);
  const meta=Number.isFinite(from)?{from,to:from+15*tick,calendar:title}:{};
  add(base,'challenge',title,detail,dest,3,meta);
  upcoming(base,title,detail,dest,meta)
 }
 const regs=new Map(recordsOf(s).map(r=>[r.eventId,r]));
 for(const e of s.events||[]){
  if(!e.date||!['mini','tap','giai'].includes(e.kind)||!['upcoming','live'].includes(e.status))continue;
  const eid=String(e.id),base='ev:'+eid,r=regs.get(eid),state=statusFor(r,id);
  const roster=has(e.players,id)||has(e.att,id)||e.teams?.some(t=>has(t.players,id));
  const excluded=e.signupFinalized23&&!roster;
  const slots=excluded?[]:slots43(e,id,names,now);
  const detail=join(sports[e.kind],short(e.date),e.t0||sessions[e.session],e.place);
  const dest={view:'event',kind:e.kind,id:eid};
  if(!slots.length&&e.date<day)continue;
  if(slots.length){
   const x=slots[0],way={view:'schedule',id:eid};
   const timesKnown=Number.isFinite(at(e.date,e.t0));
   const future=timesKnown?slots.filter(g=>g.from>now).map(g=>({uid:digest([id,base,g.tag]),from:g.from,end:g.to,place:g.place,calendar:join(e.name,g.round),detail:g.detail})):[];
   add(base,'schedule',e.name,x.detail,way,3,{...x,future,calendar:timesKnown?join(e.name,x.round):'',status:'court',version:slots.map(g=>[g.from,g.to,g.detail])});
   const near=slots.find(y=>y.from>now&&y.from<=now+lead*tick)||x;
   if(timesKnown)upcoming(base,e.name,near.detail,way,{...near,future,calendar:join(e.name,near.round)});
   continue
  }
  if(e.status==='live'&&!roster)continue;
  if(excluded){
   if(['waiting','confirmed'].includes(state.status))add(base,'registration','Ngoài danh sách chốt · '+e.name,detail,dest,2,{status:'excluded'});
  }else if(roster||state.status==='confirmed'){
   const status=roster?'roster':'confirmed',from=at(e.date,e.t0),end=at(e.date,e.t1);
   const meta=Number.isFinite(from)?{from,to:end>from?end:from+15*tick,place:e.place||'',calendar:e.name,end:end>from?end:undefined}:{};
   add(base,'registration',join(roster?'Có tên trong đội hình':'Đã có chỗ',e.name),detail,dest,3,{status,...meta});
   upcoming(base,e.name,detail,dest,meta)
  }else if(state.status==='waiting'){
   add(base,'registration','Chờ số '+state.position+' · '+e.name,detail,dest,4,{status:'waiting'})
  }else if(state.status==='none'&&r?.common&&effectiveOpen(r,e,day)){
   add(base,'registration','Mở đăng ký · '+e.name,detail,dest,6,{status:'open'})
  }
 }
 for(const n of (s.news||[]).filter(n=>n.title).reverse().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,5)){
  add('news:'+n.id,'team',n.title,join('Thông báo Team',n.date?short(String(n.date)):''),{view:'news',id:String(n.id)},7,{version:digest([n.body,n.upd,n.link,...(n.topic55||n.event55?[n.topic55,n.event55]:[])])})
 }
 return rows
}

// Compare only the last observed state. Reading a notice doesn't submit an RSVP or a challenge.
export async function inbox43(auth,s,a,b,now=Date.now(),wallet){
 const id=String(a.memberId);
 if(b.expected34!==id||b.memberId!==undefined)return {error:'Tải lại tài khoản trước khi xem thông báo.'};
 if(b.lead!==undefined&&![0,5,15,30,60].includes(b.lead))return {error:'Mốc nhắc không hợp lệ.'};
 if(b.read!==undefined&&(!Array.isArray(b.read)||b.read.length>150||!b.read.every(k=>typeof k==='string'&&/^[0-9a-f]{24}$/.test(k))))return {error:'Danh sách không hợp lệ.'};
 const storeKey='bell43-'+digest([id,a.epoch,a.issuance30||'legacy']);
 const rooms=(queue24(s).rooms32||[]).filter(r=>[...r.a,...r.b].includes(id));
 const ready=rooms.length?await ready34(s,auth,new Set(rooms.flatMap(r=>[...r.a,...r.b]))):new Set();
 for(let attempt=0;attempt<4;attempt++){
  const rec=await readRecord(auth,storeKey),last=rec.data||{items:[],lead:15,rev:0};
  const lead=b.lead??last.lead;
  const before=new Map(last.items.map(x=>[x.base,x]));
  const rows=build43(s,id,ready,now,lead,wallet);
  const marked=new Set(b.read||[]);
  const opened=new Set(rows.filter(r=>r.alarm&&marked.has(r.key)).map(r=>r.uid));
  for(const row of rows){
   const old=before.get(row.base),same=old?.key===row.key;
   if(same){row.change=old.change;row.seen=old.seen}
   else{
    row.seen=false;
    if(!old&&row.dest.view==='bet'&&!row.alarm)row.change='Kèo đã được xếp';
    if(old&&!row.alarm){
     if(old.status==='waiting'&&['confirmed','roster','court'].includes(row.status))row.change='Đã lên từ danh sách chờ';
     else if(old.status==='court'&&row.status==='court'&&old.tag===row.tag)row.change='Lịch thi đấu thay đổi';
     else if(old.status==='court'&&row.status==='court')row.change='Trận tiếp theo';
     else if(row.status==='court')row.change='Đã xếp sân';
     else if(row.dest.view==='bet')row.change='Kèo đã cập nhật';
     else if(row.status===old.status&&row.status!=='waiting'&&row.dest.view==='event')row.change='Thông tin hoạt động thay đổi'
    }
   }
   if(marked.has(row.key)||opened.has(row.uid))row.seen=true;
  }
  rows.sort((a,b)=>a.priority-b.priority||(a.from||Infinity)-(b.from||Infinity)||a.base.localeCompare(b.base));
  const items=rows.map(({base,key,status,tag,seen,change})=>({base,key,status,tag,seen,change}));
  const next={items,lead,rev:s._rev||0};
  if(last.rev>next.rev)return {error:'Dữ liệu vừa thay đổi. Vui lòng tải lại.'};
  if((lead!==last.lead||JSON.stringify(last.items)!==JSON.stringify(items))&&!await writeRecord(auth,storeKey,next,rec.etag))continue;
  // A due reminder replaces the card for that same match in the visible list.
  const alarms=new Set(rows.filter(r=>r.alarm).map(r=>r.uid));
  return {id,lead,now,rows:rows.filter(r=>r.alarm||!alarms.has(r.uid)).map(({base,version,tag,status,...r})=>r)}
 }
 return {error:'Thông báo đang đồng bộ. Vui lòng thử lại.'}
}
