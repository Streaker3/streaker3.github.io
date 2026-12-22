/* Alle Geräusche werden im Browser erzeugt (WebAudio), keine Dateien. */
let c = null, out = null, hall = null, rausch = null;
export let an = true;
export function setAn(v) { an = v; if (out) out.gain.value = v ? 0.8 : 0; }
/** Tonanlage schon auf der Startseite aufbauen (teuer); starten darf sie erst beim Antippen */
export function wecken(nurAnlegen = false) {
  try {
    if (!c) {
      c = new (window.AudioContext || window.webkitAudioContext)();
      out = c.createGain(); out.gain.value = an ? 0.8 : 0;
      const k = c.createDynamicsCompressor(); out.connect(k); k.connect(c.destination);
      const len = c.sampleRate * 2.4, ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      hall = c.createConvolver(); hall.buffer = ir; const g = c.createGain(); g.gain.value = 0.35; hall.connect(g); g.connect(out);
      rausch = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (!nurAnlegen && c.state !== "running") c.resume()?.catch?.(() => {});
  } catch (e) { c = null; }
}
export function schlafen() { if (c && c.state === "running") c.suspend(); }
function r(at, dur, { f = 2500, f1 = f, q = 0.8, vol = 0.2, a = 0.005, typ = "bandpass", h = 0 } = {}) {
  if (!c) return;
  const t = c.currentTime + at, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  s.buffer = rausch; s.loop = true; fl.type = typ; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(out); if (h) { const x = c.createGain(); x.gain.value = h; g.connect(x); x.connect(hall); }
  s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function n(at, f, dur, { vol = 0.1, typ = "sine", a = 0.005, f1 = 0, h = 0.5 } = {}) {
  if (!c) return;
  const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); const x = c.createGain(); x.gain.value = h; g.connect(x); x.connect(hall); o.start(t); o.stop(t + dur + 0.05);
}
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12), glocke = (at, m, vol = 0.07) => { n(at, hz(m), 1.6, { vol, h: 0.9 }); n(at, hz(m) * 2.76, 0.4, { vol: vol * 0.3, h: 0.9 }); };
const LEITER = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90, 93, 95, 98];
/** p = Fortschritt 0…1: Knistern, dumpfer Klopfer und ein Glöckchen, das mit jedem Tippen höher klingt */
export function tippen(p, art) {
  for (let i = 0; i < 5; i++) r(Math.random() * 0.09, 0.03 + Math.random() * 0.04, { f: art === "seide" ? 900 : 2500 + Math.random() * 3500, q: 1.5, vol: art === "seide" ? 0.05 : 0.16 });
  n(0, 150, 0.12, { vol: 0.35, f1: 60, h: 0.1 });
  if (art === "kristall") for (let i = 0; i < 4; i++) n(Math.random() * 0.08, 2400 + Math.random() * 3000, 0.18, { vol: 0.03 });
  glocke(0.02, LEITER[Math.min(LEITER.length - 1, Math.floor(p * 13))], 0.05 + p * 0.03);
}
export function schleife() { r(0, 1.3, { f: 700, f1: 3800, vol: 0.13, a: 0.5, h: 0.4 }); [0, 3, 5, 8, 10].forEach((k, i) => glocke(0.15 + i * 0.16, LEITER[k], 0.04)); }
export function riss(at = 0, dur = 0.5) { for (let t = 0; t < dur; t += 0.018) r(at + t, 0.035, { f: 1500 + Math.random() * 5000, q: 0.7, vol: 0.1 + Math.random() * 0.2 }); }
export function wisch(at = 0, dur = 0.8, vol = 0.18) { r(at, dur, { f: 350, f1: 1900, vol, a: dur * 0.4, h: 0.4 }); }
export function falten(at = 0) { r(at, 0.12, { f: 3200, f1: 1400, vol: 0.2 }); r(at + 0.05, 0.05, { f: 5200, vol: 0.12 }); }
export function knall() { n(0, 95, 0.8, { vol: 0.6, f1: 32, h: 0.4 }); r(0, 0.5, { f: 5000, f1: 900, vol: 0.4, h: 0.6 }); for (let i = 0; i < 34; i++) n(Math.random() * 1.3, 1800 + Math.random() * 5200, 0.25, { vol: 0.02 + Math.random() * 0.025, h: 0.9 }); }
export function jubel() {
  [[62, 66, 69], [67, 71, 74], [69, 73, 76], [74, 78, 81, 86]].forEach((ak, i) => ak.forEach((m, j) => { n(i * 0.24, hz(m), i === 3 ? 2.6 : 0.4, { vol: 0.07, typ: "triangle", a: 0.02, h: 0.7 }); if (i === 3) glocke(0.75 + j * 0.09, m + 12, 0.06); }));
}
