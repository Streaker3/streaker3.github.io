import { PERSONEN, SPIELE, ANIMATIONEN } from "./personen.js";
import * as ton from "./ton.js";
import { buehne, schleife, schnipsel, weich, klemm } from "./kern.js";
const $ = (s) => document.querySelector(s), body = document.body, BILD = new URL("img/", import.meta.url).href;
const RUHIG = matchMedia("(prefers-reduced-motion: reduce)").matches, KLICKS = RUHIG ? 8 : 36;
const speicher = { lies: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, setz: (k, v) => { try { localStorage.setItem(k, v); } catch {} }, weg: (k) => { try { localStorage.removeItem(k); } catch {} } };
const vereint = { riss: () => import("./riss.js"), seide: () => import("./seide.js"), kristall: () => import("./kristall.js"), bluete: () => import("./bluete.js") };
let k = null, person = null, art = "riss", variante = null, bogen = null, teile = null, zustand = "wahl", klicks = 0, zeig = 0, uhr = -1, zeit = 0, letzter = 0, pause = 0, gezeigt = false, lauf = 0;

/* ---------- Seiten ---------- */
function wer() { let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch {} h = (h || new URLSearchParams(location.search).get("fuer") || "").toLowerCase(); const [p, a] = h.split("-"); return { p: Object.hasOwn(PERSONEN, p) ? p : null, a: ANIMATIONEN.includes(a) ? a : null }; }
function wahl() {
  lauf++; stopp(); zustand = "wahl"; body.className = "wahl"; $("#wahl").hidden = false; $("#spiel").hidden = true; $("#hinweis").hidden = true; $("#zurueck").hidden = $("#ton").hidden = true;
  document.title = "Merry Christmas!"; paketeMalen();
}
/** von: Geschenk auf der Startseite, aus dem heraus der Bildschirm wächst */
async function verpacken(pid, a, von = null) {
  const nr = ++lauf; stopp(); person = pid; art = a || PERSONEN[pid].animation; fuellen(); $("#spiel").hidden = !!von; $("#spiel").inert = true; fortschritt(0); $("#buehne").hidden = false; scrollTo(0, 0);
  $("#glut").style.opacity = von ? 0 : 1; body.className = (von ? "wahl flug " : "zu ") + PERSONEN[pid].spiel; if (!von) $("#wahl").hidden = true;
  zustand = "laedt"; klicks = zeig = 0; uhr = -1; gezeigt = false;
  try { const mod = await vereint[art](); if (nr !== lauf) return; if (!k) k = buehne($("#buehne")); k.groesse(); bauen(mod.default); } catch (e) { console.error(e); body.classList.add("ohne3d"); variante = null; }
  letzter = performance.now(); schleifeLaufen();
  if (von) { await wachsen(von); if (nr !== lauf) return; $("#wahl").hidden = true; $("#spiel").hidden = false; $("#glut").style.opacity = 1; body.className = "zu bereit " + PERSONEN[pid].spiel + (variante ? "" : " ohne3d"); }
  $("#hinweis").hidden = $("#zurueck").hidden = $("#ton").hidden = false; zustand = "zu";
}
/** Das echte 3D-Bild liegt zuerst genau auf der Vorderseite des kleinen Geschenks und wächst dann auf den ganzen Bildschirm. */
async function wachsen(el) {
  const c = $("#buehne"), W = innerWidth, H = innerHeight;
  el.classList.add("dran"); await new Promise((r) => setTimeout(r, RUHIG ? 0 : 340));   // dreht sich erst nach vorne
  if (RUHIG || !variante) { await c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, fill: "backwards" }).finished.catch(() => {}); return; }
  const r = el.querySelector(".vorn").getBoundingClientRect(), q = Math.min(W, H * 0.702), s = r.width / q, dx = r.left + r.width / 2 - W / 2, dy = r.top + r.height / 2 - H / 2;
  const zu = { transform: `translate(${dx}px,${dy}px) scale(${s})`, clipPath: `inset(${(H - q) / 2}px ${(W - q) / 2}px round ${q * 0.03}px)` };
  ton.wisch(0, 0.9, 0.2); c.style.visibility = "visible";
  c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  await c.animate([zu, { ...zu, offset: 0.14 }, { transform: "none", clipPath: "inset(0px 0px round 0px)" }], { duration: 1150, easing: "cubic-bezier(.6,.02,.2,1)" }).finished.catch(() => {});
  c.style.visibility = "";
}
function fortschritt(p) { $("#fort i").style.transform = `scaleX(${p})`; const t = p < 0.3 ? "Tap, tap, tap!" : p < 0.6 ? "Faster!" : p < 0.85 ? "The bow is coming loose …" : "Almost there!", b = $("#hinweis b"); if (b.textContent !== t) b.textContent = t; }
let macher = null;
function bauen(m) { macher = m || macher; variante?.weg(); bogen?.weg(); teile?.weg(); teile = schnipsel(k); variante = macher(k, { teile, ton, blitz }); bogen = schleife(k, PERSONEN[person].name); }
function blitz() { const b = $("#blitz"); b.classList.remove("an"); void b.offsetWidth; b.classList.add("an"); }
function fuellen() {
  const P = PERSONEN[person], S = SPIELE[P.spiel]; $("#gruss").textContent = P.gruss; $("#titel").textContent = S.titel; $("#satz").textContent = S.satz; $("#los").href = S.link; $("#los").textContent = "Play " + S.titel; document.title = P.gruss;
  $("#faecher").replaceChildren(...S.karten.map((n, i) => { const b = new Image(); b.src = `${BILD}${n}.jpg`; b.alt = ""; b.style.setProperty("--i", i - 2); b.style.setProperty("--n", [2, 1, 0, 3, 4][i]); return b; }));
}
function enthuellen(sofort) {
  if (gezeigt) return; gezeigt = true; body.classList.remove("zu"); body.classList.add("offen"); if (sofort) body.classList.add("sofort"); $("#spiel").inert = false; $("#hinweis").hidden = true; if (sofort || RUHIG || !variante) $("#glut").style.opacity = 0;
  // Wer noch weitertippt, soll nicht aus Versehen das Spiel starten
  const kn = $(".knoepfe"), nr = lauf; kn.inert = !sofort; if (!sofort) setTimeout(() => { if (nr === lauf) kn.inert = false; }, 1700);
  if (!sofort) { ton.jubel(); teile?.neu({ art: "funke", n: 60, streu: 2, v: 5, vz: 6, auf: 3, g: 2.5, leben: 2.8, farben: ["#ffd873", "#fff1c0", "#ffb52e"] }); speicher.setz("geschenk-" + person, "1"); }
}
function fertig() { zustand = "fertig"; stopp(); $("#buehne").hidden = true; }
function stopp() { cancelAnimationFrame(schleifeLaufen.id); schleifeLaufen.id = 0; }

