// Also bundled inline for the offline fund screen. All amounts are integer VND.
export const labels45={keo:'Tiền kèo',san45:'Tiền sân',quy:'Quỹ hội',phi45:'Phí khác',taitro:'Tài trợ',thukhac:'Thu khác'};
const day45=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const code45=x=>typeof x==='string'&&x.length>0&&x.length<=60&&x.trim()===x;
export function check45(ds,tx){
 if(!Array.isArray(ds)||ds.length>5000)return false;
 const ids=new Map(),sources=new Map(tx.map(t=>[String(t.id),t])),used=new Set(),issued=new Set();
 for(const d of ds){
  if(!d||!code45(d.id)||ids.has(d.id)||!day45(d.date)||!['quy','san45','phi45'].includes(d.cat)||
    typeof d.title!=='string'||!d.title.trim()||d.title.length>80||!Array.isArray(d.ids)||!d.ids.length||d.ids.length>500||
    !d.ids.every(code45)||new Set(d.ids).size!==d.ids.length||!Number.isSafeInteger(d.amt)||d.amt<d.ids.length||d.amt>1e11)return false;
  if(d.source){
   const t=sources.get(d.source);
   if(used.has(d.source)||d.cat!=='san45'||!t||t.type!=='chi'||t.cat!=='san'||t.amt!==d.amt)return false;
   used.add(d.source)
  }
  for(const id of d.ids){
   const tag=JSON.stringify([id,d.date,d.cat,d.title.trim().toLowerCase()]);
   if(issued.has(tag))return false;issued.add(tag)
  }
  ids.set(d.id,d);
 }
 const paid=new Map();
 for(const t of tx)if(t.due45!=null){
  const d=ids.get(t.due45),id=t.memberIds?.[0];
  if(!d||t.type!=='thu'||t.cat!==d.cat||t.memberIds?.length!==1||!d.ids.includes(id)||t.whos?.length>1||!t.who||t.date<d.date)return false;
  const key=JSON.stringify([d.id,id]),sum=(paid.get(key)||0)+t.amt;
  if(sum>split45(d.amt,d.ids.length,d.ids.indexOf(id)))return false;
  paid.set(key,sum)
 }
 return true
}
const split45=(n,k,i)=>Math.floor(n/k)+(i<n%k?1:0);
const by45=(a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id);
export function book45(s,f={},end='9999-12-31'){
 const people=new Map(),aliases=new Map(),alerts=[],dues=[],receipts=[],unknown=new Map(),members=s.members||[];
 const norm=n=>String(n||'').trim().toLowerCase();
 const flag=(date,title,amt,who='',ref='')=>alerts.push({date,title,amt,who,ref});
 for(const m of members){
  const id=String(m.id);
  people.set(id,{id,name:m.name,dues:[],receipts:[],due:0,review:0,paid:0,credit:0});
  for(const name of [m.name,...(m.aliases||[])]){
   const key=norm(name);if(!key)continue;
   if(!aliases.has(key))aliases.set(key,new Set());
   aliases.get(key).add(id)
  }
 }
 const charge=(id,cat,date,amt,key,title,closed=false)=>{
  const p=people.get(String(id));
  if(!p||!Number.isSafeInteger(amt)||amt<=0){flag(date,'Kiểm tra người hoặc mức thu',amt,String(id));return}
  const row={id:String(key),mid:p.id,cat,date,amt,title,closed,paid:0};
  p.dues.push(row);dues.push(row)
 };
 for(const b of s.bets||[]){
  if(b.sa==null||b.sb==null||b.sa===''||b.sb===''||b.date>end)continue;
  const a=+b.sa,c=+b.sb;
  if(![a,c].every(n=>Number.isInteger(n)&&n>=0&&n<=99)||a===c)continue;
  if(!day45(b.date)){flag('','Kèo có tỷ số chưa xác định ngày',0);continue}
  const side=(a>c?b.b:b.a)||[],count=(+b.per||2)*(Math.min(a,c)===0?2:1)*(b.type==='c12'&&side.length===1?2:1);
  const price=+b.bottlePrice>0?+b.bottlePrice:+f.legacyBottlePrice||+f.bottlePrice||10000;
  for(const id of new Set(side.map(String)))charge(id,'keo',b.date,count*price,b.id,'Kèo '+({don:'đơn',doi:'đôi',mlp:'MLP',c12:'1 chấp 2'}[b.type]||'thách đấu')+' · '+count+' chai',!!b.paid)
 }
 for(const d of f.dues45||[])if(d.date<=end)d.ids.forEach((id,i)=>charge(id,d.cat,d.date,split45(d.amt,d.ids.length,i),d.id,d.title));
 for(const p of people.values())p.dues.sort(by45);
 const income=(f.tx||[]).filter(t=>t.type==='thu'&&t.date<=end).sort((a,b)=>a.date.localeCompare(b.date)||(a.ts||0)-(b.ts||0));
 for(const t of income){
  const names=(t.whos?.length?t.whos:[t.who]).map(v=>String(v||'').trim()).filter(Boolean);
  const relevant=['keo','quy','san45','phi45'].includes(t.cat);
  if(!names.length&&relevant){flag(t.date,'Phiếu thu thiếu người nộp',t.amt,'',t.id);unknown.set(t.cat,t.date)}
  names.forEach((n,i)=>{
   const matches=aliases.get(norm(n)),id=String(t.memberIds?.[i]||(matches?.size===1?[...matches][0]:''));
   const amt=split45(t.amt,names.length,i),p=people.get(id);
   if(!p){
    if(relevant){flag(t.date,'Chưa nhận diện người nộp',amt,n,t.id);unknown.set(t.cat,t.date)}
    return
   }
   const cat=t.cat,targets=cat==='keo'?(t.alloc||[]).filter(x=>String(x.memberId)===id).map(x=>[String(x.betId),x.amt]):t.due45?[[t.due45,amt]]:[];
   const pay={mid:id,date:t.date,cat,amt,ref:t.id,left:amt,targets,links:[]};
   p.receipts.push(pay);receipts.push(pay);p.paid+=amt
  })
 }
 const apply=(r,o,limit)=>{
  const n=Math.min(r.left,o.amt-o.paid,limit);if(!(n>0))return;
  o.paid+=n;r.left-=n;r.links.push({id:o.id,title:o.title,date:o.date,amt:n})
 };
 // Reserve specifically addressed payments first. Ordinary receipts settle oldest eligible items once.
 for(const r of receipts)for(const [key,amt] of r.targets){
  const row=people.get(r.mid).dues.find(d=>d.cat===r.cat&&d.id===key);
  if(row)apply(r,row,amt);
  else flag(r.date,'Phiếu thu trỏ đến khoản không còn tồn tại',amt,people.get(r.mid).name,r.ref)
 }
 for(const r of receipts){
  const p=people.get(r.mid);
  if(!r.targets.length||r.cat==='keo'&&r.targets.reduce((n,x)=>n+x[1],0)<r.amt)for(const o of p.dues){
   if(!r.left||o.date>r.date)break;
   if(o.cat===r.cat)apply(r,o,r.left)
  }
  if(r.left&&(['keo','san45','phi45'].includes(r.cat)||p.dues.some(o=>o.cat===r.cat&&o.date<=r.date))){
   p.credit+=r.left;flag(r.date,'Tiền thu chưa phân bổ · '+labels45[r.cat],r.left,p.name,r.ref)
  }
 }
 for(const o of dues){
  const p=people.get(o.mid);o.left=o.amt-o.paid;
  o.reason=o.left?(o.closed?'Kèo đã báo nộp, thiếu phiếu khớp':unknown.get(o.cat)>=o.date?'Còn phiếu chưa rõ người nộp':p.receipts.some(r=>r.cat===o.cat&&r.left&&(o.cat!=='quy'||r.date>=o.date))?'Có tiền chưa phân bổ':''):'';
  if(o.reason){p.review+=o.left;flag(o.date,o.reason,o.left,p.name)}
  else p.due+=o.left
 }
 return {people,dues,receipts,alerts}
}
export function wallet45(s,f,id){
 const p=book45(s,f||{}).people.get(String(id));if(!p)return null;
 // No free text from receipts, other participants, ledger or staff reconciliation data.
 return {due:p.due,review:p.review,credit:p.credit,paid:p.paid,
  dues:p.dues.slice().reverse().map(({title,date,cat,paid,amt,left,reason})=>({title,date,cat,paid,amt,left,reason})),
  receipts:p.receipts.slice().reverse().map(({date,cat,amt,links})=>({date,cat,amt,links:links.map(({date,title,amt})=>({date,title,amt}))}))}
}
