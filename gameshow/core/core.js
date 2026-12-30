/* Gemeinsamer Kern fuer Host-Ansicht und Bildschirm. Klassische Skripte, damit alles auch per Doppelklick (file://) laeuft. */
(function(){
const GS=window.GS={games:{},liste:[]};
GS.game=g=>{if(g.inhalt)mitGedaechtnis(g);GS.games[g.id]=g;GS.liste.push(g.id)};

/* ---------- HTML-Helfer ---------- */
GS.esc=t=>String(t??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
GS.mischen=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* Gedaechtnis ueber mehrere Abende: gezeigte Inhalte kommen erst wieder dran, wenn alle anderen durch sind.
   frisch(id,anzahl,name): Nummern gemischt, Ungesehenes zuerst, dann das am laengsten Vergangene. merke(id,namen): als gezeigt ablegen.
   Ein Spiel mit inhalt(s) -> [[id,name],...] merkt sich bei jeder Aktion, was gerade zu sehen ist. */
{const S='gameshow-gesehen',alle=()=>{try{return JSON.parse(localStorage.getItem(S))||{}}catch{return{}}};
GS.merke=(id,namen)=>{if(id!=='schaetz'&&GS.merkAus?.())return;/* in der Proberunde wird nichts abgehakt */try{const a=alle(),n=[].concat(namen).filter(x=>x!=null).map(String);if(!n.length)return;a[id]=[...(a[id]||[]).filter(x=>!n.includes(x)),...n];localStorage.setItem(S,JSON.stringify(a))}catch{}};
GS.gesehen=(id,name)=>(alle()[id]||[]).includes(String(name));GS.frisch=(id,anzahl,name)=>{const g=alle()[id]||[],w=i=>g.indexOf(String(name(i)));return GS.mischen([...Array(anzahl).keys()]).map(i=>[w(i),i]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])}}
const mitGedaechtnis=g=>{const m=s=>{for(const[id,n]of g.inhalt(s)||[])GS.merke(id,n)};for(const[k,f]of Object.entries(g.actions||{}))g.actions[k]=(s,...x)=>{m(s);const r=f(s,...x);m(s);return r}};
GS.knall=(farbe='var(--papier)',zacken=16)=>{let p='';for(let i=0;i<zacken*2;i++){const w=i*Math.PI/zacken,r=i%2?37+((i*7)%5):49-((i*5)%7);p+=(50+Math.cos(w)*r).toFixed(1)+','+(50+Math.sin(w)*r).toFixed(1)+' '}
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="${p}" fill="${farbe}" stroke="#1d1238" stroke-width="7" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`};
GS.cover=(g,fuss)=>`<div class="cover duo-${g.duo}"><div class="icon">${g.icon}</div><div class="fuss" style="--lang:${Math.max(...g.title.split(' ').map(w=>w.length))}">${fuss??GS.esc(g.title)}</div></div>`;

/* Lange Namen: Schriftgroesse in rem, bei der alle Texte zusammen in "platz" rem passen, hoechstens max. Kurze Namen behalten max. */
let messer;GS.breit=(t,f)=>{messer??=document.createElement('canvas').getContext('2d');messer.font='800 100px '+(f||getComputedStyle(document.documentElement).getPropertyValue('--titel'));t=String(t??'');return messer.measureText(f?t:t.toUpperCase()).width/100+t.length*.005};
GS.passt=(max,platz,...texte)=>+Math.min(max,platz/Math.max(.1,texte.reduce((s,t)=>s+GS.breit(t),0))).toFixed(2);
GS.schildPasst=(c,i,max,platz,...namen)=>c.schild(i).replace('class="schild',`style="font-size:${GS.passt(max,platz,...namen)}rem" class="schild`);

/* ---------- Rasterpunkte ---------- */
const DUNKEL={tomate:'#8e1230',mango:'#b83a00',limette:'#26691a',minze:'#005a64',himmel:'#1b2fa8',traube:'#3b159c',kaugummi:'#a3106f'};
GS.duos=Object.keys(DUNKEL);
{let css='';for(const d of GS.duos){let c='';for(let y=0,z=0;y<=180;y+=4.5,z++)for(let x=(z%2)*4.5;x<=320;x+=9){const t=(x/320+y/180)/2,r=(t-.34)*6.2;if(r>.35)c+=`M${(x-r).toFixed(1)} ${y}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2*r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 -${(2*r).toFixed(1)} 0`}
  css+=`.duo-${d}{--raster:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 180' preserveAspectRatio='xMaxYMax slice'><path fill='${DUNKEL[d]}' d='${c}'/></svg>`)}")}`}
 const s=document.createElement('style');s.textContent=css;document.head.append(s)}

/* ---------- Morph: aendert nur, was sich geaendert hat, damit Animationen nicht neu starten ---------- */
GS.morph=(el,html)=>{const t=document.createElement('template');t.innerHTML=html;kinder(el,t.content)};
function kinder(alt,neu){const n=[...neu.childNodes];n.forEach((k,i)=>{const a=alt.childNodes[i];
  if(!a)return alt.append(k);
  if(a.nodeType!==k.nodeType||a.nodeName!==k.nodeName||(a.nodeType===1&&a.dataset.key!==k.dataset.key))return a.replaceWith(k);
  if(a.nodeType!==1){if(a.data!==k.data)a.data=k.data;return}
  if('frei' in a.dataset)return;
  for(const x of [...a.attributes])if(!k.hasAttribute(x.name))a.removeAttribute(x.name);
  for(const x of k.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value);
  if('uhr' in a.dataset||'balken' in a.dataset||'bis' in a.dataset)return;
  if(a.nodeName==='INPUT'){if(a!==document.activeElement&&a.value!==(k.getAttribute('value')??''))a.value=k.getAttribute('value')??'';return}
  kinder(a,k)});
  while(alt.childNodes.length>n.length)alt.lastChild.remove()}

/* ---------- Uhr ---------- */
GS.rest=t=>!t?0:t.laeuft?Math.max(0,t.ende-Date.now()):t.rest;
let uhrT=null;GS.setzeUhr=t=>uhrT=t;
(function bild(){const r=GS.rest(uhrT);
  document.querySelectorAll('[data-uhr]').forEach(e=>{const s=Math.ceil(r/1000),x=s>=100?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):String(s);if(e.textContent!==x)e.textContent=x;e.classList.toggle('lang',s>=100);e.classList.toggle('knapp',!!uhrT&&r<=5000)});
  document.querySelectorAll('[data-balken]').forEach(e=>{if(!e.firstChild)e.append(document.createElement('i'));e.firstChild.style.transform=`scaleX(${uhrT?r/uhrT.dauer:0})`});
  /* Fuenf Sekunden nach dem Buzzern */document.querySelectorAll('[data-bis]').forEach(e=>{const x=String(Math.max(0,Math.ceil((+e.dataset.bis-Date.now())/1000)));if(e.textContent!==x)e.textContent=x});
  requestAnimationFrame(bild)})();

/* ---------- Kontext, den jedes Spiel bekommt ---------- */
GS.kontext=ev=>({teams:ev.teams,ueben:ev.phase==='ueben',pausiert:!!ev.pause||!!ev.schaetz,seite_:ev.seite||null,/* laeuft gerade ein Buzzer? */gebuzzert:!!ev.buzz,look:ev.look?.[ev.game.id]||'wand',punkte:ev.game.punkte,ziel:GS.ziel(ev.game.id),nr:ev.nr,
  zeit:Math.ceil(GS.rest(ev.game.timer)/1000),laeuft:!!ev.game.timer?.laeuft,hatUhr:!!ev.game.timer,rest:GS.rest(ev.game.timer),dauer:ev.game.timer?.dauer||0,
  uhr:(k='')=>`<div class="uhr ${k}" data-uhr></div>`,balken:()=>`<div class="balken" data-balken></div>`,
  schild:i=>`<span class="schild ${i?'tb':'ta'}">${GS.esc(ev.teams[i].name)}</span>`,
  handy:(i,j)=>!!ev.handys?.[i+'-'+j],name:i=>GS.esc(ev.teams[i].name),spieler:(i,j)=>GS.esc(ev.teams[i].spieler[j]?.trim()||'Spieler '+(j+1))});
/* fn(s,c) nach ms ausfuehren, aber nur, wenn seitdem nichts anderes passiert ist (Weiter, Rueckgaengig). c.lade = der Bildschirm laedt nach einer Webseite erst die Show neu: Dann zaehlt ms ab dem Moment, in dem das Bild dort losgeht */
GS.nachher=(s,c,ms,fn)=>{const l=s.lauf=Date.now(),los=()=>setTimeout(()=>c.spaeter((s,c)=>{if(s.lauf===l)fn(s,c)}),ms);c.lade?GS.nachTV(los,c.lade):los()};
/* Wartet auf die Meldung vom Bildschirm (gsLos, siehe core/tafel.js), hoechstens aber max ms */
let offenTV=[];GS.nachTV=(fn,max)=>{const x={fn:()=>{clearTimeout(x.t);offenTV=offenTV.filter(y=>y!==x);fn()}};x.t=setTimeout(x.fn,max);offenTV.push(x)};GS.tvLos=()=>[...offenTV].forEach(x=>x.fn());
GS.teamHandy=(c,i)=>c.handy(i,0)||c.handy(i,1);GS.irgendeinHandy=c=>GS.teamHandy(c,0)||GS.teamHandy(c,1);
GS.ziel=id=>{const b=GS.games[id].bestOf;return b?Math.ceil(b/2):null};

/* ---------- Ton: fertige Klaenge aus ton/klaenge.js (gerendert von dev/show-ton.mjs), laufen im Host-Fenster ---------- */
let ac;const A=()=>{ac??=new AudioContext();if(ac.state==='suspended')ac.resume();return ac};GS.audio=A;
/* GS.ton(name, Sekunden ab jetzt, Lautstaerke). Namen: treffer richtig falsch tick plopp wusch gong alarm fanfare trommel, fuer Enthuellungen grollen sog schlag knall */
/* Punkte des Abends: Spiel n zaehlt n Punkte, dazu die Korrektur von Hand. sieger null = gespielt, aber ohne Wertung */
GS.stand=ev=>{const p=[0,0],k=ev.korrektur||[0,0];ev.ergebnisse.forEach((r,i)=>{if(r.sieger===0||r.sieger===1)p[r.sieger]+=i+1});return p.map((x,i)=>Math.max(0,x+(k[i]||0)))};
/* Platz des laufenden oder naechsten Spiels ab 0. Wird ein Spiel wiederholt, behaelt es seinen alten Platz (ev.game.platz) */
GS.platz=ev=>ev.game?.platz??ev.ergebnisse.length;
/* Ergebnis, das gerade gefeiert wird: {r, n} */
GS.zuletzt=ev=>{const i=ev.ergebnisPlatz??ev.ergebnisse.length-1;return{r:ev.ergebnisse[i],n:i+1}};
/* Spielphase oder Proberunde: ueberall, wo die Oberflaeche des Spiels zu sehen ist */
GS.imSpiel=ev=>!!ev.game&&(ev.phase==='spiel'||ev.phase==='ueben');
/* Stand des Abends: mb = wer mit dem naechsten Spiel uneinholbar wuerde, sieger = wer es schon ist (sonst -1) */
/* Weiterspielen nach dem Finale (ev.endlos): Spiel 8 zaehlt 8, Spiel 9 zaehlt 9 und so weiter, kein Matchball, kein Ende. Sind alle Spiele durch, stehen alle ausser dem letzten wieder zur Wahl (ev.rundeAb) */
GS.weg=ev=>ev.ergebnisse.slice(ev.rundeAb||0).map(r=>r.id);
/* Plaetze fuer die Uebersicht: [{id,i,r}], r = Ergebnis oder null. Endlos nur die letzten sechs und das naechste */
GS.plaetze=ev=>{const n=ev.ergebnisse.length;if(!ev.endlos)return ev.auswahl.map((id,i)=>({id,i,r:ev.ergebnisse.find(x=>x.id===id)||null}));return[...ev.ergebnisse.map((r,i)=>({id:r.id,i,r})),{id:ev.auswahl[n]||ev.pool[0],i:n,r:null}].slice(-7)};
GS.lage=ev=>{const p=GS.stand(ev),l=ev.ergebnisse.length,wieder=ev.game?.platz!=null,n=GS.platz(ev)+1,g=ev.auswahl.length;if(ev.endlos)return{p,mb:[],sieger:-1};/* Wiederholung: das alte Ergebnis steht auf dem Spiel und zaehlt hier nicht mit */const alt=wieder&&ev.ergebnisse[ev.game.platz]?.sieger;if(alt===0||alt===1)p[alt]=Math.max(0,p[alt]-n);let rest=0;for(let k=l+(wieder?1:2);k<=g;k++)rest+=k;const jetzt=wieder||n<=g?n:0;return{p,mb:[0,1].filter(i=>jetzt&&p[i]<=p[1-i]+n+rest&&p[i]+n>p[1-i]+rest),sieger:[0,1].findIndex(i=>p[i]>p[1-i]+jetzt+rest)}};
/* Spielwahl: Das Team, das zuletzt gewonnen hat, sucht das naechste Spiel aus. ev.pool = was heute zur Wahl steht, ev.auswahl gibt nur noch die Zahl der Spiele (und die gespielten) vor.
   Liefert null (Reihenfolge steht fest oder der Abend ist durch) oder {team: 0|1|-1 = der Host, spiele, fest: Spiel steht schon fest, cur: gerade angetippt, zu: eingeloggt} */
GS.wahl=ev=>{const n=ev.ergebnisse.length;if(ev.wahlArt==='plan'||!ev.pool||n>=ev.auswahl.length)return null;const spiele=ev.pool.filter(id=>GS.games[id]&&!GS.weg(ev).includes(id)),erstes=!n&&spiele.find(id=>GS.games[id].immerErstes)||(spiele.length===1?spiele[0]:null),r=[...ev.ergebnisse].reverse().find(r=>r.sieger===0||r.sieger===1),w=ev.wahl?.nr===n&&spiele.includes(ev.wahl.cur)?ev.wahl:{};return{n,team:r&&!erstes?r.sieger:-1,spiele,fest:erstes,cur:erstes||w.cur||null,zu:!!erstes||!!w.zu}};
GS.ton=(n,t=0,v=1,ab=0)=>{try{return window.KLANG?.spiel(A(),n,{t,ab,v:n==='trommel'?1:v})}catch(e){console.warn(e)}};
/* Mehrere Toene nach Drehbuch: [[Name,Sekunde,Lautstaerke],…]. Wird abgebrochen, sobald das Spiel weitergeht (core/host.js, fertig) */
GS.folge=null;GS.tonFolge=(L,max)=>{GS.folgeAus();const F=GS.folge={k:[]},los=()=>{if(!F.aus)F.k=L.map(([n,t=0,v=1])=>GS.ton(n,t,v)).filter(Boolean)};max?GS.nachTV(los,max):los()};GS.folgeAus=()=>{const F=GS.folge;if(!F)return;F.aus=true;F.k.forEach(k=>GS.stille(k,.25));GS.folge=null};
GS.stille=(k,sek=.4)=>{if(!k)return;const t=ac.currentTime;k.g.gain.cancelScheduledValues(t);k.g.gain.setValueAtTime(k.g.gain.value,t);k.g.gain.linearRampToValueAtTime(0,t+sek);try{k.q.stop(t+sek+.05)}catch{}};

/* ---------- Proberunde (Aufbau: dev/SPIEL-API.md) ---------- */
const UEB={sagen:['Wir spielen eine Runde zur Probe. Sie zählt nicht.','Fragt jetzt alles, was unklar ist. Gleich geht es bei 0 zu 0 los.'],kann:{ok:'hat es verstanden'}};
/* Hat ein Spiel Aufgaben, die man nur einmal sehen darf, aber keine eigene Probe, gibt es keine */
GS.probeVon=id=>{const g=GS.games[id];return g.ueben||(g.inhalt?null:UEB)};
GS.probeStand=(id,c)=>{const g=GS.games[id];return{...g.init(),...(GS.probeVon(id)?.init?.(c)||{}),ueben:true}};

/* ---------- Schaetzfragen: wer faengt an, Gleichstand, Stechen. [Frage, Zahl, Einheit] ---------- */
GS.schaetzfragen=[['Wie viele Minuten hat eine Woche?',10080,'Minuten'],['Wie viele Sekunden hat ein Tag?',86400,'Sekunden'],['Wie viel ergibt 1 + 2 + 3 und so weiter bis 200?',20100,''],['Wie viele Knochen hat ein erwachsener Mensch?',206,'Knochen'],['Wie viele Tasten hat ein normales Klavier?',88,'Tasten'],['Wie viele Stufen hat der Eiffelturm bis ganz nach oben?',1665,'Stufen'],['Wie hoch ist der Berliner Fernsehturm?',368,'Meter'],['Wie lang ist der Rhein?',1233,'Kilometer'],['Wie hoch ist die Zugspitze?',2962,'Meter'],['Wie viele Meter läuft man bei einem Marathon?',42195,'Meter'],['Wie weit ist der Mond im Schnitt weg?',384400,'Kilometer'],['Wie viele Kilometer schafft Licht in einer Sekunde?',299792,'Kilometer'],['Wie groß ist der Durchmesser der Erde?',12742,'Kilometer'],['Wie lang ist der Äquator?',40075,'Kilometer'],['Wie hoch ist der Mount Everest?',8849,'Meter'],['Wie lang war die Titanic?',269,'Meter'],['Wie viele Minuten dauert der Film „Titanic“?',194,'Minuten'],['Wie viele Folgen hat „Friends“?',236,'Folgen'],['Wie viele Folgen hat „How I Met Your Mother“?',208,'Folgen'],['Wie viele Folgen hat „The Big Bang Theory“?',279,'Folgen'],['Wie hoch ist der Burj Khalifa?',828,'Meter'],['Wie viele Tage stand die Berliner Mauer, vom Bau bis zum Mauerfall?',10315,'Tage'],['Wie hoch ist der Kölner Dom?',157,'Meter'],['Wie viele Stufen führen auf den Südturm des Kölner Doms?',533,'Stufen'],['Wie viele afrikanische Staaten sind in der UNO?',54,'Länder'],['Wie viele Mitgliedsstaaten hat die UNO?',193,'Staaten'],['Wie viele Liter passen in ein Olympiabecken (50 × 25 × 2 Meter)?',2500000,'Liter'],['Wie viele Sekunden dauert „Bohemian Rhapsody“?',355,'Sekunden'],['Wie viele Stunden hat ein Jahr mit 365 Tagen?',8760,'Stunden'],['Wie groß ist der Bodensee?',536,'Quadratkilometer'],['Wie viele Meter ist die Golden Gate Bridge insgesamt lang?',2737,'Meter'],['Auf wie viele Arten kann man sechs gleiche Legosteine (2 × 4) zusammenstecken?',915103765,'Arten'],['Wie viele Minuten dauern alle Spiele einer Bundesligasaison ohne Nachspielzeit?',27540,'Minuten'],['Wie viele Wochen hat man an seinem 30. Geburtstag gelebt?',1565,'Wochen']];
/* Welche 3D-Seite gerade dran ist. Hakt eine beim Laden, laeuft nur sie als einfaches Bild (ev.hakt), die naechste wieder in 3D. ev.flach = das Geraet kann gar kein 3D */
GS.filmId=ev=>ev.phase+(ev.phase==='intro'?ev.introStart:ev.phase==='matchball'?ev.mbStart:ev.phase==='finale'?ev.finaleStart:ev.phase==='werbung'?ev.werbung?.start:ev.vorspannStart||'');
GS.flach=ev=>ev.enthuellung==='flach'||!!ev.flach||!!ev.hakt&&ev.hakt===GS.filmId(ev);
GS.zahl=x=>{const n=parseFloat(String(x??'').replace(/[.\s]/g,'').replace(',','.'));return isFinite(n)?n:null};
GS.punkte1000=n=>Number(n).toLocaleString('de-DE');
/* 0 oder 1 = naeher dran, -1 = gleich nah, null = es fehlt noch etwas */
GS.naeher=(z,a,b)=>{a=GS.zahl(a);b=GS.zahl(b);if(a===null||b===null)return null;const d=Math.abs(a-z)-Math.abs(b-z);return d<0?0:d>0?1:-1};

/* ---------- Intro-Zeitplan (ms), von Bild und Ton gemeinsam genutzt ---------- */
GS.intro={wuerfe:(()=>{const a=[];let t=1700,s=430;while(t<5200){a.push(t);t+=s;s=Math.max(75,s*.84)}return a})(),knall:5500,buchstabe:75,ende:7600};
})();
