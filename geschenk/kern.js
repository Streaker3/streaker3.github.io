/* Bühne, Licht, Materialien, Bänder, Schleife und Konfetti – gemeinsam für alle vier Varianten.
 * Welt: 10 Einheiten hoch, das Papier liegt bei z = 0, die Kamera schaut von vorn darauf. */
import * as THREE from "./three.module.min.js";
export { THREE };
export const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const misch = (a, b, t) => a + (b - a) * t;
/** Aus der Szene nehmen und GPU-Speicher freigeben (gemeinsame Texturen bleiben) */
export function entfernen(k, ob) { k.scene.remove(ob); ob.traverse((m) => { m.geometry?.dispose(); for (const x of [m.material].flat()) x?.dispose(); m.customDepthMaterial?.dispose(); if (m.isInstancedMesh) m.dispose(); }); }
export function zufall(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const FOV = 35;
export function buehne(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 60);

  // Lichtstudio für Spiegelungen in Satin, Gold und Glas
  const st = new THREE.Scene(), box = (w, h, x, y, z, f, s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(f).multiplyScalar(s), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); };
  st.background = new THREE.Color("#8a5240");
  box(9, 5, -6, 8, 6, "#fff3dc", 7); box(3, 12, 10, 1, 4, "#ffe0b8", 4); box(12, 2, 0, -8, 5, "#ff9a6a", 1.6); box(2, 9, -10, -1, 2, "#ffd9e0", 3); box(1.2, 1.2, 2, 4, 10, "#ffffff", 14);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(st, 0.03).texture; pm.dispose(); scene.environmentIntensity = 0.7;

  const licht = new THREE.DirectionalLight("#fff6e4", 2.2); licht.position.set(-5, 8, 13); licht.castShadow = true;
  licht.shadow.mapSize.set(1536, 1536); licht.shadow.radius = 5; licht.shadow.bias = -0.0006; licht.shadow.normalBias = 0.03;
  scene.add(licht, new THREE.HemisphereLight("#fff6e6", "#b0682c", 0.95));

  const k = { THREE, renderer, scene, camera, W: 5, H: 10, R: 6, unten: 0.03 };
  k.groesse = () => {
    const w = innerWidth, h = innerHeight; if (w === k.w && h === k.h) return; k.w = w; k.h = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.position.set(0, 0, k.H / 2 / Math.tan((FOV * Math.PI) / 360)); camera.updateProjectionMatrix();
    k.W = k.H * camera.aspect; k.R = Math.hypot(k.W, k.H) / 2;
    const c = licht.shadow.camera, r = k.R * 1.15; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 1; c.far = 34; c.updateProjectionMatrix();
    k.S = klemm(k.W / 5.4, 0.68, 1.3);
  };
  k.welt = (px, py) => [(px / innerWidth - 0.5) * k.W, (0.5 - py / innerHeight) * k.H];
  k.groesse();
  return k;
}

