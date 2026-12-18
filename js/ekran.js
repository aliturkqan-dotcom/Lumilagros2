/* LUMİLAGROS 2.0 — proyektor: komandaların canlı nəticələri.
   Hər komanda = sinif kodu (otaq). Standart: 8a, 8b, 8c. Dəyişmək üçün: ekran.html?t=8a,8b,8c
   Ekran yalnız oxuyur, bazaya heç nə yazmır. Telefonu yatan şagirdin xalı itməsin deyə,
   görülən ən yüksək nəticə bu kompüterdə yadda saxlanılır ("Nəticələri sıfırla" ilə təmizlənir). */
import { watchRoom, DB } from "./net.js";
import { REJIM, TEAMS as DEF_TEAMS, HOST, roomCode, CONTROL_ROOM, plausiblePts, DEV } from "./config.js";
const $ = id => document.getElementById(id);
const qs = new URLSearchParams(location.search);
const TEAMS = (qs.get("t") || DEF_TEAMS.join(",")).split(",").map(s => s.trim().toLowerCase().replace(/[^a-z0-9-]/g, "")).filter(Boolean).slice(0, 4);
const COL = ["#ffb547", "#5ee6ff", "#ff6fae", "#9dffb0"];
const ROMAN = ["I", "II", "III", "IV", "V"];
const STAGES = ["Kristal bağı", "Qırılmış körpü", "Güzgülər mağarası", "Səssiz emalatxana", "Donmuş zaman gölü"];
const PARTS = ["Saatın açarı", "Dişli çarx", "Dəqiqə əqrəbi", "Saat əqrəbi", "Zaman kristalı"];
const ord = n => { const d = n % 10 ? n % 10 : n % 100 ? (n % 100) / 10 * 10 : 100; const m = { 1: "ci", 2: "ci", 3: "cü", 4: "cü", 5: "ci", 6: "cı", 7: "ci", 8: "ci", 9: "cu", 10: "cu", 20: "ci", 30: "cu", 40: "cı", 50: "ci", 60: "cı", 70: "ci", 80: "ci", 90: "cı", 100: "cü" }; return n + "-" + (m[d] || "ci"); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KEY = "lmg2_screen_" + REJIM + "_" + TEAMS.join("_");
let MEM; try { MEM = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { MEM = null; }
if (!MEM) MEM = { teams: {}, events: [] };
[...TEAMS, HOST].forEach(t => { MEM.teams[t] = MEM.teams[t] || { players: {} }; });
const saveMem = () => { try { localStorage.setItem(KEY, JSON.stringify(MEM)); } catch (e) {} };
const peerInfo = {}; // peer id → {k (last stage), p, f, key}
const LIVE = {}, JFS = {};
let SOUND = false, AC = null, dirty = true;

/* background dial with Roman numerals (echo of the poster clock) */
(() => { let s = '<circle r="96" fill="none" stroke="#f0c463" stroke-width="1.5"/><circle r="80" fill="none" stroke="#f0c463" stroke-width=".6"/>';
  for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, r1 = k % 5 ? 90 : 86; s += `<line x1="${Math.sin(a) * r1}" y1="${-Math.cos(a) * r1}" x2="${Math.sin(a) * 95}" y2="${-Math.cos(a) * 95}" stroke="#f0c463" stroke-width="${k % 5 ? .5 : 1.4}"/>`; }
  ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => { const a = i / 12 * Math.PI * 2; s += `<text x="${Math.sin(a) * 70}" y="${-Math.cos(a) * 70 + 4}" text-anchor="middle" font-family="Cinzel,serif" font-size="11" font-weight="700" fill="#f0c463">${n}</text>`; });
  $("dial").innerHTML = s; })();

/* join QR: the game is index.html next to this page */
const joinUrl = qs.get("join") || location.href.replace(/ekran\.html.*$/, "");
try { $("qr").innerHTML = window.qrSvg(joinUrl); } catch (e) { $("qr").remove(); }
$("joinurl").textContent = joinUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

