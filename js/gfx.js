/* LUMİLAGROS 2.0 — qrafika əsasları: renderer, post-effektlər (bloom), keyfiyyət səviyyələri,
   tekstur və material köməkçiləri. */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
export { THREE };

/* ---------- keyfiyyət ---------- */
const qs = new URLSearchParams(location.search);
const coarse = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);
function pickTier() {
  const f = qs.get("q"); if (f && /^(high|med|low)$/.test(f)) return f;
  try { const s = localStorage.getItem("lmg2_q"); if (s && /^(high|med|low)$/.test(s)) return s; } catch (e) {}
  if (coarse) return (navigator.deviceMemory && navigator.deviceMemory <= 3) ? "low" : "med";
  return "med"; /* məktəb kompüterləri üçün orta keyfiyyət (yüksək üçün ?q=high) */
}
export const TIER = pickTier();
export const IS_TOUCH = coarse;
export const QP = {
  high: { pr: 1.75, shadow: 2048, lampShadow: true, bloom: 1, grass: 16000, trees: 1, lights: 4, aa: true, fill: 1300 },
  med:  { pr: 1.5,  shadow: 1024, lampShadow: false, bloom: .5, grass: 7000, trees: .6, lights: 3, aa: true, fill: 650 },
  low:  { pr: 1,    shadow: 0,    lampShadow: false, bloom: 0, grass: 2600, trees: .4, lights: 2, aa: false, fill: 350 }
}[TIER];
export function saveTier(t) { try { localStorage.setItem("lmg2_q", t); } catch (e) {} }

/* ---------- renderer ---------- */
export let RN, composer, bloomPass;
export function makeRenderer(canvas) {
  RN = new THREE.WebGLRenderer({ canvas, antialias: QP.aa, powerPreference: "high-performance", stencil: false });
  RN.setPixelRatio(Math.min(devicePixelRatio || 1, QP.pr));
  RN.toneMapping = THREE.ACESFilmicToneMapping; RN.toneMappingExposure = .98;
  RN.outputColorSpace = THREE.SRGBColorSpace;
  if (QP.shadow) { RN.shadowMap.enabled = true; RN.shadowMap.type = THREE.PCFSoftShadowMap; }
  return RN;
}
export function makeComposer(scene, cam) {
  if (!QP.bloom) return null;
  composer = new EffectComposer(RN);
  composer.addPass(new RenderPass(scene, cam));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .35, 1.05);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  return composer;
}
export function resize(w, h, cam) {
  RN.setSize(w, h, false);
  if (composer) { composer.setPixelRatio(RN.getPixelRatio()); composer.setSize(w, h); if (bloomPass) bloomPass.resolution.set(w * QP.bloom, h * QP.bloom); }
  cam.aspect = w / h; cam.updateProjectionMatrix();
}
export function render(scene, cam) { if (composer && DYN.bloom) composer.render(); else RN.render(scene, cam); }
export const DYN = { bloom: !!QP.bloom };

