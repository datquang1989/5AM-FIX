// Private, per-site snapshots. Only the authenticated backup route serves archived content.
import {isDeepStrictEqual} from 'node:util';
import {getStore} from '@netlify/blobs';
import {randomUUID} from 'node:crypto';
import {sanitizedSnapshot} from './rsvp.mjs';
import {assign36} from './names36.mjs';
import {cleanRooms38,validNames38} from './archive38.mjs';

const domains=['state','fund','court'], limits={state:40,fund:40,court:40,daily:14,manual:10,safety:10};
const db=name=>getStore({name,consistency:'strong'}),archive=()=>db('p5am-history68');
const json={type:'json'},read=(s,k)=>s.getWithMetadata(k,json);
const rev=x=>Number(x?._rev??x?.rev??0);
const count=(k,v)=>k==='state'?[v.members?.length||0,v.events?.length||0,v.bets?.length||0]:k==='fund'?[v.tx?.length||0,v.dues45?.length||0]:[v.versions?.length||0];
const current=async()=>Promise.all(domains.map(k=>read(db('p5am'),k)));
const key=(id,k)=>'v/'+id+'/'+k;
async function immutable(s,k,v){
 const a=await s.set(k,JSON.stringify(v),{onlyIfNew:true});
 if(!a?.modified||!a.etag)throw Error('Không xác nhận được bản lưu.')
}
async function prepare(k,v){
 if(k!=='state')return v;
 const state={...sanitizedSnapshot(v)};
 delete state._ref61;delete state._accountEpoch22;delete state.fund;
 const rooms=cleanRooms38((state.challenge24?.rooms32||[]).map(r=>({at:0,...r})));
 if(state.challenge24){state.challenge24={...state.challenge24};delete state.challenge24.rooms32}
 const dir=await db('p5am-auth22').get('account-names-v36',json),members=state.members||[],ids=new Set(members.map(m=>String(m.id)));
 const names=assign36(members,dir?.rows||[]).map(({id,name,retired})=>({id,name,...(retired||!ids.has(id)?{retired:true}:{})}));
 if(!rooms||!validNames38(names,state))throw Error('Dữ liệu Team không hợp lệ.');
 state.rsvp21??=[];
 return {state,names,rooms}
}
const images=s=>[...new Set((s?.news||[]).flatMap(x=>x.imgs||[]).filter(x=>/^[a-f0-9]{16}$/.test(x)))];
async function remove(s,row){
 const parts=[...Object.keys(row.revs),...(row.images||[])];
 await Promise.allSettled(parts.map(k=>s.delete(key(row.id,k))))
}
async function publish(s,row){
 const band=row.band,idx='list/'+band;
 for(let i=0;i<8;i++){
  const rec=await read(s,idx),old=rec?.data||[];
  const all=[row,...old].sort((a,b)=>domains.includes(band)?b.revs[band]-a.revs[band]||Number(!!a.before)-Number(!!b.before):b.at-a.at);
  const top=all.filter((x,j)=>!domains.includes(band)||!j||x.revs[band]!==all[j-1].revs[band]).slice(0,limits[band]);
  if(!top.includes(row)){await remove(s,row);return false}
  const r=await s.set(idx,JSON.stringify(top),rec?{onlyIfMatch:rec.etag}:{onlyIfNew:true});
  if(r?.modified===false)continue;
  if(!r?.modified||!r.etag)throw Error('Chưa xác nhận lịch sử.');
  await Promise.all(old.filter(x=>!top.includes(x)).map(x=>remove(s,x)));
  return true
 }
 await remove(s,row);throw Error('Lịch sử đang được cập nhật.')
}
// Summary for the committed write, not a diff against today's data.
function describe68(k,prior,now){
 const out=[],a=prior||{};
 const delta=(label,old=[],next=[])=>{
  const keyed=rows=>new Map((rows||[]).map((r,i)=>[String(r.id??r.eventId??i),r]));
  const x=keyed(old),y=keyed(next);
  let add=0,drop=0,edit=0;
  for(const [id,item] of x)if(!y.has(id))drop++;else if(!isDeepStrictEqual(item,y.get(id)))edit++;
  for(const id of y.keys())if(!x.has(id))add++;
  const t=[add?'+'+add:'',edit?'sửa '+edit:'',drop?'bỏ '+drop:''].filter(Boolean);
  if(t.length)out.push(label+' '+t.join(', '))
 };
 if(k==='state'){
  for(const [name,label] of [['members','Hồ sơ'],['events','Hoạt động'],['bets','Kèo'],['news','Tin'],['rsvp21','Đăng ký']])delta(label,a[name],now[name]);
  delta('Ghép kèo',a.challenge24?.entries,now.challenge24?.entries);
  delta('Lời mời',a.challenge24?.rooms32,now.challenge24?.rooms32);
  if(!isDeepStrictEqual(a._ref61,now._ref61))out.push('Phân công trọng tài')
 }else if(k==='fund'){
  for(const [name,label] of [['tx','Giao dịch'],['dues45','Phải thu'],['balls','Nhật ký bóng']])delta(label,a[name],now[name]);
  if(!isDeepStrictEqual(a.open??null,now.open??null))out.push('Số dư đầu kỳ')
 }else delta('Phương án sân',a.versions,now.versions);
 return out.join(' · ')
}

