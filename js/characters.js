/* LUMİLAGROS 2.0 — personajlar.
   Posterdəki dörd səyyah: Kəşfiyyatçı, Xəritəçi, Kristal ovçusu, Mexanik.
   Prosedur model (toon işıqlandırma) + təbii yeriş/qaçış/dayanma/tullanma/əl yelləmə animasiyaları.
   İstəyə görə hazır GLB model də qoşmaq olar: assets/models/<açar>.glb (bax: README). */
import { GLB_MODELS } from "./config.js";
import { carpetBand } from "./ornament.js";
import { THREE, mergeColored, toonGrad, canvasTex, glowSprite, flareTex, beamGeo, beamMaterial, labelSprite, QP } from "./gfx.js";

/* indeks 0..3 — 1.0 versiyasındakı rəng indeksləri ilə uyğundur (şəbəkə üçün) */
export const CHARS = [
  { key: "mexanik", glb: "zeka", name: "ZƏKA", power: "Düşüncənin gücü", desc: "Eynəkli kəşfçi, əlində sirli bilik kitabı. Fənəri mavi işıq saçır.", lamp: 0x6fb8ff,
    skin: 0xf0c4a0, iris: "#5a3a24", hair: 0x3a2418, brow: "#2a1a10" },
  { key: "xeriteci", glb: "inam", name: "İNAM", power: "İradənin gücü", desc: "Qəhvəyi saçlı qız, qəlbi cəsarətlə doludur. Fənəri bənövşəyi işıq saçır.", lamp: 0xb07cff,
    skin: 0xf6d5c3, iris: "#6a3a20", hair: 0x4a2818, brow: "#3a2012" },
  { key: "ovcu", glb: "isiq", name: "İŞIQ", power: "Biliyin gücü", desc: "Sarışın qız, əlində kristal əsa. Fənəri firuzəyi işıq saçır.", lamp: 0x4fe8d8,
    skin: 0xf6d2b8, iris: "#2a8ab8", hair: 0xe8c878, brow: "#b08a4a" },
  { key: "kesfiyyatci", glb: "ugur", name: "UĞUR", power: "Əzmin gücü", desc: "Qıvrımsaç oğlan, kompası heç vaxt yanılmır. Fənəri qızılı işıq saçır.", lamp: 0xffcf6a,
    skin: 0xf2c6a0, iris: "#7a4a22", hair: 0x3a2214, brow: "#2a1a10" }
];
export const UI_ORDER = [0, 1, 2, 3];

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cap = (r, l, seg = 10) => new THREE.CapsuleGeometry(r, l, 4, seg);
const sph = (r, w = 16, h = 12, ...a) => new THREE.SphereGeometry(r, w, h, ...a);
const cyl = (a, b, h, s = 12, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
const lathe = (pts, seg = 18) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d, 1, 1, 1);

