/* LUMİLAGROS 2.0 — əsas oyun: vəziyyət, idarəetmə, kamera, kinematik səhnələr, şəbəkə, müəllim paneli. */
import { THREE, QP, TIER, IS_TOUCH, DYN, makeRenderer, makeComposer, resize, render, glowTex, glowSprite, canvasTex, saveTier, crystalMat, FONT_UI, RN as _RN } from "./gfx.js";
import { G } from "./state.js";
import { buildWorld, STG, OB, ANN, TW, IN0, H, setBanner, setWinner, R } from "./world.js";
import { buildStages, setupGate1, restoreStages, stageAnim, closeStageVisuals, STAGE_FN, dig2, PN, RN, angd, clamp } from "./stages.js";
import { Character, CHARS, UI_ORDER } from "./characters.js";
import * as A from "./audio.js";
import { joinRoom, isTeacherLink, MY_ID, watchRoom } from "./net.js";
import { REJIM, roomCode, roomOfTeam, FINAL_ROOM, CONTROL_ROOM, HOST, plausiblePts, DEV, checkPin, SLOGAN, NATIONAL } from "./config.js";

const $ = id => document.getElementById(id);
export const ord = n => { const d = n % 10 ? n % 10 : n % 100 ? n % 100 : 100; const m = { 1: "ci", 2: "ci", 3: "cü", 4: "cü", 5: "ci", 6: "cı", 7: "ci", 8: "ci", 9: "cu", 10: "cu", 20: "ci", 30: "cu", 40: "cı", 50: "ci", 60: "cı", 70: "ci", 80: "ci", 90: "cı", 100: "cü" }; return n + "-" + (m[d] || "ci"); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const LS = "lumilagros_20" + (REJIM === "sinaq" ? "_sinaq" : "");
const TEST = DEV && new URLSearchParams(location.search).has("test");
const DTMAX = DEV && new URLSearchParams(location.search).has("fast") ? .2 : .05;
const reduceMotion = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
let sc, cam, W, hero = null, NAME = "", CODE = "", CH = 3, TEACH = false, RM = null, PEERS = [], KO = 0, KICK = 0, REJ = 0, WSEEN;
const keys = {}, J = { id: null, x0: 0, y0: 0, dx: 0, dy: 0 }, L = { id: null, x: 0, y: 0 };
const TJ = { epoch: 0, phase: 0, ko: 0, kl: "", ka: 0, ws: 0 }, JF = { epoch: 0, on: false, climax: 0, solo: false, frac: 0, ct: 0, tm: 0, cnt: 0, tot: 1 };
const partsN = () => G.S ? G.S.parts.reduce((a, b) => a + b, 0) : 0;
const snd = A.play;
const ovOpen = () => !!document.querySelector(".ov:not(.hide)");

/* ---------- toasts / ui helpers ---------- */
function toast(t) { const e = $("toast"); e.textContent = t; e.classList.remove("on"); void e.offsetWidth; e.classList.add("on"); }
const ACC = ["#f0c463", "#9b5cff", "#6fd8ff", "#ff8ad8", "#ffd27a", "#c79bff"];
function confetti(n) { if (reduceMotion) return; for (let k = 0; k < (n || 60); k++) { const d = document.createElement("i"); d.className = "cf"; d.style.cssText = `left:${Math.random() * 100}vw;background:${ACC[k % 6]};animation-delay:${Math.random() * .6}s;animation-duration:${1.8 + Math.random() * 1.6}s`; document.body.appendChild(d); setTimeout(() => d.remove(), 4400); } }
function msg(t, c) { const e = $("qm"); e.textContent = t; e.className = c || ""; }
G.toast = toast;

/* ---------- particles (one Points cloud) ---------- */
const NP = 600; let P = null;
function initParticles() {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(NP * 3).fill(-999), col = new Float32Array(NP * 3), size = new Float32Array(NP);
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setAttribute("size", new THREE.BufferAttribute(size, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uMap: { value: glowTex() }, uScale: { value: 300 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: "attribute float size; varying vec3 vC; void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=size*300./-mv.z; gl_Position=projectionMatrix*mv; }",
    fragmentShader: "uniform sampler2D uMap; varying vec3 vC; void main(){ vec4 t=texture2D(uMap,gl_PointCoord); gl_FragColor=vec4(vC*t.a*1.1, t.a); }" });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; sc.add(pts);
  P = { g, pos, col, size, v: new Float32Array(NP * 3), life: new Float32Array(NP), max: new Float32Array(NP).fill(1), c: [], s0: new Float32Array(NP), grav: new Float32Array(NP), i: 0 };
  for (let k = 0; k < NP; k++) P.c.push(new THREE.Color());
}
function spawn(x, y, z, vx, vy, vz, life, color, size = .25, grav = 0) { const i = P.i = (P.i + 1) % NP; P.pos[i * 3] = x; P.pos[i * 3 + 1] = y; P.pos[i * 3 + 2] = z; P.v[i * 3] = vx; P.v[i * 3 + 1] = vy; P.v[i * 3 + 2] = vz; P.life[i] = P.max[i] = life; P.c[i].set(color); P.s0[i] = size; P.grav[i] = grav; }
function burst(x, y, z, n, color, speed = 5, size = .3, grav = 2) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, e = (Math.random() - .3) * 1.2, s = speed * (.5 + Math.random() * .8); spawn(x, y, z, Math.cos(a) * s * Math.cos(e), Math.sin(e) * s + 2, Math.sin(a) * s * Math.cos(e), 1.2 + Math.random() * 1.3, color, size * (.6 + Math.random() * .8), grav); } }
function stepParticles(dt) {
  for (let i = 0; i < NP; i++) { if (P.life[i] > 0) { P.life[i] -= dt; P.v[i * 3 + 1] -= P.grav[i] * dt; P.pos[i * 3] += P.v[i * 3] * dt; P.pos[i * 3 + 1] += P.v[i * 3 + 1] * dt; P.pos[i * 3 + 2] += P.v[i * 3 + 2] * dt; P.v[i * 3] *= .985; P.v[i * 3 + 2] *= .985; const f = Math.max(0, P.life[i] / P.max[i]); const c = P.c[i]; P.col[i * 3] = c.r * f; P.col[i * 3 + 1] = c.g * f; P.col[i * 3 + 2] = c.b * f; P.size[i] = P.s0[i] * (.4 + f * .6); } else if (P.size[i]) { P.size[i] = 0; P.pos[i * 3 + 1] = -999; } }
  P.g.attributes.position.needsUpdate = P.g.attributes.color.needsUpdate = P.g.attributes.size.needsUpdate = true;
}