// Capture the unmodified preimage on first use, or after an earlier interruption.
export async function record68(k,v,source,before=false,prior){
 const s=archive(),n=rev(v);
 if(before&&(await s.get('list/'+k,json))?.some(x=>x.revs[k]===n))return;
 const row={id:randomUUID(),band:k,at:Date.now(),revs:{[k]:n},counts:{[k]:count(k,v)},source,before};
 if(!before)row.summary=describe68(k,prior,v);
 await immutable(s,key(row.id,k),await prepare(k,v));
 await publish(s,row)
}
export async function checkpoint68(band,source,expected){
 const s=archive(),data=await current(),values=data.map((r,i)=>r?.data??[null,{rev:0,tx:[],balls:[],dues45:[]},{rev:0,versions:[]}][i]);
 const empty=!values[0];
 if(empty&&band==='safety')values[0]={team:{name:'Team chưa có dữ liệu'},members:[],events:[],bets:[],news:[],_rev:0};
 if(!values[0])throw Error('Chưa có dữ liệu Team.');
 const row={id:randomUUID(),band,source,empty,at:Date.now(),revs:{},counts:{},images:images(values[0])};
 domains.forEach((k,i)=>{
  row.revs[k]=rev(values[i]);row.counts[k]=count(k,values[i]);
  if(expected&&expected[k]!==row.revs[k])throw Error('Dữ liệu vừa thay đổi. Hãy tải lại và kiểm tra.')
 });
 try{
  const saved=await Promise.allSettled(domains.map(async(k,i)=>immutable(s,key(row.id,k),await prepare(k,values[i]))));
  if(saved.some(x=>x.status==='rejected'))throw Error('Chưa lưu đủ các nhóm dữ liệu.');
  for(let i=0;i<row.images.length;i+=4){
   const batch=await Promise.allSettled(row.images.slice(i,i+4).map(async id=>{
   const im=await db('p5am-img').getWithMetadata(id,{type:'arrayBuffer'});
   if(!im?.data)throw Error('Thiếu ảnh thông báo.');
   await immutable(s,key(row.id,id),{id,type:im.metadata?.type||'image/jpeg',data:Buffer.from(im.data).toString('base64')})
   }));
   if(batch.some(r=>r.status==='rejected'))throw Error('Thiếu ảnh thông báo.');
  }
  const live=db('p5am');
  const check=live.getMetadata?await Promise.all(domains.map(k=>live.getMetadata(k))):await current();
  if(check.some((x,i)=>x?.etag!==data[i]?.etag))throw Error('Dữ liệu thay đổi khi sao lưu.')
 }catch(e){await remove(s,row);throw e}
 if(!await publish(s,row))throw Error('Chưa tạo được mốc.');
 return row
}
const reply=(v,status=200)=>Response.json(v,{status,headers:{'cache-control':'no-store'}});
export async function route68(req,actor){
 const q=new URL(req.url).searchParams,s=archive(),band=q.get('band'),id=q.get('id');
 if(req.method==='POST'){
  const b=await req.json().catch(()=>null);
  if(!['manual','safety'].includes(b?.mode)||!req.headers.get('content-type')?.includes('application/json')||b.mode==='safety'&&!b.expected)return reply({error:'Yêu cầu không hợp lệ.'},400);
  try{return reply(await checkpoint68(b.mode,actor?.name||'Quản trị',b.expected))}
  catch{return reply({error:'Không tạo được mốc. Kiểm tra phiên bản dữ liệu, ảnh và kho lưu trữ.'},409)}
 }
 if(req.method!=='GET')return reply({},405);
 if(!id){
  const lists=await Promise.all(Object.keys(limits).map(k=>s.get('list/'+k,json)));
  const live=await current();
  return reply({rows:lists.flatMap(x=>x||[]).sort((a,b)=>b.at-a.at),live:Object.fromEntries(domains.map((k,i)=>[k,live[i]?rev(live[i].data):null]))})
 }
 if(!Object.hasOwn(limits,band))return reply({},400);
 const row=(await s.get('list/'+band,json)||[]).find(r=>r.id===id),part=q.get('part');
 if(!row||!(Object.hasOwn(row.revs,part)||row.images?.includes(part)))return reply({},404);
 const value=await s.get(key(id,part),json);
 return value?reply(value):reply({error:'Mốc không còn đủ dữ liệu.'},410)
}
