/* Leichter Schneefall auf der Startseite (läuft nur, solange sie zu sehen ist) */
const c = document.querySelector("#schnee"), g = c.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W = 0, H = 0, fl = [];
function mass() {
  const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight; if (w === W && h === H) return;
  W = w; H = h; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  fl = Array.from({ length: Math.round(Math.min(110, (W * H) / 6500)) }, () => { const n = Math.random(); return { x: Math.random() * W, y: Math.random() * H, r: 0.8 + n * n * 2.6, v: 14 + n * 34, p: Math.random() * 7 }; });
}
let vor = 0;
function bild(t) {
  requestAnimationFrame(bild); if (document.querySelector("#wahl").hidden || document.hidden) { vor = t; return; }
  if (still && vor) return;
  mass(); const dt = Math.min(0.05, (t - vor) / 1000); vor = t; g.clearRect(0, 0, W, H); g.fillStyle = "#fff";
  for (const f of fl) { f.y += f.v * dt; f.x += Math.sin(t / 1400 + f.p) * 9 * dt; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } g.globalAlpha = 0.35 + f.r * 0.17; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }
}
requestAnimationFrame(bild);
