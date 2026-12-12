/* LUMİLAGROS 2.0 — beş mərhələ: 3D səhnə, riyazi tapşırıq və animasiyalar.
   Sualların məzmunu, generatorlar, cavablar və ipucuları orijinal versiyadan dəyişmədən köçürülüb. */
import { THREE, QP, canvasTex, glowDecal, glowSprite, labelSprite, crystalMat, crystalClusterGeo, mergeColored, vcMat, std, FONT_UI } from "./gfx.js";
import { G } from "./state.js";
import { STG, OB, ANN, R, H, plantTree, TREE_DEF, mkGear, onTrail, ornDecal, medalTex, starDecal } from "./world.js";
import { kharibulbulParts } from "./ornament.js";
import { play as snd } from "./audio.js";
import { QB, POOLS } from "./questions.js";
import { fmt, plain } from "./fmt.js";

export const GAP = 6;
const $ = id => document.getElementById(id);
const RR = (a, b) => a + Math.random() * (b - a);
export const mix = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
export const angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const Bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const PN = ["Saatın açarı", "Dişli çarx", "Dəqiqə əqrəbi", "Saat əqrəbi", "Zaman kristalı"];
export const RN = ["I", "II", "III", "IV", "V"];
const KEY_SVG = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="7" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M11 12h10M17 12v4M20 12v3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const GEAR_SVG = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 2.5l1.6 2.3 2.7-.8.4 2.8 2.7 1-1 2.6 1.9 2.1-2.2 1.7.4 2.8-2.8.4-1 2.6-2.6-1L12 21.5l-1.6-2.3-2.7.8-.4-2.8-2.7-1 1-2.6L3.7 11.5l2.2-1.7-.4-2.8 2.8-.4 1-2.6 2.6 1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

let B, M, sc, W;
const beamMat = col => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.4), transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
function mkBeam(col) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1, 8, 1, true).rotateZ(Math.PI / 2), beamMat(col)); m.visible = false; sc.add(m); const h = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1, 8, 1, true).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(.7), transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })); m.add(h); return m; }
export function setBeam(m, x1, y, z1, x2, z2, f) { const dx = x2 - x1, dz = z2 - z1, D = Math.hypot(dx, dz), L = D * (f === undefined ? 1 : f); if (L < .02) { m.visible = false; return; } m.visible = true; m.scale.x = L; m.position.set(x1 + dx / D * L / 2, y, z1 + dz / D * L / 2); m.rotation.y = -Math.atan2(dz, dx); }
const waterMat = () => new THREE.MeshStandardMaterial({ color: 0x1fb8b0, emissive: 0x108a88, emissiveIntensity: .35, roughness: .08, metalness: .3, transparent: true, opacity: .88 });

/* ---------- garden paths (stage 1) ---------- */
function gardenPaths(cx, cz) {
  const V = (a, b) => new THREE.Vector3(cx + a, 0, cz + b), curve = p => new THREE.CatmullRomCurve3(p, false, "catmullrom", .5).getPoints(p.length * 9);
  const gp = s => [Math.cos(s) * 9, Math.sin(s) * 9];
  const trunk = curve([V(38, -2), V(34.5, -5), V(30, -1.5), V(25.5, -5.2), V(21, -3.2), V(17.5, -6.4), V(14.4, -8.2)]);
  const F = [14.4, -8.2]; const outer = [-.5, 0, .5].map((ga, k) => { const g = gp(ga); return curve([V(F[0], F[1]), V(F[0] - 2.5, F[1] + (k - 1) * 1.2 + (k === 1 ? 1.2 : 0)), V((F[0] + g[0]) / 2 + 1, (F[1] + g[1]) / 2 + (k - 1) * .5), V(g[0] + 1.4, g[1]), V(g[0], g[1])]); });
  const inner = [curve([V(7.9, -4.3), V(5.0, -5.0), V(4.4, -1.6), V(3.0, 1.9), V(1.5, .9)]), curve([V(9, 0), V(6.4, 1.0), V(5.0, -1.6), V(2.9, -2.0), V(1.5, .2)]), curve([V(7.9, 4.3), V(5.6, 5.0), V(4.3, 2.0), V(3.4, -1.0), V(1.5, .1)])];
  return { trunk, outer, inner, all: [trunk].concat(outer, inner) };
}
const dPath = (P, x, z) => { let m = 1e9; P.all.forEach(a => { for (let i = 0; i < a.length; i += 2) { const d = Math.hypot(a[i].x - x, a[i].z - z); if (d < m) m = d; } }); return m; };
function pathTex() {
  const t = canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#7a6656"; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 420; k++) { x.fillStyle = `rgba(${Math.random() < .5 ? "30,20,24" : "170,140,120"},${RR(.05, .18)})`; x.beginPath(); x.arc(RR(0, w), RR(0, h), RR(1, 5), 0, 6.283); x.fill(); }
    for (let k = 0; k < 26; k++) { const cx = RR(64, 192), cy = RR(0, h), rw = RR(13, 22), rh = RR(8, 14); for (const dy of [-h, 0, h]) { x.fillStyle = `hsl(${RR(245, 280)},10%,${RR(52, 66)}%)`; x.beginPath(); x.ellipse(cx, cy + dy, rw, rh, 0, 0, 6.283); x.fill(); x.strokeStyle = "rgba(20,14,28,.5)"; x.lineWidth = 1.5; x.stroke(); } }
    x.globalCompositeOperation = "destination-in"; const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.15, "rgba(0,0,0,1)"); g.addColorStop(.85, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  t.wrapT = THREE.RepeatWrapping; return t;
}
function ribbon(pts, wd, mat, y) {
  const n = pts.length, pos = [], uv = [], idx = []; let L = 0;
  for (let i = 0; i < n; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; if (i > 0) L += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z); const w2 = wd * (.5 + .06 * Math.sin(i * 1.7));
    pos.push(p.x - tz * w2, y + H(p.x - tz * w2, p.z + tx * w2), p.z + tx * w2, p.x + tz * w2, y + H(p.x + tz * w2, p.z - tx * w2), p.z - tx * w2); uv.push(0, L / (wd * 1.2), 1, L / (wd * 1.2)); if (i < n - 1) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.renderOrder = 1; m.receiveShadow = !!QP.shadow; sc.add(m); return m;
}