/* ---------- textures ---------- */
export function canvasTex(w, h, fn, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let GLOW = null;
export function glowTex() {
  return GLOW || (GLOW = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.18, "rgba(255,255,255,.75)"); g.addColorStop(.45, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
}
let FLARE = null;
export function flareTex() {
  return FLARE || (FLARE = canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.08, "rgba(255,255,255,.9)"); g.addColorStop(.2, "rgba(255,255,255,.25)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.globalCompositeOperation = "lighter"; x.translate(128, 128); for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 4); const l = x.createLinearGradient(-128, 0, 128, 0); l.addColorStop(0, "rgba(255,255,255,0)"); l.addColorStop(.5, k % 2 ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.6)"); l.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = l; x.fillRect(-128, -1.5, 256, 3); } }));
}
export function glowSprite(color, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size); return s;
}
export function glowDecal(x, y, z, r, col, op, par) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: glowTex(), color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y + .06, z); m.renderOrder = 2; par.add(m); return m;
}
export const FONT_UI = '"Alegreya Sans", system-ui, sans-serif';
export const FONT_HEAD = 'Cormorant, Georgia, serif';
export const FONT_ROMAN = 'Cinzel, "Cormorant", serif';
export function labelSprite(txt, { w = 512, h = 128, fs = 64, color = "#fff", stroke = "#1a0b3d", font = FONT_UI, weight = 700 } = {}) {
  const t = canvasTex(w, h, (x) => { x.font = `${weight} ${fs}px ${font}`; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = fs * .16; x.strokeStyle = stroke; x.strokeText(txt, w / 2, h / 2); x.fillStyle = color; x.fillText(txt, w / 2, h / 2); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = 20; return s;
}

/* ---------- geometry helpers ---------- */
const hsh = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const _c = new THREE.Color();
/* parts: [{g, p:[x,y,z], r:[x,y,z] | q:Quaternion, s:[x,y,z], c:hex|Color, j:lightness jitter, v:vertex noise, grad:[bottomMul, topMul]}] → one BufferGeometry with vertex colors */
export function mergeColored(parts, flat = false) {
  const P = [], N = [], C = [], o = new THREE.Object3D();
  for (const pt of parts) {
    let g = pt.g.index ? pt.g.toNonIndexed() : pt.g.clone();
    o.position.set(...(pt.p || [0, 0, 0])); o.quaternion.identity(); o.rotation.set(0, 0, 0);
    if (pt.q) o.quaternion.copy(pt.q); else if (pt.r) o.rotation.set(pt.r[0], pt.r[1], pt.r[2]);
    o.scale.set(...(pt.s || [1, 1, 1])); o.updateMatrix();
    const a = g.attributes.position;
    if (pt.v) for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); a.setXYZ(i, x + (hsh(x, y, z) - .5) * pt.v, y + (hsh(y, z, x) - .5) * pt.v, z + (hsh(z, x, y) - .5) * pt.v); }
    let y0 = 0, y1 = 1; if (pt.grad) { g.computeBoundingBox(); y0 = g.boundingBox.min.y; y1 = g.boundingBox.max.y; }
    const ys = pt.grad ? Array.from({ length: a.count }, (_, i) => (a.getY(i) - y0) / Math.max(1e-4, y1 - y0)) : null;
    g.applyMatrix4(o.matrix); if (flat || pt.v) g.computeVertexNormals();
    const pa = g.attributes.position, na = g.attributes.normal;
    const base = pt.c instanceof THREE.Color ? pt.c : new THREE.Color(pt.c);
    for (let i = 0; i < pa.count; i += 3) {
      const jit = (Math.random() - .5) * (pt.j || 0);
      for (let k = 0; k < 3; k++) {
        _c.copy(base); if (jit) _c.offsetHSL(0, 0, jit);
        if (ys) { const m = pt.grad[0] + (pt.grad[1] - pt.grad[0]) * ys[i + k]; _c.multiplyScalar(m); }
        P.push(pa.getX(i + k), pa.getY(i + k), pa.getZ(i + k)); N.push(na.getX(i + k), na.getY(i + k), na.getZ(i + k)); C.push(_c.r, _c.g, _c.b);
      }
    }
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); G.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  G.computeBoundingSphere(); return G;
}
export function limb(a, b, r0, r1, c, seg = 6, extra = {}) {
  const d = new THREE.Vector3().subVectors(b, a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return Object.assign({ g: new THREE.CylinderGeometry(r1, r0, l, seg, 1), p: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], q, c }, extra);
}

