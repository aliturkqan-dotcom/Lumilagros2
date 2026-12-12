/* LUMİLAGROS 2.0 — səs mühərriki.
   Bütün səslər Web Audio API ilə real vaxtda sintez olunur (fayl yükləmək lazım deyil):
   reverb (konvolyusiya), FM zənglər, səs-küy filtrləri, generativ musiqi və gecə meşəsi ambiyansı. */
let ctx = null, master, comp, sfxBus, musBus, ambBus, revIn, NOISE = null, MUTED = false;
try { MUTED = localStorage.getItem("lmg2_mute") === "1"; } catch (e) {}
const N2F = m => 440 * Math.pow(2, (m - 69) / 12);
const rnd = (a, b) => a + Math.random() * (b - a);

function irBuffer(sec, decay) {
  const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0;
    for (let i = 0; i < len; i++) { const t = i / len; lp = lp * .6 + (Math.random() * 2 - 1) * .4; d[i] = lp * Math.pow(1 - t, decay) * (i < 60 ? i / 60 : 1); } }
  return b;
}
export function init() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  master = ctx.createGain(); master.gain.value = MUTED ? 0 : 1;
  comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .22;
  master.connect(comp); comp.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.gain.value = .8; sfxBus.connect(master);
  musBus = ctx.createGain(); musBus.gain.value = .32; musBus.connect(master);
  ambBus = ctx.createGain(); ambBus.gain.value = .5; ambBus.connect(master);
  const conv = ctx.createConvolver(); conv.buffer = irBuffer(3.2, 3.2);
  revIn = ctx.createGain(); revIn.gain.value = 1; const revOut = ctx.createGain(); revOut.gain.value = .55;
  const revLp = ctx.createBiquadFilter(); revLp.type = "lowpass"; revLp.frequency.value = 5200;
  revIn.connect(revLp); revLp.connect(conv); conv.connect(revOut); revOut.connect(master);
  NOISE = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const nd = NOISE.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < nd.length; i++) { const w = Math.random() * 2 - 1; b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; nd[i] = (b0 + b1 + b2 + w * .1848) * .18; }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
export const isMuted = () => MUTED;
export function setMuted(m) { MUTED = !!m; try { localStorage.setItem("lmg2_mute", MUTED ? "1" : "0"); } catch (e) {} if (master) master.gain.setTargetAtTime(MUTED ? 0 : 1, ctx.currentTime, .05); if (MUTED) try { speechSynthesis.cancel(); } catch (e) {} }

/* ---- building blocks ---- */
function env(g, t, a, peak, d, sus = .0001) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(sus, .0001), t + a + d); }
function out(node, dest, wet) { node.connect(dest || sfxBus); if (wet) { const s = ctx.createGain(); s.gain.value = wet; node.connect(s); s.connect(revIn); } }
function tone(f, t, dur, { type = "sine", vol = .2, a = .005, dest, wet = .25, f2, det = 0 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); o.detune.value = det;
  env(g, t, a, vol, dur); o.connect(g); out(g, dest, wet); o.start(t); o.stop(t + a + dur + .05); return o;
}
function bell(f, t, dur = 1.6, vol = .14, wet = .5, dest) {
  const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
  c.frequency.value = f; m.frequency.value = f * 3.507; mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + dur * .6);
  m.connect(mg); mg.connect(c.frequency); env(g, t, .003, vol, dur); c.connect(g); out(g, dest, wet);
  c.start(t); m.start(t); c.stop(t + dur + .1); m.stop(t + dur + .1);
  tone(f * 2, t, dur * .5, { vol: vol * .25, wet, dest });
}
function noise(t, dur, { type = "bandpass", f = 1000, f2, q = 1, vol = .2, a = .005, dest, wet = .2 } = {}) {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = NOISE; s.loop = true;
  fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
  env(g, t, a, vol, dur); s.connect(fl); fl.connect(g); out(g, dest, wet); s.start(t, Math.random()); s.stop(t + a + dur + .05);
}
function metal(f, t, vol = .12) { [1, 2.76, 5.4, 8.93].forEach((r, i) => tone(f * r, t, .5 / (i + 1) + .05, { vol: vol / (i + 1), wet: .3 })); noise(t, .03, { type: "highpass", f: 3000, vol: vol * .8 }); }

