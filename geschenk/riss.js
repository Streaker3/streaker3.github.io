/* Variante 1 – Papier-Riss: gezackte Risse laufen von der Schleife zum Rand, jeder Streifen rollt sich auf und reißt ab. */
import { THREE, entfernen, klemm, weich, misch, zufall, texturen, papierMaterial, sektor } from "./kern.js";
const MASKE = `uniform vec2 uA,uS,uEll; uniform float uGap;
float zack(float r,float s){ return (n1(r*1.25+s*17.)*.36+n1(r*4.3+s*31.)*.12+n1(r*21.+s*53.)*.022)*clamp(r*.5,0.,1.); }
vec4 maske(vec2 p){
  vec2 a=vec2(cos(uA.x),sin(uA.x)),b=vec2(cos(uA.y),sin(uA.y)); float ra=dot(p,a),rb=dot(p,b);
  float da=dot(p,vec2(-a.y,a.x))-zack(ra,uS.x), db=-(dot(p,vec2(-b.y,b.x))-zack(rb,uS.y));
  float oa=smoothstep(.1,-1.5,ra-uEll.x), ob=smoothstep(.1,-1.5,rb-uEll.y);
  da+=.006-uGap*oa; db+=.006-uGap*ob;
  float fa=oa>.001?(.075+.05*n1(ra*9.+uS.x*7.)+.02*n1(ra*41.))*min(1.,oa*6.):0., fb=ob>.001?(.022+.018*n1(rb*13.+uS.y*3.))*min(1.,ob*6.):0.;
  float w=max(step(da,fa),step(db,fb)); return vec4(min(da,db),w,p.x,p.y); }
vec3 farbe(vec3 c,vec4 m,bool vorn){ vec3 faser=vec3(.97,.93,.88)*(.93+.07*n1(m.z*60.+m.w*47.)); return vorn?mix(c,faser,m.y):vec3(.93,.86,.78); }
float glanz(float g,vec4 m,bool vorn){ return vorn?g*(1.-m.y):0.; }`;
export default function (k, api) {
  k.unten = 0.03;
  const r = zufall(11), tex = texturen(), N = k.W > k.H ? 13 : 9, w = [], ell = [], R = k.R * 1.12;
  for (let i = 0; i < N; i++) { w.push(((i + (r() - 0.5) * 0.5) / N) * Math.PI * 2 + 0.3); ell.push(0.75 + r() * 0.5); }
  const uTipp = { value: new THREE.Vector3() }, uGap = { value: 0 }, stuecke = [], knitter = new THREE.Vector2(0.2, 0.2);
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, a = w[i], b = w[j] + (j ? 0 : Math.PI * 2), m = (a + b) / 2, h = (b - a) / 2;
    const u = { uDir: { value: new THREE.Vector2(Math.cos(m), Math.sin(m)) }, uFront: { value: -1 }, uRad: { value: 0.3 + r() * 0.16 }, uZ: { value: 0 }, uTipp, uGap, uA: { value: new THREE.Vector2(a, b) }, uS: { value: new THREE.Vector2(i + 1, j + 1) }, uEll: { value: new THREE.Vector2() } };
    const basis = new THREE.MeshStandardMaterial({ map: tex.farbe, metalnessMap: tex.metall, roughnessMap: tex.metall, metalness: 1, roughness: 1, normalMap: tex.knitter, normalScale: knitter });
    const { mat, tief } = papierMaterial(basis, MASKE, u), mesh = new THREE.Mesh(sektor(m, Math.min(1.35, h + 0.32), -0.02, R, 90, 18), mat);
    // die Gitterspitze liegt knapp hinter der Mitte, damit auch gezackte Ränder Platz haben
    mesh.customDepthMaterial = tief; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; k.scene.add(mesh);
    const c = Math.abs(Math.cos(m)), s = Math.abs(Math.sin(m)), rand = Math.min(k.W / 2 / Math.max(c, 0.01), k.H / 2 / Math.max(s, 0.01));
    stuecke.push({ mesh, u, i, j, m, rand, start: ((i * 5) % N) / N * 1.15, dreh: (r() - 0.5) * 1.6, laut: false });
  }
  let delle = 0;
  return {
    auf: 1.0, dauer: 3.7,
    tippen(p, x, y) { uTipp.value.set(x, y, 0); delle = 1; if (p > 0.3) api.teile.neu({ art: "papier", n: 3, x: x * 0.3, y: y * 0.3, streu: 1, v: 2.5, vz: 3, auf: 2, g: 9, leben: 1.6, farben: ["#d4122a", "#f6ead8"] }); },
    frame(dt, zeit, p, t) {
      delle *= Math.exp(-9 * dt); uTipp.value.z = delle * 0.3;
      const kn = 0.18 + p * 0.75; knitter.set(kn, kn);
      const lauf = t > 0 ? weich(-0.35, 0.5, t) : 0; uGap.value = p * p * 0.07 + lauf * 0.1;
      const grund = Math.pow(p, 1.5) * 2.7 + lauf * (R + 2);
      for (const q of stuecke) {
        q.u.uEll.value.set(grund * ell[q.i], grund * ell[q.j]).subScalar(p > 0 ? 0 : 1);
        const z = Math.max(0, t - q.start), e = klemm(z / 1.3), ziel = q.rand + 1.1;
        q.u.uFront.value = misch(-0.05 + p * 0.45 + delle * 0.1, ziel, e * e * (1.6 - 0.6 * e)) ;
        if (z > 0 && !q.laut) { q.laut = true; api.ton.riss(0, 0.45); api.teile.neu({ art: "papier", n: 9, x: Math.cos(q.m) * 1.3, y: Math.sin(q.m) * 1.3, streu: 1.2, v: 4, vz: 6, auf: 2.5, g: 7, leben: 2.6, gr: 1.2, farben: ["#d4122a", "#b00a20", "#f6ead8"] }); }
        // abgerissen: der Streifen fliegt als Rolle davon
        const f = Math.max(0, z - 1.02), c = Math.cos(q.m), s = Math.sin(q.m); q.mesh.position.set(c * f * f * 6, s * f * f * 6 - f * f * 1.5, f * 2.2); q.mesh.rotation.z = q.dreh * f * f; q.mesh.visible = f < 1.25;
      }
    },
    weg() { stuecke.forEach((q) => entfernen(k, q.mesh)); },
  };
}