/* ---------- state / save ---------- */
const load = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
const newS = () => ({ parts: [0, 0, 0, 0, 0], sub: [0, 0, 0, 0, 0], pts: 0, wrong: 0, fin: 0, finT: 0, rt: Date.now(), g1: R(0, 2), d3: 0, q5: null, log: [], k: 0, ks: 0, ls: 0, sg: 0 });
function save() { const S = G.S; if (TEACH || !S) return; try { const o = load(); o[NAME] = { ch: CH, parts: S.parts, sub: S.sub, pts: S.pts, wrong: S.wrong, fin: S.fin, finT: S.finT, rt: S.rt, g1: S.g1, d3: S.d3, log: S.log.slice(-100), code: CODE }; o.__last = { name: NAME, code: CODE, ch: CH }; localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
G.save = save;
function hud() { const n = partsN(), S = G.S; $("hp").innerHTML = `<span class="pips">${RN.map((r, k) => `<i class="${S.parts[k] ? "on" : ""}" title="${PN[k]}">${r}</i>`).join("")}</span><b>${n}/5</b>`; $("hs").innerHTML = `${ICON.star}<b>${S.pts}</b> xal`; A.setMusicLevel(n); if (hero && hero.setSun) hero.setSun(S.pts); }
function pub() { if (!RM || !G.S) return; const S = G.S, Qs = G.Qs; try { const o = { n: NAME, c: CH, p: partsN(), s: S.pts, t: S.rt, f: S.fin ? 1 : 0, ft: S.finT || 0, k: S.k || 0, tr: Qs ? Qs.tries : 0, ks: S.ks || 0, ls: S.ls || 0, sg: S.sg || 0, tch: TEACH ? 1 : 0, tm: CODE, v: 2, qx: Qs && Qs.qtx ? String(Qs.qtx).slice(0, 200) : "", qa: Qs && Qs.qau ? Qs.qau : "" }; if (TEACH) { o.jf = TJ.epoch; o.jp = TJ.phase; o.ko = TJ.ko; o.kl = TJ.kl; o.ka = TJ.ka; o.ws = TJ.ws; } RM.presence(o).catch(() => {}); } catch (e) {} }

/* ---------- questions ---------- */
function openStage(i) {
  const S = G.S; if (G.Qs || TEACH || W.inside || W.auto) return; if (solvedAlready(i)) { toast("Bu sualı artıq həll etmisən"); return; }
  G.Qs = { i, tries: 0, hint: 0, done: false }; S.k = i + 1; S.ks = Date.now();
  $("qt").innerHTML = `<span class="rn">${RN[i]}</span> ${STG[i].name} <small>${PN[i]}</small>`; msg(""); $("hintb").classList.add("hide"); $("qbody").onclick = null; STAGE_FN[i]();
  $("qp").classList.remove("hide"); document.body.classList.add("q-open"); $("act").classList.add("hide"); J.id = null; J.dx = J.dy = 0; $("joy").classList.add("hide"); snd("hint"); pub();
}
function closeQ() { if (!G.Qs) return; const f = G.Qs.i === 5, qi = G.Qs.i; closeStageVisuals(qi); G.Qs = null; G.S.k = 0; $("qp").classList.add("hide"); document.body.classList.remove("q-open"); $("qbody").onclick = null; if (f) exitTower(); pub(); }
function solvedAlready(i) { const S = G.S; return i < 5 ? !!(S.parts[i] || S.sub[i] >= 1) : !!S.fin; }
function attempt(ok, bad) {
  const Qs = G.Qs, S = G.S;
  if (ok) { if (solvedAlready(Qs.i)) { snd("ok"); msg("Bu sualı artıq həll etmisən — xal təkrar verilmir", "good"); return 1; } const g = Qs.hint ? 6 : Qs.tries > 0 ? 8 : 10; if (String(CODE).toLowerCase() !== HOST) S.pts += g; S.rt = Date.now(); S.log.push({ st: Qs.i, tries: Qs.tries, hint: Qs.hint, pts: g, t: Date.now() }); snd("ok"); A.vib(40); msg(String(CODE).toLowerCase() === HOST ? "Düzgündür!" : `Düzgündür! +${g} xal`, "good"); hud(); save(); pub(); W.pulse = Math.max(W.pulse, .6); return g; }
  Qs.tries++; S.wrong++; snd("bad"); A.vib([60, 40, 60]); W.bump = .4; msg(bad + (Qs.tries >= 2 && !Qs.hint ? " Başındakı işıqdan ipucu ala bilərsən." : " Yenidən sına."), "bad"); if (Qs.tries >= 2 && !Qs.hint) $("hintb").classList.remove("hide"); save(); pub(); return 0;
}
function useHint() { const Qs = G.Qs; if (!Qs || Qs.hint || Qs.done) return; Qs.hint = 1; W.pulse = 1; snd("hint"); const t = Qs.hintFn ? Qs.hintFn() : ""; msg(t, "hint"); $("hintb").classList.add("hide"); if (Qs.hintDraw) Qs.hintDraw(); }
function done(i, delay, after) { G.Qs.done = true; setTimeout(() => { closeQ(); if (after) after(); givePart(i); }, delay); }
function givePart(i) {
  const S = G.S; if (S.parts[i]) return; S.parts[i] = 1; S.rt = Date.now(); S.k = 0; W.burst = 1; W.pulse = 1.4; W.celebrate = 1.4; snd("win"); A.vib([40, 30, 40]);
  toast(`Tapdın: ${PN[i]}!`); confetti(40); hud(); save(); pub();
  const s = STG[i]; s.portal.target = 1; setTimeout(() => { snd("portal"); toast("Qayıdış portalı açıldı — meydana qayıtmaq üçün içindən keç"); }, 2600);
  if (partsN() === 5) setTimeout(() => toast("5 hissə hazırdır! Qülləyə qayıt"), 5200);
}
Object.assign(G, { attempt, done, closeQ, givePart, msg });

/* ---------- room / multiplayer ---------- */
let CONN = 0, RMERR = "", ROOMN = "", FIN = null, CTL = null;
function roomUi() { const b = $("rmb"); if (!b) return; if (RM) { const o = PEERS.filter(p => !p.isMe).length; b.innerHTML = `${ICON.people}<b>${o + 1}</b>`; b.classList.remove("warn"); b.title = "Otaq: " + (CODE_SHOW || CODE.toUpperCase()) + " — " + (o + 1) + " nəfər"; } else { b.innerHTML = `${ICON.people}<b>tək</b>`; b.classList.add("warn"); b.title = "Otağa qoşulmayıb"; } }
async function connect() {
  if (CONN) return; CONN = 1; RMERR = "";
  try { RM = await Promise.race([joinRoom(roomCode(ROOMN || roomOfTeam(CODE))), new Promise((_, x) => setTimeout(() => x("otaq xidməti cavab vermir"), 6000))]); PEERS = RM.peers(); RM.onPeers(c => { PEERS = c.peers; onPeers(); roomUi(); }); pub(); }
  catch (e) { RM = null; RMERR = String(e && e.message || e); }
  CONN = 0; $("solo").classList.toggle("hide", !!RM); $("solo").textContent = RM ? "" : "Tək oyun rejimi: digər şagirdlər görünmür. " + RMERR; roomUi();
}
setInterval(() => { if (G.S && !RM && !CONN && !KICK) connect(); else roomUi(); }, 8000);

/* ---------- final meydanı: qalib elan olunanda hamı bir otağa toplaşır ---------- */
function watchControl() {
  if (CTL) return; let base = null;
  try { CTL = watchRoom(roomCode(CONTROL_ROOM), (st, now, err) => { if (err || !st) return; const f = st.fin; const ts = f ? +f.ts || 0 : 0;
    if (base === null) { base = ts; return; }              /* səhifə açılanda mövcud elan nəzərə alınmır */
    if (!f || ts === base) return; base = ts;
    if (+f.on === 1 && !FIN) gotoFinal(String(f.w || "").toLowerCase()); }); } catch (e) {}
}
async function gotoFinal(win) {
  if (FIN || !G.S) return; FIN = { win };
  try { if (G.Qs) closeQ(); } catch (e) {}
  try { RM && RM.leave(); } catch (e) {} RM = null; PEERS = []; KICK = 0; try { syncGhosts(); } catch (e) {}
  ROOMN = FINAL_ROOM; CODE_SHOW = "FİNAL"; await connect();
  try { if (W.inside) exitTower(); if (W.balc) toBalcony(); } catch (e) {}
  const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * 6, x = +(Math.sin(a) * r).toFixed(1), z = +(10 + Math.cos(a) * r).toFixed(1);
  try { W.hero.position.set(x, H(x, z), z); W.vx = W.vz = 0; } catch (e) {}
  if (win && String(CODE).toLowerCase() === win) { try { const s = glowSprite(0xffd45a, 7, .5); s.position.set(0, 2.4, 0); W.hero.add(s); } catch (e) {} toast("★ Sizin komanda qalib oldu: " + win.toUpperCase() + "!"); }
  else toast("Final meydanı. Qalib komanda: " + (win ? win.toUpperCase() : "?"));
  try { const b = document.createElement("div"); b.id = "finb"; b.textContent = "★ Qalib komanda: " + (win ? win.toUpperCase() : "?") + " ★"; b.style.cssText = "position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:60;padding:.5rem 1.4rem;border-radius:999px;background:linear-gradient(180deg,#ffe6a6,#d49a35);color:#2a1660;font:700 1.3rem Cinzel,serif;box-shadow:0 0 30px rgba(240,196,99,.7);pointer-events:none"; document.body.appendChild(b); } catch (e) {}
  try { snd("star"); } catch (e) {}
}
let CODE_SHOW = "";
function players() {
  const out = [], S = G.S, Qs = G.Qs; if (S && !TEACH) out.push({ me: 1, peer: "~me", n: NAME, p: partsN(), s: S.pts, t: S.rt, f: S.fin ? 1 : 0, ft: S.finT || 0, k: S.k || 0, tr: Qs ? Qs.tries : 0, ks: S.ks || 0, ls: S.ls || 0 });
  PEERS.forEach(p => { const d = p.presence; if (p.isMe || !d || d.tch || typeof d.n !== "string") return; const pp = Math.min(5, Math.max(0, +d.p || 0)); out.push({ sus: (+d.s || 0) > plausiblePts(d.s, d.p, d.f) || (+d.p || 0) > 5, peer: p.peer, n: d.n.slice(0, 16), p: pp, s: plausiblePts(d.s, d.p, d.f), t: +d.t || 0, f: d.f ? 1 : 0, ft: +d.ft || 0, k: +d.k || 0, tr: +d.tr || 0, ks: +d.ks || 0, ls: d.ls ? 1 : 0 }); });
  return out;
}
const rkv = a => a.f ? 6 : a.p, ranked = () => players().sort((a, b) => rkv(b) - rkv(a) || b.s - a.s || a.t - b.t);
const stTxt = p => p.f ? `final tamam, ${p.s} xal` : `${p.p}/5 hissə, ${p.s} xal`;
function showRank() {
  const Lr = ranked(); let h = ""; Lr.slice(0, 10).forEach((p, k) => h += `<li class="${p.me ? "me" : ""}"><b>${k + 1}</b><span>${esc(p.n)}</span><em>${stTxt(p)}</em></li>`);
  if (!Lr.length) h = "<li class='empty'>Hələ heç kim yoxdur.</li>"; const me = Lr.findIndex(p => p.me), fin = Lr.filter(p => p.f).sort((a, b) => a.ft - b.ft)[0];
  $("rkl").innerHTML = h; $("rkm").innerHTML = (me < 0 ? "" : `Sən ${ord(me + 1)} yerdəsən — ${G.S.fin ? "final tamam" : partsN() + "/5 hissə"}, ${G.S.pts} xal`) + (fin ? `<br><span class="sm">Qülləyə ilk çatan: ${esc(fin.n)}</span>` : "") + (RM ? "" : `<br><span class="sm">Tək oyun: reytinq yalnız bu cihazdadır.</span>`);
  $("rk").classList.remove("hide");
}

/* ---------- ghosts (other players) ---------- */
const GH = {};
function syncGhosts() {
  if (!W) return; const seen = {}; let cnt = Object.keys(GH).length;
  PEERS.forEach(p => { const d = p.presence; if (p.isMe || !d || d.tch || typeof d.n !== "string" || !isFinite(d.x) || !isFinite(d.z)) return; const id = p.peer; seen[id] = 1; let q = GH[id]; const c = [0, 1, 2, 3].includes(d.c) ? d.c : 0, nm = d.n.slice(0, 16);
    if (!q || q.c !== c) { if (!q && cnt >= 40) return; if (q) sc.remove(q.ch.root); else cnt++; const ch = new Character(c, { shadows: false }); sc.add(ch.root); q = GH[id] = { ch, c, nm: null, x: +d.x, z: +d.z, y: 0, ry: 0, sg: d.sg || 0, ls: d.ls ? 1 : 0, wvT: d.wv || 0, wave: 0, sp: 0 }; ch.root.position.set(+d.x, H(+d.x, +d.z), +d.z);
      q.far = glowSprite(CHARS[c].lamp, 2.4, .9); q.far.visible = false; sc.add(q.far); q.pool = mkLightPool(CHARS[c].lamp); }
    const isW = !!(FIN && String(d.tm || "").toLowerCase() === FIN.win), lab = (isW ? "★ " : "") + nm;
    if (q.nm !== lab) { q.nm = lab; q.ch.addNameTag(lab, isW ? "#ffd45a" : "#fff"); } q.ch.setSun(plausiblePts(d.s, d.p, d.f));
    if (isW && !q.win) { q.win = 1; try { const s = glowSprite(0xffd45a, 7, .5); s.position.set(0, 2.4, 0); q.ch.root.add(s); } catch (e) {} }
    if (d.wv && d.wv !== q.wvT) { q.wvT = d.wv; q.wave = +d.wd > 0 && +d.wd <= 5 ? +d.wd : 4.2; }
    q.tx = clamp(+d.x, -400, 400); q.tz = clamp(+d.z, -400, 400); q.ta = +d.a || 0; q.ty = clamp(+d.y || 0, 0, 8); q.np = +d.p || 0;
    if ((d.sg || 0) !== q.sg) { q.sg = d.sg || 0; sigBeam(q.ch.root.position.x, q.ch.root.position.z, q.ch.root.position.y); }
    if (d.ls && !q.ls) { q.ls = 1; flyLight(q.ch.root.position); } if (!d.ls) q.ls = 0; });
  for (const id in GH) if (!seen[id]) { sc.remove(GH[id].ch.root); sc.remove(GH[id].far); sc.remove(GH[id].pool); delete GH[id]; }
}
function mkLightPool(col) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 7), new THREE.MeshBasicMaterial({ map: glowTex(), color: new THREE.Color(col).multiplyScalar(.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; sc.add(m); return m; }
function ghostsUpdate(dt, t) {
  const h = W.hero.position;
  for (const id in GH) { const q = GH[id], r = q.ch.root, dx = q.tx - r.position.x, dz = q.tz - r.position.z, k = Math.min(1, dt * 8); const ox = r.position.x, oz = r.position.z;
    r.position.x += dx * k; r.position.z += dz * k; q.y += (q.ty - q.y) * k; r.position.y = (q.ty > 5 ? 0 : H(r.position.x, r.position.z)) + q.y;
    const sp = Math.hypot(r.position.x - ox, r.position.z - oz) / Math.max(dt, 1e-3); q.sp += (sp - q.sp) * Math.min(1, dt * 6);
    if (q.wave > 0) { q.wave -= dt; if (Math.hypot(dx, dz) > .35) q.wave = 0; }
    const fa = q.wave > 0 ? Math.atan2(cam.position.x - r.position.x, cam.position.z - r.position.z) : q.ta; r.rotation.y += angd(fa, r.rotation.y) * Math.min(1, dt * 10);
    const dd = Math.hypot(r.position.x - h.x, r.position.z - h.z), near = dd < 55;
    r.visible = near; q.far.visible = !near && dd < 120; if (q.far.visible) q.far.position.set(r.position.x, r.position.y + 2, r.position.z);
    if (near) { q.ch.update(dt, t, { speed: q.sp, grounded: q.y < .05 || q.ty > 5, wave: q.wave, vy: 0 }); q.ch.setLampPower(Math.min(1, .3 + q.np * .14)); if (q.ch.tag) q.ch.tag.visible = dd < 30; }
    q.pool.visible = near && !W.inside; if (q.pool.visible) { const ry = r.rotation.y; q.pool.position.set(r.position.x + Math.sin(ry) * 3.2, H(r.position.x + Math.sin(ry) * 3.2, r.position.z + Math.cos(ry) * 3.2) + .08, r.position.z + Math.cos(ry) * 3.2); q.pool.rotation.z = ry; }
  }
}
function sendPos(t) {
  if (!RM || !G.S || TEACH || !W.go) return; if (t * 1000 - (W.lastSend || 0) < 140) return; const h = W.hero, ins = W.inside;
  const px = ins ? 0 : +h.position.x.toFixed(1), pz = ins ? TW.z + 8 : +h.position.z.toFixed(1), ry = +h.rotation.y.toFixed(2), py = ins ? 0 : +(W.balc ? 5.4 : W.jy).toFixed(1);
  if (px !== W.sx || pz !== W.sz || ry !== W.sr || py !== W.sy) { W.sx = px; W.sz = pz; W.sr = ry; W.sy = py; W.lastSend = t * 1000; try { RM.presence({ x: px, z: pz, a: ry, y: py }).catch(() => {}); } catch (e) {} }
}

/* ---------- signals / light ---------- */
function sigBeam(x, z, y) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 30, 12, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff2a0).multiplyScalar(1.1), transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, (y || 0) + 15, z); sc.add(m); W.sigs.push({ m, t: 0 }); }
function flyLight(p) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(0xffe08a).multiplyScalar(1.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); s.scale.setScalar(2.2); s.renderOrder = 12; sc.add(s); W.fly.push({ s, x: p.x, y: p.y + 2.2, z: p.z, t: 0 }); }
function doWave(auto) { if (!W || !W.go || TEACH || W.inside || (G.Qs && !auto)) return; const du = auto ? 3 : 4.2; W.wv = du; snd("wave"); if (RM) { try { RM.presence({ wv: Date.now(), wd: du }).catch(() => {}); } catch (e) {} } }

