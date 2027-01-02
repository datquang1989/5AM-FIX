import {command63,guard63} from '../lib/control63.mjs';
import {manage61,retain61} from '../lib/referee61.mjs';
import {integrity60,guard60} from '../lib/integrity60.mjs';
import {withStaff42,log42} from '../lib/roles42.mjs';
import {cleanRooms38,validNames38,sameRoster38} from '../lib/archive38.mjs';
import { getStore } from "@netlify/blobs";
import { readRecord, writeRecord, conflict, snapshotBefore } from "../lib/safe-store.mjs";
import {CH24,queue24,guardChallenge24,restoreChallenge24} from "../lib/challenge24.mjs";
import {guardMini} from "../lib/mini-signup.mjs";
import { prepareScores } from "../lib/score-safety.mjs";
import { RSVP_KEY, restoreRecords, recordsOf, backupRecords } from "../lib/rsvp.mjs";
import { createHash, timingSafeEqual, randomUUID } from "node:crypto";

const sha = (s) => createHash("sha256").update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Trình duyệt gửi mật khẩu đã encodeURIComponent (để hỗ trợ tiếng Việt có dấu trong header)
const dec = (s) => { try { return decodeURIComponent(s || ""); } catch { return s || ""; } };
const NS = { "cache-control": "no-store" };
const idsOk = a => Array.isArray(a) && a.every(x=>x&&x.id!=null&&String(x.id).length<=80)&&new Set(a.map(x=>String(x.id))).size===a.length;
const eventOk = e => e && Array.isArray(e.players)&&Array.isArray(e.rounds)&&e.rounds.every(r=>r&&Array.isArray(r.matches)&&r.matches.every(m=>m&&Array.isArray(m.pairA)&&Array.isArray(m.pairB)))&&(!e.teams||Array.isArray(e.teams)&&e.teams.every(t=>t&&Array.isArray(t.players)));
const betsOk = a => a==null||(idsOk(a)&&a.every(b=>Array.isArray(b.a)&&Array.isArray(b.b)));


