import {ops67} from '../lib/ops67.mjs';
import {pushAction65,detach65} from '../lib/push65.mjs';
import {deskKey62,duties61,ref61} from '../lib/referee61.mjs';
import {avatar53} from '../lib/avatar53.mjs';
import {review52,versus52} from '../lib/result52.mjs';
import {wallet45} from '../lib/wallet45.mjs';
import {inbox43} from '../lib/inbox43.mjs';
import {COOKIE,sessionToken,eligible,hasSession,findMember,epoch,identity42,map42,grants42,setRoles42,hostCount42,actions42} from '../lib/roles42.mjs';
import {withStaff42,log42} from '../lib/roles42.mjs';
import {signupAttempts41} from '../lib/retry41.mjs';
import {directory36,loginKey36} from '../lib/account-directory36.mjs';
import {publicView} from './public-team.mjs';
import {memberSpec35} from '../lib/format35.mjs';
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
import {code,ready34} from '../lib/ready34.mjs';
const cleanCode=x=>typeof x==='string'?x.trim().toUpperCase():'';
const CODE=/^(?:TV-(?:M[0-9]{1,7}|[A-F0-9]{12})|(?:TV-[MFU]|KH-M|KM-[FU])[0-9]{2,9})$/;
const SESSION=14*86400_000, TEMP=7*86400_000, LIMIT=5, LOCK=15*60_000;
const cookie=(value,max)=>COOKIE+'='+value+'; Path=/api; Secure; HttpOnly; SameSite=Strict; Max-Age='+max;
const headers={'cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'};
const reply=(data,status=200,token)=>Response.json(data,{status,headers:{...headers,...(token!==undefined?{'set-cookie':cookie(token,token?Math.floor(SESSION/1000):0)}:{})}});
const err=(msg,status=400)=>reply({error:msg},status);
const denied=()=>err('Tài khoản hoặc mật khẩu không hợp lệ; kiểm tra lại hoặc liên hệ Admin.',401);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const active=m=>!!m&&!m.inactive;
const admin=req=>{let g='';try{g=decodeURIComponent(req.headers.get('x-admin')||'').trim()}catch{}const p=(Netlify.env.get('ADMIN_PASSWORD')||'').trim();return !!p&&!!g&&equal(p,g)};
const passwordValid=p=>typeof p==='string'&&p.length>=12&&p.length<=128&&p.trim()===p;
const newSession=a=>{const token=randomBytes(32).toString('base64url'),now=Date.now();a.sessions=(a.sessions||[]).filter(x=>x.exp>now).slice(-4);a.sessions.push({hash:hash(token),exp:now+SESSION});return a.username+'.'+token};
const acctStatus=(a,s,m)=>!active(m)?'inactive':!a?'none':!eligible(a,s)?'reissue':a.locked?'locked':a.mustChange&&a.tempUntil<=Date.now()?'expired':a.mustChange?'pending':'active';
const publicAccount=(a,s,m,names)=>({memberId:String(m.id),name:m.name,username:names.get(String(m.id)),g:m.g==='F'?'F':m.g==='M'?'M':'U',issued30:!!a,issuance30:a?.issuance30,issuedAt30:a?.issuedAt30,issueType30:a?.issueType30,status:acctStatus(a,s,m),guest:!!m.guest,inactive:!!m.inactive});
async function home(s,a,eventId,auth){
 const m=findMember(s,a.memberId),events=(s?.events||[]),id=String(m.id);
 const username=(await directory36(s,auth)).get(id);
 const upcoming=events.filter(e=>e.date>=dateVN()&&e.status==='upcoming').sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const make=e=>{const r=recordOf(s,e.id);return {...publicEvent(e),...memberSpec35(e),registration:r&&(r.common===true||r.entries.some(x=>x.memberId===id)||e.signupFinalized23&&e.players?.some(x=>String(x)===id))?{...participantView(e,r,m),open:r.common===true&&effectiveOpen(r,e)}:null}};
 if(m.guest){
  const rows=upcoming.filter(e=>['mini','giai','tap'].includes(e.kind)).map(make);
  return {member:{id,name:m.name,username,guest:true},teamName:s.team?.name||'5 A.M Pickleball Team',guestView36:publicView(s),upcoming:rows,selected:rows.find(x=>x.id===eventId)||null}
 }
 const selected=eventId?events.find(e=>String(e.id)===eventId):null;
 const history=events.filter(e=>e.status!=='upcoming'&&((e.players||[]).some(x=>String(x)===id)||(e.att||[]).some(x=>String(x)===id))).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,30).map(e=>({...publicEvent(e),attended:(e.att||[]).some(x=>String(x)===id)}));
 return {member:{id,name:m.name,username},teamName:s.team?.name||'5 A.M Pickleball Team',live29:events.filter(e=>e.status==='live'&&['mini','tap','giai'].includes(e.kind)).map(publicEvent),upcoming:upcoming.slice(0,60).map(make),selected:selected?make(selected):null,history}
}
async function context32(s,store,auth){
 const ready=await ready34(s,auth);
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
  versus52(s,hub,String(id));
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
 const candidates=rooms.filter(r=>r.date>=day&&(r.status==='open'||r.status==='pending'&&(r.kind!=='join'||r.b.includes(me)||r.b.length===2&&r.b.every(id=>r.yes.includes(id)))&&[...r.a,...r.b].includes(me)&&!r.yes.includes(me)));
 const ids=new Set(candidates.flatMap(r=>[...r.a,...r.b]));
 const ready=await ready34(s,auth,ids);
 const valid=candidates.filter(r=>[...r.a,...r.b].every(id=>ready.has(id)));
 return {invitationCount32:valid.filter(r=>r.status==='pending').length,openCount32:valid.filter(r=>r.status==='open').length}
}
export default withStaff42(async (req,actor42)=>{
 if(req.method!=='POST')return err('Phương thức không được hỗ trợ.',405);
 if(req.headers.get('x-app-version')!=='2.22')return err('Tải lại app v2.22.',426);
 const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return err('Yêu cầu không hợp lệ.',403);
 if(!String(req.headers.get('content-type')||'').startsWith('application/json'))return err('Yêu cầu không hợp lệ.',415);
 let b;try{const raw=await req.text();if(raw.length>42000)return err('Yêu cầu quá dài.',413);b=JSON.parse(raw);if(raw.length>6000&&b?.action!=='photo53')return err('Yêu cầu quá dài.',413);if(!b||typeof b!=='object')throw 0}catch{return err('Yêu cầu không hợp lệ.')}
 const store=getStore({name:'p5am',consistency:'strong'}),auth=getStore({name:'p5am-auth22',consistency:'strong'}),s=await store.get('state',{type:'json'});
 if(!s)return err('Chưa có dữ liệu Team. Admin cần hoàn tất khôi phục dữ liệu.',409);
 if(b.action==='ops67'){
  if(!actor42?.admin&&!admin(req)){await wait(350);return err('Chỉ Quản trị được xem Trung tâm điều hành.',403)}
  return reply(await ops67(s,auth,acctStatus))
 }
 if(['list','issue','first37','lock','grant42'].includes(b.action)){
  if(!actor42?.admin&&!admin(req)){await wait(350);return err('Chỉ Admin được quản lý tài khoản.',403)}
  const names=await directory36(s,auth);
  if(b.action==='list'){
   const ms=(s.members||[]).filter(m=>m?.id!=null);
   // Limit concurrent requests for larger clubs.
   const {data:map}=await map42(auth,s);const accounts=[];for(let i=0;i<ms.length;i+=20){accounts.push(...await Promise.all(ms.slice(i,i+20).map(async m=>{const a=await auth.get(code(m.id),{type:'json'});return {...publicAccount(a,s,m,names),...grants42(map,a,s)}})))}
   return reply({accounts,rev42:map.rev,hostCount42:hostCount42(),history42:map.history,activity42:await actions42(auth,s),root42:!actor42,me42:actor42?.id||''})
  }
  const m=findMember(s,b.memberId);if(!m||b.action!=='lock'&&!active(m))return err('Chỉ cấp tài khoản cho thành viên hoặc khách mời đang hoạt động.',409);
  const username=code(m.id),entry=await readRecord(auth,username),old=entry.data;
  if(old&&String(old.memberId)!==String(m.id))return err('Mã tài khoản trùng; liên hệ quản trị kỹ thuật.',409);
  if(b.action==='grant42'){
   const result=await setRoles42(auth,s,old,m,b,actor42);
   return result.error?err(result.error,409):reply(result)
  }
  if(actor42&&(actor42.id===String(m.id)||grants42((await map42(auth,s)).data,old,s).roles.includes('admin')))return err('Chỉ Admin gốc được quản lý tài khoản này.',403);
  const operator=actor42||{name:'Admin gốc',id:'',role:'admin',epoch:epoch(s)};
  // Creation only. The existing account is never written, including after a lost race.
  const first=b.action==='first37';
  if(first){
   if(old||entry.etag)return reply({skipped:true});
   if(b.username!==names.get(String(m.id))||b.guest!==!!m.guest)return err('Hồ sơ đã thay đổi. Tải lại danh sách.',409)
  }
  if(b.action==='lock'){
   if(!old)return err('Chưa cấp tài khoản.',409);
   const a={...old,locked:true,sessions:[],fails:0,lockUntil:0};
   if(!await writeRecord(auth,username,a,entry.etag))return err('Tài khoản vừa thay đổi. Tải lại.',409);
   await log42(operator,'Khóa tài khoản',m.name);return reply({account:publicAccount(a,s,m,names)})
  }
  // Issuing again explicitly resets the old password and all remembered sessions.
  const temporaryPassword=randomBytes(15).toString('base64url'),salt=randomBytes(16).toString('hex');
  const a={memberId:String(m.id),username,guest36:!!m.guest,legacy36:!!old&&old.legacy36!==false,issuance30:randomBytes(12).toString('hex'),issuedAt30:Date.now(),issueType30:old?'reissue':'first',epoch:epoch(s),salt,passwordHash:await pwdHash(temporaryPassword,salt),mustChange:true,tempUntil:Date.now()+TEMP,locked:false,sessions:[],fails:0,lockUntil:0};
  if(first){
   if(!await writeRecord(auth,username,a,null))return reply({skipped:true})
  }else if(!await writeRecord(auth,username,a,entry.etag))return err('Tài khoản vừa thay đổi. Tải lại.',409);
  await log42(operator,old?'Cấp lại tài khoản':'Cấp tài khoản',m.name);return reply({account:publicAccount(a,s,m,names),temporaryPassword})
 }
 if(b.action==='login'){
  const input=cleanCode(b.username),p=b.password;
  if(!CODE.test(input)||typeof p!=='string'||p.length>128||!p){await wait(350);return denied()}
  const resolved=await loginKey36(s,auth,input);
  if(!resolved){await wait(350);return denied()}
  const username=resolved.key,entry=await readRecord(auth,username),a=entry.data;
  if(resolved.legacy?a?.legacy36===false:String(a?.memberId)!==resolved.id){await wait(350);return denied()}
  if(!eligible(a,s)||a.locked||a.mustChange&&a.tempUntil<=Date.now()||a.lockUntil>Date.now()){await wait(350);return denied()}
  // Reserve one attempt atomically before checking a guess. Concurrent attempts that lose CAS cannot guess.
  a.fails=(a.lockUntil&&a.lockUntil<=Date.now()?0:(a.fails||0))+1;a.lockUntil=a.fails>=LIMIT?Date.now()+LOCK:0;
  if(!await writeRecord(auth,username,a,entry.etag)){await wait(350);return denied()}
  const reserved=await readRecord(auth,username);
  if(!reserved.data||reserved.data.salt!==a.salt||reserved.data.locked||reserved.data.fails!==a.fails||!equal(await pwdHash(p,a.salt),a.passwordHash)){await wait(350);return denied()}
  a.sessions=reserved.data.sessions||[];a.fails=0;a.lockUntil=0;const token=newSession(a);
  if(!await writeRecord(auth,username,a,reserved.etag))return err('Tài khoản vừa thay đổi, thử lại.',409);
  const prior=sessionToken(req);
  if(prior)try{await detach65(auth,prior)}catch{return err('Chưa ngắt thông báo phiên cũ. Thử đăng nhập lại.',503)}
  return reply({mustChange:a.mustChange,memberName:findMember(s,a.memberId).name},200,token)
 }
 const c=sessionToken(req);if(!c)return denied();
 const entry=await readRecord(auth,c.username),a=entry.data;
 if(!eligible(a,s)||a.locked||a.mustChange&&a.tempUntil<=Date.now()||!hasSession(a,c.token))return reply({error:'Phiên đăng nhập hết hiệu lực. Đăng nhập lại.'},401,'');
 if(b.action==='logout'){
  if(b.expected34!==undefined&&b.expected34!==String(a.memberId))return err('Tài khoản đã thay đổi.',401);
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
 if(b.expected34!==undefined&&b.expected34!==String(a.memberId))return err('Tài khoản đã thay đổi. Đăng nhập lại trước khi gửi.',401);
 const guest=!!findMember(s,a.memberId).guest;
 if(guest&&!['home','respond'].includes(b.action))return err('Tài khoản khách chỉ xem lịch, kết quả, bảng xếp hạng và đăng ký hoạt động mở.',403);
 if(b.action==='push65'){
  try{
   const out=await pushAction65(s,auth,a,c,b,new URL(req.url).origin);
   return out.error?err(out.error,out.status):reply(out)
  }catch{return err('Chưa kết nối được dịch vụ thông báo. Hãy thử lại.',503)}
 }
 if(b.action==='ref61')return ref61(store,auth,c,b);
 if(['faces53','photo53'].includes(b.action))return avatar53(s,b,String(a.memberId));
 if(['check52','confirm52','summary52'].includes(b.action))return review52(s,b,{id:String(a.memberId)});
 if(b.action==='inbox43'){
  try{
   const wallet=wallet45(s,await store.get('fund',{type:'json'}),a.memberId);
   const out=await inbox43(auth,s,a,b,Date.now(),wallet);
   return out.error?err(out.error,409):reply(out)
  }catch{return err('Chưa tải được thông báo. Vui lòng thử lại.',503)}
 }
 if(b.action==='who42')return reply(await identity42(auth,s,a));
 const invite=['invite32','take32','reply32','join40','pick40'].includes(b.action);
 if(b.action==='slot34'){
  if(typeof b.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(b.date)||b.date<dateVN()||!Number.isFinite(Date.parse(b.date))||new Date(b.date).toISOString().slice(0,10)!==b.date||!['sang','chieu','toi'].includes(b.session))return err('Chọn lại ngày và buổi.');
  const hub=engine32(s,queue24(s),{ready:await ready34(s,auth)});
  return reply(hub.slot34(String(a.memberId),{date:b.date,session:b.session}))
 }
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
   const q=queue24(next);
   if(opts&&(i||s._rev!==next._rev))Object.assign(opts,await context32(next,store,auth));
   const hub=engine32(next,q,opts);
   if(b.action==='challengeRegister'&&hub.busy(latest.memberId,{date:b.date,session:b.session}))return err('Bạn đã có đăng ký hoặc kèo trong buổi này.',409);
   const r=invite?hub.apply(latest.memberId,b):changeMember24(next,latest.memberId,b);
   if(invite)next.challenge24=q;
   if(!r.error&&b.action==='challengeRegister')hub.release40(latest.memberId,b);
   if(r.error)return err(r.error,r.status);
   next._rev=Number(next._rev||0)+1;
   if(JSON.stringify(next).length>4_000_000)return err('Dữ liệu quá lớn.',413);
   await snapshotBefore('state',rec);
   if(await writeRecord(store,'state',next,rec.etag,'Thách đấu · '+latest.memberId,rec))return reply(memberBoard32(next,latest.memberId,opts,r.message));
  }
  return err('Nhiều người đang đăng ký. Bấm Tải lại để kiểm tra trước khi gửi lại.',409);
 }
 if(b.action==='challengeCounts33')return reply({...await counts33(s,String(a.memberId),auth),...(b.track34?{version34:queue24(s).rev}:{})});
 if(b.action==='home'){
  // Session, lock, guest and password checks always precede the lightweight refresh.
  if(guest)return reply(await home(s,a,validId(b.eventId)?b.eventId:null,auth));
  const withFund=b.wallet45===true||b.withTeam===true&&b.personal29!==true;
  if(b.wallet45===true&&b.memberId!=null)return err('Ví chỉ dành cho chủ tài khoản.',403);
  const [fund,who,counts]=await Promise.all([withFund?store.get('fund',{type:'json'}):null,identity42(auth,s,a),counts33(s,String(a.memberId),auth)]);
  const since=b.since69,unchanged=since&&b.withTeam===true&&!b.personal29&&!b.wallet45&&!b.eventId&&since.member===String(a.memberId)&&Number.isSafeInteger(s._rev)&&since.state===s._rev&&since.fund===(fund?.rev||0);
  const j=unchanged?{unchanged69:true,member:{id:String(a.memberId),name:who.name}}:await home(s,a,validId(b.eventId)?b.eventId:null,auth);
  j.member.desk62=deskKey62(s,a);
  const tasks=duties61(s,a);if(tasks.length)j.member.duties61=tasks;
  if(b.wallet45===true){
   j.wallet45=wallet45(s,fund,a.memberId)
  }
  if(who.roles.length)j.member.roles42=who.roles;
  Object.assign(j,counts);
  if(unchanged)return reply(j);
  if(b.withTeam===true){
   j.teamView=teamView(s,b.personal29===true?{}:fund);
   if(b.personal29===true)j.waiting29=ownChallenge24(s,a.memberId).filter(x=>x.status==='waiting');
   const m=findMember(s,a.memberId);
   const byEvent69=new Map(s.events.map(e=>[String(e.id),e]));
   j.teamView.registrations=recordsOf(s).flatMap(r=>{
    const e=byEvent69.get(r.eventId);
    if(!e||e.status!=='upcoming'||!(r.common||r.entries.some(x=>x.memberId===a.memberId)||e.signupFinalized23&&e.players?.some(i=>String(i)===a.memberId)))return [];
    return [{id:r.eventId,registration:{...participantView(e,r,m),open:r.common===true&&effectiveOpen(r,e),...(e.signupFinalized23?{finalRoster:e.players.some(i=>String(i)===a.memberId)?'included':'excluded'}:{})}}];
   })
  }
  return reply(j)
 }
 if(b.action!=='respond'||!validId(b.eventId)||!['yes','no'].includes(b.choice)||b.memberId!==undefined)return err('Thao tác không hợp lệ.');
 // Shared registration uses server-authenticated memberId only and shares the original RSVP queue.
 for await(const attempt of signupAttempts41()){
  const rec=await readRecord(store,'state'),next=rec.data?structuredClone(rec.data):null;
  const latest=await auth.get(c.username,{type:'json'});
  if(!eligible(latest,next)||latest.locked||latest.mustChange||!hasSession(latest,c.token))return reply({error:'Phiên đăng nhập hết hiệu lực.'},401,'');
  const e=(next?.events||[]).find(x=>String(x.id)===b.eventId),r=recordOf(next,b.eventId);
  if(!e||!r||r.common!==true||!effectiveOpen(r,e)||guest&&!['mini','giai','tap'].includes(e.kind))return err('Hoạt động chưa mở đăng ký chung hoặc đã đóng.',409);
  if(r.rev>=Number.MAX_SAFE_INTEGER-1||r.seq>=Number.MAX_SAFE_INTEGER-1)return err('Danh sách đăng ký không hợp lệ.',409);
  const id=String(latest.memberId);let x=r.entries.find(x=>x.memberId===id);
  if(!x){if(r.entries.length>=1000)return err('Danh sách đã quá lớn.',413);x={memberId:id,choice:'none',order:0,at:0};r.entries.push(x)}
  if(!responseChange(r,x,b.choice))return reply(await home(next,latest,b.eventId,auth));
  r.rev++;next._rev=Number(next._rev||0)+1;
  if(JSON.stringify(next).length>4_000_000)return err('Dữ liệu quá lớn.',413);
  await snapshotBefore('state',rec);
  if(await writeRecord(store,'state',next,rec.etag,'Đăng ký · '+latest.memberId,rec))return reply(await home(next,latest,b.eventId,auth))
 }
 return err('Có nhiều người đăng ký cùng lúc. Thử lại.',409)
});
export const config={path:'/api/member'};