/* ---------- teacher ---------- */
function doKick() { KICK = 1; try { RM && RM.leave(); } catch (e) {} RM = null; PEERS = []; try { syncGhosts(); } catch (e) {} roomUi(); $("kick").classList.remove("hide"); }
function kickCheck() { if (TEACH || !RM || KICK) return; const me = PEERS.find(p => p.isMe); if (!me) return; for (const p of PEERS) { const d = p.presence; if (p.isMe || !d || !d.tch || !(+d.ko > 0) || +d.ko <= KO) continue; KO = +d.ko; if (Date.now() - KO > 60000 || Date.now() - REJ < 8000) continue; if (d.ka || String(d.kl || "").split(",").includes(me.peer)) { doKick(); return; } } }
function wsCheck() { if (TEACH || !RM || KICK) return; for (const p of PEERS) { const d = p.presence; if (p.isMe || !d || !d.tch) continue; const w = +d.ws || 0; if (WSEEN === undefined) { WSEEN = w; continue; } if (w > 0 && w !== WSEEN) { WSEEN = w; doWave(1); } } }
function onPeers() { if (!W) return; kickCheck(); if (KICK) return; wsCheck(); syncGhosts(); updTower(); teachSync(); if (TEACH) tpDraw(); }
function updTower() {
  if (!W || !G.S) return; const T = W.T, Pl = players(), fin = Pl.filter(p => p.f).sort((a, b) => a.ft - b.ft || a.n.localeCompare(b.n)), sig = fin.map(p => p.n).join("|");
  setBanner(T, fin.length, Math.max(Pl.length, fin.length)); if (sig === T.sig) return; const old = T.sig ? T.sig.split("|") : []; T.sig = sig;
  T.wins.forEach((w, k) => { const nm = fin[k] ? fin[k].n : null; if (w.name !== nm) { w.name = nm; T.setWindow(w, nm); } });
  const nw = fin.filter(p => !old.includes(p.n) && !p.me); if ((old.length || fin.length) && nw.length && W.go) { snd("star"); toast(`${nw[nw.length - 1].n} saatı işə saldı!`); }
}
let KC = "", KCt = 0;
function tpDraw() {
  const Pl = players().sort((a, b) => rkv(b) - rkv(a) || b.s - a.s), now = Date.now(), nf = Pl.filter(p => p.f).length, ls = Pl.filter(p => p.ls).length;
  $("tpn").textContent = `${CODE.toUpperCase()}${REJIM === "sinaq" ? " (sınaq)" : ""} — ${Pl.length} şagird, ${nf} final, ${ls} işıq göndərib`;
  let h = "<table><thead><tr><th>Ad</th><th>Hissə</th><th>Xal</th><th>İndi harada</th><th></th></tr></thead><tbody>";
  Pl.forEach(p => { const where = p.k >= 1 && p.k <= 5 ? STG[p.k - 1].name : p.k === 6 ? "Qüllə: saat tapşırığı" : p.f ? "Balkonda / meydanda" : "Meydanda / gəzir", mins = p.k && p.ks ? Math.floor((now - p.ks) / 60000) : 0, stuck = p.k && (p.tr >= 3 || (p.ks && now - p.ks > 180000));
    h += `<tr class="${stuck ? "stuck" : ""}"><td>${esc(p.n)}</td><td>${p.f ? "final" : p.p + "/5"}</td><td>${p.s}</td><td>${where}${p.k ? `, səhv: ${p.tr}${mins ? `, ${mins} dəq` : ""}` : ""}${stuck ? " ⚠" : ""}${p.sus ? " <b class='sus'>şübhəli xal</b>" : ""}</td><td><button class="kx" data-k="${esc(p.peer)}">${KC === p.peer ? "Əminsən?" : "Çıxar"}</button></td></tr>`; });
  $("tb").innerHTML = h + "</tbody></table>" + (Pl.length ? "" : "<p class='sm'>Hələ heç kim qoşulmayıb.</p>") + "<p class='sm'>⚠ — 3+ səhv və ya 3 dəqiqədən çox eyni tapşırıqda. «Şübhəli xal» — göndərilən xal tapılan hissələrdən çoxdur (avtomatik azaldılıb).</p>";
}
function teachSync() { let best = null; PEERS.forEach(p => { const d = p.presence; if (p.isMe || !d || !d.tch || !(+d.jf > 0)) return; if (!best || +d.jf > +best.jf) best = d; });
  if (!best || !W) return; const e = +best.jf, ph = +best.jp || 1; if (!JF.seen) { JF.seen = 1; if (Date.now() / 1000 - e > 120) { JF.epoch = e; return; } } if (e !== JF.epoch) { JF.epoch = e; startJoint(false); } if (ph >= 2 && JF.on && !JF.climax) startClimax(); }

