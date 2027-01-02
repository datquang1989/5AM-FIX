import {getStore} from '@netlify/blobs';
import {readRecord,writeRecord} from './safe-store.mjs';
import {epoch} from './roles42.mjs';

// Keep internal photos out of the public image route, event archive and Team state.
const response=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'private, no-store'}});
const key=(s,id)=>'face-'+Buffer.from(JSON.stringify([epoch(s),id])).toString('base64url');
const active=(s,id)=>s.members.some(m=>String(m.id)===id&&!m.guest&&!m.inactive);
function validPhoto(text){
 if(typeof text!=='string'||text.length>40000||!/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(text))return false;
 const raw=Buffer.from(text,'base64');
 if(raw.length<100||raw.toString('base64')!==text||raw.at(-2)!==255||raw.at(-1)!==217)return false;
 // The client encodes a fresh 192 px square. Do not keep EXIF, comments or outside links.
 let frame=false;
 for(let i=2;i+4<raw.length;){
  if(raw[i]!==255)return false;
  const tag=raw[i+1],n=raw.readUInt16BE(i+2);
  if(n<2||i+2+n>raw.length||tag===0xe1||tag===0xfe)return false;
  if(tag===0xc0||tag===0xc2){
   if(n<8||raw.readUInt16BE(i+5)!==192||raw.readUInt16BE(i+7)!==192)return false;
   frame=true
  }
  if(tag===0xda)return frame;
  i+=2+n
 }
 return false
}
export async function avatar53(s,b,id){
 const store=getStore({name:'p5am-avatars53',consistency:'strong'});
 try{
  if(b.action==='faces53'){
   if(!Array.isArray(b.ids)||b.ids.length>12)return response({error:'Mỗi lần xem tối đa 12 VĐV.'},400);
   const ids=[...new Set(b.ids.filter(x=>typeof x==='string'&&active(s,x)))];
   const rows=await Promise.all(ids.map(async id=>{
    const row=await store.get(key(s,id),{type:'json'});
    return {id,photo:row?.photo||'',revision:row?.revision||0}
   }));
   return response({rows})
  }
  if(b.action!=='photo53'||!id||id!==b.expected34||!active(s,id))return response({error:'Chỉ VĐV được thay ảnh của mình.'},403);
  if(b.photo!==''&&!validPhoto(b.photo))return response({error:'Ảnh chưa hợp lệ. Hãy chọn ảnh JPG hoặc PNG khác.'},400);
  const k=key(s,id),{data,etag}=await readRecord(store,k);
  const revision=data?.revision||0;
  if(b.revision!==revision||!await writeRecord(store,k,{photo:b.photo,revision:revision+1},etag))
   return response({error:'Ảnh vừa được cập nhật. Tải lại rồi chọn ảnh mới.'},409);
  return response({id,revision:revision+1})
 }catch{return response({error:'Chưa kết nối được kho ảnh. Hãy thử lại.'},503)}
}

