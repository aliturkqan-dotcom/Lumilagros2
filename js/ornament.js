/* LUMİLAGROS 2.0 — Azərbaycan milli ornamentləri (fantastik üslubda).
   Xalça haşiyəsi, buta, səkkizguşəli ulduz, girih, Xarıbülbül və bayraq — hamısı kodla çəkilir. */
import { THREE, canvasTex } from "./gfx.js";

const GOLD = "#f0c463", GOLD2 = "#ffe3a3", RED = "#8a1e2e", INDIGO = "#24135a", TURQ = "#3fd8c0", IVORY = "#f6ead0";
export const AZ = { blue: "#00b5e2", red: "#ef3340", green: "#509e2f" };

/* səkkizguşəli ulduz: iki üst-üstə kvadrat (16 təpəli çoxbucaq) */
export function star8(x, cx, cy, r, rot = 0) {
  const ri = r * .7654; x.beginPath();
  for (let k = 0; k < 16; k++) { const a = rot + k * Math.PI / 8 - Math.PI / 2, rr = k % 2 ? ri : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath();
}
/* buta — damcı formalı, ucu qıvrılan motiv */
export function butaPath(x, cx, cy, s, rot = 0) {
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.beginPath();
  x.moveTo(0, 40); x.bezierCurveTo(-40, 40, -44, -8, -12, -26); x.bezierCurveTo(6, -38, 22, -52, 30, -72);
  x.bezierCurveTo(36, -42, 42, -10, 30, 14); x.bezierCurveTo(22, 32, 12, 40, 0, 40); x.closePath(); x.restore();
}
function buta(x, cx, cy, s, rot, fill, line) {
  butaPath(x, cx, cy, s, rot); x.fillStyle = fill; x.fill(); x.lineWidth = 3 * s; x.strokeStyle = line; x.stroke();
  butaPath(x, cx + 1 * s, cy + 4 * s, s * .58, rot); x.strokeStyle = line; x.lineWidth = 2.2 * s; x.stroke();
  x.fillStyle = line; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx + (Math.sin(rot) * -8 + (k - 1) * 7) * s, cy + (14 - k * 9) * s, 2.4 * s, 0, 6.283); x.fill(); }
}

