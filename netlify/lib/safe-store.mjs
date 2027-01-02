import {record68} from './history68.mjs';
const originals68=new WeakMap();
// Netlify Blobs v10+: use atomic conditional writes, not read-then-unconditional-set.
import { getStore } from "@netlify/blobs";
export const readRecord = async (store,key) => {
  const entry = await store.getWithMetadata(key,{type:"json"});
  if(entry && !entry.etag) throw new Error("Missing storage ETag");
  const result={data:entry?.data??null,etag:entry?.etag??null};
  if(result.data&&['state','court','fund'].includes(key))originals68.set(result,structuredClone(result.data));
  return result;
};
export const writeRecord = async (store,key,value,etag,source68,entry68) => {
  // set rather than setJSON, and require an actual ETag to reject ambiguous SDK acknowledgements.
  const result = await store.set(key,JSON.stringify(value),etag?{onlyIfMatch:etag}:{onlyIfNew:true});
  if(result?.modified===false)return false;
  if(result?.modified!==true||!result.etag)throw new Error("Storage write not confirmed");
  // Once acknowledged, a live write must never be retried because its history failed.
  if(source68)try{await record68(key,value,source68,false,originals68.get(entry68))}catch{console.error('History unavailable',key)}
  return true;
};
export const conflict = () => Response.json({conflict:true,error:"Dữ liệu đã thay đổi; tải bản mới nhất trước khi ghi."},{status:409,headers:{"cache-control":"no-store"}});
export const dayVN = () => new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Ho_Chi_Minh",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
export const snapshotBefore = async (name,entry) => {
  if(entry.data===null)return;
  const previous=originals68.get(entry)||entry.data;
  const baseline=record68(name,previous,'Trước lần lưu',true).catch(()=>console.error('History baseline unavailable',name));
  const store=getStore({name:"p5am-backup",consistency:"strong"});
  // One immutable snapshot per domain/day, created before the first successful or attempted mutation.
  const key=dayVN()+"/"+name;
  try {
    const [existing]=await Promise.all([store.getMetadata?store.getMetadata(key):store.getWithMetadata(key,{type:"json"}),baseline]);
    if(existing)return;
    await writeRecord(store,key,previous,null);
  } catch(e) { console.error("Pre-write snapshot failed",name,e.message);throw e; }
};
