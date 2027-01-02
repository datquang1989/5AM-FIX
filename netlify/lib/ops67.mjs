// Read-only aggregation for the authenticated administrator. Never return the underlying records.
import {code} from './ready34.mjs';
import {duties61} from './referee61.mjs';
import {dateVN,recordsOf,effectiveOpen,summary} from './rsvp.mjs';

export async function ops67(s,auth,status,day=dateVN()){
 const byId=new Map((s.events||[]).map(e=>[String(e.id),e]));
 const registrations=[];
 for(const rec of recordsOf(s)){
  const e=byId.get(String(rec.eventId));
  if(!e||e.lock||e.signupFinalized23||e.status!=='upcoming')continue;
  const {confirmed,waiting}=summary(rec);
  registrations.push({event:String(e.id),open:effectiveOpen(rec,e,day),common:!!rec.common,capacity:rec.capacity,confirmed,waiting})
 }
 const tally=()=>({active:0,none:0,reissue:0,pending:0,expired:0,locked:0});
 const members=tally(),guests=tally(),assigned=new Map();
 const people=(s.members||[]).filter(m=>m.id!=null&&!m.inactive);
 let complete=true;
 try{
  for(let i=0;i<people.length;i+=12){
   const batch=people.slice(i,i+12);
   const data=await Promise.all(batch.map(m=>auth.get(code(m.id),{type:'json'})));
   for(const [j,a] of data.entries()){
    const m=batch[j],state=a&&String(a.memberId)!==String(m.id)?'reissue':status(a,s,m);
    (m.guest?guests:members)[state]++;
    if(state!=='active'||m.guest)continue;
    for(const t of duties61(s,a)){
     const courts=assigned.get(t.eventId)||new Set();
     courts.add(String(t.ct));assigned.set(t.eventId,courts)
    }
   }
  }
 }catch{complete=false}
 return {rev:Number(s._rev||0),day,registrations,
  accounts:complete?{members,guests}:null,
  refs:complete?Array.from(assigned,([event,courts])=>({event,courts:[...courts]})):null}
}