/* ---- sound effects ---- */
const PENT = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86];
const FX = {
  ui(t) { tone(1320, t, .05, { vol: .05, wet: .1 }); tone(1980, t + .015, .04, { vol: .03, wet: .1 }); },
  key(t) { tone(700, t, .04, { type: "triangle", vol: .06, wet: .1 }); noise(t, .02, { type: "highpass", f: 4000, vol: .04 }); },
  ok(t) { [74, 78, 81, 86].forEach((m, k) => bell(N2F(m), t + k * .08, 1.3, .1)); tone(N2F(50), t, .6, { type: "triangle", vol: .08, wet: .2 }); },
  bad(t) { tone(150, t, .28, { type: "sawtooth", vol: .07, f2: 90, wet: .15 }); tone(158, t, .28, { type: "sawtooth", vol: .06, f2: 95, wet: .15 }); noise(t, .2, { type: "lowpass", f: 300, vol: .25 }); },
  hint(t) { bell(N2F(81), t, 1.2, .07); bell(N2F(76), t + .12, 1.4, .07); bell(N2F(88), t + .26, 1.6, .05); },
  star(t) { [93, 98, 100].forEach((m, k) => bell(N2F(m), t + k * .06, .9, .06, .6)); },
  win(t) { // part found: swell + chord + bells
    noise(t, 1.4, { type: "bandpass", f: 300, f2: 6000, q: .8, vol: .12, a: .9, wet: .5 });
    [50, 57, 62, 66, 69].forEach(m => { tone(N2F(m), t + .8, 2.2, { type: "sawtooth", vol: .025, a: .05, wet: .5 }); tone(N2F(m) * 1.004, t + .8, 2.2, { type: "triangle", vol: .04, wet: .5 }); });
    [74, 78, 81, 86, 90, 93].forEach((m, k) => bell(N2F(m), t + .8 + k * .07, 1.8, .08, .6));
    tone(55, t + .8, 1.2, { vol: .3, f2: 38, wet: .1 });
  },
  lose(t) { [400, 300, 200].forEach((f, k) => tone(f, t + k * .2, .35, { type: "triangle", vol: .08 })); },
  door(t) { noise(t, 1.6, { type: "lowpass", f: 180, vol: .5, a: .1, wet: .3 }); tone(42, t, 1.5, { type: "sawtooth", vol: .06, a: .2, wet: .2 }); for (let k = 0; k < 6; k++) noise(t + rnd(0, 1.3), .05, { type: "bandpass", f: rnd(600, 1400), vol: .1 }); },
  gear(t) { metal(rnd(380, 460), t, .09); metal(rnd(250, 300), t + .09, .07); noise(t, .5, { type: "bandpass", f: 2200, q: 6, vol: .03, a: .05 }); },
  tik(t) { tone(2400, t, .025, { type: "square", vol: .05, wet: .3 }); noise(t, .02, { type: "bandpass", f: 3200, q: 3, vol: .12, wet: .3 }); },
  tok(t) { tone(1300, t, .03, { type: "square", vol: .04, wet: .3 }); noise(t, .025, { type: "bandpass", f: 1800, q: 3, vol: .12, wet: .3 }); },
  whoosh(t) { noise(t, .7, { type: "bandpass", f: 300, f2: 2400, q: 1.2, vol: .22, a: .25, wet: .3 }); },
  portal(t) { noise(t, 1.3, { type: "bandpass", f: 200, f2: 4000, q: 2, vol: .2, a: .4, wet: .6 }); tone(N2F(38), t, 1.2, { type: "sawtooth", vol: .05, a: .3, wet: .4 }); [86, 90, 93, 98].forEach((m, k) => bell(N2F(m), t + .5 + k * .05, 1, .05, .7)); },
  jump(t) { noise(t, .18, { type: "bandpass", f: 700, f2: 1600, q: 1, vol: .08 }); },
  land(t) { noise(t, .12, { type: "lowpass", f: 260, vol: .3 }); },
  splash(t) { noise(t, .7, { type: "bandpass", f: 1800, f2: 500, q: .8, vol: .3, a: .01, wet: .3 }); for (let k = 0; k < 8; k++) tone(rnd(900, 2200), t + .05 + k * .05, .05, { vol: .03, f2: rnd(1500, 3000) }); },
  ice(t) { for (let k = 0; k < 14; k++) noise(t + k * .05 + rnd(0, .04), .025, { type: "highpass", f: rnd(2500, 6000), vol: .12, wet: .4 }); [86, 93, 98].forEach((m, k) => bell(N2F(m), t + .6 + k * .1, 1.6, .05, .7)); },
  beam(t) { tone(N2F(62), t, .9, { type: "sawtooth", vol: .03, a: .05, wet: .4 }); tone(N2F(74), t, .9, { type: "sine", vol: .05, a: .05, wet: .4, f2: N2F(81) }); noise(t, .9, { type: "bandpass", f: 5000, q: 4, vol: .04, a: .05 }); },
  wave(t) { bell(N2F(79), t, .8, .06); bell(N2F(86), t + .1, .9, .06); },
  crystal(t) { bell(N2F(PENT[Math.floor(rnd(4, PENT.length))] + 12), t, 2.4, .035, .8); },
  step(t, o) { const s = o && o.stone; noise(t, s ? .05 : .07, { type: s ? "bandpass" : "highpass", f: s ? rnd(900, 1300) : rnd(1800, 2600), q: s ? 2 : .7, vol: (o && o.v || 1) * (s ? .09 : .05), wet: .05 }); if (s) tone(rnd(140, 180), t, .04, { vol: .03, wet: 0 }); },
  thump(t) { tone(70, t, .5, { vol: .25, f2: 40, wet: .3 }); noise(t, .2, { type: "lowpass", f: 400, vol: .15 }); },
  fanfare(t) {
    const ch = [[50, 62, 66, 69], [55, 62, 67, 71], [57, 64, 69, 73], [62, 66, 69, 74, 78]];
    ch.forEach((c, k) => c.forEach(m => { const tt = t + k * .42; tone(N2F(m), tt, k === 3 ? 2.6 : .5, { type: "sawtooth", vol: .028, a: .02, wet: .45 }); tone(N2F(m) * 1.003, tt, k === 3 ? 2.6 : .5, { type: "square", vol: .012, a: .02, wet: .45 }); }));
    [86, 90, 93, 98, 102].forEach((m, k) => bell(N2F(m), t + 1.26 + k * .08, 2, .06, .7));
    tone(45, t + 1.26, 2, { vol: .3, f2: 36, wet: .2 }); noise(t + 1.2, 2.5, { type: "bandpass", f: 3000, f2: 9000, vol: .05, a: .1, wet: .7 });
  },
  rise(t) { noise(t, 2.6, { type: "bandpass", f: 150, f2: 5000, q: 1.5, vol: .16, a: 2.3, wet: .6 }); tone(N2F(38), t, 2.6, { type: "sawtooth", vol: .05, a: 2, wet: .5, f2: N2F(50) }); },
  boom(t) { tone(60, t, 2.4, { vol: .45, f2: 30, wet: .5 }); noise(t, 1.8, { type: "lowpass", f: 900, f2: 100, vol: .4, wet: .6 }); }
};
export function play(name, opts) { if (!ctx || MUTED) return; const f = FX[name]; if (!f) return; try { if (ctx.state === "suspended") ctx.resume(); f(ctx.currentTime + .01, opts); } catch (e) {} }

