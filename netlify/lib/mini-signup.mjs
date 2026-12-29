// v2.23: registration-first Mini Game. The event shell and RSVP are created atomically.
import {validId,validCap,canOpen,recordOf} from './rsvp.mjs';
export const MINI_TYPES=['rrT','rrP','rrQ','pair','psgl'];
const timeOk=t=>t===''||typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
export function buildMiniSignup(b,owner){
 const id=Number(b.eventId),name=typeof b.name==='string'?b.name.trim():'',place=typeof b.place==='string'?b.place.trim():'';
 if(!validId(b.eventId)||!Number.isSafeInteger(id)||id<=0||String(id)!==b.eventId||!name||name.length>80||place.length>60||
 !['sang','chieu','toi'].includes(b.session)||!MINI_TYPES.includes(b.type)||!validCap(b.capacity)||
 typeof b.common!=='boolean'||!timeOk(b.t0)||!timeOk(b.t1)||b.t0&&b.t1&&b.t1<=b.t0)return null;
 const e={id,kind:'mini',type:b.type,name,date:b.date,session:b.session,status:'upcoming',players:[],rounds:[],scoreV:2,signupDraft23:true,...(owner?{own:owner}:{}),...(place?{place}:{}),...(b.t0?{t0:b.t0}:{}),...(b.t1?{t1:b.t1}:{})};
 return canOpen(e)?e:null
}
const isDraft=e=>e?.signupDraft23===true;
const isFinal=e=>e?.signupFinalized23===true;
export const draftShape=e=>e.kind==='mini'&&MINI_TYPES.includes(e.type)&&e.status==='upcoming'&&!e.lock&&!e.teams&&!isFinal(e)&&e.players?.length===0&&e.rounds?.length===0;
export function guardMini(next,previous,{restore=false}={}){
 const before=new Map((previous?.events||[]).map(e=>[String(e.id),e]));
 for(const e of next.events||[]){
  const old=before.get(String(e.id));
  if(isDraft(e)){
   if(!draftShape(e))return 'Mini Game đang đăng ký: chưa được lập trận, bắt đầu hoặc ghi kết quả.';
   if(!restore&&!isDraft(old))return 'Tạo Mini Game mở đăng ký từ nút Đăng ký trước.';
  }
  if(restore)continue;
  if(isFinal(e)&&!isFinal(old)&&!isDraft(old))return 'Chưa có Mini Game đăng ký trước.';
  if(isFinal(old)&&(!isFinal(e)||isDraft(e)))return 'Mini Game đã chốt danh sách; không được xóa trạng thái chốt.';
  if(isDraft(old)&&!isDraft(e)){
   const r=recordOf(next,String(e.id));
   if(!isFinal(e)||e.kind!=='mini'||!MINI_TYPES.includes(e.type)||e.status!=='upcoming'||e.lock||!r||r.open||e.players.length<(/^rr/.test(e.type)||e.type==='pair'?4:2)||e.type==='pair'&&e.players.length%2!==0||
    e.rounds.some(r=>r.matches.some(m=>m.sa!=null||m.sb!=null)))return 'Cần đóng đăng ký và lập danh sách thi đấu trước khi bắt đầu.';
   const active=new Set((next.members||[]).filter(m=>!m.inactive).map(m=>String(m.id)));
   if(new Set(e.players.map(String)).size!==e.players.length||e.players.some(id=>!active.has(String(id))))return 'Danh sách thi đấu có người trùng, tạm nghỉ hoặc không tồn tại.';
  }
 }
 return ''
}
