import { getStore } from "@netlify/blobs";
import { readRecord, writeRecord, conflict, snapshotBefore } from "../lib/safe-store.mjs";
import { createHash, timingSafeEqual } from "node:crypto";

const sha = (s) => createHash("sha256").update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const dec = (s) => { try { return decodeURIComponent(s || ""); } catch { return s || ""; } };
const NS = { "cache-control": "no-store" };
const str = (v, n) => String(v == null ? "" : v).slice(0, n);

// Quỹ team: ai cũng xem được; chỉ quản trị (ADMIN_PASSWORD) hoặc thủ quỹ (TREASURER_PASSWORD) được ghi.
export default async (req) => {
  const store = getStore({ name: "p5am", consistency: "strong" });
  if (req.method === "GET") {
    const g=dec(req.headers.get("x-admin")).trim();
    const staff=[Netlify.env.get("ADMIN_PASSWORD"),Netlify.env.get("TREASURER_PASSWORD"),...(Netlify.env.get("HOST_PASSWORD")||"").split(",")].map(p=>(p||"").trim()).filter(Boolean);
    if(!g||!staff.some(p=>same(p,g)))return Response.json({error:"Đăng nhập để xem dữ liệu quỹ."},{status:401,headers:NS});
    const d = await store.get("fund", { type: "json" });
    return Response.json(d || null, { headers: NS });
  }
  if (req.method === "POST") {
    const given = dec(req.headers.get("x-admin")).trim();
    const ap = (Netlify.env.get("ADMIN_PASSWORD") || "").trim();
    const tp = (Netlify.env.get("TREASURER_PASSWORD") || "").trim();
    const ok = given.length > 0 && ((ap && same(given, ap)) || (tp && same(given, tp)));
    if (!ok) { await wait(800); return new Response("forbidden", { status: 403 }); }

    if(!["2.19","2.20","2.21"].includes(req.headers.get("x-app-version")))return Response.json({error:"Vui lòng tải lại app v2.21."},{status:426});
    const b = await req.json().catch(() => null);
    if (!b || !Array.isArray(b.tx) || b.tx.length > 20000) return new Response("bad request", { status: 400 });
    if (b.open != null && !(typeof b.open.ym === "string" && /^\d{4}-\d{2}$/.test(b.open.ym) && Number.isFinite(b.open.amt))) return new Response("bad request", { status: 400 });

    const entry=await readRecord(store,"fund"),cur=entry.data;
    const curRev = (cur && cur.rev) || 0;
    if ((b.rev || 0) !== curRev) return conflict(); // người khác vừa cập nhật

    const tx = [];
    for (const t of b.tx) {
      if (!t || !/^\d{4}-\d{2}-\d{2}$/.test(t.date || "") || (t.type !== "thu" && t.type !== "chi") || !Number.isSafeInteger(t.amt) || t.amt < 0)
        return new Response("bad request", { status: 400 });
      tx.push({ id: str(t.id, 40), date: t.date, type: t.type, cat: str(t.cat, 20), amt: Math.round(t.amt), note: str(t.note, 200), who: str(t.who, 400), ...(Array.isArray(t.whos) && t.whos.length > 1 ? { whos: t.whos.slice(0, 40).map((x) => str(x, 60)) } : {}), ...(Array.isArray(t.memberIds)?{memberIds:t.memberIds.slice(0,40).map(x=>str(x,60))}:{}), ...(Array.isArray(t.alloc)?{alloc:t.alloc.slice(0,100).filter(x=>x&&typeof x.betId!=="undefined"&&typeof x.memberId!=="undefined"&&Number.isSafeInteger(x.amt)&&x.amt>=0).map(x=>({betId:str(x.betId,60),memberId:str(x.memberId,60),amt:x.amt}))}:{}), ts: Number(t.ts) || 0, upd: Number(t.upd) || 0 });
    }
    // Nhật ký bóng pickleball (v37). Máy khách cũ không gửi balls thì giữ nguyên bản đang lưu.
    let balls = (cur && Array.isArray(cur.balls)) ? cur.balls : [];
    if (b.balls != null) {
      if (!Array.isArray(b.balls) || b.balls.length > 5000) return new Response("bad request", { status: 400 });
      balls = [];
      for (const x of b.balls) {
        if (!x || !/^\d{4}-\d{2}-\d{2}$/.test(x.date || "") || !["nhap", "hong", "kiemke"].includes(x.type) || !Number.isInteger(x.qty) || x.qty < 0 || x.qty > 99999)
          return new Response("bad request", { status: 400 });
        balls.push({ id: str(x.id, 40), date: x.date, type: x.type, qty: x.qty, note: str(x.note, 200), who: str(x.who, 80), ts: Number(x.ts) || 0 });
      }
    }
    // Danh sách sân đấu (v75). Máy khách cũ không gửi courts thì giữ nguyên bản đang lưu.
    let courts = (cur && Array.isArray(cur.courts)) ? cur.courts : null;
    if (b.courts != null) {
      if (!Array.isArray(b.courts) || b.courts.length > 60) return new Response("bad request", { status: 400 });
      courts = [...new Set(b.courts.map((x) => str(x, 40).trim()).filter(Boolean))];
    }
    const price = v=>Number.isSafeInteger(v)&&v>0&&v<=1000000000?v:null;
    const bottlePrice=price(b.bottlePrice)??price(cur?.bottlePrice);
    const legacyBottlePrice=price(b.legacyBottlePrice)??price(cur?.legacyBottlePrice);
    const out = { ...(bottlePrice?{bottlePrice}:{}),...(legacyBottlePrice?{legacyBottlePrice}:{}), ...(courts ? { courts } : {}), open: b.open ? { ym: b.open.ym, amt: Math.round(b.open.amt) } : null, tx, balls, rev: curRev + 1, upd: Date.now() };
    await snapshotBefore("fund",entry);
    if(!await writeRecord(store,"fund",out,entry.etag))return conflict();
    return Response.json({ ok: true, rev: out.rev });
  }
  return new Response("method not allowed", { status: 405 });
};
export const config = { path: "/api/fund" };
