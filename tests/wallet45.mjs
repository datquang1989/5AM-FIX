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

import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const member=(await import(pathToFileURL(join(temp,'netlify/functions/member.mjs')).href)).default;
const publicTeam=(await import(pathToFileURL(join(temp,'netlify/functions/public-team.mjs')).href)).default;
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date()),addDays20=(day,n)=>new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10),curMonth=()=>today().slice(0,7);
 const row=(id,kind,name,n,session,t0,place)=>({id,kind,name,date:addDays20(today(),n),session,t0,place,status:n>=0?'upcoming':'done',type:kind==='tap'?'att':'psgl',players:n<0?['m1','m2','m5','m6']:[],att:n<0?['m1','m2','m5','m6']:[],rounds:n<0&&kind!=='tap'?[{n:1,matches:[{pairA:['m1','m2'],pairB:['m5','m6'],sa:11,sb:8}]}]:[]});
 const sampleState={team:{name:'5 A.M Pickleball Team'},members:['Minh Anh','Bảo Ngọc','Thanh Hà','Mai Chi','Tuấn Minh','Đức Bình','Hải Nam','Quang Huy'].map((name,i)=>({name,id:'m'+(i+1),g:i<4?'F':'M',init:3.35-(i%4)*.14})),events:[
  {...row(1,'mini','Mini Game giao lưu',1,'sang','05:30','Sân 1'),signupDraft23:true,type:'rrP',own:"h1"},
  row(2,'tap','Tập luyện buổi chiều',2,'chieu','17:00','Sân 2'),
  {...row(3,'giai','Giải đôi nội bộ',5,'sang','07:00','Cụm sân 1–2'),type:'rrH'},
  row(4,'tap','Tập luyện kỹ thuật',-1,'sang','05:00','Sân 1'),
  row(5,'mini','Mini Game cuối tuần',-4,'sang','05:00','Sân 2'),
  row(6,'tap','Tập luyện đánh đôi',-8,'chieu','17:00','Sân 1')],bets:[],news:[{id:1,title:'Lịch tập tuần này',body:'Đăng ký ngay trên Tổng quan. Nếu bận, hãy hủy để nhường chỗ cho người đang chờ.',date:today()}],_rev:1};
 const sampleFund={courts:["Sân 3K","Sân An Bình"],open:{amt:500000,ym:curMonth()},tx:[{id:'1',type:'thu',cat:'quy',amt:100000,date:today(),who:'Minh Anh',note:'Đóng quỹ tháng'}],rev:1};

const rnd29=(n,partner,p,q,a,b)=>({n,byes:[],matches:[{pairA:['m1',partner],pairB:[p,q],sa:a,sb:b}]});
const game29=(id,kind,name,offset,rounds)=>({...row(id,kind,name,offset,'sang','05:30','Sân 2'),type:'rrH',status:offset===0?'live':'done',players:[...new Set(rounds.flatMap(r=>r.matches.flatMap(m=>m.pairA.concat(m.pairB))))],rounds,scoreV:2,rule:{to:11,by:2}});
sampleState.events[4].type='rrH';
sampleState.events.push(
 game29(7,'mini','Mini Game cuối năm',0,[rnd29(1,'m2','m3','m4',11,7),rnd29(2,'m3','m2','m4',9,11),rnd29(3,'m4','m2','m3',null,null)]),
 game29(8,'giai','Cúp đôi nữ tháng 12',-6,[rnd29(1,'m4','m2','m3',11,6),rnd29(2,'m2','m3','m4',11,8),rnd29(3,'m3','m2','m4',11,9)]),
 game29(9,'mini','Giao lưu thứ Bảy',-16,[rnd29(1,'m6','m3','m5',7,11),rnd29(2,'m5','m3','m6',11,5)]),
 game29(10,'giai','Giải đôi đồng đội',-44,[rnd29(1,'m2','m3','m4',11,9),rnd29(2,'m4','m2','m3',8,11)]));
const bet29=(id,type,d,a,b,sa,sb,note='')=>({id,type,date:addDays20(today(),d),challengeSession24:'sang',a,b,sa,sb,note,per:2,bottlePrice:10000,paid:false});
sampleState.bets=[
 bet29(101,'don',-3,['m1'],['m3'],11,8),
 bet29(102,'doi',-11,['m4','m2'],['m1','m3'],11,9),
 bet29(103,'doi',-8,['m1','m2'],['m3','m4'],11,6),
 bet29(104,'don',-32,['m2'],['m1'],11,4),
 bet29(105,'doi',1,['m1','m6'],['m2','m5'],null,null,'Sân 3 · 06:30')];

