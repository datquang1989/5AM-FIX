import {withStaff42,log42} from '../lib/roles42.mjs';
import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual, randomBytes } from "node:crypto";

const sha = (s) => createHash("sha256").update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const dec = (s) => { try { return decodeURIComponent(s || ""); } catch { return s || ""; } };
const ID = /^[a-f0-9]{16}$/;
const MAX = 2_000_000; // ảnh đã được app nén trước khi tải lên (thường < 400KB)

// Ảnh đính kèm thông báo: ai cũng xem được (GET); chỉ quản trị (ADMIN_PASSWORD) được tải lên / xoá.
const kind = (b) => {
  const u = new Uint8Array(b);
  if (u[0] === 0xff && u[1] === 0xd8 && u[2] === 0xff) return "image/jpeg";
  if (u[0] === 0x89 && u[1] === 0x50 && u[2] === 0x4e && u[3] === 0x47) return "image/png";
  if (u[0] === 0x52 && u[1] === 0x49 && u[2] === 0x46 && u[3] === 0x46 && u[8] === 0x57 && u[9] === 0x45 && u[10] === 0x42 && u[11] === 0x50) return "image/webp";
  return "";
};

export default withStaff42(async (req,actor42)=>{
  const store = getStore({ name: "p5am-img", consistency: "strong" });
  const id = new URL(req.url).searchParams.get("id") || "";
  if (req.method === "GET") {
    if (!ID.test(id)) return new Response("not found", { status: 404 });
    const r = await store.getWithMetadata(id, { type: "arrayBuffer" });
    if (!r) return new Response("not found", { status: 404 });
    return new Response(r.data, {
      headers: {
        "content-type": (r.metadata && r.metadata.type) || "image/jpeg",
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  }
  if (req.method === "POST" || req.method === "PUT" || req.method === "DELETE") {
    const given = dec(req.headers.get("x-admin")).trim();
    const ap = (Netlify.env.get("ADMIN_PASSWORD") || "").trim();
    if (!actor42?.admin&&!(ap && given.length > 0 && same(given, ap))) { await wait(800); return new Response("forbidden", { status: 403 }); }
    if (req.method === "DELETE") {
      if (!ID.test(id)) return new Response("bad request", { status: 400 });
      await store.delete(id);
      return Response.json({ ok: true });
    }
    const buf = await req.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > MAX) return new Response("bad size", { status: 413 });
    const type = kind(buf);
    if (!type) return new Response("bad type", { status: 415 });
    if(req.method==="PUT"){
      if(!ID.test(id))return new Response("bad id",{status:400});
      const prev=await store.getWithMetadata(id,{type:"arrayBuffer"});
      if(prev){
        if(!same(createHash("sha256").update(Buffer.from(prev.data)).digest("hex"),createHash("sha256").update(Buffer.from(buf)).digest("hex")))return new Response("image ID already contains different bytes",{status:409});
        return Response.json({id,existing:true});
      }
      const result=await store.set(id,buf,{metadata:{type},onlyIfNew:true});
      if(result?.modified!==true||!result.etag)return new Response("image restore not confirmed",{status:409});
      return Response.json({id});
    }
    const nid = randomBytes(8).toString("hex");
    await store.set(nid, buf, { metadata: { type } });
    return Response.json({ id: nid });
  }
  return new Response("method not allowed", { status: 405 });
});
export const config = { path: "/api/img" };
