import {createHash} from 'node:crypto';
const hash=x=>createHash('sha256').update(String(x)).digest('hex');
export const code=id=>'TV-'+(/^m[0-9]{1,7}$/.test(String(id))?String(id).toUpperCase():hash(String(id)).slice(0,12).toUpperCase());
export async function ready34(s,auth,only){
 const ready=new Set(),list=s.members.filter(m=>!m.guest&&!m.inactive&&(!only||only.has(String(m.id))));
 for(let i=0;i<list.length;i+=20)await Promise.all(list.slice(i,i+20).map(async m=>{
  const username=code(m.id),a=await auth.get(username,{type:'json'});
  if(a&&!a.guest36&&String(a.memberId)===String(m.id)&&a.epoch===String(s._accountEpoch22||'initial')&&a.username===username&&!a.locked&&(!a.mustChange||a.tempUntil>Date.now()))ready.add(String(m.id))
 }));
 return ready
}