/* ---------- face atlas (4 frames: open, blink, happy, surprised) ---------- */
const FACE_CACHE = {};
function faceAtlas(def) {
  if (FACE_CACHE[def.key]) return FACE_CACHE[def.key];
  const W = 512, H = 256;
  const t = canvasTex(W * 4, H, (x) => {
    for (let f = 0; f < 4; f++) {
      x.save(); x.translate(f * W, 0);
      const ex = [160, 352], ey = 126;
      // blush
      [ex[0] - 22, ex[1] + 22].forEach(bx => { const g = x.createRadialGradient(bx, 196, 0, bx, 196, 34); g.addColorStop(0, "rgba(255,120,120,.45)"); g.addColorStop(1, "rgba(255,120,120,0)"); x.fillStyle = g; x.fillRect(bx - 40, 160, 80, 72); });
      // brows
      x.strokeStyle = def.brow; x.lineCap = "round"; x.lineWidth = 9;
      ex.forEach((cx, i) => { const s = i ? 1 : -1, up = f === 3 ? -14 : 0; x.beginPath(); x.moveTo(cx - 32 * s, 62 + up + 4); x.quadraticCurveTo(cx, 48 + up, cx + 34 * s, 60 + up); x.stroke(); });
      if (f === 0 || f === 3) {
        ex.forEach((cx, i) => {
          const rw = 42, rh = f === 3 ? 56 : 52;
          x.save(); x.beginPath(); x.ellipse(cx, ey, rw, rh, 0, 0, 6.283); x.clip();
          x.fillStyle = "#fffaf4"; x.fillRect(cx - 40, ey - 50, 80, 100);
          const ig = x.createLinearGradient(0, ey - 36, 0, ey + 36); ig.addColorStop(0, "#1b1020"); ig.addColorStop(.35, def.iris); ig.addColorStop(1, lighten(def.iris, .45));
          x.fillStyle = ig; x.beginPath(); x.ellipse(cx + (i ? -3 : 3), ey + 6, 34, 45, 0, 0, 6.283); x.fill(); x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 3; x.beginPath(); x.ellipse(cx + (i ? -3 : 3), ey + 6, 24, 33, 0, .3, 2.6); x.stroke();
          x.fillStyle = "#120a14"; x.beginPath(); x.ellipse(cx + (i ? -3 : 3), ey + 8, 14, 19, 0, 0, 6.283); x.fill();
          x.fillStyle = "#fff"; x.beginPath(); x.ellipse(cx + (i ? -13 : -7), ey - 12, 11, 13, -.4, 0, 6.283); x.fill();
          x.beginPath(); x.arc(cx + (i ? 6 : 12), ey + 16, 4.5, 0, 6.283); x.fill();
          x.restore();
          // upper lash line
          x.strokeStyle = "#1a0d12"; x.lineWidth = 11; x.beginPath(); x.ellipse(cx, ey, rw + 1, rh + 1, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
          x.lineWidth = 6; x.beginPath(); const sx = i ? 1 : -1; x.moveTo(cx + sx * (rw - 2), ey - 18); x.lineTo(cx + sx * (rw + 12), ey - 28); x.stroke();
          x.lineWidth = 2.5; x.beginPath(); x.ellipse(cx, ey, rw - 2, rh, 0, Math.PI * .25, Math.PI * .75); x.stroke();
        });
      } else if (f === 1) {
        x.strokeStyle = "#1a0d12"; x.lineWidth = 7; ex.forEach(cx => { x.beginPath(); x.moveTo(cx - 30, ey + 8); x.quadraticCurveTo(cx, ey + 20, cx + 30, ey + 8); x.stroke(); });
      } else {
        x.strokeStyle = "#1a0d12"; x.lineWidth = 8; ex.forEach(cx => { x.beginPath(); x.moveTo(cx - 28, ey + 12); x.quadraticCurveTo(cx, ey - 18, cx + 28, ey + 12); x.stroke(); });
      }
      // nose hint
      x.strokeStyle = "rgba(150,70,50,.45)"; x.lineWidth = 4; x.beginPath(); x.moveTo(256, 186); x.lineTo(250, 196); x.stroke();
      // mouth
      x.lineCap = "round";
      if (f === 2) { x.fillStyle = "#7a2230"; x.beginPath(); x.moveTo(226, 214); x.quadraticCurveTo(256, 252, 286, 214); x.closePath(); x.fill(); x.fillStyle = "#ff8a96"; x.beginPath(); x.ellipse(256, 232, 13, 7, 0, 0, 6.283); x.fill(); }
      else if (f === 3) { x.fillStyle = "#6a1e2a"; x.beginPath(); x.ellipse(256, 226, 11, 14, 0, 0, 6.283); x.fill(); }
      else { x.strokeStyle = "#7a2a2a"; x.lineWidth = 6; x.beginPath(); x.moveTo(238, 218); x.quadraticCurveTo(256, 230, 276, 216); x.stroke(); }
      x.restore();
    }
  });
  t.repeat.set(.25, 1); t.wrapS = THREE.ClampToEdgeWrapping;
  return (FACE_CACHE[def.key] = t);
}
function lighten(hex, k) { const c = new THREE.Color(hex); c.lerp(new THREE.Color(0xffffff), k); return "#" + c.getHexString(); }

/* map tablet texture (Xəritəçi) */
let MAPT = null;
function mapTex() {
  return MAPT || (MAPT = canvasTex(256, 180, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#3a1d7a"); g.addColorStop(1, "#7b4dd8"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = "rgba(255,230,255,.9)"; x.lineWidth = 3; x.strokeRect(8, 8, w - 16, h - 16);
    x.strokeStyle = "rgba(230,210,255,.8)"; x.lineWidth = 2; x.beginPath(); x.moveTo(30, 140); x.lineTo(80, 100); x.lineTo(128, 120); x.lineTo(170, 70); x.lineTo(220, 96); x.stroke();
    x.fillStyle = "#fff"; [[128, 60], [120, 70], [136, 70]].forEach(() => {}); x.beginPath(); x.moveTo(128, 34); x.lineTo(140, 70); x.lineTo(128, 96); x.lineTo(116, 70); x.closePath(); x.fill();
    for (let k = 0; k < 30; k++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .8})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  }));
}

/* milli naxışlı lent materialı (yaxalıq, kəmər, ətək haşiyəsi) */
const ORNM = {};
function mkOrnMat(rep) { const t = carpetBand(512, 64); t.repeat.set(rep, 1); return new THREE.MeshToonMaterial({ map: t, gradientMap: toonGrad(), side: THREE.DoubleSide }); }
function ornMat() { return ORNM; }

