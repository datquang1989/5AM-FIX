import {ratings26} from '../lib/ratings26.mjs';
import {teamView} from '../lib/team-view.mjs';
import {getStore} from '@netlify/blobs';
import {invites32} from '../lib/invites32.mjs';
import {ownChallenge24,changeMember24,queue24} from '../lib/challenge24.mjs';
import {randomBytes,createHash,timingSafeEqual,scrypt as scryptCallback} from 'node:crypto';
import {promisify} from 'node:util';
import {readRecord,writeRecord,snapshotBefore} from '../lib/safe-store.mjs';
import {validId,recordOf,recordsOf,effectiveOpen,participantView,publicEvent,responseChange,dateVN} from '../lib/rsvp.mjs';
const scrypt=promisify(scryptCallback), hash=x=>createHash('sha256').update(String(x)).digest('hex');
const equal=(a,b)=>timingSafeEqual(Buffer.from(hash(a),'hex'),Buffer.from(hash(b),'hex'));
const pwdHash=async(p,salt)=>(await scrypt(p,salt,64)).toString('hex');
const code=id=>'TV-'+(/^m[0-9]{1,7}$/.test(String(id))?String(id).toUpperCase():hash(String(id)).slice(0,12).toUpperCase());
const cleanCode=x=>typeof x==='string'?x.trim().toUpperCase():'';
const CODE=/^TV-(?:M[0-9]{1,7}|[A-F0-9]{12})$/;
const COOKIE='p5am_member22', SESSION=14*86400_000, TEMP=7*86400_000, LIMIT=5, LOCK=15*60_000;
const cookie=(value,max)=>COOKIE+'='+value+'; Path=/api/member; Secure; HttpOnly; SameSite=Strict; Max-Age='+max;
const headers={'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'};
const reply=(data,status=200,token)=>Response.json(data,{status,headers:{...headers,...(token!==undefined?{'set-cookie':cookie(token,token?Math.floor(SESSION/1000):0)}:{})}});
const err=(msg,status=400)=>reply({error:msg},status);
const denied=()=>err('Tài khoản hoặc mật khẩu không hợp lệ; kiểm tra lại hoặc liên hệ Admin.',401);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const active=m=>!!m&&!m.inactive&&!m.guest;
const findMember=(s,id)=>(s?.members||[]).find(m=>String(m.id)===String(id));
const epoch=s=>String(s?._accountEpoch22||'initial');
const eligible=(a,s)=>!!a&&a.epoch===epoch(s)&&active(findMember(s,a.memberId))&&a.username===code(a.memberId);
const admin=req=>{let g='';try{g=decodeURIComponent(req.headers.get('x-admin')||'').trim()}catch{}const p=(Netlify.env.get('ADMIN_PASSWORD')||'').trim();return !!p&&!!g&&equal(p,g)};
const passwordValid=p=>typeof p==='string'&&p.length>=12&&p.length<=128&&p.trim()===p;
const sessionToken=req=>{const v=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';const m=/^(TV-(?:M[0-9]{1,7}|[A-F0-9]{12}))\.([A-Za-z0-9_-]{43})$/.exec(v);return m?{username:m[1],token:m[2]}:null};
const newSession=a=>{const token=randomBytes(32).toString('base64url'),now=Date.now();a.sessions=(a.sessions||[]).filter(x=>x.exp>now).slice(-4);a.sessions.push({hash:hash(token),exp:now+SESSION});return a.username+'.'+token};
const hasSession=(a,t)=>a?.sessions?.some(x=>x.exp>Date.now()&&equal(x.hash,hash(t)));
const acctStatus=(a,s,m)=>!active(m)?'inactive':!a?'none':!eligible(a,s)?'reissue':a.locked?'locked':a.mustChange&&a.tempUntil<=Date.now()?'expired':a.mustChange?'pending':'active';
const publicAccount=(a,s,m)=>({memberId:String(m.id),name:m.name,username:code(m.id),issued30:!!a,issuance30:a?.issuance30,issuedAt30:a?.issuedAt30,issueType30:a?.issueType30,status:acctStatus(a,s,m),guest:!!m.guest,inactive:!!m.inactive});
function home(s,a,eventId){
 const m=findMember(s,a.memberId),events=(s?.events||[]),id=String(m.id);
 const upcoming=events.filter(e=>e.date>=dateVN()&&e.status==='upcoming').sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const make=e=>{const r=recordOf(s,e.id);return {...publicEvent(e),registration:r&&(r.common===true||r.entries.some(x=>x.memberId===id)||e.signupFinalized23&&e.players?.some(x=>String(x)===id))?{...participantView(e,r,m),open:r.common===true&&effectiveOpen(r,e)}:null}};
 const selected=eventId?events.find(e=>String(e.id)===eventId):null;
 const history=events.filter(e=>e.status!=='upcoming'&&((e.players||[]).some(x=>String(x)===id)||(e.att||[]).some(x=>String(x)===id))).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,30).map(e=>({...publicEvent(e),attended:(e.att||[]).some(x=>String(x)===id)}));
 return {member:{id,name:m.name,username:a.username},teamName:s.team?.name||'5 A.M Pickleball Team',live29:events.filter(e=>e.status==='live'&&['mini','tap','giai'].includes(e.kind)).map(publicEvent),upcoming:upcoming.slice(0,60).map(make),selected:selected?make(selected):null,history}
}
async function context32(s,store,auth){
 const ready=new Set(),list=s.members.filter(active);
 for(let i=0;i<list.length;i+=20)await Promise.all(list.slice(i,i+20).map(async m=>{
  const a=await auth.get(code(m.id),{type:'json'});
  if(eligible(a,s)&&!a.locked&&(!a.mustChange||a.tempUntil>Date.now()))ready.add(String(m.id))
 }));
 const price=(await store.get('fund',{type:'json'}))?.bottlePrice;
 return {ready,price:Number.isSafeInteger(price)&&price>0?price:10000}
}
function engine32(s,q,opts){
 return invites32(s,q,{...opts,day:dateVN(),now:Date.now(),uid:()=>randomBytes(16).toString('hex'),newMatchId:()=>{
  let n=Date.now()*1000+randomBytes(2).readUInt16BE()%1000;while(s.bets.some(x=>String(x.id)===String(n)))n++;
  return n
 }})
}
function memberBoard32(s,id,opts,message){
 const hub=opts&&engine32(s,queue24(s),opts).view(id);
 if(hub){
  // Use the same current, per-discipline scores as the Team leaderboard.
  const scores=ratings26(s).ratings;
  for(const p of hub.people){
   const v=scores[p.id];
   if(Number.isFinite(v?.d))p.d=Number(v.d.toFixed(3));
   if(Number.isFinite(v?.s))p.s=Number(v.s.toFixed(3))
  }
 }
 return {member:{id,name:findMember(s,id).name},requests:ownChallenge24(s,id),...(hub?{hub}:{}),message}
}
async function counts33(s,me,auth){
 const day=dateVN(),rooms=queue24(s).rooms32||[];
 const candidates=rooms.filter(r=>r.date>=day&&(r.status==='open'||r.status==='pending'&&[...r.a,...r.b].includes(me)&&!r.yes.includes(me)));
 const ids=[...new Set(candidates.flatMap(r=>[...r.a,...r.b]))],ready=new Set();
 // Check only participants in relevant rooms, no account details in this response.
 for(let i=0;i<ids.length;i+=20)await Promise.all(ids.slice(i,i+20).map(async id=>{
  if(!active(findMember(s,id)))return;
  const a=await auth.get(code(id),{type:'json'});
  if(eligible(a,s)&&!a.locked&&(!a.mustChange||a.tempUntil>Date.now()))ready.add(id)
 }));
 const valid=candidates.filter(r=>[...r.a,...r.b].every(id=>ready.has(id)));
 return {invitationCount32:valid.filter(r=>r.status==='pending').length,openCount32:valid.filter(r=>r.status==='open').length}
}
export default async req=>{
 if(req.method!=='POST')return err('Phương thức không được hỗ trợ.',405);
 if(req.headers.get('x-app-version')!=='2.22')return err('Tải lại app v2.22.',426);
 const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return err('Yêu cầu không hợp lệ.',403);
 if(!String(req.headers.get('content-type')||'').startsWith('application/json'))return err('Yêu cầu không hợp lệ.',415);
 let b;try{const raw=await req.text();if(raw.length>6000)return err('Yêu cầu quá dài.',413);b=JSON.parse(raw);if(!b||typeof b!=='object')throw 0}catch{return err('Yêu cầu không hợp lệ.')}
 const store=getStore({name:'p5am',consistency:'strong'}),auth=getStore({name:'p5am-auth22',consistency:'strong'}),s=await store.get('state',{type:'json'});
 if(!s)return err('Chưa có dữ liệu Team. Admin cần hoàn tất khôi phục dữ liệu.',409);
 if(['list','issue','lock'].includes(b.action)){
  if(!admin(req)){await wait(350);return err('Chỉ Admin được quản lý tài khoản.',403)}
  if(b.action==='list'){
   const ms=(s.members||[]).filter(m=>m?.id!=null);
   // Limit concurrent requests for larger clubs.
   const accounts=[];for(let i=0;i<ms.length;i+=20){accounts.push(...await Promise.all(ms.slice(i,i+20).map(async m=>publicAccount(await auth.get(code(m.id),{type:'json'}),s,m))))}
   return reply({accounts})
  }
  const m=findMember(s,b.memberId);if(!m||b.action==='issue'&&!active(m))return err('Chỉ cấp tài khoản cho thành viên đang hoạt động (không phải khách mời).',409);
  const username=code(m.id),entry=await readRecord(auth,username),old=entry.data;
  if(old&&String(old.memberId)!==String(m.id))return err('Mã tài khoản trùng; liên hệ quản trị kỹ thuật.',409);
  if(b.action==='lock'){
   if(!old)return err('Chưa cấp tài khoản.',409);
   const a={...old,locked:true,sessions:[],fails:0,lockUntil:0};
   if(!await writeRecord(auth,username,a,entry.etag))return err('Tài khoản vừa thay đổi. Tải lại.',409);
   return reply({account:publicAccount(a,s,m)})
  }
  // Issuing again explicitly resets the old password and all remembered sessions.
  const temporaryPassword=randomBytes(15).toString('base64url'),salt=randomBytes(16).toString('hex');
  const a={memberId:String(m.id),username,issuance30:randomBytes(12).toString('hex'),issuedAt30:Date.now(),issueType30:old?'reissue':'first',epoch:epoch(s),salt,passwordHash:await pwdHash(temporaryPassword,salt),mustChange:true,tempUntil:Date.now()+TEMP,locked:false,sessions:[],fails:0,lockUntil:0};
  if(!await writeRecord(auth,username,a,entry.etag))return err('Tài khoản vừa thay đổi. Tải lại.',409);
  return reply({account:publicAccount(a,s,m),temporaryPassword})
 }
 if(b.action==='login'){
  const username=cleanCode(b.username),p=b.password;
  if(!CODE.test(username)||typeof p!=='string'||p.length>128||!p){await wait(350);return denied()}
  const entry=await readRecord(auth,username),a=entry.data;
  if(!eligible(a,s)||a.locked||a.mustChange&&a.tempUntil<=Date.now()||a.lockUntil>Date.now()){await wait(350);return denied()}
  // Reserve one attempt atomically before checking a guess. Concurrent attempts that lose CAS cannot guess.
  a.fails=(a.lockUntil&&a.lockUntil<=Date.now()?0:(a.fails||0))+1;a.lockUntil=a.fails>=LIMIT?Date.now()+LOCK:0;
  if(!await writeRecord(auth,username,a,entry.etag)){await wait(350);return denied()}
  const reserved=await readRecord(auth,username);
  if(!reserved.data||reserved.data.salt!==a.salt||reserved.data.locked||reserved.data.fails!==a.fails||!equal(await pwdHash(p,a.salt),a.passwordHash)){await wait(350);return denied()}
  a.sessions=reserved.data.sessions||[];a.fails=0;a.lockUntil=0;const token=newSession(a);
  if(!await writeRecord(auth,username,a,reserved.etag))return err('Tài khoản vừa thay đổi, thử lại.',409);
  return reply({mustChange:a.mustChange,memberName:findMember(s,a.memberId).name},200,token)
 }
 const c=sessionToken(req);if(!c)return denied();
 const entry=await readRecord(auth,c.username),a=entry.data;
 if(!eligible(a,s)||a.locked||a.mustChange&&a.tempUntil<=Date.now()||!hasSession(a,c.token))return reply({error:'Phiên đăng nhập hết hiệu lực. Đăng nhập lại.'},401,'');
 if(b.action==='logout'){
  a.sessions=a.sessions.filter(x=>!equal(x.hash,hash(c.token)));
  if(!await writeRecord(auth,c.username,a,entry.etag))return err('Tài khoản vừa thay đổi, thử lại.',409);
  return reply({ok:true},200,'')
 }
 if(b.action==='change'){
  if(!passwordValid(b.password)||typeof b.current!=='string'||b.current.length>128||!b.current||b.current===b.password)return err('Mật khẩu mới từ 12–128 ký tự, khác mật khẩu hiện tại, không có khoảng trắng hai đầu.');
  if(!equal(await pwdHash(b.current,a.salt),a.passwordHash)){await wait(350);return err('Mật khẩu hiện tại không đúng.',403)}
  a.salt=randomBytes(16).toString('hex');a.passwordHash=await pwdHash(b.password,a.salt);a.mustChange=false;delete a.tempUntil;a.sessions=[];a.fails=0;a.lockUntil=0;
  const token=newSession(a);
  if(!await writeRecord(auth,c.username,a,entry.etag))return err('Tài khoản vừa thay đổi, thử lại.',409);
  return reply({ok:true,mustChange:false},200,token)
 }
 if(a.mustChange)return reply({mustChange:true,memberName:findMember(s,a.memberId).name});
 const invite=['invite32','take32','reply32'].includes(b.action);
 if(b.action==='challengeHome')return reply(memberBoard32(s,a.memberId,b.withBoard32?await context32(s,store,auth):null));
 if(invite||['challengeRegister','challengeCancel'].includes(b.action)){
  const opts=invite||b.withBoard32?await context32(s,store,auth):null;
  // Spread concurrent writes in the same session, then re-read and revalidate before each conditional write.
  const deadline=Date.now()+6000;
  for(let i=0;i<12;i++){
   if(i){
    const delay=12+Math.floor(Math.random()*Math.min(420,25*2**i));
    if(Date.now()+delay>deadline)break;
    await new Promise(resolve=>setTimeout(resolve,delay))
   }
   const rec=await readRecord(store,'state'),next=rec.data?structuredClone(rec.data):null,latest=await auth.get(c.username,{type:'json'});
   if(!eligible(latest,next)||latest.locked||latest.mustChange||!hasSession(latest,c.token))return reply({error:'Phiên đăng nhập hết hiệu lực.'},401,'');
   const q=queue24(next),hub=engine32(next,q,opts);
   if(b.action==='challengeRegister'&&hub.busy(latest.memberId,{date:b.date,session:b.session}))return err('Bạn đã có đăng ký hoặc kèo trong buổi này.',409);
   const r=invite?hub.apply(latest.memberId,b):changeMember24(next,latest.memberId,b);
   if(invite)next.challenge24=q;
   if(r.error)return err(r.error,r.status);
   next._rev=Number(next._rev||0)+1;
   if(JSON.stringify(next).length>4_000_000)return err('Dữ liệu quá lớn.',413);
   await snapshotBefore('state',rec);
   if(await writeRecord(store,'state',next,rec.etag))return reply(memberBoard32(next,latest.memberId,opts,r.message));
  }
  return err('Nhiều người đang đăng ký. Bấm Tải lại để kiểm tra trước khi gửi lại.',409);
 }
 if(b.action==='challengeCounts33')return reply(await counts33(s,String(a.memberId),auth));
 if(b.action==='home'){
  const j=home(s,a,validId(b.eventId)?b.eventId:null);
  Object.assign(j,await counts33(s,String(a.memberId),auth));
  if(b.withTeam===true){
   j.teamView=teamView(s,b.personal29===true?{}:await store.get('fund',{type:'json'}));
   if(b.personal29===true)j.waiting29=ownChallenge24(s,a.memberId).filter(x=>x.status==='waiting');
   const m=findMember(s,a.memberId);
   j.teamView.registrations=recordsOf(s).flatMap(r=>{
    const e=s.events.find(x=>String(x.id)===r.eventId);
    if(!e||e.status!=='upcoming'||!(r.common||r.entries.some(x=>x.memberId===a.memberId)||e.signupFinalized23&&e.players?.some(i=>String(i)===a.memberId)))return [];
    return [{id:r.eventId,registration:{...participantView(e,r,m),open:r.common===true&&effectiveOpen(r,e),...(e.signupFinalized23?{finalRoster:e.players.some(i=>String(i)===a.memberId)?'included':'excluded'}:{})}}];
   })
  }
  return reply(j)
 }
 if(b.action!=='respond'||!validId(b.eventId)||!['yes','no'].includes(b.choice)||b.memberId!==undefined)return err('Thao tác không hợp lệ.');
 // Shared registration uses server-authenticated memberId only and shares the original RSVP queue.
 for(let i=0;i<5;i++){
  const rec=await readRecord(store,'state'),next=rec.data?structuredClone(rec.data):null;
  const latest=await auth.get(c.username,{type:'json'});
  if(!eligible(latest,next)||latest.locked||latest.mustChange||!hasSession(latest,c.token))return reply({error:'Phiên đăng nhập hết hiệu lực.'},401,'');
  const e=(next?.events||[]).find(x=>String(x.id)===b.eventId),r=recordOf(next,b.eventId);
  if(!e||!r||r.common!==true||!effectiveOpen(r,e))return err('Hoạt động chưa mở đăng ký chung hoặc đã đóng.',409);
  if(r.rev>=Number.MAX_SAFE_INTEGER-1||r.seq>=Number.MAX_SAFE_INTEGER-1)return err('Danh sách đăng ký không hợp lệ.',409);
  const id=String(latest.memberId);let x=r.entries.find(x=>x.memberId===id);
  if(!x){if(r.entries.length>=1000)return err('Danh sách đã quá lớn.',413);x={memberId:id,choice:'none',order:0,at:0};r.entries.push(x)}
  if(!responseChange(r,x,b.choice))return reply(home(next,latest,b.eventId));
  r.rev++;next._rev=Number(next._rev||0)+1;
  if(JSON.stringify(next).length>4_000_000)return err('Dữ liệu quá lớn.',413);
  await snapshotBefore('state',rec);
  if(await writeRecord(store,'state',next,rec.etag))return reply(home(next,latest,b.eventId))
 }
 return err('Có nhiều người đăng ký cùng lúc. Thử lại.',409)
};
export const config={path:'/api/member'};
