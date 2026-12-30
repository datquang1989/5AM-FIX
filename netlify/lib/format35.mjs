// Shared by the registration endpoint, the member calendar and the offline client.
export function signupSpec35(b){
 const out={};
 if(b.cat!==undefined&&b.cat!==''){
  const allowed=b.type==='pair'?['dm','df','mx','dx']:b.type==='psgl'?['sn','sf']:[];
  if(!allowed.includes(b.cat))return null;
  out.cat=b.cat
 }
 if(b.cats!==undefined){
  const a=b.cats;
  if(b.type!=='rrT'||!Array.isArray(a)||a.length>3||new Set(a).size!==a.length||a.some(k=>!['M','F','X'].includes(k)))return null;
  if(a.length)out.cats=[...a]
 }
 if(b.fmt!==undefined&&b.fmt!==''){
  if(!['pair','psgl','team','tbal','mlp','mlpb'].includes(b.type)||!['rr','rrf','rrsf','rrser'].includes(b.fmt))return null;
  out.fmt=b.fmt
 }
 return out
}
export function memberSpec35(e){
 if(!['mini','giai'].includes(e.kind))return {};
 const out={type:typeof e.type==='string'?e.type.slice(0,24):'',...signupSpec35(e)};
 if(e.signupDraft23)out.signupDraft23=true;
 if(e.bal)out.bal=true;
 const pos=n=>Number.isInteger(n)&&n>0&&n<10000;
 for(const k of ['nc','pc','pg','groups','legs'])if(pos(e[k]))out[k]=e[k];
 if(pos(e.plan?.g))out.pg=e.plan.g;
 if(Array.isArray(e.games))out.games=e.games.slice(0,12).filter(x=>['db','dm','df','mx','dx','sn','sf','s','noi','wc'].includes(x));
 const r=e.rule;
 if(r&&['so','rally'].includes(r.sys)&&pos(r.to))out.rule={sys:r.sys,to:r.to,by:pos(r.by)?r.by:1};
 return out
}