/* ---------- Texturen (alles selbst gezeichnet) ---------- */
export const KACHEL = 3; // Größe einer Musterkachel in Welt-Einheiten
function leinwand(n, malen) { const c = document.createElement("canvas"); c.width = c.height = n; malen(c.getContext("2d"), n); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function stern(g, x, y, r, zacken, innen) { g.beginPath(); for (let i = 0; i < zacken * 2; i++) { const a = (i * Math.PI) / zacken - Math.PI / 2, q = i % 2 ? r * innen : r; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
function flocke(g, x, y, r, d) { g.save(); g.translate(x, y); g.lineWidth = d; g.lineCap = "round"; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, r); for (const q of [0.45, 0.7]) { const l = r * 0.27 * (1.3 - q); g.moveTo(-l, r * q + l); g.lineTo(0, r * q); g.lineTo(l, r * q + l); } g.stroke(); } g.restore(); }
function muster(g, n, ton, gold) {
  const orte = [[0.25, 0.25, 0.17, 0], [0.75, 0.75, 0.17, 0], [0.75, 0.25, 0.1, 1], [0.25, 0.75, 0.1, 1]];
  for (const [x, y, r, art] of orte) { if (art) { g.fillStyle = gold; stern(g, x * n, y * n, r * n * 0.5, 8, 0.38); } else { g.strokeStyle = ton; flocke(g, x * n, y * n, r * n, n * 0.011); } }
  g.fillStyle = gold; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { g.beginPath(); g.arc((i * n) / 4 + 0.5, (j * n) / 4 + 0.5, n * 0.007, 0, 7); g.fill(); if (!i) { g.beginPath(); g.arc(n, (j * n) / 4, n * 0.007, 0, 7); g.fill(); } if (!j) { g.beginPath(); g.arc((i * n) / 4, n, n * 0.007, 0, 7); g.fill(); } }
}
let T = null;
export function texturen() {
  if (T) return T;
  const farbe = leinwand(1024, (g, n) => { g.fillStyle = "#c90d22"; g.fillRect(0, 0, n, n); muster(g, n, "#e2394a", "#ffcf5a"); });
  farbe.colorSpace = THREE.SRGBColorSpace;
  const stoff = leinwand(1024, (g, n) => { g.fillStyle = "#c00a24"; g.fillRect(0, 0, n, n); muster(g, n, "#d62a40", "#e04a55"); });
  stoff.colorSpace = THREE.SRGBColorSpace;
  const metall = leinwand(1024, (g, n) => { g.fillStyle = "rgb(0,120,0)"; g.fillRect(0, 0, n, n); muster(g, n, "rgb(0,80,0)", "rgb(0,64,235)"); });
  // Knitterfalten: gefaltete Dreieckswellen, nahtlos kachelbar
  const n = 256, r = zufall(7), hoehe = new Float32Array(n * n), wellen = [];
  for (let i = 0; i < 26; i++) { const m = 1 + Math.floor(r() * 5), a = r() * 6.28; wellen.push([Math.round(Math.cos(a) * m), Math.round(Math.sin(a) * m), r(), 1 / (1.2 + m)]); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let u = x / n, v = y / n, h = 0; const wx = u + 0.05 * Math.sin(6.283 * (v * 2 + 0.3)), wy = v + 0.05 * Math.sin(6.283 * (u * 3 + 0.1));
    for (const [a, b, p, g] of wellen) { const t = a * wx + b * wy + p; h += Math.pow(Math.abs((((t % 1) + 1) % 1) * 2 - 1), 1.4) * g; }
    hoehe[y * n + x] = h;
  }
  const d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const q = (a, b) => hoehe[((b + n) % n) * n + ((a + n) % n)], dx = (q(x - 1, y) - q(x + 1, y)) * 9, dy = (q(x, y - 1) - q(x, y + 1)) * 9, l = Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
    d[i] = (dx / l * 0.5 + 0.5) * 255; d[i + 1] = (dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  const knitter = new THREE.DataTexture(d, n, n); knitter.wrapS = knitter.wrapT = THREE.RepeatWrapping; knitter.magFilter = THREE.LinearFilter; knitter.minFilter = THREE.LinearMipmapLinearFilter; knitter.generateMipmaps = true; knitter.anisotropy = 8; knitter.repeat.set(0.61, 0.61); knitter.rotation = 0.6; knitter.needsUpdate = true;
  const band = leinwand(256, (g, m) => { g.fillStyle = "#ffd416"; g.fillRect(0, 0, m, m); for (let i = 0; i < m; i += 4) { g.fillStyle = i % 8 ? "rgba(255,226,120,.35)" : "rgba(196,120,0,.16)"; g.fillRect(0, i, m, 2); } g.fillStyle = "#fff0b0"; g.fillRect(0, 12, m, 7); g.fillRect(0, m - 19, m, 7); g.fillStyle = "rgba(150,80,0,.5)"; g.fillRect(0, 21, m, 3); g.fillRect(0, m - 24, m, 3); });
  band.colorSpace = THREE.SRGBColorSpace;
  return (T = { farbe, stoff, metall, knitter, band });
}

/* ---------- Papierstücke, die sich im Shader rollen ----------
 * Jede Ecke kennt ihre Ruhelage; `maske` (GLSL) schneidet die Form aus, der Rest rollt sich entlang uDir auf. */
const VKOPF = `uniform vec2 uDir; uniform float uFront,uRad,uZ; uniform vec3 uTipp; varying vec2 vRuhe;
vec4 rolle(vec2 p){ float s=dot(p,uDir),a=max(0.,(uFront-s)/uRad); float r=uRad*(1.-min(a*.018,.5)); return vec4(a>0.?uFront-r*sin(a)-s:0., a>0.?uRad-r*cos(a):0., sin(a), cos(a)); }
float delle(vec2 p){ vec2 d=p-uTipp.xy; return -uTipp.z*exp(-dot(d,d)*1.6); }`;
export function papierMaterial(basis, maske, uniforms) {
  const vert = (s) => s.replace("#include <common>", "#include <common>\n" + VKOPF)
    .replace("#include <beginnormal_vertex>", `vec4 rn=rolle(position.xy); vec2 dd=(position.xy-uTipp.xy)*delle(position.xy)*3.2; vec3 objectNormal=normalize(vec3(uDir*rn.z+dd*rn.w,rn.w));`)
    .replace("#include <begin_vertex>", `vRuhe=position.xy; vec4 rp=rolle(position.xy); vec3 transformed=vec3(position.xy+uDir*rp.x, rp.y+uZ+delle(position.xy)*step(0.,-rp.y+.001));`);
  const kopf = `varying vec2 vRuhe; uniform vec2 uDir; float h1(float n){return fract(sin(n*127.1)*43758.5453);} float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f))*2.-1.;}\n` + maske;
  const mat = basis; mat.side = THREE.DoubleSide;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms); s.vertexShader = vert(s.vertexShader);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + kopf).replace("#include <map_fragment>", `#include <map_fragment>\n vec4 mk=maske(vRuhe); if(mk.x<0.) discard; diffuseColor.rgb=farbe(diffuseColor.rgb,mk,gl_FrontFacing);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n metalnessFactor=glanz(metalnessFactor,mk,gl_FrontFacing);`);
  };
  mat.customProgramCacheKey = () => maske;
  const tief = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  tief.onBeforeCompile = (s) => { Object.assign(s.uniforms, uniforms); s.vertexShader = vert(s.vertexShader); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + kopf).replace("#include <map_fragment>", "if(maske(vRuhe).x<0.) discard;"); };
  tief.customProgramCacheKey = () => "t" + maske;
  return { mat, tief };
}
/** Sektor-Gitter: r0…r1 entlang der Richtung, Winkel ±halb */
export function sektor(richtung, halb, r0, r1, nr, nw) {
  const p = [], uv = [], nn = [], idx = [];
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= nw; j++) {
    const r = r0 + ((r1 - r0) * i) / nr, a = ((j / nw) * 2 - 1) * halb, s = r, q = Math.tan(a) * (r - r0 + 0.02), c = Math.cos(richtung), e = Math.sin(richtung), x = s * c - q * e, y = s * e + q * c;
    p.push(x, y, 0); uv.push(x / KACHEL + 0.25, y / KACHEL + 0.25); nn.push(0, 0, 1);
    if (i < nr && j < nw) { const k = i * (nw + 1) + j; idx.push(k, k + nw + 1, k + 1, k + 1, k + nw + 1, k + nw + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(idx); return g;
}

/* ---------- Bänder ---------- */
class Band {
  constructor(mat, nu, nv, wdh = 1) {
    this.nu = nu; this.nv = nv; const g = (this.g = new THREE.BufferGeometry()), uv = [], idx = [];
    this.p = new Float32Array((nu + 1) * (nv + 1) * 3);
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { uv.push((i / nu) * wdh, j / nv); if (i < nu && j < nv) { const k = i * (nv + 1) + j; idx.push(k, k + nv + 1, k + 1, k + 1, k + nv + 1, k + nv + 2); } }
    g.setAttribute("position", new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.o = [0, 0, 0];
  }
  form(fn) { const { nu, nv, p, o } = this; let k = 0; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { fn(i / nu, (j / nv) * 2 - 1, o); p[k++] = o[0]; p[k++] = o[1]; p[k++] = o[2]; } this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); }
}

/** Goldene Schleife samt Kreuzband und Anhänger.
 *  p = 0…1 lockert sie beim Tippen, t = Sekunden seit dem Lösen. */
export function schleife(k, name = "") {
  const { scene, S } = k, tex = texturen(), gr = new THREE.Group(); scene.add(gr);
  const mat = new THREE.MeshPhysicalMaterial({ map: tex.band, side: THREE.DoubleSide, roughness: 0.33, metalness: 0.28, sheen: 0.6, sheenColor: new THREE.Color("#fff0a8"), sheenRoughness: 0.4, emissive: "#d8a000", emissiveIntensity: 0.2 });
  const B = 0.52 * S, kreuz = [];
  // vier halbe Kreuzbänder, von der Mitte zum Rand
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const L = (dx ? k.W : k.H) * 0.5 * 1.25, b = new Band(mat, 90, 4, L / 1.2); scene.add(b.mesh); kreuz.push({ b, dx, dy, L }); }
  const sch = [-1, 1].map((s) => { const b = new Band(mat, 56, 14, 3), e = new Band(mat, 44, 8, 2); gr.add(b.mesh, e.mesh); return { s, b, e }; });
  const knoten = new Band(mat, 30, 8, 1), kern = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), mat); kern.castShadow = true; gr.add(knoten.mesh, kern);
  // Anhänger
  const c = document.createElement("canvas"); c.width = 512; c.height = 288; const g = c.getContext("2d");
  const malen = () => { g.clearRect(0, 0, 512, 288); g.fillStyle = "#fff8e8"; g.beginPath(); g.moveTo(70, 4); g.lineTo(480, 4); g.quadraticCurveTo(508, 4, 508, 32); g.lineTo(508, 256); g.quadraticCurveTo(508, 284, 480, 284); g.lineTo(70, 284); g.lineTo(4, 200); g.lineTo(4, 88); g.closePath(); g.fill(); g.strokeStyle = "#d9a520"; g.lineWidth = 7; g.stroke(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(58, 144, 17, 0, 7); g.fill(); g.globalCompositeOperation = "source-over"; g.beginPath(); g.arc(58, 144, 21, 0, 7); g.stroke(); g.fillStyle = "#a40d20"; g.font = `${name.length > 6 ? 82 : 128}px "Permanent Marker", cursive`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name || "For you", 290, 150); };
  malen(); const at = new THREE.CanvasTexture(c); at.colorSpace = THREE.SRGBColorSpace; at.anisotropy = 8; if (document.fonts) document.fonts.load('78px "Permanent Marker"').then(() => { malen(); at.needsUpdate = true; }).catch(() => {});
  const schild = new THREE.Group(), tafel = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.956), new THREE.MeshStandardMaterial({ map: at, alphaTest: 0.5, roughness: 0.75, side: THREE.DoubleSide }));
  tafel.position.set(0.95, 0, 0); tafel.castShadow = tafel.receiveShadow = true;
  const faden = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), new THREE.MeshStandardMaterial({ color: "#d9a520" })); faden.rotation.z = Math.PI / 2; faden.position.x = 0.02; schild.add(tafel, faden); gr.add(schild);

  gr.scale.setScalar(S);
  let w = 0, wv = 0, sq = 0, sqv = 0; // Federn: Drehung und Quetschen
  const f = {
    tippen(x) { wv += (x > 0 ? -1 : 1) * (2.4 + Math.random() * 2); sqv -= 5; },
    /** t < 0: noch zu */
    frame(dt, zeit, p, t) {
      wv += (-190 * w - 9 * wv) * dt; w += wv * dt; sqv += (-260 * sq - 13 * sqv) * dt; sq += sqv * dt;
      const offen = Math.max(0, t), zug = weich(0, 1.15, offen), gross = (1 - 0.2 * p) * (1 - zug), roll = weich(0.95, 1.7, offen), weg = Math.max(0, offen - 1.15);
      gr.rotation.z = w * 0.6; gr.scale.setScalar(S * (1 + sq * 0.5)); gr.position.z = k.unten + Math.max(-0.05, sq * 0.25);
      const atem = Math.sin(zeit * 1.7) * 0.012;
      for (const { s, b, e } of sch) {
        // Schlaufe: läuft durch den Knoten zurück, bis nichts mehr übrig ist
        const g2 = klemm(gross + (zug > 0 ? 0.06 * Math.sin(offen * 14 + s) * (1 - zug) : 0)), L = 2.05 * g2, H = 0.62 * Math.pow(g2, 0.7) * (1 + atem * 3 + p * 0.12), al = 0.34 + s * w * 0.5 - p * 0.3 + atem, ca = Math.cos(al), sa = Math.sin(al);
        b.mesh.visible = g2 > 0.03;
        if (b.mesh.visible) b.form((u, v, o) => {
          const si = Math.sin(Math.PI * u), x = L * Math.pow(si, 0.82), q = H * Math.sin(2 * Math.PI * u) * (0.75 + 0.25 * si), br = 0.56 * (0.36 + 0.64 * Math.pow(si, 0.7)) * Math.min(1, g2 * 2.5), nah = Math.pow(1 - si, 2.2), pl = Math.cos(v * 9.4 + u) * 0.075 * nah * g2 + 0.05 * v * v * si;
          const n = q + pl, y = br * v; // D, N, W: Achsen der Schlaufe
          o[0] = s * (ca * x - sa * 0.5 * n + sa * y * 0.86); o[1] = sa * x + ca * 0.5 * n - ca * y * 0.86; o[2] = 0.36 + 0.86 * n + 0.5 * y + H * 0.9 * si;
        });
        // Enden: werden länger, während die Schlaufen schrumpfen, und wehen dann davon
        const T0 = 1.75 + p * 0.25 + zug * 1.5, wa = -1.12 + s * w * 0.4 + weg * 0.9, cx = Math.cos(wa), cy = Math.sin(wa), fx = weg * weg * 5.5 + weg * 0.8, fy = -weg * 1.2 + weg * weg * 1.5, unruhe = 0.13 + 0.5 * weich(0, 0.8, weg) + zug * 0.08;
        e.mesh.visible = weg < 1.7;
        if (e.mesh.visible) e.form((u, v, o) => {
          const kerbe = (1 - Math.abs(v)) * 0.34 * weich(0.72, 1, u), x = u * T0 - kerbe, wl = Math.sin(x * 2.5 - zeit * 1.3 - offen * 5 + s) * unruhe * weich(0, 0.9, x), tw = 0.35 * Math.sin(x * 1.7 + s + offen * 3) + weg * 1.6 * u, br = 0.4 * (0.5 + 0.5 * weich(0, 0.7, x)), y = br * v, ct = Math.cos(tw), st = Math.sin(tw);
          o[0] = s * (cx * x - cy * (wl + y * ct) + fx); o[1] = cy * x + cx * (wl + y * ct) + fy; o[2] = Math.max(0.1, 0.46 - x * 0.12 + Math.abs(wl) * 0.7 + 0.12) + y * st * 0.9 + 0.36 * Math.abs(st) + weg * 1.6;
        });
      }
      // Knoten: ein Ring, der sich aufrollt und abfällt
      const wi = Math.max(0.05, 2 * Math.PI * (1 - roll) * 0.98), R = 1.75 / wi, faellt = Math.max(0, offen - 1.35);
      knoten.mesh.visible = faellt < 1.3; kern.visible = roll < 0.4; kern.scale.set(1.05, 0.98, 0.8).multiplyScalar(1 - roll * 2.2); kern.position.z = 0.46;
      if (knoten.mesh.visible) knoten.form((u, v, o) => { const a = (u - 0.5) * wi, pl = Math.cos(v * 11) * 0.02; o[0] = v * 0.31 * (1 - 0.12 * Math.cos(a)); o[1] = (R + pl) * Math.sin(a) - 5 * faellt * faellt; o[2] = 0.74 - R + (R + pl) * Math.cos(a) + faellt * 2.2 + (roll > 0 ? 0.1 * Math.sin(u * 9 + offen * 9) * roll : 0); });
      knoten.mesh.rotation.z = faellt * 2; 
      // Anhänger pendelt, fällt dann herunter
      const ab = Math.max(0, offen - 0.7); schild.visible = ab < 1.5; schild.position.set(0.16 + ab * 0.5, -0.32 - 6 * ab * ab, 1.15 + ab * 2); schild.rotation.set(ab * 2, ab * 1.5, -0.95 - w * 1.5 + 0.035 * Math.sin(zeit * 1.3) - ab * 1.6);
      // Kreuzbänder schnellen eingerollt nach außen
      kreuz.forEach(({ b, dx, dy, L }, i) => {
        const z = Math.max(0, offen - 1.25 - i * 0.07), front = 1.35 * L * Math.pow(klemm(z / 0.95), 1.7); b.mesh.visible = z < 0.96;
        if (b.mesh.visible) b.form((u, v, o) => { const s = u * L; let a = s, h = k.unten + (dy ? 0.045 : 0.015) + 0.012 * (1 - v * v); if (z > 0 && s < front) { const r0 = 0.3 * S, an = (front - s) / r0, r = r0 * (1 + 0.035 * Math.min(an, 25)) * 0.8; a = front - r * Math.sin(an); h += r * (1 - Math.cos(an)); } o[0] = dx * a - dy * v * B; o[1] = dy * a + dx * v * B; o[2] = h; });
      });
    },
    weg() { entfernen(k, gr); at.dispose(); kreuz.forEach((q) => entfernen(k, q.b.mesh)); },
  };
  return f;
}

