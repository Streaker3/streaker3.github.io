(function(){
/* Kopfnuss: fuenf Raetsel, wer zuerst drei hat, gewinnt. Alle vier Handys bekommen dasselbe Raetsel, der Erste holt den Punkt fuer sein Team.
   Regeln, Pruefung und Zeichnung der Raetsel: games/_raetsel.js. Aufgaben: games/_raetsel-level.js (dev/raetsel-bauen.mjs). phase: bereit -> los -> ende, in der Probe vor Murdoku erkl (der Bildschirm erklaert "neben") */
const R=GS.raetsel,LV=GS_RAETSEL,FOLGE=['licht','laser','murdoku','auto','licht2'],FEST=2600;
const ART={licht:['Licht an!','Zieht die Lampen in den Raum.','Keine Ecke darf dunkel bleiben.'],laser:['Laser','Tippt die Spiegel an, dann drehen sie sich.','Der Strahl muss alle Kristalle treffen.'],murdoku:['Murdoku','In jeder Zeile und Spalte steht genau einer.','Stellt alle nach ihren Hinweisen auf.','Alle stehen? Dann drückt auf „Lösen“.'],auto:['Ausparken','Schiebt die Autos vor und zurück.','Das Taxi muss rechts raus.'],licht2:['Licht an, schwer!','Jetzt sind es vier Lampen.','Keine Ecke darf dunkel bleiben.']};
const art=s=>s.plan[s.nr%s.plan.length][0],E=s=>R[art(s)==='licht2'?'licht':art(s)],level=s=>{const[a,k]=s.plan[s.nr%s.plan.length];return k==='p'?LV.probe[a]:/* Licht ist immer der Raum aus der Vorlage */a==='licht'?LV.licht[0]:LV[a][k]??LV[a][0]};
const LEER=s=>{const a=E(s).anfang(level(s));return{phase:'bereit',st:[[a,a],[a,a]],pr:[[0,0],[0,0]],da:[[false,false],[false,false]],hilfe:0,sieger:null,wer:null,loesung:null,fest:true}};
const fest=(s,c)=>{if(s.phase!=='ende'||s.fest!==false)return;s.fest=true;if(s.sieger!==null){c.punkt(s.sieger);c.ton('richtig')}};
const loesung=s=>{const L=level(s),a=art(s),e=E(s);if(a==='laser')return L.loes;if(a!=='auto')return e.schreib(L.loes);const D=e.weg(L);let q=e.anfang(L);while(D.get(q))q=e.nachb(L,q).map(z=>z[0]).find(z=>D.get(z)===D.get(q)-1);return q};
const ende=(s,c,i,j,st)=>{c.uhrWeg();s.phase='ende';s.sieger=i;s.wer=i===null||j===null?null:[i,j];s.loesung=st||loesung(s);s.fest=false;c.ton(i===null?'wusch':'treffer');GS.nachher(s,c,FEST,fest)};
/* was auf dem Bildschirm unter jedem Namen steht */
const wieweit=(s,i,j)=>{const L=level(s),a=art(s),e=E(s),st=s.st[i][j],p=s.pr[i][j];if(a==='laser')return[p,`${Math.round(p*e.ziele(L))} von ${e.ziele(L)}`];if(a==='murdoku')return[p,`${Math.round(p*L.p.length)} von ${L.p.length}`];if(a==='auto'){const n=e.weg(L).get(st)??0;return[p,n===1?'noch 1 Zug':`noch ${n} Züge`]}return[p,Math.floor(p*100)+' %']};
const anteil=(s,st)=>{const e=E(s),L=level(s);return e.fertig(L,st)?1:Math.min(.99,e.anteil(L,st))};
const gueltig=(s,st)=>{const L=level(s),a=art(s);if(a==='laser')return st.length===L.loes.length&&/^[01]+$/.test(st);if(a==='murdoku')return st.length===L.p.length*2&&/^(\d\d|--)+$/.test(st);if(a==='auto')return R.auto.gueltig(L,st);const z=st.split(';');return z.length===L.n&&z.every(q=>/^(-|\d{1,4},\d{1,4})$/.test(q)&&(q==='-'||q.split(',').every(v=>+v<=4000)))};
const naechstes=(s,c)=>{if(s.phase==='ende')fest(s,c);s.nr++;Object.assign(s,LEER(s));if(s.ueben)s.phase=art(s)==='murdoku'?'erkl':'los';c.ton('wusch')};
GS.kopfnuss={ART,FOLGE,art,E,level,loesung,wieweit,
 zug(s,i,j,st){if(s.phase!=='los'||s.da[i][j]||!gueltig(s,st))return false;s.st[i][j]=st;const p=anteil(s,st),alt=s.pr[i][j];s.pr[i][j]=p===1?.99:p;return Math.floor(alt*100)!==Math.floor(s.pr[i][j]*100)||art(s)==='auto'},
 fertig(s,c,i,j,st){if(s.phase!=='los'||s.da[i][j]||!gueltig(s,st)||!E(s).fertig(level(s),st))return false;s.st[i][j]=st;s.pr[i][j]=1;s.da[i][j]=true;if(s.ueben)c.ton('richtig');else ende(s,c,i,j,st);return true}};
GS.game({
 id:'kopfnuss',title:'Kopfnuss',art:'tisch',duo:'minze',bestOf:5,musik:s=>s.phase==='los',
 kurz:'Löst du gern Rätsel?',
 icon:`<svg viewBox="0 0 200 200"><g stroke="#1d1238" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="M100 14c-36 0-62 25-62 58 0 24 13 36 22 48 7 9 9 15 9 24h62c0-9 2-15 9-24 9-12 22-24 22-48 0-33-26-58-62-58z" fill="var(--hell)"/><path d="M72 146h56v16q0 8-8 8l-6 14H86l-6-14q-8 0-8-8z" fill="var(--papier)"/><path d="M78 58q2-22 24-22 22 0 22 19 0 13-13 20-9 5-9 15M102 112h.1" fill="none" stroke-width="13"/></g></svg>`,
 regeln:['Alle vier bekommen <b>dasselbe Rätsel</b> aufs Handy. Reden ist erlaubt.','<b>Wer es zuerst löst</b>, holt den Punkt für sein Team.','Es gibt vier Arten: <b>Licht, Laser, Murdoku und Ausparken</b>.','<b>Drei Punkte gewinnen.</b> Bei 2:2 kommt ein schweres Lichträtsel.'],
 material:['Vier Handys, voll geladen'],
 ablauf:['Du startest jedes Rätsel. Gelöst wird am Handy, der Punkt kommt von selbst.','Hängen alle fest? „Hilfe für alle“ zeigt jedem denselben nächsten Schritt.','Ein Rätsel dauert ein bis vier Minuten, Murdoku am längsten.','Bei Murdoku drücken die Spieler am Ende selbst auf „Lösen“. Stimmt etwas nicht, sagt das Handy nur, dass es noch nicht passt.'],
 live:['st','pr'],fest,
 vorladen(){R.auto.weg(LV.auto[0])},
 ueben:{runden:4,naechste:'Nächste Übung',kann:{geloest:'Übung gelöst'},stand:(s,c,i,j)=>s.da[i][j]?['geloest']:[],
  sagen:['Vier Mini-Rätsel zum Warmwerden, damit gleich jeder weiß, wie es geht.','Bei Licht rasten die Lampen in den Ecken ein.','Bei Murdoku erst unten eine Person antippen, dann das Feld. Stehen alle, drückt ihr auf „Lösen“. Der Mörder ist der Einzige, der mit dem Opfer in einem Raum ist.','Neben einer Pflanze heißt: direkt daneben, im selben Raum. Schräg oder durch die Wand zählt nicht. Eine Ecke ist, wo zwei Wände zusammenstoßen.'],
  init(){const s={plan:[['licht','p'],['laser','p'],['murdoku','p'],['auto','p']],nr:0};return{...s,...LEER(s),phase:'los'}}},
 inhalt:s=>s.phase!=='bereit'&&!s.ueben?[['kopfnuss-'+art(s),String(s.plan[s.nr%5][1])]]:[],
 init(){const plan=FOLGE.map(a=>{const f=GS.frisch('kopfnuss-'+a,LV[a].length,i=>String(i));return[a,a==='licht'?0:f[0]]}),s={plan,nr:0,lauf:0};return{...s,...LEER(s)}},
 actions:{
  los(s,c){if(s.phase!=='bereit'&&s.phase!=='erkl')return;s.phase='los';c.ton('gong')},
  hilfe(s,c){if(s.phase==='los'){s.hilfe++;c.ton('plopp')}},
  geloest(s,c,i){if(s.phase==='los'&&!s.ueben)ende(s,c,+i,null)},
  keiner(s,c){if(s.phase==='los')ende(s,c,null)},
  neu:naechstes,weiter:naechstes},
 kommtFrei:true,kommt:s=>{const q=s.plan[(s.nr+1)%s.plan.length];return[ART[q[0]][0],ART[q[0]][1]]},
 show:()=>'',
 host(s,c){const a=art(s),A=ART[a],L=level(s),K=`<div class="loesung">${A[0]}<small>Rätsel ${s.nr+1}. ${A[1]} ${A[2]}</small></div>`,st=`<p>${[0,1].flatMap(i=>[0,1].map(j=>`<b class="${i?'tb':'ta'}">${c.spieler(i,j)}</b>: ${s.da[i][j]?'gelöst':wieweit(s,i,j)[1]}`)).join('<br>')}</p>`,mu=a==='murdoku'?`<p>Lösung: ${L.p.map((p,k)=>`${p[0]} Zeile ${(L.loes[k]/L.n|0)+1}, Spalte ${L.loes[k]%L.n+1}`).join(' · ')}. Täter: <b>${L.p[L.taeter][0]}</b></p>`:'';
  if(s.phase==='erkl')return K+'<p>Der Bildschirm zeigt, was „neben“ heißt: direkt daneben und im selben Raum. Schräg oder durch die Wand zählt nicht.</p><div class="reihe"><button class="haupt" data-act="los" data-taste="Leertaste">Übung starten</button></div>';
  if(s.phase==='bereit')return K+'<p>Lies die zwei Sätze vor, dann los. Das Rätsel erscheint auf allen Handys gleichzeitig.</p><div class="reihe"><button class="haupt" data-act="los" data-taste="Leertaste">Los!</button></div>';
  if(s.phase==='los'){if(s.ueben)return K+st+`<div class="reihe"><button class="haupt" data-act="weiter" data-taste="Leertaste">Weiter</button><button data-act="hilfe" data-taste="H">Hilfe für alle</button></div>`;return K+(GS.irgendeinHandy(c)?st:'<p>Dieses Spiel braucht die Handys.</p>')+mu+`<div class="reihe"><button data-act="hilfe" data-taste="1">Hilfe für alle${s.hilfe?` (${s.hilfe})`:''}</button><button data-act="keiner">Auflösen ohne Punkt</button>${[0,1].map(i=>`<button class="${i?'tb':'ta'}" data-act="geloest" data-arg="${i}">Punkt für ${c.name(i)}</button>`).join('')}</div>`}
  return K+mu+`<p>${s.sieger===null?'Keiner hat es gelöst.':`<b>${s.wer?c.spieler(...s.wer):c.name(s.sieger)}</b> war zuerst fertig.`}</p><div class="reihe"><button class="haupt" data-act="neu" data-taste="Leertaste">Nächstes Rätsel</button></div>`}
});
})();
