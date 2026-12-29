// RSVP v2.21 lives in the same atomic state record. Tokens are never returned by ordinary state GET.
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
export const RSVP_KEY='rsvp21';
export const validId=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
export const validCap=v=>Number.isSafeInteger(v)&&v>=1&&v<=300;
export const validToken=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{32}$/.test(v);
export const choices=['none','yes','no'];
const validInt=v=>Number.isSafeInteger(v)&&v>=0;
const hash=t=>createHash('sha256').update(t).digest('hex');
export const makeToken=()=>{const token=randomBytes(24).toString('base64url');return {token,tokenHash:hash(token)}};
export const tokenMatches=(stored,token)=>validToken(token)&&typeof stored==='string'&&/^[a-f0-9]{64}$/.test(stored)&&timingSafeEqual(Buffer.from(stored,'hex'),Buffer.from(hash(token),'hex'));
export const recordsOf=s=>Array.isArray(s?.[RSVP_KEY])?s[RSVP_KEY]:[];
export const recordOf=(s,id)=>recordsOf(s).find(x=>x.eventId===String(id));
export const dateVN=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function validDay(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d}
export const canOpen=(e,day=dateVN())=>!!e&&!e.lock&&!e.signupFinalized23&&e.status==='upcoming'&&['tap','mini','giai'].includes(e.kind)&&validDay(e.date)&&e.date>=day;
export const canManage=(admin,hid,e)=>!!e&&(admin||!!hid&&e.own===hid&&['mini','giai'].includes(e.kind));
export const effectiveOpen=(r,e,day=dateVN())=>!!r?.open&&canOpen(e,day);
export const orderedYes=r=>(r?.entries||[]).filter(x=>x.choice==='yes').sort((a,b)=>a.order-b.order||a.memberId.localeCompare(b.memberId));
export function statusFor(r,id){
 const x=r?.entries?.find(x=>x.memberId===id);
 if(!x||x.choice==='none')return {status:'none'};
 if(x.choice==='no')return {status:'no'};
 const i=orderedYes(r).findIndex(x=>x.memberId===id);
 return i<r.capacity?{status:'confirmed'}:{status:'waiting',position:i-r.capacity+1};
}
export function summary(r){const yes=orderedYes(r).length;return {confirmed:Math.min(yes,r?.capacity||0),waiting:Math.max(0,yes-(r?.capacity||0)),declined:(r?.entries||[]).filter(x=>x.choice==='no').length}}
export const publicEvent=e=>({id:String(e.id),name:e.name,date:e.date,kind:e.kind,session:e.session||'',place:e.place||'',t0:e.t0||'',t1:e.t1||'',status:e.status});
export const cleanEntry=x=>({memberId:x.memberId,choice:x.choice,order:x.order,at:x.at});
export function managerView(state,e,r){
 return {event:publicEvent(e),record:r?{eventId:r.eventId,capacity:r.capacity,open:r.open,common:r.common===true,effectiveOpen:effectiveOpen(r,e),rev:r.rev,...summary(r),entries:r.entries.map(x=>({...cleanEntry(x),invited:!!x.tokenHash,...statusFor(r,x.memberId)}))}:null,canOpen:canOpen(e),stateRev:Number(state._rev||0)}
}
export function participantView(e,r,m){
 return {event:publicEvent(e),memberName:m.name,capacity:r.capacity,open:effectiveOpen(r,e),...summary(r),...statusFor(r,String(m.id)),...(e.signupFinalized23?{finalRoster:e.players.some(id=>String(id)===String(m.id))?'included':'excluded'}:{})}
}
export function responseChange(r,x,choice,at=Date.now()){
 if(x.choice===choice)return false;
 x.choice=choice;x.at=at;
 x.order=choice==='yes'?++r.seq:0;
 return true
}
export function backupRecords(s){
 return recordsOf(s).map(r=>({eventId:r.eventId,capacity:r.capacity,open:r.open,...(r.common===true?{common:true}:{}),rev:r.rev,seq:r.seq,entries:r.entries.map(cleanEntry)}))
}
// Validated backup records only. Do not restore live credentials. Close all restored registrations.
export function restoreRecords(input,cur){
 if(!Array.isArray(input)||input.length>2500)return null;
 const out=[],ids=new Set();
 for(const r of input){
  if(!r||!validId(r.eventId)||ids.has(r.eventId)||!validCap(r.capacity)||typeof r.open!=='boolean'||!validInt(r.rev)||!validInt(r.seq)||r.seq>=Number.MAX_SAFE_INTEGER-1||!Array.isArray(r.entries)||r.entries.length>1000)return null;
  ids.add(r.eventId);const entries=[],seen=new Set(),orders=new Set();
  for(const x of r.entries){
   if(!x||!validId(x.memberId)||seen.has(x.memberId)||!choices.includes(x.choice)||!validInt(x.at)||!validInt(x.order)||(x.choice==='yes'?(x.order<1||x.order>r.seq||orders.has(x.order)):x.order!==0))return null;
   seen.add(x.memberId);if(x.order)orders.add(x.order);entries.push(cleanEntry(x))
  }
  const oldRev=recordOf(cur,r.eventId)?.rev||0;
  if(Math.max(oldRev,r.rev)>=Number.MAX_SAFE_INTEGER)return null;
  out.push({eventId:r.eventId,capacity:r.capacity,open:false,common:false,rev:Math.max(oldRev,r.rev)+1,seq:r.seq,entries})
 }
 return out
}
export const sanitizedSnapshot=s=>s&&Array.isArray(s[RSVP_KEY])?{...s,[RSVP_KEY]:backupRecords(s)}:s;
