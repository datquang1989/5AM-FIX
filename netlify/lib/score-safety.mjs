// Mirror v2.19 client score policy. Existing untouched historical results stay compatible.
const V=2;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const stageKey=s=>s==="p3"?"f":s==="s2p"?"s2":s;
const rule=(e,r,m)=>{
  const q={to:11,by:2,wc:11,noi:11,...e.rule,...e.sx?.[stageKey(r.stage||"group")]?.rule};
  return m.fmt==="db"?{to:21,by:2}:m.fmt==="wc"||m.fmt==="noi"?{to:Number(q[m.fmt]),by:0}:{to:Number(q.to),by:Number(q.by)};
};
export function legalScore(a,b,to,by){
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>99||b>99||a===b||!Number.isInteger(to)||to<1)return false;
  const hi=Math.max(a,b),lo=Math.min(a,b);
  return by===2?hi>=to&&hi-lo>=2&&(hi===to||hi-lo===2):hi===to;
}
const roundKey=r=>JSON.stringify([r.n??null,r.stage||"group",r.tie||[],r.cat||"",r.grp??null,r.ser||""]);
const key=m=>JSON.stringify([m.fmt||"",m.pairA||[],m.pairB||[],m.sa??null,m.sb??null]);
const resultKey=e=>JSON.stringify((e.rounds||[]).map(r=>[roundKey(r),(r.matches||[]).map(key)]));
export function prepareScores(next,previous){
  const old=new Map((previous?.events||[]).map(e=>[String(e.id),e]));
  for(const e of next.events||[]){
    const prior=old.get(String(e.id));
    if(prior?.lock&&resultKey(prior)!==resultKey(e))return "Sự kiện đã chốt: mở khóa trước khi sửa kết quả.";
    if(!prior)e.scoreV=V;else if(prior.scoreV)e.scoreV=prior.scoreV;
    const oldRound=new Map((prior?.rounds||[]).map(r=>[roundKey(r),r]));
    for(const r of e.rounds||[]){
      const items=oldRound.get(roundKey(r))?.matches||[];
      for(let i=0;i<r.matches.length;i++){
        const m=r.matches[i],oldM=items.find(x=>key(x)===key(m)),changed=!oldM;
        if(!changed&&oldM?.scoreV){m.scoreV=V;m.scoreTo=oldM.scoreTo;m.scoreBy=oldM.scoreBy}
        if(changed&&(m.sa!=null||m.sb!=null)){
          const q=rule(e,r,m);m.scoreV=V;m.scoreTo=q.to;m.scoreBy=q.by;
          if([m.sa,m.sb].some(v=>v!=null&&(!Number.isInteger(v)||v<0||v>99)))return "Tỷ số phải là số nguyên từ 0 đến 99.";
        }
        // Partially entered scores may be saved safely but are not official. In old locked
        // events, untouched historical values are deliberately retained.
        if((changed||!prior?.lock&&e.lock||!prior?.status||prior.status!=="done"&&e.status==="done")&&(e.scoreV||m.scoreV)&&(e.lock||e.status==="done"||m.lk)&&(m.sa!=null||m.sb!=null)){
          const q=rule(e,r,m);
          if(!legalScore(m.sa,m.sb,q.to,q.by))return "Không thể xác nhận sự kiện có tỷ số chưa hợp lệ.";
        }
      }
    }
  }
  return "";
}
