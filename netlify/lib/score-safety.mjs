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
    const liveError=checkCourts58(e);if(liveError)return liveError;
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

// Guard concurrent court calls after optimistic merging and before the conditional write.
export function checkCourts58(event){
 const players=new Set(),courts=new Set();
 for(const r of event?.rounds||[])for(const m of r.matches||[]){
  const v=m.live58;
  if(v==null)continue;
  if(event.lock||event.status!=='live'||event.type==='att'||m.lk||event.signupDraft23)return 'Không thể giữ sân cho trận đã khóa hoặc ngoài giờ thi đấu.';
  if(typeof v!=='object'||!Number.isSafeInteger(v.at)||v.at<1||!Number.isInteger(v.a)||!Number.isInteger(v.b)||Math.min(v.a,v.b)<0||Math.max(v.a,v.b)>99||
    typeof v.ct!=='string'||!(/^[1-9]\d?$/.test(v.ct)))return 'Thông tin sân hoặc điểm tạm không hợp lệ.';
  if((m.ct||r.ct)&&String(m.ct||r.ct)!==v.ct)return 'Dừng trận đang đánh trước khi đổi sân.';
  if(m.sa!=null&&m.sb!=null&&m.sa!==m.sb&&((!m.scoreV&&!event.scoreV)||legalScore(m.sa,m.sb,m.scoreTo??event.rule?.to??11,m.scoreBy??event.rule?.by??2)))return 'Trận đã có kết quả không thể tiếp tục giữ sân.';
  if(courts.has(v.ct))return 'Đã có trận trên sân '+v.ct+'.';
  courts.add(v.ct);
  const all=['noi','wc'].includes(m.fmt),db=m.fmt==='db';
  const side=i=>all?event.teams?.[r.tie?.[i]]?.players:db?(i?m.ob:m.oa):(i?m.pairB:m.pairA);
  const a=side(0),b=side(1);
  if(!Array.isArray(a)||!Array.isArray(b)||!a.length||!b.length||(!all&&a.length!==b.length)||(db&&a.length!==4)||[...a,...b].some(i=>!i))return 'Trận đang đánh chưa đủ đội hình.';
  if(!db&&new Set([...a,...b].map(String)).size!==a.length+b.length)return 'VĐV trùng trong đội hình.';
  for(const side of [a,b])for(const k of new Set(side.map(String))){
   if(players.has(k))return 'Một VĐV đang được gọi vào hai trận. Hãy kiểm tra lại sân.';
   players.add(k)
  }
 }
 return ''
}
