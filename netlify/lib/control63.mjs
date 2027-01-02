import {readRecord,writeRecord,conflict,snapshotBefore} from './safe-store.mjs';
import {isDeepStrictEqual} from 'node:util';

const error=(error,status=409)=>Response.json({error},{status,headers:{'cache-control':'no-store'}});
const find=(s,id)=>s?.events?.find(e=>String(e.id)===String(id));
export async function command63(store,b,admin,hid,actor){
 const entry=await readRecord(store,'state'),s=entry.data,op=b.command63,e=find(s,op.eventId);
 if(!e||!admin&&(!hid||e.own!==hid))return error('Chỉ Quản trị hoặc Chủ kèo phụ trách được điều phối.',403);
 if(s._rev!==b._rev)return error('Dữ liệu đã đổi. Tải lại và kiểm tra trước khi tiếp tục.');
 if(!['giai','mini'].includes(e.kind)||e.status!=='live'||e.lock||e.signupDraft23||!e.rounds?.length||e.type==='att')return error('Sự kiện chưa bắt đầu hoặc đã kết thúc.');
 const pause=op.action==='pause';
 if(!pause&&op.action!=='resume'||pause===!!e.paused63)return error('Trạng thái giải đã thay đổi.');
 if(pause&&!['Mưa hoặc thời tiết xấu','Sự cố sân','Hỗ trợ y tế','Đối chiếu biên bản','Theo quyết định của BTC'].includes(op.reason))return error('Chọn lý do tạm dừng.',400);
 const at=Date.now(),who=actor?.name||(admin?'Quản trị':'Chủ kèo '+hid);
 const row={at,who,action:op.action,reason:pause?op.reason:e.paused63.reason};
 if(pause)e.paused63={at,reason:op.reason};else delete e.paused63;
 e.ops63=[row,...(Array.isArray(e.ops63)?e.ops63:[])].slice(0,80);
 // A pre-pause device must review its draft even after the event resumes.
 for(const t of s._ref61||[])if(t.eventId===String(e.id))t.seq62=(t.seq62||0)+1;
 s._rev++;
 if(JSON.stringify(s).length>4000000)return error('Dữ liệu vượt giới hạn lưu.',413);
 await snapshotBefore('state',entry);
 if(!await writeRecord(store,'state',s,entry.etag,'Điều hành · '+(actor?.name||hid||'Quản trị'),entry))return conflict();
 return Response.json({ok:true,rev:s._rev,event:e},{headers:{'cache-control':'no-store'}})
}
// Generic saves may neither manufacture a control transition nor edit a suspended event.
export function guard63(next,cur){
 for(const before of cur?.events||[]){
  if(!before.paused63)continue;
  const e=find(next,before.id);
  if(!e||!isDeepStrictEqual({...e,ops63:null,trail60:null,refLog61:null},{...before,ops63:null,trail60:null,refLog61:null}))return 'Giải đang tạm dừng. Tiếp tục giải trước khi thay đổi dữ liệu.'
 }
 for(const e of next.events){
  const old=find(cur,e.id);
  if(!isDeepStrictEqual(e.paused63,old?.paused63))return 'Dùng mục Điều phối để đổi trạng thái giải.';
  if(old?.ops63)e.ops63=old.ops63;else delete e.ops63
 }
 return ''
}