/* ---- generative music ---- */
const PROG = [[50, 57, 60, 64, 65], [46, 53, 58, 62, 65], [41, 53, 57, 60, 64], [48, 55, 60, 62, 67]]; // Dm9, Bbmaj7, F(add9), Csus
const MEL = [[74, 0, 72, 69, 0, 67, 69, 0], [70, 0, 69, 65, 0, 62, 65, 0], [69, 0, 72, 77, 76, 0, 72, 0], [74, 0, 76, 72, 0, 69, 67, 0]];
let MUS = null, LVL = 0, MOOD = "explore";
export function setMusicLevel(n) { LVL = n; }
export function setMood(m) { MOOD = m; }
export function musicStart() {
  if (!ctx || MUS) return; const spb = 60 / 84 / 2; // eighth note
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800; lp.connect(musBus);
  const sendG = ctx.createGain(); sendG.gain.value = .6; lp.connect(sendG); sendG.connect(revIn);
  MUS = { step: 0, nt: ctx.currentTime + .2, lp };
  MUS.iv = setInterval(() => {
    if (!ctx || ctx.state !== "running") return;
    if (MUS.nt < ctx.currentTime - .3) MUS.nt = ctx.currentTime + .05;
    lp.frequency.setTargetAtTime(MOOD === "calm" ? 900 : 1400 + LVL * 450, ctx.currentTime, 1);
    while (MUS.nt < ctx.currentTime + .4) {
      const t = MUS.nt, s = MUS.step++, bar = Math.floor(s / 16) % 4, e = s % 16, ch = PROG[bar];
      if (e === 0) ch.slice(1).forEach(m => { [-7, 7].forEach(d => tone(N2F(m), t, spb * 15, { type: "sawtooth", vol: .012, a: .9, dest: lp, wet: 0, det: d })); });
      if (e % 2 === 0) { const ar = [ch[1], ch[2], ch[3], ch[4], ch[3] + 12, ch[4], ch[2] + 12, ch[3]]; tone(N2F(ar[(e / 2) % 8] + 12), t, .9, { type: "triangle", vol: .035, a: .004, dest: lp, wet: 0 }); }
      if (LVL >= 1 && (e === 0 || e === 6 || e === 10)) tone(N2F(ch[0] - 12), t, spb * 3, { type: "triangle", vol: .12, a: .01, dest: lp, wet: 0 });
      if (LVL >= 2 && e % 2 === 0 && MOOD !== "calm") { const m = MEL[bar][e / 2]; if (m) { bell(N2F(m), t, 1.4, .035, 0, lp); } }
      if (LVL >= 3 && MOOD !== "calm") { if (e === 0 || e === 8) tone(90, t, .25, { vol: .14, f2: 45, dest: lp, wet: 0 }); if (e % 2 === 1) noise(t, .04, { type: "highpass", f: 7000, vol: .018, dest: lp, wet: 0 }); if (e === 4 || e === 12) noise(t, .12, { type: "bandpass", f: 1800, vol: .03, dest: lp, wet: 0 }); }
      if (LVL >= 4 && (e === 3 || e === 11)) bell(N2F(ch[4] + 24), t, 1.8, .02, 0, lp);
      MUS.nt += spb;
    }
  }, 90);
}

