// Role grants are server-side, site-local and tied to one account issuance.
// The member cookie authenticates the person. A requested role only narrows access.
import {getStore} from '@netlify/blobs';
import {readRecord,writeRecord} from './safe-store.mjs';
import {code} from './ready34.mjs';
import {createHash,timingSafeEqual} from 'node:crypto';
const hash=x=>createHash('sha256').update(String(x)).digest('hex');
const equal=(a,b)=>timingSafeEqual(Buffer.from(hash(a),'hex'),Buffer.from(hash(b),'hex'));
export const COOKIE='p5am_member42';
export const sessionToken=req=>{const v=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';const m=/^(TV-(?:M[0-9]{1,7}|[A-F0-9]{12}))\.([A-Za-z0-9_-]{43})$/.exec(v);return m?{username:m[1],token:m[2]}:null};
export const findMember=(s,id)=>s?.members?.find(m=>String(m.id)===String(id));
export const epoch=s=>String(s?._accountEpoch22||'initial');
export const eligible=(a,s)=>{const m=a&&findMember(s,a.memberId);return !!m&&!m.inactive&&a.epoch===epoch(s)&&!!a.guest36===!!m.guest&&a.username===code(a.memberId)};
export const hasSession=(a,t)=>a?.sessions?.some(x=>x.exp>Date.now()&&equal(x.hash,hash(t)));
const store=()=>getStore({name:'p5am-auth22',consistency:'strong'});
const ROLES=['host','treasurer','admin'],key='team-roles-42';
export const hostCount42=()=>(Netlify.env.get('HOST_PASSWORD')||'').split(',').filter(x=>x.trim()).length;
const versionOf=a=>a.issuance30||'legacy';
export async function map42(auth,s){
 const rec=await readRecord(auth,key);
 if(!rec.data||rec.data.epoch!==epoch(s))rec.data={epoch:epoch(s),rev:0,rows:[],history:[]};
 return rec
}
export function grants42(map,a,s){
 if(!eligible(a,s)||a.guest36||a.locked)return {roles:[],slot:''};
 const row=map.rows.find(r=>r.id===String(a.memberId)&&r.issuance===versionOf(a));
 return {roles:row?.roles||[],slot:row?.slot||''}
}
export async function identity42(auth,s,a){
 const m=findMember(s,a.memberId),id=String(m.id);
 const g=grants42((await map42(auth,s)).data,a,s);
 return {id,name:m.name,roles:g.roles,hid:g.roles.includes('host')?g.slot||'u-'+a.username:''}
}
export async function setRoles42(auth,s,a,m,b,actor){
 const {data:map,etag}=await map42(auth,s);
 const fail=error=>({error});
 if(!a||!eligible(a,s)||m.guest||a.locked||a.mustChange&&a.tempUntil<=Date.now())return fail('Hãy cấp tài khoản thành viên hợp lệ trước.');
 const id=String(m.id),prior=grants42(map,a,s);
 if(actor?.id===id)return fail('Không thể tự thay đổi quyền.');
 if(!Array.isArray(b.roles)||b.roles.some(x=>!ROLES.includes(x)))return fail('Vai trò không hợp lệ.');
 const roles=ROLES.filter(x=>b.roles.includes(x));
 if(actor&&(roles.includes('admin')||prior.roles.includes('admin')))return fail('Chỉ Admin gốc được quản lý quyền Quản trị.');
 if(b.rev!==map.rev||b.issuance!==(a.issuance30||'legacy'))return fail('Quyền hoặc tài khoản đã thay đổi. Tải lại danh sách.');
 const slot=roles.includes('host')?b.slot||'':'';
 if(slot&&(!/^h[1-9]\d*$/.test(slot)||Number(slot.slice(1))>hostCount42()))return fail('Mã Chủ kèo cũ không hợp lệ.');
 const other=slot&&map.rows.find(r=>r.id!==id&&r.slot===slot);
 if(other){
  const current=await auth.get(code(other.id),{type:'json'});
  if(eligible(current,s)&&!current.locked&&!current.guest36&&other.issuance===versionOf(current))return fail('Mã Chủ kèo này đã được gắn với tài khoản khác. Thu hồi liên kết trước.')
 }
 const latest=await auth.get(code(m.id),{type:'json'});
 if(!eligible(latest,s)||latest.locked||versionOf(latest)!==versionOf(a))return fail('Tài khoản vừa thay đổi. Hãy tải lại.');
 map.rows=map.rows.filter(r=>r.id!==id&&(!other||r.id!==other.id));
 if(roles.length)map.rows.push({id,roles,slot,issuance:versionOf(a)});
 map.rev++;
 map.history.unshift({at:Date.now(),actor:actor?.name||'Admin gốc',actorId:actor?.id||'',subject:m.name,id,before:prior,after:{roles,slot}});
 map.history=map.history.slice(0,100);
 if(!await writeRecord(auth,key,map,etag))return fail('Có người vừa sửa quyền. Tải lại để kiểm tra.');
 return {ok:true,rev:map.rev}
}
export async function actions42(auth,s){
 const j=await auth.get('activity42',{type:'json'});
 return j?.epoch===epoch(s)?j.events:[]
}
export async function log42(actor,action,target=''){
 if(!actor)return;
 try{
  const auth=store(),event={at:Date.now(),actor:actor.name,actorId:actor.id,role:actor.role,action,target};
  for(let i=0;i<5;i++){
   const rec=await readRecord(auth,'activity42'),events=rec.data?.epoch===actor.epoch?rec.data.events:[];
   if(await writeRecord(auth,'activity42',{events:[event,...events].slice(0,150),epoch:actor.epoch},rec.etag))return
  }
  console.warn('Activity log busy')
 }catch{console.warn('Activity log unavailable')}
}
const blocked=()=>Response.json({error:'Phiên hoặc quyền đã thay đổi. Quay lại Thành viên để kiểm tra.'},{status:403,headers:{'cache-control':'no-store'}});
export function withStaff42(handler){
 const run=async(req,actor)=>{
  const response=await handler(req,actor);
  if(response instanceof Response){
   response.headers.set('x-content-type-options','nosniff');
   response.headers.set('referrer-policy','no-referrer');
   if(!response.headers.get('content-type')?.startsWith('image/'))response.headers.set('cache-control','no-store')
  }
  return response
 };
 return async req=>{
  if(!['GET','HEAD'].includes(req.method)){
   const source=req.headers.get('origin');
   if(source&&source!==new URL(req.url).origin||req.headers.get('sec-fetch-site')==='cross-site')return blocked()
  }
  if(!req.headers.has('x-team-role'))return run(req,null);
  const role=req.headers.get('x-team-role'),origin=req.headers.get('origin'),c=sessionToken(req);
  if(!c||!ROLES.includes(role)||req.headers.get('x-admin')||origin&&origin!==new URL(req.url).origin)return blocked();
  const auth=store(),[s,a]=await Promise.all([getStore({name:'p5am',consistency:'strong'}).get('state',{type:'json'}),auth.get(c.username,{type:'json'})]);
  if(!eligible(a,s)||a.guest36||a.locked||a.mustChange||!hasSession(a,c.token)||req.headers.get('x-team-member')!==encodeURIComponent(String(a.memberId)))return blocked();
  const person=await identity42(auth,s,a);
  if(!person.roles.includes(role))return blocked();
  if(role==='host'&&req.headers.has('x-team-owner')&&req.headers.get('x-team-owner')!==person.hid)return blocked();
  const actor={...person,role,epoch:epoch(s),admin:role==='admin',hid:role==='host'?person.hid:null};
  return run(req,actor)
 }
}
