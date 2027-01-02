import {withStaff42,log42} from '../lib/roles42.mjs';
import {signupAttempts41} from '../lib/retry41.mjs';
import {getStore} from '@netlify/blobs';
import {buildMiniSignup} from '../lib/mini-signup.mjs';
import {buildGuest27} from '../lib/guests27.mjs';
import {createHash,timingSafeEqual,randomUUID} from 'node:crypto';
import {readRecord,writeRecord,conflict,snapshotBefore} from '../lib/safe-store.mjs';
import {RSVP_KEY,validId,validCap,validToken,recordsOf,recordOf,canManage,canOpen,effectiveOpen,managerView,participantView,responseChange,backupRecords,summary,makeToken,tokenMatches,dateVN} from '../lib/rsvp.mjs';
const headers={'cache-control':'no-store','referrer-policy':'no-referrer'};
const reply=(data,status=200)=>Response.json(data,{status,headers});
const err=(message,status=400)=>reply({error:message},status);
const same=(a,b)=>timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());
function role(req){
 let pw='';try{pw=decodeURIComponent(req.headers.get('x-admin')||'').trim()}catch{}
 const adminPw=(Netlify.env.get('ADMIN_PASSWORD')||'').trim();
 const admin=!!pw&&!!adminPw&&same(pw,adminPw);
 const host=(Netlify.env.get('HOST_PASSWORD')||'').split(',').map(x=>x.trim()).filter(Boolean);
 const n=!admin&&pw?host.findIndex(x=>same(x,pw)):-1;
 return {admin,hid:n>=0?'h'+(n+1):null}
}
const eventOf=(s,id)=>(s?.events||[]).find(e=>String(e.id)===id);
const memberOf=(s,id)=>(s?.members||[]).find(m=>String(m.id)===id);
const accessDenied=()=>err('Không có quyền hoặc liên kết không còn hiệu lực.',403);
const denyAuth=async req=>{if(req.headers.get('x-admin'))await new Promise(r=>setTimeout(r,800));return accessDenied()};
async function commit(store,entry,state){
 if(JSON.stringify(state).length>4_000_000)return err('Dữ liệu quá lớn, liên hệ quản trị.',413);
 state._rev=Number(entry.data._rev||0)+1;
 await snapshotBefore('state',entry);
 return await writeRecord(store,'state',state,entry.etag,'Đăng ký hoạt động',entry)?null:conflict();
}
export default withStaff42(async (req,actor42)=>{
 const store=getStore({name:'p5am',consistency:'strong'}),url=new URL(req.url),auth=actor42||role(req);
 if(req.method==='GET'){
  if(!auth.admin&&!auth.hid)return denyAuth(req);
  const s=await store.get('state',{type:'json'});
  if(url.searchParams.has('backup'))return auth.admin?reply({rev:Number(s?._rev||0),records:backupRecords(s)}):accessDenied();
  // Aggregate only those events that the calling staff member can manage.
  if(url.searchParams.get('overview56')==='1'){
   const events=new Map((s?.events||[]).map(e=>[String(e.id),e])),rows=[],day=dateVN();
   for(const r of recordsOf(s)){
    const e=events.get(String(r.eventId));
    if(!canManage(auth.admin,auth.hid,e)||e.status!=='upcoming'||e.signupFinalized23||e.lock)continue;
    const {confirmed,waiting}=summary(r);
    rows.push({id:String(e.id),confirmed,waiting,capacity:r.capacity,open:effectiveOpen(r,e,day)})
   }
   return reply({rows})
  }
  const eventId=url.searchParams.get('event')||'',e=eventOf(s,eventId);
  if(!validId(eventId)||!canManage(auth.admin,auth.hid,e))return accessDenied();
  return reply(managerView(s,e,recordOf(s,eventId)))
 }
 if(req.method!=='POST')return err('Phương thức không được hỗ trợ.',405);
 if(req.headers.get('x-app-version')!=='2.21')return err('Tải lại app v2.21 để sử dụng đăng ký.',426);
 let b;try{const raw=await req.text();if(raw.length>8000)return err('Dữ liệu quá lớn.',413);b=JSON.parse(raw)}catch{return err('Dữ liệu không hợp lệ.')}
 const id=b?.eventId,action=b?.action;if(!validId(id))return err('Hoạt động không hợp lệ.');
 // Participant can only access the entry identified by its unguessable, event-scoped bearer token.
 if(action==='view'||action==='respond'){
  if(!validToken(b.token)||action==='respond'&&!['yes','no'].includes(b.choice))return accessDenied();
  for await(const attempt of signupAttempts41()){
   const entry=await readRecord(store,'state'),s=entry.data?structuredClone(entry.data):null,e=eventOf(s,id),r=recordOf(s,id);
   if(!e||!r||typeof e.date!=='string'||e.date<dateVN())return accessDenied();
   const x=r.entries.find(x=>tokenMatches(x.tokenHash,b.token));const m=x&&memberOf(s,x.memberId);
   if(!x||!m||m.inactive)return accessDenied();
   if(action==='view')return reply(participantView(e,r,m));
   if(!effectiveOpen(r,e))return err('Đăng ký đã đóng.',409);
   if(r.rev>=Number.MAX_SAFE_INTEGER-1||r.seq>=Number.MAX_SAFE_INTEGER-1)return err('Bộ đếm đăng ký không hợp lệ.',409);
   if(!responseChange(r,x,b.choice))return reply(participantView(e,r,m));
   r.rev++;
   const fail=await commit(store,entry,s);
   if(!fail)return reply(participantView(e,r,m));
   if(fail.status!==409)return fail;
  }
  return err('Có nhiều người đăng ký cùng lúc. Tải lại và thử lại.',409)
 }
 if(!auth.admin&&!auth.hid)return denyAuth(req);
 if(action==='createMini23'||action==='createTournament30'){
  const entry=await readRecord(store,'state'),s=entry.data?structuredClone(entry.data):null;
  if(!s||!Array.isArray(s.events)||!Array.isArray(s.members))return err('Chưa có dữ liệu Team.',409);
  if(!Number.isSafeInteger(b.stateRev)||Number(s._rev||0)!==b.stateRev)return conflict();
  if(eventOf(s,id)||recordOf(s,id))return err('Mã hoạt động đã tồn tại, tải lại trước khi tạo.',409);
  const e=buildMiniSignup(b,auth.admin?null:auth.hid);
  if(!e)return err('Kiểm tra tên, ngày, giờ, thể thức và số chỗ hợp lệ (1–300).');
  const r={eventId:id,capacity:b.capacity,open:true,common:b.common,rev:1,seq:0,entries:[]};
  s.events.push(e);s[RSVP_KEY]=[...recordsOf(s),r];
  const fail=await commit(store,entry,s);
  if(!fail)await log42(actor42,({createMini23:'Mở Mini Game',createTournament30:'Mở giải đấu',guest27:'Thêm khách',invite:'Tạo lời mời',manual:'Ghi đăng ký',config:'Cập nhật đăng ký',revoke:'Thu hồi lời mời'})[action],e.name||String(id));
  return fail||reply(managerView(s,e,r));
 }
 if(!['config','invite','revoke','manual','guest27'].includes(action))return err('Thao tác không hợp lệ.');
 const entry=await readRecord(store,'state'),s=entry.data?structuredClone(entry.data):null,e=eventOf(s,id);
 if(!s||!canManage(auth.admin,auth.hid,e))return accessDenied();
 let r=recordOf(s,id);
 if(r&&(r.rev>=Number.MAX_SAFE_INTEGER-1||r.seq>=Number.MAX_SAFE_INTEGER-1))return err('Bộ đếm đăng ký không hợp lệ.',409);
 if(!Number.isSafeInteger(b.rev)||b.rev!==(r?.rev||0))return conflict();
 if(action==='guest27'){
  if(!r||!canOpen(e))return err('Chỉ bổ sung người trước khi chốt và chưa quá ngày hoạt động.',409);
  if(r.entries.length>=1000)return err('Danh sách đăng ký quá lớn.',413);
  let guest;
  try{guest=buildGuest27(s.members,b.guest,'g'+randomUUID())}catch(ex){return err(ex.message)}
  const x={memberId:guest.id,choice:'none',order:0,at:0};
  s.members.push(guest);r.entries.push(x);responseChange(r,x,'yes');r.rev++;
  const fail=await commit(store,entry,s);
  if(!fail)await log42(actor42,({createMini23:'Mở Mini Game',createTournament30:'Mở giải đấu',guest27:'Thêm khách',invite:'Tạo lời mời',manual:'Ghi đăng ký',config:'Cập nhật đăng ký',revoke:'Thu hồi lời mời'})[action],e.name||String(id));
  return fail||reply({...managerView(s,e,r),addedGuest:guest})
 }
 if(action==='config'){
  if(!validCap(b.capacity)||typeof b.open!=='boolean'||b.common!==undefined&&typeof b.common!=='boolean'||!canOpen(e))return err('Chỉ cấu hình trước khi hoạt động bắt đầu và chưa quá ngày.',409);
  if(r&&b.capacity<summary(r).confirmed)return err('Số chỗ không thể thấp hơn số đã xác nhận; hãy đối chiếu/hủy trước.',409);
  if(!r){r={eventId:id,capacity:b.capacity,open:b.open,common:b.common===true,rev:0,seq:0,entries:[]};s[RSVP_KEY]=[...recordsOf(s),r]}
  else{r.capacity=b.capacity;r.open=b.open;if(b.common!==undefined)r.common=b.common}
 }else{
  if(!r||!validId(b.memberId))return err('Chưa cấu hình hoặc thành viên không hợp lệ.');
  const m=memberOf(s,b.memberId);let x=r.entries.find(x=>x.memberId===b.memberId);
  if(!m&&action!=='revoke')return err('Không tìm thấy thành viên.');
  if(action==='revoke'){
   if(!x)return err('Chưa có liên kết.');
   delete x.tokenHash;
  }else{
   if(!(action==='manual'?canOpen(e):effectiveOpen(r,e)))return err('Đăng ký đã đóng.',409);
   if(m.inactive&&!(action==='manual'&&b.choice==='no'))return err('Thành viên đang tạm nghỉ.',409);
   if(action==='manual'&&!['yes','no'].includes(b.choice))return err('Lựa chọn không hợp lệ.');
   if(!x){if(r.entries.length>=1000)return err('Danh sách đăng ký quá lớn.',413);x={memberId:b.memberId,choice:'none',order:0,at:0};r.entries.push(x)}
   if(action==='invite'){
    const {token,tokenHash}=makeToken();x.tokenHash=tokenHash;r.rev++;
    const fail=await commit(store,entry,s);
  if(!fail)await log42(actor42,({createMini23:'Mở Mini Game',createTournament30:'Mở giải đấu',guest27:'Thêm khách',invite:'Tạo lời mời',manual:'Ghi đăng ký',config:'Cập nhật đăng ký',revoke:'Thu hồi lời mời'})[action],e.name||String(id));
    return fail||reply({...managerView(s,e,r),token});
   }
   responseChange(r,x,b.choice)
  }
 }
 r.rev++;
 const fail=await commit(store,entry,s);
  if(!fail)await log42(actor42,({createMini23:'Mở Mini Game',createTournament30:'Mở giải đấu',guest27:'Thêm khách',invite:'Tạo lời mời',manual:'Ghi đăng ký',config:'Cập nhật đăng ký',revoke:'Thu hồi lời mời'})[action],e.name||String(id));
 return fail||reply(managerView(s,e,r))
});
export const config={path:'/api/rsvp'};
