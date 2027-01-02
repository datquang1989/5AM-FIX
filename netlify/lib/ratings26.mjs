// Mirrors the v2.64 browser rating engine. Return only computed leaderboard fields outside this module.
export function ratings26(S){
const FM={},SO={sang:0,chieu:1,toi:2},stg=r=>r.stage||'group';
const TG=['noi','wc'];
const RCD={k0:0.02,k1:0.01,h:12,pm:6,mg:0.25,sc:0.6,mini:1,giai:1.25,tap:0.5,noi:0.5,wc:0.5};
const RC=()=>{const c={...RCD,...(S.rc||{})};if(!(S.rc&&S.rc.bet!=null&&S.rc.bet!==''))c.bet=c.tap;return c};
const kOf=(n,c)=>c.k0+c.k1*Math.exp(-n/Math.max(1,c.h));
function rEx(rA,rB,sa,sb,c){const pe=1/(1+Math.pow(10,(rB-rA)/c.sc)),tot=sa+sb,sh=tot>0?sa/tot:0.5,ES=0.5+0.6*(pe-0.5);return (1-c.mg)*((sa>sb?1:0)-pe)+c.mg*(sh-ES)}
function betEv(){return (S.bets||[]).filter(b=>b.type!='c12'&&bRes(b)&&b.a&&b.b&&b.a.length&&b.b.length).map(b=>({id:-b.id,name:'Thách đấu',date:b.date,kind:'bet',status:'done',rounds:[{matches:b.type=='mlp'?MLPP.map((q,i)=>({pairA:q.map(k=>b.a[k]),pairB:q.map(k=>b.b[k]),sa:b.g&&b.g[i]?+b.g[i][0]:null,sb:b.g&&b.g[i]?+b.g[i][1]:null})):[{pairA:b.a,pairB:b.b,sa:+b.sa,sb:+b.sb}]}]}))}
const MLPP=[[2,3],[0,1],[0,2],[1,3]],MLPN=['Đôi nữ','Đôi nam','Đôi nam nữ #1','Đôi nam nữ #2'],blank=v=>v===''||v==null;
function calc(ov,trace44,events60=S.events){
 bindScores(events60);
 const c=ov||RC(),split=c.model64==='split64',R=Object.create(null),pm=Math.max(0,+c.pm||0),seen=new Set();
 S.members.forEach(m=>R[m.id]={s:m.init,d:m.init,rs:m.init,rd:m.init,i0:m.init,gp:0,w:0,sp:0,sw:0,dp:0,dw:0,h:[]});
 const E=(x,k)=>!split&&pm>0?x.i0+(x['r'+k]-x.i0)*x.gp/(x.gp+pm):x['r'+k];
 const count=(x,k)=>k==='s'?x.sp:x.gp-x.sp;
 const wt=v=>split?(v??1):(v||1);
 [...events60,...betEv()].filter(e=>e.status!=='upcoming').sort((a,b)=>a.date>b.date?1:a.date<b.date?-1:(SO[a.session]||0)-(SO[b.session]||0)||a.id-b.id).forEach(e=>e.rounds.forEach(r=>r.matches.forEach(m=>{
  if(!mdone(m))return;
  const team=TG.includes(m.fmt),ta=team&&e.teams?.[r.tie?.[0]],tb=team&&e.teams?.[r.tie?.[1]];
  let A=team?ta?.players:m.pairA,B=team?tb?.players:m.pairB;
  if(!A?.length||!B?.length)return;
  if(team&&!split){A=A.filter(i=>R[i]);B=B.filter(i=>R[i]);if(!A.length||!B.length)return}
  const all=[...A,...B];if(all.some(i=>!R[i]))return;
  const valid=new Set(all.map(String)).size===all.length&&(team||([1,2].includes(A.length)&&A.length===B.length))&&integerScore(m.sa,m.sb);
  if(split&&!valid)return;
  const dbl=!team&&A.length===2,k=team||dbl?'d':'s',avg=(ids,fn)=>ids.reduce((v,i)=>v+fn(R[i]),0)/ids.length;
  // Freeze both lineups before updating either side.
  const a0=avg(A,x=>E(x,k)),b0=avg(B,x=>E(x,k)),sur=rEx(a0,b0,m.sa,m.sb,c);
  const mu=team?wt(c[m.fmt])*wt(c[e.kind]):wt(e.kind=='bet'?c.bet??c.tap:c[e.kind]);
  if(split&&mu===0)return;
  const track=split||trace44?.id!=null,prob=track?1/(1+Math.pow(10,(b0-a0)/c.sc)):0;
  const exp=track?Math.min(avg(A,x=>count(x,k)),avg(B,x=>count(x,k))):0;
  const evidence=split?.75+.25*Math.min(1,exp/12):1;
  let repeat=1;
  if(split&&e.date){
   const key=JSON.stringify([e.date,k,[A,B].map(t=>JSON.stringify(t.map(String).sort())).sort()]);
   if(seen.has(key))repeat=.5;else seen.add(key)
  }
  if(dbl&&valid&&trace44?.pairs64)trace44.pairs64.push({ids:all.map(String),y:Number(m.sa>m.sb)-prob});
  [[A,B,sur,m.sa,m.sb,a0,b0,prob,ta,tb],[B,A,-sur,m.sb,m.sa,b0,a0,1-prob,tb,ta]].forEach(([me,op,sg,a,b,own,opp,p,T,U])=>me.forEach(i=>{
   const x=R[i],n=split?count(x,k):x.gp,K=kOf(n,c),shrink=split?(n+1)/(n+1+pm):1;
   const d0=sg*mu*K*shrink*evidence*repeat,e0=E(x,k),mine=trace44?.id===String(i);
   const v=mine?{team,valid,own,opp,p,n,K,mu,sg,shrink,evidence,repeat,exp,d0,before:e0,partners:me.filter(j=>j!=i),op:[...op],teams:team?[T.name,U.name]:null}:null;
   x['r'+k]+=d0;x.gp++;x.w+=a>b;
   if(!team){if(dbl){x.dp++;x.dw+=a>b}else{x.sp++;x.sw+=a>b}}
   x.h.push({ref:m,e:e.id,en:e.name,date:e.date,dbl,with:team?[]:me.filter(j=>j!=i),op:team?[]:op,...(team?{txt:FM[m.fmt]+' · '+T.name+' gặp '+U.name}:{}),a,b,win:a>b,d:E(x,k)-e0});
   if(trace44?.all52||mine){
    const pt={s:E(x,'s'),d:E(x,'d'),label:e.name,date:e.date,mode:k,a,b};
    if(trace44.all52)trace44.all52[String(i)].push(pt);
    if(mine)trace44.points.push({...pt,v64:v})
   }
  }))
 })));
 S.members.forEach(m=>{const x=R[m.id];x.s=E(x,'s');x.d=E(x,'d')});return R
}

const scoreCtx=new WeakMap();
function bindScores(events=S.events){for(const e of events||[])for(const r of e.rounds||[])for(const m of r.matches||[])scoreCtx.set(m,{e,r})}
const integerScore=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<=99&&b<=99&&a!==b;
const legalScore=(a,b,to,by)=>{if(!integerScore(a,b)||!Number.isInteger(to)||to<1)return false;const hi=Math.max(a,b),lo=Math.min(a,b);return by===2?hi>=to&&hi-lo>=2&&(hi===to||hi-lo===2):hi===to};
function getMatchRule(e,r,m){
 const ru={...ruleOf(e),...(stRule(e,stg(r))||{})};
 return m.fmt==='db'?{to:21,by:2}:TG.includes(m.fmt)?{to:+ru[m.fmt],by:0}:{to:+ru.to,by:+ru.by}
}
function checkScore(e,r,m,strict=false){
 if(m.sa==null||m.sb==null||m.sa===m.sb)return false;
 if(!strict&&!e?.scoreV&&!m.scoreV)return true;
 const q=e&&r?getMatchRule(e,r,m):m.scoreV?{to:m.scoreTo,by:m.scoreBy}:null;
 return !!q&&legalScore(m.sa,m.sb,q.to,q.by)
}
const mdone=m=>{const c=scoreCtx.get(m);return checkScore(c?.e,c?.r,m)},mplay=m=>m.sa!=null&&m.sb!=null;
const RL0={sys:'so',to:11,by:2,wc:11,noi:11},RLOF=D=>({...RL0,...((D&&D.rl)||{})}),ruleOf=e=>({...RL0,...(e.rule||{})});
const sxKey=st=>st=='p3'?'f':st=='s2p'?'s2':st,sxOf=(e,st)=>(e.sx||{})[sxKey(st)]||null,gamesOf=(e,st)=>{const x=sxOf(e,st);return x&&x.games&&x.games.length?x.games:e.games},
 stRule=(e,st)=>{const x=sxOf(e,st);return x&&x.rule?{...ruleOf(e),...x.rule}:null};
function bRes(b){if(b.sa==null||b.sb==null||b.sa===''||b.sb===''||!integerScore(+b.sa,+b.sb))return null;const sa=+b.sa,sb=+b.sb,aw=sa>sb,W=aw?b.a:b.b,L=aw?b.b:b.a,ws=aw?sa:sb,ls=aw?sb:sa,sh=ls==0,solo=b.type=='c12'&&L.length==1,per=(+b.per||2)*(sh?2:1)*(solo?2:1);return{W,L,ws,ls,sh,solo,per,total:per*L.length}}
return {ratings:calc(),complete:mdone};
}
