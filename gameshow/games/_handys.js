/* Was die Handys in den einzelnen Spielen tun. Je Spiel wahlweise:
   buzzer(s,c,i,j) -> 'an' | 'zu' | null    gebuzzert(s,c,i,j)    weiter:true = Uhr laeuft nach einer falschen Antwort weiter
   countdown:5 = so viele Sekunden zum Antworten, danach ruft der Kern die Aktion falsch(i)    eigen:true = bild() zeigt den Buzzer selbst
   bild(s,c,i,j) -> Ansicht oder null (Ansichten: A in handy.html). leb = Werte, die sich ohne Neuaufbau aendern duerfen
   wert(s,c,i,j,feld,wert) -> 'still' = weder Bildschirm noch andere Handys muessen das sofort wissen
   zettel(s,c) -> {nr,frage,felder:[{id,name,typ}]}  geheime Antwort je Team, der Kern sammelt sie */
(function(){
const n=(x,a,b)=>{if(x===''||x==null)return null;x=Number(x);return isFinite(x)?Math.min(b,Math.max(a,x)):null},warte=(titel,text,o)=>({art:'warte',titel,text,...o});
/* "Breite,Laenge" vom Handy; den Laendernamen bestimmt immer der Host */
const pin=w=>{/* "=Land" aus der Suchleiste */if(String(w)[0]==='='){const l=GS.erde.name(String(w).slice(1));return l&&{lat:l.m[1],lon:l.m[0],land:l.n}}const[a,b]=String(w).split(',').map(Number);if(!isFinite(a)||!isFinite(b)||Math.abs(a)>90||Math.abs(b)>180)return null;return{lat:a,lon:b,land:GS.erde.finde(a,b,1500)?.n||'Auf hoher See'}};
const G=id=>GS.games[id],partner=(c,i,j)=>c.teams[i].spieler[1-j]||'Dein Partner';
const Z={
pixelbrei:{weiter:true,countdown:5,buzzer:(s,c,i)=>s.auf||!s.an?null:GS.mosaik.zu(s,i)?'zu':'an',bild:s=>s.auf?null:warte('Gleich geht’s los','Dein Handy ist der Buzzer. Schau auf den Bildschirm.')},
filmriss:{weiter:true,countdown:5,frage:'Du weißt es? Drück!',buzzer:(s,c,i)=>s.auf?null:s.allein===null||s.allein===i?'an':'zu'},
hitster:{bild:(s,c,i)=>({art:'hitster',nr:'h',ohneUhr:true,leb:{st:{...GS.hitster.stand(s,c,i),restMs:null},t:c.laeuft?{bis:Math.round(Date.now()+c.rest)}:c.hatUhr?{rest:c.rest}:null}}),
 /* Felder: hl Luecke, ht/hi Titel und Interpret, dazu die Knoepfe. Jeder Wert traegt vorn die Nummer der Karte, damit nichts Verspaetetes beim naechsten Song landet */
 wert(s,c,i,j,f,w){const g=GS.hitster,k=w.indexOf('|'),x=w.slice(k+1);if(+w.slice(0,k)!==s.nr)return'still';const ich=i===s.aktiv,l=x===''?NaN:+x;let ok=false;
  if(ich){if(f==='hl')ok=g.lege(s,c,l);else if(f==='ht')ok=g.tippe(s,c,'titel',x);else if(f==='hi')ok=g.tippe(s,c,'interpret',x);else if(f==='fertig'){g.lege(s,c,l);ok=g.fertig(s,c)}else if(f==='skip')ok=g.skip(s,c);else if(f==='weiter'&&s.phase==='AUFLOESUNG'&&s.fest)ok=g.weiter(s,c)}
  else if(f==='ein')ok=g.einspruch(s,c,l);else if(f==='passt')ok=g.passe(s,c);
  if(ok===false)return'still'}},
sudoku:{bild(s,c,i,j){if(s.phase==='bereit')return warte('Gleich geht’s los','Neun Buchstaben, ein Gitter. Die Zeile in der Mitte ergibt ein Wort.');if(s.phase==='ende')return s.fest?warte(s.sieger===i?'Gewonnen!':'Zu langsam',`Das Wort war ${s.wort}.`):s.sieger===i?warte('Wort gefunden!','Schau auf den Bildschirm.'):warte('Stopp!','Schau auf den Bildschirm.');if(s.ueben&&s.wortDa[i])return warte('Wort gefunden!',`${s.wort} stimmt. Im echten Spiel hättet ihr jetzt gewonnen.`);
  return{art:'sudoku',nr:s.wort.length+'-'+(s.lauf0||0),titel:'Die Mitte ergibt ein Wort',abc:s.abc,leb:{f:s.feld[i],v:s.vor,p:s.cur[i][1-j]}}},
 wert(s,c,i,j,f,w){if(s.phase!=='los')return'still';if(f==='roh'){w=n(w,0,80);if(w===null)return'still';s.cur[i][j]=Math.round(w);return}const m=f==='zelle'&&/^(\d{1,2})\.([0-8-])$/.exec(w);if(!m||+m[1]>80)return'still';if(!GS.sudoku.setze(s,c,i,+m[1],m[2]==='-'?'.':m[2]))return'still'}},
becher:{bild:()=>warte('Handy weglegen','Becher setzen spielt ihr ohne Handy. Viel Erfolg!')},
kopfnuss:{bild(s,c,i,j){const k=GS.kopfnuss,A=k.ART[k.art(s)];if(s.phase==='erkl')return warte('Schau auf den Bildschirm','Dort steht, was „neben“ heißt. Gleich übst du selbst.');if(s.phase==='bereit')return warte(A[0],A[1]+' '+A[2]);
  if(s.phase==='ende'){const d=s.wer&&s.wer[0]===i;return warte(s.sieger===null?'Aufgelöst':d&&s.wer[1]===j?'Du hast es!':s.sieger===i?'Gelöst!':'Zu langsam',s.sieger===i?'Der Punkt geht an euch.':'Die Lösung steht auf dem Bildschirm.')}
  return{art:'raetsel',nr:s.nr+'-'+(s.lauf||0)+'-'+k.art(s),was:k.art(s).replace('2',''),titel:A[0],text:A[2],lv:k.level(s),ueb:!!s.ueben,leb:{h:s.hilfe,st:s.st[i][j]}}},
 wert(s,c,i,j,f,w){const k=GS.kopfnuss;if(f==='zug')return k.zug(s,i,j,w)?undefined:'still';return f==='fertig'&&k.fertig(s,c,i,j,w)?undefined:'still'}},
flagge:{eigen:true,buzzer:(s,c,i)=>s.phase==='offen'&&s.loch.length?s.sperre[i]?'zu':'an':null,gebuzzert(s,c,i,j){GS.flagge.buzz(s,c,i,j);return'selbst'},
 bild(s,c,i,j){const g=GS.flagge,w=g.wert(s);if(s.phase==='bereit')return warte('Gleich geht’s los','Sucht abwechselnd Gucklöcher aus. Wer die Flagge erkennt, drückt den Buzzer.');
  if(s.phase==='offen')return{art:'flagge',nr:s.nr,team:c.teams[i].name,leb:{l:s.loch,z:s.dran===i?s.ziel:null,d:!g.voll(s)&&s.dran===i,v:g.voll(s),b:!s.loch.length?'':s.sperre[i]?'zu':'an',w,s:s.sperre[i]}};
  if(s.phase==='auf')return warte(g.NAME[g.code(s)],s.sieger===i?`${s.bekommt} ${s.bekommt===1?'Punkt':'Punkte'} für euch!`:s.sieger===null?'Keiner hatte es.':'Die anderen waren schneller.');
  const d=s.wer[0]===i,ich=d&&s.wer[1]===j,n=c.teams[s.wer[0]].spieler[s.wer[1]]||c.teams[s.wer[0]].name;
  return ich?warte('Sag das Land!','Laut und deutlich. Die erste Antwort zählt.'):warte(d?`${n} ist dran`:'Zu langsam',d?`${n} sagt jetzt das Land.`:`${n} war schneller.`)},
 wert(s,c,i,j,f,w){const g=GS.flagge;if(f==='pin'||f==='loch'){if(s.phase!=='offen'||s.dran!==i||g.voll(s))return'still';const[x,y]=String(w).split(',').map(v=>n(v,0,1));if(x==null||y==null)return'still';if(f==='pin'){s.ziel=[x,y];return}return g.loch(s,c,x,y)?undefined:'still'}
  return'still'}},
anspiel:{countdown:5,buzzer:(s,c,i)=>s.auf||s.stufe<0?null:s.sperre[i]?'zu':'an',gebuzzert(){GS.songs?.stopp(.05)},bild:s=>s.auf?null:warte('Ohren auf!','Dein Handy ist der Buzzer.')},
einerbleibt:{bild(s,c,i){const w=s.wahl?.[i],l=!!s.log?.[i];return s.phase==='wahl'?{art:'raster',nr:s.nr,fest:l,leb:{wahl:w}}:s.phase==='zu'?{art:'raster',nr:s.nr,fest:l,zu:true,leb:{wahl:w}}:s.phase==='auf'?warte(s.wer<0?'Kein Punkt':s.wer===i?'Punkt für euch!':'Punkt für die anderen','Schau auf den Bildschirm.'):warte('Handy quer halten','Gleich liegen hier zehn Felder. Tippt euren Platz an und loggt ihn ein. Eine Wahl pro Team.')},
 wert(s,c,i,j,f,w){if(s.phase!=='wahl'||c.pausiert)return'still';if(f==='fertig'){if(w==='1')return G('einerbleibt')._einloggen(s,c,i)?undefined:'still';/* zweimal getippt oder beide Partner zugleich: nicht gleich wieder ausloggen */if(Date.now()-(s.logT?.[i]||0)<1500)return'still';if(s.log)s.log[i]=false;return}
  if(f!=='wahl'||s.log?.[i])return'still';w=n(w,0,9);if(w===null)return'still';s.wahl[i]=Math.round(w)}},
rueckenpost:{weiter:true,eigen:true,buzzer:(s,c,i,j)=>s.ph!=='malen'||j!==s.nr%2?null:s.weg[i]>=G('rueckenpost')._V?'zu':'an',
 bild(s,c,i,j){const vorn=j===s.nr%2,V=G('rueckenpost')._V,rest=V-s.weg[i],zu=rest<=0,vers=zu?'Keine Versuche mehr':rest===1?'Letzter Versuch':`Noch ${rest} Versuche`;
  if(s.ph==='platz')return{art:'rolle',nr:s.nr,kopf:`Runde ${s.nr+1}`,figur:vorn?'vorne':'hinten',titel:vorn?'Empfänger':'Absender',text:!s.handy?vorn?`Setz dich nach vorne und dreh dich weg vom Bildschirm. ${partner(c,i,j)} malt dir auf den Rücken, du zeichnest auf Papier und buzzerst hier.`:`Setz dich nach hinten. Das Motiv steht gleich auf dem Bildschirm, mal es ${partner(c,i,j)} auf den Rücken.`:vorn?`Setz dich nach vorne. ${partner(c,i,j)} malt dir auf den Rücken, du zeichnest hier mit.`:`Setz dich nach hinten. Nur du siehst gleich das Motiv und malst es ${partner(c,i,j)} auf den Rücken.`,knopf:'Bereit',fest:s.bereit[i][j]};
  if(s.ph!=='malen')return null;if(!s.handy)return vorn?{art:'buzzer',nr:s.nr,zu,titel:c.teams[i].spieler[j]||'Empfänger',text:vers}:warte('Malen!','Das Motiv steht auf dem Bildschirm. Nur mit dem Finger auf den Rücken, kein Wort.');
  return vorn?{art:'zeichnen',nr:s.nr+'-'+(s.blatt||0),malt:true,zu,text:vers}:{art:'motiv',nr:s.nr,titel:'Dein Motiv',...G('rueckenpost')._motiv(s),text:'Mal es mit dem Finger auf den Rücken. Kein Wort!'}},
 wert(s,c,i,j,f,w){if(s.ph==='platz'){if(f==='fertig')s.bereit[i][j]=w==='1';return}if(s.ph!=='malen'||j!==s.nr%2)return'still';const L=s.mal[i];
  if(f==='leer')s.mal[i]=[];else if(f==='zurueck'){w=n(w,0,400);if(w!==null)L.length=Math.min(L.length,w)}
  /* "k.xxyyxxyy": Strich Nummer k, je Zahl zwei Ziffern zur Basis 36, 0..1295 */else if(f==='strich'){const m=/^([0-9a-z]{1,2})\.((?:[0-9a-z]{4})+)$/.exec(w),k=m?parseInt(m[1],36):-1;if(m&&k<400){/* fehlt ein Strich (Host gerade neu geladen), geht es trotzdem weiter */while(L.length<=k)L.push([]);if(L[k].length<4000)L[k].push(...m[2].match(/../g).map(q=>+(parseInt(q,36)/1295).toFixed(4)))}}
  return'still'}},
doppelkopf:{bild(s,c,i,j){const D=G('doppelkopf'),ra=j===D._raet(s),enden=D._skala(s),W=s.wort||['',''],kopf=`Runde ${s.nr+1}`;
  if(s.phase==='augen')return{art:'rolle',nr:'r'+s.nr,kopf,figur:ra?'denkt':'redet',titel:ra?'Du rätst':'Tippgeber',text:ra?'Mach jetzt die Augen zu.':'Gleich steht die geheime Zahl kurz auf dem Bildschirm. Danach tippst du hier einen Begriff dazu ein.'};
  if(s.phase==='auf')return null;
  if(s.phase==='zeigen')return ra?warte('Augen zu!','Nicht schummeln. Wenn es gongt, darfst du wieder gucken.'):warte('Schau auf den Bildschirm!','Merk dir die Zahl, sie ist gleich wieder weg.');
  if(s.phase==='zahl')return ra?{art:'rolle',nr:'r'+s.nr,kopf,figur:'denkt',titel:'Du rätst',text:`${partner(c,i,j)} überlegt sich gerade einen Begriff. Gleich bist du dran.`}
   :{art:'begriff',nr:'w'+s.nr,titel:'Dein Begriff',ziel:s.zahlen[s.nr],enden,fest:!!W[i],leb:{w:W[i]||s.entwurf?.[i]||''},text:W[i]?'Abgegeben. Gleich ist dein Partner dran.':'Ein Begriff, der genau zu dieser Zahl passt.'};
  if(!ra)return warte(W[i]?`„${W[i]}“`:'Kein Begriff',W[i]?`${partner(c,i,j)} sucht jetzt die Zahl. Nichts verraten!`:'Sag deinem Partner schnell einen Begriff.');
  return{art:'skala',nr:s.nr,titel:'Welche Zahl?',wort:W[i]||'',enden,fest:!!s.tipp[i],leb:{wert:s.tipp[i]||s.roh?.[i]||0},text:s.tipp[i]||W[i]?'':`${partner(c,i,j)} sagt dir einen Begriff.`}},
 wert(s,c,i,j,f,w){const D=G('doppelkopf'),ra=j===D._raet(s);if(s.phase==='zahl'&&!ra){s.entwurf??=['',''];s.wort??=['',''];if(f==='wort'){if(!s.wort[i])s.entwurf[i]=String(w).slice(0,28);return'still'}if(f==='fertig'){s.wort[i]=w==='1'?D._gut(s.entwurf[i]):'';c.ton(s.wort[i]?'plopp':'tick');D._beide(s,c);return}return'still'}
  if(s.phase!=='raten'||!ra)return'still';s.roh??=[0,0];if(f==='roh'){w=n(w,1,10);if(w&&!s.tipp[i])s.roh[i]=Math.round(w);return'still'}if(f==='fertig'){s.tipp[i]=w==='1'?s.roh[i]:0;c.ton(w==='1'?'plopp':'tick');D._beide(s,c)}}},
farbecht:{bild(s,c,i,j){const g=G('farbecht');if(s.phase==='bereit')return warte('Augen auf!','Gleich kommt eine Farbe, 5 Sekunden lang. Danach mischst du sie hier aus dem Kopf nach.');
  if(s.phase==='zeigen')return{art:'farbe',nr:s.nr,farbe:g._hex(s.farben[s.nr]),titel:'Gut merken!'};
  return s.phase==='bauen'?{art:'mischer',nr:s.nr,fest:s.zu[i][j],leb:{hsv:s.bau[i][j]}}:null},
 wert(s,c,i,j,f,w){if(s.phase!=='bauen'||!c.laeuft)return'still';if(f==='hsv'){const[h,k,v]=String(w).split(',').map((x,q)=>n(x,0,q?100:360));if(!s.zu[i][j]&&h!=null&&k!=null&&v!=null){s.bau[i][j]=[h,k,v];(s.dabei??=[[false,false],[false,false]])[i][j]=true}return'still'}
  if(f==='fertig'){const an=w==='1';/* zweimal getippt: nicht gleich wieder aufheben */if(an===s.zu[i][j]||!an&&Date.now()-(s.zuT?.[i*2+j]||0)<1500)return'still';s.zu[i][j]=an;if(an){(s.zuT??=[0,0,0,0])[i*2+j]=Date.now();c.ton('treffer')}const g=G('farbecht');if(g._alle(s,c))g._aus(s,c)}}},
augenmass:{bild(s,c,i,j){const _=GS.games.augenmass._d;if(s.phase!=='stellen')return null;const z=_.zieher(s,c,i);if(z!==j)return z<0?null:warte(`${c.teams[i].spieler[z]||'Dein Partner'} zieht`,'Beratet euch, aber leise. Nächste Runde bist du dran.');
  const a=_.D[s.liste[s.nr][0]][2];return{art:'ziehen',nr:s.nr+'-'+s.liste[s.nr],...(_.szene(s)),g:s.werte[i]==null?0:+(Math.log(s.werte[i]/a)/Math.log(_.SP)).toFixed(4),zu:s.fertig[i]}},
 wert(s,c,i,j,f,w){const _=GS.games.augenmass._d;if(s.phase!=='stellen'||_.zieher(s,c,i)!==j)return;if(f==='g'){w=n(w,-1,1);if(w===null||s.fertig[i])return'still';s.werte[i]=_.D[s.liste[s.nr][0]][2]*_.SP**w;_.live(s,i);return'still'}if(f==='wahl'&&w==='fest')GS.games.augenmass.actions.fest(s,c,i)}},
grossmaul:{bild(s,c,i,j){const B=s.bieter,M=G('grossmaul')._max(s),nr=s.nr+'-'+s.gebot;
  if(s.phase==='bieten')return B===i?{art:'zahl',nr,titel:'Euer Gebot',gross:s.gebot,text:'Mal sehen, was die anderen sagen.'}:B===null?i===s.start?{art:'gebot',nr:s.nr,start:true,max:s.ueben?3:M,titel:'Euer erstes Gebot',text:s.ueben?'Ihr fangt an. In der Probe geht es bis 3 los, danach immer eins höher.':'Ihr fangt an. Wie viele schafft ihr in 30 Sekunden?'}:warte('Die anderen fangen an','Überlegt schon mal, wie viele ihr schafft.'):{art:'gebot',nr,gebot:s.gebot,max:M,titel:'Die anderen bieten',text:s.gebot>=M?'Höher geht es nicht. Lass sie zeigen, was sie können.':`Trau dich: ${s.gebot+1}. Oder lass sie zeigen, was sie können.`};
  if(s.phase==='bereit'||s.phase==='liefern'||s.phase==='um'){return{art:'zahl',nr:'l'+s.nr,titel:B===i?'Ihr seid dran':'Zählt mit',gross:Math.max(0,s.gebot-s.n),text:s.phase==='um'?'Zeit um!':B===i?'So viele fehlen noch. Ihr dürft beide antworten.':'So viele fehlen den anderen noch.'}}return null},
 wert(s,c,i,j,f,w){const A=G('grossmaul').actions;if(s.phase!=='bieten'||s.bieter===i||s.bieter===null&&i!==s.start)return'still';
  if(f==='gebot'){w=n(w,1,G('grossmaul')._max(s));if(w&&s.bieter===null)A.gebot(s,c,i+'-'+w);return}
  /* Das Gebot steht mit drin: druecken beide Partner gleichzeitig, zaehlt nur einer */if(f!=='wahl'||s.bieter===null)return'still';if(w==='hoeher'+s.gebot)A.biete(s,c,i+'+1');else if(w==='mach'+s.gebot)A.machdoch(s,c)}},
herkunft:{bild:(s,c,i)=>s.auf?null:{art:'karte',nr:s.nr,suche:true,titel:'Woher kommt die Person?',fest:!!s.pins[i],endgueltig:true,leb:{pin:s.pins[i]||s.roh[i],...(_=>s.pins[i]?{hin:`Tipp ${s.bei[i]||1}: bis zu ${_.pkt(_.wert(s.bei[i]))}`}:{hin:`Tipp ${s.tipp} von ${_.anz(s)}`,knopf:`Für ${_.pkt(_.wert(s.tipp))} festlegen`})(G('herkunft')._h)}},
 wert(s,c,i,j,f,w){if(s.auf)return'still';if(f==='pin'&&!s.pins[i]){const p=pin(w);if(!p)return'still';s.roh[i]=p}else if(f==='fertig'){/* einmal festgelegt, bleibt der Pin */if(w!=='1'||!G('herkunft')._h.setze(s,i,s.roh[i]))return'still';c.ton('plopp')}}},
wannundwo:{bild:(s,c,i)=>s.auf?null:{art:'wannwo',nr:s.nr,heute:new Date().getFullYear(),fest:s.fertig[i],leb:{jahr:s.jahre[i],pin:s.pins[i]}},
 wert(s,c,i,j,f,w){if(s.auf)return'still';if(f==='fertig'){s.fertig[i]=w==='1';c.ton(w==='1'?'plopp':'tick');return}if(s.fertig[i])return'still';if(f==='jahr'){w=n(w,-3000,new Date().getFullYear());if(w===null)return'still';s.jahre[i]=Math.round(w)}else if(f==='pin'){const p=pin(w);if(!p)return'still';s.pins[i]=p}}},
hochhinaus:{wert(s,c,i,j,f,w){if(!s.ueben||s.phase!=='start'||f!=='fertig')return'still';s.klar[i][j]=w==='1'},bild(s,c,i,j){if(s.phase==='count')return{art:'timer',nr:'c',kurz:true,rotab:0,titel:s.nach?'Stechen! 90 Sekunden':'Finger lockern!'};
  if(s.phase==='bauen')return{art:'timer',nr:'b'+s.nach,titel:'Restzeit',leb:G('hochhinaus')._ereignis(s,j)||{}};if(s.phase==='steh')return{art:'timer',nr:'s',kurz:true,titel:'Hände weg!',leb:{titel:'Nicht wackeln',text:'Der Turm muss jetzt von allein stehen.'}};
  return s.phase==='start'&&s.ueben?{art:'rolle',nr:'klar',kopf:'Probe',figur:'denkt',titel:'Neben den Turm',text:'Leg das Handy so hin, dass du es beim Bauen siehst. Es zeigt die Zeit und deine Rolle bei Ereignissen.',knopf:'Alles klar',fest:!!s.klar?.[i]?.[j]}:s.phase==='start'?warte('Hände auf den Rücken','Leg dein Handy neben den Turm. Es wird gleich zur großen Uhr.'):s.phase==='messen'?warte('Jetzt wird gemessen','Finger weg vom Turm!'):null}}};
const rest={zettel:s=>s.ende?null:{nr:s.mal,frage:'Eure geheime Antwort',felder:[{id:'antwort',name:'Antwort'}]}};
GS.handySpiel=id=>Z[id]||(id.startsWith('eigen-')?rest:null);
})();
