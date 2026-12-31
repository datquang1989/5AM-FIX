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
test('member account issuance uses existing IDs, not names; list has no passwords; guests can sign in, inactive rejected',async()=>{
 regFixture();const s=get('state');s.members[0].name=s.members[1].name='Same Name';s.members.push({id:'guest',name:'Guest',g:'F',guest:1,init:2});put('state',s);
 assert.equal((await memberCall('list')).status,403);assert.equal((await memberCall('issue',{memberId:'a'},'t-password')).status,403);
 assert.equal((await memberCall('issue',{memberId:'d'},'a-password')).status,409);assert.equal((await memberCall('issue',{memberId:'guest'},'a-password')).status,200);
 const a=await issue22('a'),b=await issue22('b');assert.notEqual(a.account.username,b.account.username);assert.notEqual(a.temporaryPassword,b.temporaryPassword);
 assert.deepEqual(get('state'),s);const list=await (await memberCall('list',{},'a-password')).json();
 assert.equal(list.accounts.length,5);assert.equal(list.accounts.find(x=>x.memberId==='a').status,'pending');assert.doesNotMatch(JSON.stringify(list),/temporaryPassword|passwordHash|salt|sessions/);
 const raw=[...records.entries()].find(([key,v])=>key.startsWith('p5am-auth22/')&&JSON.parse(v.data).memberId==='a')[1].data;assert.ok(!raw.includes(a.temporaryPassword));assert.match(raw,/passwordHash/);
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

// v2.24.1 – Execute the actual frontend event handlers against the member function,
// with an in-memory cookie jar, synthetic profiles and the Netlify Blobs test double.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function memberScreen241(){
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 let cookie='',nodes={},calls=[],modalHTML='';
 const modal={set innerHTML(s){modalHTML=s;nodes={};for(const m of s.matchAll(/\bid="([^"]+)"/g))nodes[m[1]]={value:'',type:'password',setAttribute(name,value){this[name]=value},querySelector:()=>null};},get innerHTML(){return modalHTML}};
 const box={querySelectorAll:()=>[]};
 const backdrop={innerHTML:''};const document={querySelector:s=>s==='#modal'?backdrop:s==='#app'?modal:s==='.acc22'||s==='.portal25'?box:nodes[s.slice(1)]||null,querySelectorAll:()=>[],addEventListener(){},getElementById:id=>nodes[id]||null};
 const ls={getItem(){return null},setItem(){},removeItem(){}};
 const c=vm.createContext({document,localStorage:ls,sessionStorage:ls,window:{addEventListener(){}},navigator:{},location:{protocol:'https:',hash:'',pathname:'/',search:''},history:{replaceState(_s,_t,url){c.location.hash=url.includes('#')?url.slice(url.indexOf('#')):''}},console,setTimeout,clearTimeout,setInterval,Blob,URL,Intl,TextEncoder,scrollTo(){},fetch:async(url,o)=>{
   assert.equal(url,'/api/member');const {action,...body}=JSON.parse(o.body);calls.push(action);
   const r=await memberCall(action,body,'',cookie);
   if(r.headers.has('set-cookie'))cookie=getCookie(r);
   return r;
 }});
 const run=s=>vm.runInContext(s,c);
 run(scripts[0]);run(scripts[1].split('save();render();if(parseRegLink21')[0]);
 const submit=id=>nodes[id].onsubmit({preventDefault(){},target:nodes[id]});
 return {run,calls,html:()=>modalHTML,overlay:()=>backdrop.innerHTML,el:id=>nodes[id],
 async login(user,password){run('memberLogin22()');nodes.memUser22.value=user;nodes.memPass22.value=password;await submit('memLogin22')},
 async change(password,confirm=password){nodes.memNew22.value=password;nodes.memConfirm22.value=confirm;await submit('memChange22')}};
}
test('first login uses two new-password fields, confirms success, logout and fresh login with the new password',async()=>{
 regFixture();const a=await issue22('a'),screen=memberScreen241();
 await screen.login(a.account.username,a.temporaryPassword);
 assert.match(screen.html(),/Đã xác minh mật khẩu tạm/);assert.ok(!screen.el('memCurrent22'));
 assert.ok(!screen.html().includes(a.temporaryPassword));
 screen.el('memShow22').onchange({target:{checked:true}});assert.equal(screen.el('memNew22').type,'text');
 await screen.change(realPass,'different');assert.match(screen.el('accMsg22').textContent,/chưa trùng/);
 await screen.change('short');assert.match(screen.el('accMsg22').textContent,/12–128/);
 await screen.change(a.temporaryPassword);assert.deepEqual(screen.calls,['login']);
 await screen.change(realPass);assert.match(screen.html(),/Đổi mật khẩu thành công/);assert.match(screen.html(),/data-act="my26"/);
 await screen.run('queue43');assert.deepEqual(screen.calls,['login','change','home','inbox43']);
 await screen.run('memberLogout22()');await screen.login(a.account.username,realPass);
 assert.match(screen.html(),/data-act="my26"/);assert.ok(!screen.el('memChange22'));
 await screen.run("personal26('profile')");screen.el('memChangeBtn22').onclick();assert.ok(screen.el('memCurrent22'));
});
test('reopened first-change screen asks for the temporary password and allows correction after wrong input',async()=>{
 regFixture();const a=await issue22('a'),screen=memberScreen241();
 await screen.login(a.account.username,a.temporaryPassword);await screen.run('memberHome22()');
 assert.match(screen.html(),/Mật khẩu tạm gần nhất/);screen.el('memCurrent22').value='incorrect test data';
 await screen.change(realPass);assert.match(screen.el('accMsg22').textContent,/mật khẩu tạm do Admin cấp/);
 screen.el('memCurrent22').value=a.temporaryPassword;await screen.change(realPass);
 assert.match(screen.html(),/Đổi mật khẩu thành công/);
});
test('reissuing while the first-change screen is open requires a fresh login',async()=>{
 regFixture();const a=await issue22('a'),screen=memberScreen241();
 await screen.login(a.account.username,a.temporaryPassword);const replacement=await issue22('a');
 await screen.change(realPass);assert.ok(screen.el('memLogin22'));assert.match(screen.el('accMsg22').textContent,/Đăng nhập lại/);
 await screen.login(replacement.account.username,replacement.temporaryPassword);await screen.change(realPass);
 assert.match(screen.html(),/Đổi mật khẩu thành công/);
});

async function portalFixture25(team=false){
 regFixture();const s=get('state');s.members.forEach(m=>m.g='M');s.events.forEach(e=>e.type=e.type||'psgl');
 s.events.push({...ev(4),kind:'giai',status:'upcoming',date:'2099-12-31'});
 s.events.push({...ev(5),kind:'tap',name:'Old practice',status:'done',date:'2025-06-01',players:['a'],att:['a']});
 s.events.push({...ev(6),kind:'tap',name:'Only member B',status:'done',date:'2025-06-01',players:['b'],att:['b']});
 put('state',s);await common22(3,1);
 const {issued}=await activate22('a'),screen=memberScreen241();
 await screen.login(issued.account.username,realPass);if(!team)await screen.run("personal26('home')");return screen
}
test('personal dashboard is available via the account menu and the staff render loop cannot overwrite it',async()=>{
 const screen=await portalFixture25();
 assert.equal(screen.overlay(),'');assert.match(screen.html(),/class="portal25"/);assert.match(screen.html(),/Xin chào, A/);
 assert.doesNotMatch(screen.html(),/class="mdl"|acc22-gate|test private|Only member B|Quản lý thành viên/);
 assert.match(screen.html(),/Old practice/);assert.equal(screen.run('location.hash'),'#member22/home');
 const page=screen.html();screen.run('render()');assert.equal(screen.html(),page);
 await screen.el('mNav25_past').onclick();assert.match(screen.html(),/1 lần được điểm danh/);assert.doesNotMatch(screen.html(),/Only member B/);
 await screen.el('mNav25_profile').onclick();assert.ok(screen.el('memChangeBtn22'));assert.match(screen.html(),/Mã đăng nhập/);
 screen.el('memChangeBtn22').onclick();await screen.el('accClose22').onclick();assert.ok(screen.el('memChangeBtn22'));
 await screen.el('memLogout22').onclick();assert.ok(screen.el('memLogin22'));assert.doesNotMatch(screen.html(),/Old practice|Xin chào, A/);
});
test('member calendar filters, RSVP, cancellation and link-to-dashboard return preserve correct identity',async()=>{
 const screen=await portalFixture25();
 await screen.run("location.hash='#join22=3';routeMember22()");
 assert.match(screen.html(),/Đăng ký của A/);assert.match(screen.html(),/Event 3/);assert.doesNotMatch(screen.html(),/Event 1/);
 const respond=choice=>screen.el('memberCards22').onclick({target:{closest:()=>({dataset:{id:'3',ac22:choice}})}});
 await screen.run("respond26({dataset:{id:'3',ac22:'yes'}})");assert.match(screen.html(),/Hủy đăng ký/);
 await screen.run("personal26('home')");
 await screen.el('memAll22').onclick();assert.equal(screen.run('location.hash'),'#member22/calendar');
 screen.el('mFilter25_mini').onclick();assert.match(screen.html(),/Event 1/);assert.doesNotMatch(screen.html(),/Event 3/);
 screen.el('mFilter25_giai').onclick();assert.match(screen.html(),/Event 4/);assert.doesNotMatch(screen.html(),/Event 3/);
 screen.el('mFilter25_tap').onclick();assert.match(screen.html(),/Event 3/);assert.doesNotMatch(screen.html(),/Event 4/);
 await screen.el('mNav25_home').onclick();assert.match(screen.html(),/<strong>1<\/strong>Có chỗ/);
 await screen.el('mCount25_mine').onclick();assert.match(screen.html(),/Event 3/);assert.doesNotMatch(screen.html(),/Event 2/);
 await respond('no');assert.match(screen.html(),/Không có hoạt động sắp tới/);
 assert.equal(get('state').rsvp21[0].entries.find(x=>x.memberId==='a').choice,'no');
 await screen.run("location.hash='#join22=555';routeMember22()");assert.match(screen.html(),/Không tìm thấy hoạt động/);
 await screen.run("personal26('home')");assert.equal(screen.run('location.hash'),'#member22/home');
});
test('challenge form, reload and navigation stay in the member portal',async()=>{
 const screen=await portalFixture25();await screen.el('chMember24').onclick();
 assert.ok(screen.el('chMemberForm24'));assert.equal(screen.overlay(),'');
 assert.equal(screen.run('location.hash'),'#member22/challenge');
 screen.el('chType24').value='doi';screen.el('chSession24').value='sang';screen.el('chDate24').value='2099-12-30';
 await screen.el('chMemberForm24').onsubmit({preventDefault(){}});
 assert.match(screen.html(),/Hủy đăng ký/);await screen.run('routeMember22()');assert.ok(screen.el('chMemberForm24'));
 await screen.el('mNav25_home').onclick();assert.ok(screen.el('mCount25_all'));
});
test('member counts respect final roster and waitlist position',async()=>{
 const screen=await portalFixture25();
 screen.run(`memberMarkup22({teamName:'Club',member:{name:'Member',username:'TV-M1'},history:[],upcoming:[
 {id:'1',date:'2099-01-01',kind:'mini',name:'Not selected',registration:{status:'confirmed',finalRoster:'excluded'}},
 {id:'2',date:'2099-01-02',kind:'mini',name:'Selected',registration:{status:'waiting',finalRoster:'included'}},
 {id:'3',date:'2099-01-03',kind:'tap',name:'Wait',registration:{status:'waiting',position:2,open:true}}]})`);
 assert.match(screen.html(),/<strong>1<\/strong>Có chỗ/);assert.match(screen.html(),/<strong>1<\/strong>Đang chờ/);
 assert.match(screen.html(),/Danh sách chờ #2/);assert.match(screen.html(),/Không có tên trong đội hình/);
});
test('team view: ordinary sign-in renders the original ten tabs and keeps account pages optional',async()=>{
 const screen=await portalFixture25(true);
 assert.equal(screen.run('ui.role'),'member');assert.equal(screen.run('RO()'),true);
 assert.equal((screen.html().match(/data-act=tab /g)||[]).length,10);
 for(const tab of ['tong','tb','mini','giai','tap','do','pt','tv','fund','qa']){
  screen.run("ui.tab='"+tab+"';render()");assert.match(screen.html(),/data-act="my26"/);
  assert.doesNotMatch(screen.html(),/data-act=(?:accadmin22|new |bcreate|memsave|backupfull)/)
 }
 await screen.run("personal26('home')");await screen.el('returnTeam26').onclick();
 assert.equal(screen.run('location.hash'),'#member22');assert.equal(screen.run('ui.role'),'member');
 await screen.run('memberLogout22()');assert.ok(screen.el('memLogin22'));assert.equal(screen.run('S.members.length'),0);
});
test('team view: withTeam requires activation, excludes health, credentials, private queues and preserves read-only ledger',async()=>{
 regFixture();const s=get('state');Object.assign(s.members[0],{hl:1,hn:'private health',hd:'date',phone:'secret phone'});
 s.news=[{id:1,title:'Member announcement',body:'Team only'}];s.challenge24={rev:2,entries:[{memberId:'b',note:'private request'}]};put('state',s);
 put('fund',{rev:1,tx:[tx('paid')]});const a=await issue22('a'),c=await signIn22(a);
 const reqHome=async c=>(await memberCall('home',{withTeam:true},'',c)).json();
 assert.equal((await reqHome(c)).teamView,undefined);assert.equal((await reqHome('')).teamView,undefined);
 const fresh=getCookie(await memberCall('change',{current:a.temporaryPassword,password:realPass},'',c));
 await common22(3);const j=await reqHome(fresh);
 assert.equal(j.teamView.state.members.length,4);assert.equal(j.teamView.state.news[0].body,'Team only');
 assert.equal(j.teamView.fund.tx.length,1);assert.equal(j.teamView.registrations[0].registration.open,true);
 assert.doesNotMatch(JSON.stringify(j),/private health|secret phone|private request|tokenHash|passwordHash|rsvp21|challenge24/);
});
test('public feed: only schedule, results and standings are returned, identical ratings to browser',async()=>{
 const handler=(await import(pathToFileURL(join(temp,'netlify/functions/public-team.mjs')).href)).default;
 regFixture();const s=get('state');s.members.forEach(m=>{m.g='M';m.hn='never public';m.phone='phone_private'});
 s.events[0].place='Court 1';s.events[0].players=['a','b'];s.events[0].att=['a'];
 s.events[1].status='done';s.events[1].scoreV=2;s.events[1].rounds=[{matches:[{pairA:['a'],pairB:['b'],sa:11,sb:7},{pairA:['a'],pairB:['b'],sa:1,sb:0}]}];
 s.bets=[{id:4,a:['a'],b:['c'],sa:11,sb:4,type:'don',note:'never public',per:4,date:'2025-11-03'}];s.news=[{title:'never public'}];put('state',s);
 const r=await handler(req('public-team'));assert.equal(r.status,200);const j=await r.json();assert.equal(j.standings.length,3);
 assert.equal(j.entries.find(e=>e.kind==='mini'&&e.status==='done').results.length,1);
 assert.doesNotMatch(JSON.stringify(j),/never public|phone_private|"att"|"players"|"init"|"members"|"id"|"fund"|"per"|"own"|"rev"/);
 const screen=memberScreen241();screen.run('S='+JSON.stringify(s));assert.equal(screen.run('calc().a.s'),j.standings[0].s);
 screen.run("ui.api=true; publicData26="+JSON.stringify(j)+";loginGate22()");assert.match(screen.html(),/Court 1/);assert.match(screen.html(),/11 – 7/);assert.match(screen.html(),/BXH TRÌNH/);
 assert.equal((await handler(req('public-team','',{}))).status,405);
});

test('v2.27 host may add guests to own event after closing, existing queue keeps priority, no login required',async()=>{
 regFixture();
 const a=await activate22('a'),b=await activate22('b');
 const pw='h-password',id='78923';
 assert.equal((await rsvp(req('rsvp',pw,draftMiniBody(78923,1,{capacity:1,type:'psgl'})))).status,200);
 const call=(action,data={},actor=pw)=>rsvp(rr(id,action,{rev:get('state').rsvp21[0].rev,...data},actor));
 for(const user of [a,b])assert.equal((await memberCall('respond',{eventId:id,choice:'yes'},'',user.cookie)).status,200);
 assert.equal((await call('config',{capacity:1,open:false,common:true})).status,200);
 assert.equal((await memberCall('respond',{eventId:id,choice:'no'},'',a.cookie)).status,409);
 const guest={name:'Khách Mai',team:'CLB A',g:'F',tier:'B+',id:'a',inactive:1};
 for(const actor of ['h2-password','t-password'])assert.equal((await call('guest27',{guest},actor)).status,403);
 assert.equal((await call('guest27',{guest,rev:0})).status,409);
 for(const data of [{name:' a '},{g:''},{tier:'X'},{name:''}])assert.equal((await call('guest27',{guest:{...guest,...data}})).status,400);
 assert.equal(get('state').members.length,4);
 const resp=await call('guest27',{guest});assert.equal(resp.status,200);
 const {record,addedGuest:g}=await resp.json();
 assert.equal(g.guest,1);assert.equal(g.init,2.212);assert.notEqual(g.id,'a');assert.equal(g.inactive,undefined);
 assert.equal(record.entries.at(-1).position,2);
 assert.equal((await call('guest27',{guest:{...guest,name:'  KHÁCH   MAI '}})).status,400);
 assert.equal((await call('manual',{memberId:'a',choice:'no'})).status,200);
 const after=await (await call('manual',{memberId:'c',choice:'yes'},'a-password')).json();
 assert.equal(after.record.entries.find(x=>x.memberId==='b').status,'confirmed');
 assert.equal(after.record.entries.find(x=>x.memberId===g.id).position,1);
 assert.equal(after.record.entries.find(x=>x.memberId==='c').position,2);
 assert.equal(after.record.open,false);
 assert.equal((await call('config',{capacity:2,open:false,common:true})).status,200);
 const current=await(await state(req('state',pw))).json(),e=current.events.find(x=>x.id===78923);
 delete e.signupDraft23;e.signupFinalized23=true;e.players=['b',g.id];
 assert.equal((await state(req('state',pw,current))).status,200);
 assert.equal((await call('guest27',{guest:{...guest,name:'Another'}})).status,409);
 assert.equal((await call('manual',{memberId:'a',choice:'yes'})).status,409);
 assert.equal(get('state').members.length,5);
 assert.deepEqual(get('state').events.find(e=>e.id===78923).players,['b',g.id]);
});
test('v2.27 admin adds a new guest atomically and reuses their profile later',async()=>{
 regFixture();await openReg(1,3);await openReg(3,3);
 const guest={name:'Khách Nam',tier:'A',g:'M'};
 const result=await rsvp(rr(1,'guest27',{rev:1,guest}));assert.equal(result.status,200);
 const {addedGuest:g}=await result.json();assert.equal(g.init,2.595);
 assert.equal((await rsvp(rr(3,'manual',{rev:1,memberId:g.id,choice:'yes'}))).status,200);
 assert.equal(get('state').members.length,5);
 assert.equal(get('state').rsvp21[1].entries[0].memberId,g.id);
 assert.equal((await rsvp(rr(3,'guest27',{rev:2,guest:{...guest,name:'Khách 2'}},'h-password'))).status,403);
});
test('v2.28 simultaneous eight registrations, two doubles, leftovers, member views and cancellation',async()=>{
 reset();const s=fixture();s.members=Array.from({length:9},(_,i)=>({id:'p'+i,name:'T'+i,init:2.4,g:i%2?'F':'M'}));put('state',s);
 const users=Object.values(await chActivate24(s.members.map(m=>m.id)));
 assert.equal((await chSignup24(users[0].cookie,'doi')).status,200);
 const single=await chList24();assert.equal(single.entries.length,1);assert.equal(single.linked.length,0);
 const many=await Promise.all(users.slice(1).map(x=>chSignup24(x.cookie,'doi')));
 const queue=await chList24();assert.equal(queue.entries.length,9);assert.ok(many.every(r=>r.status===200));
 const privateList=(await(await memberCall('challengeHome',{},'',users[0].cookie)).json()).requests;assert.equal(privateList.length,1);assert.equal(privateList[0].progress.count,2);assert.equal(privateList[0].progress.n,9);assert.deepEqual(Object.keys(privateList[0].progress).sort(),["count","detail","missing","n","need"]);
 const ids=queue.entries.map(e=>e.id);
 for(let i=0;i<8;i+=4){
  const v=await chList24(),payload=chMatchBody24(v,ids.slice(i,i+2),ids.slice(i+2,i+4));
  assert.equal((await challengeCall24('match',payload)).status,200);
  assert.equal((await challengeCall24('match',payload)).status,409);
 }
 const all=await chList24();assert.equal(all.linked.length,2);assert.equal(all.entries.filter(e=>e.status==='waiting').length,1);
 const own=await(await memberCall('challengeHome',{},'',users[0].cookie)).json();
 assert.equal(own.requests.length,1);assert.equal(own.requests[0].match.a.length,2);assert.equal(own.requests[0].match.b.length,2);
 assert.equal((await challengeCall24('cancelMatch',{matchId:all.linked[0].id,rev:all.rev,stateRev:all.stateRev})).status,200);
 assert.equal((await chList24()).entries.filter(e=>e.status==='waiting').length,5);
});
test('v2.29 personal home, calendar, history, analysis, challenge and profile share ten working Team tabs',async()=>{
 const screen=await portalFixture25();
 for(const id of ['mNav25_calendar','mNav25_past','mNav25_insights','chMember24','mNav25_profile','mNav25_home']){
  await screen.el(id).onclick();assert.equal((screen.html().match(/id="top29_/g)||[]).length,10);
  assert.doesNotMatch(screen.html(),/Only member B|test private/);
 }
 await screen.el('top29_do').onclick();assert.equal(screen.run('ui.tab'),'do');assert.equal(screen.run('RO()'),true);
 await screen.run("personal26('insights')");assert.match(screen.html(),/Phân tích cá nhân/);
 await screen.run('memberLogout22()');assert.doesNotMatch(screen.html(),/top29_|Old practice/);
});
test('v2.29 personal snapshot contains own pending requests only and no fund ledger',async()=>{
 regFixture();const users=await chActivate24(['a','b']);await chSignup24(users.a.cookie,'doi',{note:'my slot'});await chSignup24(users.b.cookie,'doi',{note:'private other request'});
 const j=await(await memberCall('home',{withTeam:true,personal29:true},'',users.a.cookie)).json();
 assert.equal(j.waiting29.length,1);assert.equal(j.waiting29[0].memberId,'a');assert.equal(j.waiting29[0].progress.n,2);
 assert.deepEqual(j.teamView.fund,{});assert.doesNotMatch(JSON.stringify(j),/private other request|tokenHash|challenge24/);
});
test('v2.30 tournament list, self sign-up, promotion and final roster remain on one event',async()=>{
 regFixture();
 const a=await activate22('a'),b=await activate22('b'),c=await activate22('c');
 const body=draftMiniBody(78930,1,{action:'createTournament30',type:'psgl',name:'Giải thử'});
 assert.equal((await rsvp(req('rsvp','t-password',body))).status,403);
 assert.equal((await rsvp(req('rsvp','h-password',{...body,type:'att'}))).status,400);
 assert.equal((await rsvp(req('rsvp','h-password',body))).status,200);
 const id=body.eventId,find=x=>x.events.find(e=>String(e.id)===id);
 assert.equal(find(get('state')).kind,'giai');assert.equal(find(get('state')).own,'h1');
 assert.equal((await rsvp(req('rsvp?event='+id,'h2-password'))).status,403);
 const entry=async x=>(await (await memberCall('home',{eventId:id},'',x.cookie)).json()).selected;
 const respond=async (x,choice)=>assert.equal((await memberCall('respond',{eventId:id,choice},'',x.cookie)).status,200);
 assert.equal((await entry(a)).registration.open,true);
 for(const x of [a,b,c])await respond(x,'yes');
 assert.equal((await entry(c)).registration.status,'waiting');
 await respond(a,'no');assert.equal((await entry(c)).registration.status,'confirmed');
 const roster=async()=>{const s=await (await state(req('state','a-password'))).json(),e=find(s);delete e.signupDraft23;Object.assign(e,{signupFinalized23:true,players:['b','c']});return state(req('state','a-password',s))};
 assert.equal((await roster()).status,400);
 const r=get('state').rsvp21.find(x=>x.eventId===id);
 assert.equal((await rsvp(rr(78930,'config',{rev:r.rev,capacity:2,open:false,common:true}))).status,200);
 assert.equal((await roster()).status,200);
 assert.equal((await entry(c)).registration.finalRoster,'included');assert.equal((await entry(a)).registration.finalRoster,'excluded');
});
test('v2.30 account metadata distinguishes issue and reissue, and is limited to the admin list',async()=>{
 regFixture();const a=await activate22('a'),first=a.issued.account;
 assert.equal(first.issueType30,'first');assert.ok(first.issuedAt30);
 const home=await (await memberCall('home',{withTeam:true},'',a.cookie)).json();assert.ok(!JSON.stringify(home).includes(first.issuance30));
 const second=await issue22('a');assert.equal(second.account.issueType30,'reissue');assert.notEqual(second.account.issuance30,first.issuance30);
 const list=await (await memberCall('list',{},'a-password')).json();
 assert.equal(list.accounts.find(x=>x.memberId==='a').issuance30,second.account.issuance30);
 assert.equal(list.accounts.find(x=>x.memberId==='b').issued30,false);
 assert.ok(!JSON.stringify(list).includes(second.temporaryPassword));assert.doesNotMatch(JSON.stringify(list),/password|salt|sessions/i);
});
test('v2.30 personal schedule remains inside the 10-tab member area',async()=>{
 const screen=await portalFixture25();await screen.el('mNav25_schedule').onclick();
 assert.match(screen.html(),/Lịch thi đấu của tôi/);assert.equal(screen.run('location.hash'),'#member22/schedule');
 assert.equal((screen.html().match(/id="top29_/g)||[]).length,10);
});
async function group32(count=6){
 reset();const s=fixture(),list='abcdefgh'.slice(0,count).split('');
 s.members=list.map((id,i)=>({id,name:id.toUpperCase(),init:2.3,g:i%4<2?'M':'F'}));
 s.members.push({id:'none',name:'No account',init:2.4,g:'F'});put('state',s);
 const users=await chActivate24(list);
 return (me,action='challengeHome',extra={})=>memberCall(action,{...extra,withBoard32:true},'',users[me].cookie)
}
const create32=(a,b=[],extra={})=>({kind:b.length?'direct':'team',type:a.length===4?'mlp':a.length===1?'don':'doi',a,b,date:'2099-12-31',session:'sang',per:2,price:10000,note:'Court 2',...extra});
const ok32=async r=>{const res=await r;const j=await res.json();assert.equal(res.status,200,JSON.stringify(j.error));return j};
const invite32=async (call,a,b=[],more={})=>(await ok32(call(a[0],'invite32',create32(a,b,more)))).hub.mine[0].id;
const answer32=(call,id,who,choice='yes')=>call(who,'reply32',{id,choice});
async function pair32(call,a,b){
 const id=await invite32(call,[a,b]);await ok32(answer32(call,id,b));return id
}
test('v2.32 direct challenge remains private, completes once, can be claimed and scored by host',async()=>{
 const call=await group32(4);
 assert.equal((await call('a','invite32',create32(['a'],['none']))).status,400);
 assert.equal((await call('a','invite32',create32(['a'],['a']))).status,400);
 const id=await invite32(call,['a'],['b'],{note:'private at first'});
 assert.equal((await ok32(call('b','home'))).invitationCount32,1);
 assert.ok(!JSON.stringify(await ok32(call('c'))).includes(id));
 assert.ok(!JSON.stringify(await ok32(state(req('state','h-password')))).includes('private at first'));
 assert.equal((await answer32(call,id,'c')).status,403);
 assert.equal((await call('a','challengeRegister',{date:'2099-12-31',session:'sang',type:'don',note:''})).status,409);
 assert.equal(get('state').bets.length,0);
 const r=await ok32(answer32(call,id,'b'));assert.equal(r.requests[0].status,'matched');
 assert.equal((await answer32(call,id,'b')).status,409);
 const bet=get('state').bets[0];assert.equal(get('state').bets.length,1);assert.deepEqual(bet.a,['a']);assert.deepEqual(bet.b,['b']);assert.equal(bet.paid,false);
 let v=await chList24();
 await ok32(challengeCall24('claim32',{rev:v.rev,stateRev:v.stateRev,matchId:String(bet.id)}));
 v=await chList24();
 assert.equal((await challengeCall24('claim32',{rev:v.rev,stateRev:v.stateRev,matchId:String(bet.id)},'h2-password')).status,409);
 const data=await ok32(state(req('state','h-password')));assert.equal(data.bets[0].own,'h1');
 data.bets[0].sa=11;data.bets[0].sb=8;await ok32(state(req('state','h-password',data)));
 assert.equal((await ok32(call('a'))).requests[0].match.hasResult,true);
});
test('v2.32 team is visible only after all votes, target terms and all opposing players require separate consent',async()=>{
 const call=await group32(),a=await invite32(call,['a','b'],[],{per:3});
 assert.equal((await ok32(call('c'))).hub.board.length,0);
 await ok32(answer32(call,a,'b'));assert.equal((await ok32(call('c'))).hub.board.length,1);
 const c=await pair32(call,'c','d');
 assert.equal((await call('d','take32',{source:c,target:a})).status,409);
 const offer=(await ok32(call('c','take32',{source:c,target:a}))).hub.mine[0];assert.equal(offer.per,3);
 assert.equal((await ok32(call('e'))).hub.mine.length,0);
 await ok32(answer32(call,offer.id,'a'));await ok32(answer32(call,offer.id,'d'));assert.equal(get('state').bets.length,0);
 await ok32(answer32(call,offer.id,'b'));
 const bet=get('state').bets[0];assert.deepEqual(bet.a,['a','b']);assert.deepEqual(bet.b,['c','d']);assert.equal(bet.per,3);
 assert.equal((await ok32(call('e'))).hub.board.length,0);
 const v=await chList24();await ok32(challengeCall24('cancelMatch',{rev:v.rev,stateRev:v.stateRev,matchId:String(bet.id)},'a-password'));
 assert.equal(get('state').bets.length,0);assert.equal(get('state').challenge24.entries.filter(x=>x.status==='waiting').length,0);
});
test('v2.32 concurrent teams receiving the same open offer create one official match and release the other team',async()=>{
 const call=await group32(),target=await pair32(call,'a','b'),p=await pair32(call,'c','d'),q=await pair32(call,'e','f');
 const offer=async (me,source)=>(await ok32(call(me,'take32',{source,target}))).hub.mine[0].id;
 const x=await offer('c',p),y=await offer('e',q);
 for(const id of [x,y])for(const me of ['a','b'])await ok32(answer32(call,id,me));
 lockstep('state');const responses=await Promise.all([answer32(call,x,'d'),answer32(call,y,'f')]);barrier=null;
 assert.deepEqual(responses.map(r=>r.status).sort(),[200,409]);assert.equal(get('state').bets.length,1);
 const board=(await ok32(call('a'))).hub.board;assert.equal(board.length,1);
 assert.ok(!get('state').bets[0].b.includes(board[0].owner))
});
test('v2.32 declines, withdrawing and concurrent approvals never silently reuse prior consent',async()=>{
 const call=await group32(4);const x=await invite32(call,['a','b'],['c','d']);
 await ok32(answer32(call,x,'b'));await ok32(answer32(call,x,'c','no'));
 assert.equal((await answer32(call,x,'d')).status,409);
 const team=await pair32(call,'a','b');await ok32(answer32(call,team,'b','no'));
 assert.equal((await ok32(call('d'))).hub.board.length,0);
 const y=await invite32(call,['a','b'],['c','d']);
 lockstep('state');await Promise.all(['b','c','d'].map(who=>ok32(answer32(call,y,who))));barrier=null;
 assert.equal(get('state').bets.length,1);assert.equal(get('state').challenge24.entries.length,4)
});
test('v2.32 MLP requires two men and two women per side, normalized to existing scoring order',async()=>{
 const call=await group32(8);
 assert.equal((await call('a','invite32',create32(['a','b','e','f']))).status,400);
 const id=await invite32(call,['c','a','d','b'],['g','h','e','f']);
 for(const who of 'abdefgh')await ok32(answer32(call,id,who));
 const match=get('state').bets[0];assert.deepEqual(match.a,['a','b','c','d']);assert.deepEqual(match.b,['e','f','g','h']);assert.equal(match.g.length,4);
});
test('v2.32 direct 1 versus 2 supports the sender on the pair side and leaves unaccepted players free',async()=>{
 const call=await group32(4),body=create32(['a'],['b','c'],{type:'c12'});
 let id=(await ok32(call('b','invite32',body))).hub.mine[0].id;
 await ok32(call('c','challengeRegister',{date:body.date,session:body.session,type:'doi',note:''}));
 assert.equal((await answer32(call,id,'c')).status,409);
 await ok32(answer32(call,id,'b','no'));body.b=['b','d'];id=(await ok32(call('b','invite32',body))).hub.mine[0].id;
 for(const me of ['a','d'])await ok32(answer32(call,id,me));assert.deepEqual(get('state').bets[0].b,['b','d'])
});

test('v2.33 ratings, private counts, matched sides, schedule and original price',async()=>{
 const call=await group32(4);
 const s=get('state');s.members[0].init=3.215;s.members[1].init=2.728;put('state',s);
 const invite=await invite32(call,['a'],['b'],{note:'06:30 · Sân 2'});
 const j=await ok32(call('b'));
 assert.equal(j.hub.people.find(m=>m.id==='a').s,3.215);
 assert.equal(j.hub.people.find(m=>m.id==='b').d,2.728);
 assert.ok(!j.hub.people.some(m=>m.id==='none'||m.h||m.sessions));
 assert.deepEqual(await ok32(call('b','challengeCounts33')),{openCount32:0,invitationCount32:1});
 assert.deepEqual(await ok32(call('c','challengeCounts33')),{openCount32:0,invitationCount32:0});
 const {requests}=await ok32(answer32(call,invite,'b'));
 assert.deepEqual(requests[0].match.idsA,['a']);assert.deepEqual(requests[0].match.idsB,['b']);
 assert.equal(requests[0].match.note,'06:30 · Sân 2');assert.equal(requests[0].match.price,10000);
 assert.equal((await ok32(call('b','challengeCounts33'))).invitationCount32,0)
});
test('v2.33 no phantom invitation badge after another account becomes unavailable',async()=>{
 const call=await group32(2);await invite32(call,['a','b']);
 assert.equal((await ok32(call('b','home'))).invitationCount32,1);
 await ok32(memberCall('lock',{memberId:'a'},'a-password'));
 assert.equal((await ok32(call('b','home'))).invitationCount32,0);
 assert.equal((await ok32(call('b'))).hub.mine.length,0);
});

const slot34=(call,who,session='sang')=>ok32(call(who,'slot34',{date:'2099-12-31',session}));
const staff34=(role='h-password')=>ok32(challengeCall24('monitor34',{},role));
test('v2.34 full non-guest directory explains the three selectable names, busy slots and account eligibility',async()=>{
 const call=await group32(4),s=get('state');
 s.members.push({id:'off',name:'Inactive',inactive:true,g:'M',init:2.2},{id:'guest',name:'Guest',guest:true,g:'M',init:2.2});put('state',s);
 const d=await slot34(call,'a');assert.equal(d.directory.length,5);
 assert.deepEqual(d.directory.filter(m=>m.status==='ok').map(m=>m.id),['b','c','d']);
 assert.equal(d.directory.find(m=>m.id==='none').status,'unavailable');
 assert.equal(d.directory.find(m=>m.id==='off').status,'inactive');
 assert.ok(!d.directory.some(m=>['a','guest'].includes(m.id)));
 assert.equal((await call('a','invite32',create32(['a','none']))).status,400);
 assert.equal((await staff34()).rows.length,0);
 await ok32(call('b','challengeRegister',{date:'2099-12-31',session:'sang',type:'don',note:'Hidden note'}));
 const p=await slot34(call,'a');
 assert.ok(!JSON.stringify(p).includes('Hidden note'));assert.equal(p.directory.find(x=>x.id==='b').status,'busy');
 assert.match((await slot34(call,'b')).self,/Chủ kèo/);
 const conflict=await call('a','invite32',create32(['a','b']));
 assert.equal(conflict.status,409);assert.match((await conflict.json()).error,/B đã bận/);
 assert.equal((await staff34()).rows.length,0);
 assert.equal((await ok32(call('b','home'))).invitationCount32,0);
 assert.equal((await slot34(call,'a','toi')).directory.find(x=>x.id==='b').status,'ok');
 const id=await invite32(call,['a','b'],[],{session:'toi',shared34:true});
 assert.equal((await ok32(call('b','home'))).invitationCount32,1);
 assert.equal((await ok32(call('b'))).hub.mine[0].id,id);
 assert.match((await slot34(call,'a','toi')).self,/đã gửi/);
 await ok32(answer32(call,id,'b','no'));assert.equal((await staff34()).rows.length,0);
 assert.equal((await slot34(call,'a','toi')).self,'')
});
test('v2.34 direct and teammate invitations have a scoped staff summary, no terms or acceptance override',async()=>{
 const call=await group32(4);
 const id=await invite32(call,['a'],['b'],{shared34:true,note:'secret court'});
 for(const role of ['a-password','h-password']){
  const j=await staff34(role);assert.equal(j.rows.length,1);
  const r=j.rows[0];assert.equal(r.sender,'A');assert.equal(r.kind,'direct');assert.deepEqual(r.waiting,['B']);
  assert.ok(!JSON.stringify(j).includes(id));assert.ok(!JSON.stringify(j).includes('secret court'));
 }
 assert.equal((await challengeCall24('monitor34',{},'t-password')).status,403);
 assert.ok(!JSON.stringify(await ok32(call('c'))).includes('secret court'));
 assert.equal((await call('c','reply32',{id,choice:'yes'})).status,403);
 await ok32(answer32(call,id,'b'));assert.equal((await staff34()).rows.length,0);
 assert.equal(get('state').bets.length,1);assert.match((await slot34(call,'a')).self,/chính thức/);
 const legacy=await invite32(call,['c','d']);assert.ok(!(await staff34()).rows[0].sender);
 await ok32(answer32(call,legacy,'d','no'));
 const t=await invite32(call,['c','d'],[],{shared34:true});await ok32(answer32(call,t,'d'));
 const open=(await staff34()).rows[0];assert.equal(open.status,'open');assert.equal(open.confirmed,2);assert.deepEqual(open.names,['C','D']);
});
test('v2.34 changing active member in a second tab prevents an unintended send',async()=>{
 const call=await group32(2);
 assert.equal((await call('b','invite32',create32(['b','a'],[],{expected34:'a'}))).status,401);
 assert.equal((await staff34()).rows.length,0)
});
test('v2.35 host format survives registration and member calendar, invalid categories rejected',async()=>{
 regFixture();const a=await activate22('a');
 const body=draftMiniBody(78935,1,{action:'createTournament30',type:'pair',cat:'mx',fmt:'rrsf',place:'Sân 3K'});
 for(const invalid of [{cat:'sf'},{cats:['M']},{fmt:'bad'},{type:'rrP'},{type:'rrT',cat:'',fmt:'',cats:['X','X']}]){
  assert.equal((await rsvp(req('rsvp','h-password',{...body,...invalid}))).status,400)
 }
 const res=await rsvp(req('rsvp','h-password',body));assert.equal(res.status,200);
 const j=await (await memberCall('home',{eventId:body.eventId},'',a.cookie)).json();
 for(const x of [j.selected,j.upcoming.find(e=>e.id===body.eventId)]){
  assert.equal(x.cat,'mx');assert.equal(x.type,'pair');assert.equal(x.fmt,'rrsf');assert.equal(x.place,'Sân 3K');
  assert.equal(x.own,undefined);assert.equal(x.signupDraft23,true)
 }
});
test('v2.36 short logins survive rename, reordering, adding and removing profiles and simultaneous list reads',async()=>{
 regFixture();const s=get('state');
 s.members=[{id:'m4',g:'F'},{id:'random',g:'M'},{id:'g1',g:'M',guest:1},{id:'g2',g:'F',guest:1},{id:'other',g:'F',inactive:1}].map(m=>({...m,name:'Same',init:2.5}));put('state',s);
 const list=async()=>Object.fromEntries((await (await memberCall('list',{},'a-password')).json()).accounts.map(m=>[m.memberId,m.username]));
 const [a,b]=await Promise.all([list(),list()]);assert.deepEqual(a,b);
 assert.deepEqual(a,{m4:'TV-F01',random:'TV-M01',g1:'KH-M01',g2:'KM-F01',other:'TV-F02'});
 const acct=await activate22('m4');assert.equal(acct.issued.account.username,a.m4);
 s.members.splice(1,1);s.members.reverse();s.members.push({id:'next',g:'M',name:'New',init:2});s.members[0].name='changed';put('state',s);
 const later=await list();assert.equal(later.next,'TV-M02');assert.equal(later.g1,a.g1);assert.equal(later.m4,a.m4);
 assert.equal((await (await memberCall('home',{},'',acct.cookie)).json()).member.username,a.m4)
});
test('v2.36 legacy logins, sessions and passwords remain valid, including a female member with a former M code',async()=>{
 regFixture();const s=get('state');s.members=Array.from({length:14},(_,i)=>({id:'m'+(i+1),g:i===9?'F':'M',name:'A'+i,init:2.4}));
 s.members.push({id:'long-historical-id',g:'F',name:'Other',init:2.5});put('state',s);
 const actor=await activate22('m10'),second=await activate22('long-historical-id');
 const auth=fakeStore('p5am-auth22');await auth.delete('account-names-v36');
 let original;
 for(const [key,rec] of records)if(key.startsWith('p5am-auth22/')){
  const a=JSON.parse(rec.data);delete a.guest36;delete a.legacy36;rec.data=JSON.stringify(a);
  if(a.memberId==='long-historical-id')original=a.username
 }
 const home=await (await memberCall('home',{},'',actor.cookie)).json();assert.equal(home.member.username,'TV-F01');
 assert.equal((await (await memberCall('home',{},'',second.cookie)).json()).member.username,'TV-F02');
 const names=(await (await memberCall('list',{},'a-password')).json()).accounts.map(x=>x.username);
 assert.equal(names.includes('TV-M10'),false);assert.equal(new Set(names).size,15);
 for(const [username,id] of [['TV-M10','m10'],['tv-f01','m10'],[original,'long-historical-id'],['TV-F02','long-historical-id']]){
  const r=await memberCall('login',{username,password:realPass});assert.equal(r.status,200);
  assert.equal((await (await memberCall('home',{},'',getCookie(r))).json()).member.id,id)
 }
});
test('v2.36 guest can register, wait, cancel and see public results only, no internal Team or challenge data',async()=>{
 regFixture();const s=get('state');s.members.push({id:'g1',guest:true,name:'Guest',init:2.45,g:'F',hn:'PRIVATE'});
 s.news=[{title:'PRIVATE'}];s.members[0].g='M';s.members[0].aliases=['PRIVATE'];put('state',s);
 const a=await activate22('g1'),m=await activate22('a');assert.equal(a.issued.account.username,'KM-F01');await common22(1,1);
 const getGuest=async()=> (await memberCall('home',{withTeam:true,personal29:true},'',a.cookie)).json();
 const j=await getGuest();assert.ok(j.member.guest);assert.ok(j.guestView36.standings.length);assert.equal(j.teamView,undefined);
 assert.doesNotMatch(JSON.stringify(j),/PRIVATE|teamView|members|aliases|fund|challenge24|news|passwordHash/);
 for(const action of ['challengeHome','slot34','challengeCounts33','challengeRegister','invite32'])assert.equal((await memberCall(action,{},'',a.cookie)).status,403);
 const respondAs=async(who,choice)=> (await memberCall('respond',{eventId:'1',choice},'',who.cookie)).json();
 await respondAs(m,'yes');const x=await respondAs(a,'yes');assert.equal(x.selected.registration.status,'waiting');assert.equal(x.teamView,undefined);
 await respondAs(m,'no');assert.equal((await getGuest()).upcoming.find(e=>e.id==='1').registration.status,'confirmed');
 assert.equal((await respondAs(a,'no')).selected.registration.status,'no');
 assert.equal((await memberCall('respond',{eventId:'2',choice:'yes'},'',a.cookie)).status,409);
 await memberCall('lock',{memberId:'g1'},'a-password');assert.equal((await memberCall('home',{},'',a.cookie)).status,401);
});
test('v2.37 only Admin can create a previously unissued account, rejects changed profiles and inactive members',async()=>{
 regFixture();const s=get('state');s.members[0].g='M';s.members.push({id:'guest37',g:'F',name:'Guest',guest:1,init:2.5});put('state',s);
 const {accounts}=await (await memberCall('list',{},'a-password')).json();
 const first=(id,pw='a-password',opts={})=>{const {username,guest}=accounts.find(x=>x.memberId===id);return memberCall('first37',{memberId:id,username,guest,...opts},pw)};
 for(const pw of ['h-password','t-password',''])assert.equal((await first('a',pw)).status,403);
 assert.equal((await first('d')).status,409);
 assert.equal((await first('a',undefined,{guest:true})).status,409);
 assert.equal((await first('guest37',undefined,{username:'TV-M01'})).status,409);
 const a=await (await first('a')).json(),g=await (await first('guest37')).json();
 assert.equal(a.account.issueType30,'first');assert.equal(g.account.username,'KM-F01');assert.notEqual(g.temporaryPassword,a.temporaryPassword);
 assert.deepEqual(await (await first('guest37')).json(),{skipped:true});await signIn22(g);await signIn22(a)
});
test('v2.37 overlapping first-only requests return exactly one password and leave previously issued records unchanged',async()=>{
 regFixture();const user=await activate22('b');await issue22('c');await memberCall('lock',{memberId:'c'},'a-password');
 const {accounts}=await (await memberCall('list',{},'a-password')).json();
 const first=async id=>{const {username,guest}=accounts.find(x=>x.memberId===id);return (await memberCall('first37',{memberId:id,username,guest},'a-password')).json()};
 const [one,two]=await Promise.all([first('a'),first('a')]);assert.equal([one,two].filter(x=>x.skipped).length,1);
 const issued=one.skipped?two:one;assert.ok(issued.temporaryPassword);
 const before=structuredClone(records);
 for(const id of ['a','b','c'])assert.deepEqual(await first(id),{skipped:true});
 assert.deepEqual(records,before);assert.equal((await memberCall('home',{},'',user.cookie)).status,200);
 await signIn22(issued);
 for(const [k,v] of records)if(k.startsWith('p5am-auth22/')&&JSON.parse(v.data).memberId==='a')v.data=JSON.stringify({...JSON.parse(v.data),tempUntil:1});
 assert.deepEqual(await first('a'),{skipped:true});const s=get('state');s._accountEpoch22='restored';put('state',s);
 assert.deepEqual(await first('a'),{skipped:true})
});

test('v2.38 full restore checks roster, keeps only matching local access and closes invitations',async()=>{
 regFixture();const s=get('state');s.members[0].g='M';s.members[1].g='F';s.members[1].guest=true;
 s.challenge24={rev:1,entries:[],rooms32:[{id:'r1',kind:'team',owner:'a',date:'2099-12-31',session:'sang',type:'doi',a:['a','c'],b:[],yes:['a'],status:'pending',at:123,per:2,price:10000,note:'test',shared34:true}]};
 put('state',s);const a=await activate22('a');await common22(1,2);
 const pw='a-password',snap=await(await state(req('state',pw))).json(),extra=await(await backup(req('backup?extra38=1',pw))).json();
 const reg=await(await rsvp(req('rsvp?backup=1',pw))).json();
 assert.equal(extra.rev,snap._rev);assert.equal(extra.names.length,4);assert.equal(extra.rooms.length,1);
 assert.equal(extra.names.find(r=>r.id==='b').name,'KM-F01');
 assert.doesNotMatch(JSON.stringify(extra),/pass(word)?|token|cookie|hash|epoch/i);
 const data={...snap,rsvp21:reg.records,plan38:{keep:true,names:extra.names,rooms:extra.rooms},restore:true};
 const old=get('state');const probe=d=>state(req('state',pw,{...d,check38:true}));
 assert.equal((await(await probe(data)).json()).checked38,true);
 const diff=clone(data);diff.members[0].name='Another';assert.equal((await probe(diff)).status,409);
 const changed=clone(data);changed.plan38.names.find(r=>r.id==='a').name='TV-M919';assert.equal((await probe(changed)).status,409);
 const broken=clone(data);broken.plan38.rooms[0].a=null;assert.equal((await probe(broken)).status,400);
 assert.equal((await state(req('state','h-password',{...data,check38:true}))).status,403);
 assert.equal((await backup(req('backup?extra38=1','h-password'))).status,403);
 assert.deepEqual(get('state'),old);
 assert.equal((await state(req('state',pw,data))).status,200);
 const restored=get('state');assert.equal(restored.challenge24.rooms32[0].status,'closed');assert.equal(restored.rsvp21[0].open,false);
 assert.equal((await memberCall('home',{},'',a.cookie)).status,200);
 reset();records.delete('p5am/state');data.plan38.keep=false;data._rev=0;
 assert.equal((await probe(data)).status,200);assert(!records.has('p5am-auth22/account-names-v36'));
 assert.equal((await state(req('state',pw,data))).status,200);
 assert.deepEqual((await fakeStore('p5am-auth22').get('account-names-v36')).rows,extra.names);
 assert.deepEqual(get('state').members,snap.members);
});
test('v2.38 fund and court preflight never write, stale revisions stop import',async()=>{
 reset();const pw='a-password',f={full38:true,tx:[tx('t1')],balls:[],rev:1},c={action:'restore',versions:[{id:'v'}],rev:0};
 const before=clone(records);
 assert.equal((await(await fund(req('fund',pw,{...f,check38:true}))).json()).checked38,true);
 assert.equal((await(await court(req('court',pw,{...c,check38:true}))).json()).checked38,true);
 assert.equal((await court(req('court',pw,{...c,rev:4,check38:true}))).status,409);
 assert.equal((await fund(req('fund',pw,{...f,rev:4,check38:true}))).status,409);
 assert.equal((await fund(req('fund','t-password',{...f,check38:true}))).status,403);
 assert.deepEqual(records,before);
});

const join40=(call,target,partner,me='c')=>call(me,'join40',{target,mode:partner?'named':'seek',partner,shared34:true});
test('v2.40 named partner accepts once. Opponents see an invitation only once the second pair exists',async()=>{
 const call=await group32(),t=await invite32(call,['a','b'],[],{shared34:true,note:'06:15 · Court A',per:4});
 assert.equal((await ok32(call('c'))).hub.board.length,0);
 await ok32(answer32(call,t,'b'));
 const r=(await ok32(join40(call,t,'d'))).hub.mine[0];
 assert.deepEqual(r.yes,['c']);assert.equal(r.note,'06:15 · Court A');assert.equal(r.per,4);
 const count=async me=>(await ok32(call(me,'challengeCounts33'))).invitationCount32;
 assert.equal(await count('d'),1);assert.equal(await count('a'),0);assert.equal(await count('b'),0);
 assert.equal((await ok32(call('a'))).hub.mine.length,1);assert.equal((await ok32(call('e'))).hub.mine.length,0);
 assert.equal((await answer32(call,r.id,'a')).status,403);
 await ok32(answer32(call,r.id,'d'));assert.equal(await count('a'),1);assert.equal(await count('b'),1);
 assert.equal(await count('c'),0);assert.equal(await count('d'),0);
 await ok32(answer32(call,r.id,'a'));assert.equal(get('state').bets.length,0);
 await ok32(answer32(call,r.id,'b'));const s=get('state');
 assert.equal(s.bets.length,1);assert.deepEqual(s.bets[0].a,['a','b']);assert.deepEqual(s.bets[0].b,['c','d']);
 assert.equal(s.bets[0].per,4);assert.equal(s.bets[0].note,r.note);assert.equal(s.challenge24.entries.length,4);
 assert.equal((await answer32(call,r.id,'d')).status,409);
 assert.equal((await ok32(call('e'))).hub.board.length,0);
});
test('v2.40 open seat is scoped to a pair. Simultaneous takers produce a single confirmed pair',async()=>{
 const call=await group32(),t=await pair32(call,'a','b');
 const req=(await ok32(join40(call,t))).hub.mine[0];
 const slot=(await ok32(call('d'))).hub.board[0].seek40[0];assert.deepEqual(slot,{id:req.id,owner:'c'});
 const pick=me=>call(me,'pick40',{request:slot.id,target:t,shared34:true});
 assert.equal((await pick('c')).status,409);assert.equal((await pick('a')).status,409);
 assert.equal((await call('d','pick40',{request:slot.id,target:'other'})).status,409);
 assert.equal((await join40(call,t,'e')).status,409);
 lockstep('state');const results=await Promise.all([pick('d'),pick('e')]);barrier=null;
 assert.deepEqual(results.map(x=>x.status).sort(),[200,409]);
 const win=results[0].status===200?'d':'e';
 assert.deepEqual((await ok32(call('f'))).hub.board[0].seek40,[]);
 const r=(await ok32(call('a'))).hub.mine.find(x=>x.kind==='join');
 assert.deepEqual(r.yes,['c',win]);assert.deepEqual(r.b,['c',win]);assert.equal(get('state').bets.length,0);
 await ok32(answer32(call,r.id,'b'));await ok32(answer32(call,r.id,'a'));
 assert.equal(get('state').bets.length,1);assert.deepEqual(get('state').bets[0].b,['c',win]);
});
test('v2.40 cancellation or refusal releases the open seat without dissolving the original pair',async()=>{
 const call=await group32(),t=await pair32(call,'a','b');
 assert.equal((await join40(call,t,'a')).status,400);assert.equal((await join40(call,t,'none')).status,400);
 const r=(await ok32(join40(call,t,'d'))).hub.mine[0];await ok32(answer32(call,r.id,'d','no'));
 assert.equal((await ok32(call('c'))).hub.board.length,1);
 const s=(await ok32(join40(call,t))).hub.mine[0];await ok32(answer32(call,s.id,'c','no'));
 assert.equal((await call('d','pick40',{target:t,request:s.id})).status,409);
 const again=(await ok32(join40(call,t,'d'))).hub.mine[0];await ok32(answer32(call,again.id,'d'));
 await ok32(answer32(call,again.id,'a','no'));assert.equal((await ok32(call('d'))).hub.board.length,1);
 await ok32(join40(call,t));await ok32(answer32(call,t,'b','no'));
 assert.equal((await ok32(call('c'))).hub.mine.length,0);assert.equal(get('state').bets.length,0);
});
test('v2.40 another commitment closes only a pending same-session invitation, C is free to retry',async()=>{
 const call=await group32(),t=await pair32(call,'a','b'),r=(await ok32(join40(call,t,'d'))).hub.mine[0];
 const register=session=>call('d','challengeRegister',{type:'doi',date:r.date,session,note:''});
 await ok32(register('toi'));
 assert.equal((await ok32(call('c'))).hub.mine[0].id,r.id);
 await ok32(register(r.session));
 assert.equal((await ok32(call('c'))).hub.mine.length,0);
 assert.equal((await ok32(call('d','challengeCounts33'))).invitationCount32,0);
 assert.equal((await answer32(call,r.id,'d')).status,409);
 assert.equal((await join40(call,t,'d')).status,409);
 await ok32(join40(call,t,'e'));
 assert.equal((await ok32(call('a'))).hub.board.length,1);
});
test('v2.40 competing targeted pairs close on first completed match and leave the other players available',async()=>{
 const call=await group32(),t=await pair32(call,'a','b');
 const x=(await ok32(join40(call,t,'d'))).hub.mine[0],y=(await ok32(join40(call,t,'f','e'))).hub.mine[0];
 await ok32(answer32(call,x.id,'d'));await ok32(answer32(call,y.id,'f'));
 await ok32(answer32(call,x.id,'a'));await ok32(answer32(call,y.id,'a'));
 lockstep('state');const replies=await Promise.all([answer32(call,x.id,'b'),answer32(call,y.id,'b')]);barrier=null;
 assert.deepEqual(replies.map(x=>x.status).sort(),[200,409]);assert.equal(get('state').bets.length,1);
 const free=replies[0].status===200?['e','f']:['c','d'];
 for(const id of free)assert.equal((await ok32(call(id))).hub.mine.length,0);
 await pair32(call,...free);
});
test('v2.41 24 concurrent Mini Game registrations (12 seats), withdrawals, promotion and double submit', async()=>{
 regFixture();const s=get('state');
 const ids=Array.from({length:24},(_,i)=>'mem'+i);
 s.members=ids.map((id,i)=>({id,name:id,init:2.45,g:i%2?'F':'M',...(i%7===0?{guest:1}:{})}));put('state',s);
 const users=await chActivate24(ids);
 await ok32(rsvp(req('rsvp','h-password',draftMiniBody(78923,1,{capacity:12}))));
 const join=(id,choice='yes')=>memberCall('respond',{eventId:'78923',choice},'',users[id].cookie);
 const batch=await Promise.all(ids.map(id=>join(id)));
 console.log('24 sends:',batch.map(x=>x.status).reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{}));
 assert.ok(batch.every(x=>x.status===200));
 const order=()=>get('state').rsvp21[0].entries.filter(e=>e.choice==='yes').sort((a,b)=>a.order-b.order).map(e=>e.memberId);
 const sorted=order();assert.equal(new Set(sorted).size,24);assert.equal(sorted.length,24);
 const view=async id=>(await ok32(memberCall('home',{eventId:'78923'},'',users[id].cookie))).selected.registration.status;
 const verify=async q=>assert.deepEqual(await Promise.all(q.map(view)),q.map((_,i)=>i<12?'confirmed':'waiting'));
 await verify(sorted);
 await Promise.all(sorted.slice(0,4).map(id=>ok32(join(id,'no'))));await verify(sorted.slice(4));
 await Promise.all([ok32(join(sorted[0])),ok32(join(sorted[0]))]);assert.deepEqual(order(),sorted.slice(4).concat(sorted[0]));
 assert.deepEqual(get('state').events.find(e=>e.id===78923).players,[]);
});
test('v2.41 invalid calendar dates, empty or duplicate row IDs and fractional balances do not replace a ledger',async()=>{
 reset();const before=clone(records),ball={id:'q',type:'nhap',qty:3,date:'2026-01-01'};
 for(const item of [{tx:[tx('x'),tx('x')]},{tx:[tx('')]},{tx:[{...tx('t'),date:'2026-02-29'}]},{open:{ym:'2026-13',amt:12}},{open:{ym:'2026-01',amt:12.2}},{balls:[ball,ball]},{balls:[{...ball,date:'2026-04-31'}]}]){
  const result=await fund(req('fund','a-password',{rev:1,tx:[],...item}));assert.equal(result.status,400,JSON.stringify(item))
 }
 assert.deepEqual(records,before);
 const leap=await fund(req('fund','t-password',{rev:1,tx:[{...tx('t'),date:'2028-02-29'}]}));assert.equal(leap.status,200)
});

const staff42=(fn,user,role,body)=>fn(new Request('https://local.test/api/'+(fn===member?'member':'data'),{
 method:body?'POST':'GET',headers:{cookie:user.cookie,'x-team-role':role,'x-team-member':user.issued.account.memberId,'content-type':'application/json','x-app-version':fn===member?'2.22':fn===challenge?'2.24':'2.21'},body:body&&JSON.stringify(body)}));
const admins42=()=>ok32(memberCall('list',{},'a-password'));
function grantBody42(list,id,roles,slot=''){return {action:'grant42',memberId:id,issuance:list.accounts.find(x=>x.memberId===id).issuance30,rev:list.rev42,roles,slot}}
test('v2.42 one identity, separate roles, host ownership, ledger and revocation',async()=>{
 regFixture();const a=await activate22('a'),b=await activate22('b');
 const set=grantBody42(await admins42(),'a',['host','admin','treasurer'],'h1');
 await ok32(memberCall('grant42',set,'a-password'));
 assert.equal((await memberCall('grant42',set,'a-password')).status,409);
 assert.equal((await ok32(memberCall('who42',{},'',a.cookie))).hid,'h1');
 assert.equal((await ok32(memberCall('home',{},'',a.cookie))).member.roles42.length,3);
 const data=get('state');data.events[0].name='changed';data.events[1].name='ignored';
 await ok32(staff42(state,a,'host',data));assert.equal(get('state').events[0].name,'changed');assert.equal(get('state').events[1].name,'Event 2');
 await ok32(staff42(challenge,a,'host',{action:'monitor34'}));
 await ok32(staff42(fund,a,'treasurer',{rev:1,tx:[tx('42')],balls:[]}));
 assert.equal(get('fund').tx.length,1);
 await ok32(staff42(court,a,'treasurer'));
 const list=await ok32(staff42(member,a,'admin',{action:'list'}));
 assert.equal(list.history42.length,1);assert.equal(list.activity42.filter(x=>x.actorId==='a').length,2);assert.equal(list.activity42.length,4);
 assert.equal((await staff42(member,a,'admin',grantBody42(list,'b',['admin']))).status,409);
 assert.equal((await staff42(member,a,'admin',grantBody42(list,'b',['host'],'h1'))).status,409);
 await ok32(staff42(member,a,'admin',grantBody42(list,'b',['host'])));
 assert.equal((await ok32(memberCall('who42',{},'',b.cookie))).hid.startsWith('u-'),true);
 await ok32(memberCall('grant42',grantBody42(await admins42(),'a',[]),'a-password'));
 assert.equal((await staff42(state,a,'admin')).status,403);
 assert.equal((await ok32(memberCall('who42',{},'',a.cookie))).roles.length,0);
 await ok32(memberCall('lock',{memberId:'b'},'a-password'));assert.equal((await staff42(state,b,'host')).status,403);
});
test('v2.42 guest, pending and reissued identities never inherit staff sessions',async()=>{
 regFixture();const data=get('state');data.members[1].guest=true;put('state',data);
 const a=await issue22('a'),cookie=await signIn22(a);await issue22('b');
 const ls=await admins42();
 assert.equal((await memberCall('grant42',grantBody42(ls,'b',['admin']),'a-password')).status,409);
 await ok32(memberCall('grant42',grantBody42(ls,'a',['host']),'a-password'));
 assert.equal((await staff42(state,{cookie,issued:a},'host')).status,403);
 const next=await activate22('a');assert.deepEqual((await ok32(memberCall('who42',{},'',next.cookie))).roles,[]);
});
test('v2.42 staff change is limited to the selected role and compatible restores',async()=>{
 regFixture();const a=await activate22('a');
 await ok32(memberCall('grant42',grantBody42(await admins42(),'a',['host','treasurer','admin']),'a-password'));
 const s=get('state');
 assert.equal((await staff42(state,a,'admin',{...s,check38:true,restore:true})).status,403);
 assert.equal((await staff42(state,a,'treasurer',s)).status,403);
 assert.equal((await staff42(fund,a,'host',{rev:1,tx:[]})).status,403);
 assert.equal((await staff42(member,a,'admin',{action:'lock',memberId:'a'})).status,403);
 assert.equal((await staff42(member,a,'host',{action:'list'})).status,403);
 await ok32(staff42(backup,a,'admin'));
 await ok32(staff42(state,a,'admin',s));
 assert.equal(get('state')._rev,2);
});

import {build43,slots43} from '../netlify/lib/inbox43.mjs';
test('v2.43 scoped read state, common registrations, waitlist promotion, settings, reissue and guest isolation',async()=>{
 regFixture();const g=get('state');g.members[2].guest=true;put('state',g);
 const u=await chActivate24(['a','b','c']);await common22(3,1);
 const ask=(id,extra={})=>memberCall('inbox43',{expected34:id,...extra},'',u[id].cookie);
 const list=(id,extra)=>ok32(ask(id,extra));
 const a=await list('a');assert.equal(a.rows.length,1);assert.match(a.rows[0].title,/Mở đăng ký/);
 const read=await list('a',{read:[a.rows[0].key],lead:30});assert.equal(read.rows[0].seen,true);assert.equal((await list('a')).lead,30);
 assert.equal((await list('b')).rows[0].seen,false);assert.equal((await ask('c')).status,403);
 assert.equal((await ask('a',{expected34:'b'})).status,401);assert.equal((await ask('a',{lead:-5})).status,409);
 for(const id of ['a','b'])await ok32(memberCall('respond',{eventId:'3',choice:'yes'},'',u[id].cookie));
 const wait=await list('b');assert.match(wait.rows[0].title,/Chờ số 1/);
 await ok32(memberCall('respond',{eventId:'3',choice:'no'},'',u.a.cookie));
 const moved=await list('b',{read:[wait.rows[0].key]});assert.match(moved.rows[0].change,/danh sách chờ/);assert.equal(moved.rows[0].seen,false);
 assert.deepEqual((await list('a')).rows,[]);u.a=await activate22('a');assert.equal((await list('a')).lead,15)
});
test('v2.43 private invitation only reaches the intended player, then becomes a confirmed challenge',async()=>{
 const call=await group32(4),id=await invite32(call,['a'],['b'],{note:'05:30 · Sân 1'});
 const list=me=>ok32(call(me,'inbox43',{expected34:me}));
 assert.equal((await list('c')).rows.length,0);
 const b=await list('b');assert.equal(b.rows[0].action,true);assert.equal(b.rows[0].dest.room,id);
 await ok32(answer32(call,id,'b'));const m=await list('a');
 assert.equal(m.rows.length,1);assert.equal(m.rows[0].dest.view,'bet');assert.equal(m.rows[0].from,Date.parse('2099-12-31T05:30:00+07:00'));
 assert.doesNotMatch(JSON.stringify(m),/tokenHash|passwordHash|memberId|issuance30/)
});
test('v2.43 court changes make a read notification unread without changing the match or ledger',async()=>{
 regFixture();const a=await activate22('a');
 const query=read=>ok32(memberCall('inbox43',{expected34:'a',read},'',a.cookie));
 const s=get('state');Object.assign(s.events[0],{t0:'07:00',slock:true,players:['a','b'],rounds:[{matches:[{pairA:['a'],pairB:['b'],ct:1,at:20,du:15}]}]});put('state',s);
 const first=(await query()).rows[0];assert.match(first.detail,/07:20.*Sân 1/);assert.equal((await query([first.key])).rows[0].seen,true);
 s.events[0].rounds[0].matches[0].ct=3;put('state',s);
 const row=(await query()).rows[0];assert.match(row.detail,/Sân 3/);assert.match(row.change,/thay đổi/);assert.equal(row.seen,false);
 assert.deepEqual(get('state'),s);assert.equal(get('fund').rev,1)
});
test('v2.43 reminders follow Vietnam time past midnight, exclude played rounds, inactive players and waiting lists',()=>{
 const s=fixture(),e=s.events[0],now=Date.parse('2030-01-01T23:59:00+07:00');
 const m={pairA:['a'],pairB:['b'],ct:2,at:20,du:10};
 Object.assign(e,{t0:'23:50',date:'2030-01-01',rounds:[{n:1,matches:[{...m,at:0,sa:11,sb:4},m,{...m,ct:3,at:35}]}]});
 const see=(t,lead=15)=>build43(s,'a',new Set(),t,lead).filter(x=>x.alarm);
 assert.equal(see(now).length,1);assert.match(see(now)[0].detail,/02\/01\/2030.*00:10.*Sân 2/);
 assert.equal(see(now,5).length,0);assert.equal(see(now,0).length,0);
 assert.match(see(now+22*60000)[0].detail,/Sân 3/);assert.equal(see(now+40*60000).length,0);
 assert.equal(slots43(e,'c',()=>'',now).length,0);
 e.rounds=[];e.t0='23:59';s.rsvp21=[{eventId:'1',entries:[{memberId:'a',choice:'yes',order:2},{memberId:'b',choice:'yes',order:1}],capacity:1}];
 assert.equal(see(now).length,0)
});
test('v2.43 upcoming calendar omits unrelated rounds and time guesses without a start time',()=>{
 const s=fixture(),e=s.events[0],now=Date.parse('2030-01-01T06:00:00+07:00');
 Object.assign(e,{date:'2030-01-01',t0:'06:15',rounds:[0,1,2].map(i=>({n:i+1,matches:[{ct:i+1,at:i*30,du:15,pairA:[i===1?'c':'a'],pairB:['b']}]}))});
 const view=()=>build43(s,'a',new Set(),now,60).filter(r=>r.dest.view==='schedule');
 const future=view()[0].future;assert.equal(future.length,2);assert.match(future[1].detail,/Vòng 3.*Sân 3/);
 delete e.t0;assert.equal(view().some(r=>r.alarm),false);assert.deepEqual(view()[0].future,[])
});

test('v2.45 assigned fees are private, wallet follows session, partial payment renews alert and full payment clears it',async()=>{
 regFixture();
 const st=get('state');st.members.push({id:'g',name:'Guest',g:'M',guest:1,init:2.2});put('state',st);
 const a=await activate22('a'),b=await activate22('b'),g=await activate22('g');
 const fee={id:'one',title:'Sân A',cat:'san45',ids:['a'],amt:70000,date:'2026-12-02'};
 const other={...fee,id:'other',ids:['b'],title:'Private B',amt:10000};
 const data={dues45:[fee,other],rev:1,tx:[]};put('fund',data);
 const read=async(cookie,extra={})=>(await memberCall('home',{wallet45:true,...extra},'',cookie)).json();
 const inbox=async(read=[])=>(await (await memberCall('inbox43',{expected34:'a',read},'',a.cookie)).json()).rows.filter(x=>x.group==='wallet');
 const mine=await read(a.cookie);assert.equal(mine.wallet45.due,70000);assert.doesNotMatch(JSON.stringify(mine),/Private B/);
 assert.equal((await read(b.cookie)).wallet45.due,10000);
 assert.equal((await read(g.cookie)).wallet45,undefined);
 assert.equal((await memberCall('home',{wallet45:true,memberId:'b'},'',a.cookie)).status,403);
 assert.equal((await memberCall('home',{wallet45:true,expected34:'b'},'',a.cookie)).status,401);
 const msg=(await inbox())[0];assert.equal(msg.seen,false);assert.equal((await inbox([msg.key]))[0].seen,true);
 const t={id:'cash',cat:'san45',memberIds:['a'],who:'A',amt:30000,type:'thu',note:'STAFF-ONLY',date:'2026-12-03',due45:'one'};
 data.tx.push(t);put('fund',data);
 const updated=(await inbox())[0];assert.notEqual(updated.key,msg.key);assert.equal(updated.seen,false);
 const active=await read(a.cookie);assert.equal(active.wallet45.due,40000);assert.doesNotMatch(JSON.stringify(active),/STAFF-ONLY|Private B/);
 const team=await read(a.cookie,{withTeam:true});assert.equal(team.teamView.fund.dues45,undefined);assert.equal(team.teamView.fund.tx[0].due45,undefined);
 t.amt=70000;put('fund',data);assert.equal((await inbox()).length,0);assert.equal((await read(a.cookie)).wallet45.paid,70000)
});
test('v2.45 treasurer persists charges and linked payments, blocks duplicates and old clients, host has no debtor list',async()=>{
 regFixture();put('fund',{tx:[],rev:1});
 const post=async(body,pw='t-password')=>{const r=req('fund',pw,body);r.headers.set('x-app-version','2.45');return fund(r)};
 const cost={id:'c',type:'chi',cat:'san',amt:101,date:'2026-12-01'};
 const fee={id:'one',title:'Tiền sân',source:'c',cat:'san45',ids:['a','b'],amt:101,date:'2026-12-01'};
 const cash={id:'r',who:'A',memberIds:['a'],amt:51,type:'thu',cat:'san45',date:cost.date,due45:'one'};
 const f={rev:1,dues45:[fee],tx:[cost,cash]};
 assert.equal((await post({...f,check38:true},'a-password')).status,200);assert.equal(get('fund').rev,1);
 assert.equal((await post(f,'h-password')).status,403);assert.equal((await post(f)).status,200);
 assert.deepEqual(get('fund').dues45,[fee]);assert.equal(get('fund').tx[1].due45,'one');
 assert.equal((await post(f)).status,409);
 const host=await(await fund(req('fund','h-password'))).json();assert.equal(host.dues45,undefined);assert.equal(host.tx[1].due45,undefined);
 assert.equal((await fund(req('fund','t-password',{rev:2,tx:[]}))).status,426);
 for(const patch of [{dues45:[fee,{...fee,id:'two'}]},{dues45:[{...fee,ids:['b','b']}]},{tx:[cash]},{tx:[cost,{...cash,amt:52}]},{tx:[cost,{...cash,memberIds:['b']}]},{tx:[cost,cash,{...cash,id:'r2'}]}]){
  assert.equal((await post({...f,...patch,rev:2})).status,400)
 }
 assert.equal(get('fund').rev,2)
});
