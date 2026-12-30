(function(){
/* Hitster: Eigenes Spiel (streaker3.github.io/hitster) als Vorschau in der Show. Aussehen, Toene und Handyansicht kommen aus seinem Projekt (hitster/, gebaut von dev/hitster-bauen.mjs),
   hier stehen nur die Regeln fuer zwei Teams, Ablauf wie in seinem server/spiel.ts:
   LOBBY -> HOEREN (3 s) -> PLATZIEREN (60 s) -> EINSPRUCH (10 s) -> AUFLOESUNG -> naechstes Team ... -> ENDE
   s.aktiv legt, das andere Team darf mit einem Chip Einspruch erheben. s.luecke/s.ein = Luecke 0..n in der Zeitleiste von s.aktiv */
/* VON: aeltere Lieder bleiben in core/platten.js, kommen aber nicht dran */const VON=1970,BIS=2025,ZIEL=7,HOER=3,LEGEN=60,EIN=10,ZEIGEN=1.6,AUF=20,SIEG=9,SPANNUNG=2600,CHIPS=2,MAX=5,A='https://audio-ssl.itunes.apple.com/itunes-assets/',FARBEN=['#e8582c','#2c5f9e'],e=GS.esc;
const P=()=>window.GS_PLATTEN||[],karte=i=>{const p=P()[i];return{id:'a'+p[3],titel:p[0],interpret:p[1],jahr:p[2]}};
const song=i=>{const p=P()[i];return p?{...karte(i),titelAuch:p[6]||[],interpretAuch:p[7]||[],audioUrl:p[4].startsWith('http')?p[4]:A+p[4],itunesId:p[3],cover:p[5]}:null};
const passt=(K,l,j)=>l!==null&&(l<1||K[l-1].jahr<=j)&&(l>=K.length||j<=K[l].jahr);
const dran=s=>s.karten[s.aktiv],taste=()=>Math.random().toString(16).slice(2,14);
const neuGenug=i=>P()[i]?.[2]>=VON;
/* naechste Karte aufdecken: erst wenn die Musik wirklich laeuft, laeuft auch die Zeit */
const zieh=(s,c)=>{c.uhrWeg();s.nr++;Object.assign(s,{phase:'HOEREN',luecke:null,ein:null,passt:false,text:{titel:'',interpret:''},auf:null,fest:true,hoert:false,fehler:''});s.liste=s.liste.filter(neuGenug);if(s.liste.length<2)s.liste.push(...GS.mischen(P().map((_,i)=>i).filter(neuGenug)).slice(0,40));s.song=s.liste.shift();s.audio=taste()};
const zug=(s,c,i)=>{s.aktiv=i;s.vorbei=null;zieh(s,c)};
const laeuft=(s,c)=>{if(s.phase!=='HOEREN'||s.hoert)return;s.hoert=true;s.pannen=0;s.fehler='';c.start(HOER)};
const kaputt=(s,c)=>{if(s.phase!=='HOEREN'||s.hoert)return;if(++s.pannen>=3){s.pannen=0;s.fehler='Die Musik lädt nicht. Ist das Internet da?';return}zieh(s,c)};
/* Einspruch geht nur mit Chip */
const zu=(s,c)=>{c.uhrWeg();s.phase='EINSPRUCH';if(!s.chips[1-s.aktiv])return auf(s,c);c.start(EIN)};
const auf=(s,c)=>{const K=dran(s),k=karte(s.song),g=1-s.aktiv,ok=passt(K,s.luecke,k.jahr),eOk=s.ein!==null&&passt(K,s.ein,k.jahr),wer=ok?s.aktiv:eOk?g:null,t=window.GS?.hitsterKern?.text(P(),P()[s.song],s.text.titel,s.text.interpret)||{titelOk:false,interpretOk:false},chip=t.titelOk&&t.interpretOk&&s.chips[s.aktiv]<MAX;
 s.auf={karte:k,aktiv:s.aktiv,leiste:[...K],luecke:s.luecke,richtig:ok,wer,ein:s.ein===null?[]:[{i:g,luecke:s.ein,richtig:eOk}],text:{...s.text,...t},chip};
 if(chip)s.chips[s.aktiv]++;if(wer!==null){const Z=s.karten[wer];let p=wer===s.aktiv?s.luecke:Z.findIndex(x=>x.jahr>k.jahr);if(p<0)p=Z.length;s.karten[wer]=[...Z.slice(0,p),k,...Z.slice(p)]}
 s.verlauf.push(k);s.phase='AUFLOESUNG';s.fest=false;if(wer!==null&&s.karten[wer].length>=ZIEL)s.sieger=wer;c.start(s.sieger===null?AUF:SIEG);GS.nachher(s,c,SPANNUNG,fest)};
/* Punkt erst, wenn es auf dem Bildschirm zu sehen ist */
const fest=(s,c)=>{if(s.phase!=='AUFLOESUNG'||s.fest!==false)return;s.fest=true;if(s.auf.wer!==null)c.punkt(s.auf.wer)};
const weiter=(s,c)=>{if(s.phase!=='AUFLOESUNG')return;fest(s,c);if(s.sieger===null||s.ueben)return s.sieger!==null&&s.ueben?neuAnfang(s,c):zug(s,c,1-s.aktiv);c.uhrWeg();s.phase='ENDE';lied(s,0)};
const neuAnfang=(s,c)=>{s.karten=s.karten.map(k=>k.slice(0,1));s.sieger=null;zug(s,c,1-s.aktiv)};
/* am Ende laufen die Songs des Siegers, einer nach dem anderen */
const geholt=s=>s.sieger===null?[]:s.verlauf.filter(k=>s.karten[s.sieger].some(x=>x.id===k.id)).map(k=>P().findIndex(p=>'a'+p[3]===k.id)).filter(i=>i>=0);
const lied=(s,n)=>{const l=geholt(s);s.lied=l.length?n%l.length:0;s.song=l[s.lied]??null;s.audio=s.song===null?null:taste()};
const legbar=(s,c)=>(s.phase==='HOEREN'||s.phase==='PLATZIEREN')&&!c.pausiert,gueltig=(s,l)=>Number.isInteger(l)&&l>=0&&l<=dran(s).length;
const H=GS.hitster={VON,BIS,ZIEL,MAX,passt,karte,
 /* Eingaben, vom Handy oder vom Host. false = nichts passiert */
 lege(s,c,l){if(!legbar(s,c)||!gueltig(s,l)||s.luecke===l)return false;s.luecke=l},
 tippe(s,c,was,t){t=String(t).slice(0,60);if(!legbar(s,c)||s.text[was]===t)return false;s.text[was]=t},
 fertig(s,c){if(s.phase!=='PLATZIEREN'||s.luecke===null)return false;zu(s,c)},
 skip(s,c){if(s.phase!=='PLATZIEREN'||s.chips[s.aktiv]<1)return false;s.chips[s.aktiv]--;const k=karte(s.song);zieh(s,c);s.vorbei=k},
 einspruch(s,c,l){if(s.phase!=='EINSPRUCH'||s.ein!==null||s.passt||!gueltig(s,l)||l===s.luecke||s.chips[1-s.aktiv]<1)return false;s.chips[1-s.aktiv]--;s.ein=l;c.start(Math.min(ZEIGEN,Math.max(.1,c.rest/1000)))},
 passe(s,c){if(s.phase!=='EINSPRUCH'||s.ein!==null)return false;s.passt=true;auf(s,c)},
 weiter,
 /* Spielstand so, wie ihn die Oberflaeche erwartet. i = Team am Handy, sonst grosser Bildschirm. bis statt restMs: Handys rechnen selbst */
 stand(s,c,i){const a=s.auf,da=s.phase!=='LOBBY',T=c.hatUhr,id=x=>x===null||x===undefined?null:String(x);
  return{code:'SHOW',phase:s.phase,nr:s.nr,restMs:T?c.rest:null,dauerMs:T?c.dauer:null,pause:c.pausiert||T&&!c.laeuft&&c.rest>0?'hand':null,stumm:false,auswahl:{jahre:[],richtungen:[],sprache:'alle'},anzahl:P().length,chipLeicht:false,einspruchSek:EIN,ziel:ZIEL,
   spieler:[0,1].map(t=>({id:id(t),name:c.teams[t].name,farbe:FARBEN[t],chips:da?s.chips[t]:0,karten:da?s.karten[t]:[],verbunden:true})),aktiv:da&&s.phase!=='ENDE'?id(s.aktiv):null,luecke:s.luecke,
   einsprueche:s.ein===null?[]:[{spieler:id(1-s.aktiv),luecke:s.ein}],gepasst:s.passt?[id(1-s.aktiv)]:[],uebersprungen:s.vorbei||null,
   aufloesung:s.phase==='AUFLOESUNG'&&a?{karte:a.karte,aktiv:id(a.aktiv),zeitleiste:a.leiste,luecke:a.luecke,richtig:a.richtig,gewinner:id(a.wer),einsprueche:a.ein.map(x=>({spieler:id(x.i),luecke:x.luecke,richtig:x.richtig})),text:a.text,chipBekommen:a.chip}:null,
   sieger:s.phase==='ENDE'&&s.sieger!==null?[id(s.sieger)]:[],siegerlied:s.phase==='ENDE'&&s.song!==null&&P().length?'a'+P()[s.song][3]:null,liedAus:false,verlauf:s.phase==='ENDE'?s.verlauf:[],uebrig:s.liste.length,probe:!!s.ueben,
   ...(i===undefined?{audio:da?s.audio:null}:{ich:{id:id(i),titel:i===s.aktiv?s.text.titel:'',interpret:i===s.aktiv?s.text.interpret:''}})}}};
GS.game({
 id:'hitster',title:'Hitster',art:'tisch',duo:'mango',bestOf:2*(ZIEL-1)-1,ohneBett:true,stummeUhr:true,ohneSchritt:s=>s.phase!=='PLATZIEREN',
 /* eigene Seite statt LED-Wand, siehe core/show.js */rahmen:'hitster/tv.html',
 kurz:'Weißt du, aus welchem Jahr ein Song ist?',
 icon:`<svg viewBox="0 0 200 200"><g stroke="#1d1238" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M8 62q46-14 92 6 46-20 92-6l-4 24q-2 60-44 60-34 0-40-46-4-8-8 0-6 46-40 46-42 0-44-60z" fill="var(--dunkel)"/><circle cx="54" cy="100" r="31" fill="var(--papier)"/><circle cx="146" cy="100" r="31" fill="var(--papier)"/><circle cx="54" cy="100" r="23" fill="var(--dunkel)" stroke-width="4"/><circle cx="146" cy="100" r="23" fill="var(--dunkel)" stroke-width="4"/><circle cx="54" cy="100" r="9" fill="var(--hell)" stroke-width="4"/><circle cx="146" cy="100" r="9" fill="var(--hell)" stroke-width="4"/></g></svg>`,
 regeln:[`Ein Song läuft, er ist von <b>${VON} bis heute</b>. Steckt ihn richtig in <b>eure Zeitleiste</b>.`,'Liegen die anderen falsch? <b>Einspruch</b> kostet einen Chip und schnappt euch die Karte.','Titel <b>und</b> Interpret getippt? Das gibt einen <b>Chip</b> dazu.',`Ihr seid abwechselnd dran. Wer zuerst <b>${ZIEL} Karten</b> hat, gewinnt.`],
 material:['Internet (für die Lieder)'],
 ablauf:['Alles läuft über die Handys. Beide im Team sehen dieselbe Zeitleiste, einer drückt auf „Bestätigen“.','Jedes Team startet mit einer Karte und zwei Chips. Mit einem Chip dürft ihr einen Song auch überspringen.','Gleiches Jahr wie eine Karte in der Leiste? Dann zählt davor und dahinter.','Nach dem Aufdecken geht es von selbst weiter, oder ein Handy vom Team am Zug drückt auf „Weiter“.','Ohne Handys rufen die Teams dir ihre Lücke zu, du klickst sie hier an.'],
 /* erst die Siegesanzeige von Hitster, dann zurueck in die Show */siegErst:s=>s.phase==='ENDE',
 fest,vorladen(s){if(P()[s.liste[0]])new Image().src='hitster/platten_quer.webp'},
 /* laeuft im Host nach jeder Aenderung: Musik, Effekte und Pegel (hitster/ton.js) */
 vorher(s,c){GS.hitsterTon?.stand(H.stand(s,c),{song:s.song===null?null:song(s.song),naechster:s.phase==='ENDE'?null:song(s.liste[0]),audio:s.audio,setzePause:()=>c.spaeter((s,c)=>{if(s.phase==='HOEREN')kaputt(s,c)}),tonKaputt:a=>c.spaeter((s,c)=>{if(a===s.audio)kaputt(s,c)})},
  (n,d)=>c.spaeter((s,c)=>{if(d.audio!==s.audio)return;if(n==='host:ton')d.laeuft?laeuft(s,c):kaputt(s,c);if(n==='host:siegerlied'&&s.phase==='ENDE')lied(s,s.lied+1)}))},
 ueben:{runden:999,kann:{legen:'Karte gelegt'},tat:(s,c,i,j,f)=>f==='hl'&&i===s.aktiv?'legen':null,
  sagen:['Zieht die Karte auf dem Handy in die Zeitleiste oder tippt auf ein Plus. Oben ist früher, unten später.','Beide Handys im Team zeigen dasselbe. Sprecht euch ab, dann drückt einer auf „Bestätigen“.','Danach können die anderen Einspruch einlegen. Das kostet einen Chip.'],
  sagenOhne:['Zwischen den Karten sind Lücken. Ruft mir zu, in welche Lücke der Song gehört.']},
 inhalt:s=>s.verlauf.map(k=>['hitster',k.titel+'|'+k.interpret]),
 init(){const L=P(),l=L.length?GS.frisch('hitster',L.length,i=>L[i][0]+'|'+L[i][1]).filter(neuGenug).slice(0,80):[],/* Startkarten aus der Mitte */start=[0,1].map(()=>{const m=l.findIndex(i=>L[i][2]>=1980&&L[i][2]<=2008);return m<0?null:l.splice(m,1)[0]});
  return{phase:'LOBBY',nr:0,aktiv:Math.random()*2|0,liste:l,karten:start.map(i=>i===null?[]:[karte(i)]),chips:[CHIPS,CHIPS],luecke:null,ein:null,passt:false,text:{titel:'',interpret:''},auf:null,fest:true,song:null,audio:null,hoert:false,fehler:'',pannen:0,vorbei:null,verlauf:[],sieger:null,lied:0,lauf:0}},
 zeitUm(s,c){c.uhrWeg();if(s.phase==='HOEREN'){s.phase='PLATZIEREN';c.start(LEGEN)}else if(s.phase==='PLATZIEREN')zu(s,c);else if(s.phase==='EINSPRUCH')auf(s,c);else weiter(s,c)},
 actions:{
  los(s,c){GS.hitsterTon?.frei();if(s.phase==='LOBBY'&&P().length)zug(s,c,s.aktiv)},
  nochmal(s,c){GS.hitsterTon?.frei();if(s.phase==='HOEREN'&&!s.hoert){s.fehler='';s.audio=taste()}},
  lege(s,c,l){if(H.lege(s,c,+l)!==false&&!GS.teamHandy(c,s.aktiv)&&s.phase==='PLATZIEREN')H.fertig(s,c)},fertig(s,c){H.fertig(s,c)},
  einspruch(s,c,l){H.einspruch(s,c,+l)},passe(s,c){H.passe(s,c)},
  wusste(s,c){if(!legbar(s,c))return;const p=P()[s.song];s.text=s.text.titel===p[0]&&s.text.interpret===p[1]?{titel:'',interpret:''}:{titel:p[0],interpret:p[1]}},
  song(s,c){if(legbar(s,c))zieh(s,c)},weiter(s,c){weiter(s,c)}},
 kommtFrei:true,kommt:s=>{const p=s.phase==='ENDE'?null:P()[s.liste[0]];return p&&[p[0],`${p[1]}, ${p[2]}`]},kommtWeg(s){s.liste.push(s.liste.shift())},
 show:()=>'',
 host(s,c){if(!P().length)return'<p>Die Liederliste fehlt (core/platten.js).</p>';const n=c.name(s.aktiv),g=c.name(1-s.aktiv),K=dran(s),p=s.song===null?null:P()[s.song],tl=`<div class="loesung">${p?`${p[2]}: ${e(p[0])}<small>${e(p[1])}</small>`:''}</div>`,stand=`<p>${[0,1].map(i=>`<b>${c.name(i)}</b>: ${s.karten[i].length} von ${ZIEL} Karten, ${s.chips[i]} ${s.chips[i]===1?'Chip':'Chips'}`).join('<br>')}</p>`,
   lk=(act,an,weg)=>`<div class="reihe">${Array.from({length:K.length+1},(_,l)=>`<button class="${an===l?'gewaehlt':''}" data-act="${act}" data-arg="${l}" ${l===weg?'disabled':''}>${l===0?'vor '+K[0].jahr:l===K.length?'nach '+K[l-1].jahr:`${K[l-1].jahr} bis ${K[l].jahr}`}</button>`).join('')}</div>`;
  if(s.phase==='LOBBY')return`<div class="loesung">Hitster<small>Jedes Team startet mit einer Karte und zwei Chips. ${n} fängt an.</small></div><div class="reihe"><button class="haupt" data-act="los" data-taste="Leertaste">Musik ab!</button></div>`;
  if(s.phase==='HOEREN'||s.phase==='PLATZIEREN')return`<p><b>${n}</b> ist dran.${s.phase==='HOEREN'?s.hoert?' Kurz reinhören …':' Der Song lädt …':''}</p>${tl}${s.fehler?`<p><b>${e(s.fehler)}</b></p>`:''}${!s.hoert&&s.phase==='HOEREN'?'<div class="reihe"><button data-act="nochmal" data-taste="N">Nochmal versuchen</button></div>':''}${lk('lege',s.luecke)}<div class="reihe">${s.phase==='PLATZIEREN'&&s.luecke!==null?'<button class="haupt" data-act="fertig" data-taste="Leertaste">Karte liegt</button>':''}<button data-act="wusste" class="${s.text.titel===p[0]&&s.text.interpret===p[1]?'gewaehlt':''}">Titel und Interpret gewusst</button><button data-act="song">Anderer Song</button></div>${stand}`;
  if(s.phase==='EINSPRUCH')return`<p>Will <b>${g}</b> Einspruch einlegen? ${s.luecke===null?`${n} hat nichts gelegt.`:''}</p>${tl}${s.ein===null?lk('einspruch',null,s.luecke):'<p>Einspruch liegt.</p>'}<div class="reihe">${s.ein===null?'<button class="haupt" data-act="passe" data-taste="Leertaste">Kein Einspruch, aufdecken</button>':''}</div>${stand}`;
  if(s.phase==='AUFLOESUNG')return`${tl}<p>${s.auf.richtig?`${n} liegt richtig.`:s.auf.wer!==null?`${g} schnappt sich die Karte.`:'Niemand bekommt die Karte.'}${s.auf.chip?` ${n} bekommt einen Chip.`:''}</p><div class="reihe"><button class="haupt" data-act="weiter" data-taste="Leertaste">${s.sieger===null?'Weiter':'Zur Siegesanzeige'}</button></div>${stand}`;
  return`<div class="loesung">${s.sieger===null?'Vorbei':c.name(s.sieger)+' gewinnt'}<small>Die Siegesanzeige läuft auf dem Bildschirm, dazu die Songs des Siegers. Zurück in die Show geht es mit dem großen Knopf.</small></div>${stand}`}
});
})();