/* ---- night forest ambience ---- */
let AMB = null;
export function ambienceStart() {
  if (!ctx || AMB) return;
  const s = ctx.createBufferSource(); s.buffer = NOISE; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 420; f.Q.value = .6;
  const g = ctx.createGain(); g.gain.value = .12; s.connect(f); f.connect(g); g.connect(ambBus); s.start();
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .07; lg.gain.value = 220; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
  const lfo2 = ctx.createOscillator(), lg2 = ctx.createGain(); lfo2.frequency.value = .11; lg2.gain.value = .06; lfo2.connect(lg2); lg2.connect(g.gain); lfo2.start();
  AMB = { g, iv: setInterval(() => { if (!ctx || MUTED || ctx.state !== "running") return; const t = ctx.currentTime;
    if (Math.random() < .55) { const f0 = rnd(4200, 5200), n = 2 + Math.floor(rnd(0, 4)); for (let k = 0; k < n; k++) tone(f0, t + k * .07, .03, { vol: .008, dest: ambBus, wet: .2 }); }
    if (Math.random() < .08) FX.crystal(t + rnd(0, .5));
  }, 700) };
}
export function ambienceLevel(v) { if (AMB) AMB.g.gain.setTargetAtTime(.12 * v, ctx.currentTime, .5); }

export function say(t) { if (MUTED || !window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(t); u.lang = "es-ES"; u.pitch = 1.4; u.rate = .85; u.volume = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
export const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
