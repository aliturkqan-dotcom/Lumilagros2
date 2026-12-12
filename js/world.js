/* LUMİLAGROS 2.0 — dünya: relyef, səma, meşə, kristallar, xarabalıqlar, uçan adalar, portallar, Zaman Qülləsi. */
import { THREE, QP, canvasTex, glowTex, glowSprite, glowDecal, labelSprite, mergeColored, limb, std, vcMat, crystalMat, crystalClusterGeo, portalMaterial, skyMaterial, addWind, WIND, FONT_UI, FONT_HEAD, FONT_ROMAN } from "./gfx.js";
import { G } from "./state.js";
import { carpetBand, girihWall, starDecalTex, butaDecalTex, medallionTex, flagTex } from "./ornament.js";
import { WIND as _W } from "./gfx.js";

export const TW = { x: 0, z: -18, r: 6 };
export const IN0 = 300;
export const STG = [
  { i: 0, name: "Kristal bağı", cx: -52, cz: -8, fr: 30 },
  { i: 1, name: "Qırılmış körpü", cx: -38, cz: 38, fr: 19 },
  { i: 2, name: "Güzgülər mağarası", cx: 42, cz: 30, fr: 17 },
  { i: 3, name: "Səssiz emalatxana", cx: 8, cz: 52, fr: 15 },
  { i: 4, name: "Donmuş zaman gölü", cx: 34, cz: -44, fr: 20 }];
export const OB = [], ANN = [];
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

/* ---------- deterministic noise ---------- */
const hs = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function n2(x, z) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return (hs(ix, iz) * (1 - u) + hs(ix + 1, iz) * u) * (1 - v) + (hs(ix, iz + 1) * (1 - u) + hs(ix + 1, iz + 1) * u) * v; }
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const RR = (a, b) => a + Math.random() * (b - a);
export const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const dseg = (x, z, bx, bz) => { const l2 = bx * bx + bz * bz; let t = (x * bx + z * bz) / l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - bx * t, z - bz * t); };
export const TRAILS = [[TW.x, TW.z], ...STG.map(s => [s.cx, s.cz])];
export const onTrail = (x, z, w) => TRAILS.some(b => dseg(x, z, b[0], b[1]) < w);

/* ---------- terrain height ---------- */
export function H(x, z) {
  const r = Math.hypot(x, z);
  let h = (n2(x * .035, z * .035) - .5) * 2.4 + (n2(x * .09 + 7, z * .09 - 3) - .5) * .7;
  let f = ss(15, 24, r);
  f = Math.min(f, ss(10, 17, Math.hypot(x - TW.x, z - TW.z)));
  for (const s of STG) f = Math.min(f, ss(s.fr, s.fr + 8, Math.hypot(x - s.cx, z - s.cz)));
  let tr = 1e9; for (const b of TRAILS) tr = Math.min(tr, dseg(x, z, b[0], b[1]));
  f = Math.min(f, .25 + .75 * ss(2.5, 8, tr));
  h *= f; if (h < 0) h *= .6;
  const m = ss(90, 140, r);
  if (m > 0) { const a = Math.atan2(z, x); const rid = 1 - Math.abs(n2(x * .045, z * .045) * 2 - 1); h += m * m * (14 + 22 * n2(a * 3.1 + 1, 3) + 18 * n2(x * .02, z * .02) + 14 * rid * rid); }
  return h;
}
export const trailDist = (x, z) => { let tr = 1e9; for (const b of TRAILS) tr = Math.min(tr, dseg(x, z, b[0], b[1])); return tr; };

/* ---------- textures ---------- */
function detailTex() {
  const t = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = "#b9b0c8"; x.fillRect(0, 0, w, h);
    const wr = (fn, px, py, r) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { if (px + dx < -r || px + dx > w + r || py + dy < -r || py + dy > h + r) continue; fn(px + dx, py + dy); } };
    for (let k = 0; k < 900; k++) { const px = RR(0, w), py = RR(0, h), r = RR(4, 22), l = RR(55, 92); wr((X, Y) => { x.fillStyle = `hsla(${RR(250, 290)},${RR(5, 18)}%,${l}%,.35)`; x.beginPath(); x.ellipse(X, Y, r, r * RR(.5, 1), RR(0, 3), 0, 6.283); x.fill(); }, px, py, r); }
    for (let k = 0; k < 260; k++) { const px = RR(0, w), py = RR(0, h), r = RR(2, 5); wr((X, Y) => { x.fillStyle = "rgba(20,10,30,.35)"; x.beginPath(); x.ellipse(X + 1, Y + 1.5, r, r * .7, 0, 0, 6.283); x.fill(); x.fillStyle = `hsl(${RR(250, 280)},10%,${RR(70, 95)}%)`; x.beginPath(); x.ellipse(X, Y, r, r * .7, 0, 0, 6.283); x.fill(); }, px, py, r); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function stoneTex(cols = 8, rows = 14, base = [255, 14, 46]) {
  const t = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = "#2a2238"; x.fillRect(0, 0, w, h); const bh = h / rows;
    for (let r = 0; r < rows; r++) { const off = (r % 2) * (w / cols / 2); for (let c = -1; c <= cols; c++) { const bw = w / cols, X = c * bw + off, Y = r * bh;
      x.fillStyle = `hsl(${base[0] + RR(-8, 8)},${base[1] + RR(-4, 6)}%,${base[2] + RR(-7, 7)}%)`; x.fillRect(X + 2, Y + 2, bw - 4, bh - 4);
      x.fillStyle = "rgba(255,255,255,.08)"; x.fillRect(X + 2, Y + 2, bw - 4, 3); x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(X + 2, Y + bh - 5, bw - 4, 3);
      if (Math.random() < .2) { x.strokeStyle = "rgba(20,10,30,.5)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X + RR(5, bw - 5), Y + 3); x.lineTo(X + RR(5, bw - 5), Y + bh - 3); x.stroke(); } } }
    for (let k = 0; k < 40; k++) { const g = x.createRadialGradient(RR(0, w), h - RR(0, 80), 0, RR(0, w), h, RR(20, 60)); g.addColorStop(0, "rgba(60,120,100,.35)"); g.addColorStop(1, "rgba(60,120,100,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/* bizim saat: bənövşəyi-çəhrayı daş sifərblat, qızıl haşiyə, çatlar və işıldayan qızıl damarlar */
function drawStoneClock(x, w, opts) {
  const c = w / 2;
  const g = x.createRadialGradient(c * .9, c * .85, 0, c, c, c); g.addColorStop(0, "#d6a6d8"); g.addColorStop(.55, "#b57dc8"); g.addColorStop(1, "#7f4fb0"); x.fillStyle = g; x.beginPath(); x.arc(c, c, c, 0, 6.283); x.fill();
  x.save(); x.beginPath(); x.arc(c, c, c * .97, 0, 6.283); x.clip();
  for (let k = 0; k < 900; k++) { const rr = RR(3, 22), q = Math.random(); x.fillStyle = q < .45 ? `rgba(110,60,170,${RR(.03, .1)})` : q < .8 ? `rgba(255,190,150,${RR(.03, .09)})` : `rgba(60,30,100,${RR(.03, .08)})`; x.beginPath(); x.arc(RR(0, w), RR(0, w), rr, 0, 6.283); x.fill(); }
  for (let k = 0; k < 5000; k++) { x.fillStyle = Math.random() < .5 ? "rgba(255,230,200,.07)" : "rgba(50,20,80,.07)"; x.fillRect(RR(0, w), RR(0, w), 2, 2); }
  x.restore();
  const ring = (k, lw, col) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.arc(c, c, c * k, 0, 6.283); x.stroke(); };
  ring(.985, w * .03, "#7a4a1c"); ring(.975, w * .018, "#f1b845"); ring(.95, w * .006, "#fff0b0"); ring(.86, w * .004, "rgba(255,220,130,.75)"); ring(.3, w * .004, "rgba(255,220,130,.6)");
  for (let k = 0; k < 60; k++) { const a = k / 60 * 6.283, r1 = c * (k % 5 ? .905 : .89), r2 = c * .945; x.strokeStyle = "#2b1233"; x.lineWidth = k % 5 ? w * .0035 : w * .009; x.beginPath(); x.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); x.lineTo(c + Math.sin(a) * r2, c - Math.cos(a) * r2); x.stroke(); }
  x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 ${w * .1}px ${FONT_ROMAN}`;
  ROMAN.forEach((n, i) => { const a = (i + 1) / 12 * 6.283, r = c * .7; x.save(); x.translate(c + Math.sin(a) * r, c - Math.cos(a) * r); x.rotate(a); x.fillStyle = "rgba(255,225,150,.35)"; x.fillText(n, w * .003, w * .004); x.fillStyle = "#2a1030"; x.fillText(n, 0, 0); x.restore(); });
  if (opts.cracks !== false) { for (let k = 0; k < 9; k++) { let px = c + RR(-c * .6, c * .6), py = c + RR(-c * .6, c * .6), a = RR(0, 6.28); const pts = [[px, py]]; for (let j = 0; j < 12; j++) { a += RR(-.7, .7); px += Math.cos(a) * w * .04; py += Math.sin(a) * w * .04; pts.push([px, py]); }
      [["rgba(255,200,90,.35)", w * .008], ["rgba(35,12,50,.85)", w * .0035]].forEach(([col, lw]) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); pts.forEach((q, j) => j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); }); } }
}
export function clockFaceTex(size = 1024, opts = {}) {
  return canvasTex(size, size, (x, w) => {
    const c = w / 2;
    if (opts.style === "stone") { drawStoneClock(x, w, opts); return; }
    const g = x.createRadialGradient(c, c, 0, c, c, c); g.addColorStop(0, "#f4ead2"); g.addColorStop(.7, "#e2d2ab"); g.addColorStop(1, "#b89c68"); x.fillStyle = g; x.beginPath(); x.arc(c, c, c, 0, 6.283); x.fill();
    for (let k = 0; k < 600; k++) { x.fillStyle = `rgba(90,60,30,${RR(.02, .08)})`; x.beginPath(); x.arc(RR(0, w), RR(0, w), RR(2, 14), 0, 6.283); x.fill(); }
    x.strokeStyle = "#3a2414"; x.lineWidth = w * .006; [.96, .8, .3].forEach(k => { x.beginPath(); x.arc(c, c, c * k, 0, 6.283); x.stroke(); });
    for (let k = 0; k < 60; k++) { const a = k / 60 * 6.283, r1 = c * .9, r2 = c * (k % 5 ? .93 : .95); x.lineWidth = k % 5 ? w * .004 : w * .009; x.beginPath(); x.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); x.lineTo(c + Math.sin(a) * c * .96, c - Math.cos(a) * c * .96); x.stroke(); }
    x.fillStyle = "#2b1a10"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 ${w * .1}px ${FONT_ROMAN}`;
    ROMAN.forEach((n, i) => { const a = (i + 1) / 12 * 6.283, r = c * .68; x.save(); x.translate(c + Math.sin(a) * r, c - Math.cos(a) * r); x.rotate(a); x.fillText(n, 0, 0); x.restore(); });
    // gold filigree star
    x.strokeStyle = "#a87a2c"; x.lineWidth = w * .005; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; x.beginPath(); x.moveTo(c, c); x.lineTo(c + Math.sin(a) * c * .28, c - Math.cos(a) * c * .28); x.stroke(); }
    if (opts.cracks !== false) { x.strokeStyle = "rgba(40,20,10,.75)"; x.lineWidth = w * .004; for (let k = 0; k < 5; k++) { let px = c + RR(-c * .3, c * .3), py = c + RR(-c * .3, c * .3), a = RR(0, 6.28); x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 9; j++) { a += RR(-.6, .6); px += Math.cos(a) * w * .045; py += Math.sin(a) * w * .045; x.lineTo(px, py); } x.stroke(); } }
  });
}

/* ---------- trees (port of the original kit, PBR + wind) ---------- */
function treeParts(o) {
  const P = [], V = (x, y, z) => new THREE.Vector3(x, y, z), bark = o.bark, h = o.h;
  const mid = V(o.lean * .5, h * .5, 0), top = V(o.lean, h, o.lean * .3);
  P.push(limb(V(0, -.1, 0), mid, o.rb, (o.rb + o.rt) * .55, bark, 8, { j: .07, v: .03 })); P.push(limb(mid, top, (o.rb + o.rt) * .55, o.rt, bark, 7, { j: .07, v: .03 }));
  P.push({ g: new THREE.CylinderGeometry(o.rb * 1.25, o.rb * 1.75, .9, 8, 1), p: [0, .25, 0], c: bark, j: .08, v: o.rb * .12 });
  const nr = o.roots || 5; for (let k = 0; k < nr; k++) { const a = k / nr * 6.283 + RR(-.3, .3), L = o.rb * RR(3, 4.6), t = .28, ax = V(Math.cos(t) * Math.cos(a), -Math.sin(t), Math.cos(t) * Math.sin(a)), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), ax);
    P.push({ g: new THREE.ConeGeometry(o.rb * .55, L, 5), p: [ax.x * L * .5 + Math.cos(a) * o.rb * .9, .38 + ax.y * L * .5, ax.z * L * .5 + Math.sin(a) * o.rb * .9], q, c: bark, j: .08, v: o.rb * .08 }); }
  const blobs = [];
  for (let k = 0; k < (o.br || 3); k++) { const a = k / o.br * 6.283 + RR(0, 1), fy = RR(.55, .82), pt = V(mid.x + (top.x - mid.x) * Math.max(0, (fy - .5) * 2), h * fy, 0), len = o.bl * RR(.7, 1.2), E = V(pt.x + Math.cos(a) * len, pt.y + len * RR(.3, .7), pt.z + Math.sin(a) * len);
    P.push(limb(pt, E, o.rt * .55, o.rt * .2, bark, 5, { j: .07, v: .03 })); blobs.push(E); }
  blobs.push(V(top.x, h + o.cr * .35, top.z));
  blobs.forEach((E, i) => { const r = o.cr * .8 * (i === blobs.length - 1 ? 1 : RR(.62, .85)); P.push({ g: new THREE.IcosahedronGeometry(r, 1), p: [E.x, E.y, E.z], s: [1, .78, 1], c: o.cols[i % o.cols.length], j: .12, v: r * .35 });
    if (o.vines) for (let k = 0; k < Math.min(2, o.vines); k++) { const a = RR(0, 6.28), d = r * RR(.55, .9), ln = RR(.5, 1.2); P.push({ g: new THREE.ConeGeometry(.065, ln, 4), p: [E.x + Math.cos(a) * d, E.y - r * .35 - ln * .4, E.z + Math.sin(a) * d], r: [Math.PI, 0, 0], c: new THREE.Color(o.vc).lerp(new THREE.Color(0x8a6ad8), .55).getHex(), j: .1 }); } });
  return P;
}
export const TREE_DEF = [
  { h: 9.2, rb: .34, rt: .17, cr: 2.0, br: 3, bl: 1.9, lean: .5, roots: 5, bark: 0x5a4a5e, cols: [0x9a5ce0, 0xb779f0, 0x7d4cd0], vines: 5, vc: 0xf0d8ff, r: .5 },
  { h: 5.6, rb: .9, rt: .5, cr: 2.6, br: 4, bl: 2.4, lean: -.5, roots: 7, bark: 0x3f3342, cols: [0xa662e0, 0xd07ae8, 0x8a52d0], vines: 7, vc: 0xffe0a0, r: .95 },
  { h: 7.0, rb: .52, rt: .26, cr: 2.2, br: 3, bl: 2.1, lean: .7, roots: 6, bark: 0x4e3d4c, cols: [0x3fb8a8, 0x4fcab8, 0x8a6ad8], vines: 4, vc: 0xc8fff0, r: .6 },
  { h: 10.8, rb: .27, rt: .13, cr: 1.5, br: 2, bl: 1.4, lean: -.4, roots: 4, bark: 0xcfc7e6, cols: [0xc88ae8, 0xe0a0f0, 0x9a6ad8], vines: 3, vc: 0xffe8b0, r: .4 },
  { h: 7.6, rb: .6, rt: .2, cr: 2.1, br: 3, bl: 2.3, lean: 1.4, roots: 6, bark: 0x45384a, cols: [0xb06cf0, 0x8e66f6, 0xd08cff], vines: 6, vc: 0xf0d8ff, r: .7 },
  { h: 6.2, rb: .7, rt: .38, cr: 2.4, br: 4, bl: 2.0, lean: .3, roots: 6, bark: 0x3a3446, cols: [0x2fa898, 0x7a4cc8, 0x48c0b0], vines: 5, vc: 0xd8fff4, r: .8 }];
