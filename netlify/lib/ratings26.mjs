// Mirrors the v2.26 browser rating engine. Return only computed leaderboard fields outside this module.
export function ratings26(S){
const FM={},SO={sang:0,chieu:1,toi:2},stg=r=>r.stage||'group';
const TG=['noi','wc'];
const RCD={k0:0.02,k1:0.01,h:12,pm:6,mg:0.25,sc:0.6,mini:1,giai:1.25,tap:0.5,noi:0.5,wc:0.5};
const RC=()=>{const c={...RCD,...(S.rc||{})};if(!(S.rc&&S.rc.bet!=null&&S.rc.bet!==''))c.bet=c.tap;return c};
const kOf=(n,c)=>c.k0+c.k1*Math.exp(-n/Math.max(1,c.h));
function rEx(rA,rB,sa,sb,c){const pe=1/(1+Math.pow(10,(rB-rA)/c.sc)),tot=sa+sb,sh=tot>0?sa/tot:0.5,ES=0.5+0.6*(pe-0.5);return (1-c.mg)*((sa>sb?1:0)-pe)+c.mg*(sh-ES)}
function betEv(){return (S.bets||[]).filter(b=>b.type!='c12'&&bRes(b)&&b.a&&b.b&&b.a.length&&b.b.length).map(b=>({id:-b.id,name:'Thách đấu',date:b.date,kind:'bet',status:'done',rounds:[{matches:b.type=='mlp'?MLPP.map((q,i)=>({pairA:q.map(k=>b.a[k]),pairB:q.map(k=>b.b[k]),sa:b.g&&b.g[i]?+b.g[i][0]:null,sb:b.g&&b.g[i]?+b.g[i][1]:null})):[{pairA:b.a,pairB:b.b,sa:+b.sa,sb:+b.sb}]}]}))}
const MLPP=[[2,3],[0,1],[0,2],[1,3]],MLPN=['Đôi nữ','Đôi nam','Đôi nam nữ #1','Đôi nam nữ #2'],blank=v=>v===''||v==null;
function calc(ov){bindScores();const RCx=ov||RC(),R=Object.create(null),pm=Math.max(0,+RCx.pm||0);S.members.forEach(m=>R[m.id]={s:m.init,d:m.init,rs:m.init,rd:m.init,i0:m.init,gp:0,w:0,sp:0,sw:0,dp:0,dw:0,h:[]});
 const E=(x,k)=>pm>0?x.i0+(x['r'+k]-x.i0)*x.gp/(x.gp+pm):x['r'+k];
 [...S.events,...betEv()].filter(e=>e.status!=='upcoming').sort((a,b)=>a.date>b.date?1:a.date<b.date?-1:(SO[a.session]||0)-(SO[b.session]||0)||a.id-b.id).forEach(e=>e.rounds.forEach(r=>r.matches.forEach(m=>{
  if(TG.includes(m.fmt)){if(mdone(m)&&e.teams&&r.tie){const A=e.teams[r.tie[0]],B=e.teams[r.tie[1]],ia=A.players.filter(i=>R[i]),ib=B.players.filter(i=>R[i]);
   if(ia.length&&ib.length){const av=t=>t.reduce((x,i)=>x+E(R[i],'d'),0)/t.length,sur=rEx(av(ia),av(ib),m.sa,m.sb,RCx),mu=(RCx[m.fmt]||1)*(RCx[e.kind]||1);
    [[ia,A,B,sur,m.sa,m.sb],[ib,B,A,-sur,m.sb,m.sa]].forEach(([me,T1,T2,sg,a,b])=>me.forEach(i=>{const x=R[i],d0=sg*mu*kOf(x.gp,RCx),e0=E(x,'d');x.rd+=d0;x.gp++;x.w+=a>b;x.h.push({ref:m,e:e.id,en:e.name,date:e.date,dbl:false,with:[],op:[],txt:FM[m.fmt]+' · '+T1.name+' gặp '+T2.name,a,b,win:a>b,d:E(x,'d')-e0})}))}}return}
  if(!mdone(m)||!m.pairA.length||!m.pairB.length)return;const dbl=m.pairA.length==2,k=dbl?'d':'s',all=[...m.pairA,...m.pairB];if(all.some(i=>!R[i]))return;
  const av=t=>t.reduce((x,i)=>x+E(R[i],k),0)/t.length,sur=rEx(av(m.pairA),av(m.pairB),m.sa,m.sb,RCx),mu=(e.kind=='bet'?RCx.bet??RCx.tap:RCx[e.kind])||1;
  [[m.pairA,m.pairB,sur,m.sa,m.sb],[m.pairB,m.pairA,-sur,m.sb,m.sa]].forEach(([me,op,sg,a,b])=>me.forEach(i=>{const x=R[i],d0=sg*mu*kOf(x.gp,RCx),e0=E(x,k);x['r'+k]+=d0;x.gp++;x.w+=a>b;if(dbl){x.dp++;x.dw+=a>b}else{x.sp++;x.sw+=a>b}
   x.h.push({ref:m,e:e.id,en:e.name,date:e.date,dbl,with:me.filter(j=>j!=i),op,a,b,win:a>b,d:E(x,k)-e0})}))})));S.members.forEach(m=>{const x=R[m.id];x.s=E(x,'s');x.d=E(x,'d')});return R}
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
