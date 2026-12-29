import {getStore} from '@netlify/blobs';
import {ratings26} from '../lib/ratings26.mjs';
const headers={'cache-control':'no-store','x-content-type-options':'nosniff'};
const str=x=>typeof x==='string'?x:'';
const scored=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<=99&&y<=99&&x!==y;
export function publicView(s){
 const {ratings,complete}=ratings26(s);
 const players=new Map(s.members.map(m=>[String(m.id),str(m.name)]));
 const names=ids=>(ids||[]).map(i=>players.get(String(i))||'—').join(' & ');
 const standings=s.members.filter(m=>!m.inactive&&['M','F'].includes(m.g)).map(m=>{
  const {s,d,gp,w,h}=ratings[m.id];
  return {name:str(m.name),g:m.g,guest:!!m.guest,s,d,gp,w,form:h.slice(-5).map(x=>!!x.win)}
 });
 const entries=[];
 for(const e of s.events){
  if(!['mini','giai','tap'].includes(e.kind)||!['upcoming','live','done'].includes(e.status))continue;
  const results=[];
  if(e.status!=='upcoming')for(const r of e.rounds||[])for(const m of r.matches||[]){
   if(!complete(m)||!scored(m.sa,m.sb))continue;
   const side=(ids,n)=>names(ids)||str(e.teams?.[r.tie?.[n]]?.name)||'—';
   results.push([side(m.pairA,0),m.sa,m.sb,side(m.pairB,1)])
  }
  if(e.status==='done'&&!results.length)continue;
  entries.push({name:str(e.name),kind:e.kind,date:str(e.date),session:str(e.session),place:str(e.place),t0:str(e.t0),t1:str(e.t1),status:e.status,results});
 }
 for(const b of s.bets||[]){
  if(!scored(b.sa,b.sb)){
   if(b.date&&b.sa==null&&b.sb==null&&b.date>=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date()))
    entries.push({name:'Thách đấu',kind:'do',date:str(b.date),session:str(b.challengeSession24),status:'upcoming',results:[]});
   continue
  }
  entries.push({name:'Thách đấu',kind:'do',date:str(b.date),session:str(b.challengeSession24),status:'done',results:[[names(b.a),b.sa,b.sb,names(b.b)]]})
 }
 return {name:str(s.team?.name)||'5 A.M Pickleball Team',standings,entries}
}
export default async req=>{
 if(req.method!=='GET')return new Response(null,{status:405,headers});
 const s=await getStore({name:'p5am',consistency:'strong'}).get('state',{type:'json'});
 if(!s)return Response.json({name:'5 A.M Pickleball Team',standings:[],entries:[]},{headers});
 return Response.json(publicView(s),{headers})
};
export const config={path:'/api/public-team'};
