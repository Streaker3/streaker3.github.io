/* Variante 4 – Blüte: drei Lagen Papierblätter mit Goldrand biegen sich nacheinander auf, dann regnet es Blütenblätter. */
import { THREE, entfernen, klemm, weich, zufall, texturen, papierMaterial, sektor } from "./kern.js";
const MASKE = `uniform float uBreit,uLage; uniform vec3 uTon,uInnen;
vec4 maske(vec2 p){ float s=dot(p,uDir)+.34,q=dot(p,vec2(-uDir.y,uDir.x)); float hw=uBreit*pow(max(s,0.),.88); return vec4((hw-abs(q))*.8,q/max(hw,.001),s,hw); }
float rand1(float d,float a,float b){ return smoothstep(a-.008,a+.008,d)*(1.-smoothstep(b-.008,b+.008,d)); }
float gold(vec4 m){ return max(1.-smoothstep(.045,.06,m.x),rand1(m.x,.1,.118)); }
float ader(vec4 m){ float v=abs(m.y); float k=abs(fract(m.z*1.7-v*v*1.5-v*.9)-.5); return (1.-smoothstep(.0,.05,k*.5))*smoothstep(.92,.7,v)*.55+(1.-smoothstep(.0,.018,v*m.w))*.8; }
vec3 farbe(vec3 c,vec4 m,bool vorn){ vec3 t=vorn?uTon*(.72+.42*smoothstep(0.,.9,1.-abs(m.y))):uInnen*(.8+.2*(1.-abs(m.y))); t=mix(t,vorn?t*1.45+.02:t*.82,ader(m)*.55); return mix(t,vec3(1.,.63,.13),gold(m)); }
float glanz(float g,vec4 m,bool vorn){ return gold(m)*.92; }`;
export default function (k, api) {
  k.unten = 0.21;
  const tex = texturen(), n = k.W > k.H ? 9 : 7, R = k.R * 1.12, uTipp = { value: new THREE.Vector3() }, bl = [], rr = zufall(4);
  const ton = ["#d30c26", "#a90a22", "#7d0a22"], innen = ["#ff8c86", "#ffb4a2", "#ffd9b0"], kn = new THREE.Vector2(0.1, 0.1);
  for (let l = 0; l < 3; l++) for (let i = 0; i < n; i++) {
    const m = ((i + l * 0.5) / n) * Math.PI * 2 + Math.PI / 2 + l * 0.05, tan = Math.tan(Math.PI / n);
    const u = { uDir: { value: new THREE.Vector2(Math.cos(m), Math.sin(m)) }, uFront: { value: -1 }, uRad: { value: 2 }, uZ: { value: (2 - l) * 0.055 + (n - 1 - i) * 0.0055 }, uTipp, uBreit: { value: tan * 1.62 }, uLage: { value: l }, uTon: { value: new THREE.Color(ton[l]) }, uInnen: { value: new THREE.Color(innen[l]) } };
    const { mat, tief } = papierMaterial(new THREE.MeshStandardMaterial({ map: tex.farbe, metalnessMap: tex.metall, metalness: 1, roughness: 0.42, normalMap: tex.knitter, normalScale: kn }), MASKE, u);
    const mesh = new THREE.Mesh(sektor(m, Math.atan(tan * 1.62 * 1.28), -0.35, R, 60, 14), mat); mesh.customDepthMaterial = tief; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; k.scene.add(mesh);
    bl.push({ mesh, u, l, m, start: l * 0.75 + (i / n) * 0.62, ph: rr() * 6, laut: false });
  }
  let delle = 0, regen = 0;
  return {
    auf: 2.55, dauer: 4.6,
    tippen(p, x, y) { uTipp.value.set(x, y, 0); delle = 1; if (p > 0.25) api.teile.neu({ art: "blatt", n: 2, x: x * 0.4, y: y * 0.4, streu: 1, v: 1.5, vz: 2, auf: 1.5, g: 2, leben: 2.5, gr: 0.7, farben: ["#ff9b92", "#e0203a"] }); },
    frame(dt, zeit, p, t) {
      delle *= Math.exp(-8 * dt); uTipp.value.z = delle * 0.12; const kk = 0.08 + p * 0.22; kn.set(kk, kk);
      for (const b of bl) {
        const z = Math.max(0, t - b.start), e = klemm(z / 1.75), s = e * e * (3 - 2 * e);
        // erst hebt sich die Spitze, dann biegt sich das ganze Blatt nach außen
        const heben = b.l === 0 ? p * 0.75 + delle * 0.25 + p * 0.12 * Math.sin(zeit * 2.2 + b.ph) : 0;
        b.u.uFront.value = -0.34 + heben * (t > 0 ? 1 - weich(0, 0.5, z) : 1) + s * (R + 1.4); b.u.uRad.value = 0.95 + 1.1 * s;
        const f = Math.max(0, z - 1.15); b.mesh.position.set(Math.cos(b.m) * f * f * 3.6, Math.sin(b.m) * f * f * 3.6, f * 0.6); b.mesh.visible = f < 1.5;
        if (z > 0 && !b.laut) { b.laut = true; api.ton.falten(0); if (!(b.l % 1) && Math.random() < 0.4) api.ton.wisch(0, 0.7, 0.07); }
      }
      if (t > 1.1 && t < 3.3) { regen += dt * 52; const a = Math.floor(regen); regen -= a; if (a) api.teile.neu({ art: "blatt", n: a, y: k.H * 0.56, streu: k.W * 1.1, streuY: 0.5, z: 1, v: 0.5, vz: 1.5, g: 3, luft: 0.8, leben: 3.4, farben: ["#ff9b92", "#ffc4b0", "#e0203a", "#b80f2a", "#ffd9a0"] }); }
    },
    weg() { bl.forEach((q) => entfernen(k, q.mesh)); },
  };
}