function chime(big) { if (!SOUND) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime; (big ? [74, 78, 81, 86, 90] : [81, 86]).forEach((m, k) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); g.gain.setValueAtTime(.0001, t + k * .09); g.gain.exponentialRampToValueAtTime(.15, t + k * .09 + .01); g.gain.exponentialRampToValueAtTime(.0001, t + k * .09 + 1.4); o.connect(g); g.connect(AC.destination); o.start(t + k * .09); o.stop(t + k * .09 + 1.5); }); } catch (e) {} }
function flash(team) { const el = document.querySelector(`.team[data-t="${team}"]`); if (!el) return; el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600); }
function event(team, txt, big) { MEM.events.unshift({ t: Date.now(), team, txt }); MEM.events = MEM.events.slice(0, 40); flash(team); chime(big); dirty = true; }

function ingest(team, st, serverNow) {
  const T = MEM.teams[team]; let jf = 0, jfls = 0;
  for (const id in st) {
    const d = st[id]; if (!d || typeof d !== "object") continue;
    if (d.tch) { if (+d.jf > 0 && Date.now() / 1000 - +d.jf < 1800 && +d.jp !== 2) jf = Math.max(jf, +d.jf); continue; }
    if (typeof d.n !== "string" || !d.n.trim()) continue;
    const key = d.n.trim().toLowerCase().slice(0, 16), name = d.n.trim().slice(0, 16);
    const P = T.players[key] || (T.players[key] = { n: name, p: 0, s: 0, f: 0, c: +d.c || 0, first: Date.now() });
    const pi = peerInfo[id] || (peerInfo[id] = { k: 0 });
    const p = Math.min(5, Math.max(0, +d.p || 0)), f = d.f ? 1 : 0, s = plausiblePts(d.s, d.p, f), k = +d.k || 0;
    if (k >= 1 && k <= 5) pi.k = k;
    if (!P.seen) { P.seen = 1; if (!P.p && !P.s) event(team, `<b>${esc(name)}</b> oyuna qoşuldu`); }
    if (p > P.p) { const stg = pi.k ? pi.k - 1 : -1; event(team, `<b>${esc(name)}</b> ${stg >= 0 ? `${STAGES[stg]}: <i>${PARTS[stg]}</i> tapdı` : `yeni hissə tapdı (${p}/5)`}`); }
    if (f && !P.f) event(team, `<b>${esc(name)}</b> <i>saatı işə saldı!</i>`, true);
    P.n = name; P.p = Math.max(P.p, p); P.s = Math.max(P.s, s); P.f = Math.max(P.f, f); P.c = +d.c || 0; if (f && d.ft) P.ft = +d.ft;
    P.on = typeof d.ts === "number" ? serverNow - d.ts < 30000 : true; P.last = Date.now(); P.k = k; P.ls = d.ls ? 1 : 0;
    if (P.ls) jfls++;
  }
  // players whose entry disappeared from the room are offline (results are kept)
  const names = new Set(Object.values(st || {}).filter(d => d && typeof d.n === "string").map(d => d.n.trim().toLowerCase().slice(0, 16)));
  for (const k in T.players) if (!names.has(k)) T.players[k].on = false;
  JFS[team] = jf ? { jf, ls: jfls } : null;
  saveMem(); dirty = true;
}
function teamStats(team) {
  const pl = Object.values(MEM.teams[team].players), N = pl.length;
  const pts = pl.reduce((a, p) => a + p.s, 0), parts = pl.reduce((a, p) => a + p.p, 0), fin = pl.filter(p => p.f).length, on = pl.filter(p => p.on).length;
  const per = [0, 0, 0, 0, 0]; pl.forEach(p => { for (let i = 0; i < p.p; i++) per[i]++; }); // approximation: how many reached ≥ i+1 parts
  return { team, pl, N, pts, parts, fin, on, prog: N ? parts / (N * 5) : 0, per };
}
function crystalSVG(prog, col, id) {
  const h = 260, fillY = 20 + (1 - prog) * 220;
  const outline = "M50 4 L86 46 L80 236 L50 256 L20 236 L14 46 Z";
  return `<svg viewBox="0 0 100 260" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>
    <clipPath id="cl${id}"><path d="${outline}"/></clipPath>
    <linearGradient id="gr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity=".55"/></linearGradient>
    <filter id="gl${id}" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="6"/></filter></defs>
    <path d="${outline}" fill="rgba(155,92,255,.10)" stroke="rgba(255,240,210,.35)" stroke-width="1.5"/>
    <g clip-path="url(#cl${id})"><rect x="0" y="${fillY}" width="100" height="${h}" fill="url(#gr${id})" filter="url(#gl${id})" opacity=".55"/><rect x="0" y="${fillY}" width="100" height="${h}" fill="url(#gr${id})"/>
      <path d="M50 4 L50 256 M14 46 L50 70 L86 46" stroke="rgba(255,255,255,.35)" stroke-width="1.2" fill="none"/></g>
    ${[1, 2, 3, 4].map(k => `<line x1="8" x2="16" y1="${20 + 220 * (1 - k / 5)}" y2="${20 + 220 * (1 - k / 5)}" stroke="#f0c463" stroke-width="1.5"/>`).join("")}
  </svg>`;
}
function render() {
  if (!dirty) return; dirty = false;
  const S = TEAMS.map(teamStats);
  /* bonus: komandanın bütün (≥5) üzvü finalı bitirəndə +20; bunu ilk bitirən komandaya əlavə +30 */
  S.forEach(s => { s.base = s.pts; s.bonus = 0; s.done = s.N >= 5 && s.fin >= s.N; s.tEnd = s.done ? Math.max(...s.pl.map(p => p.ft || 0)) : Infinity; if (s.done) s.bonus = 20; });
  { const dn = S.filter(s => s.done && isFinite(s.tEnd)); if (dn.length) { const first = dn.reduce((a, b) => (b.tEnd < a.tEnd ? b : a)); first.bonus += 30; } }
  S.forEach(s => { s.pts = s.base + s.bonus; });
  const order = [...S].sort((a, b) => b.pts - a.pts || b.parts - a.parts || b.fin - a.fin), rk = {};
  order.forEach((s, i) => { const prev = order[i - 1]; rk[s.team] = !(s.pts || s.parts) ? 0 : (prev && prev.pts === s.pts && prev.parts === s.parts ? rk[prev.team] : i + 1); });
  $("teams").innerHTML = S.map((s, i) => { const col = COL[i % COL.length], r = rk[s.team];
    const top = [...s.pl].sort((a, b) => (b.f - a.f) || b.p - a.p || b.s - a.s).slice(0, 6);
    return `<section class="team" data-t="${s.team}" style="--c:${col}" aria-label="Komanda ${s.team.toUpperCase()}">
      <div class="thead"><span class="tname">${esc(s.team.toUpperCase())}</span>${FINST && FINST.w === s.team ? `<span class="rank r1">★ QALİB</span>` : (r ? `<span class="rank r${r}">${ord(r)} yer</span>` : "")}</div>
      <div class="pts"><b>${s.pts.toLocaleString("az")}</b><span>xal${s.bonus ? ` · +${s.bonus} bonus` : ""}</span></div>
      <div class="body"><div class="crys">${crystalSVG(s.prog, col, i)}<span class="pct">${Math.round(s.prog * 100)}%</span></div>
        <div><div class="stats"><div><b>${s.on}</b>onlayn</div><div><b>${s.parts}</b>hissə</div><div><b>${s.fin}</b>final</div></div>
          <ol class="players">${top.length ? top.map((p, k) => `<li class="${p.on ? "" : "off"}"><b>${ROMAN[k] || k + 1}</b><span>${esc(p.n)}${p.f ? '<span class="fin">final</span>' : ""}</span><em><small>${p.p}/5</small> ${p.s}</em></li>`).join("") : '<li class="empty">Komanda hələ qoşulmayıb. QR kodu skan edin və «' + esc(s.team.toUpperCase()) + '» seçin.</li>'}</ol></div></div>
      <p class="prcap">Ən azı neçə hissə tapanlar</p><div class="partsrow" aria-label="Ən azı neçə hissə tapanlar">${s.per.map((n, k) => `<div><i>${ROMAN[k]}</i><b>${n}</b></div>`).join("")}</div>
    </section>`; }).join("");
  const ev = MEM.events.slice(0, 8);
  $("tick").innerHTML = ev.length ? ev.map(e => { const i = TEAMS.indexOf(e.team); const ago = Math.max(0, Math.round((Date.now() - e.t) / 60000)); return `<li style="--c:${COL[i % COL.length]}"><i>${esc(e.team.toUpperCase())}</i>${e.txt}<small>${ago ? ago + " dəq" : "indicə"}</small></li>`; }).join("") : '<li class="empty">Hələ hadisə yoxdur — ilk hissəni kim tapacaq?</li>';
  { const hp = Object.values(MEM.teams[HOST].players), hf = hp.filter(p => p.f).length, ho = hp.filter(p => p.on).length, el = $("host");
    if (el) { el.classList.toggle("hide", !hp.length); el.innerHTML = `<b>8İ — ev sahibləri</b> <span>yarışdan kənar</span> · ${ho} şagird onlayn · ${hf} final`; } }
  const ALL = [...TEAMS, HOST], jf = ALL.map(t => JFS[t]).filter(Boolean);
  if (jf.length) { const ls = jf.reduce((a, x) => a + x.ls, 0), n = ALL.reduce((a, t) => a + Object.values(MEM.teams[t].players).filter(p => p.on).length, 0); $("jf").textContent = `Birgə final: işıqlar saata uçur — ${ls} / ${Math.max(n, ls)}`; $("jf").classList.remove("hide"); } else $("jf").classList.add("hide");
}
/* live clock + connection */
setInterval(() => { const d = new Date(); $("clock").textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); render(); }, 1000);
setInterval(() => { dirty = true; }, 15000);
const setLive = () => { const ok = TEAMS.every(t => LIVE[t] === true), bad = TEAMS.some(t => LIVE[t] === false); const el = $("live"); el.className = "live " + (ok ? "on" : bad ? "off" : ""); el.querySelector("span").textContent = ok ? "Canlı" : bad ? "Bağlantı yoxdur — yenidən cəhd edilir" : "Qoşulur…"; };
[...TEAMS, HOST].forEach(t => { watchRoom(roomCode(t), (st, now, err) => { if (t !== HOST) LIVE[t] = !err; setLive(); if (!err) ingest(t, st, now); }); });
/* qalib elanı: nəzarət otağı */
let FINST = null;
watchRoom(roomCode(CONTROL_ROOM), (st, now, err) => { if (err || !st) return; const f = st.fin; FINST = f && +f.on === 1 ? { w: String(f.w || "").toLowerCase() } : null; dirty = true; });
async function sendFin(on, w) { try { await fetch(DB + "/rooms/" + roomCode(CONTROL_ROOM) + "/fin.json", { method: "PUT", body: JSON.stringify({ on: on ? 1 : 0, w: w || "", ts: { ".sv": "timestamp" } }) }); } catch (x) {} }
let CONF = 0;
$("winb").onclick = () => { const b = $("winb"); if (!CONF) { CONF = 1; b.textContent = "Əminsiniz? Yenidən basın"; setTimeout(() => { CONF = 0; b.textContent = "Qalibi elan et"; }, 5000); return; }
  CONF = 0; b.textContent = "Qalibi elan et"; const S = TEAMS.map(teamStats); S.forEach(s => { s.base = s.pts; s.bonus = 0; s.done = s.N >= 5 && s.fin >= s.N; s.tEnd = s.done ? Math.max(...s.pl.map(p => p.ft || 0)) : Infinity; if (s.done) s.bonus = 20; });
  { const dn = S.filter(s => s.done && isFinite(s.tEnd)); if (dn.length) { const first = dn.reduce((a, c) => (c.tEnd < a.tEnd ? c : a)); first.bonus += 30; } }
  S.forEach(s => { s.pts = s.base + s.bonus; }); const top = [...S].sort((a, c) => c.pts - a.pts || c.parts - a.parts || c.fin - a.fin)[0]; if (top) sendFin(1, top.team); };
$("winc").onclick = () => { sendFin(0, ""); };
render();
$("snd").onclick = () => { SOUND = !SOUND; $("snd").textContent = SOUND ? "Səs: açıq" : "Səs: bağlı"; $("snd").setAttribute("aria-pressed", SOUND ? "true" : "false"); chime(); };
$("full").onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) {} };
let rt = 0; $("reset").onclick = () => { if (!rt) { $("reset").textContent = "Əminsən? Yenə bas"; rt = setTimeout(() => { rt = 0; $("reset").textContent = "Nəticələri sıfırla"; }, 4000); return; } clearTimeout(rt); rt = 0; MEM = { teams: {}, events: [] }; TEAMS.forEach(t => MEM.teams[t] = { players: {} }); saveMem(); $("reset").textContent = "Nəticələri sıfırla"; location.reload(); };
if (REJIM === "sinaq") { const sb = document.querySelector(".sub"); sb.textContent = "Sınaq rejimi — nəticələr əsas yarışa düşmür"; sb.style.color = "#9dffc8"; }
if (DEV && qs.has("test")) window.__EK = { MEM, render: () => { dirty = true; render(); } };
