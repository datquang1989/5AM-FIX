export const integrity60=(()=>{
const TG=['noi','wc'];
const scoreCtx=new WeakMap();
function bindScores(events=[]){for(const e of events||[])for(const r of e.rounds||[])for(const m of r.matches||[])scoreCtx.set(m,{e,r})}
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
function markScore(e,r,m){const q=getMatchRule(e,r,m);m.scoreV=2;m.scoreTo=q.to;m.scoreBy=q.by;scoreCtx.set(m,{e,r})}
const mdone=m=>{const c=scoreCtx.get(m);return checkScore(c?.e,c?.r,m)},mplay=m=>m.sa!=null&&m.sb!=null;
function completeEvent(e){
 if(e.type==='att')return '';
 bindScores([e]);const ms=liveMatches(e);if(!ms.length)return 'Chưa có trận thi đấu.';
 if(e.plan&&e.rounds.length<e.plan.rounds.length)return 'Chưa đủ số lượt theo kế hoạch.';
 if(e.teams&&e.fmt&&e.fmt!=='rr'&&nextStage(e))return 'Chưa hoàn thành vòng đấu tiếp theo.';
 if(ms.some(m=>!mdone(m)))return 'Còn trận chưa có tỷ số hợp lệ.';
 if(ms.some(m=>!TG.includes(m.fmt)&&m.fmt!=='db'&&(!Array.isArray(m.pairA)||!Array.isArray(m.pairB)||!m.pairA.length||m.pairA.length!==m.pairB.length||[...m.pairA,...m.pairB].some(i=>!i)||new Set([...m.pairA,...m.pairB]).size!==m.pairA.length+m.pairB.length)))return 'Còn game chưa đủ đội hình hoặc trùng người.';
 return ''
}
const legNeed=e=>Math.floor((e.legs||1)/2)+1;
function legState(e){const need=legNeed(e),w=[0,0],dead=new Set();e.rounds.forEach((r,i)=>{if((w[0]>=need||w[1]>=need)&&!r.matches.some(m=>m.sa!=null||m.sb!=null)){dead.add(i);return}if(tieOk(r)){const x=tieWin(r);if(x>=0)w[x]++}});return{w,dead,won:w[0]>=need?0:w[1]>=need?1:-1}}
const isDead=(e,r)=>e.legs>1&&legState(e).dead.has(e.rounds.indexOf(r));
const liveMatches=e=>e.rounds.filter(r=>!isDead(e,r)).flatMap(r=>r.matches.filter(m=>actM(r,m)));
function teamSort(e,g){const T=e.teams.map((t,i)=>({i,n:t.name,tw:0,dr:0,tl:0,pt:0,gw:0,gl:0,pf:0}));
 e.rounds.filter(r=>(r.stage||'group')=='group').forEach(r=>{let a=0,b=0;const A=T[r.tie[0]],B=T[r.tie[1]];r.matches.forEach(m=>{if(!mdone(m)||!actM(r,m))return;const dd=m.fmt=='db'?(m.sa>m.sb?1:-1):m.sa-m.sb;A.pf+=dd;B.pf+=-dd;if(m.sa>m.sb){a++;A.gw++;B.gl++}else{b++;B.gw++;A.gl++}});const wn=e.legs>1&&a==b&&tieOk(r)?tieWin(r):a>b?0:b>a?1:-1;if(wn==0){A.tw++;A.pt+=1;B.tl++}else if(wn==1){B.tw++;B.pt+=1;A.tl++}else if(a==b&&!(e.legs>1)&&tieOk(r)){A.dr++;B.dr++;A.pt+=.5;B.pt+=.5}});
 return (g==null?T:T.filter(x=>e.teams[x.i].grp===g)).sort((x,y)=>y.pt-x.pt||y.gw-x.gw||y.pf-x.pf)}
const RL0={sys:'so',to:11,by:2,wc:11,noi:11},RLOF=D=>({...RL0,...((D&&D.rl)||{})}),ruleOf=e=>({...RL0,...(e.rule||{})});
const STG={group:'Vòng bảng',sf:'Bán kết',f:'Chung kết',p3:'Tranh hạng 3-4',r1:'Vòng loại trực tiếp',s2:'Chung kết',s4:'Bán kết',s8:'Tứ kết',s16:'Vòng 1/16',s32:'Vòng 1/32',s2p:'Tranh hạng 3-4'},stg=r=>r.stage||'group';
/* ===== v34: MLP – Dreambreaker chỉ đánh khi 4 game đầu hoà 2-2 ===== */
const dbState=r=>{const nd=r.matches.filter(m=>m.fmt!='db');if(!nd.every(mdone))return 'wait';let a=0,b=0;nd.forEach(m=>m.sa>m.sb?a++:b++);return a==b?'play':'skip'};
const actM=(r,m)=>m.fmt!='db'||dbState(r)=='play';
const gcount=r=>{let a=0,b=0;r.matches.forEach(m=>{if(mdone(m)&&actM(r,m))m.sa>m.sb?a++:b++});return [a,b]};
function tieWin(r){let pa=0,pb=0;r.matches.forEach(m=>{if(mdone(m)&&m.fmt!='db'){pa+=m.sa;pb+=m.sb}});const [a,b]=gcount(r);return a>b?0:b>a?1:pa>pb?0:pb>pa?1:-1}
const tieOk=r=>r.matches.length>0&&r.matches.every(m=>m.fmt=='db'?(dbState(r)=='skip'||(dbState(r)=='play'&&mdone(m))):mdone(m));
function stageDone(e,s){const rs=e.rounds.filter(r=>stg(r)==s);return rs.length>0&&rs.every(r=>tieOk(r)&&(s=='group'||tieWin(r)>=0))}
const bkOrd=n=>{let o=[1,2];while(o.length<n){const m=o.length*2;o=o.flatMap(x=>[x,m+1-x])}return o},
 qnOf=(d,n)=>{const ok=[4,8,16,32].filter(x=>x<=n);return ok.includes(+d.qn)?+d.qn:(ok[ok.length-1]||4)},
 qualList=e=>{const G=e.groups||1,Q=[];Array.from({length:G},(_,g)=>G>1?teamSort(e,g):teamSort(e)).forEach((t,g)=>t.forEach((x,r)=>Q.push({i:x.i,r,g,x})));Q.sort((a,b)=>a.r-b.r||b.x.pt-a.x.pt||b.x.gw-a.x.gw||b.x.pf-a.x.pf);return Q.slice(0,e.qn||4)};
function serFin(e,ser){const f=e.rounds.find(r=>stg(r)=='s2'&&r.ser==ser);if(!f||!tieOk(f)||tieWin(f)<0)return null;const w=tieWin(f),o=[{i:f.tie[w],p:1},{i:f.tie[1-w],p:2}],q=e.rounds.find(r=>stg(r)=='s2p'&&r.ser==ser);if(q&&tieOk(q)&&tieWin(q)>=0){const k=tieWin(q);o.push({i:q.tie[k],p:3},{i:q.tie[1-k],p:4})}return o}
function mkSer(e,s,mk,add){const G=e.groups||1,A=(a,b,st,ser)=>{const r=mk(a,b,st);r.ser=ser;add(r)};
 if(s=='s2'&&(e.qn||4)==4){const Q=qualList(e);if(Q.length>1)A(Q[0].i,Q[1].i,'s2','A');if(Q.length>3)A(Q[2].i,Q[3].i,'s2','B');return}
 if(s=='r1'){const Q=qualList(e),n=Q.length,od=bkOrd(n),ties=[];for(let k=0;k<n;k+=2)ties.push([Q[od[k]-1],Q[od[k+1]-1]]);
  if(G>1)ties.forEach((t,ti)=>{if(t[0].g!=t[1].g)return;for(let tj=0;tj<ties.length;tj++){if(tj==ti)continue;const u=ties[tj];if(t[0].g!=u[1].g&&u[0].g!=t[1].g){const x=t[1];t[1]=u[1];u[1]=x;return}}});
  ties.forEach(t=>add(mk(t[0].i,t[1].i,'r1')));return}
 const m=+s.slice(1),first=!e.rounds.some(r=>r.ser),st='s'+m;
 ['A','B'].forEach(ser=>{let T;if(first){const r1=e.rounds.filter(r=>stg(r)=='r1');T=r1.map(r=>ser=='A'?r.tie[tieWin(r)]:r.tie[1-tieWin(r)])}else T=e.rounds.filter(r=>stg(r)=='s'+(2*m)&&r.ser==ser).map(r=>r.tie[tieWin(r)]);
  for(let k=0;k+1<T.length;k+=2)A(T[k],T[k+1],st,ser)});
 if(m==2&&e.p34)['A','B'].forEach(ser=>{const L=e.rounds.filter(r=>stg(r)=='s4'&&r.ser==ser).map(r=>r.tie[1-tieWin(r)]);if(L.length==2)A(L[0],L[1],'s2p',ser)})}
function nextStage(e){if(!e.teams||!e.fmt||e.fmt=='rr')return '';const has=s=>e.rounds.some(r=>stg(r)==s);
 if(e.fmt=='rrser'){if((e.qn||4)==4)return !has('s2')&&stageDone(e,'group')?'s2':'';if(!has('r1'))return stageDone(e,'group')?'r1':'';const zs=e.rounds.filter(r=>r.ser&&stg(r)!='s2p').map(r=>+stg(r).slice(1));if(!zs.length)return stageDone(e,'r1')?'s'+((e.qn||4)/2):'';const m=Math.min(...zs);return m>2&&stageDone(e,'s'+m)?'s'+(m/2):''}
 if(e.fmt=='rrsf'){if(!has('sf'))return stageDone(e,'group')?'sf':'';return !has('f')&&stageDone(e,'sf')?'f':''}
 return !has('f')&&stageDone(e,'group')?'f':''}
const sxKey=st=>st=='p3'?'f':st=='s2p'?'s2':st,sxOf=(e,st)=>(e.sx||{})[sxKey(st)]||null,gamesOf=(e,st)=>{const x=sxOf(e,st);return x&&x.games&&x.games.length?x.games:e.games},
 stRule=(e,st)=>{const x=sxOf(e,st);return x&&x.rule?{...ruleOf(e),...x.rule}:null};
function mkStage(e,s){const mk=(a,b,st)=>({n:0,stage:st,tie:[a,b],byes:[],matches:[]}),add=r=>{r.n=e.rounds.length+1;e.rounds.push(r)},T=teamSort(e),GG=e.groups>1,gs=GG?Array.from({length:e.groups},(_,g)=>teamSort(e,g)):null,cmp=(x,y)=>y.pt-x.pt||y.gw-x.gw||y.pf-x.pf;
 if(e.fmt=='rrser'){mkSer(e,s,mk,add);return}
 if(s=='sf'){if(!GG){add(mk(T[0].i,T[3].i,'sf'));add(mk(T[1].i,T[2].i,'sf'))}
  else if(e.groups==2){add(mk(gs[0][0].i,gs[1][1].i,'sf'));add(mk(gs[1][0].i,gs[0][1].i,'sf'))}
  else{const W=gs.map(x=>x[0]).sort(cmp);if(e.groups==3)W.push(gs.map(x=>x[1]).sort(cmp)[0]);let a=[W[0],W[3]],b=[W[1],W[2]];if(e.teams[W[0].i].grp===e.teams[W[3].i].grp){a=[W[0],W[2]];b=[W[1],W[3]]}add(mk(a[0].i,a[1].i,'sf'));add(mk(b[0].i,b[1].i,'sf'))}}
 else{let w,l;if(e.fmt=='rrsf'){const sf=e.rounds.filter(r=>stg(r)=='sf');w=sf.map(r=>r.tie[tieWin(r)]);l=sf.map(r=>r.tie[1-tieWin(r)])}else if(GG){w=[gs[0][0].i,gs[1][0].i];l=[gs[0][1]&&gs[0][1].i,gs[1][1]&&gs[1][1].i]}else{w=[T[0].i,T[1].i];l=[T[2]&&T[2].i,T[3]&&T[3].i]}
  add(mk(w[0],w[1],'f'));if(e.p34&&l[0]!=null&&l[1]!=null)add(mk(l[0],l[1],'p3'))}}

// v2.60. Pure operations. Review a separate copy and commit it only after confirmation.
const copy=x=>JSON.parse(JSON.stringify(x)),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const stageLabel=r=>(STG[stg(r)]||'Vòng đấu')+(r.ser?' · Series '+r.ser:'');
const name=(e,i)=>e.teams[i]?.name||'Đội '+(i+1);
const tieLabel=(e,t)=>t.map(i=>name(e,i)).join(' gặp ');
const knockout=e=>!!(e.teams?.length&&['rrf','rrsf','rrser'].includes(e.fmt));
const active=m=>!!(m.lk||m.live58||m.finish58||m.sa!=null||m.sb!=null);
const protectedScore=(e,r,m)=>!!(m.lk||m.finish58||m.sa!=null&&m.sb!=null&&(
 e.status==='done'||e.rounds.some(t=>stg(t)!=='group'&&sxKey(stg(t))!==sxKey(stg(r))&&e.rounds.indexOf(t)>e.rounds.indexOf(r))||
 r.matches.some(t=>t.fmt==='db'&&t!==m&&active(t))));
function draw(e){
 const changes=[],blocks=[],fail=error=>({error,changes,blocks});
 if(!knockout(e))return {changes,blocks};
 bindScores([e]);
 if(e.fmt==='rrser'&&![4,8,16,32].includes(+(e.qn||4)))return fail('Số đội vào nhánh chưa hợp lệ.');
 if(e.rounds.some(r=>!r.tie||r.tie.length!==2||r.tie[0]===r.tie[1]||r.tie.some(i=>!e.teams[i])))return fail('Có lượt chưa xác định đúng hai đội.');
 const past={...e,rounds:e.rounds.filter(r=>stg(r)==='group')};
 const stages=[...new Set(e.rounds.filter(r=>stg(r)!=='group').map(r=>sxKey(stg(r))))];
 for(const key of stages){
  if(nextStage(past)!==key)return fail('Chưa đủ kết quả xác định đội vào '+(STG[key]||key)+'. Kiểm tra vòng trước.');
  const actual=e.rounds.filter(r=>sxKey(stg(r))===key),start=past.rounds.length;
  mkStage(past,key);
  const expected=past.rounds.splice(start);
  if(actual.length!==expected.length)return fail('Thiếu hoặc thừa lượt tại '+STG[key]+'.');
  for(const r of actual){
   const j=expected.findIndex(t=>stg(t)===stg(r)&&t.ser===r.ser);
   if(j<0||!r.matches.length)return fail('Cấu trúc '+stageLabel(r)+' chưa hợp lệ.');
   const t=expected.splice(j,1)[0],old=r.tie;
   if(t.tie.some(i=>!e.teams[i]))return fail('Thiếu đội vào '+stageLabel(r)+'.');
   const stale=r.matches.some(m=>[0,1].some(k=>{
    const ids=e.teams[t.tie[k]].players,side=k?m.pairB:m.pairA;
    return e.pairMode?!equal(side,ids):side.some(x=>x&&!ids.includes(x))
   }));
   if(!equal(old,t.tie)||stale){
    const label=stageLabel(r)+' · lượt '+r.n;
    changes.push({label,before:tieLabel(e,old),after:tieLabel(e,t.tie),reset:!e.pairMode});
    if(r.matches.some(active)){
     blocks.push(label+(r.matches.some(m=>m.live58)?' đang đánh':' đã ghi điểm hoặc khóa'));
    }else{
     for(const m of r.matches)for(const k of [0,1]){
      const ids=e.teams[t.tie[k]].players,prop=k?'pairB':'pairA';
      if(e.pairMode)m[prop]=[...ids];
      else if(old[k]!==t.tie[k]||m[prop].some(x=>x&&!ids.includes(x))){
       m[prop]=m[prop].map(()=>'');delete m[k?'ob':'oa']
      }
     }
     r.tie=t.tie
    }
   }
   past.rounds.push(r)
  }
  if(blocks.length)return fail('Không thể tự đổi đội. '+blocks.join(' • ')+'. Dừng để ban tổ chức đối chiếu biên bản. Chưa thay đổi dữ liệu.')
 }
 return {changes,blocks}
}
function review(event){
 try{
  const e=copy(event),p=draw(e);
  if(p.error)return p.error;
  if(p.changes.length)return 'Sai đội hình ở '+p.changes.map(x=>x.label).join(', ')+'. Vào Kết quả để đối chiếu nhánh.';
  return ''
 }catch{return 'Không thể đối chiếu nhánh. Kiểm tra cấu trúc giải và đội hình.'}
}
function finish(e){
 if(e.type==='att')return '';
 bindScores([e]);
 const fail=review(e);if(fail)return fail;
 if(e.rounds.some(r=>r.matches.some(m=>m.live58)))return 'Còn trận đang giữ sân.';
 if(e.rounds.some(r=>r.matches.some(m=>m.fmt==='db'&&!actM(r,m)&&active(m))))return 'Dreambreaker không còn hợp lệ. Cần đối chiếu kết quả.';
 for(const r of e.rounds){
  if(isDead(e,r)||!r.tie||!e.teams)continue;
  const [left,right]=r.tie.map(i=>e.teams[i]?.players);
  if(!left?.length||!right?.length||left.some(id=>right.includes(id)))return 'Đội hình trùng hoặc thiếu VĐV ở lượt '+r.n+'.';
  for(const m of r.matches){
   if(!actM(r,m)||TG.includes(m.fmt))continue;
   const [a,b]=m.fmt==='db'?[m.oa,m.ob]:[m.pairA,m.pairB];
   if(!a?.length||!b?.length||m.fmt==='db'&&(a.length!==4||b.length!==4)||a.some(id=>!left.includes(id))||b.some(id=>!right.includes(id)))return 'Kiểm tra VĐV của từng bên ở lượt '+r.n+'.';
  }
 }
 if(knockout(e)&&(!e.rounds.some(r=>stg(r)===(e.fmt==='rrser'?'s2':'f'))||e.rounds.some(r=>stg(r)!=='group'&&(!tieOk(r)||tieWin(r)<0))))return 'Chưa xác định được đội thắng ở vòng loại trực tiếp hoặc chung kết.';
 return completeEvent(e)
}
function amend(original,op,actor,at){
 try{
  if(!original||original.lock||original.signupDraft23||!['live','done'].includes(original.status)||original.type==='att')return {error:'Sự kiện chưa mở hoặc đã khóa.'};
  const e=copy(original),repair=op.repair===true;
  bindScores([e]);
  const row={at,actor,reason:String(op.reason||'').trim().slice(0,240),label:'Đối chiếu nhánh'};
  if(!repair){
   const {ri,mi,a,b}=op,r=e.rounds[ri],m=r?.matches?.[mi];
   if(!Number.isInteger(ri)||!Number.isInteger(mi)||!m||!actM(r,m)||m.live58||m.sa==null||m.sb==null)return {error:'Trận không thể hiệu chỉnh.'};
   const q=getMatchRule(e,r,m);
   if(!legalScore(a,b,q.to,q.by))return {error:'Tỷ số phải đúng luật chạm '+q.to+(q.by===2?', cách 2 điểm.':'.')};
   if(a===m.sa&&b===m.sb)return {error:'Hãy nhập tỷ số mới.'};
   Object.assign(row,{ri,mi,label:stageLabel(r)+' · lượt '+(r.n||ri+1)+' · trận '+(mi+1),before:[m.sa,m.sb],after:[a,b]});
   markScore(e,r,m);m.sa=a;m.sb=b;m.lk=1;
   if(r.matches.some(x=>x.fmt==='db'&&!actM(r,x)&&active(x)))return {error:'Thay đổi làm mất điều kiện thi đấu Dreambreaker đã bắt đầu hoặc có điểm. Cần đối chiếu biên bản.'};
   if(e.legs>1){
    const scoredPast=t=>{let a=0,b=0;for(const u of t.rounds){if(Math.max(a,b)>=legNeed(t)&&u.matches.some(active))return true;if(tieOk(u)){if(tieWin(u)===0)a++;if(tieWin(u)===1)b++}}return false};
    if(scoredPast(e))return {error:'Kết quả mới làm thay đổi số lượt cần đấu trong khi lượt sau đã bắt đầu.'}
   }
  }
  const p=draw(e);if(p.error)return p;
  if(repair&&!p.changes.length)return {error:'Các nhánh đã khớp.'};
  if(e.status==='done'){const err=finish(e);if(err)return {error:err+' Hãy mở lại sự kiện trước khi xử lý.'}}
  row.changes=p.changes;
  e.trail60=[row,...(Array.isArray(original.trail60)?original.trail60:[])];
  return {e,row,changes:p.changes}
 }catch{return {error:'Chưa thể xác định nhánh. Kiểm tra đội hình và cấu trúc các vòng.'}}
}
function scan61(e){
 bindScores([e]);
 return (r,m)=>({ok:!isDead(e,r)&&actM(r,m),done:mdone(m),q:getMatchRule(e,r,m)})
}
return {amend,review,finish,protectedScore,scan61}
})();


