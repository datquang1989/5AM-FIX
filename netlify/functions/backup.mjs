import { getStore } from "@netlify/blobs";
import { sanitizedSnapshot } from "../lib/rsvp.mjs";
import { createHash, timingSafeEqual } from "node:crypto";
const same = (a,b)=>timingSafeEqual(createHash("sha256").update(a).digest(),createHash("sha256").update(b).digest());
export default async req=>{
  const pw=(Netlify.env.get("ADMIN_PASSWORD")||"").trim();
  let given="";try{given=decodeURIComponent(req.headers.get("x-admin")||"").trim()}catch{}
  if(!pw||!given||!same(pw,given)){await new Promise(r=>setTimeout(r,800));return new Response("forbidden",{status:403})}
  if(req.method!=="GET")return new Response("method not allowed",{status:405});
  const store=getStore({name:"p5am-backup",consistency:"strong"}),url=new URL(req.url),key=url.searchParams.get("key");
  if(key){if(!/^\d{4}-\d{2}-\d{2}\/(state|fund|court)$/.test(key))return new Response("bad key",{status:400});
    const data=await store.get(key,{type:"json"});if(data===null)return new Response("not found",{status:404});
    return Response.json({key,data:key.endsWith("/state")?sanitizedSnapshot(data):data},{headers:{"cache-control":"no-store"}})
  }
  const {blobs}=await store.list();
  return Response.json({keys:blobs.map(x=>x.key).filter(x=>/^\d{4}-\d{2}-\d{2}\/(state|fund|court)$/.test(x)).sort().reverse()},{headers:{"cache-control":"no-store"}});
};
export const config={path:"/api/backup"};
