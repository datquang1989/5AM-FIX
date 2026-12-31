import {prefix36} from './names36.mjs';
export function sameRoster38(a,b){
 if(!a?.members?.length||a.members.length!==b?.members?.length||a.team?.name!==b.team?.name)return false;
 const line=m=>JSON.stringify([String(m.id),m.name,m.g,!!m.guest,!!m.inactive]);
 const old=new Set(a.members.map(line));
 return b.members.every(m=>old.has(line(m)))
}
export function validNames38(rows,state){
 if(!Array.isArray(rows))return false;
 const current=new Map(state.members.map(m=>[String(m.id),prefix36(m)])),seen=new Set();
 for(const r of rows){
  if(!r||typeof r.id!=='string'||!r.id.trim()||r.id.length>80||('retired' in r&&typeof r.retired!=='boolean')||typeof r.name!=='string'||!/^(?:TV-[MFU]|KH-M|KM-[FU])[0-9]{2,9}$/.test(r.name)||seen.has(r.name)||Object.keys(r).some(k=>!['name','id','retired'].includes(k)))return false;
  seen.add(r.name);
  if(r.retired===true)continue;
  if(!current.has(r.id)||!r.name.startsWith(current.get(r.id)))return false;
  current.delete(r.id)
 }
 return current.size===0
}
export function cleanRooms38(rooms,close=false){
 if(!Array.isArray(rooms))return null;
 const out=[],ids=new Set(),id=x=>typeof x==='string'&&x.length>0&&x.length<=80;
 for(const r of rooms){
  if(!r||!id(r.id)||ids.has(r.id)||!id(r.owner)||!['team','direct','offer','join'].includes(r.kind)||
     !['don','doi','c12','mlp'].includes(r.type)||!['pending','open','declined','closed','withdrawn','matched'].includes(r.status)||
     !['sang','chieu','toi'].includes(r.session)||!/^\d{4}-\d\d-\d\d$/.test(r.date)||!Number.isFinite(r.at)||
     ![r.a,r.b,r.yes,r.refs||[]].every(a=>Array.isArray(a)&&a.length<=8&&a.every(id))||
     typeof r.note!=='string'||r.note.length>120||!Number.isFinite(r.price)||!Number.isInteger(r.per))return null;
  ids.add(r.id);
  const {owner,kind,type,date,session,per,price,note,a,b,yes,at,status}=r;
  out.push({id:r.id,owner,kind,type,date,session,per,price,note,a,b,yes,at,shared34:r.shared34===true,
   status:close&&['open','pending'].includes(status)?'closed':status,...(r.refs?{refs:r.refs}:{})})
 }
 return out
}
