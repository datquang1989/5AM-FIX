import {avatar53} from '../lib/avatar53.mjs';
import {review52} from '../lib/result52.mjs';
import {withStaff42,log42} from '../lib/roles42.mjs';
import {invites32} from '../lib/invites32.mjs';
import {ready34} from '../lib/ready34.mjs';
import {dateVN} from '../lib/rsvp.mjs';
import {getStore} from '@netlify/blobs';
import {createHash,timingSafeEqual} from 'node:crypto';
import {readRecord,writeRecord,snapshotBefore,conflict} from '../lib/safe-store.mjs';
import {staffView24,match24,cancelMatch24,queue24,canCancel24} from '../lib/challenge24.mjs';
const headers={'cache-control':'no-store','referrer-policy':'no-referrer'};
const reply=(d,status=200)=>Response.json(d,{status,headers});
const same=(a,b)=>timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());
function role(req){
 let p='';try{p=decodeURIComponent(req.headers.get('x-admin')||'').trim()}catch{}
 const ap=(Netlify.env.get('ADMIN_PASSWORD')||'').trim(),admin=!!p&&!!ap&&same(p,ap);
 const hosts=(Netlify.env.get('HOST_PASSWORD')||'').split(',').map(x=>x.trim()).filter(Boolean),i=!admin&&p?hosts.findIndex(x=>same(x,p)):-1;
 return {admin,hid:i>=0?'h'+(i+1):null}
}
export default withStaff42(async (req,actor42)=>{
 const auth=actor42||role(req);if(!auth.admin&&!auth.hid){await new Promise(r=>setTimeout(r,350));return reply({error:'Chỉ Admin hoặc Chủ kèo được ráp cặp.'},403)}
 if(req.method!=='POST'||req.headers.get('x-app-version')!=='2.24')return reply({error:'Tải lại app v2.24.'},426);
 const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return reply({error:'Yêu cầu không hợp lệ.'},403);
 let b;try{const text=await req.text();if(text.length>8000)throw 0;b=JSON.parse(text);if(!b||typeof b!=='object')throw 0}catch{return reply({error:'Yêu cầu không hợp lệ.'},400)}
 const store=getStore({name:'p5am',consistency:'strong'}),entry=await readRecord(store,'state'),s=entry.data?structuredClone(entry.data):null;
 if(!s||!Array.isArray(s.members))return reply({error:'Chưa có dữ liệu Team.'},409);
 if(b.action==='faces53')return avatar53(s,b);
 if(['check52','summary52'].includes(b.action))return review52(s,b,{staff:auth});
 if(b.action==='monitor34'){
  const q=queue24(s),day=dateVN(),rooms=(q.rooms32||[]).filter(r=>r.date>=day&&['pending','open'].includes(r.status));
  const ids=new Set(rooms.flatMap(r=>[...r.a,...r.b]));
  const ready=await ready34(s,getStore({name:'p5am-auth22',consistency:'strong'}),ids);
  return reply(invites32(s,q,{day,ready}).monitor34())
 }
 if(b.action==='list')return reply(staffView24(s));
 if(!['match','cancelMatch','claim32'].includes(b.action))return reply({error:'Thao tác không hợp lệ.'},400);
 // Require a fresh state revision as well as queue revision: no blind write after roster changes.
 if(!Number.isSafeInteger(b.stateRev)||b.stateRev!==Number(s._rev||0))return conflict();
 const fund=await store.get('fund',{type:'json'}),price=Number.isSafeInteger(fund?.bottlePrice)&&fund.bottlePrice>0?fund.bottlePrice:Number.isSafeInteger(b.bottlePrice)&&b.bottlePrice>0&&b.bottlePrice<=1_000_000_000?b.bottlePrice:10000;
 function claim(){
  const bet=(s.bets||[]).find(x=>String(x.id)===b.matchId),q=queue24(s);
  if(!auth.hid||!bet?.memberMatch32||bet.own||!canCancel24(bet)||q.rev!==b.rev)return {error:'Kèo đã được nhận quản lý hoặc thay đổi. Hãy tải lại.',status:409};
  bet.own=auth.hid;q.rev++;
  return {match:bet}
 }
 const result=b.action==='claim32'?claim():b.action==='match'?match24(s,b,auth.admin?null:auth.hid,price):cancelMatch24(s,b,auth.hid,auth.admin);
 if(result.error)return reply({error:result.error},result.status);
 s._rev=Number(s._rev||0)+1;
 if(JSON.stringify(s).length>4_000_000)return reply({error:'Dữ liệu quá lớn.'},413);
 await snapshotBefore('state',entry);
 if(!await writeRecord(store,'state',s,entry.etag,'Thách đấu · '+(actor42?.name||auth.hid||'Quản trị'),entry))return conflict();
    await log42(actor42,'Xử lý thách đấu');
 return reply({...staffView24(s),...(result.match?{match:result.match}:{})})
});
export const config={path:'/api/challenge'};
