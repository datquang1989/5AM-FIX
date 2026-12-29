import {test,before,after} from 'node:test';import assert from 'node:assert/strict';import {mkdtempSync,mkdirSync,writeFileSync,cpSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
// Netlify Blobs double implements atomic ETag semantics. No production credentials, no network.
const temp=mkdtempSync(join(tmpdir(),'5am-api-')),mod=join(temp,'node_modules/@netlify/blobs');
mkdirSync(mod,{recursive:true});cpSync(new URL('../netlify',import.meta.url),join(temp,'netlify'),{recursive:true});
writeFileSync(join(mod,'package.json'),JSON.stringify({name:'@netlify/blobs',type:'module',exports:'./index.mjs'}));
writeFileSync(join(mod,'index.mjs'),`export const getStore=({name})=>globalThis.fakeStore(name)`);
let records,serial,barrier,fail=false;const clone=x=>structuredClone(x);
globalThis.Netlify={env:{get:k=>({ADMIN_PASSWORD:'a-password',TREASURER_PASSWORD:'t-password',HOST_PASSWORD:'h-password,h2-password'})[k]}};
globalThis.fakeStore=name=>({
 async getWithMetadata(key,options){const r=records.get(name+'/'+key);const out=r?{data:options?.type==='arrayBuffer'?r.data:JSON.parse(r.data),etag:r.etag,metadata:r.metadata}:null;
  if(barrier?.key===name+'/'+key){if(++barrier.n===2)barrier.release();await barrier.promise}return out},
 async get(key,opt){return (await this.getWithMetadata(key,opt))?.data??null},
 async set(key,value,opt={}){if(fail&&name==='p5am')return{modified:true,etag:''};const k=name+'/'+key,r=records.get(k);if(opt.onlyIfNew&&r||opt.onlyIfMatch&&(!r||r.etag!==opt.onlyIfMatch))return{modified:false};
  const v={data:value,etag:'etag-'+ ++serial,metadata:opt.metadata};records.set(k,v);return{modified:true,etag:v.etag}},
 async setJSON(key,value,opt){return this.set(key,JSON.stringify(value),opt)},
 async list(){return {blobs:[...records.keys()].filter(k=>k.startsWith(name+'/')).map(k=>({key:k.slice(name.length+1)}))}},
 async delete(k){records.delete(name+'/'+k)}
});
let state,fund,court,backup,img,rsvp,member,challenge;
before(async()=>{const load=async n=>(await import(pathToFileURL(join(temp,'netlify/functions',n+'.mjs')).href)).default;[state,fund,court,backup,img,rsvp,member,challenge]=await Promise.all(['state','fund','court','backup','img','rsvp','member','challenge'].map(load))});
after(()=>rmSync(temp,{recursive:true,force:true}));
const ev=(id,own)=>({id,own,kind:'mini',name:'Event '+id,status:'live',players:[],rounds:[]});
const fixture=()=>({team:{name:'Test'},members:[{id:'a',name:'A',init:2.4,hl:'om',hn:'test private'}],events:[ev(1,'h1'),ev(2,'h2')],bets:[],_rev:1});
const tx=id=>({id,date:'2026-12-29',type:'thu',cat:'quy',amt:10000,who:'A',memberIds:['a']});
const reset=()=>{records=new Map();serial=0;barrier=null;fail=false;put('state',fixture());put('fund',{rev:1,tx:[],balls:[]});put('court',{versions:[]})};
const put=(key,data)=>records.set('p5am/'+key,{data:JSON.stringify(data),etag:'seed-'+ ++serial});
const get=key=>JSON.parse(records.get('p5am/'+key).data);
const req=(name,pw='',body=undefined,method=body===undefined?'GET':'POST')=>new Request('https://local.test/api/'+name,{method,headers:{'x-admin':pw,'x-app-version':'2.21','content-type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
const lockstep=key=>{let release;const promise=new Promise(r=>release=r);barrier={key:'p5am/'+key,n:0,promise,release}};
test('anonymous data access is blocked; staff roles preserved',async()=>{reset();assert.equal((await state(req('state'))).status,401);assert.equal((await fund(req('fund'))).status,401);assert.equal((await (await state(req('state','a-password'))).json()).members[0].hn,'test private');assert.equal((await (await state(req('state','t-password'))).json()).members[0].hn,undefined);assert.equal((await fund(req('fund','t-password'))).status,200)});
test('two simultaneous admin state writes: one persists, other gets 409',async()=>{reset();const a=fixture(),b=fixture();a.events[0].name='A';b.events[1].name='B';lockstep('state');const results=await Promise.all([state(req('state','a-password',a)),state(req('state','a-password',b))]);barrier=null;assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);assert.equal(get('state')._rev,2)});
test('stale host rejected; host ownership and locks preserved',async()=>{reset();const stale=fixture();stale._rev=0;assert.equal((await state(req('state','h-password',stale))).status,409);const old=fixture();old.events[0].lock=1;put('state',old);const b=clone(old);b.events[0].name='forbidden';b.events[1].name='not mine';assert.equal((await state(req('state','h-password',b))).status,200);assert.equal(get('state').events[0].name,old.events[0].name);assert.equal(get('state').events[1].name,old.events[1].name)});
test('two simultaneous fund writes: only one successful with participant ID retained',async()=>{reset();lockstep('fund');const r=await Promise.all([fund(req('fund','a-password',{rev:1,tx:[tx('a')]})),fund(req('fund','t-password',{rev:1,tx:[tx('b')]}))]);barrier=null;assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);assert.equal(get('fund').tx.length,1);assert.deepEqual(get('fund').tx[0].memberIds,['a'])});
test('court write conflict is visible, safe retry appends without losing first',async()=>{reset();lockstep('court');const a={action:'save',v:{note:'A'}},b={action:'save',v:{note:'B'}},r=await Promise.all([court(req('court','a-password',a)),court(req('court','t-password',b))]);barrier=null;assert.deepEqual(r.map(x=>x.status).sort(),[200,409]);assert.equal((await court(req('court','a-password',r[0].status===409?a:b))).status,200);assert.equal(get('court').versions.length,2)});
test('ambiguous storage success is not reported as successful',async()=>{reset();fail=true;await assert.rejects(()=>state(req('state','a-password',fixture())),/not confirmed/);assert.equal(get('state')._rev,1)});
test('archival is accepted; hard delete refused without explicit restore',async()=>{reset();const a=fixture();a.members=[];assert.equal((await state(req('state','a-password',a))).status,400);a.members=fixture().members;a.members[0].inactive=1;assert.equal((await state(req('state','a-password',a))).status,200);assert.equal(get('state').members[0].inactive,1)});
test('automatic prewrite snapshot contains previous version; backup admin-only',async()=>{reset();const a=fixture();a.events[0].name='Changed';assert.equal((await state(req('state','a-password',a))).status,200);const list=await (await backup(req('backup','a-password'))).json();assert.equal(list.keys.length,1);const snap=await (await backup(req('backup?key='+list.keys[0],'a-password'))).json();assert.equal(snap.data.events[0].name,'Event 1');assert.equal((await backup(req('backup','t-password'))).status,403)});
test('full restore uses revision guard and does not retain deleted host record',async()=>{reset();const a=fixture();a.events=[];a.restore=true;assert.equal((await state(req('state','a-password',a))).status,200);assert.equal(get('state').events.length,0);assert.equal((await state(req('state','a-password',a))).status,409)});
test('v2.21 state writers required; older compatible fund writers remain supported',async()=>{
 reset();
 const request=(name,pw,b,ver)=>new Request('https://local.test/api/'+name,{method:'POST',headers:{'x-admin':pw,'x-app-version':ver,'content-type':'application/json'},body:JSON.stringify(b)});
 let x=fixture();x.events[0].name='Updated v2.21';
 assert.equal((await state(request('state','a-password',x,'2.21'))).status,200);
 x=get('state');x.events[1].name='Updated v2.19';assert.equal((await state(request('state','a-password',x,'2.19'))).status,426);
 assert.equal((await state(request('state','a-password',get('state'),'2.18'))).status,426);assert.equal((await state(request('state','a-password',get('state'),'2.20'))).status,426);
 const f={rev:1,tx:[tx('test')],balls:[]};assert.equal((await fund(request('fund','t-password',f,'2.21'))).status,200);
 assert.equal((await fund(request('fund','t-password',get('fund'),'2.18'))).status,426);
});

const rr=(eventId=1,action='config',more={},pw='a-password')=>req('rsvp',pw,{eventId:String(eventId),action,...more});
function regFixture(){
 reset();const s=fixture();s.members=[{id:'a',name:'A',init:2.4},{id:'b',name:'B',init:2.4},{id:'c',name:'C',init:2.4},{id:'d',name:'D',init:2.4,inactive:1}];s.events.forEach(e=>{e.status='upcoming';e.date='2099-12-31'});s.events.push({...ev(3),kind:'tap',status:'upcoming',date:'2099-12-31',type:'att'});put('state',s);
}
async function openReg(id=1,capacity=1,pw='a-password'){
 const r=await rsvp(rr(id,'config',{capacity,open:true,rev:0},pw));assert.equal(r.status,200);return (await r.json()).record;
}
async function invite(id,memberId,pw='a-password'){
 const s=get('state'),rev=s.rsvp21.find(x=>x.eventId===String(id)).rev,r=await rsvp(rr(id,'invite',{memberId,rev},pw));assert.equal(r.status,200);return r.json();
}
const respond=(id,token,choice)=>rsvp(rr(id,'respond',{token,choice},''));
const view=(id,token)=>rsvp(rr(id,'view',{token},''));
test('RSVP access is scoped by event, role, and private member token; secrets never appear in normal state',async()=>{
 regFixture();
 assert.equal((await rsvp(rr(2,'config',{capacity:2,open:true,rev:0},'h-password'))).status,403);
 assert.equal((await rsvp(rr(3,'config',{capacity:2,open:true,rev:0},'h-password'))).status,403);
 assert.equal((await rsvp(rr(1,'config',{capacity:2,open:true,rev:0},'t-password'))).status,403);
 await openReg(1,2,'h-password');const issued=await invite(1,'a','h-password');
 assert.match(issued.token,/^[A-Za-z0-9_-]{32}$/);assert.ok(!JSON.stringify(issued.record).includes('tokenHash'));
 const raw=get('state');assert.ok(/^[a-f0-9]{64}$/.test(raw.rsvp21[0].entries[0].tokenHash));assert.ok(!JSON.stringify(raw).includes(issued.token));
 assert.equal((await rsvp(req('rsvp?event=1'))).status,403);
 assert.equal((await rsvp(req('rsvp?event=1','h2-password'))).status,403);
 assert.equal((await view(2,issued.token)).status,403);
 assert.equal((await view(1,'x'.repeat(32))).status,403);
 const p=await (await view(1,issued.token)).json();assert.equal(p.memberName,'A');assert.equal(p.status,'none');assert.equal(p.entries,undefined);assert.ok(!JSON.stringify(p).includes('tokenHash'));
 for(const pw of ['', 'a-password','h-password','t-password'])assert.equal((await(await state(req('state',pw))).json()).rsvp21,undefined);
});
test('simultaneous last-seat signups get exactly one confirmed and one waiting; cancellation promotes FIFO atomically',async()=>{
 regFixture();await openReg();const a=await invite(1,'a'),b=await invite(1,'b'),c=await invite(1,'c');
 lockstep('state');const res=await Promise.all([respond(1,a.token,'yes'),respond(1,b.token,'yes')]);barrier=null;
 assert.deepEqual(res.map(x=>x.status),[200,200]);const va=await(await view(1,a.token)).json(),vb=await(await view(1,b.token)).json();
 assert.deepEqual([va.status,vb.status].sort(),['confirmed','waiting']);assert.equal(va.confirmed,1);
 assert.equal((await respond(1,c.token,'yes')).status,200);assert.equal((await(await view(1,c.token)).json()).position,2);
 const first=va.status==='confirmed'?a:b,second=va.status==='waiting'?a:b;
 assert.equal((await respond(1,first.token,'no')).status,200);
 assert.equal((await(await view(1,second.token)).json()).status,'confirmed');assert.equal((await(await view(1,c.token)).json()).position,1);
 const rev=get('state')._rev;assert.equal((await respond(1,second.token,'yes')).status,200);assert.equal(get('state')._rev,rev);
 assert.deepEqual(get('state').events[0].players,[]);assert.equal(get('state').events[0].att,undefined);
});
test('token rotation/revocation, inactive member restrictions, and closed registration are enforced',async()=>{
 regFixture();await openReg(1,2);
 const a=await invite(1,'a'),a2=await invite(1,'a');assert.notEqual(a.token,a2.token);assert.equal((await view(1,a.token)).status,403);
 assert.equal((await respond(1,a2.token,'yes')).status,200);
 const r=get('state').rsvp21[0];assert.equal((await rsvp(rr(1,'invite',{rev:r.rev,memberId:'d'}))).status,409);
 const rev=get('state').rsvp21[0].rev;assert.equal((await rsvp(rr(1,'revoke',{rev,memberId:'a'}))).status,200);
 assert.equal((await view(1,a2.token)).status,403);assert.equal(get('state').rsvp21[0].entries[0].choice,'yes');
 const b=await invite(1,'b');const rb=get('state').rsvp21[0];
 assert.equal((await rsvp(rr(1,'config',{rev:rb.rev,capacity:2,open:false}))).status,200);
 assert.equal((await respond(1,b.token,'yes')).status,409);
 assert.equal((await(await view(1,b.token)).json()).open,false);
});
test('regular state save preserves private RSVP data, and status change closes registration in the same state record',async()=>{
 regFixture();await openReg();const a=await invite(1,'a');
 const pub=await(await state(req('state','a-password'))).json();
 pub.events[0].name='Rescheduled';pub.rsvp21=[];assert.equal((await state(req('state','a-password',pub))).status,200);
 assert.equal(get('state').rsvp21.length,1);assert.equal((await view(1,a.token)).status,200);
 const next=await(await state(req('state','a-password'))).json();next.events[0].status='live';assert.equal((await state(req('state','a-password',next))).status,200);
 assert.equal((await respond(1,a.token,'yes')).status,409);assert.equal((await(await view(1,a.token)).json()).open,false);
});
test('capacity cannot demote confirmed members and stale manager writes are rejected',async()=>{
 regFixture();await openReg(1,2);const a=await invite(1,'a'),b=await invite(1,'b');
 assert.equal((await respond(1,a.token,'yes')).status,200);assert.equal((await respond(1,b.token,'yes')).status,200);
 const rr0=get('state').rsvp21[0];
 assert.equal((await rsvp(rr(1,'config',{capacity:1,open:true,rev:rr0.rev}))).status,409);
 assert.equal((await rsvp(rr(1,'config',{capacity:3,open:true,rev:rr0.rev-1}))).status,409);
 assert.equal(get('state').rsvp21[0].capacity,2);
});
test('RSVP backup is admin-only, omits hashes; restore keeps choices but closes registration and revokes tokens',async()=>{
 regFixture();await openReg(1,2);const a=await invite(1,'a');assert.equal((await respond(1,a.token,'yes')).status,200);
 assert.equal((await rsvp(req('rsvp?backup=1','h-password'))).status,403);
 const reg=await(await rsvp(req('rsvp?backup=1','a-password'))).json();assert.equal(reg.records[0].entries[0].choice,'yes');assert.ok(!JSON.stringify(reg).includes('tokenHash'));
 const raw=get('state');for(const k of [...records.keys()])if(k.startsWith('p5am-backup/'))records.delete(k);
 const x=await(await state(req('state','a-password'))).json();x.restore=true;x.rsvp21=reg.records;
 assert.equal((await state(req('state','a-password',x))).status,200);
 const after=get('state').rsvp21[0];assert.equal(after.open,false);assert.ok(after.rev>raw.rsvp21[0].rev);assert.equal(after.entries[0].choice,'yes');assert.equal(after.entries[0].tokenHash,undefined);assert.equal((await view(1,a.token)).status,403);
 const list=await(await backup(req('backup','a-password'))).json(),snap=await(await backup(req('backup?key='+list.keys.find(x=>x.endsWith('/state')),'a-password'))).json();assert.equal(snap.data.rsvp21[0].entries[0].tokenHash,undefined);assert.equal(snap.data.rsvp21[0].open,true);
});
test('pre-write snapshot for RSVP records previous state, not mutated new registration',async()=>{
 regFixture();await openReg();
 const list=await(await backup(req('backup','a-password'))).json();const snap=await(await backup(req('backup?key='+list.keys[0],'a-password'))).json();assert.equal(snap.data.rsvp21,undefined);assert.equal(snap.data._rev,1);assert.equal(get('state').rsvp21.length,1);
});
test('legacy backup restore preserves responses but closes registration and invalidates existing invitations',async()=>{
 regFixture();await openReg();const a=await invite(1,'a');const current=await(await state(req('state','a-password'))).json();current.restore=true;
 assert.equal((await state(req('state','a-password',current))).status,200);
 assert.equal(get('state').rsvp21.length,1);assert.equal(get('state').rsvp21[0].open,false);assert.equal((await view(1,a.token)).status,403);
});
const memberReq=(action,extra={},staff='',cookie='',origin='https://local.test')=>new Request('https://local.test/api/member',{method:'POST',headers:{'content-type':'application/json','x-app-version':'2.22','x-admin':staff,cookie,origin},body:JSON.stringify({action,...extra})});
const memberCall=(action,extra={},staff='',cookie='')=>member(memberReq(action,extra,staff,cookie));
const getCookie=r=>r.headers.get('set-cookie')?.split(';')[0];
const realPass='A separate test password 22!';
async function issue22(id){const r=await memberCall('issue',{memberId:id},'a-password');assert.equal(r.status,200);return r.json()}
async function signIn22(issued){const r=await memberCall('login',{username:issued.account.username,password:issued.temporaryPassword});assert.equal(r.status,200);assert.equal((await r.json()).mustChange,true);const c=getCookie(r);assert.ok(c);assert.match(r.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Strict/);return c}
async function activate22(id){const issued=await issue22(id),temp=await signIn22(issued);const r=await memberCall('change',{current:issued.temporaryPassword,password:realPass},'',temp);assert.equal(r.status,200);return {issued,cookie:getCookie(r),temp}}
async function common22(id,capacity=1){const r=await rsvp(rr(id,'config',{capacity,open:true,common:true,rev:0}));assert.equal(r.status,200)}
test('member account issuance uses existing IDs, not names; list has no passwords; guest and inactive rejected',async()=>{
 regFixture();const s=get('state');s.members[0].name=s.members[1].name='Same Name';s.members.push({id:'guest',name:'Guest',guest:1,init:2});put('state',s);
 assert.equal((await memberCall('list')).status,403);assert.equal((await memberCall('issue',{memberId:'a'},'t-password')).status,403);
 assert.equal((await memberCall('issue',{memberId:'d'},'a-password')).status,409);assert.equal((await memberCall('issue',{memberId:'guest'},'a-password')).status,409);
 const a=await issue22('a'),b=await issue22('b');assert.notEqual(a.account.username,b.account.username);assert.notEqual(a.temporaryPassword,b.temporaryPassword);
 assert.deepEqual(get('state'),s);const list=await (await memberCall('list',{},'a-password')).json();
 assert.equal(list.accounts.length,5);assert.equal(list.accounts.find(x=>x.memberId==='a').status,'pending');assert.doesNotMatch(JSON.stringify(list),/temporaryPassword|passwordHash|salt|sessions/);
 const raw=records.get('p5am-auth22/'+a.account.username).data;assert.ok(!raw.includes(a.temporaryPassword));assert.match(raw,/passwordHash/);
});
test('forced password change, secure cookie, old session revoked, wrong origin rejected, staff API inaccessible',async()=>{
 regFixture();const a=await issue22('a'),c=await signIn22(a);
 assert.equal((await (await memberCall('home',{},'',c)).json()).mustChange,true);
 assert.equal((await memberCall('change',{current:a.temporaryPassword,password:'short'},'',c)).status,400);
 assert.equal((await member(memberReq('change',{current:a.temporaryPassword,password:realPass},'',c,'https://evil.test'))).status,403);
 const r=await memberCall('change',{current:a.temporaryPassword,password:realPass},'',c);assert.equal(r.status,200);const newCookie=getCookie(r);
 assert.equal((await memberCall('home',{},'',c)).status,401);
 const j=await (await memberCall('home',{},'',newCookie)).json();assert.equal(j.member.id,'a');assert.doesNotMatch(JSON.stringify(j),/passwordHash|tokenHash|test private/);
 assert.equal((await state(new Request('https://local.test/api/state',{headers:{cookie:newCookie}}))).status,401);
 assert.equal((await fund(new Request('https://local.test/api/fund',{headers:{cookie:newCookie}}))).status,401);
 assert.equal((await memberCall('logout',{},'',newCookie)).status,200);assert.equal((await memberCall('home',{},'',newCookie)).status,401)
});
test('shared registration respects actual authenticated ID, original queue, capacity, cancellation and no attendance mutation',async()=>{
 regFixture();const a=await activate22('a'),b=await activate22('b');await common22(3,1);
 assert.equal((await memberCall('respond',{eventId:'3',choice:'yes',memberId:'b'},'',a.cookie)).status,400);
 const jobs=await Promise.all([memberCall('respond',{eventId:'3',choice:'yes'},'',a.cookie),memberCall('respond',{eventId:'3',choice:'yes'},'',b.cookie)]);
 assert.ok(jobs.every(x=>x.status===200));const list=get('state').rsvp21[0];assert.equal(list.entries.length,2);assert.equal(new Set(list.entries.map(x=>x.memberId)).size,2);
 const views=await Promise.all([a,b].map(x=>memberCall('home',{eventId:'3'},'',x.cookie).then(r=>r.json())));
 assert.deepEqual(views.map(x=>x.selected.registration.status).sort(),['confirmed','waiting']);
 const winner=views[0].selected.registration.status==='confirmed'?a:b,loser=winner===a?b:a;
 assert.equal((await memberCall('respond',{eventId:'3',choice:'no'},'',winner.cookie)).status,200);
 assert.equal((await (await memberCall('home',{eventId:'3'},'',loser.cookie)).json()).selected.registration.status,'confirmed');
 assert.equal(get('state').events.find(e=>e.id===3).att,undefined);
 assert.equal((await memberCall('respond',{eventId:'3',choice:'yes'},'',loser.cookie)).status,200);assert.equal(get('state').rsvp21[0].entries.length,2)
});
test('shared registration is opt-in; private invitation remains functional; closure and inactive member enforced',async()=>{
 regFixture();const a=await activate22('a');await openReg(1,2);assert.equal((await memberCall('respond',{eventId:'1',choice:'yes'},'',a.cookie)).status,409);
 const priv=await invite(1,'a');assert.equal((await respond(1,priv.token,'yes')).status,200);
 const r=get('state').rsvp21[0];assert.equal((await rsvp(rr(1,'config',{capacity:2,open:true,common:true,rev:r.rev}))).status,200);
 assert.equal((await memberCall('respond',{eventId:'1',choice:'yes'},'',a.cookie)).status,200);assert.equal(get('state').rsvp21[0].entries.length,1);
 let s=get('state');s.members[0].inactive=1;put('state',s);assert.equal((await memberCall('home',{},'',a.cookie)).status,401);
 s=get('state');s.members[0].inactive=0;s.events[0].status='live';put('state',s);assert.equal((await memberCall('respond',{eventId:'1',choice:'no'},'',a.cookie)).status,409)
});
test('renaming member retains account, locking/reissue invalidates all sessions and credentials',async()=>{
 regFixture();const a=await activate22('a');let s=get('state');s.members[0].name='New Name';put('state',s);
 assert.equal((await (await memberCall('home',{},'',a.cookie)).json()).member.name,'New Name');
 assert.equal((await memberCall('lock',{memberId:'a'},'a-password')).status,200);assert.equal((await memberCall('home',{},'',a.cookie)).status,401);
 assert.equal((await memberCall('login',{username:a.issued.account.username,password:realPass})).status,401);
 const b=await issue22('a');assert.equal(b.account.username,a.issued.account.username);assert.notEqual(b.temporaryPassword,a.issued.temporaryPassword);
 assert.equal((await memberCall('login',{username:b.account.username,password:a.issued.temporaryPassword})).status,401);assert.equal((await memberCall('home',{},'',a.cookie)).status,401);await signIn22(b)
});
test('repeated wrong password attempts lock temporarily even with correct password; admin can reset',async()=>{
 regFixture();const a=await issue22('a');
 for(let i=0;i<5;i++)assert.equal((await memberCall('login',{username:a.account.username,password:'wrong password'})).status,401);
 assert.equal((await memberCall('login',{username:a.account.username,password:a.temporaryPassword})).status,401);
 const b=await issue22('a');await signIn22(b)
});
test('restore retires credentials, backups omit account secrets and preserve original RSVP records',async()=>{
 regFixture();const a=await activate22('a');await common22(1);assert.equal((await memberCall('respond',{eventId:'1',choice:'yes'},'',a.cookie)).status,200);
 const st=await (await state(req('state','a-password'))).json();assert.doesNotMatch(JSON.stringify(st),/passwordHash|temporaryPassword|sessions/);
 const reg=await (await rsvp(req('rsvp?backup=1','a-password'))).json();assert.equal(reg.records[0].common,true);
 st.rsvp21=reg.records;st.restore=true;assert.equal((await state(req('state','a-password',st))).status,200);
 assert.equal((await memberCall('home',{},'',a.cookie)).status,401);assert.equal(get('state').rsvp21[0].open,false);assert.equal(get('state').rsvp21[0].entries[0].choice,'yes');
 const l=await (await memberCall('list',{},'a-password')).json();assert.equal(l.accounts.find(x=>x.memberId==='a').status,'reissue')
});
const draftMiniBody=(id=78923,rev=1,extra={})=>({eventId:String(id),action:'createMini23',stateRev:rev,name:'Mini Game thử đăng ký trước',date:'2099-12-31',session:'sang',type:'rrT',place:'Sân thử',t0:'05:00',t1:'07:00',capacity:2,common:true,...extra});
test('registration-first Mini Game atomically creates an empty roster, open RSVP; guards identity/role/date/revision',async()=>{
 regFixture();const original=get('state');const bad=draftMiniBody(78923,1,{date:'2000-01-01'});
 assert.equal((await rsvp(req('rsvp','a-password',bad))).status,400);
 assert.equal((await rsvp(req('rsvp','t-password',draftMiniBody()))).status,403);
 assert.equal((await rsvp(req('rsvp','a-password',draftMiniBody(78923,0)))).status,409);
 assert.deepEqual(get('state'),original);
 const r=await rsvp(req('rsvp','h-password',draftMiniBody()));assert.equal(r.status,200);const j=await r.json();
 const s=get('state'),e=s.events.find(x=>x.id===78923);assert.equal(e.signupDraft23,true);assert.equal(e.own,'h1');assert.equal(e.status,'upcoming');assert.deepEqual(e.players,[]);assert.deepEqual(e.rounds,[]);
 assert.equal(j.record.capacity,2);assert.equal(j.record.common,true);assert.equal(j.record.effectiveOpen,true);assert.equal(s._rev,2);
 assert.equal((await rsvp(req('rsvp','h2-password',draftMiniBody(78923,2)))).status,409);
 assert.equal((await rsvp(req('rsvp?event=78923','h2-password'))).status,403)
});
test('mini signup-first shares personal accounts and original waitlist, closes before finalizing roster, cannot reopen',async()=>{
 regFixture();const a=await activate22('a'),b=await activate22('b'),c=await activate22('c');
 assert.equal((await rsvp(req('rsvp','a-password',draftMiniBody(78923,1,{type:'psgl'})))).status,200);
 for(const x of [a,b,c])assert.equal((await memberCall('respond',{eventId:'78923',choice:'yes'},'',x.cookie)).status,200);
 assert.equal((await (await memberCall('home',{eventId:'78923'},'',c.cookie)).json()).selected.registration.status,'waiting');
 let sv=await (await state(req('state','a-password'))).json(),ev=sv.events.find(x=>x.id===78923);ev.status='live';assert.equal((await state(req('state','a-password',sv))).status,400);
 sv=await (await state(req('state','a-password'))).json();ev=sv.events.find(x=>x.id===78923);delete ev.signupDraft23;ev.signupFinalized23=true;ev.players=['a','b'];assert.equal((await state(req('state','a-password',sv))).status,400);
 let r=get('state').rsvp21.find(x=>x.eventId==='78923');assert.equal((await rsvp(rr(78923,'config',{capacity:2,open:false,common:true,rev:r.rev}))).status,200);
 assert.equal((await memberCall('respond',{eventId:'78923',choice:'no'},'',a.cookie)).status,409);
 sv=await (await state(req('state','a-password'))).json();ev=sv.events.find(x=>x.id===78923);delete ev.signupDraft23;ev.signupFinalized23=true;ev.players=['a','b'];assert.equal((await state(req('state','a-password',sv))).status,200);
 assert.equal(get('state').events.find(x=>x.id===78923).signupFinalized23,true);assert.equal((await (await memberCall('home',{eventId:'78923'},'',a.cookie)).json()).selected.registration.finalRoster,'included');assert.equal((await (await memberCall('home',{eventId:'78923'},'',c.cookie)).json()).selected.registration.finalRoster,'excluded');r=get('state').rsvp21.find(x=>x.eventId==='78923');assert.equal(r.entries.length,3);assert.equal(r.open,false);
 assert.equal((await rsvp(rr(78923,'config',{capacity:2,open:true,common:true,rev:r.rev}))).status,409);
 // Normal start after finalize is accepted; registration history stays.
 sv=await (await state(req('state','a-password'))).json();ev=sv.events.find(x=>x.id===78923);ev.status='live';assert.equal((await state(req('state','a-password',sv))).status,200);assert.equal(get('state').rsvp21.find(x=>x.eventId==='78923').entries.length,3)
});
test('unfinalized and finalized markers cannot be bypassed through general host/admin state writes',async()=>{
 regFixture();assert.equal((await rsvp(req('rsvp','h-password',draftMiniBody(78923,1)))).status,200);
 let sv=await(await state(req('state','h-password'))).json(),e=sv.events.find(x=>x.id===78923);delete e.signupDraft23;e.players=['a','b'];assert.equal((await state(req('state','h-password',sv))).status,400);
 sv=await(await state(req('state','a-password'))).json();e=sv.events.find(x=>x.id===78923);e.players=['a'];assert.equal((await state(req('state','a-password',sv))).status,400);
 assert.equal(get('state').events.find(x=>x.id===78923).players.length,0);
});
const challengeReq24=(action,b={},staff='h-password')=>new Request('https://local.test/api/challenge',{method:'POST',headers:{'content-type':'application/json','x-app-version':'2.24','x-admin':staff,origin:'https://local.test'},body:JSON.stringify({action,...b})});
const challengeCall24=(action,b={},staff='h-password')=>challenge(challengeReq24(action,b,staff));
const chSignup24=(cookie,type='don',more={})=>memberCall('challengeRegister',{date:'2099-12-31',session:'sang',type,role:type==='c12'?'either':'',note:'',...more},'',cookie);
const chList24=async()=>await (await challengeCall24('list')).json();
async function chActivate24(ids){const c={};for(const id of ids)c[id]=await activate22(id);return c}
const chMatchBody24=(v,a,b,more={})=>({rev:v.rev,stateRev:v.stateRev,a,b,per:2,note:'test sân',agreed:true,...more});
test('v2.24 member self-registration only, duplicate session prevented, no official bet until host pairs',async()=>{
 regFixture();const c=await chActivate24(['a','b']);
 assert.equal((await chSignup24(c.a.cookie,'don',{memberId:'b'})).status,403);
 assert.equal((await chSignup24(c.a.cookie)).status,200);
 assert.equal((await chSignup24(c.a.cookie,'doi')).status,409);
 assert.equal((await chSignup24(c.a.cookie,'doi',{session:'chieu'})).status,200);
 assert.equal((await chSignup24(c.b.cookie)).status,200);assert.equal(get('state').bets.length,0);
 const a=await(await memberCall('challengeHome',{},'',c.a.cookie)).json(),b=await(await memberCall('challengeHome',{},'',c.b.cookie)).json();assert.equal(a.requests.length,2);assert.equal(b.requests.length,1);assert.ok(a.requests.every(x=>x.memberId==='a'));
 assert.equal((await memberCall('challengeCancel',{requestId:b.requests[0].id},'',c.a.cookie)).status,409);
 assert.equal((await memberCall('challengeCancel',{requestId:a.requests[0].id},'',c.a.cookie)).status,200);
 assert.equal((await challengeCall24('list',{},'t-password')).status,403);
 assert.equal((await challengeCall24('list',{},'')).status,403);
 const treasurer=await(await state(req('state','t-password'))).json();assert.equal(treasurer.challenge24,undefined);
});
test('host pairing is atomic across hosts; match uses registered IDs and fixed slot, no result or fund mutation',async()=>{
 regFixture();const c=await chActivate24(['a','b','c']);
 await chSignup24(c.a.cookie);await chSignup24(c.b.cookie);await chSignup24(c.c.cookie,'don',{session:'chieu'});
 const v=await chList24(),x=Object.fromEntries(v.entries.map(e=>[e.memberId,e.id]));
 assert.equal((await challengeCall24('match',chMatchBody24(v,[x.a],[x.c]))).status,400);
 assert.equal((await challengeCall24('match',chMatchBody24(v,[x.a],[x.b],{agreed:false}))).status,400);
 const body=chMatchBody24(v,[x.a],[x.b]);lockstep('state');const attempts=await Promise.all([challengeCall24('match',body,'h-password'),challengeCall24('match',body,'h2-password')]);barrier=null;
 assert.deepEqual(attempts.map(r=>r.status).sort(),[200,409]);const s=get('state');assert.equal(s.bets.length,1);
 assert.equal(s.bets[0].sa,null);assert.equal(s.bets[0].paid,false);assert.equal(s.bets[0].challengeSession24,'sang');assert.deepEqual(s.bets[0].a,['a']);assert.deepEqual(s.bets[0].b,['b']);assert.equal(get('fund').tx.length,0);
 assert.equal(s.challenge24.entries.filter(e=>e.status==='matched').length,2);
 const ar=await(await memberCall('challengeHome',{},'',c.a.cookie)).json();assert.deepEqual(ar.requests[0].match.b,['B']);
 assert.equal((await memberCall('challengeCancel',{requestId:x.a},'',c.a.cookie)).status,409);
 assert.equal((await chSignup24(c.a.cookie)).status,409)
});
test('linked kèo roster cannot be edited/deleted via ordinary staff writes; owner can cancel unscored match to release queue',async()=>{
 regFixture();const c=await chActivate24(['a','b']);await chSignup24(c.a.cookie);await chSignup24(c.b.cookie);let v=await chList24(),x=v.entries.map(e=>e.id);
 assert.equal((await challengeCall24('match',chMatchBody24(v,[x[0]],[x[1]]))).status,200);let s=get('state'),id=s.bets[0].id;const edit=await(await state(req('state','h-password'))).json();edit.bets[0].a=['c'];assert.equal((await state(req('state','h-password',edit))).status,400);
 const del=await(await state(req('state','a-password'))).json();del.bets=[];del.hdel={b:[id]};assert.equal((await state(req('state','a-password',del))).status,400);
 v=await chList24();assert.equal((await challengeCall24('cancelMatch',{rev:v.rev,stateRev:v.stateRev,matchId:String(id)},'h2-password')).status,403);
 assert.equal((await challengeCall24('cancelMatch',{rev:v.rev,stateRev:v.stateRev,matchId:String(id)})).status,200);
 s=get('state');assert.equal(s.bets.length,0);assert.equal(s.challenge24.entries.filter(e=>e.status==='waiting').length,2)
});
test('official scoring remains in prior kèo workflow; scored matched kèo cannot reopen by cancel; restores cancel pending',async()=>{
 regFixture();const c=await chActivate24(['a','b','c']);await chSignup24(c.a.cookie);await chSignup24(c.b.cookie);await chSignup24(c.c.cookie,'doi');
 let v=await chList24(),ids=v.entries.filter(e=>e.type==='don').map(e=>e.id);assert.equal((await challengeCall24('match',chMatchBody24(v,[ids[0]],[ids[1]]))).status,200);
 let s=await(await state(req('state','h-password'))).json();s.bets[0].sa=11;s.bets[0].sb=9;assert.equal((await state(req('state','h-password',s))).status,200);
 v=await chList24();assert.equal((await challengeCall24('cancelMatch',{rev:v.rev,stateRev:v.stateRev,matchId:String(get('state').bets[0].id)})).status,409);
 s=await(await state(req('state','a-password'))).json();s.restore=true;assert.equal((await state(req('state','a-password',s))).status,200);assert.equal(get('state').challenge24.entries.filter(e=>e.status==='waiting').length,0);assert.equal(get('state').bets[0].sa,11)
});
test('1 chấp 2 validates chosen signup role; manual MLP keeps old 2 nam 2 nữ positions and does not auto-score',async()=>{
 regFixture();const c=await chActivate24(['a','b','c']);await chSignup24(c.a.cookie,'c12',{role:'solo'});await chSignup24(c.b.cookie,'c12',{role:'pair'});await chSignup24(c.c.cookie,'c12',{role:'pair'});
 let v=await chList24(),ids=Object.fromEntries(v.entries.map(e=>[e.memberId,e.id]));assert.equal((await challengeCall24('match',chMatchBody24(v,[ids.b],[ids.a,ids.c]))).status,400);
 assert.equal((await challengeCall24('match',chMatchBody24(v,[ids.a],[ids.b,ids.c]))).status,200);assert.equal(get('state').bets[0].type,'c12');
 // Build an independent synthetic MLP queue without real identities.
 const s=get('state');s.members=Array.from({length:8},(_,i)=>({id:'m'+(i+1),name:'M'+(i+1),g:i%4<2?'M':'F',init:2.3}));s.bets=[];s.challenge24={rev:0,entries:s.members.map((m,i)=>({id:'req'+i,memberId:m.id,date:'2099-12-31',session:'toi',type:'mlp',role:'',note:'',at:i,status:'waiting'}))};put('state',s);
 v=await chList24();assert.equal((await challengeCall24('match',chMatchBody24(v,['req2','req1','req0','req3'],['req4','req5','req6','req7']))).status,400);
 assert.equal((await challengeCall24('match',chMatchBody24(v,['req0','req1','req2','req3'],['req4','req5','req6','req7']))).status,200);const m=get('state').bets[0];assert.equal(m.type,'mlp');assert.equal(m.sa,null);assert.equal(m.g.length,4);assert.ok(m.g.every(g=>g.every(v=>v==='')))
});