/* ---------- the builder ---------- */
function buildProcedural(id, opts = {}) {
  const def = CHARS[id];
  const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGrad() });
  const glowCol = new THREE.Color(def.lamp);
  const root = new THREE.Group(); root.name = "char-" + def.key;
  const R = {}; // rig
  const G = (name, parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); R[name] = g; return g; };
  const hips = G("hips", root, 0, .88, 0);
  const spine = G("spine", hips, 0, .04, 0);
  const chest = G("chest", spine, 0, .16, 0);
  const head = G("head", chest, 0, .52, .01); head.scale.setScalar(1.3);
  const shL = G("shL", chest, .2, .3, 0), shR = G("shR", chest, -.2, .3, 0);
  const elL = G("elL", shL, 0, -.28, 0), elR = G("elR", shR, 0, -.28, 0);
  const thL = G("thL", hips, .095, -.02, 0), thR = G("thR", hips, -.095, -.02, 0);
  const knL = G("knL", thL, 0, -.42, 0), knR = G("knR", thR, 0, -.42, 0);
  const ftL = G("ftL", knL, 0, -.39, 0), ftR = G("ftR", knR, 0, -.39, 0);
  const P = new Map(); const add = (grp, ...parts) => { if (!P.has(grp)) P.set(grp, []); P.get(grp).push(...parts); };
  const glows = [];
  const addGlow = (grp, geo, col, k = 3, pos = [0, 0, 0], rot) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(Math.min(1.25, .35 + k * .18)) })); m.position.set(...pos); if (rot) m.rotation.set(...rot); grp.add(m); glows.push(m); return m; };

  const skin = def.skin;
  const hairCap = (col, ft = 1.08, bt = 2.0, r = .214) => [
    { g: sph(r, 24, 12, 0, 6.283, 0, ft), p: [0, .012, -.01], c: col },
    { g: sph(r, 20, 14, Math.PI * .86, Math.PI * 1.28, 0, bt), p: [0, .012, -.012], c: col }];
  /* --- shared anatomy --- */
  add(head, { g: sph(.2, 28, 20), s: [1, 1.03, .97], c: skin }, { g: sph(.13, 18, 12), p: [0, -.075, .045], s: [.92, .85, .95], c: skin },
    { g: sph(.042, 10, 8), p: [.193, -.01, -.01], s: [.6, 1, 1], c: skin }, { g: sph(.042, 10, 8), p: [-.193, -.01, -.01], s: [.6, 1, 1], c: skin },
    { g: sph(.016, 8, 6), p: [0, -.04, .2], c: skin });
  add(chest, { g: cyl(.06, .065, .12, 10), p: [0, .42, 0], c: skin });
  // hands
  [[elL, 1], [elR, -1]].forEach(([g]) => add(g, { g: sph(.058, 12, 10), p: [0, -.31, .01], s: [.85, 1.1, .9], c: skin }));
  // face shell (anime eyes painted on texture)
  const faceT = faceAtlas(def).clone(); faceT.needsUpdate = true; faceT.repeat.set(.25, 1);
  const face = new THREE.Mesh(new THREE.SphereGeometry(.2 * 1.012, 32, 16, Math.PI / 2 - .95, 1.9, 1.05, 1.0),
    new THREE.MeshToonMaterial({ map: faceT, transparent: true, alphaTest: .05, gradientMap: toonGrad(), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.scale.set(1, 1.03, .97); face.renderOrder = 3; head.add(face);

  /* --- outfit per character (şəkildəki üslub: iri baş, iri çəkmələr, qızılı haşiyələr, milli naxışlı lentlər) --- */
  const ornM = ornMat();
  const orn = (grp, r, h, y, rep, sz = .78, open = true) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.01, h, 24, 1, open), ornM[rep] || (ornM[rep] = mkOrnMat(rep))); m.position.y = y; m.scale.z = sz; grp.add(m); return m; };
  const limbs = (top, bottom, glove, boot, sleeve, cuff = 0xd9a441) => {
    [[shL, elL], [shR, elR]].forEach(([s, e]) => { add(s, { g: cap(.06, .19), p: [0, -.13, 0], c: sleeve || top }, { g: sph(.08, 12, 10), p: [0, -.01, 0], c: top }); add(e, { g: cap(.054, .17), p: [0, -.12, 0], c: sleeve || top }, { g: cyl(.066, .06, .05, 12), p: [0, -.22, 0], c: cuff }, { g: cyl(.052, .052, .05, 10), p: [0, -.26, 0], c: glove }); });
    [[thL, knL, ftL], [thR, knR, ftR]].forEach(([t, k, f]) => { add(t, { g: cap(.09, .3), p: [0, -.2, 0], c: bottom }); add(k, { g: cap(.074, .24), p: [0, -.16, 0], c: bottom }, { g: cyl(.1, .092, .2, 14), p: [0, -.3, 0], c: boot }, { g: cyl(.106, .106, .035, 14), p: [0, -.205, 0], c: 0x3a2414 }); add(f, { g: cap(.085, .13, 10), p: [0, -.02, .05], r: [Math.PI / 2, 0, 0], s: [1.1, 1, .78], c: boot }, { g: box(.16, .035, .27), p: [0, -.075, .05], c: 0x2a1a10 }, { g: box(.02, .01, .12), p: [0, .04, .1], c: 0xd9a441 }); });
  };
  const torso = (col, trim, w = 1) => add(chest, { g: lathe([[0, -.18], [.17 * w, -.18], [.185 * w, -.05], [.2 * w, .12], [.205 * w, .26], [.16 * w, .36], [.07, .41], [0, .41]], 20), s: [1, 1, .74], c: col },
    { g: box(.018, .5, .02), p: [.055, .1, .152], c: trim }, { g: box(.018, .5, .02), p: [-.055, .1, .152], c: trim });
  const pelvis = (col, belt, buckle) => { add(hips, { g: lathe([[0, -.14], [.165, -.14], [.185, -.02], [.175, .1], [0, .1]], 18), s: [1, 1, .78], c: col }, { g: cyl(.188, .188, .055, 20), p: [0, .07, 0], s: [1, 1, .8], c: belt }, { g: box(.07, .055, .02), p: [0, .07, .152], c: buckle || 0xd9a441 }); };
  const skirt = (col, len = .36, w = .3) => { add(hips, { g: new THREE.ConeGeometry(w, len, 22, 1, true), p: [0, .09 - len / 2, 0], s: [1, 1, .86], c: col }); orn(hips, w * .97, .06, .1 - len + .03, 6, .86); };
  const headband = (lampY = .17) => { add(head, { g: new THREE.TorusGeometry(.214, .016, 8, 36), p: [0, .1, -.005], r: [Math.PI / 2 - .14, 0, 0], c: 0x2a1d3a }); add(head, { g: cyl(.055, .062, .05, 16), p: [0, lampY, .19], r: [Math.PI / 2 - .5, 0, 0], c: 0x8a6a3a }, { g: new THREE.TorusGeometry(.058, .012, 8, 20), p: [0, lampY + .012, .212], r: [-.5, 0, 0], c: 0xe0b45c }); R.lampPos = [0, lampY + .014, .218]; };
  const backpack = (col, roll = 0x8a6a4a) => add(chest, { g: box(.3, .34, .17), p: [0, .12, -.205], c: col, v: .008 }, { g: box(.32, .07, .18), p: [0, .3, -.205], c: 0x55341a }, { g: cyl(.075, .075, .36, 14), p: [0, .37, -.21], r: [0, 0, Math.PI / 2], c: roll }, { g: box(.2, .13, .05), p: [0, .03, -.3], c: 0x55341a }, { g: box(.04, .04, .01), p: [.07, .04, -.33], c: 0xd9a441 }, { g: box(.04, .04, .01), p: [-.07, .04, -.33], c: 0xd9a441 }, { g: box(.035, .5, .015), p: [.1, .14, .14], r: [.08, 0, 0], c: 0x5a3820 }, { g: box(.035, .5, .015), p: [-.1, .14, .14], r: [.08, 0, 0], c: 0x5a3820 });
  const satchel = (col) => { add(hips, { g: box(.17, .14, .06), p: [-.2, -.02, .05], r: [0, -.5, 0], c: col }, { g: box(.17, .05, .065), p: [-.2, .04, .05], r: [0, -.5, 0], c: 0x55341a }, { g: box(.03, .03, .01), p: [-.18, .03, .1], c: 0xd9a441 }); add(chest, { g: box(.03, .56, .015), p: [0, .12, .148], r: [0, 0, -.62], c: 0x5a3820 }); };
  const curls = (col, n = 26, ring = .19) => { const hp = hairCap(col, 1.05, 2.0, .21); for (let i = 0; i < n; i++) { const a = i / n * 6.283, y = .02 + (i % 3) * .05; if (Math.cos(a) > .55 && y < .08) continue; hp.push({ g: sph(.058, 8, 6), p: [Math.sin(a) * ring, y + .06, Math.cos(a) * (ring - .02) - .02], c: col, j: .1 }); } for (let i = 0; i < 6; i++) hp.push({ g: sph(.05, 8, 6), p: [-.12 + i * .048, .17 - Math.abs(i - 2.5) * .01, .15], c: col, j: .1 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; hp.push({ g: sph(.06, 8, 6), p: [Math.sin(a) * .1, .22, Math.cos(a) * .1 - .02], c: col, j: .1 }); } add(head, ...hp); };
  const k = def.key;
  if (k === "mexanik") { // ZƏKA — eynəkli, mavi kapüşonlu, kitablı
    const jacket = 0x24305a, trim = 0xd9a441, pants = 0x2a2a3a, boot = 0x6b4423;
    torso(jacket, trim); pelvis(pants, 0x5a3820); orn(chest, .2, .07, -.14, 5);
    add(chest, { g: lathe([[.0, .3], [.15, .3], [.18, .38], [.12, .45], [0, .45]], 16), p: [0, -.02, -.03], s: [1, 1, .9], c: 0x3a5ab0 }, { g: new THREE.TorusGeometry(.11, .035, 8, 20), p: [0, .4, .01], r: [Math.PI / 2, 0, 0], c: 0x3a5ab0 }, { g: lathe([[0, .3], [.1, .3], [.08, .39], [0, .4]], 12), p: [0, .0, .02], s: [1, 1, .8], c: 0xece4d6 });
    backpack(0x6b4423); limbs(jacket, pants, 0x2a2a30, boot);
    curls(def.hair, 18);
    headband(.16);
    [-1, 1].forEach(s => add(head, { g: new THREE.TorusGeometry(.052, .009, 8, 22), p: [s * .08, -.005, .2], c: 0x1a120c })); add(head, { g: box(.05, .008, .008), p: [0, .006, .21], c: 0x1a120c });
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.047, 18), new THREE.MeshBasicMaterial({ color: 0xcff6ff, transparent: true, opacity: .16, depthWrite: false })); [-1, 1].forEach(s => { const l = lens.clone(); l.position.set(s * .08, -.005, .207); head.add(l); });
    R.tab = new THREE.Group(); R.tab.position.set(0, -.3, .08); R.tab.rotation.set(-1.2, 0, 0); elL.add(R.tab);
    add(R.tab, { g: box(.22, .05, .17), c: 0x5a3018 }, { g: box(.2, .052, .16), p: [.008, 0, 0], c: 0xf0e0c0 });
    addGlow(R.tab, new THREE.PlaneGeometry(.1, .1), 0xffd27a, 3, [0, .027, 0], [-Math.PI / 2, 0, 0]);
  } else if (k === "xeriteci") { // İNAM — bənövşəyi palto-don, uzun qəhvəyi saç, çanta
    const coat = 0x6a2a9a, trim = 0xe0b45c;
    torso(coat, trim, .95); pelvis(0x2a2234, 0x5a3820); skirt(coat, .38, .31); orn(chest, .2, .07, -.14, 5);
    add(chest, { g: lathe([[0, .3], [.1, .3], [.08, .39], [0, .4]], 12), p: [0, 0, .02], s: [1, 1, .8], c: 0xece4d6 }, { g: new THREE.OctahedronGeometry(.028, 0), p: [0, .3, .155], s: [1, 1.4, .6], c: trim });
    satchel(0x6b3a22); limbs(coat, 0x2a2234, 0x3a2a40, 0x6b4423, coat);
    add(head, ...hairCap(def.hair, 1.08, 2.1, .214));
    for (let i = 0; i < 7; i++) { const x = -.14 + i * .046, g = new THREE.ConeGeometry(.042, .1, 5); g.translate(0, -.05, 0); add(head, { g, p: [x, .19 - Math.abs(x) * .25, .14], r: [-.85, 0, x * 1.4], c: def.hair, j: .05 }); }
    R.hairBack = G("hairBack", head, 0, -.02, -.1);
    for (let i = 0; i < 7; i++) { const a = (i - 3) / 3; add(R.hairBack, { g: cap(.07, .42), p: [a * .15, -.26 + Math.abs(a) * .03, -.02 - (1 - Math.abs(a)) * .03], r: [.15, 0, a * .12], s: [1, 1, .8], c: def.hair, j: .06 }); }
    [-1, 1].forEach(s => add(head, { g: cap(.052, .34), p: [s * .18, -.2, .04], r: [.05, 0, s * .1], c: def.hair, j: .05 }, { g: sph(.06, 8, 6), p: [s * .2, -.38, .06], c: def.hair, j: .05 }));
    headband(.17);
  } else if (k === "ovcu") { // İŞIQ — firuzəyi palto, sarışın hörük, kristal əsa
    const coat = 0x23708a, trim = 0xe0b45c;
    torso(coat, trim, .94); pelvis(0x2a3040, 0x5a3820); skirt(coat, .42, .32); orn(chest, .2, .07, -.14, 5);
    add(chest, { g: lathe([[.08, .43], [.16, .4], [.22, .3], [.24, .22]], 18).toNonIndexed(), p: [0, 0, -.01], s: [1, 1, .82], c: 0x1e5f76 }, { g: sph(.12, 12, 8, 0, 6.283, 0, 1.6), p: [0, .36, -.16], s: [1.2, .9, .8], c: 0x1e5f76 }, { g: new THREE.OctahedronGeometry(.025, 0), p: [0, .34, .15], s: [1, 1.4, .6], c: 0x9fe8ff });
    satchel(0x6b4423); limbs(coat, 0x2a3040, 0x2a2a30, 0x6b4423, coat);
    add(head, ...hairCap(def.hair, 1.08, 2.0, .214));
    for (let i = 0; i < 7; i++) { const x = -.14 + i * .046, g = new THREE.ConeGeometry(.042, .1, 5); g.translate(0, -.05, 0); add(head, { g, p: [x, .19 - Math.abs(x) * .25, .14], r: [-.85, 0, x * 1.4], c: def.hair, j: .04 }); }
    R.braids = [1].map(s => { const b = G("braid" + s, head, -.16, -.06, .0); for (let i = 0; i < 8; i++) add(b, { g: sph(.058 - i * .004, 10, 8), p: [-.03 + i * .012, -i * .07, .06 + i * .02], s: [1, 1.25, 1], c: def.hair, j: .06 }); add(b, { g: cyl(.026, .026, .03, 8), p: [.06, -.58, .21], c: 0x4fe8d8 }); return b; });
    headband(.17);
    R.staff = new THREE.Group(); R.staff.position.set(-.06, -.3, .09); R.staff.rotation.z = .12; elR.add(R.staff);
    add(R.staff, { g: cyl(.018, .022, 1.25, 8), p: [0, .15, 0], c: 0x6b4423 }, { g: new THREE.TorusGeometry(.04, .012, 6, 14), p: [0, .76, 0], r: [Math.PI / 2, 0, 0], c: 0xd9a441 });
    const cr = new THREE.Mesh(new THREE.OctahedronGeometry(.08, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xc08aff).multiplyScalar(1.2) })); cr.scale.set(1, 2, 1); cr.position.y = .9; R.staff.add(cr); glows.push(cr); const cg = glowSprite(0xc08aff, .5, .35); cg.position.y = .9; R.staff.add(cg);
  } else { // UĞUR — qıvrımsaç, sarı kapüşon, kompas, çanta
    const jacket = 0x22284a, trim = 0xd9a441, pants = 0x2a2a34, boot = 0x6b4423;
    torso(jacket, trim); pelvis(pants, 0x5a3820); orn(chest, .2, .07, -.14, 5);
    add(chest, { g: lathe([[.0, .3], [.15, .3], [.18, .38], [.12, .45], [0, .45]], 16), p: [0, -.02, -.03], s: [1, 1, .9], c: 0xe0a83a }, { g: new THREE.TorusGeometry(.11, .035, 8, 20), p: [0, .4, .01], r: [Math.PI / 2, 0, 0], c: 0xe0a83a });
    add(chest, { g: cyl(.055, .055, .015, 20), p: [0, .12, .158], r: [Math.PI / 2, 0, 0], c: 0xd9a441 }, { g: cyl(.044, .044, .017, 20), p: [0, .12, .16], r: [Math.PI / 2, 0, 0], c: 0xf6ead0 }, { g: box(.008, .07, .005), p: [0, .12, .17], r: [0, 0, .5], c: 0xb3262d });
    backpack(0x6b4423); limbs(jacket, pants, 0x2a2220, boot);
    add(hips, { g: box(.1, .1, .06), p: [.17, -.06, .1], c: 0x3a3a44 }, { g: box(.1, .1, .06), p: [-.17, -.06, .1], c: 0x3a3a44 });
    curls(def.hair, 26);
    headband(.17);
  }
  if (!R.lampPos) R.lampPos = [0, .2, .2];

  /* --- merge per bone --- */
  const meshes = [];
  for (const [grp, parts] of P) { const m = new THREE.Mesh(mergeColored(parts), toon); m.castShadow = !!opts.shadows; m.receiveShadow = false; grp.add(m); meshes.push(m); }

  /* --- lamp: lens + flare + beam (the actual SpotLight is attached by the game for the local player) --- */
  const lamp = new THREE.Group(); lamp.position.set(...R.lampPos); lamp.rotation.x = .32; head.add(lamp);
  addGlow(lamp, new THREE.CircleGeometry(.045, 18), def.lamp, 2.6, [0, 0, .004]);
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex(), color: def.lamp, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .9 })); flare.scale.setScalar(.12); flare.material.depthTest = true; flare.position.z = .03; lamp.add(flare);
  const beam = new THREE.Mesh(beamGeo(6.5, 2.2), beamMaterial(def.lamp)); beam.material.uniforms.uOp.value = .08; beam.renderOrder = 5; lamp.add(beam);
  const halo = glowSprite(def.lamp, .45, .2); halo.position.set(0, .02, .12); lamp.add(halo);

  // contact shadow blob (cheap, also when shadow maps are off)
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.42, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .38, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = .03; blob.renderOrder = 1; root.add(blob);
  blob.material.map = null; blob.material.alphaMap = null;
  { const t = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }, false); blob.material.alphaMap = t; }

  return { root, R, def, face, faceT, lamp, flare, beam, halo, blob, meshes, glows, toon, kind: "proc" };
}

