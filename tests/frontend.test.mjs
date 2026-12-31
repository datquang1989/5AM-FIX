import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
const source=readFileSync(new URL('../public/index.html',import.meta.url),'utf8'),scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function env(){
 const handlers={},store=new Map(),el={innerHTML:'',style:{},querySelectorAll:()=>[],addEventListener(){}};
 const ls={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
 const c=vm.createContext({console,localStorage:ls,sessionStorage:ls,document:{addEventListener(type,fn){(handlers[type]||(handlers[type]=[])).push(fn)},querySelector:()=>el,querySelectorAll:()=>[],getElementById:()=>null},window:{addEventListener(){}},location:{},navigator:{},setTimeout,clearTimeout,setInterval,alert(){},confirm:()=>true,Blob,URL,Intl,TextEncoder,scrollTo(){}});
 vm.runInContext(scripts[0],c);vm.runInContext(scripts[1].split('save();render();if(parseRegLink21')[0],c);
 const run=code=>vm.runInContext(code,c);
 run(`S={team:{name:'Team Test'},members:[{id:'a',name:'A',g:'M',init:2.4},{id:'b',name:'B',g:'M',init:2.4},{id:'c',name:'C',g:'M',init:2.4},{id:'d',name:'D',g:'M',init:2.4}],events:[],bets:[],news:[],_rev:1};base=cp(S)`);
 return {run,el,click(dataset){const b={dataset};for(const h of handlers.click||[])h({target:{closest:s=>s==='[data-act]'?b:null}})}}
}
test('all ten main tabs render with synthetic fixture',()=>{const {run,el}=env();for(const t of ['tong','tb','mini','giai','tap','do','pt','tv','fund','qa']){run(`ui.tab='${t}';render()`);assert.ok(el.innerHTML.includes('Team Test'))}});
test('merge preserves distinct scores, rejects same-field conflict and concurrent roster changes',()=>{const {run}=env();assert.deepEqual(JSON.parse(run(`(()=>{const b={events:[{id:1,rounds:[{n:1,matches:[{pairA:['a'],pairB:['b'],sa:null,sb:null},{pairA:['c'],pairB:['d'],sa:null,sb:null}]}]}],_rev:1};const l=cp(b),r=cp(b);l.events[0].rounds[0].matches[0].sa=11;l.events[0].rounds[0].matches[0].sb=7;r.events[0].rounds[0].matches[1].sa=11;r.events[0].rounds[0].matches[1].sb=8;r._rev=2;return JSON.stringify(merge3(b,l,r).events[0].rounds[0].matches.map(m=>[m.sa,m.sb]))})()`)),[[11,7],[11,8]]);
 assert.throws(()=>run(`merge3({events:[{id:1,name:'A'}]},{events:[{id:1,name:'B'}]},{events:[{id:1,name:'C'}]})`),/Xung đột/);
 assert.throws(()=>run(`merge3({events:[{id:1,rounds:[{matches:[{pairA:['a'],pairB:['b'],sa:1,sb:0}]}]}]},{events:[{id:1,rounds:[{matches:[{pairA:['c'],pairB:['b'],sa:1,sb:0}]}]}]},{events:[{id:1,rounds:[{matches:[{pairA:['a'],pairB:['b'],sa:11,sb:9}]}]}]})`),/Xung đột/);
});
test('5am local date and session',()=>{const {run}=env();assert.equal(run(`vnDate(new Date('2026-12-28T22:00:00Z'))`),'2026-12-29');assert.equal(run(`vnHour(new Date('2026-12-28T22:00:00Z'))`),5)});
test('legal scores for traditional, rally, dreambreaker and team format',()=>{const {run}=env();for(const [a,b,to,by,expected] of [[11,9,11,2,true],[11,10,11,2,false],[12,10,11,2,true],[12,0,11,2,false],[1,0,11,2,false],[15,14,15,0,true],[21,20,21,2,false],[22,20,21,2,true],[31,30,31,0,true],[11.2,9,11,2,false]])assert.equal(run(`legalScore(${a},${b},${to},${by})`),expected)});
test('new scores do not affect rating until valid; old historical data preserved; archive retains history',()=>{const {run}=env();run(`S.events=[{id:1,name:'test',date:'2026-12-29',kind:'mini',type:'psgl',scoreV:2,status:'live',players:['a','b'],rule:{to:11,by:2},rounds:[{matches:[{pairA:['a'],pairB:['b'],sa:1,sb:0}]}]}]`);assert.equal(run('calc().a.h.length'),0);assert.match(run('completeEvent(S.events[0])'),/tỷ số/);run('S.events[0].rounds[0].matches[0].sa=11;S.events[0].rounds[0].matches[0].sb=9');assert.equal(run('calc().a.h.length'),1);assert.equal(run('completeEvent(S.events[0])'),'');run('memPurge("b")');assert.equal(run('calc().a.h.length'),1);assert.equal(run('MM().b.inactive'),1);run('delete S.events[0].scoreV;S.events[0].rounds[0].matches[0].sa=1;S.events[0].rounds[0].matches[0].sb=0');assert.equal(run('calc().a.h.length'),1)});
test('late or invalid plan does not silently change requested games',()=>{const {run}=env();assert.equal(run('mkPlan(2,2,2,2)'),null);assert.equal(run('mkPlan(2,2,2,0).g'),1)});
test('server duration defaults used',()=>{const {run}=env();assert.equal(run('S.tmDef={so11:99};tmDef().so11'),99)});
test('fund payment FIFO allocated only once, rename via stable ID or alias',()=>{const {run}=env();run(`S.bets=[{id:11,date:'2026-11-01',a:['a'],b:['b'],sa:11,sb:7,per:2,bottlePrice:10000},{id:12,date:'2026-12-01',a:['a'],b:['b'],sa:11,sb:7,per:2,bottlePrice:10000}];F={tx:[{id:'x',date:'2026-12-02',type:'thu',cat:'keo',amt:20000,who:'B',memberIds:['b']}],rev:1};ui.kall=false;ui.fkm='2026-11'`);assert.equal(run('keoCalc().paid'),20000);run("ui.fkm='2026-12'");assert.equal(run('keoCalc().paid'),0);run("MM().b.name='B renamed';MM().b.aliases=['B'];ui.fkm='2026-11'");assert.equal(run('keoCalc().paid'),20000);run("delete F.tx[0].memberIds");assert.equal(run('keoCalc().paid'),20000)});
test('full backup validation and no silent missing images',()=>{const {run}=env();assert.equal(run(`checkBackup({format:'5am-full-2.19',state:S,fund:{tx:[],balls:[{id:'b1',date:'2026-12-29',type:'nhap',qty:2}],courts:['Sân 1']},court:{versions:[]},images:[]}).fund.balls.length`),1);assert.throws(()=>run(`checkBackup({format:'5am-full-2.19',state:S,fund:{tx:[]},court:{versions:[]}})`),/thiếu/);assert.throws(()=>run('checkBackup({members:[],events:[]})'),/cấu trúc/)});
test('Round Robin 12 players x 20 rounds: no duplicate and no missing players',()=>{const {run}=env();assert.equal(run(`(()=>{const ids=Array.from({length:12},(_,i)=>String(i+1)),rounds=[];for(let i=0;i<20;i++){const r=PBEngine.generateRound(ids,rounds,PBEngine.mulberry32(i+1)),flat=r.matches.flatMap(m=>[...m.pairA,...m.pairB]);if(flat.length!==12||new Set(flat).size!==12)return false;rounds.push(r)}return true})()`),true)});
test('public cache removes health notes without mutating authorized in-memory data',()=>{const {run}=env();assert.equal(run("S.members[0].hl='om';S.members[0].hn='private';ui.api=true;cacheState();JSON.parse(localStorage.getItem('p5am2')).members[0].hn"),undefined);assert.equal(run('S.members[0].hn'),'private')});
test('backup validation rejects duplicate ledger IDs and invalid inventory',()=>{const {run}=env();assert.throws(()=>run("checkBackup({state:S,fund:{tx:[{id:'x',date:'2026-12-29',type:'thu',amt:1},{id:'x',date:'2026-12-29',type:'thu',amt:2}]}})"),/trùng ID/);assert.throws(()=>run("checkBackup({state:S,fund:{tx:[],balls:[{id:'bad',type:'nhap',qty:-1}]}})"),/không hợp lệ/)});

test('seven-day calendar includes today and day six, excludes completed, past, and later activities',()=>{
 const {run}=env();
 run(`S.events=[
 {id:1,kind:'mini',date:'2026-12-29',status:'upcoming',name:'Sáng',t0:'05:00',t1:'07:00'},
 {id:2,kind:'giai',date:'2027-01-04',status:'live',name:'Ngày sáu'},
 {id:3,kind:'mini',date:'2027-01-05',status:'upcoming',name:'Ngoài tuần'},
 {id:4,kind:'tap',date:'2026-12-28',status:'live',name:'Đã qua'},
 {id:5,kind:'tap',date:'2026-12-29',status:'done',name:'Kết thúc'},
 {id:6,kind:'tap',date:'2026-12-29',status:'upcoming',name:'Chiều',t0:'15:00'},
 {id:7,kind:'tap',date:'2026-12-29',status:'done',type:'att',name:'Điểm danh'}]`);
 assert.equal(run("upcoming20('2026-12-29').map(e=>e.id).join(',')"),'1,6,2');
 assert.equal(run("addDays20('2028-02-28',1)"),'2028-02-29');
 assert.match(run("scheduleText20('2026-12-29')"),/05:00 – 07:00/);
 assert.doesNotMatch(run("scheduleText20('2026-12-29')"),/Ngoài tuần|Kết thúc|Điểm danh/);
});
test('iCalendar output preserves Vietnam time, all-day fallback, escaping, and UTF-8 line length',()=>{
 const {run}=env();run(`S.events=[
 {id:1,kind:'mini',date:'2026-12-29',status:'upcoming',name:'Đánh; đôi, sáng',t0:'05:00',t1:'07:00',place:'Sân '+('Đội '.repeat(45))},
 {id:2,kind:'giai',date:'2027-01-04',status:'upcoming',name:'Không giờ'}]`);
 const ics=run("calendar20('2026-12-29',S.events,new Date('2026-12-28T12:00:00Z'))");
 assert.match(ics,/DTSTART:20261228T220000Z/);assert.match(ics,/DTEND:20261229T000000Z/);
 assert.match(ics,/DTSTART;VALUE=DATE:20270104/);assert.match(ics,/DTEND;VALUE=DATE:20270105/);
 assert.ok(ics.includes('SUMMARY:Đánh\\; đôi\\, sáng'));assert.ok(ics.split('\r\n').every(l=>Buffer.byteLength(l,'utf8')<=75));assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
 assert.equal(run("icsEscape20("+JSON.stringify("test\r\nLOCATION:other")+")"),'test\\nLOCATION:other');
});
test('event filters combine name, Vietnamese alias, month, status, and host-only ownership',()=>{
 const {run}=env();run(`S.members[0].name='Đặng Minh';S.members[0].aliases=['Nguyễn An'];S.events=[
 {id:1,kind:'mini',name:'Giải thứ bảy',place:'Sân Hoa',date:'2026-12-29',status:'done',own:'h1',players:['a'],rounds:[]},
 {id:2,kind:'mini',name:'Giải thứ bảy',place:'Sân Hoa',date:'2026-12-28',status:'live',own:'h2',players:['a'],rounds:[]},
 {id:3,kind:'giai',name:'Giải thứ bảy',date:'2026-12-29',status:'done',own:'h1',players:['a'],rounds:[]},
 {id:4,kind:'mini',name:'Giải khác',date:'2026-11-01',status:'done',lock:1,own:'h1',players:['a'],rounds:[]}];ui.api=true;ui.role='host';ui.hid='h1'`);
 assert.equal(run("filteredEvents20('mini',{q:'DANG SAN HOA',status:'all'}).map(e=>e.id).join(',')"),'1,2');
 assert.equal(run("filteredEvents20('mini',{q:'nguyen an',status:'done',month:'2026-12',mine:true}).map(e=>e.id).join(',')"),'1');
 assert.equal(run("filteredEvents20('mini',{q:'',status:'unlocked'}).map(e=>e.id).join(',')"),'1');
 assert.equal(run("filteredEvents20('mini',{q:'notfound',status:'all'}).length"),0);
 assert.equal(run("filteredEvents20('mini',{q:'',status:'all',order:'old'}).map(e=>e.id).join(',')"),'4,2,1');
});
test('operations panel excludes public/treasurer and restricts host to own activities; does not modify data',()=>{
 const {run}=env();run(`const ef=(id,own,status,more={})=>({id,own,status,kind:'mini',type:'psgl',date:'2026-12-28',name:'Event '+id,scoreV:2,players:['a','b'],rule:{to:11,by:2},rounds:[{matches:[{pairA:['a'],pairB:['b'],sa:1,sb:0}]}],...more});
 S.events=[ef(1,'h1','live'),ef(2,'h2','live'),ef(3,'h1','done'),ef(4,'h1','done',{lock:1}),ef(5,'h1','live',{rounds:[]})];ui.api=true;ui.role='';ui.adm=false;`);
 assert.equal(run("ops20('2026-12-29')"),null);run("ui.role='treasurer'");assert.equal(run("ops20('2026-12-29')"),null);
 run("ui.role='host';ui.hid='h1';const before20=JSON.stringify(S)");
 assert.equal(run("ops20('2026-12-29').score.map(x=>x.e.id).join(',')"),'1');
 assert.equal(run("ops20('2026-12-29').close.map(e=>e.id).join(',')"),'3');
 assert.equal(run("ops20('2026-12-29').draft.map(e=>e.id).join(',')"),'5');
 assert.equal(run("JSON.stringify(S)===before20"),true);
 run("ui.role='admin';ui.adm=true");
 assert.equal(run("ops20('2026-12-29').score.length"),2);
});
test('member search handles uppercase Đ, old names, inactive and guest status; no archived ranking',()=>{
 const {run}=env();
 run(`S.members[0].name='ĐẶNG Anh';S.members[0].aliases=['Phạm An'];S.members[1].name='B nghỉ';S.members[1].inactive=1;S.members[1].init=3;S.members[2].guest=1;S.members[2].team='Khách Hạ Long'`);
 assert.equal(run("memberMatches20(S.members[0],'active','dang anh')"),true);
 assert.equal(run("memberMatches20(S.members[0],'active','pham an')"),true);
 assert.equal(run("memberMatches20(S.members[1],'active','')"),false);
 assert.equal(run("memberMatches20(S.members[1],'inactive','nghi')"),true);
 assert.equal(run("memberMatches20(S.members[2],'guest','ha long')"),true);
 run("ui.mstatus20='inactive';ui.mq='';const MR=calc();const ML=[...S.members].sort((a,b)=>MR[b.id].d-MR[a.id].d)");
 const html=run("memberResults20(MR,ML)");assert.match(html,/1\/4 người phù hợp/);assert.match(html,/TẠM NGHỈ/);assert.doesNotMatch(html,/#1|🥇/);
});
test('event list paginates and returns a helpful empty state',()=>{
 const {run}=env();run(`S.events=Array.from({length:25},(_,i)=>({id:i+1,name:'Lịch '+(i+1),kind:'mini',type:'psgl',status:'upcoming',date:'2026-12-29',players:[],rounds:[]}))`);
 assert.match(run("eventResults20(calc(),'mini')"),/25 hoạt động · đang hiển thị 12/);
 assert.equal(run("(eventResults20(calc(),'mini').match(/data-act=ev data-id=/g)||[]).length"),12);
 run("evFilter20('mini').q='no match'");
 assert.match(run("eventResults20(calc(),'mini')"),/Không có hoạt động khớp/);
});
test('planned practice appears on seven-day calendar but never counts attendance before start',()=>{
 const {run}=env();
 run(`S.events=[{id:1,kind:'tap',type:'att',name:'Tập chuẩn bị',date:'2026-12-29',session:'sang',status:'upcoming',players:[],rounds:[],att:[]},{id:2,kind:'tap',type:'att',name:'Tập xong',date:'2026-12-28',session:'sang',status:'done',players:[],rounds:[],att:['a']}]`);
 assert.equal(run("upcoming20('2026-12-29').map(e=>e.id).join(',')"),'1');
 assert.equal(run("attList().map(e=>e.id).join(',')"),'2');
 assert.match(run('attCard(S.events[0])'),/Chưa bắt đầu/);
 assert.doesNotMatch(run('evLockRow(S.events[0])'),/Chốt sự kiện/);
});
test('RSVP manager panel and public modal render with permission boundaries, no untrusted token in normal UI',()=>{
 const {run}=env();run(`S.events=[{id:1,kind:'mini',type:'psgl',name:'Mở đăng ký',date:'2099-12-31',status:'upcoming',own:'h1',players:[],rounds:[]}];ui.api=true;ui.role='';ui.adm=false`);
 assert.equal(run('panelReg21(S.events[0])'),'');run("ui.role='host';ui.hid='h2'");assert.equal(run('panelReg21(S.events[0])'),'');
 run("ui.hid='h1'");assert.match(run('panelReg21(S.events[0])'),/Mở quản lý đăng ký/);
 run(`ui.regView21={eventId:'1',data:{canOpen:true,record:{rev:1,capacity:2,open:true,effectiveOpen:true,confirmed:1,waiting:1,declined:0,entries:[{memberId:'a',choice:'yes',status:'confirmed',order:1,invited:true},{memberId:'b',choice:'yes',status:'waiting',position:1,order:2,invited:false}]}}}`);
 const h=run('panelReg21(S.events[0])');assert.match(h,/1\/2 có chỗ/);assert.match(h,/Danh sách chờ #1/);assert.match(h,/Thu hồi link/);
 assert.doesNotMatch(h,/tokenHash/);
 const modal=run("publicRegMarkup21({event:{name:'<script>',date:'2099-12-31',session:'sang'},memberName:'A',capacity:1,confirmed:1,waiting:1,status:'waiting',position:1,open:true})");
 assert.match(modal,/Danh sách chờ #1/);assert.match(modal,/&lt;script&gt;/);assert.doesNotMatch(modal,/<script>/);
});
test('RSVP fragment accepts only scoped event and 192-bit invitation shape; not query or malformed values',()=>{
 const {run}=env();
 assert.equal(run("parseRegLink21('#rsvp21=123.'+'a'.repeat(32)).eventId"),'123');
 assert.equal(run("parseRegLink21('?rsvp21=123.'+'a'.repeat(32))"),null);
 assert.equal(run("parseRegLink21('#rsvp21=123.short')"),null);
 assert.equal(run("parseRegLink21('#rsvp21=123.'+'a'.repeat(32)+'&member=b')"),null);
});
test('new full backup requires valid registration metadata and rejects raw token fields while legacy backup remains valid',()=>{
 const {run}=env();
 const base="{format:'5am-full-2.21',state:{...S,rsvp21:[{eventId:'1',capacity:12,open:true,rev:1,seq:1,entries:[{memberId:'a',choice:'yes',order:1,at:1}]}]},fund:{tx:[]},court:{versions:[]},images:[]}";
 assert.equal(run("checkBackup("+base+").state.rsvp21[0].entries[0].choice"),'yes');
 assert.throws(()=>run("checkBackup({format:'5am-full-2.21',state:S,fund:{tx:[]},court:{versions:[]},images:[]})"),/đăng ký/);
 assert.equal(run("validRegBackup21([{eventId:'1',capacity:2,open:true,rev:1,seq:1,entries:[{memberId:'a',choice:'yes',order:1,at:1,tokenHash:'secret'}]}])"),false);
 assert.equal(run("checkBackup({format:'5am-full-2.19',state:S,fund:{tx:[]},court:{versions:[]},images:[]}).state.rsvp21"),undefined);
});
test('actual delegated create/start/finish controls keep planned practice distinct from attendance',()=>{
 const {run,click}=env();
 run("ui.tab='tap';ui.api=false;ui.draft=draftNew('tap');ui.draft.type='att';ui.draft.name='Buổi tập thử';ui.draft.date=addDays20(today(),1)");
 click({act:'create'});
 assert.equal(run('S.events[0].status'),'upcoming');assert.equal(run('S.events[0].att'),undefined);
 click({act:'st',v:'live'});assert.equal(run('S.events[0].status'),'upcoming');
 run('S.events[0].date=today()');click({act:'st',v:'live'});assert.equal(run('S.events[0].status'),'live');assert.equal(run('S.events[0].att.length'),0);
 click({act:'st',v:'done'});assert.equal(run('S.events[0].status'),'done');assert.equal(run('attList().length'),1);
});

function demoEnv21(){
 const t=env();t.run("location.protocol='file:';ui.api=false;ui.tab='tap';S.events=[{id:1,kind:'tap',type:'att',name:'Buổi thử',date:today(),session:'sang',status:'upcoming',players:[],rounds:[]},{id:2,kind:'tap',type:'att',name:'Buổi thử khác',date:today(),session:'chieu',status:'upcoming',players:[],rounds:[]}];ui.ev=1");return t
}
test('file HTML shows registration simulator immediately; HTTP offline does not impersonate online management',()=>{
 const {run,el}=demoEnv21();
 assert.match(run('panelReg21(S.events[0])'),/Mở đăng ký mô phỏng/);
 assert.match(run('panelReg21(S.events[0])'),/MÔ PHỎNG CỤC BỘ/);
 run('render()');assert.match(el.innerHTML,/Chế độ cục bộ · mô phỏng đăng ký/);
 run("location.protocol='https:'");assert.equal(run('regLocal21()'),false);assert.equal(run('panelReg21(S.events[0])'),'');
 assert.throws(()=>run('demoView21(S.events[0])'),/Mô phỏng không khả dụng/);
 run("ui.api=true;ui.adm=true;ui.role='admin'");assert.match(run('panelReg21(S.events[0])'),/Mở quản lý đăng ký/);
 assert.doesNotMatch(run('panelReg21(S.events[0])'),/MÔ PHỎNG CỤC BỘ/);
});
test('actual local manager load/config/invite routes do not call the network or issue real links',async()=>{
 const {run}=demoEnv21();
 run("const beforeDemo21=JSON.stringify(S)");
 await run('regLoad21(S.events[0])');assert.equal(run('ui.regView21.data.demo'),true);
 run("ui.regForm21.capacity='2';ui.regForm21.open=true");
 await run("regChange21(S.events[0],'regconfig21',{})");
 assert.equal(run('ui.regView21.data.record.capacity'),2);
 assert.match(run('panelReg21(S.events[0])'),/Mô phỏng người nhận lời mời/);
 assert.doesNotMatch(run('panelReg21(S.events[0])'),/Tạo link riêng<\/button>/);
 run("ui.regForm21.member='a'");await run("regChange21(S.events[0],'reginvite21',{})");
 assert.equal(run('ui.regView21.data.record.entries[0].invited'),true);
 assert.equal(run('ui.regView21.data.token'),undefined);
 const view=run("publicRegMarkup21(demoParticipant21(S.events[0],'a'))");
 assert.match(view,/MÔ PHỎNG NGƯỜI NHẬN/);assert.doesNotMatch(view,/#rsvp21=/);
 assert.equal(run('JSON.stringify(S)===beforeDemo21'),true);
});
test('demo two seats, third in waitlist, cancellation promotes and rejoin moves to end; no state mutations',()=>{
 const {run}=demoEnv21();
 run("const DEMO_BEFORE=JSON.stringify(S);const act21=(a,v={})=>demoApply21(S.events[0],{eventId:'1',rev:demoRecord21(S.events[0])?.rev||0,action:a,...v})");
 run("act21('config',{capacity:2,open:true});act21('invite',{memberId:'a'});act21('respond',{memberId:'a',choice:'yes'});act21('manual',{memberId:'b',choice:'yes'});act21('manual',{memberId:'c',choice:'yes'});act21('manual',{memberId:'d',choice:'yes'})");
 assert.equal(run("demoStatus21(demoRecord21(S.events[0]),'a').status"),'confirmed');
 assert.equal(run("demoStatus21(demoRecord21(S.events[0]),'c').status"),'waiting');
 assert.equal(run("demoStatus21(demoRecord21(S.events[0]),'c').position"),1);
 assert.throws(()=>run("act21('config',{capacity:1,open:true})"),/thấp hơn/);
 run("act21('respond',{memberId:'a',choice:'no'})");
 assert.equal(run("demoStatus21(demoRecord21(S.events[0]),'c').status"),'confirmed');
 assert.equal(run("demoStatus21(demoRecord21(S.events[0]),'d').position"),1);
 run("act21('respond',{memberId:'a',choice:'yes'})");
 assert.equal(run("demoStatus21(demoRecord21(S.events[0]),'a').position"),2);
 assert.equal(run('JSON.stringify(S)===DEMO_BEFORE'),true);
 assert.equal(run("demoView21(S.events[0]).record.confirmed"),2);
 assert.equal(run("demoView21(S.events[0]).record.waiting"),2);
});
test('local attendance is simulated only after start; revocation and closing disallow new simulated replies',()=>{
 const {run}=demoEnv21();
 run("const act21=(a,v={})=>demoApply21(S.events[0],{eventId:'1',rev:demoRecord21(S.events[0])?.rev||0,action:a,...v});act21('config',{capacity:2,open:true});act21('invite',{memberId:'a'});act21('respond',{memberId:'a',choice:'yes'})");
 assert.throws(()=>run("act21('attendance',{memberId:'a'})"),/bắt đầu/);
 run("act21('revoke',{memberId:'a'})");
 assert.throws(()=>run("act21('respond',{memberId:'a',choice:'no'})"),/không còn hiệu lực/);
 assert.equal(run("demoStatus21(demoRecord21(S.events[0]),'a').status"),'confirmed');
 run("act21('invite',{memberId:'a'});act21('config',{capacity:2,open:false})");
 assert.throws(()=>run("act21('respond',{memberId:'a',choice:'no'})"),/đã đóng/);
 run("S.events[0].status='live';S.events[0].att=[];act21('attendance',{memberId:'a'})");
 assert.equal(run("demoRecord21(S.events[0]).entries[0].present"),true);
 assert.equal(run("S.events[0].att.length"),0);
});
test('demo records persist separately through reload, are excluded from full backup, and reset only selected activity',async()=>{
 const {run}=demoEnv21();
 run("demoApply21(S.events[0],{eventId:'1',rev:0,action:'config',capacity:2,open:true});demoApply21(S.events[1],{eventId:'2',rev:0,action:'config',capacity:4,open:true});demoApply21(S.events[0],{eventId:'1',rev:1,action:'manual',memberId:'a',choice:'yes'});demoDB21=null");
 assert.equal(run('demoView21(S.events[0]).record.confirmed'),1);
 assert.equal(run("JSON.parse(localStorage.getItem(DEMO_REG_KEY21)).length"),2);
 assert.equal(run('S.rsvp21'),undefined);
 const b=await run('collectBackup()');assert.equal(b.state.rsvp21.length,0);assert.ok(!JSON.stringify(b).includes("p5am_rsvp_demo_2211"));
 run("demoReset21(S.events[0])");assert.equal(run("demoRecord21(S.events[0])"),null);assert.equal(run("demoRecord21(S.events[1]).capacity"),4);
 assert.equal(run("JSON.parse(localStorage.getItem(DEMO_REG_KEY21)).length"),1);
});
test('local member-account simulation links existing IDs, with first-login and shared RSVP, without modifying S or backup',async()=>{
 const {run}=env();run("location.protocol='file:';ui.api=false; S.events=[{id:11,kind:'tap',name:'Buổi tập chung',date:'2099-12-31',status:'upcoming',players:[],rounds:[],att:[]}];demoApply21(S.events[0],{eventId:'11',rev:0,action:'config',capacity:1,open:true,common:true});const original22=JSON.stringify(S)");
 const a=await run("demoAccAPI22({action:'issue',memberId:'a'},true)");assert.equal(a.account.username,'TV-M01');
 assert.equal((await run("demoAccAPI22({action:'login',username:'TV-M01',password:'DEMO-MATKHAU'},false)")).mustChange,true);
 assert.equal((await run("demoAccAPI22({action:'home'},false)")).mustChange,true);
 await run("demoAccAPI22({action:'change',current:'DEMO-MATKHAU',password:'DEMO-DA-DOI'},false);");
 await run("demoAccAPI22({action:'respond',eventId:'11',choice:'yes'},false)");
 assert.equal(run("demoStatus21(demoRecord21(S.events[0]),'a').status"),'confirmed');
 assert.equal(run('JSON.stringify(S)===original22'),true);
 assert.equal(await run("demoAccAPI22({action:'logout'},false).then(x=>x.ok)"),true);
 await assert.rejects(run("demoAccAPI22({action:'home'},false)"),/Chưa đăng nhập/);
 assert.match(run("panelReg21(S.events[0])"),/Mô phỏng link chung/);
 assert.equal(run("JSON.stringify(S).includes('DEMO-MATKHAU')"),false)
});
test('file Mini Game registration-first can be created without players; imports only confirmed and retains event ID',async()=>{
 const {run,click,el}=env();run("location.protocol='file:';ui.api=false;ui.tab='mini';");
 run("render()");assert.match(el.innerHTML,/Mở đăng ký Mini Game/);
 const e=await run("createMiniSignup23({name:'Mini đăng ký trước',date:'2099-12-31',session:'sang',type:'psgl',place:'Sân A',t0:'05:00',t1:'07:00',capacity:2,common:true})");
 assert.equal(e.players.length,0);assert.equal(e.rounds.length,0);assert.equal(e.signupDraft23,true);
 assert.match(el.innerHTML,/Chưa chốt người chơi/);assert.doesNotMatch(el.innerHTML,/data-act=st data-v=live/);
 run("const E23=S.events[0];for(const id of ['a','b','c']){const r=demoRecord21(E23);demoApply21(E23,{eventId:String(E23.id),rev:r.rev,action:'manual',memberId:id,choice:'yes'})}");
 assert.equal(run("demoStatus21(demoRecord21(E23),'c').status"),'waiting');
 await run("prepareMiniRoster23(E23,false)");
 assert.equal(run("ui.draft.fromSignup23"),true);assert.deepEqual(JSON.parse(run("JSON.stringify(ui.draft.signupIds23)")),['a','b']);assert.equal(run("demoRecord21(E23).open"),false);
 // Select valid male singles (fixture A/B are male).
 click({act:'create',k:'mini'});
 assert.equal(run("S.events.length"),1);assert.equal(run("S.events[0].signupFinalized23"),true);assert.equal(run("String(S.events[0].id)"),String(e.id));
 assert.deepEqual(JSON.parse(run("JSON.stringify(S.events[0].players.sort())")),['a','b']);
 assert.equal(run("demoStatus21(demoRecord21(S.events[0]),'c').status"),'waiting');assert.equal(run("regDemoCanOpen21(S.events[0])"),false);assert.equal(run("homeDemo22('a').upcoming[0].registration.finalRoster"),'included');assert.equal(run("homeDemo22('c').upcoming[0].registration.finalRoster"),'excluded')
});
test('mini signup draft validates fields and still permits changing existing roster format after closure',async()=>{
 const {run}=env();run("location.protocol='file:';ui.api=false;ui.tab='mini'");
 await assert.rejects(run("createMiniSignup23({name:'',date:'2099-12-31',session:'sang',type:'rrT',capacity:4})"),/Nhập tên/);
 const e=await run("createMiniSignup23({name:'Mini',date:'2099-12-31',session:'sang',type:'rrT',capacity:4,common:true})");
 run("for(const id of ['a','b','c','d']){const e=S.events[0],r=demoRecord21(e);demoApply21(e,{eventId:String(e.id),rev:r.rev,action:'manual',memberId:id,choice:'yes'})}");
 await run("prepareMiniRoster23(S.events[0],false)");
 assert.equal(run("ui.draft.sel.length"),4);run("seedMiniDraft23(ui.draft,'pair')");assert.equal(run("ui.draft.teams.length"),2);assert.equal(run("ui.draft.cat"),'dx');run("seedMiniDraft23(ui.draft,'rrT')");assert.equal(run("ui.draft.sel.length"),4)
});
test('challenge two sections keep existing kèo and signup queue; suggested doubles balances rating without writing actual S',async()=>{
 const {run,el,click}=env();run("location.protocol='file:';ui.api=false;ui.tab='do';render()");
 assert.match(el.innerHTML,/Kèo hiện tại & thống kê/);assert.match(el.innerHTML,/Đăng ký thành viên/);assert.match(el.innerHTML,/Lên kèo mới/);
 run("const Sclone24=JSON.stringify(S);for(const id of ['a','b','c','d']){chDemoMember24(id,{action:'challengeRegister',date:'2099-12-31',session:'sang',type:'doi',role:'',note:''})}");
 click({act:'chTab24',v:'requests'});assert.match(el.innerHTML,/Danh sách chờ · 4 người/);
 assert.equal(run("JSON.stringify(S)===Sclone24"),true);
 run("const ratings24={a:{d:2.75},b:{d:2.65},c:{d:2.45},d:{d:2.35}};const l24=chGroup24().L;const suggest24=suggestChallenge24(l24,ratings24,'doi');");
 assert.ok(run("suggest24.gap")<0.001);
 const match=run("chDemoStaff24({action:'match',rev:chData24().rev,a:suggest24.a,b:suggest24.b,per:2,agreed:true,note:''}).match");
 assert.equal(run("JSON.stringify(S)===Sclone24"),true);assert.equal(run("chWaiting24().length"),0);
 assert.equal(run("chDemo24().bets.length"),1);assert.equal(run("chOwnDemo24('a').requests[0].status"),'matched');
 click({act:'chTab24',v:'existing'});assert.match(el.innerHTML,/Kèo đã ráp thử/);assert.match(el.innerHTML,/Lên kèo mới/);
 run("chDemoStaff24({action:'cancelMatch',rev:chData24().rev,matchId:"+JSON.stringify(String(match.id))+"})");assert.equal(run("chWaiting24().length"),4)
});
test('challenge demo personal account registration/cancel does not affect real data and requires first password change',async()=>{
 const {run}=env();run("location.protocol='file:';ui.api=false;const beforeCh24=JSON.stringify(S)");
 await run("demoAccAPI22({action:'issue',memberId:'a'},true)");await run("demoAccAPI22({action:'login',username:'TV-M01',password:'DEMO-MATKHAU'},false)");
 assert.equal((await run("demoAccAPI22({action:'challengeHome'},false)")).mustChange,true);
 await run("demoAccAPI22({action:'change',current:'DEMO-MATKHAU',password:'DEMO-DA-DOI'},false)");
 assert.equal((await run("demoAccAPI22({action:'challengeRegister',date:'2099-12-31',session:'sang',type:'don',role:'',note:''},false)")).requests.length,1);
 await assert.rejects(run("demoAccAPI22({action:'challengeRegister',memberId:'b',date:'2099-12-31',session:'sang',type:'don',role:'',note:''},false)"),/chính mình/);
 assert.equal(run("JSON.stringify(S)===beforeCh24"),true);
 const r=await run("demoAccAPI22({action:'challengeCancel',requestId:chOwnDemo24('a').requests[0].id},false)");assert.equal(r.requests[0].status,'cancelled')
});
test('v2.27 open signups on member overview, signup and cancellation in place, no private or closed activities',async()=>{
 const {run,el}=env();
 run(`S.events=[1,2,3].map(id=>({id,kind:'mini',name:'Game '+id,date:'2099-12-30',status:'upcoming',type:'psgl',players:[],rounds:[]}));ui.api=true;ui.role='member';ui.tab='tong';member26={id:'a',name:'A'};accMode22='team';const open27={capacity:2,confirmed:1,waiting:0,open:true,status:'none'};reg26=new Map([['1',open27],['2',{...open27,open:false}]]);render()`);
 assert.match(el.innerHTML,/Hoạt động đang mở đăng ký/);assert.match(run('openHome27()'),/Còn 1 chỗ/);assert.doesNotMatch(run('openHome27()'),/Game [23]/);
 run(`accAPI22=async b=>({member:member26,selected:{registration:{...open27,status:b.choice==='yes'?'confirmed':'no',confirmed:b.choice==='yes'?2:1}}})`);
 await run("respond26({dataset:{home27:'1',id:'1',ac22:'yes'}})");
 assert.match(run('openHome27()'),/Hủy đăng ký/);
 await run("respond26({dataset:{home27:'1',id:'1',ac22:'no'}})");
 assert.match(run('openHome27()'),/Đăng ký tham gia/);
 run("open27.confirmed=2;reg26.set('1',open27)");assert.match(run('openHome27()'),/Vào danh sách chờ/);
 run("ui.role='admin'");assert.equal(run('openHome27()'),'');
});
test('v2.27 closed demo supports add, cancel and promotion, reusable guest has no account',async()=>{
 const {run}=env();
 run(`location.protocol='file:';ui.api=false;S.events=[{id:1,kind:'mini',date:'2099-12-30',status:'upcoming',type:'psgl',signupDraft23:true,rounds:[],players:[]}];const game=S.events[0];demoApply21(game,{eventId:'1',rev:0,action:'config',capacity:1,open:false});demoApply21(game,{eventId:'1',rev:1,action:'manual',memberId:'a',choice:'yes'});const g=demoGuest27(game,{eventId:'1',rev:2,guest:{name:'Khách A',g:'M',tier:'B-'}}).addedGuest`);
 assert.equal(run("g.init===initOf('M','B-')&&demoEligible22(g)&&!demoAccount22(g).issued30"),true);
 assert.equal(run('demoStatus21(demoRecord21(game),g.id).position'),1);
 run("demoApply21(game,{eventId:'1',rev:3,action:'manual',memberId:'a',choice:'no'})");
 assert.equal(run('miniConfirmed23(demoView21(game).record).ids[0]===g.id'),true);
});
test('v2.28 number and role availability, no double counting flexible MLP players',()=>{
 const {run}=env();
 assert.equal(run("progress28('doi',Array(9).fill({}),{}).count"),2);
 assert.equal(run("progress28('don',[{}],{}).missing"),1);
 assert.equal(run("progress28('c12',[{role:'solo'},{role:'solo'},{role:'pair'}],{}).missing"),1);
 assert.equal(run("progress28('c12',[{role:'either'},{role:'solo'},{role:'pair'}],{}).count"),1);
 run("const ML=Array.from({length:8},(_,memberId)=>({memberId})),MP=ML.map((_,i)=>({g:i<5?'M':'F'}))");
 assert.equal(run("progress28('mlp',ML,MP).missing"),1);
 assert.equal(run("MP[0].alt='F';progress28('mlp',ML,MP).count"),1);
 assert.equal(run("progress28('mlp',ML.slice(0,7),MP).count"),0);
});
test('v2.28 invalidates stale owner confirmation when a selected request leaves',()=>{
 const {run}=env();
 run("ui.chGroup24='test';ui.chSelection24={key:'test',a:['request1'],b:['request2'],agreed:true};chSelect24([{id:'request1',type:'don'}])");
 assert.equal(run("ui.chSelection24.agreed"),false);assert.equal(run("ui.chSelection24.b[0]"),'');
});
test('v2.29 personal results use the member ID, not display name, and retain older matches beyond the activity list',()=>{
 const {run}=env();
 run(`S.members[1].name=S.members[0].name;
 const fixture29=(id,kind,home,away,a,b,status='done')=>({id,kind,name:'Test '+id,type:'rrH',date:'2026-09-03',session:'sang',players:[...home,...away],rounds:[{n:1,matches:[{pairA:home,pairB:away,sa:a,sb:b}]}],scoreV:2,status,rule:{to:11,by:2}});
 S.events=Array.from({length:40},(_,i)=>fixture29(i+1,'mini',['b','c'],['a','d'],8,11));
 S.events.push(fixture29(41,'giai',['a'],['b'],9,11),fixture29(42,'giai',['b'],['c'],11,4),fixture29(43,'mini',['a'],['b'],8,7),fixture29(44,'tap',['a'],['b'],11,4),fixture29(45,'mini',['a'],['c'],null,null,'live'));
 const reportData29={member:{id:'a'},history:[],teamView:{state:cp(S),registrations:[]}};
 const prior29=S,model=model29(reportData29);`);
 assert.equal(run('S===prior29'),true);
 assert.equal(run('model.played.length'),41);assert.equal(run('stats29(model.played).w'),40);
 assert.equal(run("model.played.find(x=>x.kind==='mini').a"),11);
 assert.equal(run('model.schedule.length'),1);assert.equal(run('model.schedule[0].pending.length'),1);
 assert.match(run("report29(reportData29,model,'past')"),/Xem thêm kết quả/);
 assert.match(run("span29=30;report29(reportData29,model,'past')"),/Chưa có kết quả/);
});
test('v2.29 only own activities, no double counting MLP games or counting requests as results',()=>{
 const {run}=env();
 run(`S.members.push(...['e','f','g','h'].map(id=>({id,name:id,g:'F',init:2.1})));
 S.bets=[{id:41,date:'2026-01-03',type:'mlp',a:['a','b','e','f'],b:['c','d','g','h'],sa:3,sb:1,g:[[11,3],[7,11],[11,6],[11,8]]},
 {id:42,date:'2026-01-04',type:'c12',a:['c'],b:['a','b'],sa:11,sb:8},
 {id:43,date:'2099-10-01',type:'don',a:['b'],b:['a'],sa:null,sb:null},
 {id:44,date:'2099-09-01',type:'don',a:['b'],b:['c'],sa:null,sb:null}];
 S.events=[1,2,3,4].map(id=>({id,kind:'mini',name:'Game '+id,date:'2099-12-01',status:'upcoming',players:[],rounds:[]}));
 const regs=['waiting','no','confirmed','none'].map((status,i)=>({id:String(i+1),registration:{status,position:1}}));
 const j29={member:{id:'a'},waiting29:[{id:'q',date:'2099-10-11',type:'doi',status:'waiting'}],teamView:{state:S,registrations:regs}};
 const m29=model29(j29)`);
 assert.equal(run('m29.played.length'),2);assert.equal(run('stats29(m29.played).w'),1);
 assert.equal(run("m29.played.find(x=>x.format==='c12').a"),8);
 assert.equal(run("m29.schedule.map(x=>x.key).sort().join(',')"),'b43,e1,e3,qq');
 assert.match(run("agenda29(m29)"),/Chờ #1/);assert.doesNotMatch(run("agenda29(m29)"),/Game 2|Game 4/);
});
test('v2.30 tournament creation loads confirmed players into teams, pairs and round robin',async()=>{
 for(const type of ['pair','team','rrT']){
  const {run,el,click}=env();run("location.protocol='file:';ui.api=false;ui.tab='giai';render()");
  assert.match(el.innerHTML,/Mở đăng ký Giải đấu/);
  const e=await run("createMiniSignup23({name:'Cup',date:'2099-12-31',session:'sang',type:'"+type+"',capacity:4,common:true},'giai')");
  assert.equal(e.kind,'giai');assert.equal(run('ui.tab'),'giai');
  run("for(const memberId of ['a','b','c','d']){const e=S.events[0];demoApply21(e,{eventId:String(e.id),rev:demoRecord21(e).rev,action:'manual',memberId,choice:'yes'})}");
  await run("prepareMiniRoster23(S.events[0],false)");
  assert.match(el.innerHTML,/Chốt đội hình &amp; lưu giải đấu|Chốt đội hình & lưu giải đấu/);
  click({act:'create',k:'giai'});
  assert.equal(run("S.events[0].signupFinalized23"),true,type+' '+run('ui.err'));assert.equal(run("S.events[0].players.length"),4);assert.equal(run("S.events[0].id"),e.id)
 }
});
test('v2.30 only pending, matching and unexpired entries can be included in the current worksheet',()=>{
 const {run}=env();
 run("const A30={memberId:'a',name:'A',username:'abc',issued30:true,issuance30:'r',status:'pending'};batch30.set('a',{ref:'r',until:Date.now()+1000,code:'DEMO'})");
 assert.equal(run('accountRows30([A30],true)[1][5]'),'DEMO');assert.equal(run('accountRows30([A30],false)[1][5]'),'');
 for(const patch of ["status:'active'","status:'locked'","status:'expired'","issuance30:'new'","inactive:true"])assert.equal(run('accountRows30([{...A30,'+patch+'}],true)[1][5]'),'');
 assert.equal(run("accountRows30([{...A30,guest:true}],true).length"),2);
 assert.equal(run("batch30.get('a').until=0;current30(A30)"),'')
});
test('v2.30 personal timeline uses assigned courts, time order, team slots, own score and no imaginary times',()=>{
 const {run}=env();
 const rows=JSON.parse(run(`(()=>{
 const m=(a,b,ct,at,sa=null,sb=null)=>({pairA:[a],pairB:[b],sa,sb,ct,at,du:12});
 const e={id:10,kind:'giai',name:'Cup',type:'rrH',date:today(),t0:'06:00',status:'live',players:['a','b','c','d'],rounds:[
 {n:3,matches:[m('a','b',3,40)]},{n:1,ct:4,at:2,matches:[m('b','a',1,0,7,11)]},
 {n:2,ct:2,at:20,matches:[m('a','d')]},{n:4,matches:[m('b','d',5,60),m('a','c')]}]};
 S.events=[e];const j={teamView:{state:S},member:{id:'a'}};
 return JSON.stringify(model29(j).timeline.map(x=>[x.start,x.ct,x.score,x.round]))
 })()`));
 assert.deepEqual(rows,[['06:00',1,'11–7','Vòng 1'],['06:20',2,'','Vòng 2'],['06:40',3,'','Vòng 3']]);
});
test('v2.31 planned breaks and moves follow individual court order, never a different event',()=>{
 const {run}=env();
 run(`const match31=(key,at,ct)=>({key,at,ct,date:'2026-12-30',duration:20});
 const sample31=plan31([match31('a',480,2),match31('b',420,1),match31('a',450,3),match31('a',500,2)])`);
 assert.equal(run('sample31[1].previous'),undefined);
 assert.equal(run('sample31[2].previous'),3);assert.equal(run('sample31[2].gap'),10);
 assert.match(run('transfer31(sample31[2])'),/Đổi sân 3 → 2.*Nghỉ 10 phút/);
 assert.doesNotMatch(run('transfer31(sample31[3])'),/Đổi sân/);
 assert.match(run('transfer31(sample31[3])'),/Đánh liền trận/);
});
test('v2.31 clock uses Vietnam start, skips completed and elapsed matches and advances at boundaries',()=>{
 const {run}=env();
 run(`const series31=plan31([420,450,480,510].map((at,i)=>({key:'e1',at,ct:i+1,date:'2026-12-30',duration:20,score:i===1?'11–6':''})));
 const start31=Date.parse('2026-12-30T01:00:00Z')`);
 assert.equal(run('series31[2].from'),run('start31'));
 assert.equal(run('focus31(series31,start31-1000).next.ct'),3);
 assert.equal(run('focus31(series31,start31).current.ct'),3);
 assert.equal(run('focus31(series31,start31).next.ct'),4);
 assert.equal(run('focus31(series31,start31+1200000).current'),undefined);
 assert.equal(run('focus31(series31,start31+3000000).next'),undefined);
 assert.equal(run('until31(420000)'),'7 phút 00 giây');
 assert.equal(run('until31(1)'),'0 phút 01 giây');
});
test('v2.31 flags overlaps, including when the other event is filtered out',()=>{
 const {run}=env();run(`const clash31=plan31(['a','b'].map((key,i)=>({key,ct:i+1,at:500+i*5,date:'2026-12-30',duration:15})))`);
 assert.equal(run('clash31.every(x=>x.conflict)'),true);
 assert.match(run("transfer31(clash31.filter(x=>x.key==='a')[0])"),/Trùng giờ/);
 assert.doesNotMatch(run('transfer31(clash31[1])'),/Nghỉ -|Đổi sân/);
});
test('v2.31 break across midnight and score-only empty state',()=>{
 const {run}=env();
 run(`const midnight31=plan31([{key:'a',ct:1,at:1430,duration:20,date:'2026-12-30',score:'9–11'},{key:'a',ct:2,at:15,duration:15,date:'2026-12-31',score:'11–7'}])`);
 assert.equal(run('midnight31[1].gap'),5);
 assert.match(run("spotlight31(midnight31,0)"),/Đã có kết quả/);
 assert.match(run("spotlight31([],0)"),/Chưa có trận/);
});

test('v2.33 Vietnamese date control and readable plan retain native values',()=>{
 const {run}=env();const html=run("date33('date32','2027-01-03')");
 assert.match(html,/03\/01\/2027/);assert.match(html,/value="2027-01-03"/);
 assert.equal(run("plan33('06:30','Sân 2','')"),'06:30 · Sân 2');
 assert.equal(run("plan33('','','Ghi chú cũ')"),'Ghi chú cũ');
});
test('v2.33 scoring uses displayed precision, distinguishes singles, pairs and MLP, escapes names',()=>{
 const {run}=env();
 run("const pp33=new Map([['1',{name:'<b>1</b>',s:2.9,d:3.023}],['2',{name:'B',d:3.004}],['3',{name:'C',d:3.012}],['4',{name:'D',d:3.002}]])");
 assert.equal(run("total33(['1'],pp33,'don')"),2900);
 assert.equal(run("total33(['1','2'],pp33,'doi')"),6027);
 assert.equal(run("total33(['1','2','3','4'],pp33,'mlp')"),12041);
 assert.equal(run("total33(['1','missing'],pp33,'doi')"),null);
 const card=run("duel33({type:'doi',a:['1','2'],b:['3','4']},pp33)");
 assert.match(card,/&lt;b&gt;1/);assert.match(card,/6.027/);assert.match(card,/>VS</);
});
test('v2.33 keeps upcoming registrations visible and folds completed and cancelled matches',()=>{
 const {run}=env();
 run("view32='mine';const mk33=(status,date,hasResult=false)=>({status,date,session:'chieu',type:'doi',...(status==='matched'?{match:{date,session:'chieu',type:'doi',a:['A','B'],b:['C','D'],hasResult,per:2}}:{})})");
 const html=run("panels32({member:{id:'a'},requests:[mk33('matched','2099-04-02',true),mk33('matched','2099-05-01'),mk33('cancelled','2099-05-02'),mk33('waiting','2099-04-15')],hub:{mine:[],closed:[],people:[],board:[]}})");
 const [active,past]=html.split('<details class="past33">');assert.ok(active.indexOf('15/04/2099')<active.indexOf('01/05/2099'));
 assert.match(past,/Đăng ký đã khép · 2/);assert.match(past,/Đã thi đấu/);assert.match(past,/Đã hủy/);
});
test('v2.35 signup cards describe each format, handle older events, and keep practice unchanged',()=>{
 const {run}=env();
 for(const [type,label] of Object.entries({rrT:'truyền thống',rrP:'chia đều',rrQ:'phân trình',pair:'cố định',psgl:'Đánh đơn',team:'đồng đội',tbal:'cân bằng trình',mlp:'Dreambreaker',mlpb:'Dreambreaker'})){
  assert.ok(run("format35({kind:'mini',type:'"+type+"',signupDraft23:true})").includes(label))
 }
 assert.equal(run("format35({kind:'tap',type:'pair'})"),'');
 assert.match(run("format35({kind:'giai',type:'<bad>'})"),/Chưa cập nhật/);
 assert.match(run("format35({kind:'giai',type:'pair',cat:'mx',fmt:'rrsf',nc:2})"),/Đôi nam nữ.*Bán kết.*2 sân/);
 assert.match(run("format35({kind:'mini',type:'rrT',cats:['F','X']})"),/Đôi nữ \/ Đôi nam nữ/);
 assert.match(run("format35({kind:'mini',type:'rrQ',plan:{g:5},pc:3})"),/5 trận.người · 3 sân/);
 assert.match(run("F.courts=['Sân A & B'];places35()"),/Sân A &amp; B.*Nhập sân khác/);
});
test('v2.35 draft details seed the schedule only for the corresponding type',()=>{
 const {run}=env();
 run("const draft35={signupIds23:['a','b','c','d'],originalType35:'pair',spec35:{cat:'mx',fmt:'rrsf'}};seedMiniDraft23(draft35,'pair')");
 assert.equal(run("draft35.cat+' '+draft35.tf"),'mx rrsf');
 assert.equal(run("seedMiniDraft23(draft35,'psgl').tf"),'rr');
 assert.equal(run("seedMiniDraft23({signupIds23:[],originalType35:'rrT',spec35:{cats:['M','X']}},'rrT').rc.X"),1);
});
test('v2.36 include every username in Excel, including unissued guests and inactive profiles',()=>{
 const {run}=env();
 run("const all36=[{memberId:'1',name:'T',username:'TV-M01',g:'M',status:'none'},{memberId:'2',name:'A',username:'KH-M01',guest:true,g:'M',status:'pending',issuance30:'new',issued30:true,issueType30:'first'},{memberId:'3',name:'B',username:'KM-F01',guest:true,g:'F',status:'none'},{memberId:'4',name:'Y',username:'TV-F01',g:'F',inactive:true,status:'inactive'}];batch30.set('2',{ref:'new',until:Date.now()+1000,code:'DEMO'})");
 const rows=run('accountRows30(all36,true)');
 assert.equal(rows.length,5);assert.equal(rows.filter(x=>x[1]).length,5);assert.equal(rows.find(x=>x[1]==='KH-M01')[5],'DEMO');
 assert.equal(rows.find(x=>x[1]==='KM-F01')[7],'Khách mời');assert.equal(rows.find(x=>x[1]==='TV-F01')[5],'');
 assert.equal(run('accountRows30(all36,false).slice(1).every(x=>!x[5])'),true)
});
test('v2.36 demo supports members, guests and 100+ names with stable numbering',()=>{
 const {run}=env();
 const ids=run("assign36(Array.from({length:105},(_,i)=>({id:i,g:'M'})))");
 assert.equal(ids[0].name,'TV-M01');assert.equal(ids[104].name,'TV-M105');
 assert.equal(run("assign36([{id:3,guest:true,g:'F'}])[0].name"),'KM-F01')
});
test('v2.37 bulk candidates exclude all account records and temporary absence even when incorrectly marked none',()=>{
 const {run}=env();
 assert.equal(run("available37({status:'none',issued30:false,guest:true})"),true);
 for(const data of ["issued30:true","inactive:true","status:'pending'","status:'locked'","status:'active'","status:'expired'","status:'reissue'"])assert.equal(run("available37({status:'none',"+data+"})"),false)
});
test('v2.37 demo bulk never overwrites an existing pending account or a locked user',async()=>{
 const {run}=env();
 run("location.protocol='file:';ui.api=false;S.members[1].guest=1;S.members[1].g='F'");
 const api=code=>run("demoAccAPI22("+code+",true)");
 const req="{action:'first37',memberId:'b',username:'KM-F01',guest:true}";
 const r=await api(req);assert.equal(r.account.issueType30,'first');
 assert.equal((await api(req)).skipped,true);
 await api("{action:'lock',memberId:'b'}");assert.equal((await api(req)).skipped,true);
 const b=(await api("{action:'list'}")).accounts.find(x=>x.memberId==='b');assert.equal(b.status,'locked');assert.equal(b.issuance30,r.account.issuance30)
});

test('v2.38 file and pasted JSON share validation. Incomplete file, unknown version and missing media are blocked',()=>{
 const {run}=env();
 run("const whole38=portable38({...S,_accountEpoch22:'example',rsvp21:[]},{tx:[],courts:['Sân A']},{versions:[]},[],assign36(S.members),[])");
 assert.equal(run("checkBackup(JSON.parse(JSON.stringify(whole38))).fund.courts[0]"),'Sân A');
 assert.equal(run("checkBackup(whole38).plan.names.length"),4);
 assert(!run("JSON.stringify(whole38).includes('_accountEpoch22')"));
 assert.throws(()=>run("checkBackup({...whole38,format:'unknown'})"),/hỗ trợ/);
 assert.throws(()=>run("checkBackup({...whole38,names:[]})"),/mã đăng nhập/);
 assert.throws(()=>run("checkBackup({...whole38,state:{...whole38.state,bets:null}})"),/thiếu/);
 assert.throws(()=>run("checkBackup({...whole38,state:{...whole38.state,news:[{id:1,imgs:['1234567890abcdef']}]}})"),/thiếu/);
 assert.equal(run("checkBackup({...S,fund:{tx:[]}}).plan"),null);
});
test('v2.38 discovery, sport filters and ranking use only public data',()=>{
 const {run,el}=env();
 run("S.members[0].name='Internal only';publicData26={name:'Open',entries:[],standings:[{name:'Player',g:'M',s:3.125,d:3.123,form:[]}]};publicTab26='about';loginGate22()");
 assert.match(el.innerHTML,/Khám phá Team/);assert.doesNotMatch(el.innerHTML,/Internal only|backupfull/);
 run("publicTab26='rank';rating38='s';loginGate22()");assert.match(el.innerHTML,/3\.125/);
 run("publicTab26='mini';loginGate22()");assert.match(el.innerHTML,/Chưa có lịch/);
});
test('v2.39 cash receipts show actual posting period and FIFO movements separately',()=>{
 const {run}=env();run(`S.bets=[{id:11,date:'2026-11-01',a:['a'],b:['b'],sa:11,sb:7,per:2,bottlePrice:10000},{id:12,date:'2026-12-01',a:['a'],b:['b'],sa:11,sb:7,per:2,bottlePrice:10000}];F={tx:[{id:'x',date:'2026-12-02',type:'thu',cat:'keo',amt:25000,who:'B',memberIds:['b']},{id:'z',date:'2026-12-04',type:'chi',cat:'keo',amt:10000}],rev:1};ui.kall=false;ui.fkm='2026-11'`);
 assert.equal(run('cash39(keoCalc()).total'),0);assert.equal(run('cash39(keoCalc()).inbound'),20000);
 run("ui.fkm='2026-12'");assert.equal(run('keoCalc().paid'),5000);assert.equal(run('cash39(keoCalc()).total'),25000);assert.equal(run('cash39(keoCalc()).out'),20000);
 run("ui.kall=true");assert.equal(run('cash39(keoCalc()).total'),25000);assert.equal(run('cash39(keoCalc()).out'),0);
});
test('v2.39 local restore clears old filters, retains undated bets and verifies changes even with identical counts',()=>{
 const {run}=env();run(`ui.chTab24='requests';ui.fl={q:'old'};const b39=checkBackup({...S,bets:[{id:3,date:'2026-10-30',type:'don',a:['a'],b:['b'],sa:11,sb:4},{id:4,date:'',a:['a'],b:['b']}],fund:{tx:[{id:'x',date:'2026-11-30',amt:10000,type:'thu'}]}});writeLocal39(b39);initViews39(b39)`);
 assert.equal(run('ui.fm'),'2026-11');assert.equal(run('ui.mo'),'2026-10');assert.equal(run('ui.fl'),null);assert.equal(run('ui.chTab24'),'existing');
 assert.match(run("showAudit39(b39)"),/Chưa chốt ngày/);
 assert.throws(()=>run("compare39(b39,S,{...F,tx:[{...F.tx[0],amt:20000}]})"),/Thu\/Chi/);
 assert.throws(()=>run("compare39(b39,{...S,bets:[{...S.bets[0],sb:6},S.bets[1]]},F)"),/Kèo/);
});
test('v2.39 failed fund write restores previous local state instead of reporting success',()=>{
 const {run}=env();run(`localStorage.setItem('p5am2','original');const realSet39=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k==='p5am_fund')throw Error('quota');realSet39(k,v)}`);
 assert.throws(()=>run("writeLocal39(checkBackup({...S,team:{name:'Imported'},fund:{tx:[]}}))"),/Không lưu được/);
 assert.equal(run("localStorage.getItem('p5am2')"),'original');assert.equal(run("S.team.name"),'Team Test');
});
test('v2.39 local backup retains image references offline, cannot be used for server restore',async()=>{
 const {run}=env();run("location.protocol='file:';S.news=[{id:1,imgs:['1234567890abcdef']}]");
 await assert.rejects(run('collectBackup()'),/ảnh/);
 const data=await run('collectBackup(true)');assert.equal(data.format,'5am-local-2.39');assert.equal(data.state.news[0].imgs.length,1);
 assert.throws(()=>run('ui.api=true;checkBackup('+JSON.stringify(data)+')'),/cục bộ/);
});
test('v2.40 host can refresh a partial group, preview balanced pairs and keep manual changes',()=>{
 const {run}=env();
 run("ui.chGroup24='slot40';ui.chSelection24=null;const rat40={a:{d:2.75},b:{d:2.65},c:{d:2.45},d:{d:2.35}};const rows40=Object.keys(rat40).map((memberId,i)=>({memberId,id:'r'+i,at:i,type:'doi'}));chSelect24(rows40.slice(0,3),rat40)");
 assert.equal(run('ui.chSelection24.a.filter(Boolean).length'),0);
 assert.equal(run('chSelect24(rows40,rat40).auto40'),true);
 assert.equal(run('new Set([...ui.chSelection24.a,...ui.chSelection24.b]).size'),4);
 assert.equal(run('ui.chSelection24.agreed'),false);
 run("Object.assign(ui.chSelection24,{manual40:true,a:['',''],b:['','']})");
 assert.equal(run('chSelect24(rows40,rat40).a.filter(Boolean).length'),0)
});
test('v2.41 preflight compares IDs before replacing, excludes rows before opening and leaves state unchanged',()=>{
 const {run}=env();
 run(`F={tx:[{id:'old',date:'2026-11-22',amt:20,type:'thu'}]};const before41=JSON.stringify([S,F]);
 const file41=checkBackup({...S, members:S.members.slice(1),fund:{open:{ym:'2026-12',amt:100},tx:[{id:'other',date:'2026-11-22',amt:180,type:'thu'},{id:'in',date:'2026-12-31',amt:140,type:'thu'},{id:'out',date:'2027-01-01',amt:15,type:'chi'}]}})`);
 assert.equal(run('auditTotals41(file41.state,file41.fund).close'),225);
 assert.equal(run('auditTotals41(file41.state,file41.fund).prior'),1);
 assert.equal(run("panel41(file41).split('lost41').length-1"),2);
 assert.equal(run('JSON.stringify([S,F])===before41'),true)
});
test('v2.41 does not silently repair impossible dates, fractional or empty values and duplicate IDs on import',()=>{
 const {run}=env();
 run("const row41={date:'2028-02-29',amt:10,type:'chi',id:'x'};const try41=(tx,extra={})=>parseFundJson(JSON.stringify({tx,...extra})).ok");
 assert.equal(run("try41([row41])"),true);
 for(const x of ["[{...row41,date:'2026-02-29'}]","[{...row41,amt:''}]","[{...row41,amt:1.5}]","[row41,row41]","[],{open:{ym:'2026-13',amt:1}}","[],{balls:[{date:'2026-04-31',type:'hong',qty:1}]}"])assert.equal(run('try41('+x+')'),false,x)
});
test('v2.41 verifying a restore checks roster, results, ball prices and inventory even with unchanged counts',()=>{
 const {run}=env();
 run("const b41=checkBackup({...S,bets:[{id:5,a:['a'],b:['b'],bottlePrice:11000}],fund:{tx:[],balls:[{id:'q',date:'2026-01-01',qty:1,type:'nhap'}]}});const st41=b41.state,f41=b41.fund");
 for(const x of ["{...st41,members:st41.members.map(m=>({...m,init:1}))},f41","{...st41,bets:[{...st41.bets[0],bottlePrice:12000}]},f41","{...st41,events:[{id:7}]},f41","st41,{...f41,balls:[]}"])assert.throws(()=>run('compare39(b41,'+x+')'),/không khớp/);
});
test('v2.41 local import of another roster clears isolated simulations and does not mix credentials, RSVP or challenges',()=>{
 const {run}=env();run(`location.protocol='file:';ui.api=false;demoStoreAcc22({a:{status:'active'}});demoSession22='a';chDemoSave24({rev:1,entries:[{id:'r'}],bets:[]});demoDB21=[{}];writeLocal39(checkBackup({...S,team:{name:'Other'},fund:{tx:[]}}))`);
 assert.equal(run("Object.keys(demoLoadAcc22()).length+demoRecords21().length+chDemo24().entries.length"),0);assert.equal(run("demoSession22"),null)
});
test('v2.41 public and private ratings agree for completed and partial results on mixed doubles, singles and 1v2',async()=>{
 const {ratings26}=await import('../netlify/lib/ratings26.mjs');const {run}=env();
 run(`S.events=[{id:1,name:'Open',kind:'mini',status:'live',date:'2026-12-31',scoreV:1,rounds:[{matches:[{pairA:['a','b'],pairB:['c','d'],sa:13,sb:11},{pairA:['a','b'],pairB:['c','d'],sa:4,sb:2}]}]}];S.bets=[{id:2,date:'2026-12-30',type:'don',a:['c'],b:['b'],sa:11,sb:0},{id:3,date:'2026-12-30',type:'c12',a:['a'],b:['c','d'],sa:11,sb:7}]`);
 const web=JSON.parse(run("JSON.stringify(calc())")),api=ratings26(JSON.parse(run('JSON.stringify(S)'))).ratings;
 for(const k of Object.keys(web))for(const f of ['s','d','gp','w','sp','dp'])assert.equal(web[k][f],api[k][f]);
 assert.equal(Object.values(web).reduce((s,m)=>s+m.gp,0),6);assert.equal(Object.values(web).reduce((s,m)=>s+m.w,0),3)
});
test('v2.43 a single calendar export includes all upcoming personal rounds, with optional reminders and safe text',()=>{
 const {run}=env();
 const cal=run(`calendar43({future:[0,1].map(i=>({from:Date.parse('2030-01-01T06:00:00+07:00')+i*3600000,end:Date.parse('2030-01-01T06:15:00+07:00')+i*3600000,calendar:'Giải đôi, vòng '+(i+1),uid:'match'+i,detail:'A\\nB',place:'Sân '+(i+1)}))},15)`);
 assert.equal((cal.match(/BEGIN:VEVENT/g)||[]).length,2);assert.match(cal,/DTSTART:20291231T230000Z/);
 assert.equal((cal.match(/TRIGGER:-PT15M/g)||[]).length,2);assert.ok(cal.includes('A\\nB'));
 assert.ok(!run("calendar43({from:10000,uid:'a',detail:'D',calendar:'T'},0)").includes('VALARM'))
});

test('v2.44 every singles and doubles mark agrees with the team calculator, including practice',async()=>{
 const {run}=env();
 const {ratings26}=await import('../netlify/lib/ratings26.mjs');
 run(`const make44=(id,kind,d)=>({id,name:'Cup '+id,kind,type:'rrH',players:['a','b','c','d'],status:'done',scoreV:2,date:'2026-12-'+String(id).padStart(2,'0'),session:'sang',rounds:[{n:1,matches:[{pairA:d?['a','b']:['a'],pairB:d?['c','d']:['c'],sa:11,sb:4}]}]});
 S.events=Array.from({length:12},(_,i)=>make44(i+1,i===3?'tap':'mini',i%2===1));
 const json44=JSON.stringify(S),profile=model29({member:{id:'a'},teamView:{state:S}})`);
 assert.equal(run('JSON.stringify(S)===json44'),true);
 const data=JSON.parse(run('json44')),points=JSON.parse(run('JSON.stringify(profile.points44)'));
 assert.equal(points.length,12);assert.equal(run('profile.played.length'),11);
 for(const [i,pt] of points.entries()){
  const actual=ratings26({...data,events:data.events.slice(0,i+1)}).ratings.a;
  for(const k of ['s','d'])assert.equal(pt[k],actual[k]);
 }
 assert.equal(run("series44(profile,'d',10).length"),11);
 assert.equal(run("series44(profile,'d',10)[0].value"),points[1].d);
 assert.equal(run("series44(profile,'s',0)[0].value"),2.4);
 assert.equal(run("series44(profile,'s',0).at(-1).value"),run('calc().a.s'));
});
test('v2.44 distinct partners by ID, threshold, tie-break, singles opponents and safe names',()=>{
 const {run}=env();
 run(`const names44={id:'a',names:{a:'Self',b:'Lan',c:'Lan',d:'<b>D</b>',e:'E'}};
 const pair44=(id,w)=>({name:'M',format:'doi',with:[id],op:['e','e'],date:'2026-12-01',win:w,a:w?11:3,b:w?3:11});
 const few44=[pair44('b',true),pair44('c',true),pair44('c',false)];
 const all44=few44.concat(pair44('c',false),...[true,true,false].map(w=>pair44('d',w)),{format:'don',op:['e'],win:true},{format:'mlp',op:['e'],win:true});`);
 assert.equal(run("versus44(few44,names44,'with').top"),undefined);
 assert.match(run("people44(few44,names44,'with')"),/Lan · c/);
 assert.equal(run("versus44(all44,names44,'with').top.id"),'d');
 assert.match(run("people44(all44,names44,'with')"),/&lt;b&gt;/);
 assert.equal(run("versus44(all44,names44,'op').top.n"),8);
 assert.equal(run("versus44([...all44,pair44('c',true),pair44('c',true),pair44('c',true)],names44,'with').top.id"),'c');
});
test('v2.44 current and longest streaks use dated results only, including same-day time order',()=>{
 const {run}=env();
 run(`S.bets=[1,2,3,4,5].map((id,i)=>({id,date:'2026-12-01',note:['18:00','05:30','06:30','07:30','19:00'][i]+' · Sân 2',type:'don',a:['a'],b:['b'],sa:i===0||i===4?4:11,sb:i===0||i===4?11:4}));
 const rows44=model29({member:{id:'a'},teamView:{state:S}}).played`);
 assert.deepEqual(JSON.parse(run("JSON.stringify(run44([{win:true},...rows44]))")),{best:3,current:2,won:false});
 assert.equal(run("runLabel44(run44(rows44.slice(2)))"),'3 thắng');
 assert.equal(run("runLabel44(run44([]))"),'–');
});
test('v2.44 tournament cards group results, support tied ranks, exclude unfinished events',()=>{
 const {run}=env();
 run(`const member44=()=>model29({member:{id:'a'},teamView:{state:S}});
 const empty44=member44();
 S.events=['done','live'].map((status,i)=>({id:i+1,status,name:'Cup '+i,date:'2026-12-01',kind:'giai',type:'rrH',players:['a','b','c','d'],scoreV:2,rounds:[1,2].map(n=>({n,matches:[{pairA:['a','b'],pairB:['c','d'],sa:11,sb:5}]}))}));
 const cards44=cups44(member44().played)`);
 assert.match(run("chart44(empty44,'s',30)"),/Chưa có trận/);
 assert.match(run("cards44"),/Đồng hạng 1\/4/);assert.match(run("cards44"),/2 thắng/);
 assert.doesNotMatch(run('cards44'),/Cup 1/);
 assert.equal(run("cards44.split('data-event29').length"),2);
 run("S.events[0].rounds[0].matches[0].sa=1");
 assert.equal(run("member44().points44.length"),3);
});
test('v2.44 MLP and handicap count once each in form, but only personal MLP games change ratings',()=>{
 const {run}=env();
 run(`S.members.push(...['e','f','g','h'].map(id=>({id,name:id,g:'F',init:2.1})));
 S.bets=[{id:41,date:'2026-01-03',type:'mlp',a:['a','b','e','f'],b:['c','d','g','h'],sa:3,sb:1,g:[[11,3],[7,11],[11,6],[11,8]]},
 {id:42,date:'2026-01-04',type:'c12',a:['c'],b:['a','b'],sa:11,sb:8}];
 const team44=model29({member:{id:'a'},teamView:{state:S}})`);
 assert.equal(run('team44.played.length'),2);
 assert.equal(run('team44.points44.map(p=>p.a).join()'),'7,11');
 assert.equal(run("versus44(team44.played,team44,'with').ordered.length"),0);
 assert.equal(run("versus44(team44.played,team44,'op').ordered.length"),0);
});
test('v2.44 round robin and Series B use team placement, not individual games won',()=>{
 const {run}=env();
 run(`const cup44={id:4,kind:'giai',type:'team',date:'2026-12-01',status:'done',name:'Cup',fmt:'rr',
 teams:[{name:'Red',players:['a','b']},{name:'Blue',players:['c','d']}],
 rounds:[{n:1,tie:[0,1],matches:[{pairA:['a','b'],pairB:['c','d'],sa:11,sb:5}]}]};
 S.events=[cup44];const rank44=()=>model29({member:{id:'a'},teamView:{state:S}}).played[0].rank`);
 assert.equal(run('rank44()'),'Hạng 1 · Đội');
 assert.equal(run("cup44.fmt='rrser';cup44.rounds[0].stage='s2';cup44.rounds[0].ser='B';rank44()"),'Hạng 1 · Đội · Series B');
});

test('v2.45 court splits conserve VND, separate posted cash from dues, and keep last month as-of totals',()=>{
 const {run}=env();
 run(`const court45={id:'s',date:'2026-11-10',amt:100001,cat:'san',type:'chi',who:'Club'};
 const d45={id:'share',source:'s',ids:['a','b','c'],title:'Court <3',date:court45.date,amt:court45.amt,cat:'san45'};
 const pay45={id:'t1',type:'thu',cat:'san45',date:'2026-12-01',memberIds:['a'],who:'A',amt:30000,due45:'share'};
 F=normF({open:{ym:'2026-11',amt:200000},tx:[court45,pay45],dues45:[d45]});
 const stat45=staffBook45();`);
 assert.equal(run('stat45.dues.map(x=>x.amt).join()'),'33334,33334,33333');
 assert.equal(run('stat45.people.get("a").due'),3334);
 assert.equal(run("fCalc('2026-11').close"),99999);
 assert.equal(run("fCalc('2026-12').close"),129999);
 assert.equal(run("sheets45('2026-11')[0].rows[1][6].v"),33334);
 assert.equal(run("sheets45('2026-12')[0].rows[1][6].v"),3334);
 assert.match(run("personal45(wallet45(S,F,'a'))"),/Court &lt;3/);
 assert.equal(run('parseFundJson(JSON.stringify(F)).d.tx[1].due45'),'share');
 assert.equal(run("parseFundJson(JSON.stringify({...F,dues45:[]})).ok"),false);
 assert.equal(run("checkBackup({...S,fund:F}).fund.dues45[0].source"),'s');
 run("location.protocol='file:';ui.api=false;const restore45=checkBackup({...S,fund:F});F=normF(null);writeLocal39(restore45)");
 assert.equal(run("wallet45(S,F,'a').due"),3334)
});
test('v2.45 settled flags without matching cash do not cause a second reminder, targeted payments outrank FIFO',()=>{
 const {run}=env();
 run(`S.bets=[1,2,3].map(id=>({date:'2026-11-0'+id,id,type:'don',a:['a'],b:['b'],sa:11,sb:5,per:2,bottlePrice:10000,paid:id===1}));
 const t45={type:'thu',cat:'keo',amt:20000,date:'2026-11-04',id:'pay',who:'B'};
 F=normF({tx:[]});`);
 assert.equal(run("wallet45(S,F,'b').review"),20000);assert.equal(run("wallet45(S,F,'b').due"),40000);
 run("F.tx=[t45,{...t45,id:'p2',date:'2026-12-01',alloc:[{memberId:'b',betId:'1',amt:20000}]}]");
 assert.equal(run("wallet45(S,F,'b').due"),20000);
 assert.equal(run("staffBook45().dues.map(x=>x.paid).join()"),'20000,20000,0');
 assert.equal(run("ui.kall=true;keoCalc().miss"),20000);
 run("F.tx=[{...t45,date:'2026-10-01'}]");
 assert.equal(run("wallet45(S,F,'b').credit"),20000);
 assert.equal(run("wallet45(S,F,'b').due"),0);
 assert.equal(run("wallet45(S,F,'b').review"),60000)
});
test('v2.45 legacy and stable identities, ambiguous names, shared payments and knockout rules',()=>{
 const {run}=env();
 run(`S.members[1].aliases=['Old B'];S.members[2].name='Same';S.members[3].name='Same';
 S.bets=[{id:1,type:'c12',date:'2026-11-01',a:['b'],b:['a','c'],sa:0,sb:11,per:2,bottlePrice:12000}];
 F=normF({tx:[{id:'p',type:'thu',cat:'keo',whos:['Old B','Same'],amt:20001,date:'2026-11-03'}]})`);
 assert.equal(run("staffBook45().dues[0].amt"),96000);
 assert.equal(run("wallet45(S,F,'b').review"),85999);
 assert.equal(run("wallet45(S,F,'c').paid"),0);
 run("F.tx[0].memberIds=['b','c']");
 assert.equal(run("wallet45(S,F,'b').due"),85999);
 assert.equal(run("wallet45(S,F,'c').credit"),10000);
 assert.equal(run("wallet45(S,F,'d').paid"),0)
});
test('v2.45 concurrent partial receipts for the same fee require manual reconciliation',()=>{
 const {run}=env();
 run(`const f45=normF({dues45:[{id:'q',date:'2026-12-01',ids:['b'],title:'Q',cat:'quy',amt:30000}]});
 const edit45=id=>({...f45,tx:[{id,who:'B',memberIds:['b'],date:'2026-12-01',type:'thu',cat:'quy',amt:10000,due45:'q'}]})`);
 assert.throws(()=>run("fundMerge(f45,edit45('first'),edit45('second'))"),/hai phiếu/);
 assert.equal(run("fundMerge(f45,edit45('first'),f45).tx.length"),1)
});

test('v2.47 next court reflects the current player and time, skips scored and expired matches',()=>{
 const {run}=env();
 run(`
 const self47={id:'a',name:'Test'};
 const match47=(a,b,ct,at,sa=null,sb=null)=>({pairA:[a],pairB:[b],sa,sb,ct,at,du:12});
 S.events=[{id:10,kind:'giai',name:'Cup <Test>',type:'rrH',date:'2099-02-02',slock:true,t0:'06:00',status:'upcoming',players:['a','b','c','d'],rounds:[
 {n:1,matches:[match47('a','b',1,0,11,6)]},{n:2,matches:[match47('c','d',9,12)]},
 {n:3,matches:[match47('a','c',2,20)]},{n:4,matches:[match47('d','a',3,40)]}]}];
 const me47=model29({member:self47,teamView:{state:S}},calc());
 const at47=t=>next47(me47,Date.parse('2099-02-02T06:'+t+':00+07:00'),'2099-02-02');
 `);
 assert.match(run("at47('08').when"),/06:20.*Sân 2/);
 assert.match(run("at47('20').detail"),/Vòng 3 · Đã chốt lịch/);
 assert.equal(run("at47('22').title"),'Đến giờ thi đấu');
 assert.match(run("at47('32').when"),/06:40.*Sân 3/);
 assert.equal(run("at47('57').tab"),'calendar');
 assert.match(run("fixture47(me47)"),/Cup &lt;Test&gt;/);
 assert.equal(run("next47(model29({member:self47,teamView:{state:S,registrations:[{id:10,registration:{finalRoster:'excluded'}}]}},calc()),0,'2099-02-02').tab"),'calendar')
});
test('v2.47 avoid claiming a spot while waiting, respect membership and escape public headings',()=>{
 const {run}=env();
 run(`S.events=['waiting','confirmed'].map((status,i)=>({id:i+1,kind:'mini',type:'rrH',date:'2099-01-01',t0:'05:30',name:'Game '+i,status:'upcoming',players:[],rounds:[]}));
 const data47={member:{id:'a'},teamView:{state:S,registrations:['waiting','confirmed'].map((status,i)=>({id:i+1,registration:{status,position:1}}))}};
 const events47=model29(data47,calc())`);
 assert.equal(run("next47(events47,0,'2098-12-31').name"),'Game 1');
 assert.doesNotMatch(run("fixture47(events47)"),/Game 0/);
 assert.equal(run("next47({timeline:[],schedule:[]},0,'2098-12-31').tab"),'calendar');
 assert.equal(run("ui.role='admin';dash47(calc())"),'');
 assert.equal(run("ui.role='member';member26={id:'a',guest:true};dash47(calc())"),'');
 assert.match(run("banner47(false,{kind:'giai',name:'<b>Cúp</b>',date:'2099-02-02',place:'<img>'},true)"),/&lt;b&gt;Cúp&lt;\/b&gt;/)
});
test('v2.47 overlaps identify both courts and back-to-back slots are not conflicts',()=>{
 const {run}=env();
 run(`const overlap47=(minute)=>{
 const slot=(at,ct)=>({kind:'giai',active:true,name:'Cup',round:'Vòng 1',date:'2099-12-31',at,ct,duration:15,key:'e'+ct});
 return next47({timeline:[slot(390,1),slot(minute,2)],schedule:[]},Date.parse('2099-12-31T06:30:00+07:00'),'2099-12-31')
 }`);
 assert.match(run('overlap47(400).detail'),/Trùng giờ/);
 assert.doesNotMatch(run('overlap47(405).detail'),/Trùng giờ/);
 assert.match(run('overlap47(405).detail'),/Dự kiến/)
});
