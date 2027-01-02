import {check45} from '../lib/wallet45.mjs';
import {withStaff42,log42} from '../lib/roles42.mjs';
import { getStore } from "@netlify/blobs";
import { readRecord, writeRecord, conflict, snapshotBefore } from "../lib/safe-store.mjs";
import { createHash, timingSafeEqual } from "node:crypto";

const sha = (s) => createHash("sha256").update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const dec = (s) => { try { return decodeURIComponent(s || ""); } catch { return s || ""; } };
const day41=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const distinct41=rows=>rows.every(x=>x.id.trim())&&new Set(rows.map(x=>x.id)).size===rows.length;
const NS = { "cache-control": "no-store" };
const str = (v, n) => String(v == null ? "" : v).slice(0, n);

// Sổ nhóm cho nhân sự đăng nhập, khoản phải thu riêng cho quản trị và thủ quỹ; chỉ quản trị (ADMIN_PASSWORD) hoặc thủ quỹ (TREASURER_PASSWORD) được ghi.
export default withStaff42(async (req,actor42)=>{
  const store = getStore({ name: "p5am", consistency: "strong" });
  if (req.method === "GET") {
    const g=dec(req.headers.get("x-admin")).trim();
    const staff=[Netlify.env.get("ADMIN_PASSWORD"),Netlify.env.get("TREASURER_PASSWORD"),...(Netlify.env.get("HOST_PASSWORD")||"").split(",")].map(p=>(p||"").trim()).filter(Boolean);
    if(!actor42&&(!g||!staff.some(p=>same(p,g))))return Response.json({error:"Đăng nhập để xem dữ liệu quỹ."},{status:401,headers:NS});
    const d = await store.get("fund", { type: "json" });
    if(d&&!(actor42?.admin||actor42?.role==='treasurer'||['ADMIN_PASSWORD','TREASURER_PASSWORD'].some(k=>g&&same(g,(Netlify.env.get(k)||'').trim())))){
      const {dues45,...shared}=d;
      return Response.json({...shared,tx:(shared.tx||[]).map(({due45,...t})=>t)},{headers:NS})
    }
    return Response.json(d || null, { headers: NS });
  }
  if (req.method === "POST") {
    const given = dec(req.headers.get("x-admin")).trim();
    const ap = (Netlify.env.get("ADMIN_PASSWORD") || "").trim();
    const tp = (Netlify.env.get("TREASURER_PASSWORD") || "").trim();
    const ok = actor42?.admin||actor42?.role==='treasurer'||given.length > 0 && ((ap && same(given, ap)) || (tp && same(given, tp)));
    if (!ok) { await wait(800); return new Response("forbidden", { status: 403 }); }

    if(!["2.19","2.20","2.21","2.45"].includes(req.headers.get("x-app-version")))return Response.json({error:"Vui lòng tải lại app v2.21."},{status:426});
    const b = await req.json().catch(() => null);
    if (!b || !Array.isArray(b.tx) || b.tx.length > 20000) return new Response("bad request", { status: 400 });
    if (b.open != null && !(typeof b.open.ym === "string" && day41(b.open.ym+'-01') && Number.isSafeInteger(b.open.amt))) return new Response("bad request", { status: 400 });

    const entry=await readRecord(store,"fund"),cur=entry.data;
    const curRev = (cur && cur.rev) || 0;
    if ((b.rev || 0) !== curRev) return conflict(); // người khác vừa cập nhật

    if((b.check38||b.full38)&&!actor42?.admin&&!(ap&&same(given,ap)))return new Response('forbidden',{status:403});
    const full38=b.full38===true;
    if((cur?.dues45?.length||b.dues45?.length)&&req.headers.get("x-app-version")!=="2.45")return Response.json({error:"Tải lại phiên bản v2.45 để bảo toàn công nợ."},{status:426});
    const tx = [];
    for (const t of b.tx) {
      if (!t || !day41(t.date) || (t.type !== "thu" && t.type !== "chi") || !Number.isSafeInteger(t.amt) || t.amt < 0)
        return new Response("bad request", { status: 400 });
      tx.push({ ...(t.due45!=null?{due45:t.due45}:{}), id: str(t.id, 40), date: t.date, type: t.type, cat: str(t.cat, 20), amt: Math.round(t.amt), note: str(t.note, 200), who: str(t.who, 400), ...(Array.isArray(t.whos) && t.whos.length > 1 ? { whos: t.whos.slice(0, 40).map((x) => str(x, 60)) } : {}), ...(Array.isArray(t.memberIds)?{memberIds:t.memberIds.slice(0,40).map(x=>str(x,60))}:{}), ...(Array.isArray(t.alloc)?{alloc:t.alloc.slice(0,100).filter(x=>x&&typeof x.betId!=="undefined"&&typeof x.memberId!=="undefined"&&Number.isSafeInteger(x.amt)&&x.amt>=0).map(x=>({betId:str(x.betId,60),memberId:str(x.memberId,60),amt:x.amt}))}:{}), ts: Number(t.ts) || 0, upd: Number(t.upd) || 0 });
    }
    // Nhật ký bóng pickleball (v37). Máy khách cũ không gửi balls thì giữ nguyên bản đang lưu.
    let balls = (cur && Array.isArray(cur.balls)) ? cur.balls : [];
    if (b.balls != null) {
      if (!Array.isArray(b.balls) || b.balls.length > 5000) return new Response("bad request", { status: 400 });
      balls = [];
      for (const x of b.balls) {
        if (!x || !day41(x.date) || !["nhap", "hong", "kiemke"].includes(x.type) || !Number.isInteger(x.qty) || x.qty < 0 || x.qty > 99999)
          return new Response("bad request", { status: 400 });
        balls.push({ id: str(x.id, 40), date: x.date, type: x.type, qty: x.qty, note: str(x.note, 200), who: str(x.who, 80), ts: Number(x.ts) || 0 });
      }
    }
    // Danh sách sân đấu (v75). Máy khách cũ không gửi courts thì giữ nguyên bản đang lưu.
    let courts = (!full38 && cur && Array.isArray(cur.courts)) ? cur.courts : null;
    if (b.courts != null) {
      if (!Array.isArray(b.courts) || b.courts.length > 60) return new Response("bad request", { status: 400 });
      courts = [...new Set(b.courts.map((x) => str(x, 40).trim()).filter(Boolean))];
    }
    if(!distinct41(tx)||!distinct41(balls))return Response.json({error:'Kiểm tra mã giao dịch hoặc nhật ký bóng trùng, trống.'},{status:400});
    const price = v=>Number.isSafeInteger(v)&&v>0&&v<=1000000000?v:null;
    const bottlePrice=price(b.bottlePrice)??(full38?null:price(cur?.bottlePrice));
    const legacyBottlePrice=price(b.legacyBottlePrice)??(full38?null:price(cur?.legacyBottlePrice));
    const dues45=b.dues45??cur?.dues45??[];
    if(!check45(dues45,tx))return Response.json({error:'Khoản phải thu hoặc liên kết phiếu thu chưa hợp lệ.'},{status:400});
    const out = { dues45, ...(bottlePrice?{bottlePrice}:{}),...(legacyBottlePrice?{legacyBottlePrice}:{}), ...(courts ? { courts } : {}), open: b.open ? { ym: b.open.ym, amt: Math.round(b.open.amt) } : null, tx, balls, rev: curRev + 1, upd: Date.now() };
    if(ok&&b.check38===true)return Response.json({checked38:true});
    await snapshotBefore("fund",entry);
    if(!await writeRecord(store,"fund",out,entry.etag,(full38?'Phục hồi quỹ':'Thu/Chi')+' · '+(actor42?.name||(ap&&same(given,ap)?'Quản trị':'Thủ quỹ')),entry))return conflict();
    await log42(actor42,'Cập nhật Thu/Chi');
    return Response.json({ ok: true, rev: out.rev });
  }
  return new Response("method not allowed", { status: 405 });
});
export const config = { path: "/api/fund" };
