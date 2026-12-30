(function(){
/* [Titel, Ansage, Sekunden, optional Rollen: [Name, Aufgabe auf dem Bildschirm, Aufgabe auf dem Handy] x2] */
const E=[
['Falsche Hand','Nur noch mit links bauen. Linkshänder nehmen rechts.',25],
['Funkstille','Kein Wort mehr. Zeigen und verzweifelt gucken ist erlaubt.',30],
['Kopf und Hand','',30,['Kopf','redet, fasst nichts an','Nur reden. Nichts anfassen.'],['Hand','baut und schweigt','Nur bauen. Kein Wort sagen.']],
['Händchen halten','Haltet euch an einer Hand fest. Mit den anderen beiden baut ihr weiter.',30],
['Blindflug','',25,['Blind','Augen zu, baut','Augen zu und bauen.'],['Lotse','sagt an, fasst nichts an','Nur ansagen. Nichts anfassen.']],
['Baustopp','Hände hoch! Nichts anfassen, nur hoffen.',12],
['Feine Gesellschaft','Ihr siezt euch und spreizt beim Bauen den kleinen Finger ab.',30],
['Flamingos','Alle bauen auf einem Bein. Wechseln ist erlaubt.',20],
['Singpflicht','Einer von euch muss immer singen. Abwechseln ist erlaubt.',25],
['Geheimsache','Ab jetzt wird nur noch geflüstert.',30],
['Krabbenscheren','Ihr greift nur noch mit Daumen und kleinem Finger.',25],
['Halbe Kraft','Jeder hat eine Hand auf dem Rücken.',30],
['Klebeverbot','Klebeband weglegen. Jetzt wird nur noch gesteckt.',30],
['Verbotene Wörter','Keiner sagt Ja, Nein oder Nicht. Wer es tut, klatscht fünfmal.',30],
['Fragestunde','Ihr dürft nur noch in Fragen reden. Verstanden?',30],
['Süßholz raspeln','Erst sagt jeder dem anderen etwas Nettes. Dann wird weitergebaut.',15],
['Lieferung','Jedes Team bekommt vom Host zwei Spaghetti extra.',12],
['Live-Kommentar','Kommentiert laut alles, was ihr tut. Wie beim Fußball.',25],
['Immer im Wechsel','Ein Handgriff du, ein Handgriff ich. Nie zweimal dieselbe Person.',30],
['Chefsache','',30,['Chef','entscheidet alles','Du entscheidest alles.'],['Azubi','baut, sagt nur „Jawohl, Chef“','Du baust. Sag nur „Jawohl, Chef“.']],
['Fingerspitzen','Jeder baut nur noch mit den beiden Zeigefingern.',20]
];
/* Nur fuer die Proberunde: steht hinter der echten Liste (NE). Kurze Bauzeit, zweimal dasselbe Ereignis mit getauschten Rollen */
const NE=E.length;E.push(['Probealarm','',13,['Statue','friert sofort ein','Friere sofort ein.'],['Stapler','baut allein weiter','Bau allein weiter.']]);
const BAU=360,NACH=90,UEBEN=45,esc=GS.esc;
const strebe='M8 0v60M92 0v60M8 58L92 2M8 2L92 58M4 59h92';
const FLECHT=`<svg viewBox="0 0 100 480" preserveAspectRatio="none">${Array.from({length:8},(_,i)=>`<g fill="none" stroke-linecap="round" transform="translate(0 ${i*60})"><path d="${strebe}" stroke="var(--tinte)" stroke-width="9"/><path d="${strebe}" stroke="var(--akzent,#ffc02e)" stroke-width="4.6"/></g>`).join('')}</svg>`;
const st=document.createElement('style');st.textContent=`
.hh-turm{width:100%;position:relative;overflow:hidden}.hh-turm svg{position:absolute;left:0;bottom:0;width:100%;height:72rem}
.hh-mm{width:6rem;height:6rem;margin:0 auto -.8rem;background:var(--akzent,#ffc02e);border:.8rem solid var(--tinte);border-radius:50%;position:relative;box-shadow:0 0 4rem var(--akzent,#ffc02e)}
.hh-mm::after{content:"";position:absolute;left:1rem;top:.8rem;width:1.3rem;height:1.3rem;border-radius:50%;background:var(--papier)}
.hh-wachs{animation:hh-w linear both}@keyframes hh-w{from{height:0}}
.hh-ruck{animation:hh-r .5s .12s both}@keyframes hh-r{20%{translate:1.4rem -1rem}40%{translate:-1.2rem 1rem}60%{translate:.8rem .6rem}80%{translate:-.4rem -.4rem}}
.hh-rest i{transition:transform 1s linear}
.hh-boden{position:absolute;left:0;right:0;bottom:0;height:7rem;background:var(--dunkel);border-top:.8rem solid var(--tinte)}`;
document.head.append(st);
const turm=(h,extra='')=>`<div style="width:22rem"><div class="hh-mm"></div><div class="hh-turm" style="height:${h}rem;${extra}">${FLECHT}</div></div>`;
const haufen=`<svg viewBox="0 0 200 70" style="display:block;width:44rem;height:15rem;overflow:visible"><g fill="none" stroke-linecap="round">${['M10 62L120 40','M30 34L150 62','M60 64L190 50','M80 30L110 66','M24 52L170 34','M130 28L176 64'].map(d=>`<path d="${d}" stroke="var(--tinte)" stroke-width="10"/><path d="${d}" stroke="var(--akzent,#ffc02e)" stroke-width="4.6"/>`).join('')}</g></svg>`;
const zahl=x=>{x=String(x).trim().replace(',','.');return /^\d{1,3}(\.\d)?$/.test(x)?+x:null};
const cm=x=>String(x).replace('.',',')+' cm';
/* Passt das naechste Ereignis noch in die Restzeit? */
const karteAb=(s,z)=>z-E[s.stapel[0]][2]>=3;
const bereit=s=>s.roh.every(x=>zahl(x)!==null);
function einschlag(s,c){const e=s.stapel.shift(),d=E[e][2];s.stapel.push(e);GS.merke('hochhinaus',E[e][0]);s.nr++;s.ev={e,rest:d,bis:c.zeit-d,dauer:d,rolle:s.rolle};if(E[e][3])s.rolle=1-s.rolle;s.frei=null;c.ton('treffer');c.ton('alarm',.1)}
function vorbei(s,c){s.ev=null;s.frei=c.zeit-4;c.ton('richtig')}
function steh(s,c){s.phase='steh';s.ev=null;s.frei=null;c.start(10);c.ton('alarm')}
function auf(s,c){if(s.phase!=='zeigen'||s.auf)return;s.auf=true;const[a,b]=s.hoehe;s.wer=a===b?null:a>b?0:1;if(s.wer===null)c.ton('gong');else{c.punkt(s.wer);c.ton('fanfare')}}
const ansage=(e)=>E[e][3]?`${E[e][3].slice(0,2).join(': ')}. ${E[e][4].slice(0,2).join(': ')}.`:E[e][1];
GS.game({
 id:'hochhinaus',title:'Hoch hinaus',art:'aktiv',duo:'kaugummi',bestOf:1,
 kurz:'Ruhige Finger helfen hier.',
 icon:`<svg viewBox="0 0 200 200"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M44 186L82 62h36l38 124M57 144h86M70 102h60M57 144l73-42M143 144l-73-42M44 186l99-42M156 186l-99-42" stroke="var(--tinte)" stroke-width="17"/><path d="M44 186L82 62h36l38 124M57 144h86M70 102h60M57 144l73-42M143 144l-73-42M44 186l99-42M156 186l-99-42" stroke="var(--akzent,#ffc02e)" stroke-width="6"/><circle cx="100" cy="42" r="21" fill="var(--papier)" stroke="var(--tinte)" stroke-width="9"/><path d="M20 188h160M36 40l-18-8M36 62H16M164 40l18-8M164 62h20" stroke="var(--tinte)" stroke-width="9"/></g></svg>`,
 regeln:['Baut den <b>höchsten Turm</b>: 20 Spaghetti und 1 m Klebeband.','Es zählt der <b>höchste Punkt</b>. Festkleben am Tisch ja, anlehnen nein.','Ihr habt <b>6 Minuten</b>. Ständig kommen Ereignisse, sie gelten für beide. Restzeit: auf jedem Handy.','Nach dem Gong: Hände weg! Was nach <b>10 Sekunden</b> noch steht, wird gemessen.'],
 material:['50 Spaghetti, ungekocht (20 je Team, der Rest für das Ereignis „Lieferung“ und als Ersatz)','2 × 1 m Klebeband, abgeschnitten','2 Scheren','Maßband oder Zollstock'],
 ablauf:['Beide Teams bauen gleichzeitig an getrennten Tischen oder Tischenden. Die Handys liegen daneben als große Uhr.','Die Ereignisse löst du selbst aus, wann du willst. Lies jedes laut vor. Soll keins mehr kommen, drückst du „Endspurt“.','Hält sich ein Team nicht daran, gibt es 5 Sekunden Hände hoch.','Miss vom Tisch bis zum höchsten Punkt, auch wenn dort nur eine Spitze herausragt. Liegt der Turm, zählt das als 0.','Bei Gleichstand bauen beide 90 Sekunden an ihren Türmen weiter, dann wird neu gemessen.'],
 ueben:{runden:1,kann:{klar:'Handy liegt bereit'},stand:(s,c,i,j)=>s.klar?.[i]?.[j]?['klar']:[],
  sagenOhne:['Lasst die Spaghetti liegen. Für die Probe stapelt ihr 45 Sekunden lang, was auf dem Tisch steht: Becher, Bücher, egal.','Die Zeit und die Ereignisse stehen auf dem Bildschirm. Schaut immer wieder hin, ich lese sie auch vor.','Ein Ereignis gilt sofort und für alle. Beim Gong nehmt ihr die Hände weg und fasst nichts mehr an.'],
  sagen:['Lasst die Spaghetti liegen. Für die Probe stapelt ihr 45 Sekunden lang, was auf dem Tisch steht: Becher, Bücher, egal.','Legt euer Handy neben den Turm. Es zeigt die Zeit, und bei einem Ereignis steht dort, welche Rolle du hast.','Ein Ereignis gilt sofort und für alle. Beim Gong nehmt ihr die Hände weg und fasst nichts mehr an.'],
  init:()=>({stapel:[NE,NE],klar:[[false,false],[false,false]]}),
  tafel:(s,c)=>s.phase!=='start'?null:{key:'u',steht:()=>GS.irgendeinHandy(c)?'Handys daneben legen':'Gleich geht’s los',html:`<div class="auf" style="position:absolute;inset:9rem 12rem 4rem;padding:3rem 6rem;border-radius:3rem;background:rgba(6,7,22,.84);border:.2rem solid rgba(255,255,255,.22);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:3rem"><div class="t" style="font-size:13rem;line-height:1;color:#ff9ad0">Ohne Spaghetti!</div><div style="font-size:6.4rem;line-height:1.25">Stapelt gleich 45 Sekunden lang, was auf dem Tisch steht. Achtet auf die Eilmeldung.</div></div>`},
  /* Gemessen wird in der Probe nicht */host:(s,c,{ende})=>s.phase==='start'?`<div class="loesung">${GS.irgendeinHandy(c)?'Handys neben den Stapel legen<small>Jeder tippt auf seinem Handy „Alles klar“.</small>':'Sachen zum Stapeln bereitlegen<small>Uhr und Ereignisse laufen auf dem Bildschirm.</small>'}</div><div class="reihe"><button class="haupt" data-act="los" data-taste="Leertaste">Übung starten, 45 Sekunden</button></div>`
   :s.phase==='messen'||s.phase==='zeigen'?`<div class="loesung">Hände weg hat geklappt?<small>Im Spiel misst du jetzt vom Tisch bis zum höchsten Punkt. In der Probe sparst du dir das.</small></div>${ende}`:null},
 init:()=>({phase:'start',stapel:GS.frisch('hochhinaus',NE,i=>E[i][0]),rolle:0,nr:0,ev:null,frei:null,end:false,nach:false,roh:['',''],hoehe:[0,0],auf:false,wer:null,lauf:0}),
 actions:{
  los(s,c){s.phase='count';c.start(3)},
  jetzt(s,c){if(!s.ev&&!s.end&&karteAb(s,c.zeit))einschlag(s,c)},
  endspurt(s,c){if(s.ev||s.end)return;s.end=true;s.frei=null;c.ton('gong')},
  ende(s,c){if(s.ev)vorbei(s,c)},
  tausch(s,c){s.stapel.push(s.stapel.shift());c.ton('plopp')},
  schluss(s,c){steh(s,c)},
  messen(s,c){s.phase='messen';c.uhrWeg();c.ton('wusch')},
  hA(s,c,v){s.roh[0]=v},hB(s,c,v){s.roh[1]=v},
  null(s,c,i){s.roh[+i]='0';c.ton('plopp')},
  zeigen(s,c){if(!bereit(s))return;s.hoehe=s.roh.map(zahl);s.phase='zeigen';s.auf=false;s.wer=null;const l=s.lauf=Date.now(),leer=!Math.max(...s.hoehe);
   if(!leer)c.ton('trommel',0,4);setTimeout(()=>c.spaeter((s,c)=>{if(s.lauf===l)auf(s,c)}),leer?900:4300)},
  auf(s,c){auf(s,c)},
  stechen(s,c){s.phase='count';s.nach=true;s.end=false;s.roh=['',''];s.auf=false;c.start(3);c.ton('wusch')}},
 ohneSchritt:s=>s.phase==='count',zurueckFrage:(s,alt)=>s.phase==='bauen'&&alt.phase!=='bauen'&&['Bauzeit wegwerfen?','Du gehst vor den Start zurück. Die laufende Uhr ist dann weg.'],
 /* Host neu geladen, waehrend die Tuerme wachsen: loest trotzdem von selbst auf */fest:auf,haengt:s=>s.phase==='zeigen'&&!s.auf,
 tick(s,c,z){if(s.phase!=='bauen')return;
  if(s.ev){const r=Math.max(0,z-s.ev.bis);if(!r)vorbei(s,c);else s.ev.rest=r;return true}
  if(s.frei!==null&&z<=s.frei){s.frei=null;return true}
  /* Ereignisse loest nur der Host aus */if(z%10===0||z<50)return true},
 zeitUm(s,c){if(s.phase==='count'){s.phase='bauen';c.start(s.nach?NACH:s.ueben?UEBEN:BAU)}
  else if(s.phase==='bauen')steh(s,c);else if(s.phase==='steh')s.phase='messen',c.uhrWeg()},
 show(s,c){const uhrGross=(r,f,bg='var(--papier)')=>`<div data-uhr class="uhr" style="width:${r}rem;height:${r}rem;font-size:${f}rem"></div>`;
  if(s.phase==='start'){const I=[['20','Spaghetti','<path d="M30 92L44 8M44 94L52 6M58 94L60 6M72 92L68 8M86 88L76 10"/>'],['1 m','Klebeband','<circle cx="46" cy="50" r="36"/><circle cx="46" cy="50" r="15"/><path d="M46 86h48V72"/>'],['1','Schere','<circle cx="26" cy="76" r="14"/><circle cx="74" cy="76" r="14"/><path d="M34 64L72 10M66 64L28 10"/>']];
   return`<div class="mitte" data-key="st" style="gap:4.5rem"><div class="gross umriss rein" style="font-size:12rem">Liegt alles bereit?</div><div class="reihe" style="gap:3.4rem">${I.map(([n,t,p],i)=>`<div class="karte rein" data-key="m${i}" style="--d:${.2+i*.12}s;width:33.5rem;height:43rem;padding:2.6rem 1rem;display:flex;flex-direction:column;align-items:center;justify-content:space-between"><svg viewBox="0 0 100 100" style="width:19rem;height:19rem;overflow:visible"><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="var(--tinte)" stroke-width="10">${p}</g><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="${i?'var(--hell)':'var(--akzent,#ffc02e)'}" stroke-width="4">${p}</g></svg><div class="titel" style="font-size:9rem;text-transform:none;color:var(--dunkel)">${n}</div><div class="mittel" style="font-size:4.6rem">${t}</div></div>`).join('')}</div><div class="mittel hoch" style="--d:.8s;background:var(--dunkel);color:var(--papier);border:.6rem solid var(--tinte);border-radius:1.6rem;padding:1.2rem 3rem;font-size:4.4rem">Pro Team. Hände auf den Rücken bis zum Start.</div></div>`}
  if(s.phase==='count')return`<div class="mitte" data-key="c${s.nach}"><div class="gross umriss rein">${s.nach?'Stechen! 90 Sekunden':'Finger lockern!'}</div><div class="rein uhr" data-uhr style="width:44rem;height:44rem;font-size:30rem;background:var(--akzent,#ffc02e);color:var(--tinte)"></div></div>`;
  if(s.phase==='bauen'&&s.ev){const v=s.ev,[t,u,,r1,r2]=E[v.e],i=v.rolle,wer=j=>[0,1].map(k=>`<span class="schild ${k?'tb':'ta'}" style="font-size:${c.spieler(0,j).length+c.spieler(1,j).length>20?3.3:4.2}rem;padding:.8rem 1.4rem">${c.spieler(k,j)}</span>`).join(' '),gr=Math.min(15,84/(t.length*.53)).toFixed(1);
   return`<div class="hh-ruck" data-key="e${s.nr}" style="position:absolute;inset:0"><div class="knall klatsch" style="position:absolute;left:1rem;top:-1.5rem;width:134rem;height:39rem">${GS.knall('var(--akzent,#ffc02e)',22)}<span class="titel" style="font-size:${gr}rem;white-space:nowrap">${t}</span></div>
    <div class="hoch" style="position:absolute;right:4rem;top:4rem;--d:.3s">${uhrGross(20,8.4)}</div>
    ${r1?`<div class="reihe" style="position:absolute;left:8rem;right:8rem;top:37.5rem;gap:4rem">${[[r1,i],[r2,1-i]].map(([[n,x],j],k)=>`<div class="karte hoch" style="--d:${.25+k*.12}s;width:70rem;height:25rem;padding:2rem;display:flex;flex-direction:column;align-items:center;justify-content:space-between"><div class="titel" style="font-size:7rem;color:var(--dunkel)">${n}</div><div style="white-space:nowrap;max-width:64rem;overflow:hidden">${wer(j)}</div><div style="font-size:4.2rem;font-weight:700">${x}</div></div>`).join('')}</div>`
     :`<div class="karte hoch" style="--d:.25s;position:absolute;left:8rem;right:8rem;top:38rem;height:24rem;display:grid;place-items:center;text-align:center;padding:1rem 5rem"><div class="mittel" style="font-size:6.6rem;text-wrap:balance">${u}</div></div>`}
    <div class="hoch" style="--d:.4s;position:absolute;left:8rem;right:8rem;bottom:3.4rem;display:flex;align-items:center;gap:3rem"><span class="titel" style="font-size:7rem;width:25rem;white-space:nowrap">noch ${v.rest}</span><div class="balken hh-rest" style="flex:1;height:6.4rem;border-radius:3.2rem;border-width:.8rem"><i style="transform:scaleX(${(v.rest/v.dauer).toFixed(3)})"></i></div></div></div>`}
  if(s.phase==='bauen'){const g=s.nach?NACH:s.ueben?UEBEN:BAU,ruhe=s.nach||s.end,H=Math.min(46,10+Math.floor((g-c.zeit)/10)*36/Math.floor(g/10));
   const[a,b]=s.frei!==null?['Geschafft!','Alles ist wieder erlaubt.']:ruhe?['Endspurt!','Keine Ereignisse mehr. Jeder Zentimeter zählt!']:s.nr?['Weiterbauen!','Das nächste Ereignis kommt bestimmt.']:['Baut!','Der höchste Punkt zählt.'];
   return`<div data-key="frei" style="position:absolute;inset:0"><div class="hh-boden"></div><div style="position:absolute;left:14rem;bottom:6.6rem"><div style="width:26rem"><div class="hh-mm"></div><div class="hh-turm" style="height:${H.toFixed(1)}rem;transition:height .6s cubic-bezier(.2,1.6,.4,1)">${FLECHT}</div></div></div>
    <div style="position:absolute;left:52rem;right:6rem;top:0;bottom:7rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3.4rem;text-align:center"><div data-uhr class="uhr" style="width:78rem;height:34rem;border-radius:4rem;font-size:30rem"></div><div class="gross umriss rein" data-key="t${a}" style="font-size:12rem">${a}</div><div class="mittel" style="background:var(--papier);border:.6rem solid var(--tinte);border-radius:1.6rem;padding:1rem 3rem;font-size:4.2rem;white-space:nowrap">${b}</div></div></div>`}
  if(s.phase==='steh')return`<div class="mitte hh-ruck" data-key="steh"><div class="riesig umriss klatsch" style="font-size:21rem">Hände weg!</div><div class="reihe" style="gap:6rem">${uhrGross(32,18)}<div class="karte hoch" style="--d:.3s"><div class="mittel" style="font-size:6.4rem;text-align:left">Nicht pusten.<br>Nicht wackeln.<br>Nur hoffen.</div></div></div></div>`;
  if(s.phase==='messen')return`<div data-key="mess" style="position:absolute;inset:0"><div class="hh-boden"></div><div style="position:absolute;left:0;right:0;top:9rem;text-align:center"><div class="gross umriss rein" style="font-size:13.5rem">Jetzt wird gemessen</div></div>
    ${[0,1].map(i=>`<div style="position:absolute;${i?'right':'left'}:16rem;bottom:6.6rem;width:44rem;display:flex;flex-direction:column;align-items:center"><span class="schild ${i?'tb':'ta'} hoch" style="font-size:5rem;margin-bottom:2.4rem;max-width:50rem;overflow:hidden;text-overflow:ellipsis">${c.name(i)}</span>${turm(18)}</div>`).join('')}
    <div class="titel rein" style="--d:.3s;position:absolute;left:65rem;width:30rem;bottom:14rem;text-align:center;font-size:26rem;color:var(--dunkel)">?</div></div>`;
  const m=Math.max(...s.hoehe),dt=h=>m?(h/m*4).toFixed(2):0;
  return`<div data-key="z${s.lauf}" style="position:absolute;inset:0"><div class="hh-boden"></div>${[0,1].map(i=>{const h=s.hoehe[i],H=m?h/m*40:0;return`<div style="position:absolute;${i?'right':'left'}:8rem;bottom:6.6rem;width:46rem;display:flex;flex-direction:column;align-items:center">
     <div class="titel klatsch" style="--d:${dt(h)}s;font-size:10rem;margin-bottom:1.6rem;white-space:nowrap;${h?'':'color:var(--dunkel)'}">${h?cm(h):'Krach!'}</div>${h?turm(H.toFixed(2),`animation-duration:${dt(h)}s`).replace('class="hh-turm"','class="hh-turm hh-wachs"'):haufen}</div>
     <span class="schild ${i?'tb':'ta'}" style="position:absolute;${i?'right':'left'}:8rem;width:46rem;text-align:center;bottom:1.2rem;font-size:4.2rem;padding:.7rem 1rem;overflow:hidden;text-overflow:ellipsis">${c.name(i)}</span>`}).join('')}
    ${s.auf?`<div class="knall klatsch" data-key="sieg" style="position:absolute;left:51rem;width:58rem;top:14rem;height:44rem">${GS.knall(s.wer===null?'var(--papier)':'var(--akzent,#ffc02e)',18)}<div style="text-align:center"><div class="titel" style="font-size:${s.wer===null?6.4:9}rem;line-height:1.05">${s.wer===null?'Gleich<br>hoch!':'Höher!'}</div>${s.wer===null?'<div class="mittel" style="font-size:4rem;margin-top:1rem">Das schreit<br>nach Stechen</div>':`<span class="schild ${s.wer?'tb':'ta'}" style="font-size:4.4rem;margin-top:1.6rem;max-width:42rem;overflow:hidden;text-overflow:ellipsis">${c.name(s.wer)}</span>`}</div></div>`:''}</div>`},
 host(s,c){/* Stapel aus einer aelteren Fassung mit mehr Ereignissen */if(s.stapel.some(x=>!E[x]))s.stapel=s.ueben?[NE,NE]:GS.mischen(Array.from({length:NE},(_,i)=>i));const n=s.stapel[0];
  if(s.phase==='start')return`<div class="loesung">Material verteilen<small>Je Team: 20 Spaghetti, 1 m Klebeband, 1 Schere</small></div><div class="reihe"><button class="haupt" data-act="los" data-taste="Leertaste">Countdown starten</button></div>`;
  if(s.phase==='count')return`<div class="loesung">Bei null geht es los</div>`;
  if(s.phase==='bauen'){const geht=karteAb(s,c.zeit),schluss=`<button data-act="schluss">Bauzeit beenden, Standprobe</button>`;
   if(s.nach)return`<div class="loesung">Stechen läuft<small>90 Sekunden, ohne Ereignisse</small></div><div class="reihe">${schluss.replace('<button','<button class="haupt"')}</div>`;
   if(s.ev)return`<p>Ereignis ${s.nr} läuft, noch ${s.ev.rest} Sekunden. Laut vorlesen:</p><div class="loesung">${E[s.ev.e][0]}<small style="font-size:18px">${ansage(s.ev.e)}</small></div><div class="reihe"><button class="haupt" data-act="ende" data-taste="Leertaste">Ereignis vorzeitig beenden</button>${schluss}</div>`;
   if(s.end)return`<div class="loesung">Endspurt<small>Es kommt kein Ereignis mehr. Nach Ablauf startet die Standprobe von selbst.</small></div><div class="reihe">${schluss}</div>`;
   return`<p>${geht?'Das nächste Ereignis. Du löst es aus, wann du willst:':'Für dieses Ereignis reicht die Zeit nicht mehr:'}</p><div class="loesung">${E[n][0]} (${E[n][2]} s)<small style="font-size:18px">${ansage(n)}</small></div><div class="reihe"><button class="${geht?'haupt':''}" data-act="jetzt" data-taste="${geht?'Leertaste':''}" ${geht?'':'disabled'}>Ereignis auslösen</button><button data-act="tausch" data-taste="X">Anderes Ereignis</button><button class="${geht?'':'haupt'}" data-act="endspurt" data-taste="${geht?'E':'Leertaste'}">Endspurt, kein Ereignis mehr</button>${schluss}</div>`}
  if(s.phase==='steh')return`<div class="loesung">Standprobe: 10 Sekunden<small>Niemand berührt einen Turm oder den Tisch.</small></div><div class="reihe"><button class="haupt" data-act="messen" data-taste="Leertaste">Weiter zum Messen</button></div>`;
  if(s.phase==='messen')return`<div class="loesung">Höhen in cm eintragen<small>Vom Tisch bis zum höchsten Punkt, zum Beispiel 43,5. Der Bildschirm zeigt sie erst nach dem Aufdecken.</small></div>${[0,1].map(i=>`<div class="reihe"><label class="reihe"><span style="min-width:170px;font-weight:800">${c.name(i)}</span><input type="text" inputmode="decimal" maxlength="5" style="width:110px;font-size:22px" data-eingabe="${i?'hB':'hA'}" value="${esc(s.roh[i])}"> cm</label><button data-act="null" data-arg="${i}">Umgefallen</button></div>`).join('')}<div class="reihe"><button class="haupt" data-act="zeigen" data-taste="Leertaste" ${bereit(s)?'':'disabled'}>Türme wachsen lassen</button>${s.roh.some(x=>x&&zahl(x)===null)?'<span>Bitte eine Zahl bis 999, höchstens eine Nachkommastelle.</span>':''}</div>`;
  const satz=`${c.name(0)}: ${cm(s.hoehe[0])}. ${c.name(1)}: ${cm(s.hoehe[1])}.`;
  if(!s.auf)return`<div class="loesung">Die Türme wachsen<small>${satz}</small></div><div class="reihe"><button class="haupt" data-act="auf" data-taste="Leertaste">Sofort auflösen</button></div>`;
  return s.wer===null?`<div class="loesung">Gleichstand<small>${satz} Beide bauen 90 Sekunden mit dem weiter, was noch da ist.</small></div><div class="reihe"><button class="haupt" data-act="stechen" data-taste="Leertaste">Stechen starten</button></div>`
   :`<div class="loesung">${c.name(s.wer)} gewinnt<small>${satz}</small></div>`}
});
/* Laufendes Ereignis fuer das Handy von Spieler j */
GS.games.hochhinaus._ereignis=(s,j)=>{if(!s.ev)return null;const e=E[s.ev.e],r=e[3]&&(s.ev.rolle===j?e[3]:e[4]);return{titel:e[0],...(r?{rolle:r[0]}:{}),text:r?r[2]||r[1]:e[1],bis:s.ev.bis}};
})();
