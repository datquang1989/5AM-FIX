import {getStore} from '@netlify/blobs';
import {store65,tick65} from '../lib/push65.mjs';
export const config={schedule:'* * * * *'};
// No requests to the Push provider or per-member lookups during unchanged idle periods.
export async function run65(store,team,auth,now=Date.now()){
 const devices=await store.getMetadata('devices');
 if(!devices?.etag)return;
 const [state,idle]=await Promise.all([team.getMetadata('state'),store.get('idle',{type:'json'})]);
 if(!state?.etag)return;
 if(idle?.state===state.etag&&idle?.devices===devices.etag&&now<idle.until)return;
 const s=await team.get('state',{type:'json'});
 const out=await tick65(store,auth,s,undefined,now);
 if(out.attempted||out.conflict)console.info('5AM push',out);
 if(out.idleUntil>now+60000){
  await store.setJSON('idle',{state:state.etag,devices:devices.etag,until:out.idleUntil})
 }
 return out
}
export default async function(){
 const get=name=>getStore({name,consistency:'strong'});
 await run65(store65(),get('p5am'),get('p5am-auth22'))
}

