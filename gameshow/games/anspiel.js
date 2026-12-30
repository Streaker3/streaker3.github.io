(function(){
const ST=[.1,.5,1,2,4,8,15],LETZT=ST.length-1,z=n=>String(n).replace('.',',');
const css=document.createElement('style');css.textContent=`
.as-w{position:absolute;left:5rem;right:5rem;top:5rem;height:30rem;display:flex;align-items:center;justify-content:space-between}
.as-w i{width:2.2rem;height:var(--h);background:var(--papier);border:.5rem solid var(--tinte);border-radius:1.2rem;transform:scaleY(.12)}
.as-w.an i{animation:as-auf var(--dauer) linear both}@keyframes as-auf{0%,100%{transform:scaleY(.12)}4%{transform:scaleY(1)}30%{transform:scaleY(.45)}52%{transform:scaleY(.95)}74%{transform:scaleY(.5)}94%{transform:scaleY(.9)}}
.as-st{flex:1;text-align:center;font-family:var(--titel);font-weight:800;font-size:5.6rem;line-height:1;padding:1.5rem 0 1rem;border:.6rem solid var(--tinte);border-radius:1.2rem;background:var(--papier);opacity:.55}.as-st.an{opacity:1;background:var(--akzent,#ffc02e)}.as-st.war{opacity:1;background:var(--dunkel);color:var(--papier)}`;document.head.append(css);
const H=Array.from({length:44},(_,i)=>(8+20*Math.abs(Math.sin(i*1.9)*Math.cos(i*.63))+((i*37)%5)*.5).toFixed(1));
const spiele=(s,c,sek)=>{const so=s.liste[s.nr];s.fehler='';if(!so||!GS.songs)return;const nr=s.nr;GS.songs.spiel(so,sek).then(()=>{const b=GS.songs.bild(so);if(b)c.spaeter(x=>{if(x.nr===nr)x.bild=b})}).catch(e=>c.spaeter(x=>{x.fehler=e.message||'Kein Internet?'}));const n=s.liste[s.nr+1];if(n)setTimeout(()=>GS.songs.laden(n).catch(()=>{}),1500)};
const auf=(s,c,wer)=>{s.auf=true;s.wer=wer;s.lauf++;spiele(s,c,30)};
GS.game({
 id:'anspiel',title:'Null Komma Eins',art:'tisch',duo:'himmel',bestOf:9,ohneBett:true,
 kurz:'Wie schnell erkennst du deine Lieblingshits?',
 icon:`<svg viewBox="0 0 200 200"><g stroke="#1d1238" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><circle cx="100" cy="104" r="76" fill="var(--papier)"/><path d="M100 104V40a64 64 0 0 1 22 4z" fill="var(--dunkel)"/><path d="M100 28V12M84 12h32" fill="none"/><path d="M84 142V92l50-10v48" fill="none"/><ellipse cx="72" cy="143" rx="13" ry="10" fill="#1d1238"/><ellipse cx="122" cy="131" rx="13" ry="10" fill="#1d1238"/></g></svg>`,
 regeln:['Ihr hört nur <b>0,1 Sekunden</b> eines Songs. Erkannt? <b>Buzzern</b> und in <b>5 Sekunden</b> antworten.','Weiß es keiner, wird es länger: <b>0,5, dann 1, 2, 4, 8 und 15 Sekunden</b>.','<b>Titel richtig</b> = Punkt. Der Interpret allein reicht nicht.','<b>Falsch oder zu langsam?</b> Dann ist euer Team gesperrt, bis der Ausschnitt länger wird.'],
 material:['Internet (für die Songs aus der Suche)'],
 ablauf:['Eigene Songs legst du vorher auf songs.html fest.','Der Ausschnitt darf beliebig oft wiederholt werden, das verrät nichts.','Nach dem Buzzern laufen 5 Sekunden, danach zählt es von allein als falsch. „Zeit anhalten“ stoppt das.','Ohne Handys rufen die Spieler rein. Rufen beide gleichzeitig, darf das Team mit weniger Punkten zuerst.'],
 /* erster Song schon beim Zeigen der Regeln laden */vorladen(s){const so=s.liste[s.nr];if(so&&GS.songs)GS.songs.laden(so).catch(()=>{})},
 ueben:{runden:1,buzztest:true,kann:{buzz:'gebuzzert'},
  sagenOhne:['Am Anfang hört ihr nur ein Zehntel. Das reicht fast nie, also keine Panik: Der Ausschnitt wird länger.','Ruft laut rein. Es zählt der Titel, nicht der Interpret.','Falsch geraten heißt: Euer Team ist gesperrt, bis der nächste, längere Ausschnitt kommt.'],
  sagen:['Am Anfang hört ihr nur ein Zehntel. Das reicht fast nie, also keine Panik: Der Ausschnitt wird länger.','Es zählt der Titel, nicht der Interpret. Nach dem Buzzern habt ihr 5 Sekunden.','Falsch geraten heißt: Euer Team ist gesperrt, bis der nächste, längere Ausschnitt kommt.'],
  /* selbst gespieltes Kinderlied (core/songs.js), geht auch ohne Internet */init:()=>({liste:[{id:'ueben',t:'Alle meine Entchen',k:'Kinderlied, nur für die Probe',start:0}]})},
 inhalt:s=>{const so=s.stufe>=0&&s.liste[s.nr];return so?[['anspiel',so.t]]:[]},
 init(){const L=GS.songs?GS.songs.liste():[];return{liste:GS.frisch('anspiel',L.length,i=>L[i].t).map(i=>L[i]).slice(0,40),nr:0,stufe:-1,sperre:[false,false],auf:false,wer:null,lauf:0,bild:'',fehler:''}},
 actions:{
  spiel(s,c){if(s.stufe<0)s.stufe=0;s.lauf++;spiele(s,c,ST[s.stufe])},
  laenger(s,c){if(s.stufe>=LETZT)return;s.stufe++;s.sperre=[false,false];s.lauf++;spiele(s,c,ST[s.stufe])},
  falsch(s,c,i){s.sperre[+i]=true;c.ton('falsch');if(s.sperre[0]&&s.sperre[1]&&s.stufe>=LETZT)auf(s,c,null)},
  punkt(s,c,i){c.punkt(+i);c.ton('richtig');auf(s,c,+i)},
  keiner(s,c){auf(s,c,null)},
  weiter(s,c){GS.songs?.stopp(.5);s.nr=(s.nr+1)%Math.max(1,s.liste.length);s.stufe=-1;s.sperre=[false,false];s.auf=false;s.wer=null;s.bild='';s.fehler='';c.ton('wusch')}},
 kommt:so=>[so.t,so.k],
 show(s,c){const so=s.liste[s.nr];if(!so)return`<div class="mitte"><div class="gross umriss">Noch keine Songs</div><div class="mittel">Der Host muss erst welche aussuchen.</div></div>`;
  if(s.auf){const g=Math.min(13,(s.bild?150:260)/Math.max(9,...so.t.split(' ').map(w=>w.length*1.5),so.t.length*.62));return`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:7rem;padding:0 7rem">${s.bild?`<img class="klatsch" data-key="b${s.nr}" src="${GS.esc(s.bild)}" alt="" style="width:52rem;height:52rem;flex:none;border:.9rem solid var(--tinte);border-radius:2rem;box-shadow:1.4rem 1.4rem 0 var(--tinte)">`:''}<div style="display:grid;gap:3rem;justify-items:${s.bild?'start':'center'};text-align:${s.bild?'left':'center'};min-width:0"><div class="gross umriss hoch" data-key="t${s.nr}" style="--d:.2s;font-size:${g.toFixed(1)}rem;line-height:1;text-wrap:balance">${GS.esc(so.t)}</div><div class="mittel hoch" data-key="k${s.nr}" style="--d:.35s;font-size:${so.k.length>22?5:6.4}rem">${GS.esc(so.k)}</div><div class="hoch" data-key="w${s.nr}" style="--d:.6s">${s.wer===null?'<span class="titel umriss" style="font-size:6rem">Kein Punkt</span>':`<span style="display:flex;align-items:center;gap:2.4rem"><span style="zoom:1.3">${c.schild(s.wer)}</span><span class="titel umriss" style="font-size:6rem">nach ${z(ST[Math.max(0,s.stufe)])} s</span></span>`}</div></div></div>`}
  const an=s.stufe>=0,d=an?ST[s.stufe]:0;
  return`<div class="as-w ${an?'an':''}" data-key="w${s.nr}-${s.lauf}" style="--dauer:${Math.max(.18,d)}s">${H.map(h=>`<i style="--h:${h}rem"></i>`).join('')}</div>
   <div class="${an?'klatsch':'rein'}" data-key="z${s.nr}-${s.stufe}" style="position:absolute;left:0;right:0;top:34rem;text-align:center"><span class="riesig umriss" style="font-size:${an?17:14}rem">${an?z(d)+' Sek.':'Song '+(s.nr+1)}</span></div>
   <div class="reihe" style="position:absolute;left:5rem;right:5rem;top:54.5rem;gap:1.6rem">${ST.map((x,i)=>`<div class="as-st ${i===s.stufe?'an':i<s.stufe?'war':''}">${z(x)}</div>`).join('')}</div>
   <div class="reihe" style="position:absolute;left:5rem;right:5rem;top:66rem;justify-content:space-between">${[0,1].map(i=>`<div style="display:flex;align-items:center;gap:2rem">${c.schild(i)}${s.sperre[i]?`<span class="rein" data-key="g" style="font-size:3.8rem;font-weight:800;border:.5rem solid var(--tinte);padding:.6rem 1.6rem;background:var(--falsch);color:var(--papier)">gesperrt</span>`:''}</div>`).join('')}</div>`},
 host(s,c){const so=s.liste[s.nr];if(!so)return`<p>Deine Songliste ist leer.</p><div class="reihe"><a class="btn haupt" href="songs.html" target="_blank" >Songs aussuchen</a></div>`;
  const k=`<p>Song ${s.nr+1} von ${s.liste.length}</p><div class="loesung">${GS.esc(so.t)}<small>${GS.esc(so.k)}</small></div>${s.fehler?`<p><b>Der Song lässt sich nicht abspielen:</b> ${GS.esc(s.fehler)}. Nimm den nächsten.</p>`:''}`;
  if(s.auf)return k+`<div class="reihe"><button class="haupt" data-act="weiter" data-taste="Leertaste">Nächster Song</button></div>`;
  if(s.stufe<0)return k+`<div class="reihe"><button class="haupt" data-act="spiel" data-taste="Leertaste">0,1 Sekunden abspielen</button><button data-act="weiter">Überspringen</button></div>`;
  return k+`<div class="reihe"><button class="${s.stufe<LETZT?'':'haupt'}" data-act="spiel" data-taste="N">Nochmal ${z(ST[s.stufe])} s</button>${s.stufe<LETZT?`<button class="haupt" data-act="laenger" data-taste="Leertaste" ${c.gebuzzert?'disabled':''}>Länger: ${z(ST[s.stufe+1])} s</button>`:''}</div><div class="reihe">${[0,1].map(i=>`<button class="${i?'tb':'ta'}" data-act="punkt" data-arg="${i}" data-taste="${i+1}" ${s.sperre[i]?'disabled':''}>Richtig: ${c.name(i)}</button>`).join('')}</div><div class="reihe">${[0,1].map(i=>`<button data-act="falsch" data-arg="${i}" data-taste="${i?'W':'Q'}" ${s.sperre[i]?'disabled':''}>Falsch: ${c.name(i)} sperren</button>`).join('')}<button data-act="keiner" data-taste="A">Auflösen ohne Punkt</button></div>`}
});
})();
