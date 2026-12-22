/* Variante 3 – Kristall: lackrotes Glas aus Voronoi-Scherben. Risse wachsen mit jedem Tippen, dann zerspringt es in Zeitlupe. */
import { THREE, entfernen, klemm, weich, zufall, texturen, KACHEL } from "./kern.js";
function voronoi(pkt, bx, by) {
  return pkt.map((p, i) => {
    let poly = [[-bx, -by], [bx, -by], [bx, by], [-bx, by]];
    pkt.forEach((q, j) => { if (i === j || !poly.length) return; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1], neu = []; for (let a = 0; a < poly.length; a++) { const A = poly[a], C = poly[(a + 1) % poly.length], da = (A[0] - mx) * nx + (A[1] - my) * ny, dc = (C[0] - mx) * nx + (C[1] - my) * ny; if (da <= 0) neu.push(A); if (da < 0 !== dc < 0) { const s = da / (da - dc); neu.push([A[0] + (C[0] - A[0]) * s, A[1] + (C[1] - A[1]) * s]); } } poly = neu; });
    return poly;
  });
}
export default function (k, api) {
  k.unten = 0.05;
  const r = zufall(23), tex = texturen(), bx = k.W * 0.62, by = k.H * 0.6, pkt = [[0, 0]], ziel = k.W > k.H ? 150 : 95;
  for (let v = 0; pkt.length < ziel && v < 9000; v++) { const x = (r() * 2 - 1) * bx, y = (r() * 2 - 1) * by, d = Math.hypot(x, y), min = 0.34 + d * 0.13; if (pkt.every((q) => Math.hypot(q[0] - x, q[1] - y) > min)) pkt.push([x, y]); }
  const vorn = new THREE.MeshPhysicalMaterial({ map: tex.farbe, metalnessMap: tex.metall, metalness: 1, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.35, normalMap: tex.knitter, normalScale: new THREE.Vector2(0.14, 0.14), vertexColors: true, transparent: true });
  const seite = new THREE.MeshStandardMaterial({ color: "#ff5a5a", emissive: "#ff2a3c", emissiveIntensity: 0.3, roughness: 0.15, metalness: 0.1, envMapIntensity: 2, transparent: true });
  const sch = [];
  voronoi(pkt, bx, by).forEach((poly, i) => {
    if (poly.length < 3) return; const cx = poly.reduce((s, q) => s + q[0], 0) / poly.length, cy = poly.reduce((s, q) => s + q[1], 0) / poly.length;
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(poly.map((q) => new THREE.Vector2(q[0], q[1]))), { depth: 0.1, bevelEnabled: true, bevelSegments: 1, bevelThickness: 0.035, bevelSize: 0.03, bevelOffset: -0.03 }); const uv = g.attributes.uv; for (let a = 0; a < uv.count; a++) uv.setXY(a, uv.getX(a) / KACHEL + 0.25, uv.getY(a) / KACHEL + 0.25);
    const hell = 0.74 + r() * 0.5, fa = new Float32Array(uv.count * 3).fill(hell); g.setAttribute("color", new THREE.BufferAttribute(fa, 3)); g.translate(-cx, -cy, -0.135); const mesh = new THREE.Mesh(g, [vorn, seite]); mesh.castShadow = mesh.receiveShadow = true; k.scene.add(mesh);
    const d = Math.hypot(cx, cy), a = Math.atan2(cy, cx) + (r() - 0.5) * 0.5, v = 2.6 + r() * 3.4;
    sch.push({ mesh, cx, cy, d, reiz: 0, kx: (r() - 0.5) * 2, ky: (r() - 0.5) * 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 0.8, vz: 2 + (r() * 5) / (1 + d * 0.3), dx: (r() - 0.5) * 7, dy: (r() - 0.5) * 7, dz: (r() - 0.5) * 4 });
  });
  let schlag = 0, sx = 0, sy = 0, geknallt = false, uhr = 0;
  return {
    loesen: 2.3, auf: 0.75, dauer: 4.3,
    tippen(p, x, y) { schlag = 1; sx = x; sy = y; for (const s of sch) { const d = Math.hypot(s.cx - x, s.cy - y); if (d < 1.7) s.reiz = Math.min(1, s.reiz + 0.3 * (1 - d / 1.7)); } api.teile.neu({ art: "papier", n: 4, x, y, streu: 0.3, v: 2.5, vz: 5, auf: 1.5, g: 9, leben: 1.1, gr: 0.5, farben: ["#ff6a6a", "#d4122a", "#ffd0d0"] }); },
    frame(dt, zeit, p, t) {
      schlag *= Math.exp(-10 * dt);
      if (t > 0 && !geknallt) { geknallt = true; vorn.opacity = 0.8; seite.opacity = 0.62; api.ton.knall(); api.blitz(); api.teile.neu({ art: "papier", n: 130, streu: 2, v: 8, vz: 9, g: 2.2, luft: 1.5, leben: 3.6, gr: 0.6, farben: ["#ff6a6a", "#d4122a", "#ffd0d0", "#ffd060"] }); api.teile.neu({ art: "funke", n: 90, streu: 1.5, v: 9, vz: 8, g: 1, luft: 1.7, leben: 3.2, farben: ["#ffd873", "#fff1c0"] }); }
      // Zeitlupe: schneller Knall, dann fast Stillstand, dann fällt alles
      if (t > 0) uhr += dt * (t < 0.16 ? 1.7 : t < 1.5 ? 0.2 + 0.12 * weich(0.9, 1.5, t) : 0.32 + 1.5 * weich(1.5, 2.3, t));
      for (const s of sch) {
        const riss = klemm(weich(0, 1, p * 1.5 - s.d * 0.17) + s.reiz * 0.8), m = s.mesh, st = schlag * Math.exp(-((s.cx - sx) ** 2 + (s.cy - sy) ** 2) * 0.7);
        if (t <= 0) { m.scale.setScalar(1 - riss * 0.035); m.position.set(s.cx, s.cy, -st * 0.12 + riss * 0.03); m.rotation.set(s.kx * (0.03 + riss * 0.05), s.ky * (0.03 + riss * 0.05), 0); continue; }
        const u = Math.max(0, uhr - s.d * 0.025), fall = 2.9 * u * u * weich(0.45, 1.2, u);
        m.position.set(s.cx + s.vx * u, s.cy + s.vy * u - fall, Math.min(8, s.vz * u)); m.rotation.set(s.kx * 0.08 + s.dx * u * 0.8, s.ky * 0.08 + s.dy * u * 0.8, s.dz * u * 0.6); m.visible = m.position.y > -k.H && t < 4.3;
      }
    },
    weg() { sch.forEach((s) => { entfernen(k, s.mesh); }); },
  };
}