/* ---------- materials ---------- */
const MATS = {};
export function std(hex, o = {}) {
  const k = hex + JSON.stringify(o); if (MATS[k]) return MATS[k];
  return (MATS[k] = new THREE.MeshStandardMaterial(Object.assign({ color: hex, roughness: .85, metalness: 0, flatShading: true }, o)));
}
export const vcMat = (o = {}) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .88, metalness: 0, flatShading: true }, o));
/* kristal: daxildən parlayan, kənarlarda işıq halqası (fresnel) */
export function crystalMat(hex, { glow = 1.1, rim = 1.6, opacity = 1, vc = true } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: Math.min(.75, glow * .38), roughness: .25, metalness: .15, flatShading: true, vertexColors: vc, transparent: opacity < 1, opacity });
  m.onBeforeCompile = sh => {
    sh.uniforms.uRim = { value: Math.min(.55, rim * .3) };
    sh.fragmentShader = "uniform float uRim;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { vec3 vd = normalize(vViewPosition); float fr = pow(1.0 - abs(dot(normal, vd)), 2.2);
        ${vc ? "totalEmissiveRadiance *= (0.35 + vColor.rgb * .65);" : ""}
        totalEmissiveRadiance += emissive * fr * uRim; }`);
  };
  m.customProgramCacheKey = () => "crystal" + (vc ? 1 : 0);
  return m;
}
/* hexagonal crystal shard geometry (tip at +y) */
export function shardParts(x, y, z, r, h, tilt, rot, col, grad = [.35, 1.35]) {
  const body = new THREE.CylinderGeometry(r, r * .82, h * .78, 6, 1); body.translate(0, h * .39, 0);
  const tip = new THREE.ConeGeometry(r, h * .32, 6, 1); tip.translate(0, h * .78 + h * .16, 0);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt[0], rot, tilt[1]));
  return [{ g: body, p: [x, y, z], q, c: col, grad: [grad[0], grad[0] + (grad[1] - grad[0]) * .75] }, { g: tip, p: [x, y, z], q, c: col, grad: [grad[0] + (grad[1] - grad[0]) * .75, grad[1]] }];
}
export function crystalClusterGeo(n, size, cols, seed = 1) {
  let s = seed; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const parts = [];
  for (let i = 0; i < n; i++) {
    const main = i === 0, a = r() * 6.283, d = main ? 0 : (.25 + r() * .55) * size, h = (main ? 1.6 : .55 + r() * .8) * size, rad = (main ? .26 : .1 + r() * .12) * size;
    const tilt = main ? [r() * .12 - .06, r() * .12 - .06] : [Math.cos(a) * (.35 + r() * .45), -Math.sin(a) * (.35 + r() * .45)];
    parts.push(...shardParts(Math.cos(a) * d, -.05 * size, Math.sin(a) * d, rad, h, [tilt[1], tilt[0]], r() * 3, cols[i % cols.length]));
  }
  return mergeColored(parts, true);
}

/* toon shading gradient for characters */
let TOON = null;
export function toonGrad() {
  if (TOON) return TOON;
  const d = new Uint8Array([125, 125, 125, 255, 175, 175, 175, 255, 220, 220, 220, 255, 245, 245, 245, 255]);
  TOON = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat); TOON.minFilter = TOON.magFilter = THREE.NearestFilter; TOON.needsUpdate = true; return TOON;
}

/* lamp beam: soft additive light cone (fake volumetric) */
export function beamMaterial(color) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uOp: { value: .5 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vV=-mv.xyz; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOp; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float along = pow(vUv.y, 1.6); float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.4);
        float a = along * edge * uOp; gl_FragColor = vec4(uColor * a, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
}
export function beamGeo(len = 9, rad = 3.2) { const g = new THREE.ConeGeometry(rad, len, 24, 1, true); g.translate(0, -len / 2, 0); g.rotateX(-Math.PI / 2); return g; /* tip at origin, opening toward +z */ }

/* swirling portal surface */
export function portalMaterial(c1 = 0x9b5cff, c2 = 0xffd27a) {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) }, uOpen: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uT; uniform vec3 uC1; uniform vec3 uC2; uniform float uOpen; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=vUv*2.-1.; float r=length(p); if(r>1.) discard; float a=atan(p.y,p.x);
        float sw = a + r*4.0 - uT*1.6; float f = n(vec2(sw*1.6, r*5.0 - uT)) * .6 + n(vec2(sw*3.2, r*9.0 + uT*1.3)) * .4;
        float ring = smoothstep(1.0, .82, r) * smoothstep(.0, .35, r);
        vec3 col = mix(uC1, uC2, smoothstep(.45, .9, f)) * (1.4 + 2.2*pow(f,3.0)); col += uC2 * smoothstep(.25,.0,r) * 1.5;
        float tun = pow(.5 + .5 * sin(log(r + .03) * 9.0 - uT * 2.2 + a * 2.0), 5.0) * smoothstep(.98, .25, r);
        col += mix(uC1, uC2, .35) * tun * 1.1;
        float al = (ring*.8 + smoothstep(.3,.0,r)*.5 + tun * .35) * (.55 + f*.55) * uOpen; gl_FragColor = vec4(col*al*.85, al); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
}

/* night sky dome: gradient + nebula + twinkling stars; uDawn blends to sunrise for the final */
export function skyMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uDawn: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w; }`,
    fragmentShader: `uniform float uT; uniform float uDawn; varying vec3 vD;
      float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n3(p); p*=2.03; a*=.5; } return s; }
      void main(){ vec3 d=normalize(vD); float y=d.y;
        vec3 zen=vec3(.016,.004,.035), mid=vec3(.10,.03,.20), hor=vec3(.36,.13,.44);
        vec3 col = mix(hor, mid, smoothstep(-.05,.25,y)); col = mix(col, zen, smoothstep(.25,.85,y));
        float neb = fbm(d*3.0 + vec3(0.,uT*.004,0.)); float neb2 = fbm(d*6.0+vec3(4.2));
        float band = exp(-pow((d.y - .35 - .25*d.x)*2.6, 2.));
        col += vec3(.46,.16,.58) * pow(neb,2.6) * 1.3 * band + vec3(.05,.34,.32) * pow(neb2,3.) * .8 * band + vec3(.30,.20,.05) * pow(neb2,4.) * .5 * band;
        vec3 sp = d*240.; vec3 ci=floor(sp); float st=h3(ci); float tw = .6+.4*sin(uT*2.0 + st*40.);
        float star = step(.985, st) * smoothstep(.5, .0, length(fract(sp)-.5)) * tw * smoothstep(-.02,.15,y);
        col += vec3(1.,.95,1.) * star * 1.6;
        vec3 dawnH=vec3(1.0,.55,.42), dawnM=vec3(.55,.32,.62), dawnZ=vec3(.16,.14,.42);
        vec3 dc = mix(dawnH, dawnM, smoothstep(-.05,.3,y)); dc = mix(dc, dawnZ, smoothstep(.3,.9,y));
        col = mix(col, dc + star*.4, uDawn);
        gl_FragColor=vec4(col,1.); }`,
    side: THREE.BackSide, depthWrite: false, depthTest: true
  });
}

/* wind sway for foliage/grass (vertex shader patch). amp scales with height above ground */
export const WIND = { value: 0 };
export function addWind(mat, amp = .12, ref = 6) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uWind = WIND;
    sh.vertexShader = "uniform float uWind;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      { float hh = max(0., position.y) / ${ref.toFixed(2)};
        #ifdef USE_INSTANCING
          vec3 ip = vec3(instanceMatrix[3][0], 0., instanceMatrix[3][2]);
        #else
          vec3 ip = vec3(0.);
        #endif
        float ph = ip.x * .13 + ip.z * .11;
        transformed.x += sin(uWind * 1.3 + ph) * ${amp.toFixed(3)} * hh * hh;
        transformed.z += cos(uWind * 1.1 + ph * 1.3) * ${(amp * .7).toFixed(3)} * hh * hh; }`);
  };
  mat.customProgramCacheKey = () => "wind" + amp + ref;
  return mat;
}