/* ---------- tower final ---------- */
const fmtT = T => { const m = ((T % 720) + 720) % 720, h = Math.floor(m / 60) || 12; return String(h).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
function enterTower() {
  if (G.Qs || W.inside || partsN() < 5 || G.S.fin || W.auto || TEACH) return; const I = W.I; W.inside = true; G.Qs = { i: 5, tries: 0, hint: 0, done: false, step: 0, T: 220 }; G.S.k = 6; G.S.ks = Date.now();
  W.hero.position.set(IN0 - 3.4, 0, 3); W.hero.rotation.y = 0; W.vx = W.vz = 0; I.gear.visible = I.mh.visible = I.hh.visible = I.crystal.visible = I.key.visible = false; I.pos(220); I.light.intensity = 25; I.fill.intensity = 18; I.key.rotation.z = 0;
  $("qt").innerHTML = `<span class="rn">XII</span> Qüllənin içi`; msg(""); $("hintb").classList.add("hide"); $("qbody").onclick = null;
  G.Qs.hintFn = () => "√2500 = 50, çünki 50² = 2500. 03:40-dan 20 dəqiqə irəli → 04:00. Qalan 30 dəqiqə → 04:30. Əqrəbləri bu vaxta gətir.";
  pFinal(); $("qp").classList.remove("hide"); document.body.classList.add("q-open"); $("act").classList.add("hide"); toast("Qüllənin qapısı səni tanıdı"); snd("door"); pub();
}
function exitTower() { W.inside = false; W.I.light.intensity = 0; W.I.fill.intensity = 0; W.hero.position.set(0, 0, -8.6); W.yaw = 0; W.vx = W.vz = 0; W.lk.set(0, 1.4, -8.6); cam.position.set(0, 4.6, -1); }
function pFinal() {
  const I = W.I, Qs = G.Qs, st = Qs.step;
  if (st < 3) { const lb = ["Dişli çarxı yerinə keçir", "İki əqrəbi tax", "Kristalı mərkəzə qoy"], tx = ["Saatın mexanizmi boşdur. Tapdığın hissələri yerinə qoy.", "Dişli çarx yerinə oturdu. İndi dəqiqə və saat əqrəblərini tax.", "Əqrəblər taxıldı. Zaman kristalını mərkəzə qoy."];
    $("qbody").innerHTML = `<p class="q">${tx[st]}</p><button class="btn" id="fs">${lb[st]}</button>`;
    $("fs").onclick = () => { snd(st === 0 ? "gear" : "ok"); if (st === 0) I.gear.visible = true; if (st === 1) { I.mh.visible = I.hh.visible = true; I.pos(Qs.T); } if (st === 2) { I.crystal.visible = true; I.crystal.position.set(0, 5.2, -5.7); I.light.intensity = 40; W.pulse = 1; burst(IN0, 5.2, -5.6, 60, 0xb27cff, 4, .3, 0); } Qs.step++; pFinal(); }; }
  else { $("qbody").innerHTML = `<p class="q">«Lumilaqrosda zaman <b>03:40</b>-da dayanıb. Saatı <b class="math">√2500 dəqiqə</b> irəli çək (əvvəl kökü hesabla), sonra açarı çevir.»</p><div id="disp">${fmtT(Qs.T)}</div><div class="ckb"><button data-d="-60">−1 saat</button><button data-d="-10">−10 dəq</button><button data-d="10">+10 dəq</button><button data-d="60">+1 saat</button></div><button class="btn" id="turn">Açarı çevir</button>`;
    $("qbody").onclick = e => { if (G.Qs.done) return; const b = e.target.closest("[data-d]"); if (!b) return; G.Qs.T = ((G.Qs.T + +b.dataset.d) % 720 + 720) % 720; I.pos(G.Qs.T); $("disp").textContent = fmtT(G.Qs.T); snd(+b.dataset.d > 0 ? "tik" : "tok"); };
    $("turn").onclick = () => { const Qs = G.Qs; if (Qs.done || W.keyT) return; I.key.visible = true; W.keyT = .001; const ok = Qs.T === 270; attempt(ok, `Saat ${fmtT(Qs.T)} göstərir. 03:40-dan √2500 dəqiqə sonra neçə olmalıdır?`); if (ok) { Qs.done = true; [0, 500, 1000, 1500].forEach((d, k) => setTimeout(() => snd(k % 2 ? "tok" : "tik"), d)); setTimeout(finalDone, 2300); } else W.jerk = .6; }; }
}
function finalDone() {
  const S = G.S; S.fin = 1; S.finT = Date.now(); S.rt = S.finT; S.k = 0; save(); closeQ(); updTower(); pub();
  finaleCinematic(() => { W.celebrate = 1.6; confetti(60); snd("win"); toast("Pəncərən qüllədə işıqlandı!"); showFinBtns(); if (!RM) $("solobtn").classList.remove("hide"); });
}
function showFinBtns() { $("side").classList.toggle("hide", !(G.S && G.S.fin && !TEACH)); }
function toBalcony() { if (!G.S.fin) return; W.balc = !W.balc; if (W.balc) { W.hero.position.set(0, 5.4, -10.6); W.hero.rotation.y = 0; W.yaw = Math.PI; W.vx = W.vz = 0; W.vy = 0; $("balb").textContent = "Aşağı en"; $("sgb").classList.remove("hide"); toast("Balkondan dostlarını izlə"); }
  else { W.hero.position.set(0, 0, -7); W.yaw = 0; $("balb").textContent = "Balkona çıx"; $("sgb").classList.add("hide"); } }

/* ---------- joint final ---------- */
function startJoint(local) {
  if (!G.S || !W || !W.go) return; JF.on = true; JF.climax = 0; JF.solo = !!local; JF.tm = 0; if (G.Qs) closeQ(); if (W.inside) exitTower(); if (W.balc) toBalcony(); G.S.ls = 0; $("jfb").classList.add("hide"); toast("Hamı meydanda dairə qurur…"); A.setMood("calm");
  if (!TEACH) { const me = PEERS.find(p => p.isMe), mid = me ? me.peer : "~me", ids = players().map(p => p.peer === "~me" ? mid : p.peer).sort(), i = Math.max(0, ids.indexOf(mid)), n = Math.max(1, ids.length), a = i / n * 6.283, tx = Math.cos(a) * 7.5, tz = -2 + Math.sin(a) * 7.5;
    W.auto = { pts: [[tx, tz]], i: 0, t: 0, done: () => { W.hero.rotation.y = Math.atan2(-tx, -(tz + 2)); if (!G.S.ls && JF.on && !JF.climax) $("jfb").classList.remove("hide"); } }; }
  pub();
}
function sendLight() { if (G.S.ls || JF.climax) return; G.S.ls = 1; $("jfb").classList.add("hide"); flyLight(W.hero.position); snd("star"); A.vib(30); toast("İşığın saata uçdu"); pub(); }
function startClimax() {
  if (JF.climax) return; JF.climax = 1; JF.ct = 0; W.fall = 1; snd("fanfare"); A.setMood("explore"); const w = ranked().filter(p => p.f)[0]; JF.win = w ? w.n : "—"; setWinner(W.T, JF.win);
  W.towerBeam = 1; W.dawnT = .55; W.grand.target = 1; W.flag.target = 1; setTimeout(() => toast(NATIONAL), 4200);
  setTimeout(() => { if (JF.climax) W.T.winOn = 1; }, 3200);
  setTimeout(() => { if (!JF.climax || TEACH) return; const L2 = ranked(), me = L2.findIndex(p => p.me); $("clw").textContent = JF.win; $("clp").textContent = partsN() + "/5"; $("cls").textContent = G.S.pts;
    $("clr").textContent = me < 0 ? "" : `Sən ${ord(me + 1)} yerdəsən${G.S.fin ? "" : " (final tamamlanmayıb)"}`; $("cl").classList.remove("hide"); confetti(80); }, 7000);
}

/* ---------- spots / objective ---------- */
function spotList() {
  const S = G.S; if (!S || TEACH) return []; const o = [], [a, b, c, d, e] = STG;
  if (S.sub[0] < 1) o.push({ x: a.cx, z: a.cz, r: 3.6, t: "Kristala bax", q: 1, st: 0, fn: () => openStage(0) });
  if (S.sub[1] < 1) o.push({ x: b.cx + 11.8, z: b.cz, r: 3.2, t: "Körpüyə bax", q: 1, st: 1, fn: () => openStage(1) }); else if (!S.parts[1]) o.push({ x: b.cx - .8, z: b.cz + .2, r: 3.6, t: "Torpağı qaz", st: 1, fn: dig2 });
  if (S.sub[2] < 1) o.push({ x: c.cx, z: c.cz, r: 3.8, t: "Güzgüyə bax", q: 1, st: 2, fn: () => openStage(2) });
  if (S.sub[3] < 1) o.push({ x: d.cx - 1, z: d.cz + .4, r: 4.6, t: "Dişli çarxı seç", q: 1, st: 3, fn: () => openStage(3) });
  if (S.sub[4] < 1) o.push({ x: e.cx - 11.5, z: e.cz, r: 4.2, t: "Gölə bax", q: 1, st: 4, fn: () => openStage(4) });
  if (!S.fin) { if (partsN() === 5) o.push({ x: TW.x, z: TW.z + 8.6, r: 3.4, t: "Qüllənin qapısını aç", st: 5, fn: enterTower }); else o.push({ x: TW.x, z: TW.z + 8.6, r: 3.4, t: `Qüllə (${partsN()}/5 hissə)`, st: 5, fn: () => toast("Qüllə bütün 5 hissəni gözləyir…"), dis: 1 }); }
  return o;
}
/* xəritədəki işarə, ox, işıq sütunu və düymə — hamısı EYNİ koordinatdan istifadə edir (spotList) */
const spotOf = i => spotList().find(s => s.st === i && !s.dis) || null;
function objective() {
  const S = G.S; if (!S || S.fin || TEACH) return null; const h = W.hero.position; let best = null, bd = 1e9;
  spotList().forEach(s => { if (s.dis) return; const d = Math.hypot(h.x - s.x, h.z - s.z); if (d < bd) { bd = d; best = s; } });
  if (!best) return null; const nm = best.st === 5 ? "Zaman Qülləsi" : best.q ? STG[best.st].name : best.t;
  let lab = nm; if (best.st === 0 && Math.hypot(h.x - STG[0].cx, h.z - STG[0].cz) > 11) lab = nm + " (duman olmayan girişdən gir)";
  return { x: best.x, z: best.z, y: best.st === 5 ? 3 : 2.9, lab };
}

/* ---------- minimap (clock bezel) ---------- */
let mmT = 0;
function mapDraw() {
  if (++mmT % 3) return; const c = $("mm"), x = c.getContext("2d"), N = c.width, k = N / 2 / 98, m = N / 2, hp = W.hero.position, S = G.S;
  x.clearRect(0, 0, N, N); x.save(); x.beginPath(); x.arc(m, m, m - 14, 0, 7); x.clip();
  const g = x.createRadialGradient(m, m, 0, m, m, m); g.addColorStop(0, "#2c1f5c"); g.addColorStop(1, "#120a30"); x.fillStyle = g; x.fillRect(0, 0, N, N);
  x.strokeStyle = "rgba(240,196,99,.35)"; x.lineWidth = 3; STG.forEach(s => { const sp = spotOf(s.i) || { x: s.cx, z: s.cz }; x.beginPath(); x.moveTo(m, m); x.lineTo(m + sp.x * k, m + sp.z * k); x.stroke(); });
  x.fillStyle = "#3a2f6a"; x.beginPath(); x.arc(m, m, 13 * k, 0, 7); x.fill(); x.strokeStyle = "#f0c463"; x.lineWidth = 2; x.stroke();
  x.fillStyle = "#f0c463"; x.beginPath(); x.arc(m + TW.x * k, m + TW.z * k, 6 * k, 0, 7); x.fill();
  STG.forEach(s => { const sp = spotOf(s.i) || { x: s.cx, z: s.cz }, X = m + sp.x * k, Y = m + sp.z * k, dn = S && S.parts[s.i]; x.fillStyle = dn ? "#3ecf8e" : "#9b5cff"; x.beginPath(); x.arc(X, Y, 15, 0, 7); x.fill(); x.strokeStyle = "#f6e7c4"; x.lineWidth = 2.5; x.stroke(); x.fillStyle = "#fff"; x.font = `700 15px Cinzel, serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(dn ? "✓" : RN[s.i], X, Y + 1); });
  for (const id in GH) { const r = GH[id].ch.root; x.fillStyle = "#" + new THREE.Color(CHARS[GH[id].c].lamp).getHexString(); x.beginPath(); x.arc(m + r.position.x * k, m + r.position.z * k, 5, 0, 7); x.fill(); }
  x.save(); x.translate(m + hp.x * k, m + hp.z * k); x.rotate(-W.hero.rotation.y + Math.PI); x.fillStyle = "#ffe08a"; x.strokeStyle = "#1a0b3d"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -12); x.lineTo(9, 9); x.lineTo(0, 4); x.lineTo(-9, 9); x.closePath(); x.fill(); x.stroke(); x.restore();
  x.restore();
  // bezel with Roman numerals
  x.strokeStyle = "#a87a2c"; x.lineWidth = 14; x.beginPath(); x.arc(m, m, m - 7, 0, 7); x.stroke(); x.strokeStyle = "#f0c463"; x.lineWidth = 2; x.beginPath(); x.arc(m, m, m - 14, 0, 7); x.stroke(); x.beginPath(); x.arc(m, m, m - 1, 0, 7); x.stroke();
  x.fillStyle = "#2a1650"; x.font = "700 10px Cinzel, serif"; x.textAlign = "center"; x.textBaseline = "middle"; ["XII", "III", "VI", "IX"].forEach((n, i) => { const a = i / 4 * 6.283; x.fillText(n, m + Math.sin(a) * (m - 7), m - Math.cos(a) * (m - 7)); });
}

/* ---------- cinematics ---------- */
let CINE = null;
const cat = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return .5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
function cinePose(keys, T) {
  let i = 0; while (i < keys.length - 2 && T > keys[i + 1].t) i++; const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[Math.min(keys.length - 1, i + 1)], k3 = keys[Math.min(keys.length - 1, i + 2)];
  let u = clamp((T - k1.t) / Math.max(1e-3, k2.t - k1.t), 0, 1); u = u * u * (3 - 2 * u);
  const p = [0, 1, 2].map(j => cat(k0.p[j], k1.p[j], k2.p[j], k3.p[j], u)), l = [0, 1, 2].map(j => cat(k0.l[j], k1.l[j], k2.l[j], k3.l[j], u)); return { p, l };
}
function playCine(c) { CINE = Object.assign({ t: 0, si: -1, ev: 0 }, c); document.body.classList.add("cine"); $("cine").classList.remove("hide"); $("sub").textContent = ""; $("sub").classList.remove("on"); }
function endCine() { if (!CINE) return; const f = CINE.onEnd; CINE = null; document.body.classList.remove("cine"); $("cine").classList.add("hide"); if (f) f(); }
function cineStep(dt) {
  const C = CINE; C.t += dt; const pose = cinePose(C.keys, C.t); cam.position.set(...pose.p); W.lk.set(...pose.l); cam.lookAt(W.lk);
  if (C.subs) { let si = -1; C.subs.forEach((s, k) => { if (C.t >= s.t) si = k; }); if (si !== C.si) { C.si = si; const e = $("sub"); e.classList.remove("on"); void e.offsetWidth; if (si >= 0) { e.textContent = C.subs[si].text; e.classList.add("on"); } } }
  if (C.events) C.events.forEach(ev => { if (!ev.done && C.t >= ev.t) { ev.done = 1; ev.fn(); } });
  if (C.tick) C.tick(C.t, dt);
  if (C.t >= C.dur) endCine();
}
const STORY = ["LUMİLAGROS-da zaman dayanıb…", "Beş kristal yoxa çıxıb.", "İşığı geri qaytarmaq üçün düşüncənin gücünə ehtiyac var.", "Bu dünyanın gələcəyi sənin qərarlarından asılıdır."];
function introCinematic(onEnd) {
  W.T.setTime(220); showSelectHeroes(true);
  const shards = [];
  playCine({ dur: 19.5, onEnd,
    keys: [{ t: 0, p: [70, 62, 120], l: [10, 60, -160] }, { t: 4, p: [26, 30, 34], l: [0, 22, -18] }, { t: 7.5, p: [2.5, 17.4, -6], l: [0, 17, -12.5] }, { t: 9.5, p: [8, 21, 6], l: [0, 15, -18] }, { t: 12.5, p: [-30, 3.2, 4], l: [-52, 2, -8] }, { t: 15, p: [-8, 2.4, 2], l: [0, 2, 10] }, { t: 17.5, p: [0, 1.9, 4.6], l: [0, 1.5, 10] }, { t: 19.5, p: [0, 1.75, 4.4], l: [0, 1.35, 10] }],
    subs: [{ t: .8, text: STORY[0] }, { t: 5.2, text: STORY[1] }, { t: 10, text: STORY[2] }, { t: 14.6, text: STORY[3] }],
    events: [{ t: .2, fn: () => snd("rise") }, { t: 7.6, fn: () => { snd("boom"); W.T.spireLight.k = 2.4; STG.forEach(s => { const sp = glowSprite(0xb27cff, 3, 1); sp.position.set(0, 17, -12); sc.add(sp); shards.push({ sp, s, t: 0 }); }); } },
      { t: 14.8, fn: () => { selHeroes.forEach((c, k) => setTimeout(() => { c.lampOn = 1; snd("crystal"); }, k * 350)); } }],
    tick: (T, dt) => { shards.forEach(o => { o.t += dt / 2.4; const k = Math.min(1, o.t), s = o.s; o.sp.position.set(s.cx * k, 17 + Math.sin(k * Math.PI) * 14 - k * 15, -12 + (s.cz + 12) * k); o.sp.scale.setScalar(3 * (1 - k * .5)); if (k >= 1 && o.sp.parent) { sc.remove(o.sp); W.T.spireLight.k = 1; } }); }
  });
}
function finaleCinematic(after) {
  W.go = false; const T0 = 270; W.T.setTime(220);
  playCine({ dur: 12, onEnd: () => { W.go = true; W.T.setTime(270); if (after) after(); },
    keys: [{ t: 0, p: [0, 14, 10], l: [0, 17, -12] }, { t: 3, p: [0, 17.5, 2], l: [0, 17, -12] }, { t: 6, p: [9, 27, 2], l: [0, 29, -12] }, { t: 9, p: [30, 26, 50], l: [0, 24, -18] }, { t: 12, p: [0, 4.6, 6], l: [0, 1.4, -8.6] }],
    subs: [{ t: .5, text: "Zaman yenidən başladı" }, { t: 5, text: "Lumilaqrosun işığı geri qayıdır" }, { t: 8.6, text: NATIONAL }],
    events: [{ t: .3, fn: () => snd("rise") }, { t: 3, fn: () => { snd("fanfare"); W.towerBeam = 1; W.shock = 1; W.grand.target = 1; W.flag.target = 1; burst(0, 17, -11.5, 140, 0xffd27a, 9, .45, 1); } }, { t: 4.2, fn: () => burst(0, 26, -18, 160, 0xb27cff, 12, .5, 3) }, { t: 7, fn: () => burst(0, 30, -18, 120, 0x6fd8ff, 10, .45, 3) }],
    tick: (T) => { if (T < 3) { W.T.setTime(220 + (T / 3) * 50); if (Math.floor(T * 6) !== Math.floor((T - .016) * 6)) snd("tik"); } W.dawnT = T > 3 ? .6 : 0; }
  });
  W.hero.position.set(0, 0, -8.6);
}

/* ---------- character select ---------- */
let selHeroes = [], SEL = 0;
function showSelectHeroes(on) {
  if (on && !selHeroes.length) { UI_ORDER.forEach((id, k) => { const c = new Character(id, { shadows: !!QP.shadow }); c.root.position.set((k - 1.5) * 1.6, 0, 10.2); c.root.rotation.y = Math.PI; c.lampOn = 0; c.lp = 0; sc.add(c.root); selHeroes.push(c); }); }
  selHeroes.forEach(c => c.root.visible = on);
}
function selUpdate(dt, t) {
  selHeroes.forEach((c, k) => { if (!c.root.visible) return; const sel = k === SEL && document.body.classList.contains("selecting"); const tz = sel ? 9.0 : 10.2; c.root.position.z += (tz - c.root.position.z) * Math.min(1, dt * 4);
    const target = c.lampOn ? (sel ? 1 : .35) : 0; c.lp += (target - c.lp) * Math.min(1, dt * 4); c.setLampPower(c.lp * .6); c.c.beam.material.uniforms.uOp.value *= .35; c.c.flare.visible = c.c.beam.visible = c.c.halo.visible = c.lp > .02;
    c.update(dt, t, { speed: 0, grounded: true, wave: sel && (t % 6) < 2.2 ? 1 : 0, happy: sel }); });
}
function renderSelect() {
  const id = UI_ORDER[SEL], d = CHARS[id];
  $("chName").textContent = d.name; $("chPow").textContent = d.power; $("chDesc").textContent = d.desc; $("chIdx").textContent = `${SEL + 1} / 4`;
  document.querySelectorAll(".chdot").forEach((b, k) => { b.classList.toggle("on", k === SEL); b.setAttribute("aria-pressed", k === SEL ? "true" : "false"); });
  document.documentElement.style.setProperty("--lamp", "#" + new THREE.Color(d.lamp).getHexString());
}
function pickChar(k) { SEL = (k + 4) % 4; CH = UI_ORDER[SEL]; renderSelect(); snd("crystal"); }

/* ---------- world setup ---------- */
async function setup() {
  await Promise.all(["700 40px Cinzel", "700 40px Cormorant", "700 40px \"Alegreya Sans\"", "500 40px \"Alegreya Sans\""].map(f => document.fonts.load(f).catch(() => {})));
  makeRenderer($("cv")); sc = new THREE.Scene(); G.sc = sc;
  cam = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, .1, 1200);
  W = buildWorld(sc); G.W = W; buildStages(W); W.addBlossoms(); initParticles();
  makeComposer(sc, cam); resize(innerWidth, innerHeight, cam);
  // local hero lamp: real spotlight + soft fill (one of each, created once)
  W.spot = new THREE.SpotLight(0xffd27a, 0, 20, .6, .75, 1.6); W.spotT = new THREE.Object3D();
  if (QP.lampShadow) { W.spot.castShadow = true; W.spot.shadow.mapSize.set(512, 512); W.spot.shadow.camera.near = .5; W.spot.shadow.camera.far = 30; W.spot.shadow.bias = -.002; }
  W.lampFill = new THREE.PointLight(0xffd27a, 0, 6, 2); sc.add(W.spot, W.spotT, W.lampFill); W.spot.target = W.spotT;
  W.selfRing = new THREE.Mesh(new THREE.RingGeometry(.62, .7, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe08a), transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); W.selfRing.rotation.x = -Math.PI / 2; sc.add(W.selfRing); W.selfRing.visible = false;
  W.beamUp = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, 260, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xc79bff).multiplyScalar(1.1), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); W.beamUp.position.set(TW.x, 150, TW.z); sc.add(W.beamUp);
  W.shockM = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd27a).multiplyScalar(1.1), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); W.shockM.rotation.x = -Math.PI / 2; W.shockM.position.set(TW.x, .3, TW.z); sc.add(W.shockM);
  // falling crystal petals for the climax
  W.leaves = []; const pc = [0xc79bff, 0xffd27a, 0x9b5cff, 0x6fd8ff]; for (let k = 0; k < 170; k++) { const a = Math.random() * 6.283, d = 3 + Math.random() * 60, m = new THREE.Mesh(new THREE.PlaneGeometry(.35, .22), new THREE.MeshBasicMaterial({ color: new THREE.Color(pc[k % 4]).multiplyScalar(1.6), side: THREE.DoubleSide })); m.position.set(Math.cos(a) * d, 16 + Math.random() * 12, Math.sin(a) * d); m.visible = false; sc.add(m); W.leaves.push({ m, vy: 0, rest: false, ph: Math.random() * 6, fx: (Math.random() - .5) * 1.4 }); }
  Object.assign(W, { yaw: 0, go: false, last: 0, vx: 0, vz: 0, vy: 0, jy: 0, bump: 0, celebrate: 0, dive: 1, pulse: 0, burst: 0, lk: new THREE.Vector3(0, 1.4, 0), vo: 0, cave: 0, auto: null, inside: false, balc: false, pitch: .12, fall: 0, fly: [], sigs: [], hero: new THREE.Object3D(), dawn: 0, dawnT: 0, towerBeam: 0, shock: 0 });
  W.hero.position.set(0, 0, 5); sc.add(W.hero);
  cam.position.set(70, 62, 120); W.lk.set(0, 20, -18); cam.lookAt(W.lk);
  render(sc, cam); requestAnimationFrame(loop);
}

/* ---------- main loop ---------- */
const skyC = new THREE.Color(0x2e1452), darkC = new THREE.Color(0x06040f), FOGP = new THREE.Color(0x5a46b0), TV = new THREE.Vector3(), HV = new THREE.Vector3(), QQ = new THREE.Quaternion();
let fpsAcc = 0, fpsN = 0, fpsChecked = false, stepCool = 0;
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(DTMAX, (now - W.last) / 1000 || .016); W.last = now; const t = now / 1000, S = G.S, Qs = G.Qs;
  const VW = innerWidth, VH = innerHeight; const rn = _RN;
  if (rn.domElement.width !== Math.round(VW * rn.getPixelRatio()) || rn.domElement.height !== Math.round(VH * rn.getPixelRatio())) { resize(VW, VH, cam); cam.fov = cam.aspect < .8 ? 68 : 58; cam.updateProjectionMatrix(); }
  if (W.go && !fpsChecked) { fpsAcc += dt; fpsN++; if (fpsAcc > 6) { fpsChecked = true; const fps = fpsN / fpsAcc; if (fps < 26 && DYN.bloom) { DYN.bloom = false; } if (fps < 20) { rn.setPixelRatio(Math.max(.75, rn.getPixelRatio() * .7)); resize(VW, VH, cam); } } }
  const h = W.hero, hp = h.position; let speed = 0;
  /* movement */
  const free = W.go && !Qs && !W.inside && !W.auto && !ovOpen() && !CINE;
  let tx = 0, tz = 0;
  if (free) {
    let ix = J.dx + (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0), iy = -J.dy + (keys.w || keys.ArrowUp ? 1 : 0) - (keys.s || keys.ArrowDown ? 1 : 0); const m = Math.hypot(ix, iy);
    if (m > .12 && iy > .4 && Math.abs(ix) < .55 && now - (W.drag || 0) > 1500) W.yaw += angd(h.rotation.y + Math.PI, W.yaw) * Math.min(1, dt * 1.8);
    if (m > .12) { const mm = Math.min(1, m); if (m > 1) { ix /= m; iy /= m; } const kb = J.id === null; const sp = W.balc ? 2.5 : kb ? (keys.Shift ? 3.2 : 6.6) : (mm < .72 ? mm / .72 * 3.4 : 3.4 + (mm - .72) / .28 * 3.6);
      const c = Math.cos(W.yaw), s = Math.sin(W.yaw), d = Math.hypot(ix, iy) || 1, mx = (c * ix - s * iy) / d, mz = (-s * ix - c * iy) / d; tx = mx * sp; tz = mz * sp; const da = angd(Math.atan2(mx, mz), h.rotation.y); h.rotation.y += da * Math.min(1, dt * 10); }
    W.vx += (tx - W.vx) * Math.min(1, dt * 8); W.vz += (tz - W.vz) * Math.min(1, dt * 8); hp.x += W.vx * dt; hp.z += W.vz * dt;
  } else if (W.auto) { const a = W.auto, p = a.pts[a.i]; a.t += dt; const dx = p[0] - hp.x, dz = p[1] - hp.z, d = Math.hypot(dx, dz);
    if (d < .35 || a.t > 25) { a.i++; a.t = 0; if (a.i >= a.pts.length) { const f = a.done; W.auto = null; W.vx = W.vz = 0; if (f) f(); } } else { const sp = Math.min(5.5, d * 3 + 1.5); W.vx = dx / d * sp; W.vz = dz / d * sp; hp.x += W.vx * dt; hp.z += W.vz * dt; h.rotation.y += angd(Math.atan2(dx, dz), h.rotation.y) * Math.min(1, dt * 10); } }
  else { W.vx *= .8; W.vz *= .8; }
  speed = Math.hypot(W.vx, W.vz);
  if (!W.auto && !W.inside && W.go) {
    OB.forEach(o => { const dx = hp.x - o[0], dz = hp.z - o[1]; if (Math.abs(dx) > o[2] + 1 || Math.abs(dz) > o[2] + 1) return; const d = Math.hypot(dx, dz), r = o[2] + .45; if (d < r && d > 0 && !W.balc) { if (speed > 1) W.bump = Math.max(W.bump, .2); hp.x = o[0] + dx / d * r; hp.z = o[1] + dz / d * r; } });
    ANN.forEach(a => { const dx = hp.x - a.x, dz = hp.z - a.z, d = Math.hypot(dx, dz); if (d > a.r0 - .45 && d < a.r1 + .45 && !a.ok(hp.x, hp.z)) { const tg = d < (a.r0 + a.r1) / 2 ? a.r0 - .46 : a.r1 + .46; hp.x = a.x + dx / d * tg; hp.z = a.z + dz / d * tg; } });
    const rr = Math.hypot(hp.x, hp.z); if (rr > 88) { hp.x *= 88 / rr; hp.z *= 88 / rr; }
    if (W.balc) { hp.x = clamp(hp.x, -3, 3); hp.z = clamp(hp.z, -11.8, -9.4); }
  }
  const gy = W.inside ? 0 : H(hp.x, hp.z);
  if (W.balc) { hp.y = 5.4; W.jy = 0; } else { W.vy -= 20 * dt; W.jy = Math.max(0, W.jy + W.vy * dt); if (W.jy === 0 && W.vy < 0) W.vy = 0; hp.y = gy + W.jy; }
  /* return portals */
  if (free) W.portals.forEach(p => { if (p.stage === undefined || p.open < .8) return; const d = Math.hypot(hp.x - p.x, hp.z - p.z); if (d < 1.1 && t > (W.portCool || 0)) { W.portCool = t + 3; snd("portal"); burst(hp.x, hp.y + 1.2, hp.z, 80, 0xb27cff, 5, .35, 0); $("flash").classList.remove("on"); void $("flash").offsetWidth; $("flash").classList.add("on");
    setTimeout(() => { hp.set(0, 0, 11.6); h.rotation.y = Math.PI; W.yaw = 0; W.vx = W.vz = 0; cam.position.set(0, 4, 18); W.lk.set(0, 1.4, 11); burst(0, 2.4, 13.5, 80, 0xffd27a, 5, .35, 0); toast("Zaman Darvazasından meydana qayıtdın"); }, 220); } });
  /* hero animation + lamp */
  if (hero) {
    hero.root.position.copy(hp); hero.root.rotation.y = h.rotation.y;
    if (W.wv > 0) { W.wv -= dt; if (speed > .7 || Qs || W.inside || W.jy > .2) W.wv = 0; else { const fa = Math.atan2(cam.position.x - hp.x, cam.position.z - hp.z); h.rotation.y += angd(fa, h.rotation.y) * Math.min(1, dt * 8); } }
    if (W.celebrate > 0) W.celebrate -= dt; if (W.bump > 0) W.bump -= dt;
    hero.update(dt, t, { speed, grounded: W.balc || W.jy < .02, vy: W.vy, wave: W.wv || 0, celebrate: W.celebrate, bump: W.bump, think: !!Qs && !W.inside, onStep: r => { if (stepCool <= 0) { snd("step", { stone: Math.hypot(hp.x, hp.z) < 13.2 || W.inside || W.balc, v: .7 + r * .6 }); stepCool = .12; } if (r > .5 && !W.inside) for (let k = 0; k < 3; k++) spawn(hp.x + (Math.random() - .5) * .4, hp.y + .05, hp.z + (Math.random() - .5) * .4, (Math.random() - .5) * .6, .4 + Math.random() * .4, (Math.random() - .5) * .6, .5, 0x8a7ab8, .35, .6); }, onLand: () => snd("land") });
    stepCool -= dt;
    const n = partsN(); W.pulse = Math.max(0, W.pulse - dt * .45); const fl = 1 + Math.sin(t * 3) * .03, power = (.45 + n * .12 + W.pulse * .4) * fl;
    hero.setLampPower(Math.min(1.4, power));
    hero.lamp.getWorldPosition(HV); hero.lamp.getWorldQuaternion(QQ);
    W.spot.position.copy(HV); TV.set(0, 0, 8).applyQuaternion(QQ).add(HV); W.spotT.position.copy(TV);
    W.spot.intensity = W.inside ? 8 : (14 + n * 6 + W.pulse * 14) * fl; W.spot.distance = 14 + n * 1.6 + W.pulse * 4; W.spot.color.setHex(CHARS[CH].lamp);
    { const ry = h.rotation.y; W.lampFill.position.set(hp.x + Math.sin(ry) * 1.8, hp.y + .9, hp.z + Math.cos(ry) * 1.8); } W.lampFill.intensity = (1.1 + n * .35 + W.pulse * 2.5) * fl; W.lampFill.color.setHex(CHARS[CH].lamp);
    if (Math.random() < dt * (5 + n * 2 + W.pulse * 60)) spawn(HV.x + (Math.random() - .5) * .3, HV.y + .1, HV.z + (Math.random() - .5) * .3, (Math.random() - .5) * .5, .3 + Math.random() * .6, (Math.random() - .5) * .5, 1 + Math.random(), CHARS[CH].lamp, .22, -.1);
    if (W.burst) { W.burst = 0; burst(HV.x, HV.y + .3, HV.z, 90, CHARS[CH].lamp, 6, .3); W.ringT = 0; }
    if (!W.ownPool) W.ownPool = mkLightPool(CHARS[CH].lamp); { const ry = h.rotation.y, px = hp.x + Math.sin(ry) * 3, pz = hp.z + Math.cos(ry) * 3; W.ownPool.visible = !W.inside && !W.balc; W.ownPool.position.set(px, (W.inside ? 0 : H(px, pz)) + .09, pz); W.ownPool.rotation.z = ry; W.ownPool.material.color.setHex(CHARS[CH].lamp).multiplyScalar(.18 + n * .07 + W.pulse * .2); W.ownPool.scale.setScalar(.8 + n * .08); }
    W.selfRing.visible = !W.inside && !CINE; W.selfRing.position.set(hp.x, hp.y + .08, hp.z); W.selfRing.material.opacity = .3 + Math.sin(t * 3) * .08; W.selfRing.material.color.setHex(CHARS[CH].lamp);
  } else { W.spot.intensity = 0; W.lampFill.intensity = 0; }
  if (selHeroes.length) selUpdate(dt, t);
  stepParticles(dt);
  W.update(dt, t, cam); W.T.update(dt, t); stageAnim(dt, t); ghostsUpdate(dt, t); sendPos(t);
  W.updateLights(cam.position.x * .5 + hp.x * .5, cam.position.z * .5 + hp.z * .5);
  // moon shadow follows the player
  { const sx = Math.round(hp.x / 2) * 2, sz = Math.round(hp.z / 2) * 2; W.moon.position.set(sx - 40, 70, sz - 30); W.moon.target.position.set(sx, 0, sz); }
  W.sigs = W.sigs.filter(s => { s.t += dt; s.m.material.opacity = Math.max(0, .8 * (1 - s.t / 2.6)); s.m.scale.x = s.m.scale.z = 1 + Math.sin(s.t * 8) * .15; if (s.t > 2.6) { sc.remove(s.m); return false; } return true; });
  W.fly = W.fly.filter(f => { f.t += dt / 1.8; const k = Math.min(1, f.t), ex = TW.x, ey = 17, ez = TW.z + 6.6; f.s.position.set(f.x + (ex - f.x) * k, f.y + (ey - f.y) * k + Math.sin(k * Math.PI) * 5, f.z + (ez - f.z) * k); f.s.scale.setScalar(2.2 * (1 - k * .4)); if (k >= 1) { sc.remove(f.s); snd("star"); burst(ex, ey, ez, 30, 0xffd27a, 3, .3, 0); return false; } return true; });
  if (W.fall) W.leaves.forEach(l => { if (l.rest) return; l.m.visible = true; if (!l.vy) l.vy = -(.7 + Math.random() * 1.2); l.m.position.y += l.vy * dt; l.m.position.x += Math.sin(t * 2 + l.ph) * .8 * dt; l.m.rotation.x += dt * 1.5; l.m.rotation.z += dt * (1 + l.fx); const gy2 = H(l.m.position.x, l.m.position.z) + .06; if (l.m.position.y < gy2) { l.m.position.y = gy2; l.rest = 1; l.m.rotation.set(-Math.PI / 2, 0, l.ph); } });
  /* tower + joint final + finale fx */
  const T = W.T; if (JF.on) { JF.ft = (JF.ft || 0) + dt; if (JF.ft > .4) { JF.ft = 0; const Pl = players(); JF.tot = Math.max(1, Pl.length); JF.cnt = Pl.filter(p => p.ls).length; JF.frac = JF.cnt / JF.tot; if (!JF.climax && JF.cnt >= JF.tot && JF.cnt > 0) startClimax(); } }
  const fr = JF.climax ? 1 : JF.frac, sr = JF.on && JF.cnt > 0 ? 1 + fr * 3 : .15, br = JF.on && fr >= .4 ? .6 + fr * 1.5 : .08; T.gs.rotation.y += dt * sr; T.gb.rotation.y -= dt * br;
  if (JF.on && (fr >= .7 || JF.climax)) { JF.tm += dt * (JF.climax ? 260 : 60 * fr); T.setTime(270 + JF.tm); }
  T.win.material.opacity += (((T.winOn) ? 1 : 0) - T.win.material.opacity) * Math.min(1, dt * 2);
  if (W.towerBeam) { W.towerBeam = Math.min(1, W.towerBeam + dt); W.beamUp.material.opacity = .25 + Math.sin(t * 4) * .05; W.beamUp.scale.x = W.beamUp.scale.z = 1 + Math.sin(t * 3) * .08; }
  if (W.shock) { W.shock += dt * .6; const k = W.shock - 1; W.shockM.scale.setScalar(1 + k * 120); W.shockM.material.opacity = Math.max(0, .9 * (1 - k)); if (k > 1) { W.shock = 0; W.shockM.material.opacity = 0; } }
  W.dawn += ((W.dawnT || (G.S && G.S.fin ? .18 : 0)) - W.dawn) * Math.min(1, dt * .6); W.skyMat.uniforms.uDawn.value = W.dawn;
  /* camera */
  if (CINE) cineStep(dt);
  else {
    let tp, tl, fast = false;
    if (document.body.classList.contains("selecting")) { const sx = selHeroes[SEL] ? selHeroes[SEL].root.position.x * .35 : 0; const pz = cam.aspect < .8 ? 2.2 : 4.4; tp = [sx, 1.85, pz]; tl = [sx, 1.25, 10]; fast = true; }
    else if (W.inside) { tp = [IN0, 6.4, 8.2]; tl = [IN0, 3.9, -4]; fast = true; }
    else if (Qs && Qs.i < 5) { const c = STG[Qs.i].cam(); tp = c.p; tl = c.l; fast = true; }
    else if (W.balc) { tp = [hp.x + Math.sin(W.yaw) * 4, hp.y + 2.6, hp.z + Math.cos(W.yaw) * 4]; tl = [hp.x - Math.sin(W.yaw) * 10, hp.y - 1.2, hp.z - Math.cos(W.yaw) * 10]; }
    else { const pc = W.pitch, sy = Math.sin(W.yaw), cy = Math.cos(W.yaw), dist = 5.6 + speed * .12; tp = [hp.x + sy * dist, hp.y + 2.5 + pc * 3 + W.dive * 38, hp.z + cy * dist]; tl = [hp.x - sy * (5.5 + pc * 30), 1.35 + hp.y + pc * 12, hp.z - cy * (5.5 + pc * 30)];
      { const ax = hp.x, az = hp.z, vx = tp[0] - ax, vz = tp[2] - az, L2 = vx * vx + vz * vz; let tm = 1; if (L2 > .01) { OB.forEach(o => { const tt = clamp(((o[0] - ax) * vx + (o[1] - az) * vz) / L2, 0, 1), px = ax + vx * tt - o[0], pz = az + vz * tt - o[1], r = o[2] + .55; if (tt > .05 && Math.hypot(px, pz) < r) { const Lh = Math.sqrt(L2); tm = Math.min(tm, Math.max(.36, tt - (r + .2) / Lh)); } }); tp[0] = ax + vx * tm; tp[2] = az + vz * tm; tp[1] = hp.y + 1.9 + (tp[1] - hp.y - 1.9) * (.4 + .6 * tm); } } }
    W.dive = Math.max(0, W.dive - dt * .32); const kk = Math.min(1, dt * (fast ? 3 : 7));
    cam.position.x += (tp[0] - cam.position.x) * kk; cam.position.y += (tp[1] - cam.position.y) * Math.min(1, dt * (fast ? 3 : 4)); cam.position.z += (tp[2] - cam.position.z) * kk;
    if (!W.inside) { const gc = H(cam.position.x, cam.position.z) + .7; if (cam.position.y < gc) cam.position.y = gc; }
    const kl = Math.min(1, dt * (fast ? 4 : 12)); W.lk.x += (tl[0] - W.lk.x) * kl; W.lk.y += (tl[1] - W.lk.y) * kl; W.lk.z += (tl[2] - W.lk.z) * kl; cam.lookAt(W.lk);
  }
  const wide = VW >= 900 && VW > VH; let vo = 0, vx = 0;
  if (Qs && !CINE) { if (wide) vx = $("qp").offsetWidth * .5; else vo = $("qp").offsetHeight * .45; }
  if (document.body.classList.contains("selecting") && !CINE) { if (wide) vx = $("select").querySelector(".panel").offsetWidth * .5; else vo = $("select").querySelector(".panel").offsetHeight * .5; }
  W.vo += (vo - W.vo) * Math.min(1, dt * 6); W.vx2 = (W.vx2 || 0) + (vx - (W.vx2 || 0)) * Math.min(1, dt * 6);
  if (Math.abs(W.vo) > .5 || Math.abs(W.vx2) > .5) cam.setViewOffset(VW, VH, W.vx2, W.vo, VW, VH); else if (cam.view) cam.clearViewOffset();
  /* cave darkness + garden fog tint */
  const s3 = STG[2], dcv = Math.hypot(hp.x - s3.cx, hp.z - s3.cz), inC = !W.inside && dcv < 9.6 && !CINE ? clamp((10.4 - dcv) / 1.5, 0, 1) : 0; W.cave += (inC - W.cave) * Math.min(1, dt * 4);
  W.hemi.intensity = 1.05 * (1 - .65 * W.cave) + W.dawn * .5; W.moon.intensity = 1.15 * (1 - .75 * W.cave) + W.dawn * .7; sc.fog.color.copy(skyC).lerp(darkC, W.cave);
  { const dg = Math.hypot(hp.x - STG[0].cx, hp.z - STG[0].cz); W.gf = (W.gf || 0) + (clamp((64 - dg) / 30, 0, 1) - (W.gf || 0)) * Math.min(1, dt * 2); sc.fog.color.lerp(FOGP, W.gf * .6); sc.fog.density = .0085 + W.gf * .009; } s3.light.intensity = W.cave * 22;
  /* ui */
  const a = $("act"); W.near = null; let best0 = null;
  if (W.go && !Qs && !W.inside && !W.auto && !TEACH && !ovOpen() && !W.balc && !CINE) { let best = null, bd = 1e9; spotList().forEach(s => { const d = Math.hypot(hp.x - s.x, hp.z - s.z); if (d < s.r && d < bd) { bd = d; best = s; } }); W.near = best; best0 = best;
    if (best) { a.classList.remove("hide"); if (a.dataset.t !== best.t) { a.dataset.t = best.t; a.innerHTML = `<span>${best.t}</span><kbd>E</kbd>`; } a.classList.toggle("dim", !!best.dis); } else a.classList.add("hide"); } else a.classList.add("hide");
  if (best0 && best0.q) { const dq = Math.hypot(hp.x - best0.x, hp.z - best0.z); if (dq < Math.min(best0.r, 2.8) && W.qLock !== best0.t) { W.qLock = best0.t; W.qLockS = best0; best0.fn(); } }
  if (W.qLockS && Math.hypot(hp.x - W.qLockS.x, hp.z - W.qLockS.z) > W.qLockS.r + 1.5) { W.qLock = null; W.qLockS = null; }
  if (W.go && S && !CINE) mapDraw();
  beacon(W.go && S && !CINE && !G.Qs && !W.inside && !W.balc && !TEACH ? objective() : null);
  { const tg = $("tgt"), ob = W.go && S && !CINE ? objective() : null; if (ob && !Qs && !W.inside && !W.balc && !TEACH) { TV.set(ob.x, (ob.y || 2.9) + H(ob.x, ob.z), ob.z).project(cam); let sx = TV.x, sy = TV.y; const beh = TV.z > 1; if (beh) { sx = -sx; sy = -sy; } const off = beh || Math.abs(sx) > .82 || sy > .78 || sy < -.7; sx = clamp(sx, -.82, .82); sy = clamp(sy, -.7, .72); const px = (sx * .5 + .5) * VW, py = Math.max(150, (-sy * .5 + .5) * VH);
      tg.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%)`; $("tga").style.display = off ? "block" : "none"; $("tga").style.transform = `rotate(${Math.atan2(sx, sy)}rad)`; $("tdist").textContent = W.near && !W.near.dis ? W.near.t + " — düyməyə bas (E)" : (ob.lab ? ob.lab + " · " : "") + Math.round(Math.hypot(ob.x - hp.x, ob.z - hp.z)) + " m"; tg.classList.remove("hide"); } else tg.classList.add("hide"); }
  render(sc, cam);
}

/* aktiv kristalın üstündə uzaqdan görünən parıldayan işıq sütunu */
function beacon(ob) {
  /* aktiv mərhələ işığı: yumşaq bənövşəyi-qızılı sütun, yuxarı qalxdıqca sönür (sərt ağ zolaq deyil) */
  if (!W.bcn) { const mk = (r0, r1) => { const mat = new THREE.ShaderMaterial({ uniforms: { uO: { value: .5 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "uniform float uO; varying vec2 vUv; void main(){ float h=vUv.y; float a=pow(1.-h,1.7)*smoothstep(0.,.06,h)*uO; vec3 c=mix(vec3(1.,.82,.42),vec3(.62,.38,1.),smoothstep(0.,.55,h)); gl_FragColor=vec4(c*a,a); }" });
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 44, 20, 1, true), mat); m.frustumCulled = false; m.visible = false; sc.add(m); return m; };
    W.bcn = [mk(.3, .5), mk(.8, 1.2)]; }
  const t = performance.now() / 1000;
  W.bcn.forEach((m, k) => { m.visible = !!ob; if (!ob) return; m.position.set(ob.x, H(ob.x, ob.z) + 22, ob.z); m.material.uniforms.uO.value = (k ? .22 : .6) + Math.sin(t * 2.4 + k) * (k ? .05 : .1); m.rotation.y = t * .4; });
}

/* ---------- start ---------- */
function start() {
  const o = load()[NAME]; G.S = newS(); const S = G.S; let resumed = false; WSEEN = undefined;
  if (o && !TEACH) { S.parts = o.parts || S.parts; S.sub = o.sub || S.sub; S.pts = o.pts || 0; S.wrong = o.wrong || 0; S.fin = o.fin || 0; S.finT = o.finT || 0; S.rt = o.rt || Date.now(); S.g1 = o.g1 === undefined ? S.g1 : o.g1; S.d3 = o.d3 || 0; S.log = o.log || []; resumed = !!(partsN() || S.pts); }
  S.parts.forEach((p, i) => { if (p && !(S.sub[i] >= 1)) S.sub[i] = i === 1 ? 2 : 1; }); setupGate1(); restoreStages();
  // the chosen hero becomes the player; the others leave the stage
  const k = UI_ORDER.indexOf(CH); selHeroes.forEach((c, j) => { if (j !== k || TEACH) sc.remove(c.root); });
  hero = TEACH ? null : selHeroes[k]; selHeroes = []; if (hero) { hero.c.flare.visible = hero.c.beam.visible = hero.c.halo.visible = true; }
  W.hero.position.set(hero ? hero.root.position.x : 0, 0, hero ? 8.6 : 5); W.hero.rotation.y = Math.PI; W.yaw = 0; W.vx = W.vz = 0; W.T.setTime(S.fin ? 270 : 220); W.dive = .35;
  document.body.classList.remove("selecting"); document.body.classList.add("playing");
  ["splash", "select", "cl", "rk", "pz"].forEach(x => $(x).classList.add("hide")); ["hud", "jb", "mm"].forEach(x => $(x).classList.remove("hide")); if (!TEACH) $("wv").classList.remove("hide");
  if (TEACH) { $("tp").classList.remove("hide"); ["jb", "rkb"].forEach(x => $(x).classList.add("hide")); tpDraw(); setInterval(tpDraw, 2000); $("hp").innerHTML = "<b>Müəllim (izləmə)</b>"; $("hs").classList.add("hide"); W.hero.position.set(0, 0, 12); } else hud();
  setTimeout(() => { if (!G.S) return; [0, 2, 3, 4].forEach(i => { if (S.sub[i] >= 1 && !S.parts[i]) givePart(i); }); if (S.sub[1] >= 2 && !S.parts[1]) givePart(1); }, 2500);
  W.flag.target = S.fin ? 1 : 0; W.go = true; updTower(); showFinBtns(); pub(); if (S.fin && !RM) $("solobtn").classList.remove("hide");
  A.ambienceStart(); A.setMood("explore");
  if (!TEACH) setTimeout(() => toast(IS_TOUCH ? "Sol tərəfdə barmağını sürüşdür — yeri. Sağ tərəf — kameranı çevir." : "WASD — yeri, Shift — yavaş, Boşluq — tullan, G — əl yellə"), 4200);
  toast(TEACH ? "Müəllim rejimi" : resumed ? "Qaldığın yerdən davam edirsən" : "Ay Meşəsinə xoş gəldin"); A.say("¡Lumilagros!"); if (partsN() === 5 && !S.fin) setTimeout(() => toast("5 hissə hazırdır! Qülləyə get"), 2600);
}
function jump() { if (W && W.go && !G.Qs && !W.balc && !W.inside && W.jy < .02 && hero) { W.vy = 7.5; snd("jump"); } }
async function begin(teacher) {
  A.init(); A.musicStart(); try { speechSynthesis.speak(new SpeechSynthesisUtterance("")); } catch (e) {}
  TEACH = !!teacher; NAME = teacher ? "Müəllim" : ($("nm").value.trim() || "Oyunçu").slice(0, 16); G.NAME = NAME;
  const raw = (document.querySelector(".team.on") ? document.querySelector(".team.on").dataset.code : $("rc").value) || ""; CODE = raw.toLowerCase().replace(/[^a-z0-9-]/g, "") || "sinif";
  $("go").disabled = true; $("tgo").disabled = true; $("go").textContent = "Qoşulur…";
  await connect(); start(); roomUi(); watchControl(); $("rmb").onclick = () => { if (!RM) connect(); else roomUi(); };
}

/* ---------- icons ---------- */
const ICON = {
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.6 6 6.5.6-4.9 4.3 1.5 6.4L12 16.8l-5.7 3.3 1.5-6.4L2.9 9.4l6.5-.6z" fill="currentColor"/></svg>',
  people: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 20c.6-3.6 3-5.6 6-5.6s5.4 2 6 5.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="9" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M17 14.4c2.4.2 3.8 1.9 4.2 4.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
};

/* ---------- input ---------- */
function bindInput() {
  const cv = $("cv");
  cv.addEventListener("pointerdown", e => { if (!W || !W.go || G.Qs || CINE) return; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    if (e.pointerType !== "mouse" && e.clientX < innerWidth * .5 && J.id === null) { J.id = e.pointerId; J.x0 = e.clientX; J.y0 = e.clientY; const j = $("joy"); j.style.left = e.clientX + "px"; j.style.top = e.clientY + "px"; j.classList.remove("hide"); }
    else if (L.id === null) { L.id = e.pointerId; L.x = e.clientX; L.y = e.clientY; } });
  cv.addEventListener("pointermove", e => { if (e.pointerId === J.id) { J.dx = clamp((e.clientX - J.x0) / 45, -1.2, 1.2); J.dy = clamp((e.clientY - J.y0) / 45, -1.2, 1.2); $("kn").style.transform = `translate(${clamp(J.dx, -1, 1) * 30}px,${clamp(J.dy, -1, 1) * 30}px)`; }
    else if (e.pointerId === L.id) { W.drag = performance.now(); W.yaw -= (e.clientX - L.x) * .006; W.pitch = clamp(W.pitch - (e.clientY - L.y) * .004, 0, 1); L.x = e.clientX; L.y = e.clientY; } });
  const up = e => { if (e.pointerId === J.id) { J.id = null; J.dx = J.dy = 0; $("joy").classList.add("hide"); $("kn").style.transform = ""; } if (e.pointerId === L.id) L.id = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  addEventListener("keydown", e => {
    if (CINE && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) { e.preventDefault(); endCine(); return; }
    if (document.body.classList.contains("selecting") && !/INPUT/.test(document.activeElement && document.activeElement.tagName)) { if (e.key === "ArrowLeft") pickChar(SEL - 1); if (e.key === "ArrowRight") pickChar(SEL + 1); }
    if (!G.S || !W || !W.go || /INPUT/.test(document.activeElement && document.activeElement.tagName)) return; if (G.Qs) { if (e.key === "Escape") closeQ(); return; }
    keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = 1; if ((e.key === "e" || e.key === "E" || e.key === "Enter") && W.near) W.near.fn(); if (e.key === " ") { e.preventDefault(); jump(); } if (e.key === "g" || e.key === "G") doWave(); if (e.key === "m" || e.key === "M") $("mm").click(); if (e.key === "q") W.yaw += .3; if (e.key === "r") W.yaw -= .3; if (e.key === "Escape") $("pz").classList.remove("hide"); });
  addEventListener("keyup", e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = 0; });
  addEventListener("blur", () => { for (const k in keys) keys[k] = 0; });
  $("lkb").onclick = () => { if (!W) return; if (W.pitch > .3) W.pitch = .12; else { const p = W.hero.position; W.yaw = Math.atan2(p.x - TW.x, p.z - TW.z); W.pitch = .85; } };
  $("act").onclick = () => { if (W && W.near) W.near.fn(); }; $("jb").onclick = jump; $("wv").onclick = () => doWave();
  $("tws").onclick = () => { TJ.ws = Date.now(); pub(); toast("Hamı 3 saniyə salam verir"); }; $("qc").onclick = closeQ; $("hintb").onclick = useHint; $("mm").onclick = () => $("mm").classList.toggle("big");
  $("rkb").onclick = showRank; $("rkx").onclick = () => $("rk").classList.add("hide");
  const muteUi = () => { $("mute").classList.toggle("off", A.isMuted()); $("mute").setAttribute("aria-pressed", A.isMuted() ? "true" : "false"); $("sndq").textContent = A.isMuted() ? "Səsi aç" : "Səsi bağla"; }; muteUi();
  $("mute").onclick = () => { A.setMuted(!A.isMuted()); muteUi(); }; $("sndq").onclick = () => { A.setMuted(!A.isMuted()); muteUi(); };
  $("pbtn").onclick = () => { if (!W || !W.go) return; $("pz").classList.remove("hide"); }; $("resume").onclick = () => $("pz").classList.add("hide");
  document.querySelectorAll("[data-q]").forEach(b => { b.classList.toggle("on", b.dataset.q === TIER); b.onclick = () => { saveTier(b.dataset.q); location.reload(); }; });
  $("balb").onclick = toBalcony; $("sgb").onclick = () => { if (!G.S.fin) return; G.S.sg = (G.S.sg || 0) + 1; sigBeam(W.hero.position.x, W.hero.position.z, W.hero.position.y); snd("star"); pub(); };
  $("jfb").onclick = sendLight; $("solobtn").onclick = () => { $("solobtn").classList.add("hide"); startJoint(true); };
  $("clx").onclick = () => { $("cl").classList.add("hide"); JF.on = false; JF.climax = 0; W.T.winOn = 0; W.towerBeam = 0; W.beamUp.material.opacity = 0; W.dawnT = 0; showFinBtns(); };
  $("tjf").onclick = () => { TJ.epoch = Math.floor(Date.now() / 1000); TJ.phase = 1; JF.epoch = TJ.epoch; startJoint(false); pub(); toast("Birgə final başladı"); };
  const kickIds = (ids, all) => { TJ.ko = Date.now(); if (all) { TJ.ka = 1; TJ.kl = ""; } else { TJ.ka = 0; const l = new Set(String(TJ.kl || "").split(",").filter(Boolean)); ids.forEach(i => l.add(i)); TJ.kl = [...l].join(","); } pub(); };
  $("tb").onclick = e => { const b = e.target.closest("[data-k]"); if (!b || !TEACH) return; const id = b.dataset.k; if (KC === id) { KC = ""; kickIds([id], false); toast("Şagird otaqdan çıxarıldı"); tpDraw(); } else { KC = id; clearTimeout(KCt); KCt = setTimeout(() => { KC = ""; tpDraw(); }, 5000); tpDraw(); } };
  let KAt = 0; $("tka").onclick = () => { if (!TEACH) return; if (!KAt) { $("tka").textContent = "Əminsən? Yenə bas"; KAt = setTimeout(() => { KAt = 0; $("tka").textContent = "Hamını otaqdan çıxar"; }, 5000); } else { clearTimeout(KAt); KAt = 0; $("tka").textContent = "Hamını otaqdan çıxar"; kickIds([], true); toast("Hamı otaqdan çıxarıldı"); } };
  $("kickgo").onclick = () => { KICK = 0; REJ = Date.now(); $("kick").classList.add("hide"); connect(); };
  $("tcl").onclick = () => { if (!TJ.epoch) return; TJ.phase = 2; pub(); startClimax(); };
  $("tpmin").onclick = () => $("tp").classList.toggle("min");
  // splash → intro → select
  $("startbtn").onclick = () => { A.init(); A.musicStart(); A.setMood("calm"); $("splash").classList.add("hide"); if (reduceMotion) toSelect(); else introCinematic(toSelect); };
  $("skip").onclick = endCine;
  document.querySelectorAll(".chdot").forEach((b, k) => b.onclick = () => pickChar(k)); $("chPrev").onclick = () => pickChar(SEL - 1); $("chNext").onclick = () => pickChar(SEL + 1);
  document.querySelectorAll(".team").forEach(b => b.onclick = () => { document.querySelectorAll(".team").forEach(x => x.classList.toggle("on", x === b)); $("rc").value = ""; snd("ui"); });
  $("rc").addEventListener("input", () => { if ($("rc").value) document.querySelectorAll(".team").forEach(x => x.classList.remove("on")); });
  $("go").onclick = () => begin(false);
  $("tgo").onclick = async () => { const box = $("tpinbox"); if (box.classList.contains("hide")) { box.classList.remove("hide"); $("tpin").focus(); return; }
    if ($("tgo").disabled) return; $("tgo").disabled = true; const ok = await checkPin($("tpin").value);
    if (ok) { begin(true); } else { $("tpinmsg").textContent = "PIN yanlışdır. 3 saniyədən sonra yenidən yoxla."; setTimeout(() => { $("tgo").disabled = false; $("tpinmsg").textContent = ""; }, 3000); } };
  $("tpin").addEventListener("keydown", e => { if (e.key === "Enter") $("tgo").click(); });
  // swipe on the 3D area to change character (phones)
  let sw = null; $("select").addEventListener("pointerdown", e => { if (e.target.closest(".panel")) return; sw = e.clientX; }); $("select").addEventListener("pointerup", e => { if (sw === null) return; const d = e.clientX - sw; sw = null; if (Math.abs(d) > 40) pickChar(SEL + (d < 0 ? 1 : -1)); });
}
function toSelect() {
  showSelectHeroes(true); selHeroes.forEach(c => c.lampOn = 1);
  const last = load().__last; if (last) { if (last.name) $("nm").value = last.name; if (typeof last.ch === "number") SEL = Math.max(0, UI_ORDER.indexOf(last.ch)); if (last.code) { const tb = document.querySelector(`.team[data-code="${last.code}"]`); if (tb) { document.querySelectorAll(".team").forEach(x => x.classList.toggle("on", x === tb)); } else { document.querySelectorAll(".team").forEach(x => x.classList.remove("on")); $("rc").value = last.code.toUpperCase(); } } }
  CH = UI_ORDER[SEL]; renderSelect(); document.body.classList.add("selecting"); $("select").classList.remove("hide"); A.setMood("explore");
  if (isTeacherLink()) $("tgo").classList.remove("hide");
  if (REJIM === "sinaq") $("modebadge").classList.remove("hide");
}

/* ---------- boot ---------- */
(async () => {
  try { if (!("WebGLRenderingContext" in window)) throw new Error("WebGL yoxdur"); await setup(); }
  catch (e) { console.error(e); $("loadmsg").textContent = "Bu cihaz 3D qrafikanı dəstəkləmir: " + (e.message || e); return; }
  bindInput(); $("loadmsg").classList.add("hide"); $("startbtn").disabled = false; $("startbtn").focus();
  if (TEST) window.__L2 = { spotList, objective, spotOf, GH, G, W, STG, players, dig2, toBalcony, doWave, showRank, openStage, attempt, closeQ, givePart, enterTower, start: () => $("startbtn").click(), cam: () => cam, peers: () => PEERS, finalDone, startJoint, startClimax, sendLight, endCine, CHARS, hero: () => hero };
})();
