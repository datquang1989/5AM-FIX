import {getStore} from '@netlify/blobs';
import {readRecord,writeRecord} from './safe-store.mjs';

// A changed result, roster or schedule needs fresh attestations. Never write to state or fund.
const stamp=m=>JSON.stringify([String(m.id),m.type,m.date||'',m.challengeSession24||'',m.a.map(String),m.b.map(String),+m.sa,+m.sb,m.g||[],m.db||[]]);
const score=x=>x!==null&&x!==''&&Number.isInteger(+x)&&+x>=0&&+x<=99;
const done=m=>m&&score(m.sa)&&score(m.sb)&&+m.sa!==+m.sb&&m.a?.length&&m.b?.length;
const same=(l,r)=>JSON.stringify(l.map(String).sort())===JSON.stringify(r.map(String).sort());
export function versus52(s,hub,id){
 const matches=(s.bets||[]).filter(done);
 for(const r of [...hub.mine,...hub.board]){
  const ally=r.b?.length?r.b:hub.board.find(x=>x.owner===id&&x.id!==r.id&&x.type===r.type&&x.date===r.date&&x.session===r.session)?.a;
  if(!ally?.length||!r.a?.length)continue;
  let w=0,l=0;
  for(const m of matches){
   if(m.type!==r.type)continue;
   const left=same(r.a,m.a)&&same(ally,m.b);
   if(!left&&!(same(r.a,m.b)&&same(ally,m.a)))continue;
   if(left===(+m.sa>+m.sb))w++;else l++
  }
  r.series52={w,l}
 }
}

function view(m,votes){
 const side=team=>votes.some(v=>team.includes(v.id)&&v.vote==='dispute')?'dispute':votes.some(v=>team.includes(v.id)&&v.vote==='ok')?'ok':'waiting';
 const left=side(m.a.map(String)),right=side(m.b.map(String));
 return {left,right,votes,confirmed:left==='ok'&&right==='ok'}
}
export async function review52(s,b,{id,staff}){
 const headers={'cache-control':'no-store'};
 const fail=(error,status=409)=>Response.json({error},{status,headers});
 const epoch=String(s._accountEpoch22||'initial'),matches=s.bets||[];
 const allowed=m=>staff?(staff.admin||staff.hid&&staff.hid===m.own):id&&[...m.a,...m.b].map(String).includes(id)&&id===b.expected34;
 const store=getStore({name:'p5am-reviews52',consistency:'strong'}),key='results';
 const list=data=>data?.epoch===epoch?data.rows:[];
 try{
  if(b.action==='summary52'){
   const rows=new Map(list((await readRecord(store,key)).data).map(x=>[x.id,x]));
   const report=matches.filter(m=>done(m)&&allowed(m)&&rows.get(String(m.id))?.version===stamp(m)).map(m=>{
    const row=rows.get(String(m.id)),{left,right,confirmed}=view(m,row.votes);
    return {id:row.id,version:row.version,status:confirmed?'ok':[left,right].includes('dispute')?'dispute':'waiting'}
   });
   return Response.json({report},{headers})
  }
  const m=matches.find(x=>String(x.id)===String(b.matchId));
  if(!done(m))return fail('Kèo chưa có kết quả hợp lệ. Hãy tải lại.');
  if(!allowed(m))return fail('Không có quyền đối soát kèo này.',403);
  const version=stamp(m),mid=String(m.id);
  if(b.version!==version)return fail('Tỷ số hoặc đội hình đã đổi. Hãy tải lại trước khi đối soát.');
  const write=b.action==='confirm52';
  if(write&&(staff||!['ok','dispute'].includes(b.vote)))return fail('Phản hồi không hợp lệ.',400);
  for(let attempt=0;attempt<5;attempt++){
   const {data,etag}=await readRecord(store,key),rows=list(data);
   const row=rows.find(r=>r.id===mid);
   const votes=row?.version===version?row.votes.filter(v=>!write||v.id!==id):[];
   if(write){
    const live=await getStore({name:'p5am',consistency:'strong'}).get('state',{type:'json'});
    const fresh=live?.bets?.find(x=>String(x.id)===mid);
    if(String(live?._accountEpoch22||'initial')!==epoch||!done(fresh)||stamp(fresh)!==version)return fail('Kết quả đã thay đổi. Tải lại kèo.');
    votes.push({id,vote:b.vote,at:Date.now()});
    const keep=new Map(live.bets.filter(done).map(x=>[String(x.id),stamp(x)]));
    const updated=rows.filter(r=>r.id!==mid&&keep.get(r.id)===r.version);
    updated.push({id:mid,version,votes});
    if(!await writeRecord(store,key,{epoch,rows:updated},etag))continue
   }
   return Response.json(view(m,votes),{headers})
  }
  return fail('Có phản hồi đồng thời, vui lòng thử lại.')
 }catch{return fail('Chưa đọc được trạng thái xác nhận. Thử lại sau.',503)}
}