let TREEK = null;
function treeKit(sc, cap) {
  if (TREEK) return TREEK;
  const mat = addWind(vcMat({ emissive: 0x2a1048, emissiveIntensity: .25, roughness: .8 }), .16, 9);
  TREEK = TREE_DEF.map(d => { const im = new THREE.InstancedMesh(mergeColored(treeParts(d)), mat, cap); im.count = 0; im.frustumCulled = false; im.castShadow = !!QP.shadow; im.receiveShadow = !!QP.shadow; sc.add(im); return { im, d, n: 0 }; });
  return TREEK;
}
const _o = new THREE.Object3D();
export function plantTree(v, x, z, sx, sy, ry) {
  const k = TREEK[v]; if (k.n >= k.im.instanceMatrix.count) return false;
  _o.position.set(x, H(x, z) - .05, z); _o.rotation.set(0, ry === undefined ? RR(0, 6.28) : ry, 0); _o.scale.set(sx, sy, sx); _o.updateMatrix();
  k.im.setMatrixAt(k.n++, _o.matrix); k.im.count = k.n; k.im.instanceMatrix.needsUpdate = true; return true;
}

/* arc strip with u along the arc (for carpet borders on arches) */
export function arcBand(r0, r1, a0, a1, seg = 48, rep = 6) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, a = a0 + (a1 - a0) * t; pos.push(Math.cos(a) * r0, Math.sin(a) * r0, 0, Math.cos(a) * r1, Math.sin(a) * r1, 0); uv.push(t * rep, 0, t * rep, 1); if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
let BAND = null, BANDM = null;
export function bandMat() { if (BANDM) return BANDM; BAND = carpetBand(); BANDM = new THREE.MeshStandardMaterial({ map: BAND, emissive: 0xffffff, emissiveMap: BAND, emissiveIntensity: .22, roughness: .6, side: THREE.DoubleSide }); return BANDM; }
let STARD = null, BUTAD = null, MEDAL = null;
export const starDecal = () => STARD || (STARD = starDecalTex());
export const butaDecal = () => BUTAD || (BUTAD = butaDecalTex());
export const medalTex = () => MEDAL || (MEDAL = medallionTex());
export function ornDecal(tex, x, y, z, size, col, op, par, rot = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, y + .07, z); m.renderOrder = 2; par.add(m); return m; }
export const MAUS = [28, -6];
export const ARCS = [[150 + 12, 23], [58, 23], [230, 23]].map(([deg, r]) => { const a = deg * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; });
/* sivri tağlı arkada (Azərbaycan memarlığı), üstündə xalça haşiyəsi və ulduz medalyonları */
function arcadeGeo(n, span, h) {
  const W = n * span, s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, h); s.lineTo(-W / 2, h); s.closePath();
  for (let i = 0; i < n; i++) { const cx = -W / 2 + span * (i + .5), ow = span * .64, oh = h * .8, p = new THREE.Path(); p.moveTo(cx - ow / 2, .15); p.lineTo(cx - ow / 2, oh * .56); p.quadraticCurveTo(cx - ow / 2, oh * .92, cx, oh); p.quadraticCurveTo(cx + ow / 2, oh * .92, cx + ow / 2, oh * .56); p.lineTo(cx + ow / 2, .15); p.closePath(); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: .9, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -.45); return g;
}

