import {randomUUID,randomInt} from 'node:crypto';
import {progress28} from './progress28.mjs';
import {dateVN} from './rsvp.mjs';
export const CH24='challenge24';
export const TYPES24=['don','doi','c12','mlp'], SESSIONS24=['sang','chieu','toi'];
const status24=['waiting','matched','cancelled'];
const dayOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const find=(s,id)=>(s.members||[]).find(m=>String(m.id)===String(id));
const active=m=>!!m&&!m.inactive&&!m.guest;
const sid=x=>String(x);
const maxId=id=>typeof id==='string'&&id.length>0&&id.length<=80;
const ge=(m,g)=>!!m&&(m.g===g||m.alt===g);
export const queue24=s=>s?.[CH24]&&Array.isArray(s[CH24].entries)?s[CH24]:{rev:0,entries:[]};
export const slot24=x=>[x.date,x.session,x.type].join('|');
export const sizes24=t=>t==='don'?[1,1]:t==='doi'?[2,2]:t==='c12'?[1,2]:t==='mlp'?[4,4]:[0,0];
const failure=(error,status=400)=>({error,status});
const validRev=q=>Number.isSafeInteger(q.rev)&&q.rev>=0&&q.rev<Number.MAX_SAFE_INTEGER-1;
const validRole=(type,role)=>type==='c12'?['solo','pair','either'].includes(role):role===''||role===undefined;
const safeNote=n=>typeof n==='string'&&n.length<=120;
const getMatch=(s,id)=>(s.bets||[]).find(b=>sid(b.id)===sid(id));
const matchedExists=(s,e)=>e.status==='matched'&&!!getMatch(s,e.matchId);
const waitingLive=e=>e.status==='waiting'&&e.date>=dateVN();
export function ownChallenge24(s,memberId){
 const id=sid(memberId),day=dateVN(),all=queue24(s).entries,groups=new Map(),members=Object.fromEntries(s.members.map(m=>[String(m.id),m]));
 for(const row of all){
  if(row.status!=='waiting'||row.date<day||!active(members[row.memberId]))continue;
  const key=slot24(row);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(row)
 }
 const live=x=>x.date>=day&&['matched','waiting'].includes(x.status);
 return all.filter(x=>x.memberId===id).sort((a,b)=>Number(live(b))-Number(live(a))||b.at-a.at).slice(0,60).map(x=>{
  const b=x.status==='matched'&&getMatch(s,x.matchId),names=ids=>(ids||[]).map(i=>find(s,i)?.name||'Thành viên');
  return {...x,...(x.status==='waiting'&&x.date>=day?{progress:progress28(x.type,groups.get(slot24(x))||[],members)}:{}),status:x.status==='waiting'&&x.date<day?'expired':x.status==='matched'&&!b?'cancelled':x.status,...(b?{match:{id:sid(b.id),a:names(b.a),b:names(b.b),idsA:b.a.map(sid),idsB:b.b.map(sid),price:b.bottlePrice,date:b.date,session:b.challengeSession24,type:b.type,per:b.per,note:b.note||'',hasResult:b.sa!=null&&b.sb!=null}}:{})}
 })
}
function slotBusy(s,memberId,date,session){
 return (s.bets||[]).some(b=>b.date===date&&b.challengeSession24===session&&[...(b.a||[]),...(b.b||[])].some(i=>sid(i)===sid(memberId)))
}
export function changeMember24(s,memberId,b,now=Date.now()){
 const m=find(s,memberId),q=queue24(s),id=sid(memberId);
 if(!active(m))return failure('Tài khoản không thuộc thành viên đang hoạt động.',403);
 if(!validRev(q))return failure('Danh sách đăng ký không hợp lệ.',409);
 if(b.memberId!==undefined)return failure('Chỉ đăng ký cho chính mình.',403);
 if(b.action==='challengeRegister'){
  if(!dayOk(b.date)||b.date<dateVN()||!SESSIONS24.includes(b.session)||!TYPES24.includes(b.type)||!validRole(b.type,b.role)||!safeNote(b.note))return failure('Chọn ngày, buổi, thể thức hợp lệ; ghi chú tối đa 120 ký tự.');
  // One active registration per playing session, regardless of format.
  if(q.entries.some(e=>e.memberId===id&&e.date===b.date&&e.session===b.session&&(waitingLive(e)||matchedExists(s,e)))||slotBusy(s,id,b.date,b.session))return failure('Anh/chị đã đăng ký hoặc có kèo ở buổi này. Hủy đăng ký cũ hoặc chọn buổi khác.',409);
  // Keep the record bounded. Do not accept long-lived spam: max 20 future waiting requests per member.
  if(q.entries.filter(e=>e.memberId===id&&now-e.at<86400_000).length>=50)return failure('Quá nhiều đăng ký trong ngày. Liên hệ Chủ kèo.',429);
  if(q.entries.filter(e=>e.memberId===id&&waitingLive(e)).length>=20||q.entries.length>=5000)return failure('Danh sách đăng ký đã đạt giới hạn.',409);
  q.entries.push({id:randomUUID(),memberId:id,date:b.date,session:b.session,type:b.type,role:b.type==='c12'?b.role:'',note:b.note.trim(),at:now,status:'waiting'});
 }else if(b.action==='challengeCancel'){
  const e=q.entries.find(e=>e.id===b.requestId&&e.memberId===id);
  if(!e||e.status!=='waiting')return failure('Chỉ hủy được đăng ký đang chờ ghép của mình. Kèo đã ráp cần liên hệ Chủ kèo.',409);
  e.status='cancelled';e.cancelledAt=now
 }else return failure('Thao tác không hợp lệ.');
 q.rev++;s[CH24]=q;return {ok:true}
}
export const staffView24=s=>({rev:queue24(s).rev,stateRev:Number(s._rev||0),entries:queue24(s).entries.map(x=>({...x,name:find(s,x.memberId)?.name||'Không còn thành viên',inactive:!active(find(s,x.memberId)),status:x.status==='waiting'&&x.date<dateVN()?'expired':x.status==='matched'&&!getMatch(s,x.matchId)?'cancelled':x.status})),linked:(s.bets||[]).filter(b=>b.challengeLinked24===true).map(b=>({id:sid(b.id),type:b.type,date:b.date,session:b.challengeSession24,a:b.a,b:b.b,own:b.own||null,cancellable:canCancel24(b)}))});
export const canCancel24=b=>!!b&&b.challengeLinked24===true&&!b.lock&&!b.paid&&b.sa==null&&b.sb==null&&!(b.g||[]).some(x=>Array.isArray(x)&&x.some(v=>v!=null&&v!==''))&&!(b.db||[]).some(v=>v!=null&&v!=='');
export function match24(s,b,owner,price){
 const q=queue24(s);if(!validRev(q)||b.rev!==q.rev)return failure('Danh sách vừa thay đổi. Tải lại trước khi ráp.',409);
 if(!Array.isArray(b.a)||!Array.isArray(b.b)||!Number.isInteger(b.per)||b.per<1||b.per>50||b.agreed!==true||!safeNote(b.note))return failure('Chọn đủ người và xác nhận điều kiện kèo đã thống nhất.');
 const ids=[...b.a,...b.b];if(ids.some(id=>!maxId(id))||new Set(ids).size!==ids.length)return failure('Một đăng ký không được sử dụng hai lần.');
 const rows=ids.map(id=>q.entries.find(e=>e.id===id));if(rows.some(e=>!e||!waitingLive(e)))return failure('Một hoặc nhiều đăng ký không còn chờ ghép.',409);
 const first=rows[0];if(!first||rows.some(e=>slot24(e)!==slot24(first)))return failure('Chỉ ghép cùng ngày, buổi và thể thức.');
 const [nA,nB]=sizes24(first.type);if(b.a.length!==nA||b.b.length!==nB)return failure('Số người chưa đúng thể thức.');
 if(rows.some(e=>!active(find(s,e.memberId))||slotBusy(s,e.memberId,e.date,e.session))||new Set(rows.map(e=>e.memberId)).size!==rows.length)return failure('Thành viên không hợp lệ hoặc đã có kèo trong buổi.',409);
 if(first.type==='c12'&&(rows[0].role==='pair'||rows.slice(1).some(e=>e.role==='solo')))return failure('Vai trò bên 1 người/bên 2 người chưa phù hợp đăng ký.');
 if(first.type==='mlp'&&[rows.slice(0,4),rows.slice(4)].some(side=>side.some((e,i)=>!ge(find(s,e.memberId),i<2?'M':'F'))))return failure('MLP phải xếp 2 Nam + 2 Nữ mỗi bên theo đúng vị trí.');
 let id=Date.now()*1000+randomInt(1000);while((s.bets||[]).some(b=>sid(b.id)===sid(id)))id++;
 const match={id,...(owner?{own:owner}:{}),type:first.type,date:first.date,a:rows.slice(0,nA).map(e=>find(s,e.memberId).id),b:rows.slice(nA).map(e=>find(s,e.memberId).id),per:b.per,bottlePrice:price,sa:null,sb:null,paid:false,note:b.note.trim(),challengeLinked24:true,challengeSession24:first.session,...(first.type==='mlp'?{na:'Team A',nb:'Team B',g:[['',''],['',''],['',''],['','']],db:['','']}: {})};
 s.bets=[...(s.bets||[]),match];for(const e of rows){e.status='matched';e.matchId=sid(id);e.matchedAt=Date.now()}
 q.rev++;s[CH24]=q;return {ok:true,match}
}
export function cancelMatch24(s,b,owner,admin){
 const q=queue24(s);if(!validRev(q)||b.rev!==q.rev)return failure('Danh sách vừa thay đổi. Tải lại.',409);
 const match=getMatch(s,b.matchId);if(!match||!admin&&match.own!==owner)return failure('Không có quyền hủy kèo này.',403);
 if(!canCancel24(match))return failure('Chỉ hủy được kèo ghép chưa có tỷ số, chưa đóng quỹ và chưa chốt.',409);
 s.bets=s.bets.filter(x=>sid(x.id)!==sid(match.id));
 for(const e of q.entries.filter(e=>e.status==='matched'&&e.matchId===sid(match.id))){
  e.status=!match.memberMatch32&&e.date>=dateVN()&&active(find(s,e.memberId))?'waiting':'cancelled';delete e.matchId;delete e.matchedAt;
 }
 q.rev++;s[CH24]=q;return {ok:true}
}
// Ordinary admin/host state writers may score or close linked matches, but cannot
// silently change the agreed roster/slot/economic terms or remove links. Use cancelMatch24.
const lockedFields=b=>JSON.stringify([b.type,b.date,b.challengeSession24,b.a?.map(sid),b.b?.map(sid),b.per,b.bottlePrice,b.own||null,b.challengeLinked24===true,!!b.memberMatch32,b.memberMatch32?b.note:null]);
export function guardChallenge24(next,cur){
 const old=new Map((cur?.bets||[]).filter(b=>b.challengeLinked24===true).map(b=>[sid(b.id),b]));
 const rows=new Map((next.bets||[]).map(b=>[sid(b.id),b]));
 for(const [id,b] of old){const n=rows.get(id);if(!n||lockedFields(n)!==lockedFields(b))return 'Kèo đã ráp từ đăng ký: dùng mục Đăng ký thành viên để hủy trước khi xếp lại; không sửa đội hình/ngày/điều kiện trực tiếp.'}
 if((next.bets||[]).some(b=>b.challengeLinked24===true&&!old.has(sid(b.id))))return 'Tạo kèo ghép từ mục Đăng ký thành viên.';
 return ''
}
// Restore is deliberate; keep recorded matches, cancel all pending requests and validate IDs.
// Legacy backups without a queue have no active challenge request to restore.
export function restoreChallenge24(input,state){
 if(input===undefined)return {rev:0,entries:[]};
 if(!input||!validRev(input)||!Array.isArray(input.entries)||input.entries.length>5000)return null;
 const ids=new Set(),out=[];
 for(const x of input.entries){
  if(!x||!maxId(x.id)||ids.has(x.id)||!maxId(x.memberId)||!dayOk(x.date)||!SESSIONS24.includes(x.session)||!TYPES24.includes(x.type)||!status24.includes(x.status)||!validRole(x.type,x.role)||!safeNote(x.note)||!Number.isFinite(x.at))return null;
  ids.add(x.id);const m=getMatch(state,x.matchId);
  const matched=x.status==='matched'&&m?.challengeLinked24&&(m.a||[]).concat(m.b||[]).some(i=>sid(i)===x.memberId);
  out.push({id:x.id,memberId:x.memberId,date:x.date,session:x.session,type:x.type,role:x.role||'',note:x.note,at:x.at,status:matched?'matched':'cancelled',...(matched?{matchId:sid(m.id),matchedAt:Number(x.matchedAt)||x.at}:{})})
 }
 return {rev:input.rev+1,entries:out}
}
