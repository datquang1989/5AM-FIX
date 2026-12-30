import {assign36,prefix36} from './names36.mjs';
import {readRecord,writeRecord} from './safe-store.mjs';
import {code} from './ready34.mjs';
const KEY='account-names-v36';
export const namesOf36=rows=>new Map((rows||[]).filter(r=>!r.retired).map(r=>[r.id,r.name]));
export async function directory36(s,auth){
 const ms=s.members.filter(m=>m?.id!=null);
 for(let retry=0;retry<5;retry++){
  const {data,etag}=await readRecord(auth,KEY),rows=data?.rows||[],names=namesOf36(rows);
  if(ms.every(m=>names.get(String(m.id))?.startsWith(prefix36(m))))return names;
  // Reserve pre-upgrade names already in use, including old TV-M names belonging to women.
  const legacy=new Map(),candidates=ms.filter(m=>/^m[0-9]{2,7}$/.test(String(m.id))&&!names.has(String(m.id)));
  for(let i=0;i<candidates.length;i+=20)await Promise.all(candidates.slice(i,i+20).map(async m=>{
   const key=code(m.id),a=await auth.get(key,{type:'json'});
   if(a&&a.legacy36!==false&&String(a.memberId)===String(m.id))legacy.set(String(m.id),key)
  }));
  const next=assign36(ms,rows,legacy);
  // Retain disused legacy aliases so they are never assigned to another member.
  const occupied=new Set(next.map(r=>r.name));
  for(const [id,name] of legacy)if(!occupied.has(name))next.push({id,name,retired:true});
  if(await writeRecord(auth,KEY,{rows:next},etag))return namesOf36(next)
 }
 throw Error('Bảng tên đăng nhập vừa thay đổi. Vui lòng tải lại.')
}
export async function loginKey36(s,auth,input){
 const rows=(await auth.get(KEY,{type:'json'}))?.rows||[],row=rows.find(r=>!r.retired&&r.name===input);
 if(row){
  const m=s.members.find(m=>String(m.id)===row.id);
  return m&&input.startsWith(prefix36(m))?{key:code(row.id),id:row.id}:null
 }
 if(/^TV-(?:M[0-9]{1,7}|[A-F0-9]{12})$/.test(input))return {key:input,legacy:true};
 return null
}