/* ---------- Konfetti, Schnipsel, Blütenblätter ---------- */
export function schnipsel(k, max = 420) {
  const formen = {
    papier: new THREE.PlaneGeometry(0.2, 0.13, 3, 1), funke: new THREE.CircleGeometry(0.045, 6),
    blatt: (() => { const g = new THREE.PlaneGeometry(0.34, 0.5, 4, 6), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i) / 0.5 + 0.5, x = a.getX(i); a.setX(i, x * Math.sin(Math.PI * Math.pow(y * 0.92 + 0.04, 0.7))); a.setZ(i, x * x * 2.2 + (y - 0.5) * (y - 0.5) * 0.3); } g.computeVertexNormals(); return g; })(),
  };
  const pa = formen.papier.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.abs(pa.getX(i)) * 0.45); formen.papier.computeVertexNormals();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), pv = new THREE.Vector3(), sv = new THREE.Vector3(), farbe = new THREE.Color();
  const topf = {};
  for (const art in formen) { const m = new THREE.InstancedMesh(formen[art], new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: art === "blatt" ? 0.55 : 0.3, metalness: art === "funke" ? 0.2 : 0.25, emissive: art === "funke" ? "#ffb52e" : "#000", emissiveIntensity: 0.8 }), max); m.count = 0; m.frustumCulled = false; m.setColorAt(0, farbe); k.scene.add(m); topf[art] = { m, teile: [] }; }
  return {
    /** o: {art, n, x, y, z, streu, v, vz, g, luft, leben, farben, gr} */
    neu(o) { const t = topf[o.art].teile; for (let i = 0; i < o.n && t.length < max; i++) { const a = Math.random() * 6.283, v = o.v * (0.25 + Math.random()); t.push({ x: (o.x || 0) + (Math.random() - 0.5) * (o.streu || 0), y: (o.y || 0) + (Math.random() - 0.5) * (o.streuY ?? o.streu ?? 0), z: (o.z ?? 0.4) + Math.random() * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.auf || 0), vz: (o.vz || 0) * Math.random(), g: o.g ?? 5, luft: o.luft ?? 1.2, l: 0, L: (o.leben || 3) * (0.6 + Math.random() * 0.6), r: [Math.random() * 6, Math.random() * 6, Math.random() * 6], d: [(Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 6], ph: Math.random() * 6, gr: (o.gr || 1) * (0.6 + Math.random() * 0.8), f: o.farben[Math.floor(Math.random() * o.farben.length)] }); } },
    frame(dt) {
      let n = 0;
      for (const art in topf) {
        const { m, teile } = topf[art]; for (let i = teile.length - 1; i >= 0; i--) { const p = teile[i]; p.l += dt; if (p.l > p.L || p.y < -k.H * 0.75) teile.splice(i, 1); }
        teile.forEach((p, i) => { const b = Math.exp(-p.luft * dt); p.vx = p.vx * b + Math.sin(p.l * 3 + p.ph) * dt * (art === "blatt" ? 2.4 : 1.2); p.vy = p.vy * b - p.g * dt; p.vz *= b; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.min(9, p.z + p.vz * dt); for (let j = 0; j < 3; j++) p.r[j] += p.d[j] * dt; const s = p.gr * Math.min(1, (p.L - p.l) * 3); m4.compose(pv.set(p.x, p.y, p.z), q.setFromEuler(eu.set(...p.r)), sv.setScalar(Math.max(0.001, s))); m.setMatrixAt(i, m4); m.setColorAt(i, farbe.set(p.f)); });
        m.count = teile.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; n += teile.length;
      }
      return n;
    },
    weg() { for (const a in topf) entfernen(k, topf[a].m); },
  };
}