/* ---------- animation ---------- */
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, k) => a + (b - a) * k;
class Anim {
  constructor(c) { this.c = c; this.ph = 0; this.cur = {}; this.blinkT = 2 + Math.random() * 3; this.lookT = 0; this.look = 0; this.lookY = 0; this.land = 0; this.wasAir = false; this.faceF = 0; this.stepSide = 0; }
  set(name, prop, v, k) { const key = name + prop; const c = this.cur[key] ?? v; const n = lerp(c, v, k); this.cur[key] = n; const o = this.c.R[name]; if (o) { const [a, b] = prop.split("."); o[a][b] = n; } }
  update(dt, t, s) {
    const R = this.c.R, speed = s.speed || 0, air = !s.grounded;
    const moveW = sm(.15, 1.1, speed), runW = sm(3.4, 5.6, speed);
    const L = lerp(1.35, 2.35, runW); this.ph += dt * (speed / L) * 6.283 * (speed > .05 ? 1 : 0);
    const ph = this.ph, sn = Math.sin(ph), cs = Math.cos(ph);
    // foot-plant events for footsteps
    const side = Math.sign(sn); if (moveW > .3 && !air && side !== this.stepSide) { this.stepSide = side; if (s.onStep) s.onStep(runW); }
    if (air) this.wasAir = true; else if (this.wasAir) { this.wasAir = false; this.land = 1; if (s.onLand) s.onLand(); }
    this.land = Math.max(0, this.land - dt * 4);
    const k = Math.min(1, dt * 14), kSlow = Math.min(1, dt * 6);
    const legA = lerp(.42, .85, runW) * moveW, knee = lerp(.75, 1.45, runW) * moveW;
    let tL = -sn * legA, tR = sn * legA, kL = .06 + knee * Math.max(0, cs) ** 1.2 + .1 * moveW, kR = .06 + knee * Math.max(0, -cs) ** 1.2 + .1 * moveW;
    const lean = lerp(.04, .3, runW) * moveW;
    let bob = lerp(Math.cos(2 * ph) * .022, -Math.cos(2 * ph) * .055, runW) * moveW;
    // idle breathing / weight shift
    const idle = 1 - moveW, br = Math.sin(t * 2.1);
    let hipY = .88 + bob - this.land * .09 + idle * br * .004, hipRz = idle * Math.sin(t * .6) * .03, hipRy = sn * .12 * moveW;
    const armA = lerp(.45, .85, runW) * moveW;
    let sLx = sn * armA + idle * Math.sin(t * 1.3) * .03, sRx = -sn * armA - idle * Math.sin(t * 1.3 + 1) * .03, sLz = .1 + idle * .04, sRz = -.1 - idle * .04;
    let eL = -(lerp(.22, 1.5, runW) * moveW + .12 + Math.max(0, -sn) * .3 * moveW), eR = -(lerp(.22, 1.5, runW) * moveW + .12 + Math.max(0, sn) * .3 * moveW), eLz = 0, eRz = 0;
    let headX = -lean * .7 + idle * Math.sin(t * 1.1) * .02, headY = 0, headZ = 0, chestX = idle * br * .015, chestY = -sn * .16 * moveW;
    let face = 0;
    // head look-around while idle
    this.lookT -= dt; if (this.lookT < 0) { this.lookT = 2.5 + Math.random() * 3.5; this.look = (Math.random() - .5) * 1.1; this.lookY = (Math.random() - .3) * .25; }
    headY += idle * this.look * .6; headX += idle * this.lookY * .4;
    if (s.look !== undefined) headY = lerp(headY, s.look, .8);
    // air pose
    if (air) { const up = (s.vy || 0) > 0 ? 1 : .6; tL = -.75; tR = .25; kL = 1.1; kR = .45; sLx = -.6 * up; sRx = -.6 * up; sLz = .7; sRz = -.7; eL = eR = -.5; headX = -.1; face = 3; }
    // think (question open)
    if (s.think && moveW < .2) { sRx = -1.45; sRz = -.35; eR = -2.15; eRz = .3; headZ = .12; headX = .1; headY = .15; }
    // wave
    if (s.wave > 0) { sRx = -.2; sRz = -2.55 + Math.sin(t * 10) * .25; eR = -.35; eRz = Math.sin(t * 10) * .4; face = 2; headZ = -.08; }
    // celebrate
    if (s.celebrate > 0) { sLz = 2.6 + Math.sin(t * 14) * .2; sRz = -2.6 - Math.sin(t * 14) * .2; sLx = sRx = -.3; eL = eR = -.3; hipY += Math.abs(Math.sin(t * 9)) * .1; face = 2; headX = -.15; }
    // bump
    if (s.bump > 0) { headY = Math.sin(s.bump * 30) * .5; chestY += Math.sin(s.bump * 40) * .2; face = 3; }
    // blink
    this.blinkT -= dt; if (this.blinkT < 0) { this.blinkT = 2.2 + Math.random() * 3.5; this.blinkUntil = t + .13; }
    if (face === 0 && this.blinkUntil > t) face = 1;
    if (s.happy) face = face === 1 ? 1 : 2;
    if (face !== this.faceF) { this.faceF = face; this.c.faceT.offset.x = face * .25; }
    this.set("hips", "position.y", hipY, k); this.set("hips", "rotation.y", hipRy, k); this.set("hips", "rotation.z", hipRz, kSlow);
    this.set("spine", "rotation.x", lean, kSlow); this.set("chest", "rotation.x", chestX, k); this.set("chest", "rotation.y", chestY, k);
    this.set("head", "rotation.x", headX, kSlow); this.set("head", "rotation.y", headY, kSlow * .7); this.set("head", "rotation.z", headZ, kSlow);
    this.set("thL", "rotation.x", tL, k); this.set("thR", "rotation.x", tR, k); this.set("knL", "rotation.x", kL, k); this.set("knR", "rotation.x", kR, k);
    this.set("ftL", "rotation.x", -(tL + kL) * .55 + .05, k); this.set("ftR", "rotation.x", -(tR + kR) * .55 + .05, k);
    this.set("shL", "rotation.x", sLx, k); this.set("shR", "rotation.x", sRx, k); this.set("shL", "rotation.z", sLz, k); this.set("shR", "rotation.z", sRz, k);
    this.set("elL", "rotation.x", eL, k); this.set("elR", "rotation.x", eR, k); this.set("elL", "rotation.z", eLz, k); this.set("elR", "rotation.z", eRz, k);
    // secondary motion
    if (R.scarf) { R.scarf.rotation.x = .25 + speed * .1 + Math.sin(t * 7 + 1) * .12 * moveW + (air ? .4 : 0); R.scarf.rotation.z = Math.sin(t * 5) * .1 * moveW; }
    if (R.braids) R.braids.forEach((b, i) => { b.rotation.x = -lean * .8 + Math.sin(ph * 2 + i) * .1 * moveW + (air ? .3 : 0); b.rotation.z = Math.sin(t * 1.5 + i * 2) * .04 + (i ? .05 : -.05); });
    if (R.hairBack) { R.hairBack.rotation.x = .1 + lean * .6 + Math.sin(ph * 2) * .06 * moveW + (air ? .35 : 0) + speed * .03; R.hairBack.rotation.z = Math.sin(t * 1.3) * .03; }
    if (R.tab) { const hold = s.think ? 1 : sm(.6, 0, moveW); R.tab.visible = true; R.tab.rotation.x = lerp(-.2, -1.2, hold); }
  }
}