sampleState.rsvp21=sampleState.events.slice(0,3).map(e=>{const ids=e.id===1?['m2','m3','m4']:e.id===3?['m2','m3','m1']:['m2','m4','m1'];return {eventId:String(e.id),open:true,common:true,capacity:e.id===3?2:12,seq:ids.length,rev:1,entries:ids.map((memberId,i)=>({memberId,order:i+1,choice:'yes',at:1}))}});
records=new Map();serial=0;sampleState.events.find(e=>e.id===7).rounds.forEach((r,i)=>Object.assign(r.matches[0],{ct:3-i,at:i*20,du:15}));
sampleFund.tx.push({id:'earlier',date:addDays20(today(),-50),type:'thu',cat:'keo',amt:20000,who:'Minh Anh',memberIds:['m1']});
sampleFund.tx.push({id:'rental',date:today(),type:'chi',cat:'san',amt:100001,who:'Sân LAB',ts:1});
sampleState.events[0].att=['m1','m2'];
await fakeStore('p5am').setJSON('state',sampleState);await fakeStore('p5am').setJSON('fund',sampleFund);
const api={'/api/member':member,'/api/public-team':publicTeam};
for(const name of ['rsvp','state','fund','challenge','backup','court','img'])api['/api/'+name]=(await import(pathToFileURL(join(temp,'netlify/functions/'+name+'.mjs')).href)).default;
const origin='https://team.test';
const newPass='Local test member 1234!';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--disable-dev-shm-usage','--disable-background-networking']});
try{
const issues=[],errors=[];let n=0;const w=1140,h=880,d=1;
for(const role of ['treasurer','member']){
const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:d,locale:'vi-VN',timezoneId:'Asia/Ho_Chi_Minh',isMobile:w<500,hasTouch:w<500});
page.setDefaultTimeout(10000);
page.on('pageerror',e=>{console.log(e.message);errors.push([role,e.message])});
page.on('dialog',d=>{console.log(d.message());d.accept()});
await page.route('**/*',async route=>{
 const req=route.request(),url=new URL(req.url());
 if(url.origin!==origin)return route.abort();
 if(url.pathname==='/')return route.fulfill({contentType:'text/html; charset=utf-8',body:readFileSync(new URL('../public/index.html',import.meta.url))});
 if(!api[url.pathname])return route.fulfill({status:401,body:'{}',contentType:'application/json'});
 const r=await api[url.pathname](new Request(req.url(),{method:req.method(),headers:await req.allHeaders(),body:req.postData()||undefined}));
 await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:await r.text()})
});
await page.goto(origin);
const click=async s=>page.locator(s).first().click();
const scan=async label=>{
 for(const width of [320,390,1140]){
  await page.setViewportSize({width,height:844});
  const result=await page.evaluate(()=>{
   const body=document.body.innerText;
   const width=document.documentElement.scrollWidth;
   const overflow=[...document.querySelectorAll('body *')].find(e=>e.getBoundingClientRect().right>window.innerWidth+2&&!e.closest('.ts,nav'));
   return [width,body.length,body.includes('NaN'),overflow?.className?.toString().slice(0,85)]
  });
  if(result[0]>width+1||result[1]<40||result[2])issues.push([role,label,width,result]);n++;
 }
};
await page.waitForSelector('.cover38');
if(role==='public'){
 await scan('cover');await click('[data-act=rank38][data-v=s]');await scan('singles');
 assert.equal(await page.locator('#archive38,[data-act=accadmin22]').count(),0)
}else if(role==='guest'||role==='member'){
 if(role==='guest'){
 const st=await fakeStore('p5am').get('state');st.members.push({id:'guest',name:'Khách thử',guest:1,g:'F',init:2.55});await fakeStore('p5am').setJSON('state',st)
 }
 const issue=await member(new Request(origin+'/api/member',{method:'POST',headers:{'x-admin':'a-password','x-app-version':'2.22','content-type':'application/json'},body:JSON.stringify({action:'issue',memberId:role==='guest'?'guest':'m1'})}));
 assert.equal(issue.status,200);const {account,temporaryPassword}=await issue.json();
 await click('button[data-act=publicLogin26]');await page.fill('#memUser22',account.username);await page.fill('#memPass22',temporaryPassword);await click('#memLogin22 button');
 await page.fill('#memNew22',newPass);await page.fill('#memConfirm22',newPass);await click('#memChange22 button');
 if(role==='guest'){
  for(const k of ['calendar','scores','rank','join']){
   await click('[data-guest36='+k+']');await scan(k);assert.equal(await page.locator('[data-act=tab],.teamNav29,[data-act=accadmin22]').count(),0)
  }
  await click('[data-ac22=yes][data-id="1"]');await page.waitForSelector('[data-ac22=no][data-id="1"]');await click('[data-ac22=no][data-id="1"]');await page.waitForSelector('[data-ac22=yes][data-id="1"]');
 }else await page.waitForSelector('[data-act=my26]')
}else{
 await click('button[data-act=login]');await page.fill('#lpw',role[0]+'-password');await click('#lok');
}