// The normal state endpoint cannot rewrite protected scores or the audit trail.
export function guard60(next,cur){
 const map=new Map((cur?.events||[]).map(e=>[String(e.id),e]));
 for(const e of next.events){
  const prev=map.get(String(e.id));
  if(prev?.refLog61)e.refLog61=prev.refLog61;else delete e.refLog61;
  if(prev?.trail60)e.trail60=prev.trail60;else delete e.trail60;
  const close=e.lock&&!prev?.lock||e.status==='done'&&prev?.status!=='done';
  if(close&&e.type!=='att'&&(e.kind!=='tap'||e.rounds.length)){
   const why=integrity60.finish(e);if(why)return why
  }
  if(prev&&JSON.stringify(prev.rounds)===JSON.stringify(e.rounds)&&JSON.stringify([prev.teams,prev.fmt,prev.groups,prev.qn,prev.legs,prev.p34])===JSON.stringify([e.teams,e.fmt,e.groups,e.qn,e.legs,e.p34]))continue;
  if(prev)for(const [i,r] of prev.rounds.entries())for(const [j,m] of r.matches.entries()){
   const t=e.rounds[i],n=t?.matches?.[j];
   const scores=x=>[x.sa,x.sb,x.pairA,x.pairB,x.fmt];
   if(integrity60.protectedScore(prev,r,m)&&(!n||m.lk&&!n.lk||
     JSON.stringify([r.tie,...scores(m)])!==JSON.stringify([t.tie,...scores(n)])))return 'Kết quả đã được bảo vệ. Mở Kết quả → Sửa tỷ số để đối chiếu và ghi lý do.';
   if(m.live58&&(!n||JSON.stringify([r.tie,m.pairA,m.pairB])!==JSON.stringify([t.tie,n.pairA,n.pairB])))return 'Dừng trận trước khi thay đổi đội hình.'
  }
  const err=integrity60.review(e);if(err)return err
 }
 return ''
}