/* ---------- builders ---------- */
export function buildStages(world) {
  W = world; B = W.B; M = W.M; sc = G.sc;
  [b1, b2, b3, b4, b5].forEach((f, i) => f(STG[i]));
  const lc = [0x4fe0c8, 0xffc070, 0xb48cff, 0xffc070, 0x6fe8e0];
  STG.forEach((s, i) => { s.ls = W.addLightSrc(s.cx, i === 3 ? 3.4 : 4.5, s.cz, lc[i], i === 3 ? 16 : 10, 24); });
  // return portals (open once the part is found)
  STG.forEach(s => { const dx = -s.cx, dz = -s.cz, d = Math.hypot(dx, dz), off = [15, 13.5, 13.5, 11, 18][s.i]; const px = s.cx + dx / d * off, pz = s.cz + dz / d * off;
    s.portal = W.makePortal(px, pz, Math.atan2(dx, dz), .7, { open: 0 }); s.portal.target = 0; s.portal.stage = s.i; });
}
function b1(s) {
  const g = new THREE.Group(); g.position.set(s.cx, 0, s.cz); sc.add(g); s.g = g; s.gaps = [-.5, 0, .5];
  const P = gardenPaths(s.cx, s.cz); s.P = P;
  const pt = pathTex(); const pm = new THREE.MeshStandardMaterial({ map: pt, transparent: true, depthWrite: false, roughness: .95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  ribbon(P.trunk, 2.2, pm, .05); P.outer.forEach(a => ribbon(a, 1.8, pm, .055)); P.inner.forEach(a => ribbon(a, 1.6, pm, .055));
  const camX = s.cx + 6.2, camZ = s.cz + 6.8, sight = (x, z) => { const vx = camX - s.cx, vz = camZ - s.cz, L2 = vx * vx + vz * vz; let t = ((x - s.cx) * vx + (z - s.cz) * vz) / L2; t = Math.max(0, Math.min(1.6, t)); return Math.hypot(x - s.cx - vx * t, z - s.cz - vz * t); };
  const placed = [], okp = (x, z, r) => dPath(P, x, z) > 2.4 + r * .5 && sight(x, z) > 3.2 + r && !placed.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + .5),
    put = (v, x, z, k, ky, ob) => { const d = TREE_DEF[v]; if (plantTree(v, x, z, k, ky || k)) { placed.push([x, z, d.r * k]); if (ob) OB.push([x, z, d.r * k + .12]); return true; } return false; };
  for (let k = 0; k < 44; k++) { const a = k / 44 * 6.283; if (s.gaps.some(ga => Math.abs(angd(a, ga)) < .2) || sight(s.cx + Math.cos(a) * 9.4, s.cz + Math.sin(a) * 9.4) < 2.2) continue; put([1, 1, 2, 5][k % 4], s.cx + Math.cos(a) * 9.4, s.cz + Math.sin(a) * 9.4, RR(.55, .72), RR(.55, .75), 1); }
  for (let k = 0, n = 0; k < 80 && n < 9; k++) { const a = RR(0, 6.283), r = RR(3.6, 7.6), x = s.cx + Math.cos(a) * r, z = s.cz + Math.sin(a) * r; if (Math.hypot(x - (s.cx - 3.4), z - (s.cz + 3)) < 2.4 || !okp(x, z, .5)) continue; if (put([2, 5, 4][n % 3], x, z, RR(.5, .62), RR(.55, .7), 1)) n++; }
  for (let k = 0, n = 0; k < 400 && n < 62 * QP.trees + 10; k++) { const a = RR(0, 6.283), r = RR(11, 27), x = s.cx + Math.cos(a) * r, z = s.cz + Math.sin(a) * r; if (Math.hypot(x, z) < 18 || !okp(x, z, .8)) continue; const near = r < 19, v = near ? [1, 2, 4, 5][R(0, 3)] : R(0, 5), k2 = near ? RR(.85, 1.1) : RR(.9, 1.3); if (put(v, x, z, k2, k2 * RR(.92, 1.15), 1)) n++; }
  for (let k = 0, n = 0; k < 500 && n < 48 * QP.trees; k++) { const a = RR(0, 6.283), r = RR(27, 47), x = s.cx + Math.cos(a) * r, z = s.cz + Math.sin(a) * r; if (Math.hypot(x, z) < 19 || !okp(x, z, .8)) continue; const k2 = RR(1, 1.4); if (put(R(0, 5), x, z, k2, k2 * RR(.9, 1.2), 0)) n++; }
  s.gaps.forEach((ga, k) => { const gx = Math.cos(ga) * 9.4, gz = Math.sin(ga) * 9.4;
    const ar = B(new THREE.TorusGeometry(1.7, .16, 8, 22, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: .85, roughness: .3 }), gx, 0, gz, g); ar.rotation.y = Math.PI / 2 - ga;
    const lb = labelSprite(RN[k], { w: 128, h: 128, fs: 84, color: "#ffe0a0", font: "Cinzel, serif" }); lb.material.depthTest = true; lb.scale.set(1.2, 1.2, 1); lb.position.set(gx, 4.3, gz); g.add(lb); });
  const rm = vcMat(), rocks = new THREE.InstancedMesh(W.rockGeo, rm, 70); rocks.count = 0; sc.add(rocks); const pa = P.all;
  for (let k = 0; k < 400 && rocks.count < 50; k++) { const arr = pa[R(0, pa.length - 1)], p = arr[R(0, arr.length - 1)], a = RR(0, 6.283), d = RR(1.5, 4.2), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (dPath(P, x, z) < 1.25 || Math.hypot(x, z) < 16) continue; const k2 = RR(.22, .55); const o = new THREE.Object3D(); o.position.set(x, H(x, z), z); o.rotation.set(0, RR(0, 6.28), 0); o.scale.set(k2, k2 * RR(.8, 1.2), k2); o.updateMatrix(); rocks.setMatrixAt(rocks.count++, o.matrix); }
  { const a = P.trunk, i = Math.floor(a.length * .32), p = a[i], q = a[i + 1], tx = q.x - p.x, tz = q.z - p.z, l = Math.hypot(tx, tz), bx = p.x - tz / l * 3.6, bz = p.z + tx / l * 3.6; const bg = new THREE.Mesh(W.rockGeo, rm); bg.position.set(bx, H(bx, bz), bz); bg.scale.setScalar(1.9); bg.rotation.y = 1.1; W.shadowy(bg); sc.add(bg); OB.push([bx, bz, 2.2]); }
  { const a = P.trunk, i = Math.floor(a.length * .14), p = a[i], q = a[i + 1], tx = q.x - p.x, tz = q.z - p.z, l = Math.hypot(tx, tz), rx = -tz / l, rz = tx / l;
    [-1, 1].forEach(sd => { const x = p.x + rx * 1.7 * sd, z = p.z + rz * 1.7 * sd, y = H(x, z); B(new THREE.CylinderGeometry(.14, .18, 2.2, 6), M(0x5a4030), x, y + 1.1, z); B(new THREE.BoxGeometry(.5, .12, .5), M(0x3a2a22), x, y + 2.25, z); B(new THREE.SphereGeometry(.2, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc062).multiplyScalar(1.2) }), x, y + 2.5, z); glowDecal(x, y, z, 2.4, 0xffa94d, .33, sc); OB.push([x, z, .3]); }); }
  [[.30, -1], [.52, 1], [.72, -1], [.9, 1]].forEach(([f, sd]) => { const arr = P.trunk, i = Math.floor(arr.length * f), p = arr[i], q = arr[i + 1], tx = q.x - p.x, tz = q.z - p.z, l = Math.hypot(tx, tz); W.addCrystal(p.x + (-tz / l) * 3 * sd, p.z + (tx / l) * 3 * sd, .6, 0); });
  P.inner.forEach((arr, k) => { const p = arr[Math.floor(arr.length * .55)]; W.addCrystal(p.x + (k - 1) * 1.6, p.z + (k === 1 ? -1.7 : 1.7), .5, 1); });
  B(new THREE.CylinderGeometry(1.1, 1.5, .7, 9), W.stoneM, 0, .35, 0, g); B(new THREE.DodecahedronGeometry(.9, 0), M(0x6b668a), 1.1, .35, .9, g); B(new THREE.DodecahedronGeometry(.7, 0), M(0x4b6a66), -1.0, .3, -.9, g);
  s.cr = B(new THREE.OctahedronGeometry(.85, 0), crystalMat(0x7df9ff, { glow: 2, vc: false }), 0, 2.3, 0, g); s.cr.scale.y = 1.7;
  [[.9, .55, .35, .4], [-.8, .45, .4, -.5], [.2, .6, -1, .3]].forEach(c => { const m = B(new THREE.OctahedronGeometry(c[1], 0), crystalMat(0x5ec9ff, { glow: 1.4, vc: false }), c[0] * 1.2, .9, c[2] * 2, g); m.scale.y = 1.8; m.rotation.z = c[3]; });
  glowDecal(s.cx, 0, s.cz, 7.5, 0x4fe0c8, .22, sc);
  ornDecal(medalTex(), 0, 0, 0, 10, new THREE.Color(0x4fe0c8).multiplyScalar(.8), .38, g);
  { const N = Math.round(160 * Math.max(.6, QP.trees)), fm = new THREE.InstancedMesh(kharibulbulParts(mergeColored), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, emissive: 0x5a1050, emissiveIntensity: .35 }), N), o = new THREE.Object3D(), heads = []; let n = 0;
    for (let k = 0; k < 2000 && n < N; k++) { const a = RR(0, 6.283), r = RR(2.6, 24), x = s.cx + Math.cos(a) * r, z = s.cz + Math.sin(a) * r; if (dPath(P, x, z) < 1.4 || placed.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + .4) || Math.hypot(x - (s.cx - 3.4), z - (s.cz + 3)) < 1.6 || (r > 8.6 && r < 10.2)) continue;
      const sc2 = RR(.8, 1.4); o.position.set(x, H(x, z), z); o.rotation.set(0, RR(0, 6.28), RR(-.12, .12)); o.scale.setScalar(sc2); o.updateMatrix(); fm.setMatrixAt(n++, o.matrix); heads.push(x, H(x, z) + .78 * sc2, z); }
    fm.count = n; sc.add(fm);
    const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(heads, 3));
    s.kbGlow = new THREE.Points(hg, new THREE.PointsMaterial({ map: (glowSprite(0xffffff, 1).material.map), color: new THREE.Color(0xff8ae0).multiplyScalar(.8), size: .55, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); sc.add(s.kbGlow); }
  const ch = new THREE.Group(); ch.position.set(-3.4, 0, 3); ch.rotation.y = .6; g.add(ch);
  const wood = M(0x8d5a2b), goldM = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: .85, roughness: .3 });
  W.shadowy(B(Bx(1.6, .9, 1), wood, 0, .45, 0, ch)); [-.6, 0, .6].forEach(x => B(Bx(.1, .92, 1.02), goldM, x, .45, 0, ch));
  s.lid = new THREE.Group(); s.lid.position.set(0, .9, -.5); ch.add(s.lid); B(Bx(1.64, .3, 1.04), wood, 0, .15, .5, s.lid); B(Bx(1.66, .08, 1.06), goldM, 0, .3, .5, s.lid); B(Bx(.22, .26, .06), goldM, 0, .0, 1.03, s.lid);
  s.chest = ch; s.key = B(Bx(.7, .14, .14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd25a).multiplyScalar(1.3) }), 0, 1.1, 0, ch); s.key.visible = false; s.open = 0; s.sh = 0; s.fog = [];
}
let FOGT = null;
export function setupGate1() {
  const s = STG[0]; s.fog.forEach(f => sc.remove(f)); s.fog = [];
  FOGT = FOGT || canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.6, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  s.gaps.forEach((ga, k) => { if (k === G.S.g1) return; const grp = new THREE.Group(); grp.position.set(s.cx + Math.cos(ga) * 9, 0, s.cz + Math.sin(ga) * 9); sc.add(grp);
    for (let j = 0; j < 7; j++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: FOGT, color: j % 2 ? 0xb9a8ff : 0x8c7cff, transparent: true, opacity: .7, depthWrite: false })); sp.scale.setScalar(RR(2.2, 3.4)); sp.position.set(RR(-.8, .8), RR(.8, 3), RR(-.8, .8)); sp.userData.y = sp.position.y; grp.add(sp); }
    s.fog.push(grp); OB.push([grp.position.x, grp.position.z, 1.75]); });
}
function b2(s) {
  const g = new THREE.Group(); g.position.set(s.cx, 0, s.cz); sc.add(g); s.g = g;
  s.water = B(new THREE.RingGeometry(4, 10, 64), waterMat(), 0, .06, 0, g); s.water.rotation.x = -Math.PI / 2;
  [4, 10].forEach(r => { const t = B(new THREE.TorusGeometry(r, .3, 8, 64), W.stoneM, 0, .12, 0, g); t.rotation.x = Math.PI / 2; });
  W.shadowy(B(new THREE.CylinderGeometry(4, 4.2, .5, 40), M(0x5a6aa8), 0, .2, 0, g));
  ornDecal(starDecal(), 0, .4, 0, 6.5, new THREE.Color(0xffc870).multiplyScalar(.8), .4, g);
  s.mound = B(new THREE.SphereGeometry(1.1, 12, 6, 0, 6.283, 0, 1.57), M(0x8d6a3a), -.8, .45, .2, g);
  [[10, -1.4], [10, 1.4], [4, -1.4], [4, 1.4]].forEach(p => W.shadowy(B(Bx(.45, 1, .45), M(0x6a4a24), p[0], .5, p[1], g)));
  // broken bridge stubs & ruined arch on the island
  W.shadowy(B(Bx(1.8, .3, 1.8), M(0x8a7a6a), 11.2, .3, 0, g)); W.shadowy(B(Bx(1.4, .3, 1.8), M(0x8a7a6a), 3.4, .3, 0, g));
  const ar = B(new THREE.TorusGeometry(1.9, .3, 8, 18, Math.PI), W.stoneM, 0, .4, -2.6, g); W.shadowy(ar);
  ANN.push({ x: s.cx, z: s.cz, r0: 4, r1: 10, ok: (x, z) => G.S && G.S.sub[1] >= 1 && x > s.cx && Math.abs(z - s.cz) < 1.3 });
  const PC = [0xe07b53, 0x53a0e0, 0x6bc16b]; s.PC = PC; s.pl = [0, 1, 2].map(k => { const m = B(Bx(1, .25, 1.1), M(PC[k]), 13.2, .3, -2.6 + k * 2.6, g); m.visible = false; return m; });
  s.pv = new THREE.Group(); s.pv.position.set(10, .5, 0); g.add(s.pv); s.pm = B(Bx(1, .25, 1.8), M(0xb98a5a), -3, 0, 0, s.pv); s.pv.visible = false;
  s.bridge = W.shadowy(B(Bx(GAP, .25, 1.8), M(0xb98a5a), 7, .45, 0, g)); s.bridge.visible = false;
  s.gm = mkGear(10, .7, 0xd9a441, .4); s.gm.position.set(-.8, .5, .2); g.add(s.gm); s.gm.visible = false; s.pa = null; s.dg = null;
}
function b3(s) {
  const g = new THREE.Group(); g.position.set(s.cx, 0, s.cz); sc.add(g); s.g = g;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 3.4, 48, 1, true, 3 * Math.PI / 2 + .34, 2 * Math.PI - .68), new THREE.MeshStandardMaterial({ map: W.stoneM.map, color: 0x9a96b8, roughness: .95, side: THREE.DoubleSide })); wall.position.y = 1.7; g.add(W.shadowy(wall));
  const rp = []; for (let k = 0; k < 26; k++) { const a = Math.PI + .4 + k / 26 * (2 * Math.PI - .8); rp.push({ g: new THREE.DodecahedronGeometry(1.3 + (k % 3) * .35, 0), p: [Math.cos(a) * 10.2, 1.6 + (k % 2) * .6, Math.sin(a) * 10.2], c: 0x7b7690, j: .1, v: .25 }); }
  g.add(W.shadowy(new THREE.Mesh(mergeColored(rp, true), vcMat())));
  const fl = B(new THREE.CircleGeometry(10, 48), M(0x1d1a33), 0, .04, 0, g); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = !!QP.shadow;
  const rn = B(new THREE.RingGeometry(3.3, 3.5, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x6fb7ff).multiplyScalar(1.4), transparent: true, opacity: .6 }), 0, .06, 0, g); rn.rotation.x = -Math.PI / 2;
  for (let k = 0; k < 10; k++) { const a = RR(0, 6.28), r = RR(6, 9); if (Math.abs(angd(a, Math.PI)) < .5) continue; const c = new THREE.Mesh(crystalClusterGeo(4, RR(.5, .9), [0x6fb7ff, 0x9b6bff], R(1, 99)), crystalMat(0x6fa8ff, { glow: 1.3 })); c.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.add(c); }
  ornDecal(starDecal(), 0, 0, 0, 6.6, new THREE.Color(0x6fe8e0).multiplyScalar(.8), .35, g);
  ANN.push({ x: s.cx, z: s.cz, r0: 9.3, r1: 11, ok: (x, z) => Math.abs(angd(Math.atan2(z - s.cz, x - s.cx), Math.PI)) < .32 });
  W.shadowy(B(new THREE.CylinderGeometry(.5, .7, 1.1, 10), M(0x7b8aa0), 0, .55, 0, g));
  s.mirror = new THREE.Group(); s.mirror.position.set(0, 1.7, 0); g.add(s.mirror);
  B(Bx(2.6, 1.6, .12), new THREE.MeshStandardMaterial({ color: 0xdff4ff, emissive: 0x6fb7ff, emissiveIntensity: .9, metalness: .9, roughness: .05 }), 0, 0, 0, s.mirror); B(Bx(2.8, 1.8, .08), new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: .85, roughness: .3 }), 0, 0, -.06, s.mirror);
  W.shadowy(B(Bx(.9, .9, .9), M(0xb08d57), -6.9, .9, 0, g)); B(new THREE.SphereGeometry(.35, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff2a0).multiplyScalar(1.3) }), -6.4, 1.7, 0, g);
  s.bi = mkBeam(0xffd25a); s.bo = mkBeam(0xffd25a);
  s.door = B(Bx(3, 3.2, .5), new THREE.MeshStandardMaterial({ color: 0x59607a, emissive: 0x3a5fa8, emissiveIntensity: .5, flatShading: true, map: W.stoneM.map }), 0, 1.6, 0, g); s.door.visible = false;
  s.hand = B(Bx(.3, 1.6, .1), new THREE.MeshStandardMaterial({ color: 0x16323c, emissive: 0xffd25a, emissiveIntensity: 1.2 }), 0, 1.4, 0, g); s.hand.visible = false; s.ds = 0; s.bt = null;
  s.light = new THREE.PointLight(0x9fc8ff, 0, 26, 1.5); s.light.position.set(s.cx, 5, s.cz); sc.add(s.light);
}
export function placeDoor3(D) { const s = STG[2], r = D * Math.PI / 180; s.door.visible = true; s.door.position.set(Math.cos(r) * 9.7, 1.6, Math.sin(r) * 9.7); s.door.rotation.y = Math.atan2(-Math.cos(r), -Math.sin(r)); s.hand.position.set(Math.cos(r) * 9.2, 1.4, Math.sin(r) * 9.2); }
export function setMirror3(phi) { STG[2].mirror.rotation.y = -phi * Math.PI / 180; }
function b4(s) {
  const g = new THREE.Group(); g.position.set(s.cx, 0, s.cz); sc.add(g); s.g = g;
  const plank = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (x, w, h) => { for (let k = 0; k < 8; k++) { x.fillStyle = `hsl(${RR(22, 30)},${RR(35, 45)}%,${RR(30, 40)}%)`; x.fillRect(0, k * 32, w, 31); x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(0, k * 32 + 30, w, 2); } }), roughness: .9 });
  W.shadowy(B(Bx(15, .2, 11), plank, 0, .1, 0, g));
  const wallM = new THREE.MeshStandardMaterial({ map: W.stoneM.map, color: 0xc0a88a, roughness: .92 });
  W.shadowy(B(Bx(15, 3.6, .5), wallM, 0, 1.9, 5.5, g)); W.shadowy(B(Bx(.5, 3.6, 11), wallM, -7.5, 1.9, 0, g)); W.shadowy(B(Bx(.5, 3.6, 11), wallM, 7.5, 1.9, 0, g));
  for (let x = -7; x <= 7; x += 1.6) OB.push([s.cx + x, s.cz + 5.5, .9]); for (let z = -5; z <= 5; z += 1.6) { OB.push([s.cx - 7.5, s.cz + z, .9]); OB.push([s.cx + 7.5, s.cz + z, .9]); }
  ornDecal(medalTex(), 0, .15, -2.6, 4.6, new THREE.Color(0xffc870).multiplyScalar(.8), .35, g);
  W.shadowy(B(Bx(9, 1, 5.2), M(0x6a4a24), -1, .7, 2.8, g)); for (let x = -5; x <= 3; x += 1.7) OB.push([s.cx + x, s.cz + .7, .8]);
  // hanging lanterns
  [-5, 0, 5].forEach(x => { B(new THREE.CylinderGeometry(.02, .02, 1.2, 4), M(0x333333), x, 4.2, 2, g); B(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc062).multiplyScalar(1.2) }), x, 3.5, 2, g); });
  const mc = new THREE.Group(); mc.position.set(5.2, 0, -2.4); g.add(mc); W.shadowy(B(Bx(3, 2.4, 2.2), M(0x4b5b78), 0, 1.2, 0, mc)); B(Bx(3.2, .3, 2.4), M(0x2b3550), 0, 2.5, 0, mc);
  s.lampM = new THREE.MeshBasicMaterial({ color: 0x777777 }); B(new THREE.SphereGeometry(.35, 12, 10), s.lampM, 0, 2.9, 0, mc);
  s.pist = [-1, 1].map(x => B(new THREE.CylinderGeometry(.18, .18, 1.2, 10), new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: .8, roughness: .3 }), x * .9, 2.9, .2, mc)); OB.push([s.cx + 5.2, s.cz - 2.4, 1.9]);
  s.dsp = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true })); s.dsp.scale.set(6, 1.5, 1); s.dsp.position.set(5.2, 4.6, -2.4); s.dsp.renderOrder = 11; g.add(s.dsp);
  s.setDsp = t => { s.dsp.material.map = canvasTex(512, 128, (x, w, h) => { x.fillStyle = "#1a0f3cdd"; x.fillRect(0, 0, w, h); x.strokeStyle = "#f0c463"; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = "#fff"; x.font = `600 36px ${FONT_UI}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, w / 2, h / 2); }); s.dsp.material.needsUpdate = true; }; s.setDsp("Maşın dayanıb");
  W.shadowy(B(Bx(3, 2, 1.4), M(0x6a4a24), 5, 1, 4.3, g)); s.drawer = B(Bx(2.6, .7, 1.2), M(0x8d6a3a), 5, 1.2, 3.5, g);
  s.dh = B(Bx(.3, 1.6, .1), new THREE.MeshStandardMaterial({ color: 0x16323c, emissive: 0xffd25a, emissiveIntensity: 1.2 }), 5, 1.75, 3.5, g); s.dh.rotation.z = 1.2; s.dh.visible = false; OB.push([s.cx + 5, s.cz + 4.3, 1.6]);
  const rg = mkGear(24, 2.2, 0xd9a441, .5); rg.rotation.x = Math.PI / 2; rg.position.set(2, 6.5, 5.6); g.add(rg); s.rg = rg;
  [[-4.5, 5.2, 5.3, 16, 1.3], [-1.2, 4.6, 5.35, 10, .8]].forEach(([x, y, z, n, r]) => { const gg = mkGear(n, r, 0xb8862f, .4); gg.rotation.x = Math.PI / 2; gg.position.set(x, y, z); g.add(gg); (s.wg = s.wg || []).push(gg); });
  s.g1 = null; s.g2 = null; s.w1 = 0; s.w2 = 0; s.dr = 0; s.run = 0;
}
function b5(s) {
  const g = new THREE.Group(); g.position.set(s.cx, 0, s.cz); sc.add(g); s.g = g;
  const iceT = canvasTex(512, 512, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "#e6f6ff"); gr.addColorStop(1, "#9cc8f0"); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 1.5; for (let k = 0; k < 40; k++) { let px = RR(0, w), py = RR(0, h), a = RR(0, 6.28); x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 6; j++) { a += RR(-.8, .8); px += Math.cos(a) * 18; py += Math.sin(a) * 18; x.lineTo(px, py); } x.stroke(); } });
  const ice = B(new THREE.CylinderGeometry(13, 13, .15, 64), new THREE.MeshStandardMaterial({ map: iceT, color: 0xe0f2ff, emissive: 0x3a9ab0, emissiveIntensity: .2, roughness: .2, metalness: .1, transparent: true, opacity: .96 }), 0, .05, 0, g); ice.receiveShadow = !!QP.shadow;
  const pa = []; for (let k = 0; k <= 6; k++) pa.push(-9 + k * 3, .14, -9, -9 + k * 3, .14, 9, -9, .14, -9 + k * 3, 9, .14, -9 + k * 3);
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(pa, 3)); g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 })));
  for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; const c = new THREE.Mesh(crystalClusterGeo(4, 1 + (k % 3) * .5, [0xbfe8ff, 0x8fd0ff, 0xc9b8ff], k + 3), crystalMat(0x8fd8ff, { glow: 1.2 })); c.position.set(Math.cos(a) * 14, 0, Math.sin(a) * 14); g.add(c); OB.push([s.cx + Math.cos(a) * 14, s.cz + Math.sin(a) * 14, 1]); }
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + .39; ornDecal(starDecal(), Math.cos(a) * 11.4, .08, Math.sin(a) * 11.4, 2.2, new THREE.Color(0x9fe8ff).multiplyScalar(.8), .45, g); }
  s.cell = (i, j) => ({ x: s.cx - 9 + (i + .5) * 3, z: s.cz - 9 + (j + .5) * 3 });
  s.ice = B(Bx(2.6, 2.2, 2.6), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x4aa0e0, emissiveIntensity: .5, transparent: true, opacity: .75, roughness: .05 }), 0, 1.2, 0, g); s.ice.visible = false;
  s.tc = B(new THREE.OctahedronGeometry(.6, 0), crystalMat(0xffd25a, { glow: 2.2, vc: false }), 0, 1.2, 0, g); s.tc.scale.y = 1.6; s.tc.visible = false;
  s.fcM = crystalMat(0xc79bff, { glow: 1.6, vc: false }); s.fc = B(new THREE.OctahedronGeometry(.55, 0), s.fcM, 0, 1, 0, g); s.fc.scale.y = 1.6; s.fc.visible = false;
  s.src = B(Bx(1, 1, 1), M(0xb08d57), 0, .6, 0, g); s.src.visible = false;
  s.mir = []; for (let k = 0; k < 8; k++) { const m = B(Bx(2.3, 1.3, .1), new THREE.MeshStandardMaterial({ color: 0xdff4ff, emissive: 0x6fb7ff, emissiveIntensity: .8, metalness: .9, roughness: .05 }), 0, .9, 0, g); m.visible = false; s.mir.push(m); }
  s.bm = []; for (let k = 0; k < 16; k++) s.bm.push(mkBeam(0xfff2a0)); s.bp = null; s.melt = 0; s.flash = 0; s.q = null;
}

/* ---------- puzzles (texts identical to v1) ---------- */
export function dig2() { const s = STG[1]; if (s.dg || G.S.parts[1]) return; s.dg = { t: 0 }; s.gm.visible = true; G.W.celebrate = .8; snd("gear"); }
function mkG(s, N, col, x) { const gg = mkGear(N, N * .035, col, .35); gg.position.set(x, 1.55, 2.6); s.g.add(gg); return gg; }
function gen5() { const r0 = R(1, 4), c1 = R(1, 3); let r1; do { r1 = R(0, 5); } while (Math.abs(r1 - r0) < 2); return { r0, c1, r1, cT: R(c1 + 2, 5), cC: R(c1 + 1, 5) }; }
export function trace5(q, gd) {
  const pts = [[-1, q.r0]]; let x = -1, y = q.r0, dx = 1, dy = 0, res = "out";
  for (let n = 0; n < 80; n++) { x += dx; y += dy; if (x < 0 || x > 5 || y < 0 || y > 5) { res = "out"; pts.push([x, y]); break; }
    if (x === q.cC && y === q.r0) { res = "crystal"; pts.push([x, y]); break; } if (x === q.cT && y === q.r1) { res = "ice"; pts.push([x, y]); break; }
    const m = gd[y][x]; if (m === 1) { const t = dx; dx = -dy; dy = -t; pts.push([x, y]); } else if (m === 2) { const t = dx; dx = dy; dy = t; pts.push([x, y]); } }
  return { pts, res };
}
function sync5() { const s = STG[4]; if (!s.q) return; let n = 0; s.mir.forEach(m => m.visible = false); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const v = s.gd[j][i]; if (v && n < 8) { const m = s.mir[n++], p = s.cell(i, j); m.visible = true; m.position.set(p.x - s.cx, .9, p.z - s.cz); m.rotation.y = v === 1 ? Math.PI / 4 : -Math.PI / 4; } } }

/* ---------- şagirdlərin sualları (müəllim təsdiqləyib) ---------- */
const QMAP = new Map(QB.map(q => [q.id, q]));
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* hər oyunçuya hər mərhələdə sabit (təkrar açanda dəyişməyən) sual seçilir */
export function pickQ(i) { const pool = POOLS[i]; return QMAP.get(pool[hash((G.NAME || "") + "|" + i) % pool.length]); }
function solve5(q) {
  const cells = []; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { if ((i === q.cC && j === q.r0) || (i === q.cT && j === q.r1)) continue; cells.push([i, j]); }
  const mk = () => [0, 1, 2, 3, 4, 5].map(() => [0, 0, 0, 0, 0, 0]), ok = g => trace5(q, g).res === "ice", set = (g, c, v) => { g[c[1]][c[0]] = v; };
  let g = mk(); if (ok(g)) return g;
  for (let a = 0; a < cells.length; a++) for (let va = 1; va <= 2; va++) { g = mk(); set(g, cells[a], va); if (ok(g)) return g; }
  for (let a = 0; a < cells.length; a++) for (let b = a + 1; b < cells.length; b++) for (let va = 1; va <= 2; va++) for (let vb = 1; vb <= 2; vb++) { g = mk(); set(g, cells[a], va); set(g, cells[b], vb); if (ok(g)) return g; }
  for (let a = 0; a < cells.length; a++) for (let b = a + 1; b < cells.length; b++) for (let c = b + 1; c < cells.length; c++) for (let m = 0; m < 8; m++) { g = mk(); set(g, cells[a], 1 + (m & 1)); set(g, cells[b], 1 + ((m >> 1) & 1)); set(g, cells[c], 1 + ((m >> 2) & 1)); if (ok(g)) return g; }
  return mk();
}
/* düzgün cavabdan sonra hər mərhələnin əvvəlki animasiyası (açar, körpü, güzgü, dişli, buz) */
const WIN = [
  () => { const s = STG[0]; G.S.sub[0] = 1; s.open = 1; s.key.visible = true; s.keyT = 0; snd("door"); G.done(0, 1700); },
  () => { const s = STG[1], Qs = G.Qs; s.pl.forEach(m => m.visible = false); s.pv.visible = true; s.pm.material = M(s.PC[1]); s.pm.scale.x = GAP; s.pm.position.x = -GAP / 2; s.pv.rotation.z = 0; s.pv.position.set(15, .5, 0); s.pa = { t: 0, kind: "ok", k: 1 }; snd("whoosh"); Qs.done = true; G.S.sub[1] = 1; },
  () => { const s = STG[2], Qs = G.Qs; G.S.d3 = 90; placeDoor3(90); setMirror3(45); s.bt = { t: 0, phi: 45, ok: true }; snd("beam"); Qs.done = true; G.S.sub[2] = 1; },
  () => { const s = STG[3]; if (s.g1) s.g.remove(s.g1); if (s.g2) s.g.remove(s.g2); s.g1 = mkG(s, 24, 0x8fa6c9, -4.4); s.g2 = mkG(s, 36, 0xd9a441, -4.4 + 24 * .035 + 36 * .035); s.w1 = .9; s.w2 = -.9 * 24 / 36; snd("gear"); s.setDsp("Maşın işləyir"); s.run = 1; s.lampM.color.set(new THREE.Color(0x4ade80).multiplyScalar(1.3)); G.S.sub[3] = 1; G.done(3, 2400); },
  () => { const s = STG[4], q = gen5(), Qs = G.Qs; s.q = q; s.gd = solve5(q); G.S.q5 = q;
    const pi = s.cell(q.cT, q.r1), pc = s.cell(q.cC, q.r0), ps = s.cell(-1, q.r0); s.ice.visible = true; s.ice.position.set(pi.x - s.cx, 1.2, pi.z - s.cz); s.ice.scale.set(1, 1, 1); s.ice.material.opacity = .75; s.tc.visible = true; s.tc.position.set(pi.x - s.cx, 1.2, pi.z - s.cz);
    s.fc.visible = true; s.fc.position.set(pc.x - s.cx, 1, pc.z - s.cz); s.src.visible = true; s.src.position.set(ps.x - s.cx - .3, .6, ps.z - s.cz); s.melt = 0; sync5(); s.bp = { t: 0, tr: trace5(q, s.gd) }; snd("beam"); Qs.done = true; G.S.sub[4] = 1; }
];
function askQ(i) {
  const q = pickQ(i), Qs = G.Qs, ord = mix(q.o.map((v, k) => k)); Qs.q = { id: q.id }; Qs.qtx = plain(q.tx); Qs.qau = q.au; Qs.hintFn = () => plain(q.h);
  $("qbody").innerHTML = `<p class="q">${fmt(q.tx)}</p>${q.fg ? `<div class="qfig">${q.fg}</div>` : ""}<div class="opts qopts">${ord.map((k, j) => `<button class="opt" data-k="${k}"><b class="ab">${"ABCD"[j]}</b><span>${fmt(q.o[k])}</span></button>`).join("")}</div><p class="qauth">✍ Sual müəllifi: <b>${esc(q.au)}</b></p>`;
  $("qbody").onclick = e => { const b = e.target.closest(".opt"); if (!b || G.Qs.done) return; const ok = +b.dataset.k === q.c;
    if (G.attempt(ok, "Bu cavab düz deyil.")) WIN[i](); else { b.disabled = true; if (i === 0) STG[0].sh = .5; } };
}

export function closeStageVisuals(qi) {
  if (qi === 1) STG[1].pl.forEach(m => m.visible = false);
  if (qi === 4 && !G.S.sub[4]) { const e = STG[4]; e.ice.visible = e.tc.visible = e.fc.visible = e.src.visible = false; e.mir.forEach(m => m.visible = false); e.bm.forEach(m => m.visible = false); e.bp = null; e.q = null; }
}
export function restoreStages() {
  const [a, b, c, d, e] = STG, S = G.S;
  if (S.sub[0] >= 1) { a.open = 1; a.lid.rotation.x = -1.9; }
  if (S.sub[1] >= 1) b.bridge.visible = true; if (S.sub[1] >= 2 || S.parts[1]) b.mound.visible = false;
  if (S.sub[2] >= 1 && S.d3) { placeDoor3(S.d3); c.door.position.y = -1.7; c.ds = 1; }
  if (S.sub[3] >= 1) { d.drawer.position.z = 2.6; d.lampM.color.set(new THREE.Color(0x4ade80).multiplyScalar(1.3)); d.dr = 1; d.run = 1; }
  if (S.sub[4] >= 1) e.melt = 1;
  STG.forEach(s => { s.portal.target = S.parts[s.i] ? 1 : 0; });
}
export const STAGE_FN = [0, 1, 2, 3, 4].map(i => () => askQ(i));

/* ---------- per-frame stage animation (port) ---------- */
export function stageAnim(dt, t) {
  const [a, b, c, d, e] = STG, h = G.W.hero.position, S = G.S, Qs = G.Qs;
  if (!a.kbSeen && G.W.go && Math.hypot(h.x - a.cx, h.z - a.cz) < 26) { a.kbSeen = 1; G.toast("Xarıbülbül vadisi: Şuşanın çiçəkləri burada işıq saçır"); }
  if (a.kbGlow) a.kbGlow.material.opacity = .65 + Math.sin(t * 1.6) * .15;
  a.cr.rotation.y = t * 1.5; a.cr.position.y = 2.3 + Math.sin(t * 2) * .15; a.lid.rotation.x += (-1.9 * a.open - a.lid.rotation.x) * Math.min(1, dt * 4);
  if (a.sh > 0) { a.sh -= dt; a.chest.rotation.z = Math.sin(t * 60) * .1 * a.sh * 2; } else a.chest.rotation.z = 0;
  if (a.key.visible) { a.keyT = (a.keyT || 0) + dt; a.key.position.y = 1.1 + a.keyT * 1.3; a.key.rotation.y = t * 4; if (a.keyT > 1.6) a.key.visible = false; }
  a.fog.forEach((grp, k) => { grp.visible = !S || S.sub[0] < 1; grp.children.forEach((sp, j) => { sp.position.y = sp.userData.y + Math.sin(t * 1.4 + j + k) * .25; sp.material.opacity = .55 + Math.sin(t * 2 + j) * .12; }); });
  b.water.material.emissiveIntensity = .32 + Math.sin(t * 1.7) * .08;
  if (b.pa) { const p = b.pa; p.t += dt; const T = p.t; if (T < .8) { b.pv.position.x = 15 - 5 * ease(T / .8); } else { b.pv.position.x = 10; const k = ease((T - .8) / .9); b.pv.rotation.z = p.kind === "short" ? .85 * k : p.kind === "long" ? -.32 * k : 0;
      if (p.kind !== "ok" && T > 1.7) b.pv.position.y = .5 - (p.kind === "short" ? (T - 1.7) * 1.4 : 0); if (p.kind === "short" && !p.spl && T > 1.9) { p.spl = 1; snd("splash"); } }
    if (T > 2.4) { if (p.kind === "ok") { b.pv.visible = false; b.bridge.visible = true; b.pa = null; G.closeQ(); G.W.auto = { pts: [[b.cx + 11.3, b.cz], [b.cx + 1.2, b.cz + .2]], i: 0, t: 0 }; G.toast("Taxta yerinə oturdu! Körpüdən keç"); S.sub[1] = 1; G.save(); snd("ok"); }
      else { b.pv.visible = false; b.pv.position.y = .5; b.pa = null; if (Qs && Qs.i === 1) b.pl.forEach((m, k) => { m.visible = true; m.scale.x = Qs.lens[k] / Qs.q.x * GAP; }); } } }
  if (b.dg) { b.dg.t += dt; const T = b.dg.t; b.mound.scale.y = Math.max(.15, 1 - T * .5); b.gm.position.y = .5 + Math.min(T, 2) * 1.0; b.gm.rotation.y = t * 6; if (T > 2.4) { b.dg = null; b.gm.visible = false; b.mound.visible = false; S.sub[1] = 2; G.givePart(1); } }
  const dc = Math.hypot(h.x - c.cx, h.z - c.cz), near3 = dc < 10.5 || (Qs && Qs.i === 2);
  if (near3 || c.bt) setBeam(c.bi, c.cx - 6.4, 1.7, c.cz, c.cx, c.cz, c.bt ? Math.min(1, c.bt.t / .4) : 1); else c.bi.visible = false;
  if (c.bt) { const bt = c.bt; bt.t += dt; const ph = bt.phi * Math.PI / 180, ex = c.cx + Math.cos(2 * ph) * 9.6, ez = c.cz + Math.sin(2 * ph) * 9.6; setBeam(c.bo, c.cx, 1.7, c.cz, ex, ez, clamp((bt.t - .4) / .9, 0, 1));
    if (bt.t > 1.5) { if (bt.ok) { if (!c.snd) { c.snd = 1; snd("door"); } c.ds = Math.min(1, c.ds + dt / 1.6); c.door.position.y = 1.6 - 3.4 * ease(c.ds); c.hand.visible = c.ds > .4; c.hand.position.y = 1.4 + Math.sin(t * 3) * .15; c.hand.rotation.y = t * 2; if (c.ds >= 1 && !c.gone) { c.gone = 1; setTimeout(() => { c.hand.visible = false; G.closeQ(); c.bt = null; c.bo.visible = false; G.givePart(2); }, 600); } } else if (bt.t > 2.6) { c.bt = null; c.bo.visible = false; } } }
  else c.bo.visible = false;
  if (d.rg) d.rg.rotation.y += dt * .4; (d.wg || []).forEach((g, k) => g.rotation.y += dt * (k ? -.9 : .6) * (d.run ? 2 : 1)); if (d.g1) d.g1.rotation.y += d.w1 * dt; if (d.g2) d.g2.rotation.y += d.w2 * dt; d.pist.forEach((p, k) => p.position.y = 2.9 + (d.run ? Math.sin(t * 8 + k * 3) * .35 : 0));
  if (d.run && S.sub[3] >= 1) { d.dr = Math.min(1, d.dr + dt * .5); d.drawer.position.z = 3.5 - d.dr * .95; d.dh.visible = d.dr > .4 && !S.parts[3]; d.dh.position.z = 3.5 - d.dr * .95; d.dh.position.y = 1.75 + Math.sin(t * 3) * .05; }
  if (e.bp) { const bp = e.bp, pts = bp.tr.pts, segs = []; let tot = 0; for (let k = 0; k < pts.length - 1; k++) { const l = Math.abs(pts[k + 1][0] - pts[k][0]) + Math.abs(pts[k + 1][1] - pts[k][1]); segs.push(l); tot += l; }
    const dur = .3 * tot + .3; bp.t += dt; const dist = Math.min(tot, bp.t / dur * tot); let acc = 0; for (let k = 0; k < e.bm.length; k++) { const m = e.bm[k]; if (k < segs.length) { const A = e.cell(pts[k][0], pts[k][1]), Bq = e.cell(pts[k + 1][0], pts[k + 1][1]); setBeam(m, A.x, .9, A.z, Bq.x, Bq.z, clamp((dist - acc) / segs[k], 0, 1)); } else m.visible = false; acc += segs[k] || 0; }
    if (bp.t > dur) { const res = bp.tr.res; if (!bp.fx) { bp.fx = 1; if (res === "ice") { e.melting = 1; snd("ice"); } else if (res === "crystal") { e.flash = 1; snd("bad"); } }
      if (res !== "ice" && bp.t > dur + 1.1) { e.bp = null; e.bm.forEach(m => m.visible = false); e.fcM.emissive.set(0xc79bff); } } }
  if (e.flash > 0) { e.flash -= dt; e.fcM.emissive.set(Math.floor(e.flash * 10) % 2 ? 0xff4a4a : 0xffffff); }
  if (e.melting) { e.melt += dt * .7; e.ice.scale.y = Math.max(.05, 1 - e.melt * .95); e.ice.material.opacity = .75 * (1 - e.melt * .8); e.tc.position.y = 1.2 + e.melt * 1.4; e.tc.rotation.y = t * 3;
    if (e.melt >= 1) { e.melting = false; e.bp = null; e.bm.forEach(m => m.visible = false); e.ice.visible = false; e.tc.visible = false; e.fc.visible = false; G.closeQ(); G.givePart(4); } }
  const I = G.W.I; I.crystal.rotation.y = t * 1.5; if (I.gear.visible) I.gear.rotation.y = t * .8; (I.wallGears || []).forEach((g, k) => g.rotation.y += dt * (k % 2 ? -.3 : .2));
  if (G.W.keyT) { G.W.keyT += dt; I.key.rotation.z = Math.min(1.6, G.W.keyT * 3.2); if (G.W.keyT > .7) { G.W.keyT = 0; if (!Qs || !Qs.done) I.key.rotation.z = 0; } }
  if (G.W.jerk > 0) { G.W.jerk -= dt; I.hh.rotation.z += Math.sin(t * 60) * .01; I.mh.rotation.z += Math.sin(t * 60) * .02; }
}
STG[0].cam = () => { const s = STG[0]; return { p: [s.cx + 6.2, 10.5, s.cz + 6.8], l: [s.cx - .4, 1.2, s.cz - .2] }; };
STG[1].cam = () => { const s = STG[1]; return { p: [s.cx + 13, 19, s.cz + 12], l: [s.cx + 7.5, 0, s.cz - .5] }; };
STG[2].cam = () => { const s = STG[2]; return { p: [s.cx, 46, s.cz + 9], l: [s.cx, 0, s.cz] }; };
STG[3].cam = () => { const s = STG[3]; return { p: [s.cx, 19, s.cz + 9], l: [s.cx, 0, s.cz - .5] }; };
STG[4].cam = () => { const s = STG[4]; return { p: [s.cx, 38, s.cz + 10], l: [s.cx, 0, s.cz] }; };