const snap=async(name,sel)=>{
 await page.setViewportSize({width:390,height:844});
 await page.locator(sel).first().evaluate(el=>el.scrollIntoView({block:'start'}));
 if(process.env.SNAP45)await page.screenshot({path:process.env.SNAP45+'/'+name+'45.png'})
};
const read=()=>fakeStore('p5am').get('fund');
const saved=async n=>{for(let i=0;i<50;i++){if((await read()).rev===n)return;await page.waitForTimeout(100)}throw Error('fund save '+n)};
if(role==='treasurer'){
 await click('nav [data-act=tab][data-v=fund]');await page.waitForSelector('#board45');
 await click('[data-act=f_charge45]');await page.selectOption('#cost45','0');
 await page.selectOption('#att45','0');await scan('split');await snap('split','.dialog45');
 assert.equal(await page.locator('.pick45 :checked').count(),2);
 await click('#create45');await saved(2);
 assert.equal((await read()).tx.length,3);assert.equal((await read()).dues45.length,1);
 await page.locator('.person45').filter({hasText:'Minh Anh'}).first().locator('summary').first().click();
 await click('[data-act=f_pay45][data-cat=san45][data-i=m1]');await page.fill('#payamt45','12000');await scan('pay');await click('#save45');await saved(3);
 const f=await read();assert.equal(f.tx.length,4);assert.equal(f.tx.at(-1).due45,f.dues45[0].id);
 await page.locator('.person45').filter({hasText:'Minh Anh'}).first().locator('summary').first().click();
 await click('[data-act=f_assign45][data-i=m1]');await scan('match');
 await click('.dialog45 .lime');await saved(4);
 assert.equal((await read()).tx.length,4);assert.equal((await read()).tx.find(t=>t.id==='earlier').alloc[0].amt,20000);
 await scan('fund');await snap('fund','#board45');
 await page.locator('#board45 summary').filter({hasText:'Kiểm quỹ'}).click();
 await page.fill('#actual45','0');await click('[data-act=f_cash45]');assert.match(await page.innerText('#diff45'),/Thiếu/);
 const [file]=await Promise.all([page.waitForEvent('download'),click('#board45 [data-act=f_xlsx]')]);
 assert.match(file.suggestedFilename(),/xlsx/);if(process.env.SNAP45)await file.saveAs(process.env.SNAP45+'/test45.xlsx')
}else{
 await page.waitForSelector('.bell43 span:visible');await click('.bell43');await page.waitForSelector('.card43.wallet');await scan('notice');
 await click('.card43.wallet [data-open43]');await page.waitForSelector('#mNav25_wallet.on');await scan('wallet');
 await snap('wallet','.sub29');assert.match(await page.innerText('.total45 h2'),/58\.00[01]/);assert.match(await page.innerText('.finance45'),/38\.00[01]/);
 assert.equal(await page.locator('.teamNav29 button').count(),10);
 await click('#mNav25_home');await click('#mNav25_wallet');await page.waitForSelector('.finance45');
 await click('#top29_fund');await page.waitForSelector('[data-act=wallet45]');assert.equal(await page.locator('#board45').count(),0);
 await click('[data-act=wallet45]');await page.waitForSelector('#mNav25_wallet.on');
}
await page.close()
}
console.log('report',n,JSON.stringify(issues),errors);assert.deepEqual(errors,[]);assert.deepEqual(issues,[])
}finally{await browser.close();rmSync(temp,{recursive:true,force:true})}