export default withStaff42(async (req,actor42)=>{
  const store = getStore({ name: "p5am", consistency: "strong" });
  const pw = (Netlify.env.get("ADMIN_PASSWORD") || "").trim();
  const given = dec(req.headers.get("x-admin")).trim();
  const configured = pw.length > 0;
  const okPw = !!actor42?.admin || configured && given.length > 0 && same(given, pw);
  const url = new URL(req.url);
  // Tài khoản "Chủ kèo": HOST_PASSWORD, nhiều người ngăn cách bằng dấu phẩy -> h1, h2, ...
  const hosts = (Netlify.env.get("HOST_PASSWORD") || "").split(",").map((x) => x.trim()).filter(Boolean);
  const hidx = !okPw && given.length > 0 ? hosts.findIndex((p) => same(given, p)) : -1;
  const hid = actor42?.hid || (hidx >= 0 ? "h" + (hidx + 1) : null);

  if (req.method === "GET") {
    // Kiểm tra mật khẩu khi đăng nhập
    if (url.searchParams.has("check")) {
      if (configured && !okPw) await wait(800); // làm chậm dò mật khẩu (kể cả khi là thủ quỹ, chỉ chậm thêm chút)
      const tp = (Netlify.env.get("TREASURER_PASSWORD") || "").trim();
      const okT = actor42?.role==='treasurer'||!okPw && tp.length > 0 && given.length > 0 && same(given, tp);
      const okH = !okPw && !okT && hid;
      return Response.json({ configured, ok: okPw || okT || !!okH, role: okPw ? "admin" : okT ? "treasurer" : okH ? "host" : null, hid: okH ? hid : undefined }, { headers: NS });
    }
    const tp = (Netlify.env.get("TREASURER_PASSWORD") || "").trim();
    const okT = actor42?.role==='treasurer'||!!tp && !!given && same(given,tp);
    if (!okPw && !hid && !okT) return Response.json({error:"Đăng nhập để xem dữ liệu Team."},{status:401,headers:NS});
    const d = await store.get("state", { type: "json" });
    if (!d) return Response.json(null, { headers: NS });
    if(Number.isSafeInteger(d._rev)&&(req.headers.get('x-state-69')??url.searchParams.get('since69'))===String(d._rev))return new Response(null,{status:204,headers:NS});
    if(!okPw&&!hid)delete d[CH24]; // Staff pairing data is not visible to treasurers.
    if(d[CH24])delete d[CH24].rooms32;
    delete d._ref61;delete d[RSVP_KEY]; // Registration data and invitation credentials are available only through /api/rsvp.
    // Health details are for admin/host only; the public view must not expose them.
    if (!okPw && !hid && Array.isArray(d.members)) {
      d.members = d.members.map(({hl,hn,hd,...m}) => m);
    }
    if(!okPw&&Array.isArray(d.events))for(const e of d.events)if(!hid||e.own!==hid){delete e.trail60;delete e.refLog61;delete e.ops63}
    return Response.json(d, { headers: NS });
  }

  if (req.method === "POST") {
    if (!okPw && !hid) {
      if (configured) await wait(800);
      return new Response("forbidden", { status: 403 });
    }
    if(req.headers.get("x-app-version")!=="2.21")return Response.json({error:"Vui lòng tải lại app để dùng v2.21 trước khi lưu."},{status:426});
    const b = await req.json().catch(() => null);
    // A correction and its consequences share one revision and one conditional write.
    if(b?.command63)return command63(store,b,okPw,hid,actor42);
    if(b?.duty61)return manage61(store,getStore({name:'p5am-auth22',consistency:'strong'}),b,okPw,hid,actor42);
    if(b?.amend60){
      const op=b.amend60,fail=(error,status=400)=>Response.json({error},{status,headers:NS});
      if(typeof op.reason!=='string'||!op.reason.trim()||op.reason.length>240||op.confirmed!==true)return fail('Cần ghi lý do và xác nhận thay đổi.');
      const entry=await readRecord(store,'state'),cur=entry.data;
      if(!cur||b._rev!==cur._rev)return fail('Dữ liệu đã thay đổi. Tải lại trước khi sửa.',409);
      const i=cur.events.findIndex(e=>String(e.id)===String(op.eventId)),e=cur.events[i];
      if(!e||(!okPw&&(!hid||e.own!==hid||!['mini','giai'].includes(e.kind))))return fail('Không có quyền điều chỉnh trận.',403);
      if(e.paused63)return fail('Giải đang tạm dừng.',409);
      const who=okPw?'Quản trị':'Chủ kèo '+hid;
      const actor=actor42?who+' · '+actor42.name+' ('+actor42.id+')':who;
      const plan=integrity60.amend(e,op,actor,Date.now());
      if(plan.error)return fail(plan.error);
      if(JSON.stringify(plan.changes)!==JSON.stringify(op.changes))return fail('Nhánh đấu đã thay đổi. Xem lại trước khi xác nhận.',409);
      const next={...cur,events:cur.events.slice(),_rev:cur._rev+1};next.events[i]=plan.e;
      const scoreIssue=prepareScores(next,cur);if(scoreIssue)return fail(scoreIssue);
      if(JSON.stringify(next).length>4000000)return fail('Dữ liệu vượt giới hạn lưu.',413);
      await snapshotBefore('state',entry);
      if(!await writeRecord(store,'state',next,entry.etag,actor,entry))return conflict();
      await log42(actor42,'Hiệu chỉnh kết quả',String(e.id)+' · '+plan.row.label);
      return Response.json({ok:true,rev:next._rev,event:plan.e},{headers:NS})
    }

    if(!b || !idsOk(b.events) || !b.events.every(eventOk) || !betsOk(b.bets) || JSON.stringify(b).length>4_000_000) return new Response("bad request or too large",{status:400});
    // Read once, compare revision for every writer, then compare ETag at the actual commit.
    const entry = await readRecord(store,"state"),cur=entry.data,curRev=cur?Number(cur._rev||0):0;
    if(cur && Number(b._rev||0)!==curRev)return conflict();
    if (!okPw && (b.restore||b.plan38||b.check38))return new Response('forbidden',{status:403});
    if(b.check38===true&&b.restore!==true)return new Response('missing restore',{status:400});
    if (!okPw) {
      // Chủ kèo: chỉ được thêm/sửa/xoá Mini game, Giải đấu và Thách đấu do chính mình tạo; mọi dữ liệu khác giữ nguyên bản trên máy chủ
      if (!b || !Array.isArray(b.events)) return new Response("bad request", { status: 400 });
      if (!cur || !Array.isArray(cur.members)) return new Response("no base state", { status: 409 });
      const del = b.hdel || {};
      const merge = (curL, newL, dl, ok) => {
        curL = Array.isArray(curL) ? curL : [];
        newL = Array.isArray(newL) ? newL : [];
        const dset = new Set((Array.isArray(dl) ? dl : []).map(String));
        const byId = new Map(newL.map((x) => [String(x && x.id), x]));
        const ids = new Set(curL.map((x) => String(x.id)));
        const out = [];
        for (const x of curL) {
          if (x.own !== hid) { out.push(x); continue; }
          if (dset.has(String(x.id)) && !x.lock) continue; // kèo đã chốt (lock) không cho Chủ kèo xoá
          const n = byId.get(String(x.id));
          out.push(n && ok(n, x) ? { ...n, id: x.id, own: hid } : x);
        }
        for (const n of newL) {
          if (n && n.id != null && !ids.has(String(n.id)) && n.own === hid && ok(n, null)) out.push({ ...n, own: hid });
        }
        return out;
      };
      const evOk = (n, old) => n && Array.isArray(n.rounds) && Array.isArray(n.players) && (n.kind === "mini" || n.kind === "giai") && (!old || (old.kind === n.kind && !old.lock)); // sự kiện đã chốt (lock) Chủ kèo không sửa được
      const next = { ...cur, events: merge(cur.events, b.events, del.e, evOk), bets: merge(cur.bets, b.bets, del.b, (n, old) => !(old && old.lock)), _rev: ((cur && cur._rev) || 0) + 1 };
      const chIssue=guardChallenge24(next,cur);if(chIssue)return Response.json({error:chIssue},{status:400});
      const miniIssue=guardMini(next,cur);if(miniIssue)return Response.json({error:miniIssue},{status:400});
      retain61(next,cur);
      const issue=guard63(next,cur)||guard60(next,cur)||prepareScores(next,cur);if(issue)return Response.json({error:issue},{status:400});
      if (JSON.stringify(next).length > 4_000_000) return new Response("too large", { status: 413 });
      await snapshotBefore("state",entry);
      if(!await writeRecord(store,"state",next,entry.etag,'Chủ kèo · '+(actor42?.name||hid),entry))return conflict();
    await log42(actor42,'Lưu sự kiện và kèo', "Lần lưu #"+next._rev);
      return Response.json({ ok: true, rev: next._rev });
    }
    if (!b || !idsOk(b.members) || !b.members.every(m=>typeof m.name==="string"&&Number.isFinite(m.init)) || !b.team || typeof b.team.name!=="string" || !Array.isArray(b.events)) return new Response("bad request", { status: 400 });
    // Giữ lại Mini game / Giải đấu / Thách đấu do Chủ kèo vừa tạo mà bản của quản trị (đang mở từ trước) chưa có, trừ khi quản trị chủ động xoá
    const { hdel, restore, plan38, check38, [RSVP_KEY]:incomingRSVP, [CH24]:incomingCH, ...rest } = b;
    if(restore){const ch=restoreChallenge24(incomingCH,rest);if(!ch)return Response.json({error:"Dữ liệu đăng ký thách đấu không hợp lệ."},{status:400});rest[CH24]=ch; if(incomingCH===undefined){for(const x of rest.bets||[]){delete x.challengeLinked24;delete x.challengeSession24}}}else if(cur?.[CH24])rest[CH24]=queue24(cur);
    if(restore&&(incomingRSVP!==undefined||Array.isArray(cur?.[RSVP_KEY]))){const restored=restoreRecords(incomingRSVP===undefined?backupRecords(cur):incomingRSVP,cur);if(!restored)return Response.json({error:"Dữ liệu đăng ký không hợp lệ."},{status:400});rest[RSVP_KEY]=restored}
    else if(Array.isArray(cur?.[RSVP_KEY]))rest[RSVP_KEY]=recordsOf(cur);

    // A portable archive never contains credentials. Retaining access requires a matching local roster and local names.
    let seed38=null,keep38=false;
    if(restore&&plan38){
      if(!validNames38(plan38.names,rest))return Response.json({error:'Bảng mã đăng nhập không hợp lệ.'},{status:400});
      const rooms=cleanRooms38(plan38.rooms,true);
      if(!rooms)return Response.json({error:'Lời mời không hợp lệ.'},{status:400});
      rest[CH24].rooms32=rooms;
      const auth=getStore({name:'p5am-auth22',consistency:'strong'});
      const dir=await readRecord(auth,'account-names-v36');
      const rows=dir.data?.rows||[],local=new Map(rows.filter(r=>!r.retired).map(r=>[r.id,r.name]));
      if(plan38.keep===true){
        if(!sameRoster38(cur,rest)||plan38.names.some(r=>!r.retired&&local.get(r.id)!==r.name))
          return Response.json({error:'Hồ sơ hoặc mã đăng nhập đã khác. Không thể giữ quyền truy cập.'},{status:409});
        keep38=true
      }
      if(!rows.length&&!cur?.members?.length&&plan38.names.length)seed38={auth,etag:dir.etag,rows:plan38.names}
    }
    if(actor42&&restore&&!keep38)return Response.json({error:'Chỉ Admin gốc có thể khôi phục và đặt lại toàn bộ tài khoản.'},{status:403});
    rest._accountEpoch22 = restore && !keep38 ? randomUUID() : String(cur?._accountEpoch22 || 'initial');
    rest._rev = curRev + 1;
    if (cur && !restore) {
      const keep = (curL, newL, dl) => {
        const ids = new Set((Array.isArray(newL) ? newL : []).map((x) => String(x && x.id)));
        const d = new Set((Array.isArray(dl) ? dl : []).map(String));
        return (Array.isArray(curL) ? curL : []).filter((x) => x && x.own && !ids.has(String(x.id)) && !d.has(String(x.id)));
      };
      const dl = hdel || {};
      rest.events = [...rest.events, ...keep(cur.events, rest.events, dl.e)];
      rest.bets = [...(Array.isArray(rest.bets) ? rest.bets : []), ...keep(cur.bets, rest.bets, dl.b)];
    }
    retain61(rest,cur,restore);
    const miniIssue=guardMini(rest,cur,{restore:!!restore});if(miniIssue)return Response.json({error:miniIssue},{status:400});
    if(!restore){
      const chIssue=guardChallenge24(rest,cur);if(chIssue)return Response.json({error:chIssue},{status:400});
      if(cur?.events?.some(e=>e.lock&&!rest.events.some(x=>String(x.id)===String(e.id))))return Response.json({error:"Không xóa sự kiện đã chốt."},{status:400});
      const issue=guard63(rest,cur)||guard60(rest,cur)||prepareScores(rest,cur);if(issue)return Response.json({error:issue},{status:400});
    }
    // Reject accidental hard deletion of historical member rows. Archival keeps references valid.
    if(!restore && cur?.members?.some(m=>!rest.members.some(x=>String(x.id)===String(m.id))))return Response.json({error:"Không được xóa vĩnh viễn thành viên. Hãy chuyển trạng thái tạm nghỉ."},{status:400});
    if(JSON.stringify(rest).length>4_000_000)return new Response("too large",{status:413});
    if(check38===true&&restore===true)return Response.json({checked38:true,keep38});
    await snapshotBefore("state",entry);
    if(seed38&&!await writeRecord(seed38.auth,'account-names-v36',{rows:seed38.rows},seed38.etag))return conflict();
    if(!await writeRecord(store,"state",rest,entry.etag,(restore?'Phục hồi':'Cập nhật Team')+' · '+(actor42?.name||'Quản trị'),entry))return conflict();
    await log42(actor42,restore?'Khôi phục Team':'Lưu dữ liệu Team', "Lần lưu #"+rest._rev);
    return Response.json({ ok: true, rev: rest._rev });
  }
  return new Response("method not allowed", { status: 405 });
});
export const config = { path: "/api/state" };
