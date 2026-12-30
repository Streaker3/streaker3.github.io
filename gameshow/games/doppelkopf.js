(function(){
/* Linkes Ende (1) | rechtes Ende (10) */
const K=`Billigstes Auto|Teuerstes Auto
Riecht furchtbar|Riecht himmlisch
Tut kaum weh|Tut höllisch weh
Schlechtestes Geschenk|Bestes Geschenk
Völlig normal|Total verrückt
Langweiligster Beruf|Spannendster Beruf
Kann man allein essen|Muss man teilen
Schlimmster erster Satz beim Date|Bester erster Satz beim Date
Kennt keiner|Kennt jeder auf der Welt
Schlimmster Urlaub|Traumurlaub
Macht mich müde|Macht mich hellwach
Braucht kein Mensch|Ohne geht es nicht
Eklig im Bett|Perfekt im Bett
Harmloses Tier|Tödliches Tier
Peinliches Lied|Cooles Lied
Leise|Ohrenbetäubend
Leicht zu verzeihen|Trennungsgrund
Kinderkram|Nur für Erwachsene
Unsexy|Sexy
Dauert eine Sekunde|Dauert ewig
Schlechteste Superkraft|Beste Superkraft
Passt nicht auf Pizza|Gehört auf jede Pizza
Kalt|Heiß
Schlimmster Mitbewohner|Bester Mitbewohner
Überbewertet|Unterschätzt
Kann jeder|Kann fast niemand
Schlechte Ausrede|Perfekte Ausrede
Macht arm|Macht reich
Hässlichstes Tier|Süßestes Tier
Würde ich nie probieren|Esse ich jeden Tag
Schwach|Stark
Bösewicht|Heiliger
Nervt sofort|Nervt nie
Geht schnell kaputt|Hält für immer
Unromantisch|Romantisch
Passt in die Hosentasche|Passt in kein Haus
Erlaubt|Dafür geht es ins Gefängnis
Wird vergessen|Geht in die Geschichte ein
Unwichtig bei einer Hochzeit|Unverzichtbar bei einer Hochzeit
Ungesund|Gesund
Schlechter Promi als Babysitter|Perfekter Promi als Babysitter
Trocken|Klatschnass
Macht traurig|Macht glücklich
Glaubt dir keiner|Glaubt dir jeder
Kann Oma besser|Können wir besser
Hilft nicht gegen Zombies|Rettet dich vor Zombies
Schlimmste Schlagzeile|Beste Schlagzeile
Nutzlos auf der einsamen Insel|Lebensretter auf der einsamen Insel
Sagt man dem Chef nicht|Sagt man dem Chef gern
Spart man sich|Dafür gibt man alles aus`.split('\n').map(z=>z.split('|'));
/* Nur fuer die Proberunde: steht hinter der echten Liste (NK) */
const NK=K.length;K.push(['Langsam','Schnell'],['Winzig','Riesig']);
const ZEIT=30;
/* Ablauf: ohne vier Handys erst augen (Ratende: Augen zu) -> zeigen (Zahl kurz auf dem Bildschirm, keine Uhr, der Host drueckt sie wieder weg). Dann zahl: 30 s, die Tippgeber tippen je einen Begriff ein -> raten: 30 s, die Partner bekommen den Begriff und stellen den Regler
   -> auf: erst die Begriffe, dann die eingestellten Zahlen, dann die Loesung. Zeiten in Sekunden, gelten fuer Bildschirm und Ton */
const zeiten=s=>{const v=s.wort?.some(Boolean)?3.2:0;return{WORT:v?[.35,1.25]:null,T1:v+.4,T2:v+1.2,TG:v+2.9,LOS:v+3.3,SCHR:.24}},an=(d,s)=>{const z=zeiten(s);return z.LOS+z.SCHR*(d>90?0:d)};
/* Begriff ja, Zahlen nein */
const ZAHLWORT=/\d|(^|[^a-zäöüß])(null|eins?|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)($|[^a-zäöüß])/i,gut=w=>{w=String(w||'').replace(/\s+/g,' ').trim().slice(0,28);return w&&!ZAHLWORT.test(w)?w:''};
const LEER=()=>({roh:[0,0],tipp:[0,0],entwurf:['',''],wort:['','']});
const start=(s,c,handy)=>{s.phase='zahl';s.handy=handy;Object.assign(s,LEER());c.start(ZEIT)};
/* wer nicht abgegeben hat, dessen halb getippter Begriff zaehlt */
const raten=(s,c,um)=>{if(s.phase!=='zahl')return;s.wort=[0,1].map(i=>s.wort?.[i]||gut(s.entwurf?.[i]));s.phase='raten';s.tipp=[0,0];s.roh=[0,0];c.start(ZEIT);if(!um)c.ton('gong')};
const aufloesen=(s,c)=>{if(s.phase!=='raten')return;/* wer nicht eingeloggt hat, bekommt den Stand seines Reglers */s.tipp=s.tipp.map((n,i)=>n||s.roh[i]||0);const d=weg(s),z=zeiten(s),L=[];s.verl=verl(c)||d[0]===99&&d[1]===99;s.phase='auf';s.fest=false;c.uhrWeg();
 if(z.WORT)s.wort.forEach((w,i)=>w&&L.push(['treffer',z.WORT[i],.7]));s.tipp.forEach((n,i)=>n&&L.push(['wusch',[z.T1,z.T2][i]-.3,.8],['schlag',[z.T1,z.T2][i],.75]));L.push(['trommel',z.T2+.35,.8],['knall',z.TG,.6]);c.folge(L);GS.nachher(s,c,1000*Math.max(z.LOS,...d.filter(x=>x<99).map(x=>an(x,s))),fest)};
/* beide fertig: kurz durchatmen, dann geht es von selbst weiter */
const beide=(s,c)=>{if(s.phase==='zahl'&&s.wort.every(Boolean))GS.nachher(s,c,900,(s,c)=>{if(s.phase==='zahl'&&s.wort.every(Boolean))raten(s,c)});if(s.phase==='raten'&&s.tipp.every(Boolean))GS.nachher(s,c,900,(s,c)=>{if(s.phase==='raten'&&s.tipp.every(Boolean))aufloesen(s,c)})};
/* s.nr = Runde. Wer raet, wechselt jede Runde. Die Zahl ist geheim und steht nur in der Phase "zeigen" auf dem Bildschirm. */
const raet=s=>s.nr%2,gibt=s=>1-s.nr%2;
/* 4 zu 4: gleich nah zaehlt dann nicht, so gewinnt nie jemand zufaellig zuerst */
const verl=c=>c.punkte[0]===c.ziel-1&&c.punkte[1]===c.ziel-1;
const st=document.createElement('style');st.textContent=`
.dk-f{flex:1;display:grid;place-items:center;font-family:var(--titel);font-weight:800;line-height:1;border-right:.6rem solid var(--tinte);font-size:8.4rem;padding-top:.6rem;background:color-mix(in srgb,var(--dunkel) calc(var(--n)*9%),var(--papier));color:var(--tinte)}
.dk-f:last-child{border:0}.dk-f.d{color:var(--papier)}.dk-f.z{background:var(--akzent,#ffc02e);color:var(--tinte)}
@keyframes dk-zu{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.86)}}.dk-lid{animation:dk-zu 1.6s ease-in-out infinite;transform-origin:50% 60%}
@keyframes dk-fall{0%{transform:translateY(-14rem);opacity:0}70%{transform:translateY(.8rem);opacity:1}100%{transform:none}}.dk-fall{animation:dk-fall .5s cubic-bezier(.3,.1,.4,1) both;animation-delay:var(--d,0s)}`;document.head.append(st);
const auge=zu=>`<svg viewBox="0 0 260 130" style="width:24rem;display:block" aria-hidden="true"><g stroke="var(--tinte)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${[65,195].map(x=>zu?`<g class="dk-lid"><path d="M${x-48} 60q48 46 96 0" fill="none"/><path d="M${x-34} 78l-10 18M${x} 86v22M${x+34} 78l10 18" fill="none"/></g>`:`<path d="M${x-50} 65q50-62 100 0q-50 62-100 0z" fill="var(--papier)"/><circle cx="${x}" cy="65" r="20" fill="var(--tinte)"/>`).join('')}</g></svg>`;
/* Skala: ziel hebt die Zahl hervor, tipps setzt die Marken der Teams */
function skala(s,c,ziel,tipps,top){const[l,r]=K[s.liste[s.nr]],gr=t=>Math.min(7.4,t.length>16?128/t.length+1.2:7.4).toFixed(1);
 return`<div style="position:absolute;left:6rem;right:6rem;top:${top}rem" data-key="sk${s.nr}">
  <div class="hoch" style="display:flex;justify-content:space-between;gap:8rem;align-items:flex-end;height:17rem;padding-bottom:1.6rem">${[l,r].map((t,i)=>`<div class="titel umriss" style="flex:1;font-size:${gr(t)}rem;line-height:1;text-align:${i?'right':'left'};text-wrap:balance">${GS.esc(t)}</div>`).join('')}</div>
  <div class="rein" style="--d:.2s;display:flex;height:15rem;border:.8rem solid var(--tinte);border-radius:1.6rem;overflow:hidden;box-shadow:.9rem .9rem 0 var(--tinte)">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<div class="dk-f ${n>7?'d':''} ${ziel===n?'z':''}" style="--n:${n}">${n}</div>`).join('')}</div>
  ${tipps?tipps.map((n,i)=>n?`<div class="${i?'tb':'ta'} dk-fall" data-key="m${s.nr}${i}" style="--d:${.2+i*.35}s;position:absolute;top:34rem;left:${((n-.5)*14.8+(tipps[0]===tipps[1]?(i?3.6:-3.6):0)-3.4).toFixed(2)}rem;width:6.8rem"><svg viewBox="0 0 68 90" style="display:block;width:100%"><path d="M34 4l28 34v46H6V38z" fill="var(--team)" stroke="var(--tinte)" stroke-width="7" stroke-linejoin="round"/></svg></div>`:'').join(''):''}</div>`}
/* Punkt erst, wenn der Bildschirm bis zum weitesten Tipp gezaehlt hat */
const weg=s=>s.tipp.map(n=>n?Math.abs(n-s.zahlen[s.nr]):99);
const fest=(s,c)=>{if(s.phase!=='auf'||s.fest!==false)return;s.fest=true;const d=weg(s);if(d[0]===d[1]){if(!s.verl){c.punkt(0);c.punkt(1)}}else c.punkt(d[0]<d[1]?0:1);c.ton(s.verl&&d[0]===d[1]?'falsch':'richtig')};
GS.game({
 id:'doppelkopf',title:'Zwei Dumme, ein Gedanke',art:'tisch',duo:'limette',bestOf:9,
 kurz:'Wie gut kennt ihr zwei euch wirklich?',
 icon:`<svg viewBox="0 0 200 200"><g stroke="var(--tinte)" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="M52 84a26 26 0 0 1-6-50 30 30 0 0 1 48-18 30 30 0 0 1 44 6 27 27 0 0 1 16 52 24 24 0 0 1-30 14 32 32 0 0 1-46 2 24 24 0 0 1-26-6z" fill="var(--papier)"/><path d="M8 194v-24c-8-34 10-58 38-58 24 0 36 14 38 32l10 16-10 4v14c0 8-8 10-20 9v7z" fill="var(--dunkel)"/><path d="M192 194v-24c8-34-10-58-38-58-24 0-36 14-38 32l-10 16 10 4v14c0 8 8 10 20 9v7z" fill="var(--papier)"/></g><path d="M100 28l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="var(--akzent,#ffc02e)" stroke="var(--tinte)" stroke-width="6" stroke-linejoin="round"/><circle cx="62" cy="144" r="7" fill="var(--papier)"/><circle cx="138" cy="144" r="7" fill="var(--tinte)"/></svg>`,
 regeln:['Eine Skala von <b>1 bis 10</b>, zum Beispiel vom billigsten zum teuersten Auto.','Je einer pro Team sieht eine <b>geheime Zahl</b>. Beide Tippgeber haben dieselbe.','Sie tippen in 30 Sekunden <b>einen Begriff</b> ins Handy, der genau dazu passt. Ohne Zahlen.','Die Partner bekommen den Begriff und stellen in 30 Sekunden ihre Zahl ein. Wer <b>näher dran</b> ist, holt den Punkt.'],
 material:[],
 ablauf:['Haben alle vier ein Handy, steht die Zahl von selbst auf den Handys der Tippgeber.','Fehlt ein Handy, machen die Ratenden die Augen zu. Du zeigst die Zahl kurz auf dem Bildschirm, mit dem nächsten Druck ist sie weg und die 30 Sekunden laufen. Begriff oder Zahl trägst du dann hier ein.','Alles läuft von selbst weiter: wenn beide fertig sind oder die 30 Sekunden um sind. Mit der Leertaste geht es früher weiter.','Niemand sagt etwas laut. Jeder sieht nur den Begriff aus dem eigenen Team.','Gleich nah dran? Dann punkten beide. Bei 4 zu 4 geht es in dem Fall einfach weiter.'],
 inhalt:s=>[['doppelkopf',String(K[s.liste[s.nr]])]],
 fest,live:['roh','tipp','entwurf','wort'],
 ueben:{runden:2,alleHandys:true,ohne:['andere'],kann:{wort:'Begriff abgegeben',tipp:'Zahl eingeloggt'},stand:(s,c,i,j)=>j===gibt(s)?s.wort?.[i]?['wort']:[]:s.tipp[i]?['tipp']:[],
  sagenOhne:['Die beiden Rater machen gleich die Augen zu. Dann steht kurz eine Zahl auf dem Bildschirm, die sich nur die Tippgeber merken. Danach dürfen alle wieder gucken.','Tippgeber: Sagt mir nur einen einzigen Begriff. Keine Zahl, kein „ziemlich“, keine Gesten.','Die Rater zeigen ihre Zahl gleichzeitig mit den Fingern. Danach tauscht ihr die Rollen.'],
  sagen:['Einer pro Team hat eine geheime Zahl auf dem Handy, der andere nicht. Wer die Zahl hat, zeigt sein Handy niemandem.','Tippt einen Begriff ein, der genau zur Zahl passt, und gebt ihn ab. Keine Zahlen.','Der Partner bekommt den Begriff, schiebt den Regler und drückt „Einloggen“. Danach tauscht ihr die Rollen.'],
  init:()=>({liste:[NK,NK+1],zahlen:[9,2]}),naechste:'Zweite Übung: Rollen tauschen'},
 init(){return{liste:GS.frisch('doppelkopf',NK,i=>K[i]),zahlen:K.map((_,i)=>GS.mischen([1,2,3,4,5,6,7,8,9,10])[0]),nr:0,phase:'augen',handy:false,...LEER(),verl:false,fest:true}},
 /* Alle vier mit Handy: niemand muss die Augen zumachen, die Zahl geht direkt aufs Handy */
 vorher(s,c){if(s.phase==='augen'&&[0,1].every(i=>c.handy(i,0)&&c.handy(i,1))){start(s,c,true)}/* Spielstand von vor dem Umbau */s.wort??=['',''];s.entwurf??=['','']},
 actions:{
  /* neue Skala und Zahl, aber dieselbe Runde: Rollen und Reihenfolge bleiben */andere(s,c){s.liste.push(...s.liste.splice(s.nr,1));s.zahlen[s.nr]=1+Math.floor(Math.random()*10);s.phase='augen';s.handy=false;Object.assign(s,LEER());s.lauf=0;c.uhrWeg();c.ton('wusch')},
  zeigen(s,c){s.phase='zeigen';s.handy=false;Object.assign(s,LEER());s.lauf=0;c.uhrWeg();c.ton('plopp')},
  zahl(s,c){if(s.phase!=='zeigen')return;start(s,c,false);c.ton('gong')},
  aufshandy(s,c){start(s,c,true);c.ton('wusch')},
  /* der Host tippt fuer ein Team ohne Handy */wortA(s,c,v){s.entwurf[0]=v;s.wort[0]=gut(v)},wortB(s,c,v){s.entwurf[1]=v;s.wort[1]=gut(v)},
  raten(s,c){raten(s,c)},
  tipp(s,c,a){const[i,n]=a.split('-').map(Number);s.tipp[i]=s.roh[i]=n},
  auf(s,c){aufloesen(s,c)},
  weiter(s,c){fest(s,c);s.lauf=0;s.nr=(s.nr+1)%s.liste.length;s.phase='augen';s.handy=false;Object.assign(s,LEER());s.verl=false;c.uhrWeg();c.ton('wusch')}},
 /* Zeit um: weiter geht es von selbst. Nur wenn ein Ratender kein Handy hat, wartet die Show auf seine Zahl */
 zeitUm(s,c){if(s.phase==='zahl')return raten(s,c,true);if(s.phase==='raten'&&[0,1].every(i=>s.tipp[i]||c.handy(i,raet(s))))return aufloesen(s,c);c.uhrWeg()},
 kommt:i=>[`1 = ${K[i][0]} · 10 = ${K[i][1]}`,''],
 show(s,c){const r=raet(s),g=gibt(s),n=s.nr,z=s.zahlen[n],leute=(j,platz=999)=>[0,1].map(i=>`<span class="${i?'tb':'ta'}" style="background:var(--team);color:#fff;border:.6rem solid var(--tinte);border-radius:1.2rem;padding:.9rem 2.4rem .6rem;font-family:var(--titel);font-weight:800;font-size:${GS.passt(7,platz,...c.teams.map(t=>t.spieler[j]||'Spieler 1'))}rem;line-height:1;white-space:nowrap">${c.spieler(i,j)}</span>`).join('<span class="titel umriss" style="font-size:6rem">und</span>');
  if(s.phase==='augen')return skala(s,c,0,null,2)+`<div class="hoch" data-key="a${n}" style="--d:.4s;position:absolute;left:0;right:0;top:42rem;display:grid;justify-items:center;gap:2.2rem"><div class="reihe" style="gap:2.4rem">${leute(r)}</div><div class="reihe" style="gap:4rem">${auge(true)}<span class="gross" style="font-size:14rem">Augen zu!</span>${auge(true)}</div></div>`;
  if(s.phase==='zahl')return skala(s,c,0,null,2)+`<div class="hoch" data-key="h${n}" style="position:absolute;left:0;right:0;top:42rem;display:grid;justify-items:center;gap:2.6rem"><div class="reihe" style="gap:2.4rem">${leute(g)}</div><div class="gross umriss" style="font-size:12rem">Tippt euren Begriff ein</div>${c.hatUhr?c.uhr():''}</div>`;
  if(s.phase==='zeigen')return skala(s,c,z,null,2)+`<div class="klatsch" data-key="z${n}" style="position:absolute;left:8rem;top:40rem;width:40rem;height:34rem;display:grid;place-items:center"><div class="knall" style="position:absolute;inset:0">${GS.knall('var(--akzent,#ffc02e)',18)}</div><span class="gross" style="position:relative;font-size:22rem">${z}</span></div>
   <div class="hoch" data-key="zt${n}" style="--d:.3s;position:absolute;left:54rem;right:5rem;top:42rem;display:grid;gap:2rem;justify-items:start"><div class="reihe" style="gap:2.4rem">${leute(g,70)}</div><div class="titel umriss" style="font-size:9.4rem;line-height:1">Gut merken!</div></div>`;
  if(s.phase==='raten')return skala(s,c,0,null,2)+`<div class="hoch" data-key="r${n}" style="position:absolute;left:6rem;right:6rem;top:41rem;display:flex;align-items:center;justify-content:space-between"><div style="display:grid;gap:2rem;justify-items:start"><span class="gross" style="font-size:12rem">Welche Zahl?</span><div class="reihe" style="gap:2.4rem">${leute(r,92)}</div><div class="titel umriss" style="font-size:7rem">Euer Begriff ist auf dem Handy</div></div>${c.hatUhr?c.uhr():''}</div>`;
  const d=s.tipp.map(x=>x?Math.abs(x-z):99),gl=d[0]===d[1],w=d[0]<d[1]?0:1,txt=x=>x===99?'kein Tipp':x?`${x} daneben`:'Volltreffer!';
  return skala(s,c,z,s.tipp,2)+`<div class="rein" data-key="w${n}" style="--d:.9s;position:absolute;left:0;right:0;top:${gl?46:48}rem;display:grid;justify-items:center;gap:1.2rem">${gl?`<span class="gross" style="font-size:9.6rem">${d[0]===99?'Kein Tipp':d[0]?'Gleich nah dran':'Beide exakt!'}</span><span class="titel umriss" style="font-size:7rem">${s.verl?'Kein Punkt. Nächste Runde!':'Punkt für beide'}</span>`:`<div class="reihe"><span class="titel umriss" style="font-size:8rem">Punkt für</span><div style="zoom:1.3">${c.schild(w)}</div></div>`}<div class="reihe" style="gap:3rem">${[0,1].map(i=>`<span class="${i?'tb':'ta'}" style="background:var(--papier);border:.6rem solid var(--tinte);border-radius:1.2rem;padding:.8rem 2.2rem;font-size:4.4rem;font-weight:800"><span style="color:var(--team)">${c.name(i)}</span>: ${s.wort?.[i]?`„${GS.esc(s.wort[i])}“, `:''}${txt(d[i])}</span>`).join('')}</div></div>`},
 host(s,c){const[l,r]=K[s.liste[s.nr]],z=s.zahlen[s.nr],ra=raet(s),gi=gibt(s),wer=j=>`<b>${c.spieler(0,j)}</b> und <b>${c.spieler(1,j)}</b>`;
  const L=`<p>Runde ${s.nr+1}${verl(c)&&s.phase!=='auf'?' · <b>4 zu 4: Gleichstand zählt jetzt nicht</b>':''}</p><div class="loesung">${z}<small>1 = ${GS.esc(l)} · 10 = ${GS.esc(r)}</small></div>`,anders='<button data-act="andere" data-taste="N">Andere Skala</button>',
   /* je Team ein Feld: fuellt sich vom Handy, ohne Handy tippst du es hier */felder=()=>`<div class="reihe">${[0,1].map(i=>`<label class="reihe"><b class="${i?'tb':'ta'}" style="color:color-mix(in srgb,var(--team) 65%,#fff)">${c.spieler(i,gi)}</b>${c.handy(i,gi)?`<span>${s.wort[i]?`<b>„${GS.esc(s.wort[i])}“</b>`:'tippt noch …'}</span>`:`<input type="text" maxlength="28" style="width:190px;font-size:20px" placeholder="Begriff" data-eingabe="${i?'wortB':'wortA'}" value="${GS.esc(s.entwurf[i]||'')}">`}</label>`).join('')}</div>`;s.wort??=['',''];s.entwurf??=['',''];
  if(s.phase==='augen'&&c.handy(0,gi)&&c.handy(1,gi))return L+`<p>${wer(gi)} bekommen die Zahl aufs Handy, niemand muss die Augen zumachen. Danach laufen 30 Sekunden.</p><div class="reihe"><button class="haupt" data-act="aufshandy" data-taste="Leertaste">Zahl aufs Handy schicken</button><button data-act="zeigen">Lieber auf dem Bildschirm, Augen zu</button>${anders}</div>`;
  if(s.phase==='augen')return L+`<p>${wer(ra)} machen die Augen zu. Die Uhr läuft noch nicht.</p><div class="reihe"><button class="haupt" data-act="zeigen" data-taste="Leertaste">Augen sind zu, Zahl zeigen</button>${anders}</div>`;
  if(s.phase==='zeigen')return L+`<p>Die Zahl steht auf dem Bildschirm. ${wer(gi)} merken sie sich.</p><div class="reihe"><button class="haupt" data-act="zahl" data-taste="Leertaste">Zahl weg, 30 Sekunden starten</button>${anders}</div>`;
  if(s.phase==='zahl')return L+felder()+`<p>${wer(gi)} ${c.handy(0,gi)&&c.handy(1,gi)?'tippen je einen Begriff ein':'überlegen sich je einen Begriff. Ohne Handy flüstern sie ihn dir zu, und du tippst ihn hier ein'}${s.handy?'. Die Zahl steht nur auf ihren Handys':'. Alle dürfen wieder gucken'}.${s.handy&&!(c.handy(0,gi)&&c.handy(1,gi))?` <b>Ein Handy fehlt. Zeig die Zahl auf dem Bildschirm, ${c.spieler(0,ra)} und ${c.spieler(1,ra)} machen die Augen zu.</b>`:''}</p><div class="reihe"><button class="haupt" data-act="raten" data-taste="Leertaste">Weiter zum Raten</button><button data-act="zeigen">${s.handy?'Augen zu, Zahl auf dem Bildschirm zeigen':'Augen zu, Zahl nochmal zeigen'}</button>${anders}</div>`;
  if(s.phase==='raten')return L+`<p>${[0,1].map(i=>`${c.name(i)}: <b>${s.wort[i]?`„${GS.esc(s.wort[i])}“`:'kein Begriff'}</b>`).join(' · ')}${[0,1].every(i=>c.handy(i,ra))?'':'. <b>Wer kein Handy hat, bekommt seinen Begriff vom Partner gesagt</b>'}. ${wer(ra)} stellen ihre Zahl ${[0,1].every(i=>c.handy(i,ra))?'auf dem Handy ein':'ein. Ohne Handy zeigen sie die Finger, und du tippst die Zahl hier an'}.</p>${[0,1].map(i=>`<div class="reihe" style="flex-wrap:nowrap;gap:5px"><span style="width:130px;font-weight:800">${c.name(i)}</span>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button class="${s.tipp[i]===n?(i?'tb':'ta'):''}" style="min-width:0;padding:10px 12px" aria-pressed="${s.tipp[i]===n}" data-act="tipp" data-arg="${i}-${n}">${n}</button>`).join('')}</div>`).join('')}<div class="reihe"><button class="haupt" data-act="auf" data-taste="Leertaste" ${s.tipp[0]&&s.tipp[1]||!c.hatUhr?'':'disabled'}>Auflösen</button></div>`;
  return L+`<p>${[0,1].map(i=>`${c.name(i)}: ${s.wort[i]?`„${GS.esc(s.wort[i])}“, `:''}<b>${s.tipp[i]||'kein Tipp'}</b>`).join(' · ')}${s.fest===false?'. Der Punkt kommt gleich':''}</p><div class="reihe"><button class="haupt" data-act="weiter" data-taste="Leertaste">Nächste Runde</button></div>`}
});
Object.assign(GS.games.doppelkopf,{_zeiten:zeiten,_an:an,_gut:gut,_beide:beide});GS.games.doppelkopf._raet=raet;GS.games.doppelkopf._skala=s=>K[s.liste[s.nr]];
})();
