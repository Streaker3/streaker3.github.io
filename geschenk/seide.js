/* Variante 2 – Seidentuch: echte Stoffsimulation (Verlet). Zwei Hälften sind in der Mitte vernäht; die Naht reißt, der Wind trägt sie fort. */
import { THREE, entfernen, klemm, weich, zufall, texturen, KACHEL } from "./kern.js";
export default function (k, api) {
  k.unten = 0.24;
  const quer = k.W > k.H, nx = quer ? 40 : 28, ny = quer ? 40 : 56, bx = k.W * 0.62, by = k.H * 0.6, tex = texturen(), r = zufall(5);
  const mat = new THREE.MeshPhysicalMaterial({ map: tex.stoff, side: THREE.DoubleSide, roughness: 0.46, metalness: 0.12, sheen: 1, sheenColor: new THREE.Color("#ff6a78"), sheenRoughness: 0.35 });
  const zack = []; for (let j = 0; j <= ny; j++) zack.push((r() - 0.5) * 0.3 * (j % 2 ? 1 : 0.4) + 0.1 * Math.sin(j * 0.9));
  const M = (nx + 1) * (ny + 1), id = (i, j) => j * (nx + 1) + i;
  // Falten laufen sternförmig auf den Knoten zu
  const falte = (x, y) => { const d = Math.hypot(x, y), a = Math.atan2(y, x); return 0.1 * Math.sin(a * 13 + Math.sin(d * 1.1) * 0.8) * weich(0.1, 1, d) * Math.exp(-d * 0.24) + 0.035 * Math.sin(x * 1.7 + y * 1.1) + 0.02 * Math.sin(a * 29 + 2) * Math.exp(-d * 0.45) * weich(0.1, 0.8, d); };
  const haelften = [-1, 1].map((s) => {
    const p = new Float32Array(M * 3), o = new Float32Array(M * 3), h = new Float32Array(M * 3), uv = [], idx = [], c = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const jj = (2 * j) / ny - 1, y = by * Math.sign(jj) * Math.pow(Math.abs(jj), 1.25), xi = Math.pow(i / nx, 1.3), x = zack[j] * Math.pow(1 - i / nx, 6) + s * bx * xi, q = id(i, j) * 3; h[q] = x; h[q + 1] = y; h[q + 2] = falte(x, y); uv.push(x / KACHEL + 0.25, y / KACHEL + 0.25); if (i < nx && j < ny) { const a = id(i, j), b = a + 1, d = a + nx + 1, e = d + 1; const f = (i + j) % 2 ? [a, b, d, b, e, d] : [a, b, e, a, e, d]; idx.push(...(s > 0 ? f : f.reverse())); } }
    p.set(h); o.set(h);
    const add = (a, b, st) => c.push(a, b, Math.hypot(h[a * 3] - h[b * 3], h[a * 3 + 1] - h[b * 3 + 1], h[a * 3 + 2] - h[b * 3 + 2]), st);
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { if (i < nx) add(id(i, j), id(i + 1, j), 1); if (j < ny) add(id(i, j), id(i, j + 1), 1); if (i < nx && j < ny) { add(id(i, j), id(i + 1, j + 1), 0.35); add(id(i + 1, j), id(i, j + 1), 0.35); } if (i < nx - 1) add(id(i, j), id(i + 2, j), 0.12); if (j < ny - 1) add(id(i, j), id(i, j + 2), 0.12); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; k.scene.add(mesh);
    return { s, p, o, h, c: Float32Array.from(c), g, mesh };
  });
  let rest = 0, los = false, naht = -1;
  function schritt(dt, zeit, t) {
    const frei = t > 0, reiss = frei ? weich(0, 0.85, t) * (ny / 2 + 1) : -1, halt = frei ? 1 - weich(0.8, 1.7, t) : 1;
    for (const H of haelften) {
      const { p, o, h, s, c } = H;
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const q = id(i, j) * 3, vx = (p[q] - o[q]), vy = (p[q + 1] - o[q + 1]), vz = (p[q + 2] - o[q + 2]), dmp = frei ? 0.992 : 0.955; let ax = 0, ay = 0, az = 0;
        const x = p[q], y = p[q + 1], offen = frei && Math.abs(j - ny / 2) < reiss, innen = 1 - i / nx;
        const fest = frei ? (offen ? halt * weich(0.35, 1, i / nx) : 1) : 1; // noch gehaltener Stoff strebt in die Ruhelage
        ax += (h[q] - x) * 150 * fest; ay += (h[q + 1] - y) * 150 * fest; az += (h[q + 2] + 0.02 * Math.sin(zeit * 1.4 + x * 1.2 + y * 0.9) - p[q + 2]) * 90 * fest;
        if (offen) {
          const bö = 0.75 + 0.45 * Math.sin(zeit * 5 + y * 0.7) + 0.3 * Math.sin(zeit * 9.1 + x * 1.3 + y), st = 1 - fest * 0.8;
          ax += s * (3.2 + 4.5 * innen + 15 * weich(1.5, 3, t)) * bö * st; ay += (-3.2 + 2.4 * Math.sin(zeit * 3 + x)) * st; az += (8 * innen * weich(0, 0.3, t) * (1 - weich(1.0, 2, t)) + 9 * Math.sin(zeit * 7 + x * 1.5 - y * 0.9)) * st;
        }
        o[q] = x; o[q + 1] = y; o[q + 2] = p[q + 2]; const d2 = dt * dt; p[q] = x + vx * dmp + ax * d2; p[q + 1] = y + vy * dmp + ay * d2; p[q + 2] += vz * dmp + az * d2;
      }
      for (let n = 0; n < (frei ? 5 : 2); n++) for (let e = 0; e < c.length; e += 4) { const a = c[e] * 3, b = c[e + 1] * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = ((l - c[e + 2]) / l) * 0.5 * c[e + 3]; p[a] += dx * f; p[a + 1] += dy * f; p[a + 2] += dz * f; p[b] -= dx * f; p[b + 1] -= dy * f; p[b + 2] -= dz * f; }
      for (let q = 2; q < p.length; q += 3) { if (!frei && p[q] > 0.2) p[q] = 0.2; if (p[q] > 7) p[q] = 7; }
    }
    const [A, B] = haelften; for (let j = 0; j <= ny; j++) if (Math.abs(j - ny / 2) >= reiss) { const q = id(0, j) * 3; for (let d = 0; d < 3; d++) { const m = (A.p[q + d] + B.p[q + d]) / 2; A.p[q + d] = B.p[q + d] = m; } }
    const jetzt = Math.floor(reiss); if (frei && jetzt > naht && jetzt <= ny / 2) { naht = jetzt; for (const v of [1, -1]) api.teile.neu({ art: "papier", n: 1, y: v * by * Math.pow((2 * jetzt) / ny, 1.25), streu: 0.2, v: 2, vz: 3, g: 3, leben: 1.6, gr: 0.45, farben: ["#e8324a", "#ff8a90"] }); }
  }
  return {
    auf: 1.35, dauer: 4.6,
    tippen(p, x, y) { for (const { p: P, o } of haelften) for (let q = 0; q < P.length; q += 3) { const dx = P[q] - x, dy = P[q + 1] - y, e = Math.exp(-(dx * dx + dy * dy) * 1.1), l = Math.hypot(dx, dy) + 0.2; o[q + 2] += e * 0.055; o[q] += (dx / l) * e * 0.02; o[q + 1] += (dy / l) * e * 0.02; } },
    frame(dt, zeit, p, t) {
      if (t > 0 && !los) { los = true; api.ton.riss(0, 0.8); api.ton.wisch(0.5, 1.6, 0.25); api.ton.wisch(1.5, 1.8, 0.2); }
      rest = Math.min(rest + dt, 0.05); while (rest > 0) { schritt(1 / 100, zeit, t); rest -= 1 / 100; }
      for (const h of haelften) { h.g.attributes.position.needsUpdate = true; h.g.computeVertexNormals(); h.mesh.visible = t < 4.6; }
      { // Naht unsichtbar: Normalen beider Seiten angleichen
        const [a, b] = haelften.map((h) => h.g.attributes.normal.array); for (let j = 0; j <= ny; j++) { if (Math.abs(j - ny / 2) <= naht) continue; const q = id(0, j) * 3, x = a[q] + b[q], y = a[q + 1] + b[q + 1], z = a[q + 2] + b[q + 2], l = Math.hypot(x, y, z); a[q] = b[q] = x / l; a[q + 1] = b[q + 1] = y / l; a[q + 2] = b[q + 2] = z / l; }
      }
    },
    weg() { haelften.forEach((h) => entfernen(k, h.mesh)); },
  };
}
