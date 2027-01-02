import {route68} from '../lib/history68.mjs';
import {withStaff42,log42} from '../lib/roles42.mjs';
import {directory36} from '../lib/account-directory36.mjs';
import {cleanRooms38,validNames38} from '../lib/archive38.mjs';
import { getStore } from "@netlify/blobs";
import { sanitizedSnapshot } from "../lib/rsvp.mjs";
import { createHash, timingSafeEqual } from "node:crypto";
const same = (a,b)=>timingSafeEqual(createHash("sha256").update(a).digest(),createHash("sha256").update(b).digest());
export default withStaff42(async (req,actor42)=>{
  const pw=(Netlify.env.get("ADMIN_PASSWORD")||"").trim();
  let given="";try{given=decodeURIComponent(req.headers.get("x-admin")||"").trim()}catch{}
  if(!actor42?.admin&&(!pw||!given||!same(pw,given))){await new Promise(r=>setTimeout(r,800));return new Response("forbidden",{status:403})}
  if(new URL(req.url).searchParams.get('history68')==='1')return route68(req,actor42);
  if(req.method!=="GET")return new Response("method not allowed",{status:405});
  const store=getStore({name:"p5am-backup",consistency:"strong"}),url=new URL(req.url),key=url.searchParams.get("key");
  if(url.searchParams.get('extra38')==='1'){
    const s=await getStore({name:'p5am',consistency:'strong'}).get('state',{type:'json'})||{members:[]};
    const auth=getStore({name:'p5am-auth22',consistency:'strong'});
    if(s.members.length)await directory36(s,auth);
    const known=new Set(s.members.map(m=>String(m.id)));
    const dir=await auth.get('account-names-v36',{type:'json'});
    const names=(dir?.rows||[]).map(({id,name,retired})=>({id,name,...(retired||!known.has(id)?{retired:true}:{})}));
    const rooms=cleanRooms38((s.challenge24?.rooms32||[]).map(r=>({at:0,...r})));
    if(!rooms||!validNames38(names,s))return new Response('invalid archive data',{status:409});
    return Response.json({rev:s._rev||0,names,rooms},{headers:{'cache-control':'no-store'}})
  }
  if(key){if(!/^\d{4}-\d{2}-\d{2}\/(state|fund|court)$/.test(key))return new Response("bad key",{status:400});
    const data=await store.get(key,{type:"json"});if(data===null)return new Response("not found",{status:404});
    return Response.json({key,data:key.endsWith("/state")?{...sanitizedSnapshot(data),_ref61:undefined}:data},{headers:{"cache-control":"no-store"}})
  }
  const {blobs}=await store.list();
  return Response.json({keys:blobs.map(x=>x.key).filter(x=>/^\d{4}-\d{2}-\d{2}\/(state|fund|court)$/.test(x)).sort().reverse()},{headers:{"cache-control":"no-store"}});
});
export const config={path:"/api/backup"};