/* ---------- optional GLB characters ---------- */
let GLTFLoaderP = null;
async function tryGLB(def) {
  const M = window.LMG_GLB || GLB_MODELS; if (!M || !M[def.glb]) return null;
  try {
    GLTFLoaderP = GLTFLoaderP || import("three/addons/loaders/GLTFLoader.js");
    const { GLTFLoader } = await GLTFLoaderP; const gl = await new GLTFLoader().loadAsync(M[def.glb]);
    return gl;
  } catch (e) { console.warn("GLB yüklənmədi, prosedur model istifadə olunur", e); return null; }
}

export class Character {
  constructor(id, opts = {}) {
    this.id = id; this.def = CHARS[id]; this.opts = opts;
    this.c = buildProcedural(id, opts); this.root = this.c.root; this.anim = new Anim(this.c);
    this.lamp = this.c.lamp; this.state = { speed: 0, grounded: true };
    const GM = window.LMG_GLB || GLB_MODELS; if (GM && GM[this.def.glb]) this.upgradeGLB();
  }
  async upgradeGLB() {
    const gl = await tryGLB(this.def); if (!gl) return;
    const { clone } = await import("three/addons/utils/SkeletonUtils.js");
    const m = clone(gl.scene); const bb = new THREE.Box3().setFromObject(m); const h = bb.max.y - bb.min.y || 1; m.scale.setScalar(1.8 / h); m.position.y = -bb.min.y * (1.8 / h);
    m.traverse(o => { if (o.isMesh) { o.castShadow = !!this.opts.shadows; } });
    const mixer = new THREE.AnimationMixer(m), find = re => gl.animations.find(a => re.test(a.name));
    const acts = {}; [["idle", /idle/i], ["walk", /walk/i], ["run", /run/i], ["jump", /jump/i], ["wave", /wave/i]].forEach(([k, re]) => { const c = find(re); if (c) { acts[k] = mixer.clipAction(c); acts[k].play(); acts[k].weight = 0; } });
    let headB = null; m.traverse(o => { if (!headB && /head/i.test(o.name) && (o.isBone || o.type === "Bone")) headB = o; });
    // hide procedural body, keep lamp parented to the GLB head
    this.c.meshes.forEach(x => x.visible = false); this.c.face.visible = false; this.c.glows.forEach(x => x.visible = false);
    this.root.add(m); if (headB) { headB.add(this.lamp); this.lamp.position.set(0, 10, 10); }
    this.glb = { m, mixer, acts };
  }
  /* Başın üstündəki günəş: xal artdıqca böyüyür, güclənir; xalın özü işığın içində yazılır */
  setSun(pts) {
    pts = Math.max(0, Math.min(99, Math.round(+pts || 0))); if (this._sunPts === pts) return; this._sunPts = pts;
    const lv = Math.min(1, pts / 60), N = 256, cv = this._sunCv || (this._sunCv = document.createElement("canvas")); cv.width = cv.height = N; const x = cv.getContext("2d"); x.clearRect(0, 0, N, N); x.translate(N / 2, N / 2);
    const rays = 10 + Math.round(lv * 10), R0 = 62, R1 = R0 + 26 + lv * 34;
    for (let k = 0; k < rays; k++) { const a = k / rays * Math.PI * 2, w = Math.PI / rays * .55; x.beginPath(); x.moveTo(Math.cos(a - w) * R0, Math.sin(a - w) * R0); x.lineTo(Math.cos(a) * (k % 2 ? R1 * .86 : R1), Math.sin(a) * (k % 2 ? R1 * .86 : R1)); x.lineTo(Math.cos(a + w) * R0, Math.sin(a + w) * R0); x.closePath(); x.fillStyle = k % 2 ? "rgba(255,214,120,.85)" : "rgba(255,238,170,.95)"; x.fill(); }
    const g = x.createRadialGradient(0, -8, 4, 0, 0, R0); g.addColorStop(0, "#fffbe0"); g.addColorStop(.55, "#ffd66b"); g.addColorStop(1, "#ffa81f"); x.beginPath(); x.arc(0, 0, R0, 0, 7); x.fillStyle = g; x.fill(); x.lineWidth = 5; x.strokeStyle = "#fff1b8"; x.stroke();
    x.font = `800 ${pts > 99 ? 56 : pts > 9 ? 78 : 92}px "Alegreya Sans", sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 7; x.strokeStyle = "rgba(255,255,255,.7)"; x.strokeText(String(pts), 0, 4); x.fillStyle = "#3a1a70"; x.fillText(String(pts), 0, 4);
    if (!this.sun) { const grp = new THREE.Group(); grp.position.y = 3.25; this.root.add(grp);
      const glow = glowSprite(0xffc850, 1, .5); glow.renderOrder = 5; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); sp.renderOrder = 6; grp.add(glow); grp.add(sp); this.sun = { grp, glow, sp }; }
    this.sun.sp.material.map.needsUpdate = true; this.sun.lv = lv; }
  update(dt, t, s) {
    if (this.sun) { const lv = this.sun.lv, p = 1 + Math.sin(t * 2.6 + this.root.id) * (.03 + lv * .04), sz = (.8 + lv * .6) * p; this.sun.sp.scale.set(sz, sz, 1); this.sun.glow.scale.setScalar((2 + lv * 2.4) * p); this.sun.glow.material.opacity = .2 + lv * .5; this.sun.grp.position.y = 3.05 + sz * .4 + Math.sin(t * 1.7) * .05; }
    this.state = s; this.anim.update(dt, t, s);
    if (this.glb) { const a = this.glb.acts, sp = s.speed || 0; const w = { idle: 1 - Math.min(1, sp / 1.2), walk: Math.min(1, sp / 1.2) * (1 - Math.min(1, Math.max(0, (sp - 3.4) / 2))), run: Math.min(1, Math.max(0, (sp - 3.4) / 2)), jump: s.grounded ? 0 : 1, wave: s.wave > 0 ? 1 : 0 };
      if (w.jump || w.wave) { w.idle *= .1; w.walk *= .1; w.run *= .1; } for (const k in a) a[k].weight += ((w[k] || 0) - a[k].weight) * Math.min(1, dt * 8); this.glb.mixer.update(dt); }
  }
  setLampPower(p) { const c = this.c; p = Math.min(1.4, Math.max(0, p)); c.beam.material.uniforms.uOp.value = .03 + p * .06; c.flare.material.opacity = .18 + p * .22; c.flare.scale.setScalar(.08 + p * .07); c.halo.material.opacity = .08 + p * .14; c.halo.scale.setScalar(.3 + p * .18); }
  setOpacityGhost(on) { this.c.blob.visible = true; }
  addNameTag(name, color = "#fff") { if (this.tag) this.root.remove(this.tag); this.tag = labelSprite(name, { w: 512, h: 96, fs: 54, color }); this.tag.scale.set(2.7, .51, 1); this.tag.position.y = 2.4; this.root.add(this.tag); }
  dispose() { this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
}
