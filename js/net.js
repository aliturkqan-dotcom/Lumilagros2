/* LUMİLAGROS 2.0 — otaq xidməti.
   Orijinal versiya ilə eyni protokol: Firebase Realtime Database (REST + SSE),
   yol /rooms/<sinif-kodu>/<oyunçu-id>. Buna görə 1.0 və 2.0 oyunçuları eyni otaqda bir-birini görür.
   Sınaq üçün: ?db=http://localhost:8787 ilə başqa (saxta) baza qoşmaq olar. */
import { DEV } from "./config.js";
const qs = new URLSearchParams(location.search);
const MAIN_DB = "https://lumilagros-e3ab6-default-rtdb.europe-west1.firebasedatabase.app";
const dbq = qs.get("db");
/* başqa baza yalnız lokal sınaqda (localhost) qəbul olunur — saxta link ilə şagirdləri başqa bazaya yönəltmək olmaz */
export const DB = (DEV && dbq && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(dbq) ? dbq : MAIN_DB).replace(/\/$/, "");
export const isTeacherLink = () => location.hash === "#muellim";

let ME;
try { ME = sessionStorage.getItem("lmid"); if (!ME) { ME = Math.random().toString(36).slice(2, 10); sessionStorage.setItem("lmid", ME); } }
catch (e) { ME = Math.random().toString(36).slice(2, 10); }
export const MY_ID = ME;

export async function joinRoom(code) {
  if (window.claude && window.claude.__native) { const r = await window.claude.use("room"); return r.join(code); }
  const base = DB + "/rooms/" + code, st = {}, mine = {};
  let cbs = [], pend = {}, dirty = false, ready = false, skew = null, pt = 0, dead = false, es = null;
  const cleaned = {};
  const now = () => Date.now();
  function list() {
    const t = now(), o = [];
    for (const id in st) { const e = st[id]; if (id !== ME && (!e.seen || t - e.seen > 15000)) continue; o.push({ peer: id, isMe: id === ME, presence: e.d }); }
    if (!st[ME]) o.push({ peer: ME, isMe: true, presence: mine });
    return o;
  }
  function notify() { if (pt) return; pt = setTimeout(() => { pt = 0; const l = list(); cbs.forEach(f => { try { f({ peers: l }); } catch (e) { console.error(e); } }); }, 120); }
  function setAt(path, val) {
    const p = path.split("/").filter(Boolean);
    if (!p.length) { const old = Object.assign({}, st); for (const k in st) delete st[k]; if (val) for (const id in val) st[id] = { d: val[id] || {}, seen: old[id] ? old[id].seen : 0 }; return; }
    const id = p[0];
    if (p.length === 1) { if (val == null) delete st[id]; else st[id] = { d: val, seen: st[id] ? st[id].seen : 0 }; }
    else { const e = st[id] || (st[id] = { d: {}, seen: 0 }); let o = e.d; for (let i = 1; i < p.length - 1; i++) o = o[p[i]] || (o[p[i]] = {}); const k = p[p.length - 1]; if (val == null) delete o[k]; else o[k] = val; }
    if (ready && st[id]) st[id].seen = now();
  }
  function clean() {
    if (skew === null) return; const sn = now() + skew;
    for (const id in st) { const ts = st[id].d && st[id].d.ts; if (id !== ME && typeof ts === "number" && sn - ts > 180000 && !cleaned[id]) { cleaned[id] = 1; fetch(base + "/" + id + ".json", { method: "DELETE" }).catch(() => {}); } }
  }
  function ev(m) {
    let o; try { o = JSON.parse(m.data); } catch (e) { return; } if (!o) return;
    if (m.type === "put") setAt(o.path, o.data);
    else if (m.type === "patch" && o.data && typeof o.data === "object") { for (const k in o.data) setAt((o.path === "/" ? "" : o.path) + "/" + k, o.data[k]); }
    if (o.path === "/" && m.type === "put") { ready = true; }
    const me = st[ME]; if (me && me.d && typeof me.d.ts === "number" && skew === null) { skew = me.d.ts - now(); clean(); }
    notify();
  }
  function open() { if (dead) return; es = new EventSource(base + ".json"); es.addEventListener("put", ev); es.addEventListener("patch", ev); }
  open();
  function flush(force) {
    if (!dirty && !force) return;
    const b = Object.assign({}, pend, { ts: { ".sv": "timestamp" } }); pend = {}; dirty = false;
    fetch(base + "/" + ME + ".json", { method: "PATCH", body: JSON.stringify(b), keepalive: true }).catch(() => {});
  }
  const t1 = setInterval(() => flush(false), 250), t2 = setInterval(() => { flush(true); clean(); }, 4000), t3 = setInterval(notify, 3000);
  function bye() { try { fetch(base + "/" + ME + ".json", { method: "DELETE", keepalive: true }); } catch (e) {} }
  addEventListener("pagehide", bye);
  return {
    peers: list,
    onPeers(f) { cbs.push(f); },
    presence(p) { Object.assign(mine, p); Object.assign(pend, p); dirty = true; if (!st[ME]) st[ME] = { d: mine, seen: now() }; return Promise.resolve(); },
    leave() { dead = true; clearInterval(t1); clearInterval(t2); clearInterval(t3); try { es.close(); } catch (e) {} bye(); }
  };
}

/* Proyektor üçün: yalnız oxuyan izləyici (yazmır). */
export function watchRoom(code, onChange) {
  const st = {}; let es = null, dead = false, skew = 0;
  const setAt = (path, val) => {
    const p = path.split("/").filter(Boolean);
    if (!p.length) { for (const k in st) delete st[k]; if (val) for (const id in val) st[id] = val[id] || {}; return; }
    const id = p[0];
    if (p.length === 1) { if (val == null) delete st[id]; else st[id] = val; }
    else { const e = st[id] || (st[id] = {}); let o = e; for (let i = 1; i < p.length - 1; i++) o = o[p[i]] || (o[p[i]] = {}); const k = p[p.length - 1]; if (val == null) delete o[k]; else o[k] = val; }
    const ts = st[id] && st[id].ts; if (typeof ts === "number") { const s = ts - Date.now(); if (s > skew || skew === 0) skew = s; }
  };
  const ev = m => { let o; try { o = JSON.parse(m.data); } catch (e) { return; } if (!o) return;
    if (m.type === "put") setAt(o.path, o.data);
    else if (m.type === "patch" && o.data && typeof o.data === "object") for (const k in o.data) setAt((o.path === "/" ? "" : o.path) + "/" + k, o.data[k]);
    onChange(st, Date.now() + skew); };
  const open = () => { if (dead) return; es = new EventSource(DB + "/rooms/" + code + ".json"); es.addEventListener("put", ev); es.addEventListener("patch", ev); es.onerror = () => onChange(st, Date.now() + skew, true); };
  open();
  return { close() { dead = true; try { es.close(); } catch (e) {} }, state: st, serverNow: () => Date.now() + skew };
}