/* ---------- the world ---------- */
export function buildWorld(sc) {
  const W = {}; G.sc = sc;
  const M = (c, o) => std(c, o);
  const B = (g, m, x, y, z, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); (p || sc).add(o); return o; };
  W.B = B; W.M = M;
  const shadowy = o => { if (QP.shadow) { o.castShadow = true; o.receiveShadow = true; } return o; };
  W.shadowy = shadowy;

  /* sky */
  W.skyMat = skyMaterial();
  W.sky = new THREE.Mesh(new THREE.SphereGeometry(480, 48, 24), W.skyMat); W.sky.renderOrder = -10; W.sky.frustumCulled = false; sc.add(W.sky);
  W.skyG = new THREE.Group(); sc.add(W.skyG);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(14, 32, 20), new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (x, w, h) => { x.fillStyle = "#e6dcff"; x.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(120,100,170,${RR(.08, .25)})`; x.beginPath(); x.arc(RR(0, w), RR(0, h), RR(3, 16), 0, 6.283); x.fill(); } }), color: new THREE.Color(0xffffff).multiplyScalar(1.05), fog: false }));
  moon.position.set(140, 170, -330); W.skyG.add(moon);
  const mh = glowSprite(0xe0c8ff, 110, .3); mh.material.fog = false; mh.position.copy(moon.position); W.skyG.add(mh);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 24), new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#d1a8ff"); g.addColorStop(1, "#4a2a9c"); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let k = 0; k < 50; k++) { x.fillStyle = `rgba(${Math.random() < .5 ? "255,255,255" : "40,10,90"},.14)`; x.fillRect(0, RR(0, h), w, RR(2, 8)); } }), fog: false }));
  planet.position.set(-260, 150, -330); W.skyG.add(planet);
  const ring = new THREE.Mesh(new THREE.RingGeometry(40, 60, 64), new THREE.MeshBasicMaterial({ color: 0xc9a8ff, transparent: true, opacity: .35, side: THREE.DoubleSide, fog: false })); ring.position.copy(planet.position); ring.rotation.set(1.2, .3, .4); W.skyG.add(ring);

  /* lights */
  W.hemi = new THREE.HemisphereLight(0xb38cf0, 0x3a2046, 1.05); sc.add(W.hemi);
  W.moon = new THREE.DirectionalLight(0xf0dcff, 1.15); W.moon.position.set(-40, 70, -30); sc.add(W.moon); sc.add(W.moon.target);
  if (QP.shadow) { W.moon.castShadow = true; W.moon.shadow.mapSize.set(QP.shadow, QP.shadow); const c = W.moon.shadow.camera; c.left = c.bottom = -34; c.right = c.top = 34; c.near = 1; c.far = 200; W.moon.shadow.bias = -.0006; W.moon.shadow.normalBias = .04; }
  sc.fog = new THREE.FogExp2(0x2e1452, .0085);
  // pooled point lights: constant count → no shader recompiles
  W.pool = []; for (let k = 0; k < QP.lights; k++) { const l = new THREE.PointLight(0xffffff, 0, 16, 2); sc.add(l); W.pool.push(l); }
  W.lightSrc = []; // {x,y,z,color,i,d}
  W.addLightSrc = (x, y, z, color, i, d) => { const s = { x, y, z, color: new THREE.Color(color), i, d, k: 1 }; W.lightSrc.push(s); return s; };

  /* terrain */
  const seg = QP.grass > 5000 ? 176 : 130, SZ = 440;
  const tg = new THREE.PlaneGeometry(SZ, SZ, seg, seg); tg.rotateX(-Math.PI / 2);
  const pa = tg.attributes.position, cols = new Float32Array(pa.count * 3), cc = new THREE.Color();
  const cMoss = new THREE.Color(0x5e3f8c), cTeal = new THREE.Color(0x2f7a70), cDirt = new THREE.Color(0x8a6a50), cRock = new THREE.Color(0x6a4c8a), cPeak = new THREE.Color(0xd8b8ee);
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i), z = pa.getZ(i), h = H(x, z); pa.setY(i, h);
    cc.copy(cMoss).lerp(cTeal, n2(x * .05 + 3, z * .05) * .9);
    const td = trailDist(x, z); const r = Math.hypot(x, z);
    if (r < 90 && r > 13) cc.lerp(cDirt, ss(3.2, 1.2, td) * .85);
    if (h > 3) { cc.lerp(cRock, ss(3, 12, h)); cc.lerp(cPeak, ss(26, 44, h)); }
    cc.multiplyScalar(.85 + n2(x * .3, z * .3) * .3);
    cols[i * 3] = cc.r; cols[i * 3 + 1] = cc.g; cols[i * 3 + 2] = cc.b;
  }
  tg.setAttribute("color", new THREE.BufferAttribute(cols, 3)); tg.computeVertexNormals();
  const dt = detailTex(); dt.repeat.set(70, 70);
  W.ground = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, map: dt, roughness: 1, metalness: 0 }));
  W.ground.receiveShadow = !!QP.shadow; sc.add(W.ground);

  /* plaza: giant clock-face floor */
  const plT = canvasTex(1024, 1024, (x, w) => {
    const c = w / 2; x.fillStyle = "#4b4470"; x.fillRect(0, 0, w, w);
    for (let ring = 0; ring < 9; ring++) { const r0 = c * ring / 9, r1 = c * (ring + 1) / 9, n = Math.max(6, Math.round(ring * 9)); for (let k = 0; k < n; k++) { const a0 = k / n * 6.283 + ring * .3, a1 = (k + 1) / n * 6.283 + ring * .3; x.fillStyle = `hsl(${RR(245, 262)},${RR(12, 22)}%,${RR(30, 42)}%)`; x.beginPath(); x.arc(c, c, r1 - 3, a0 + .01, a1 - .01); x.arc(c, c, r0 + 1, a1 - .01, a0 + .01, true); x.closePath(); x.fill(); } }
    x.shadowColor = "#ffcf6a"; x.shadowBlur = 14; x.strokeStyle = "#f0c463"; x.lineWidth = 6;
    [.24, .56, .97].forEach(k => { x.beginPath(); x.arc(c, c, c * k, 0, 6.283); x.stroke(); });
    for (let k = 0; k < 60; k++) { const a = k / 60 * 6.283; x.lineWidth = k % 5 ? 2 : 6; x.beginPath(); x.moveTo(c + Math.sin(a) * c * (k % 5 ? .9 : .86), c - Math.cos(a) * c * (k % 5 ? .9 : .86)); x.lineTo(c + Math.sin(a) * c * .97, c - Math.cos(a) * c * .97); x.stroke(); }
    x.fillStyle = "#ffd98a"; x.font = `700 ${w * .062}px ${FONT_ROMAN}`; x.textAlign = "center"; x.textBaseline = "middle";
    ROMAN.forEach((n, i) => { const a = (i + 1) / 12 * 6.283, r = c * .76; x.save(); x.translate(c + Math.sin(a) * r, c - Math.cos(a) * r); x.rotate(a); x.fillText(n, 0, 0); x.restore(); });
    x.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; x.beginPath(); x.moveTo(c + Math.sin(a) * c * .24, c - Math.cos(a) * c * .24); x.lineTo(c + Math.sin(a) * c * .56, c - Math.cos(a) * c * .56); x.stroke(); }
  });
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(13, 64), new THREE.MeshStandardMaterial({ map: plT, roughness: .75, metalness: .05, emissive: 0xffffff, emissiveMap: plT, emissiveIntensity: .05 }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.y = .03; plaza.receiveShadow = !!QP.shadow; sc.add(plaza); W.plaza = plaza;
  const rim = B(new THREE.TorusGeometry(13.05, .32, 8, 72), M(0x8a7a98, { roughness: .9 }), 0, .05, 0); rim.rotation.x = Math.PI / 2; rim.scale.z = .5;
  // crystal lamp posts around the plaza
  const postGeo = mergeColored([{ g: new THREE.CylinderGeometry(.16, .24, 2.2, 6), p: [0, 1.1, 0], c: 0x6b6488, j: .08 }, { g: new THREE.CylinderGeometry(.34, .34, .2, 6), p: [0, .1, 0], c: 0x57506e }, { g: new THREE.CylinderGeometry(.3, .18, .22, 6), p: [0, 2.25, 0], c: 0xa87a2c }], true);
  const posts = new THREE.InstancedMesh(postGeo, vcMat(), 14), pcr = new THREE.InstancedMesh(crystalClusterGeo(1, .5, [0xb27cff], 3), crystalMat(0xa865ff, { glow: 2.2 }), 14);
  for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + .11, x = Math.cos(a) * 12.4, z = Math.sin(a) * 12.4; _o.position.set(x, 0, z); _o.rotation.set(0, a, 0); _o.scale.set(1, 1, 1); _o.updateMatrix(); posts.setMatrixAt(k, _o.matrix); _o.position.y = 2.3; _o.updateMatrix(); pcr.setMatrixAt(k, _o.matrix); OB.push([x, z, .3]); glowDecal(x, 0, z, 2.6, 0xc08aff, .18, sc); }
  shadowy(posts); sc.add(posts, pcr);
  W.addLightSrc(0, 3.5, 0, 0xffc884, 7, 18);

  /* stone paths & trail stones (instanced) */
  { const sg = mergeColored([{ g: new THREE.CylinderGeometry(.55, .62, .16, 7), p: [0, .05, 0], c: 0x8a82a6, j: .1, v: .1 }], true), N = 420, im = new THREE.InstancedMesh(sg, vcMat({ roughness: .95 }), N); let n = 0;
    TRAILS.forEach(b => { const L = Math.hypot(b[0], b[1]); for (let d = 14; d < L - 9; d += RR(1.1, 1.7)) { if (n >= N) break; const t = d / L, x = b[0] * t + RR(-.7, .7), z = b[1] * t + RR(-.7, .7); _o.position.set(x, H(x, z), z); _o.rotation.set(0, RR(0, 6), 0); const s = RR(.6, 1.1); _o.scale.set(s, 1, s * RR(.7, 1)); _o.updateMatrix(); im.setMatrixAt(n++, _o.matrix); } });
    im.count = n; im.receiveShadow = !!QP.shadow; sc.add(im); }

  /* trees */
  treeKit(sc, Math.round(520 * Math.max(.5, QP.trees)));
  const free = (x, z, m) => ARCS.every(a => Math.hypot(x - a[0], z - a[1]) > m + 7) && Math.hypot(x - MAUS[0], z - MAUS[1]) > m + 6.5 && Math.hypot(x, z) > m + 13 && Math.hypot(x - TW.x, z - TW.z) > m + 9 && STG.every(s => Math.hypot(x - s.cx, z - s.cz) > m + (s.i === 0 ? 40 : 14));
  for (let k = 0; k < 340 * QP.trees; k++) { const a = Math.random() * 6.283, d = k < 110 ? 80 + Math.random() * 30 : 6 + Math.random() * 72, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 4.5) || onTrail(x, z, 6)) continue; const v = R(0, 5), s = RR(.8, 1.3); if (plantTree(v, x, z, s, s * RR(.9, 1.2)) && d < 90) OB.push([x, z, TREE_DEF[v].r * s + .1]); }
  W.treeKit = TREEK;

  /* rocks */
  { const rg = mergeColored([{ g: new THREE.DodecahedronGeometry(1, 0), p: [0, .55, 0], s: [1.3, .8, 1.1], c: 0x6b668a, j: .1, v: .28 }, { g: new THREE.DodecahedronGeometry(.62, 0), p: [.9, .3, .35], c: 0x5c577c, j: .1, v: .2 }, { g: new THREE.DodecahedronGeometry(.5, 0), p: [-.85, .25, -.4], c: 0x756f96, j: .1, v: .2 }, { g: new THREE.DodecahedronGeometry(.62, 0), p: [.1, 1.0, .1], s: [1, .45, 1], c: 0x3e7a66, j: .12, v: .2 }], true);
    W.rockGeo = rg; const im = new THREE.InstancedMesh(rg, vcMat(), 80); let n = 0;
    for (let k = 0; k < 600 && n < 80; k++) { const a = RR(0, 6.283), d = RR(16, 100), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 2) || onTrail(x, z, 3.5)) continue; const s = RR(.4, 1.5); _o.position.set(x, H(x, z) - .1, z); _o.rotation.set(0, RR(0, 6), 0); _o.scale.set(s, s * RR(.7, 1.2), s); _o.updateMatrix(); im.setMatrixAt(n++, _o.matrix); if (d < 90) OB.push([x, z, s * 1.1]); }
    im.count = n; shadowy(im); sc.add(im); }

  /* crystal clusters (instanced, 3 shapes) */
  W.crys = [];
  { const vars = [crystalClusterGeo(5, 1, [0xb06cff, 0x9a4de8, 0xd09bff], 7), crystalClusterGeo(4, 1, [0x4fe0c8, 0x9b6bff, 0x6ff0d8], 11), crystalClusterGeo(6, 1, [0xe07ce8, 0xb06cff, 0xffc070], 19)];
    const mats = [crystalMat(0xa865ff, { glow: 1.25 }), crystalMat(0x3fd8c0, { glow: 1.1 }), crystalMat(0xd070f0, { glow: 1.25 })];
    const ims = vars.map((g, i) => { const im = new THREE.InstancedMesh(g, mats[i], 70); im.count = 0; sc.add(im); return im; });
    const butaIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: butaDecal(), transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }), 420); butaIM.count = 0; butaIM.renderOrder = 2; sc.add(butaIM); W.butaIM = butaIM;
    const bcol = [new THREE.Color(0xffc870).multiplyScalar(.7), new THREE.Color(0xc08aff).multiplyScalar(.7), new THREE.Color(0x4fe0c8).multiplyScalar(.7)];
    const addButas = (x, yy, z, s, v) => { const n = s > 2 ? 0 : 3; const a0 = RR(0, 6.28); for (let k = 0; k < n && butaIM.count < 420; k++) { const a = a0 + k * 2.094, d = .9 + s * .9; _o.position.set(x + Math.cos(a) * d, yy + .08, z + Math.sin(a) * d); _o.rotation.set(0, -a + Math.PI, 0); _o.scale.setScalar(.7 + s * .5); _o.updateMatrix(); butaIM.setMatrixAt(butaIM.count, _o.matrix); butaIM.setColorAt(butaIM.count, bcol[(k + v) % 3]); butaIM.count++; } butaIM.instanceMatrix.needsUpdate = true; if (butaIM.instanceColor) butaIM.instanceColor.needsUpdate = true; };
    W.addCrystal = (x, z, s, v = R(0, 2), y) => { const im = ims[v]; if (im.count >= 70) return; const yy = y === undefined ? H(x, z) : y; _o.position.set(x, yy, z); _o.rotation.set(RR(-.1, .1), RR(0, 6.28), RR(-.1, .1)); _o.scale.setScalar(s); _o.updateMatrix(); im.setMatrixAt(im.count++, _o.matrix); im.instanceMatrix.needsUpdate = true; addButas(x, yy, z, s, v); glowDecal(x, yy, z, 1.6 + s * 1.6, v === 1 ? 0x4fe0c8 : 0xb07cff, .16, sc); W.crys.push([x, yy, z]); };
    for (let k = 0; k < 90; k++) { const a = Math.random() * 6.283, d = 15 + Math.random() * 74, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 1.5) || onTrail(x, z, 2.5)) continue; W.addCrystal(x, z, RR(.5, 1.3)); if (d < 88) OB.push([x, z, .5]); }
    // big crystals on the hills
    for (let k = 0; k < 34; k++) { const a = Math.random() * 6.283, d = 96 + Math.random() * 50, x = Math.cos(a) * d, z = Math.sin(a) * d; W.addCrystal(x, z, RR(2.5, 6), R(0, 2)); }
  }

  /* glowing mushrooms + flowers (one draw call each) */
  { const N = Math.round(500 * Math.max(.5, QP.trees)), mg = mergeColored([{ g: new THREE.SphereGeometry(.2, 8, 4, 0, 6.283, 0, 1.6), p: [0, .3, 0], c: 0xffffff }, { g: new THREE.CylinderGeometry(.04, .05, .32, 5), p: [0, .15, 0], c: 0x9a8ab0 }]),
      mm = new THREE.InstancedMesh(mg, new THREE.MeshBasicMaterial({ vertexColors: true }), N), mc = [0xd77dff, 0xff7ad9, 0x5ff0d0, 0xffc870, 0xb6a0ff].map(c => new THREE.Color(c).multiplyScalar(1.05)); let n = 0;
    for (let k = 0; k < 4000 && n < N; k++) { const a = Math.random() * 6.283, r = 14 + Math.random() * 78, x = Math.cos(a) * r, z = Math.sin(a) * r; if (STG.some(s => Math.hypot(x - s.cx, z - s.cz) < (s.i === 0 ? 26 : 15)) || onTrail(x, z, 1.8)) continue; const s = RR(.6, 1.7); _o.position.set(x, H(x, z), z); _o.scale.set(s, s * RR(.7, 1.2), s); _o.rotation.set(0, RR(0, 6.28), 0); _o.updateMatrix(); mm.setMatrixAt(n, _o.matrix); mm.setColorAt(n, mc[n % 5]); n++; }
    mm.count = n; sc.add(mm); }

  /* grass tufts with wind */
  { const blade = []; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283, g = new THREE.ConeGeometry(.045, RR(.45, .75), 3, 1); g.translate(0, .3, 0); blade.push({ g, p: [Math.cos(a) * .12, 0, Math.sin(a) * .12], r: [Math.cos(a) * .3, 0, -Math.sin(a) * .3], c: 0x6a4a9a, grad: [.45, 1.35] }); }
    const gg = mergeColored(blade), N = Math.round(QP.grass / 5), im = new THREE.InstancedMesh(gg, addWind(vcMat({ roughness: .9, flatShading: false, emissive: 0x201030, emissiveIntensity: .3 }), .22, .8), N), tc = new THREE.Color(); let n = 0;
    for (let k = 0; k < N * 4 && n < N; k++) { const a = Math.random() * 6.283, r = 14 + Math.sqrt(Math.random()) * 80, x = Math.cos(a) * r, z = Math.sin(a) * r; if (STG.some(s => Math.hypot(x - s.cx, z - s.cz) < (s.i === 0 ? 11 : s.fr - 2)) || trailDist(x, z) < 1.6 || Math.hypot(x - TW.x, z - TW.z) < 9) continue;
      const s = RR(.7, 1.5); _o.position.set(x, H(x, z), z); _o.rotation.set(0, RR(0, 6.28), 0); _o.scale.set(s, s * RR(.8, 1.4), s); _o.updateMatrix(); im.setMatrixAt(n, _o.matrix); im.setColorAt(n, Math.random() < .22 ? tc.setHSL(RR(.44, .5), RR(.4, .55), RR(.45, .6)) : tc.setHSL(RR(.74, .86), RR(.35, .55), RR(.5, .72))); n++; }
    im.count = n; im.receiveShadow = !!QP.shadow; sc.add(im); }

  /* fireflies */
  { const FN = Math.round(220 * Math.max(.5, QP.trees)), pos = new Float32Array(FN * 3), ph = [];
    for (let k = 0; k < FN; k++) { const a = Math.random() * 6.283, r = 14 + Math.random() * 80, x = Math.cos(a) * r, z = Math.sin(a) * r; pos[k * 3] = x; pos[k * 3 + 1] = H(x, z) + .6 + Math.random() * 3.4; pos[k * 3 + 2] = z; ph.push([Math.random() * 6.28, .3 + Math.random() * .6]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex(), color: new THREE.Color(0xffe08a).multiplyScalar(1.1), size: .55, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); pts.frustumCulled = false; sc.add(pts);
    W.ff = { pts, pos, ph, base: Float32Array.from(pos) }; }

  /* ancient ruins: broken columns + arches around the plaza */
  const stoneM = new THREE.MeshStandardMaterial({ map: stoneTex(6, 10), color: 0xb8b0d0, roughness: .92, flatShading: true });
  W.stoneM = stoneM;
  const pathAngles = TRAILS.map(b => Math.atan2(b[1], b[0])).concat([Math.PI / 2]);
  const angClear = (a, w) => pathAngles.every(p => Math.abs(Math.atan2(Math.sin(a - p), Math.cos(a - p))) > w);
  const column = (x, z, h, broken, par = sc) => { const g = new THREE.Group(); g.position.set(x, H(x, z), z); par.add(g);
    shadowy(B(new THREE.CylinderGeometry(.75, .8, .45, 10), stoneM, 0, .22, 0, g)); const c = shadowy(B(new THREE.CylinderGeometry(.48, .55, h, 12), stoneM, 0, .45 + h / 2, 0, g));
    if (broken) c.rotation.z = RR(-.06, .06); else shadowy(B(new THREE.CylinderGeometry(.75, .6, .4, 10), stoneM, 0, .45 + h + .2, 0, g));
    return g; };
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + .3; if (!angClear(a, .3)) continue; const r = 16.5 + RR(-.5, .8), x = Math.cos(a) * r, z = Math.sin(a) * r; column(x, z, k % 3 === 0 ? RR(1.2, 2.5) : RR(4.5, 6), k % 3 === 0); OB.push([x, z, .9]);
    if (k % 3 === 0) { const f = shadowy(B(new THREE.CylinderGeometry(.48, .5, 2.6, 12), stoneM, x + Math.cos(a + 1.5) * 1.8, H(x, z) + .45, z + Math.sin(a + 1.5) * 1.8)); f.rotation.set(Math.PI / 2, a, 0); } }
  // aqueduct arches on the far hills (poster background)
  { const archG = []; const n = 16, r0 = 118;
    for (let k = 0; k < n; k++) { const a = -2.4 + k * .085, x = Math.cos(a) * r0, z = Math.sin(a) * r0; const y0 = H(x, z) - 1; if (k % 5 === 3) continue;
      archG.push({ g: new THREE.BoxGeometry(2, 14, 2.4), p: [x, y0 + 7, z], r: [0, -a, 0], c: 0x7a72a0, j: .08 });
      const a2 = a + .0425, x2 = Math.cos(a2) * r0, z2 = Math.sin(a2) * r0; archG.push({ g: new THREE.TorusGeometry(4.2, .9, 6, 12, Math.PI), p: [x2, y0 + 14, z2], r: [0, -a2 + Math.PI / 2, 0], c: 0x857dac, j: .08 }); archG.push({ g: new THREE.BoxGeometry(2.6, 1.6, 10.6), p: [x2, y0 + 19.6, z2], r: [0, -a2, 0], c: 0x6d6594, j: .08 }); }
    sc.add(shadowy(new THREE.Mesh(mergeColored(archG, true), vcMat({ roughness: .95 })))); }
  // fallen clock fragments (stone dial pieces with Roman numerals)
  W.clockFrag = (x, z, ry, tilt, s, part = 0) => { const t = clockFaceTex(512); const g = new THREE.Group(); g.position.set(x, H(x, z) - .4 * s, z); g.rotation.set(tilt, ry, 0); sc.add(g);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(3 * s, 3 * s, .5 * s, 32, 1, false, part, Math.PI * .9), [stoneM, new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), stoneM]); d.rotation.x = Math.PI / 2; g.add(shadowy(d)); return g; };
  W.clockFrag(-24, -30, .6, -.25, 1.1, .3); W.clockFrag(26, 14, -1.1, -.35, .9, 2.4); W.clockFrag(-70, 40, 2.1, -.4, 2.2, 1); OB.push([-24, -30, 2.6], [26, 14, 2.2]);

  /* floating islands with waterfalls */
  W.islands = [];
  const fallMat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    /* sehrli şəlalə: qızılı-firuzəyi-bənövşəyi-çəhrayı rənglər axarla yuxarıdan aşağı süzülür, kənarlar yumşaqdır, işıq qığılcımları var */
    fragmentShader: "uniform float uT; varying vec2 vUv; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} vec3 pal(float t){ return .5+.5*cos(6.2831*(t+vec3(.0,.33,.67))); } void main(){ float x=vUv.x, y=vUv.y; float edge=smoothstep(0.,.3,x)*smoothstep(1.,.7,x); float col=floor(x*14.); float s=h(vec2(col,1.)); float flow=sin((y*7.+uT*(1.1+s*.9))*3.+s*6.)*.5+.5; float flow2=sin((y*13.-uT*1.9)+x*9.)*.5+.5; float body=.35+.45*flow+.2*flow2; vec3 c=mix(pal(y*1.1+uT*.09+x*.35), vec3(1.,.8,.4), .12*flow2); c=pow(c,vec3(1.35)); float tip=smoothstep(0.,.18,y); float top=smoothstep(1.,.86,y); float sp=step(.99,h(floor(vec2(x*40.,y*90.-uT*14.*(.4+s)))))*.9; float a=edge*tip*top*(body+sp)*.9; gl_FragColor=vec4(c*a*1.25,a*.75); }" });
  W.fallMat = fallMat;
  const island = (x, y, z, r, castle) => { const g = new THREE.Group(); g.position.set(x, y, z); sc.add(g);
    const parts = [{ g: new THREE.ConeGeometry(r, r * 2.2, 9, 3), p: [0, -r * 1.1, 0], r: [Math.PI, 0, 0], c: 0x4d4270, j: .1, v: r * .25, grad: [1.2, .55] }, { g: new THREE.CylinderGeometry(r * 1.02, r, r * .25, 12), p: [0, r * .05, 0], c: 0x3c6a62, j: .1, v: r * .06 }];
    g.add(new THREE.Mesh(mergeColored(parts, true), vcMat({ emissive: 0x24104a, emissiveIntensity: .5 })));
    const cr = new THREE.Mesh(crystalClusterGeo(5, r * .4, [0xb06cff, 0xd09bff, 0x4fe0c8], R(1, 50)), crystalMat(0xa865ff, { glow: 1.3 })); cr.position.set(r * .3, r * .15, -r * .2); g.add(cr);
    if (castle) { const cp = []; [[0, 0, 1.4, 9], [-2.6, 1, 1, 6.5], [2.4, -.8, .9, 7.5], [0, -2.6, .8, 5.5]].forEach(([tx, tz, tr, th]) => { cp.push({ g: new THREE.CylinderGeometry(tr, tr * 1.1, th, 8), p: [tx, th / 2 + r * .1, tz], c: 0x8a82b8, j: .06 }); cp.push({ g: new THREE.ConeGeometry(tr * 1.35, th * .45, 8), p: [tx, th + th * .22 + r * .1, tz], c: 0x6a4ab8, j: .05 }); });
      const cm = new THREE.Mesh(mergeColored(cp, true), vcMat({ emissive: 0x3a2080, emissiveIntensity: .35 })); cm.scale.setScalar(r / 7); g.add(cm);
      const sp = new THREE.Mesh(crystalClusterGeo(3, r * .5, [0xd2a0ff], 3), crystalMat(0xb27cff, { glow: 2.4 })); sp.position.y = r * 1.5; g.add(sp); }
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.5, y + 4), fallMat); fall.position.set(r * .85, -(y + 4) / 2 + r * .1, 0); fall.rotation.y = Math.PI / 2; g.add(fall);
    const fall2 = fall.clone(); fall2.rotation.y = 0; fall2.scale.x = .7; fall2.position.set(r * .85, -(y + 4) / 2 + r * .1, 0); g.add(fall2);
    const mist = glowSprite(0xc9a8ff, r * 2.2, .3); mist.position.set(r * .85, -y + 1.5, 0); g.add(mist);
    W.islands.push({ g, y, ph: Math.random() * 6 }); return g; };
  island(-60, 52, -120, 9); island(70, 40, -95, 6); island(110, 58, 40, 8); island(-120, 46, 60, 7); island(-30, 66, 130, 6);
  W.castle = island(10, 78, -170, 14, true);
  /* qüllənin iki yanında sehrli şəlalələr (balkon səviyyəsindən süzülür, dibində rəngli duman) — yalnız görünüşdür, keçidə mane olmur */
  [-4.9, 4.9].forEach(wx => { const wz = TW.z + Math.sqrt(36 - wx * wx) - .5, gy = H(wx, wz);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 10.2), fallMat); f.position.set(wx, gy + 5.4, wz); f.rotation.y = wx < 0 ? -.8 : .8; sc.add(f);
    const m1 = glowSprite(0xffc86a, 5.2, .32); m1.position.set(wx, gy + .9, wz + .8); sc.add(m1);
    const m2 = glowSprite(0x8fe9ff, 6.5, .22); m2.position.set(wx, gy + 1.4, wz + 1); sc.add(m2); });

  /* clouds (soft billboards) */
  W.clouds = []; const cloudT = canvasTex(256, 128, (x, w, h) => { for (let k = 0; k < 14; k++) { const cx = RR(50, w - 50), cy = RR(45, h - 35), r = RR(25, 55), g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); } });
  for (let k = 0; k < 10; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudT, color: 0x5a4aa8, transparent: true, opacity: .35, depthWrite: false, fog: false })); s.scale.set(RR(70, 120), RR(20, 32), 1); const a = RR(0, 6.28), d = RR(150, 260); s.position.set(Math.cos(a) * d, RR(70, 110), Math.sin(a) * d); sc.add(s); W.clouds.push(s); }

  /* portals */
  W.portals = [];
  W.makePortal = (x, z, face, size = 1, opts = {}) => {
    const g = new THREE.Group(); g.position.set(x, H(x, z), z); g.rotation.y = face; sc.add(g);
    const r = 2.1 * size, ringParts = [];
    for (let k = 0; k < 15; k++) { const a = k / 15 * Math.PI * 2; if (Math.sin(a) < -.75) continue; ringParts.push({ g: new THREE.BoxGeometry(.9 * size, .75 * size, .8 * size), p: [Math.cos(a) * r, r + .2 + Math.sin(a) * r, 0], r: [0, 0, a], c: k % 2 ? 0x7d75a8 : 0x6c6494, j: .08, v: .08 * size }); }
    ringParts.push({ g: new THREE.BoxGeometry(1.2 * size, .5 * size, 1.1 * size), p: [-r, .25, 0], c: 0x5a527e }, { g: new THREE.BoxGeometry(1.2 * size, .5 * size, 1.1 * size), p: [r, .25, 0], c: 0x5a527e });
    g.add(shadowy(new THREE.Mesh(mergeColored(ringParts, true), vcMat())));
    [1, -1].forEach(sd => { const b = new THREE.Mesh(arcBand(r - .32 * size, r + .32 * size, -Math.PI * .25, Math.PI * 1.25, 64, Math.round(7 * size)), bandMat()); b.position.set(0, r + .2, sd * .41 * size); if (sd < 0) b.rotation.y = Math.PI; g.add(b); });
    const keystone = new THREE.Mesh(new THREE.OctahedronGeometry(.32 * size, 0), crystalMat(0xffd27a, { glow: 2.5, vc: false })); keystone.scale.y = 1.5; keystone.position.set(0, 2 * r + .6 * size, .3 * size); g.add(keystone);
    const mat = portalMaterial(opts.c1 || 0x9b5cff, opts.c2 || 0xffd27a), disc = new THREE.Mesh(new THREE.CircleGeometry(r * .92, 48), mat); disc.position.y = r + .2; g.add(disc);
    const back = disc.clone(); back.rotation.y = Math.PI; g.add(back);
    const glow = glowDecal(0, 0, 1.2 * size, 3 * size, opts.c1 || 0x9b5cff, .35, g); glow.position.y = .07;
    OB.push([x + Math.cos(face) * -r, z + Math.sin(-face) * -r, .7 * size], [x + Math.cos(face) * r, z - Math.sin(face) * r, .7 * size]);
    const p = { g, mat, x, z, face, r, open: opts.open ?? 1, target: opts.open ?? 1, keystone, onEnter: null, cool: 0 }; mat.uniforms.uOpen.value = p.open; W.portals.push(p); return p;
  };
  W.grand = W.makePortal(0, 15.2, Math.PI, 1.55, { open: .6 });
  W.grand.target = .6;
  { const gp = W.grand.g, R = W.grand.r, wd = R + 1.9, top = 2 * R + 1.7, bm = bandMat();
    const fr = [{ g: new THREE.BoxGeometry(1.3, top, 1.5), p: [-wd, top / 2, 0], c: 0x6c6494, j: .05 }, { g: new THREE.BoxGeometry(1.3, top, 1.5), p: [wd, top / 2, 0], c: 0x6c6494, j: .05 }, { g: new THREE.BoxGeometry(2 * wd + 1.3, 1.3, 1.5), p: [0, top + .65, 0], c: 0x5e5686, j: .05 }];
    gp.add(shadowy(new THREE.Mesh(mergeColored(fr, true), vcMat())));
    [1, -1].forEach(sd => { const z = sd * .77;
      [[-wd, top / 2, .9, top], [wd, top / 2, .9, top]].forEach(([x, y, w, h]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), bm.clone()); p.material.map = BAND.clone(); p.material.map.repeat.set(1, 1); p.material.map.rotation = Math.PI / 2; p.material.map.center.set(.5, .5); p.material.map.repeat.set(h / 2.2, 1); p.material.emissiveMap = p.material.map; p.position.set(x, y, z); if (sd < 0) p.rotation.y = Math.PI; gp.add(p); });
      const tb = new THREE.Mesh(new THREE.PlaneGeometry(2 * wd + .9, .95), bm); tb.position.set(0, top + .65, z); if (sd < 0) tb.rotation.y = Math.PI; gp.add(tb);
      [-1, 1].forEach(k => { const m = new THREE.Mesh(new THREE.CircleGeometry(.85, 32), new THREE.MeshBasicMaterial({ map: medalTex(), color: new THREE.Color(0xffd27a), transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(k * (wd - 1.25), top - .9, z * 1.02); if (sd < 0) m.rotation.y = Math.PI; gp.add(m); }); });
    OB.push([0 - wd, 15.2, .9], [wd, 15.2, .9]); }
  W.addLightSrc(0, 4, 15.2, 0xb07cff, 4, 12);

  /* glowing 8-point stars along the stone paths */
  { const N = 60, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: starDecal(), color: new THREE.Color(0xffc870).multiplyScalar(.75), transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }), N); let n = 0;
    TRAILS.forEach(b => { const L = Math.hypot(b[0], b[1]); for (let d = 17; d < L - 12 && n < N; d += 7.5) { const t = d / L, x = b[0] * t, z = b[1] * t; _o.position.set(x, H(x, z) + .09, z); _o.rotation.set(0, Math.atan2(b[0], b[1]), 0); _o.scale.setScalar(1.7); _o.updateMatrix(); im.setMatrixAt(n++, _o.matrix); } });
    im.count = n; im.renderOrder = 2; sc.add(im); W.pathStars = im; }
  /* Möminə Xatun türbəsindən ilhamlanan səkkizüzlü türbə: terrakota kərpic, girih taxçalar, firuzəyi günbəz */
  { const [mx, mz] = MAUS, y0 = H(mx, mz), g = new THREE.Group(); g.position.set(mx, y0, mz); g.rotation.y = .2; sc.add(g);
    const wt = girihWall(); wt.repeat.set(8, 1);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 9, 8, 1, true), new THREE.MeshStandardMaterial({ map: wt, emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: .08, roughness: .85 })); wall.position.y = 5.2; g.add(shadowy(wall));
    g.add(shadowy(B(new THREE.CylinderGeometry(3.9, 4.2, .7, 8), W.stoneM || M(0x7a6a8a), 0, .35, 0, g)));
    B(new THREE.CylinderGeometry(3.35, 3.35, .5, 8), new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: .8, roughness: .35 }), 0, 9.9, 0, g);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, .9, 8, 1, true), bandMat().clone()); band.material.map = BAND.clone(); band.material.map.repeat.set(6, 1); band.material.emissiveMap = band.material.map; band.position.y = 9.2; g.add(band);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 4.6, 8), new THREE.MeshStandardMaterial({ color: 0x2fa8a0, emissive: 0x1a6a66, emissiveIntensity: .25, roughness: .4, metalness: .3, flatShading: true })); roof.position.y = 12.4; g.add(shadowy(roof));
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(.45, 0), crystalMat(0xffc870, { glow: 1.6, vc: false })); st.scale.y = 1.5; st.position.y = 15.2; g.add(st); W.mausStar = st;
    ornDecal(medalTex(), 0, .72, 0, 7.5, new THREE.Color(0x4fe0c8), .35, g);
    OB.push([mx, mz, 4]); W.addLightSrc(mx, 5, mz + 4, 0xffc070, 6, 14); }
  /* darvazanın önündə qızılı rün dairəsi və iri kristallar */
  ornDecal(medalTex(), 0, .04, 12.1, 5.2, new THREE.Color(0xffc870).multiplyScalar(.85), .5, sc);
  [[-6.4, 16.2, 2.6, 0], [6.4, 16.2, 2.4, 2], [-15.6 * Math.cos(.35), 15.6 * Math.sin(-.35) + 2, 1.9, 1]].forEach(([x, z, s, v]) => { W.addCrystal(x, z, s, v); OB.push([x, z, s * .6]); });
  [162, 58, 230, -12].forEach((deg, k) => { const a = deg * Math.PI / 180, x = Math.cos(a) * 16.2, z = Math.sin(a) * 16.2; W.addCrystal(x, z, 1.6 + (k % 2) * .5, k % 3); OB.push([x, z, 1.1]); });
  /* arkadalar */
  { const bm = bandMat(), g0 = arcadeGeo(3, 3.2, 6.2);
    ARCS.forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, H(x, z) - .05, z); g.rotation.y = Math.atan2(-x, -z); sc.add(g);
      g.add(shadowy(new THREE.Mesh(g0, stoneM)));
      [1, -1].forEach(sd => { const b = new THREE.Mesh(new THREE.PlaneGeometry(9.6, .75), bm.clone()); b.material.map = BAND.clone(); b.material.map.repeat.set(7, 1); b.material.emissiveMap = b.material.map; b.position.set(0, 5.7, sd * .46); if (sd < 0) b.rotation.y = Math.PI; g.add(b);
        [-1.6, 1.6].forEach(px => { const m = new THREE.Mesh(new THREE.CircleGeometry(.42, 24), new THREE.MeshBasicMaterial({ map: medalTex(), color: new THREE.Color(0xffd27a), transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(px, 4.75, sd * .47); if (sd < 0) m.rotation.y = Math.PI; g.add(m); }); });
      B(new THREE.BoxGeometry(10, .35, 1.2), stoneM, 0, 6.35, 0, g);
      for (let i = 0; i <= 3; i++) { const lx = -4.8 + i * 3.2, c = Math.cos(g.rotation.y), sN = Math.sin(g.rotation.y); OB.push([x + lx * c, z - lx * sN, .75]); }
      W.addCrystal(x + Math.cos(g.rotation.y) * 6, z - Math.sin(g.rotation.y) * 6, 1.3, 2); }); }

  /* Azərbaycan bayrağı (final səhnəsində qaldırılır) */
  { const fg = new THREE.PlaneGeometry(4.2, 2.1, 24, 12); fg.translate(2.1, 0, 0);
    const fm = new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: .7, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 });
    fm.onBeforeCompile = sh => { sh.uniforms.uWind = _W; sh.vertexShader = "uniform float uWind;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float fx = position.x / 4.2; transformed.z += sin(position.x * 1.6 - uWind * 4.5) * .28 * fx; transformed.y += sin(position.x * 1.1 - uWind * 3.0) * .08 * fx;"); };
    const flag = new THREE.Group(); flag.position.set(TW.x, 24, TW.z + 6.2); sc.add(flag);
    B(new THREE.CylinderGeometry(.07, .09, 8.5, 8), new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: .8, roughness: .3 }), 0, 4.25, 0, flag);
    B(new THREE.SphereGeometry(.18, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffd27a, metalness: .8, roughness: .3 }), 0, 8.6, 0, flag);
    const cloth = new THREE.Mesh(fg, fm); cloth.position.set(.08, 7.3, 0); flag.add(cloth); flag.visible = false;
    W.flag = { g: flag, cloth, h: 0, target: 0 }; }

  /* tower + interior */
  W.T = buildTower(sc, W); W.I = buildInterior(sc, W);

  W.addBlossoms = () => { if (W.bloss) return; const pos = [], col = [], m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), sc3 = new THREE.Vector3(), cc = new THREE.Color(), pal = [0xff9ae8, 0xd08aff, 0xffd27a, 0xb07cff];
    const per = QP.trees > .8 ? 7 : QP.trees > .5 ? 5 : 3;
    TREEK.forEach(k => { const d = k.d; for (let i = 0; i < k.n; i++) { k.im.getMatrixAt(i, m4); m4.decompose(v, q, sc3); for (let j = 0; j < per; j++) { const a = Math.random() * 6.283, r = d.cr * sc3.x * RR(.3, 1.1); pos.push(v.x + d.lean * sc3.x + Math.cos(a) * r, v.y + (d.h * RR(.62, 1.05)) * sc3.y, v.z + Math.sin(a) * r); cc.set(pal[(i + j) % 4]).multiplyScalar(RR(.6, .9)); col.push(cc.r, cc.g, cc.b); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    W.bloss = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex(), vertexColors: true, size: .42, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false })); W.bloss.frustumCulled = false; sc.add(W.bloss); };
  W.update = (dt, t, cam) => {
    if (W.bloss) W.bloss.material.opacity = .62 + Math.sin(t * 1.1) * .1;
    WIND.value = t; W.skyMat.uniforms.uT.value = t; fallMat.uniforms.uT.value = t;
    W.sky.position.copy(cam.position); W.skyG.position.set(cam.position.x * .9, 0, cam.position.z * .9);
    const f = W.ff; if (f) { const p = f.pos, b = f.base, ph = f.ph; for (let k = 0; k < ph.length; k++) { p[k * 3] = b[k * 3] + Math.sin(t * ph[k][1] + ph[k][0]) * 1.6; p[k * 3 + 1] = b[k * 3 + 1] + Math.sin(t * ph[k][1] * 1.7 + ph[k][0]) * .5; p[k * 3 + 2] = b[k * 3 + 2] + Math.cos(t * ph[k][1] * .8 + ph[k][0]) * 1.6; } f.pts.geometry.attributes.position.needsUpdate = true; f.pts.material.opacity = .7 + .3 * Math.sin(t * 2); }
    W.islands.forEach(i => { i.g.position.y = i.y + Math.sin(t * .3 + i.ph) * 1.2; i.g.rotation.y += dt * .01; });
    W.clouds.forEach(c => { c.position.x += dt * .8; if (c.position.x > 260) c.position.x = -260; });
    if (W.flag) { const f = W.flag; f.h += (f.target - f.h) * Math.min(1, dt * .8); f.g.visible = f.h > .01; f.cloth.position.y = .9 + f.h * 6.4; }
    W.portals.forEach(p => { p.open += (p.target - p.open) * Math.min(1, dt * 2); p.mat.uniforms.uT.value = t; p.mat.uniforms.uOpen.value = p.open; p.g.visible = p.open > .01 || p.target > 0; p.keystone.rotation.y = t * 1.5; });
  };
  /* assign pooled lights to the nearest sources */
  W.updateLights = (px, pz) => {
    const L = W.lightSrc.map(s => [s, (s.x - px) ** 2 + (s.z - pz) ** 2]).sort((a, b) => a[1] - b[1]);
    W.pool.forEach((l, k) => { const e = L[k]; if (!e) { l.intensity = 0; return; } const s = e[0]; l.position.set(s.x, s.y, s.z); l.color.copy(s.color); l.intensity = s.i * s.k; l.distance = s.d; });
  };
  return W;
}

/* ---------- Zaman Qülləsi ---------- */
function winTex(name) {
  return canvasTex(128, 192, (x, w, h) => {
    x.fillStyle = "#1a1230"; x.fillRect(0, 0, w, h);
    x.save(); x.beginPath(); x.moveTo(8, h); x.lineTo(8, 56); x.arc(w / 2, 56, w / 2 - 8, Math.PI, 0); x.lineTo(w - 8, h); x.closePath(); x.clip();
    if (!name) { x.fillStyle = "#22183e"; x.fillRect(0, 0, w, h); x.fillStyle = "#2f2454"; x.fillRect(w / 2 - 2, 0, 4, h); x.fillRect(0, 100, w, 4); }
    else { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#fff1c0"); g.addColorStop(1, "#ffb347"); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(120,70,20,.6)"; x.fillRect(w / 2 - 2, 0, 4, h - 52); x.fillRect(0, 96, w, 4);
      x.fillStyle = "#2a1650"; x.fillRect(0, h - 52, w, 52); x.fillStyle = "#ffe7a8"; x.font = `700 22px ${FONT_UI}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(name.slice(0, 10), w / 2, h - 26); }
    x.restore(); x.strokeStyle = "#a87a2c"; x.lineWidth = 6; x.beginPath(); x.moveTo(8, h); x.lineTo(8, 56); x.arc(w / 2, 56, w / 2 - 8, Math.PI, 0); x.lineTo(w - 8, h); x.stroke();
  });
}
export function bannerTex(a, b) {
  return canvasTex(512, 96, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3a1f78"); g.addColorStop(1, "#1d0f44"); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = "#f0c463"; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10);
    x.fillStyle = "#ffe0a0"; x.font = `700 46px ${FONT_HEAD}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(`${a}/${b} saat işə düşüb`, w / 2, h / 2 + 2); });
}
function gearGeo(N, r, h) {
  const parts = [], ri = r * .84, tl = r * .18, tw = Math.min(.5, 6.283 * ri / N * .5);
  parts.push({ g: new THREE.CylinderGeometry(ri, ri, h, Math.max(14, Math.min(N * 2, 48))), c: 0xffffff });
  parts.push({ g: new THREE.CylinderGeometry(ri * .6, ri * .6, h * 1.15, 24), c: 0xdddddd });
  for (let k = 0; k < N; k++) { const a = k / N * 6.283; parts.push({ g: new THREE.BoxGeometry(tl * 1.4, h, tw), p: [Math.cos(a) * (ri + tl * .4), 0, Math.sin(a) * (ri + tl * .4)], r: [0, -a, 0], c: 0xffffff }); }
  for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; parts.push({ g: new THREE.BoxGeometry(ri * .9, h * 1.05, ri * .12), p: [Math.cos(a) * ri * .45, 0, Math.sin(a) * ri * .45], r: [0, -a, 0], c: 0xbbbbbb }); }
  parts.push({ g: new THREE.CylinderGeometry(r * .17, r * .17, h * 1.6, 12), c: 0x555555 });
  return mergeColored(parts, true);
}
export function mkGear(N, r, col, h) { const m = new THREE.Mesh(gearGeo(N, r, h), new THREE.MeshStandardMaterial({ vertexColors: true, color: col, metalness: .75, roughness: .35, flatShading: true })); const g = new THREE.Group(); g.add(m); m.castShadow = !!QP.shadow; return g; }
function handMesh(len, w, col) { const s = new THREE.Shape(); s.moveTo(-w / 2, -len * .18); s.lineTo(w / 2, -len * .18); s.lineTo(w * .35, len * .72); s.lineTo(w * 1.1, len * .78); s.lineTo(0, len); s.lineTo(-w * 1.1, len * .78); s.lineTo(-w * .35, len * .72); s.closePath();
  return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: col, metalness: .8, roughness: .3 })); }

function buildTower(sc, W) {
  const B = W.B, M = W.M, g = new THREE.Group(); g.position.set(TW.x, 0, TW.z); sc.add(g); const T = { g, wins: [], sig: "", hh: null, mh: null };
  const st = stoneTex(10, 16, [258, 14, 58]); st.repeat.set(5, 3);
  const stone = new THREE.MeshStandardMaterial({ map: st, color: 0xe2dcf2, roughness: .9 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: .85, roughness: .32 });
  W.shadowy(B(new THREE.CylinderGeometry(6, 6.3, 23, 40), stone, 0, 11.5, 0, g));
  [22.6].forEach(y => B(new THREE.CylinderGeometry(6.32, 6.32, .45, 40), gold, 0, y, 0, g));
  [5.6, 14.4].forEach(y => { const bm = bandMat().clone(); bm.map = BAND.clone(); bm.map.repeat.set(14, 1); bm.emissiveMap = bm.map; B(new THREE.CylinderGeometry(6.34, 6.34, 1.05, 48, 1, true), bm, 0, y, 0, g); [-.58, .58].forEach(d => B(new THREE.CylinderGeometry(6.37, 6.37, .12, 48), gold, 0, y + d, 0, g)); });
  W.shadowy(B(new THREE.CylinderGeometry(7.1, 7.4, 1.1, 40), stone, 0, .5, 0, g));
  W.shadowy(B(new THREE.CylinderGeometry(6.9, 6.6, 1, 40), stone, 0, 23.4, 0, g));
  for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; W.shadowy(B(new THREE.BoxGeometry(1, 1.2, .8), stone, Math.cos(a) * 6.5, 24.4, Math.sin(a) * 6.5, g)).rotation.y = -a; }
  // crystal spire
  const spire = new THREE.Mesh(crystalClusterGeo(7, 4.2, [0xa865ff, 0xc79bff, 0x8f4dff, 0x6fd8ff], 5), crystalMat(0xa865ff, { glow: 1.6 })); spire.position.y = 23.9; g.add(spire); T.spire = spire;
  T.spireGlow = glowSprite(0xc08aff, 20, .28); T.spireGlow.position.y = 30; g.add(T.spireGlow);
  T.spireLight = W.addLightSrc(TW.x, 30, TW.z, 0xc08aff, 12, 40);
  // door
  const door = B(new THREE.BoxGeometry(2.8, 4, .5), new THREE.MeshStandardMaterial({ color: 0x2a1a50, emissive: 0x7a4cff, emissiveIntensity: .7 }), 0, 2, 5.95, g);
  const arch = B(new THREE.TorusGeometry(1.6, .22, 8, 20, Math.PI), gold, 0, 4, 6.05, g); B(new THREE.BoxGeometry(.3, 4, .4), gold, -1.6, 2, 6.05, g); B(new THREE.BoxGeometry(.3, 4, .4), gold, 1.6, 2, 6.05, g);
  T.door = door; glowDecal(0, 0, 7.5, 3.2, 0x7a4cff, .45, g);
  // clock face
  W.shadowy(B(new THREE.CylinderGeometry(3.75, 3.75, .8, 48), stone, 0, 17, 5.55, g)).rotation.x = Math.PI / 2;
  const dial = B(new THREE.CircleGeometry(3.4, 64), new THREE.MeshStandardMaterial({ map: clockFaceTex(1024, { style: "stone" }), roughness: .75, emissive: 0xffd48a, emissiveIntensity: .1 }), 0, 17, 5.97, g); T.dial = dial;
  B(new THREE.TorusGeometry(3.45, .26, 10, 64), gold, 0, 17, 6, g);
  const mp = new THREE.Group(), hp = new THREE.Group(); mp.position.set(0, 17, 6.06); hp.position.set(0, 17, 6.14); g.add(mp, hp);
  mp.add(handMesh(2.75, .16, 0xe8b43c)); hp.add(handMesh(1.85, .22, 0xe8b43c)); B(new THREE.SphereGeometry(.3, 14, 10), gold, 0, 17, 6.25, g);
  T.mh = mp; T.hh = hp; T.setTime = m => { mp.rotation.z = -(m % 60) / 60 * 6.283; hp.rotation.z = -((m % 720) / 720) * 6.283; }; T.setTime(220);
  // floating fragments around the clock
  T.frags = []; for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.DodecahedronGeometry(RR(.25, .5), 0), stone); g.add(f); T.frags.push({ f, a: k / 6 * 6.283, r: RR(4.3, 5.2), y: RR(-1.5, 1.5), s: RR(.15, .35) }); }
  // havada üzən Roma rəqəmli daşlar
  T.nums = []; ROMAN.forEach((nm, i) => { const a = (i + 1) / 12 * 6.283, gg = new THREE.Group(); gg.position.set(Math.sin(a) * 4.75, 17 + Math.cos(a) * 4.75, 5.9); g.add(gg);
    gg.add(new THREE.Mesh(new THREE.BoxGeometry(.75, .62, .32), stone));
    const tx = canvasTex(128, 96, (x, w, h) => { x.fillStyle = "#2a1a40"; x.fillRect(0, 0, w, h); x.strokeStyle = "#d9a441"; x.lineWidth = 6; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = "#ffe0a0"; x.font = `700 ${nm.length > 2 ? 40 : 52}px ${FONT_ROMAN}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(nm, w / 2, h / 2 + 3); });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.68, .52), new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .35, roughness: .6 })); f.position.z = .165; gg.add(f); T.nums.push({ gg, a, ph: i * .7 }); });
  // exposed gears
  const gs = new THREE.Group(); gs.position.set(Math.sin(-.95) * 6.1, 17.4, Math.cos(-.95) * 6.1); gs.rotation.y = -.95; g.add(gs); T.gs = mkGear(14, 1.1, 0xd9a441, .5); T.gs.rotation.x = Math.PI / 2; gs.add(T.gs);
  const gb = new THREE.Group(); gb.position.set(Math.sin(1) * 6.1, 16.6, Math.cos(1) * 6.1); gb.rotation.y = 1; g.add(gb); T.gb = mkGear(26, 1.9, 0xb8862f, .5); T.gb.rotation.x = Math.PI / 2; gb.add(T.gb);
  // windows for finishers (20)
  const cols = 7, rows = 3; let n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (n >= 20) break; const th = -1.05 + c * (2.1 / (cols - 1)), y = 7.9 + r * 2.35, m = new THREE.MeshStandardMaterial({ map: winTex(null), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0, roughness: .6 }), w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2), m); w.position.set(Math.sin(th) * 6.32, y, Math.cos(th) * 6.32); w.rotation.y = th; g.add(w); T.wins.push({ w, m, name: null, th, y }); n++; }
  T.wins.sort((a, b) => Math.abs(a.th) - Math.abs(b.th) || a.y - b.y);
  // balcony
  W.shadowy(B(new THREE.BoxGeometry(8, .4, 3.4), stone, 0, 5, 7.6, g)); B(new THREE.BoxGeometry(8, .12, .2), gold, 0, 6.1, 9.25, g);
  for (let k = 0; k < 11; k++) B(new THREE.CylinderGeometry(.07, .07, .9, 6), gold, -3.8 + k * .76, 5.65, 9.25, g);
  [-3.9, 3.9].forEach(x => B(new THREE.BoxGeometry(.12, .9, 3.3), stone, x, 5.65, 7.6, g));
  T.bt = bannerTex(0, 0); T.banner = B(new THREE.PlaneGeometry(9, 1.6), new THREE.MeshBasicMaterial({ map: T.bt }), 0, 21.6, 6.55, g);
  T.winT = canvasTex(8, 8, () => {}); T.win = B(new THREE.PlaneGeometry(6.2, 3.1), new THREE.MeshBasicMaterial({ map: T.winT, transparent: true, opacity: 0, depthTest: false }), 0, 17, 6.5, g); T.win.renderOrder = 12;
  T.setWindow = (w, name) => { w.m.map = winTex(name); w.m.emissiveMap = name ? w.m.map : null; w.m.emissiveIntensity = name ? 1.4 : 0; w.m.needsUpdate = true; };
  W.addLightSrc(TW.x, 4, TW.z + 8, 0xffc070, 6, 14);
  OB.push([TW.x, TW.z, 6.5]);
  T.update = (dt, t) => { T.nums.forEach(o => { o.gg.position.z = 5.9 + .25 + Math.sin(t * .9 + o.ph) * .18; o.gg.rotation.z = Math.sin(t * .6 + o.ph) * .06; }); T.frags.forEach(o => { o.a += dt * o.s; o.f.position.set(Math.sin(o.a) * o.r, 17 + o.y + Math.sin(t + o.a * 3) * .3, 5.2 + Math.cos(o.a) * 1.2); o.f.rotation.x += dt; o.f.rotation.y += dt * .7; }); T.spire.rotation.y = t * .05; T.spireGlow.material.opacity = .24 + Math.sin(t * 1.5) * .05; };
  return T;
}
export function setBanner(T, a, b) { if (T.ba === a && T.bb === b) return; T.ba = a; T.bb = b; T.banner.material.map = bannerTex(a, b); T.banner.material.needsUpdate = true; }
export function setWinner(T, name) {
  const t = canvasTex(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2a1660ee"); g.addColorStop(1, "#120a30ee"); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = "#f0c463"; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
    x.textAlign = "center"; x.fillStyle = "#ffd98a"; x.font = `700 36px ${FONT_HEAD}`; x.fillText("Lumilaqrosun Zaman Ustası", w / 2, 88); x.fillStyle = "#fff"; x.font = `700 58px ${FONT_UI}`; x.fillText(name.slice(0, 14), w / 2, 172); });
  T.win.material.map = t; T.win.material.needsUpdate = true;
}
export { winTex };