/* ---------- Ablauf ---------- */
function tippen(px, py) {
  if (zustand !== "zu") return;
  ton.wecken(); klicks++; pause = 0; const p = klemm(klicks / KLICKS); ton.tippen(p, art);
  if (navigator.vibrate) navigator.vibrate(12);
  if (k && variante) { const [x, y] = k.welt(px, py); variante.tippen(p, x, y); bogen.tippen(x); teile.neu({ art: "funke", n: 7, x, y, streu: 0.2, v: 3, vz: 3, g: 4, leben: 0.8, farben: ["#ffe08a", "#fff6d8"] }); }
  fortschritt(p);
  if (klicks >= KLICKS) { zustand = "auf"; uhr = 0; $("#hinweis").hidden = true; ton.schleife(); const nr = lauf; if (!variante) { ton.riss(0, 0.6); setTimeout(() => { if (nr !== lauf) return; enthuellen(); body.classList.remove("ohne3d"); fertig(); }, 500); } else if (RUHIG) { $("#glut").style.opacity = 0; $("#buehne").classList.add("blende"); setTimeout(() => { $("#buehne").classList.remove("blende"); if (nr !== lauf) return; enthuellen(); fertig(); }, 700); } }
}
export function schritt(dt) {
  if (!variante) return; zeit += dt; const p = klicks / KLICKS;
  if (zustand === "zu") { pause += dt; if (pause > 1.2 && klicks > 0) { klicks = Math.max(0, klicks - dt * 3); fortschritt(klicks / KLICKS); } }
  zeig += (klemm(p) - zeig) * Math.min(1, dt * 9);
  if (zustand === "auf") uhr += dt;
  const t = uhr - (variante.loesen || 1.9); bogen.frame(dt, zeit, zeig, uhr); variante.frame(dt, zeit, zeig, uhr < 0 ? -1 : t);
  const wackel = zustand === "zu" ? Math.max(0, 0.25 - pause) * 0.22 * p : 0; k.camera.position.x = Math.sin(zeit * 71) * wackel; k.camera.position.y = Math.cos(zeit * 83) * wackel;
  if (uhr > 0) { const g = weich(variante.auf - 0.45, variante.auf + 0.75, t); $("#glut").style.opacity = 1 - g; if (g > 0) body.classList.add("klar"); }
  const n = teile.frame(dt); k.renderer.render(k.scene, k.camera); if (!body.classList.contains("bereit")) body.classList.add("bereit");
  if (uhr > 0 && t > variante.auf) enthuellen();
  if (uhr > 0 && t > variante.dauer && !n) fertig();
}
function schleifeLaufen(jetzt) {
  schleifeLaufen.id = requestAnimationFrame(schleifeLaufen); if (window.__hand) return;
  jetzt ||= performance.now(); const dt = Math.min(0.05, Math.max(0.001, (jetzt - letzter) / 1000)); letzter = jetzt; schritt(dt);
}
/* ---------- Bedienung ---------- */
addEventListener("pointerdown", (e) => { if (body.classList.contains("zu") && !e.target.closest("button,a")) { e.preventDefault(); tippen(e.clientX, e.clientY); } });
for (const n of ["pointerup", "touchend", "click"]) addEventListener(n, () => { if (zustand !== "wahl") ton.wecken(); });
addEventListener("keydown", (e) => { if (zustand === "zu" && (e.key === " " || e.key === "Enter") && !e.repeat && !e.target.closest?.("button,a")) { e.preventDefault(); tippen(innerWidth * (0.3 + Math.random() * 0.4), innerHeight * (0.35 + Math.random() * 0.3)); } });
let warte = 0; addEventListener("resize", () => { clearTimeout(warte); warte = setTimeout(() => { if (!k || !variante || zustand !== "zu") return; /* beim Öffnen bleibt das Bild stehen und wird per object-fit eingepasst */ const w = k.W; k.groesse(); if (zustand === "zu" && Math.abs(w - k.W) > 0.05) bauen(); }, 120); });
document.addEventListener("visibilitychange", () => { if (document.hidden) ton.schlafen(); else letzter = performance.now(); });
$("#ton").onclick = () => { ton.setAn(!ton.an); $("#ton").setAttribute("aria-pressed", ton.an); $("#ton").setAttribute("aria-label", ton.an ? "Turn sound off" : "Turn sound on"); };
$("#nochmal").onclick = () => { speicher.weg("geschenk-" + person); verpacken(person, art); };
$("#zurueck").onclick = () => { history.replaceState(null, "", location.pathname + location.search); wahl(); };
addEventListener("pageshow", (e) => { if (e.persisted && zustand === "wahl") paketeMalen(); });
/** Schon ausgepackt: gleich das Spiel zeigen */
function offen(p) {
  lauf++; stopp(); person = p; art = PERSONEN[p].animation; fuellen(); $("#wahl").hidden = true; $("#spiel").hidden = false; $("#buehne").hidden = true; $("#zurueck").hidden = $("#ton").hidden = false;
  body.className = PERSONEN[p].spiel; gezeigt = false; enthuellen(true); zustand = "fertig"; scrollTo(0, 0);
}
function start() {
  const { p, a } = wer(); if (!p) return wahl();
  if (!a && speicher.lies("geschenk-" + p)) return offen(p);
  verpacken(p, a);
}
/* ---------- Startseite: zwei Geschenke im Schnee ---------- */
function paketeMalen() {
  $("#pakete").innerHTML = Object.entries(PERSONEN).map(([id, P]) => {
    const auf = !!speicher.lies("geschenk-" + id), a = P.animation;
    return `<a class="paket ${auf ? "auf" : ""}" href="#${id}" data-p="${id}" aria-label="${auf ? "Open again: " : "Present for "}${P.name}">
      <span class="huepf"><span class="wuerfel">
        <i class="innen"></i>${auf ? `<span class="karten">${[1, 2, 3].map((n) => `<img src="${BILD}${SPIELE[P.spiel].karten[n]}.jpg" alt="">`).join("")}</span>` : ""}
        <i class="hinten"></i><i class="links"></i><i class="rechts"></i>${auf ? "" : `<i class="oben"></i>`}
        <img class="vorn" src="${BILD}paket_${a}${auf ? "_auf" : ""}.jpg" alt="">
      </span></span><span class="schatten"></span><b>${P.name}</b></a>`;
  }).join("");
}
$("#pakete").addEventListener("click", (e) => {
  const el = e.target.closest(".paket"); if (!el || e.metaKey || e.ctrlKey) return;
  e.preventDefault(); if (zustand !== "wahl") return;
  const p = el.dataset.p; ton.wecken(); history.pushState(null, "", "#" + p);
  if (!el.classList.contains("auf")) return void verpacken(p, null, el);
  // offenes Geschenk: hineinzoomen und das Spiel zeigen
  if (RUHIG) return offen(p);
  zustand = "flug"; const nr = ++lauf, r = el.getBoundingClientRect(), w = $("#wahl");
  w.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height * 0.35 + w.scrollTop}px`;
  w.animate([{ transform: "none", opacity: 1 }, { transform: "scale(3.4)", opacity: 0 }], { duration: 480, easing: "cubic-bezier(.6,0,.8,.4)" }).finished.then(() => { if (nr === lauf) { offen(p); $("#spiel").animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "ease-out" }); } }).catch(() => {});
});
addEventListener("hashchange", start); addEventListener("popstate", start); start();
window.__geschenk = { schritt, tippen, get art() { return art; }, get zustand() { return zustand; }, get uhr() { return uhr; }, KLICKS, get k() { return k; }, get bogen() { return bogen; }, get info() { return k?.renderer.info.memory; } };