/* xalça haşiyəsi lenti: romb-göl, qarmaqlar, ulduzlar, ziqzaq kənarlar (tağlar, sütunlar, qüllə üçün) */
export function carpetBand(w = 1024, h = 128) {
  const t = canvasTex(w, h, x => {
    x.fillStyle = INDIGO; x.fillRect(0, 0, w, h);
    x.fillStyle = RED; x.fillRect(0, h * .18, w, h * .64);
    // ziqzaq (qaçan su) kənarlar
    x.fillStyle = GOLD; const zz = h * .12;
    for (let k = 0; k < w; k += zz * 1.6) { x.beginPath(); x.moveTo(k, h * .18); x.lineTo(k + zz * .8, h * .06); x.lineTo(k + zz * 1.6, h * .18); x.fill(); x.beginPath(); x.moveTo(k, h * .82); x.lineTo(k + zz * .8, h * .94); x.lineTo(k + zz * 1.6, h * .82); x.fill(); }
    x.strokeStyle = GOLD2; x.lineWidth = 3; [h * .18, h * .82].forEach(y => { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); });
    const step = h * 1.1, cy = h / 2;
    for (let cx = step / 2; cx < w + step; cx += step) {
      // romb-göl qarmaqlarla
      const r = h * .27; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r * 1.25, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r * 1.25, cy); x.closePath(); x.fillStyle = IVORY; x.fill(); x.strokeStyle = GOLD; x.lineWidth = 4; x.stroke();
      x.strokeStyle = INDIGO; x.lineWidth = 4; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { x.beginPath(); x.moveTo(cx + sx * r * .62, cy + sy * r * .5); x.lineTo(cx + sx * r * .98, cy + sy * r * .5); x.lineTo(cx + sx * r * .98, cy + sy * r * .2); x.stroke(); });
      star8(x, cx, cy, r * .5, Math.PI / 8); x.fillStyle = RED; x.fill(); star8(x, cx, cy, r * .22); x.fillStyle = TURQ; x.fill();
      // aralıqda kiçik ulduzlar
      star8(x, cx + step / 2, cy, h * .1); x.fillStyle = GOLD; x.fill();
    }
  });
  t.wrapS = THREE.RepeatWrapping; return t;
}
/* girih kaşı: kərpic/terrakota üzərində səkkizguşəli ulduz şəbəkəsi və tağlı taxça (türbə divarları üçün) */
export function girihWall(w = 512, h = 1024) {
  const t = canvasTex(w, h, x => {
    x.fillStyle = "#a8643a"; x.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let k = 0; k < w; k += 32) { x.fillStyle = `hsl(${20 + Math.random() * 8},${42 + Math.random() * 10}%,${36 + Math.random() * 8}%)`; x.fillRect(k + ((y / 16) % 2) * 16 + 1, y + 1, 30, 14); }
    // sivri tağlı taxça
    const nx = w * .18, nw = w * .64, top = h * .14, bot = h * .86;
    x.fillStyle = "rgba(30,14,40,.55)"; x.beginPath(); x.moveTo(nx, bot); x.lineTo(nx, top + nw * .55); x.quadraticCurveTo(nx, top + nw * .1, w / 2, top); x.quadraticCurveTo(nx + nw, top + nw * .1, nx + nw, top + nw * .55); x.lineTo(nx + nw, bot); x.closePath(); x.fill();
    x.save(); x.clip();
    const s = 54; for (let y = top; y < bot + s; y += s) for (let k = nx - s; k < nx + nw + s; k += s) { star8(x, k + ((y / s | 0) % 2) * s / 2, y, s * .42); x.strokeStyle = TURQ; x.lineWidth = 3; x.stroke(); star8(x, k + ((y / s | 0) % 2) * s / 2, y, s * .16); x.fillStyle = GOLD; x.fill(); }
    x.restore();
    x.strokeStyle = TURQ; x.lineWidth = 10; x.beginPath(); x.moveTo(nx, bot); x.lineTo(nx, top + nw * .55); x.quadraticCurveTo(nx, top + nw * .1, w / 2, top); x.quadraticCurveTo(nx + nw, top + nw * .1, nx + nw, top + nw * .55); x.lineTo(nx + nw, bot); x.stroke();
    // yuxarıda kitabə lenti
    x.fillStyle = "#1f6f78"; x.fillRect(0, h * .02, w, h * .07); x.fillStyle = GOLD;
    for (let k = 20; k < w; k += 60) { star8(x, k, h * .055, 13); x.fill(); }
  });
  t.wrapS = THREE.RepeatWrapping; return t;
}
/* yerdə parlayan işarələr (şəffaf fon, ağ rəng — material rəngi ilə boyanır) */
function glowStroke(x, draw, blur = 14, lw = 6) { x.shadowColor = "#fff"; x.shadowBlur = blur; x.strokeStyle = "#fff"; x.lineWidth = lw; draw(); x.stroke(); x.shadowBlur = 0; }
export function starDecalTex() {
  return canvasTex(256, 256, x => { const c = 128;
    glowStroke(x, () => star8(x, c, c, 100), 16, 7); glowStroke(x, () => star8(x, c, c, 62, Math.PI / 8), 10, 4);
    x.beginPath(); x.arc(c, c, 26, 0, 6.283); glowStroke(x, () => {}, 10, 4);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.fillStyle = "rgba(255,255,255,.9)"; x.beginPath(); x.arc(c + Math.cos(a) * 82, c + Math.sin(a) * 82, 5, 0, 6.283); x.fill(); } }, true);
}
export function butaDecalTex() {
  return canvasTex(128, 128, x => { x.shadowColor = "#fff"; x.shadowBlur = 12; butaPath(x, 64, 74, .9, .3); x.fillStyle = "rgba(255,255,255,.35)"; x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.stroke(); butaPath(x, 65, 78, .5, .3); x.lineWidth = 3; x.stroke(); });
}
export function medallionTex() {
  return canvasTex(512, 512, x => { const c = 256;
    for (let ring = 0; ring < 3; ring++) { x.beginPath(); x.arc(c, c, 236 - ring * 18, 0, 6.283); glowStroke(x, () => {}, 10, ring ? 2 : 5); }
    glowStroke(x, () => star8(x, c, c, 190), 18, 6); glowStroke(x, () => star8(x, c, c, 150, Math.PI / 8), 12, 4);
    for (let k = 0; k < 8; k++) { x.save(); x.shadowColor = "#fff"; x.shadowBlur = 10; butaPath(x, c + Math.cos(k * Math.PI / 4) * 92, c + Math.sin(k * Math.PI / 4) * 92, .55, k * Math.PI / 4 + Math.PI / 2); x.strokeStyle = "#fff"; x.lineWidth = 4; x.stroke(); x.restore(); }
    glowStroke(x, () => star8(x, c, c, 46), 10, 4); });
}
/* Azərbaycan bayrağı (1:2): mavi, qırmızı, yaşıl; qırmızı zolaqda ağ aypara və səkkizguşəli ulduz */
export function flagTex() {
  return canvasTex(1024, 512, x => {
    const w = 1024, h = 512, b = h / 3;
    x.fillStyle = AZ.blue; x.fillRect(0, 0, w, b); x.fillStyle = AZ.red; x.fillRect(0, b, w, b); x.fillStyle = AZ.green; x.fillRect(0, 2 * b, w, b);
    const cy = h / 2, R = b * .375, cx = w / 2 - R * .35;
    x.fillStyle = "#fff"; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
    x.fillStyle = AZ.red; x.beginPath(); x.arc(cx + R * .25, cy, R * .8, 0, 6.283); x.fill();
    x.fillStyle = "#fff"; star8(x, cx + R * 1.05, cy, R * .45, Math.PI / 8); x.fill();
  });
}
/* Xarıbülbül çiçəyi: gövdə, üç bənövşəyi-çəhrayı kasa yarpağı, məxməri tünd "quş" dodaq */
export function kharibulbulParts(mergeColored) {
  const P = [], V = (a, b, c) => [a, b, c];
  P.push({ g: new THREE.CylinderGeometry(.018, .026, .7, 5), p: V(0, .35, 0), c: 0x4a8a5a });
  P.push({ g: new THREE.ConeGeometry(.06, .3, 4), p: V(.06, .14, 0), r: V(0, 0, -.6), c: 0x3f7a4c });
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + Math.PI / 2; const g = new THREE.SphereGeometry(.07, 8, 6); P.push({ g, p: V(Math.cos(a) * .08, .78 + Math.sin(a) * .08, .02), s: V(1, 1.9, .35), r: V(0, 0, a - Math.PI / 2), c: 0xe28ad8 }); }
  P.push({ g: new THREE.SphereGeometry(.055, 10, 8), p: V(0, .74, .06), s: V(1, 1.3, .9), c: 0x3a1430 });
  P.push({ g: new THREE.SphereGeometry(.022, 6, 5), p: V(0, .8, .1), c: 0xffd27a });
  return mergeColored(P);
}