function buildInterior(sc, W) {
  const B = W.B, M = W.M, g = new THREE.Group(); g.position.set(IN0, 0, 0); sc.add(g); const I = { g };
  const st = stoneTex(16, 10, [262, 14, 40]); st.repeat.set(4, 1.5);
  const stone = new THREE.MeshStandardMaterial({ map: st, roughness: .92, side: THREE.BackSide, color: 0xbbb4d8 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: .85, roughness: .32 });
  B(new THREE.CylinderGeometry(10, 10, 14, 40, 1, true), stone, 0, 7, -1, g);
  B(new THREE.CylinderGeometry(9.8, 9.8, .3, 40), M(0x3a3058), 0, .1, -1, g);
  const ceil = B(new THREE.ConeGeometry(10.2, 5, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x241a40, roughness: .95, side: THREE.BackSide }), 0, 16.5, -1, g);
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; B(new THREE.BoxGeometry(.35, .35, 10), new THREE.MeshStandardMaterial({ color: 0x3a2a20, roughness: .9 }), Math.cos(a) * 4.8, 14.2, -1 + Math.sin(a) * 4.8, g).rotation.set(0, -a + Math.PI / 2, 0); }
  const chand = new THREE.Mesh(crystalClusterGeo(6, 1.1, [0xa865ff, 0xc79bff, 0x6fd8ff], 13), crystalMat(0xa865ff, { glow: 2 })); chand.rotation.x = Math.PI; chand.position.set(0, 12.5, -1); g.add(chand); I.chand = chand;
  const fl = B(new THREE.CircleGeometry(9.6, 48), new THREE.MeshStandardMaterial({ map: clockFaceTex(1024, { cracks: false }), roughness: .8, color: 0x9a90c0 }), 0, .26, -1, g); fl.rotation.x = -Math.PI / 2;
  B(new THREE.CylinderGeometry(3.9, 3.9, .5, 48), M(0x6a5a40), 0, 5.2, -6.5, g).rotation.x = Math.PI / 2;
  B(new THREE.CircleGeometry(3.5, 64), new THREE.MeshStandardMaterial({ map: clockFaceTex(1024), roughness: .7, emissive: 0xffe2a8, emissiveIntensity: .15 }), 0, 5.2, -6.2, g);
  B(new THREE.TorusGeometry(3.5, .2, 10, 64), gold, 0, 5.2, -6.2, g);
  I.mh = new THREE.Group(); I.hh = new THREE.Group(); I.mh.position.set(0, 5.2, -6.05); I.hh.position.set(0, 5.2, -6.0); g.add(I.mh, I.hh);
  I.mh.add(handMesh(2.9, .16, 0x2b1a10)); I.hh.add(handMesh(1.95, .22, 0x2b1a10)); I.mh.visible = I.hh.visible = false;
  I.slot = B(new THREE.TorusGeometry(1.2, .12, 8, 24), M(0x6a6a7a), -4.6, 3.2, -6.3, g);
  I.gear = mkGear(20, 1.1, 0xd9a441, .5); I.gear.rotation.x = Math.PI / 2; I.gear.position.set(-4.6, 3.2, -6.3); g.add(I.gear); I.gear.visible = false;
  for (let k = 0; k < 5; k++) { const gg = mkGear(10 + k * 4, .8 + k * .3, k % 2 ? 0xb8862f : 0x8a6a3a, .4); gg.rotation.x = Math.PI / 2; gg.position.set(-8 + k * 3.8 + (k > 2 ? 1.5 : 0), 9 + (k % 2) * 1.8, -8.6 + Math.abs(k - 2) * .9); g.add(gg); (I.wallGears = I.wallGears || []).push(gg); }
  I.crystal = new THREE.Mesh(new THREE.OctahedronGeometry(.6, 0), crystalMat(0x9b5cff, { glow: 2.2, vc: false })); I.crystal.position.set(0, .9, -1.5); I.crystal.scale.y = 1.6; I.crystal.visible = false; g.add(I.crystal);
  B(new THREE.CylinderGeometry(.5, .7, .6, 10), M(0x7b6a9a), 0, .45, -1.5, g);
  B(new THREE.BoxGeometry(1.2, 1.6, .3), M(0x2a2a3a), 4.6, 3.2, -6.4, g); I.key = B(new THREE.BoxGeometry(.9, .18, .18), gold, 4.6, 3.2, -6.15, g); I.key.visible = false;
  [[-6, 2, -4], [6, 2, -4], [-7, 2, 2], [7, 2, 2]].forEach(([x, y, z]) => { const c = new THREE.Mesh(crystalClusterGeo(4, 1, [0xa865ff, 0xc79bff], R(1, 99)), crystalMat(0x9b5cff, { glow: 1.4 })); c.position.set(x, 0, z); g.add(c); });
  I.light = new THREE.PointLight(0xffd59a, 0, 30, 1.6); I.light.position.set(0, 7, 0); g.add(I.light);
  I.fill = new THREE.PointLight(0xa070ff, 0, 26, 1.6); I.fill.position.set(0, 3, 6); g.add(I.fill);
  I.pos = m => { I.mh.rotation.z = -(m % 60) / 60 * 6.283; I.hh.rotation.z = -((m % 720) / 720) * 6.283; }; I.pos(220);
  return I;
}
