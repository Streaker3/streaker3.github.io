(function(){
/* Eine Farbe fuer alle vier, danach mischt jeder fuer sich. bau[i][j] = [Farbton 0..360, Kraft 0..100, Hell 0..100], note[i][j] = 0..10 oder null */
const ZEIGEN=5,BAUEN=30;
const rgb=([h,s,v])=>{s/=100;v/=100;const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return[f(5),f(3),f(1)]},hex=f=>`rgb(${rgb(f).map(x=>Math.round(x*255)).join(',')})`;
/* Farbabstand im Lab-Raum: so ungefaehr sieht ihn auch das Auge */
const lab=f=>{const[r,g,b]=rgb(f).map(x=>x>.04045?((x+.055)/1.055)**2.4:x/12.92),q=x=>x>.008856?Math.cbrt(x):7.787*x+16/116,X=q((.4124*r+.3576*g+.1805*b)/.9505),Y=q(.2126*r+.7152*g+.0722*b),Z=q((.0193*r+.1192*g+.9505*b)/1.089);return[116*Y-16,500*(X-Y),200*(Y-Z)]};
const note=(a,b)=>{const p=lab(a),q=lab(b),d=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);return Math.round(100*Math.exp(-d/28))/10};
const z=n=>n.toFixed(1).replace('.',',');
const farbe=()=>[Math.random()*360|0,35+Math.random()*60|0,40+Math.random()*55|0],viele=()=>Array.from({length:12},farbe);
const START=()=>[0,1].map(()=>[0,1].map(()=>[180,50,50])),/* Reglerstellung zu Beginn: fuer alle vier gleich und immer weit weg von der gesuchten Farbe, sonst muesste man nur bestaetigen. Anderer Farbton und als Farbe hoechstens Note 1,5 */
 anfang=F=>{let b=null,m=99;for(let k=0;k<200;k++){const f=[Math.random()*360|0,40+Math.random()*50|0,40+Math.random()*50|0],w=Math.abs((f[0]-F[0]+540)%360-180),n=note(F,f);if(w<90)continue;if(n<=1.5)return f;if(n<m){m=n;b=f}}return b||[(F[0]+180)%360,60,60]},NULL2=()=>[[null,null],[null,null]],ZU=()=>[[false,false],[false,false]];
/* Ohne Handy: einer pro Team mischt am Laptop, jede Runde der andere */
const TASTEN=[[['q','a'],['w','s'],['e','d']],[['u','j'],['i','k'],['o','l']]],MAX=[360,100,100],TEMPO=[2.6,1,1];
/* dabei = wer beim Mischen mitgemacht hat. Faellt sein Handy danach aus, zaehlt die Farbe trotzdem */const mischt=(s,c,i,j)=>s.dabei?.[i]?.[j]||jetzt(s,c,i,j),jetzt=(s,c,i,j)=>GS.teamHandy(c,i)?c.handy(i,j):j===s.nr%2;
const fest=(s,c)=>{if(s.phase!=='auf'||s.fest)return;s.fest=true;if(s.wer>=0){c.punkt(s.wer);c.ton('richtig')}else c.ton('gong')};
function aufloesen(s,c){if(s.phase==='auf')return;s.phase='auf';s.fest=false;c.uhrWeg();s.note=[0,1].map(i=>[0,1].map(j=>mischt(s,c,i,j)?note(s.farben[s.nr],s.bau[i][j]):null));
 const m=[0,1].map(i=>Math.max(...s.note[i].map(n=>n??-1))),i=m[1]>m[0]?1:0;s.best=[i,s.note[i][1]!==null&&s.note[i][1]===m[i]?1:0];s.wer=m[0]===m[1]?-1:i;
 const Q=GS.farbechtTafel,W=Q?.WANN||[.9,1.9,2.9,4.2],reihe=s.note.flat().filter(n=>n!==null).length;c.ton('trommel');W.slice(0,reihe).forEach(t=>c.ton('plopp',t));GS.nachher(s,c,(Q?.FEST||4.9)*1000,fest)}
GS.game({
 id:'farbecht',title:'Farbecht',art:'tisch',duo:'traube',bestOf:7,
 kurz:'Ich hoffe, du bist nicht farbenblind.',
 icon:`<svg viewBox="0 0 200 200"><g stroke="#1d1238" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><rect x="18" y="24" width="164" height="152" rx="18" fill="var(--papier)"/><path d="M100 24h64a18 18 0 0 1 18 18v116a18 18 0 0 1-18 18h-64z" fill="var(--dunkel)"/><path d="M42 48v104M72 48v104" fill="none"/><circle cx="42" cy="80" r="13" fill="var(--hell)"/><circle cx="72" cy="122" r="13" fill="var(--hell)"/><path d="M124 100l14 15 26-30" fill="none" stroke="var(--papier)" stroke-width="12"/></g></svg>`,
 regeln:['Alle vier sehen <b>5 Sekunden</b> lang dieselbe Farbe. Gut merken!','Dann mischt <b>jeder für sich</b> auf dem Handy: Farbton, Kraft und Helligkeit.','Dafür habt ihr <b>30 Sekunden</b>. Nicht beim Nachbarn abgucken.','Wer <b>am nächsten am Original</b> ist, holt den Punkt für sein Team.'],
 material:[],
 ablauf:['Die Farbe steht auf dem Bildschirm und auf allen Handys. Danach mischt jeder allein.','Bei jedem „Fertig“ kommt ein Ton, und auf dem Bildschirm erscheint ein Haken. Sind alle fertig oder ist die Zeit um, vergleicht die Show von selbst.','Hat ein Team kein Handy, mischt einer von ihnen hier am Laptop mit den Tasten, jede Runde der andere.'],
 fest,
 ueben:{runden:2,kann:{mix:'gemischt',fest:'Fertig gedrückt'},stand:(s,c,i,j)=>[...(s.phase!=='bereit'&&s.phase!=='zeigen'&&s.bau[i][j].join()!==(s.anf||[180,50,50]).join()?['mix']:[]),...(s.zu[i][j]?['fest']:[])],
  sagenOhne:['Gleich seht ihr 5 Sekunden lang eine Farbe. Schaut nur hin.','Dann mischt einer pro Team hier am Laptop mit den Tasten: Farbton, Kraft und Helligkeit. Die Tasten stehen auf dem Bildschirm.','Haltet die Tasten gedrückt, statt zu tippen. In der nächsten Runde ist der Partner dran.'],
  sagen:['Gleich seht ihr 5 Sekunden lang eine Farbe. Schaut nur hin, noch nichts drücken.','Dann mischt jeder für sich: Farbton sucht die Farbe aus, Kraft macht sie knallig oder grau, Hell macht sie hell oder dunkel.','Drückt „Fertig“, wenn es passt. Sind alle fertig, geht es sofort weiter.'],
  init:()=>({farben:[[28,92,96],[140,75,60]]}),naechste:'Noch eine Farbe üben'},
 init(){return{farben:viele(),nr:0,phase:'bereit',bau:START(),zu:ZU(),note:NULL2(),best:[0,0],wer:-1,fest:false}},
 actions:{zeigen(s,c){s.phase='zeigen';c.start(ZEIGEN);c.ton('gong')},fertig(s,c){aufloesen(s,c)},werten(s,c){fest(s,c)},
  weiter(s,c){fest(s,c);s.nr++;if(s.nr>=s.farben.length){s.farben=viele();s.nr=0}s.phase='bereit';s.bau=START();s.zu=ZU();s.dabei=null;s.note=NULL2();s.wer=-1;s.fest=false;s.lauf=0;c.uhrWeg();c.ton('wusch')}},
 zeitUm(s,c){if(s.phase==='zeigen'){s.phase='bauen';s.anf=anfang(s.farben[s.nr]);s.bau=[0,1].map(()=>[0,1].map(()=>s.anf.slice()));s.zu=ZU();s.dabei=[0,1].map(i=>[0,1].map(j=>jetzt(s,c,i,j)));c.start(BAUEN)}else if(s.phase==='bauen')aufloesen(s,c)},
 tastenBesetzt:(s,c)=>s.phase==='bauen'&&[0,1].some(i=>!GS.teamHandy(c,i)),ohneSchritt:s=>s.phase==='zeigen',live:['bau','zu','dabei'],
 halten(s,c,t,dt=33){if(s.phase!=='bauen'||!c.laeuft)return false;let da=false;TASTEN.forEach((T,i)=>{if(GS.teamHandy(c,i))return;const j=s.nr%2;T.forEach(([p,m],k)=>{const d=(t.has(p)?1:0)-(t.has(m)?1:0);if(d){da=true;const x=s.bau[i][j][k]+d*TEMPO[k]*dt/33;s.bau[i][j][k]=k?Math.max(0,Math.min(100,x)):(x+360)%360}})});return da},
 /* sobald alle Handys „Fertig“ gedrueckt haben */
 _alle:(s,c)=>[0,1].every(i=>GS.teamHandy(c,i)&&[0,1].every(j=>!c.handy(i,j)||s.zu[i][j])),_mischt:mischt,_aus:aufloesen,
 show(s,c){const F=s.farben[s.nr],voll=(f,k)=>`<div class="rein" data-key="${k}" style="position:absolute;inset:3rem;border:.9rem solid var(--tinte);border-radius:2.4rem;background:${hex(f)}"></div>`;
  if(s.phase==='zeigen')return voll(F,'z'+s.nr)+`<div style="position:absolute;right:7rem;top:7rem">${c.uhr()}</div>`;
  if(s.phase==='auf'){const n=s.note||[];return`<div style="position:absolute;inset:3rem 3rem 45rem;border:.9rem solid var(--tinte);border-radius:2.4rem;background:${hex(F)};display:grid;place-items:center"><span class="gross umriss" style="font-size:11rem">Original</span></div><div style="position:absolute;left:3rem;right:3rem;top:36rem;bottom:3rem;display:grid;grid-template-columns:repeat(4,1fr);gap:2rem">${[0,1].flatMap(i=>[0,1].map(j=>{const w=n[i]?.[j],b=s.best&&s.best[0]===i&&s.best[1]===j&&s.wer>=0;return`<div class="hoch ${i?'tb':'ta'}" data-key="e${s.nr}${i}${j}" style="--d:${.4+(i*2+j)*.6}s;border:.9rem solid ${b?'#ffc02e':'var(--tinte)'};border-radius:2.4rem;background:${w==null?'var(--papier)':hex(s.bau[i][j])};display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:2rem 1rem"><span class="schild ${i?'tb':'ta'}" style="font-size:${GS.passt(4.4,28,c.teams[i].spieler[j]||'Spieler 1')}rem">${c.spieler(i,j)}</span><span class="titel umriss" style="font-size:13rem;${b?'color:#ffc02e':''}">${w==null?'':z(w)}</span></div>`})).join('')}</div>`}
  return`<div class="mitte" style="gap:4rem"><div class="gross umriss rein" data-key="b${s.nr}${s.phase}">${s.phase==='bauen'?'Mischen!':'Farbe '+(s.nr+1)}</div><div class="mittel hoch" data-key="m${s.nr}${s.phase}" style="--d:.2s">${s.phase==='bauen'?'Jeder für sich, aus dem Kopf.':'Gleich 5 Sekunden merken!'}</div>${c.hatUhr?c.uhr():''}</div>`},
 host(s,c){const F=s.farben[s.nr],j0=s.nr%2,ohne=[0,1].filter(i=>!GS.teamHandy(c,i)),k=`<p>Farbe ${s.nr+1}</p>`,feld=(f,t,gr=120)=>`<div style="text-align:center"><div style="width:${gr}px;height:${gr}px;border-radius:10px;border:3px solid var(--tinte);background:${hex(f)}"></div><small>${t}</small></div>`,
   hin=ohne.length?`<p><b>${ohne.map(i=>c.name(i)).join(' und ')}</b> braucht ein Handy. Der QR-Code steht bei „Mehr“.</p>`:'';
  if(s.phase==='bereit')return k+hin+`<p class="hinweis">Auch du siehst die Farbe erst auf dem Bildschirm. So kann niemand sie bei dir ablesen.</p><div class="reihe"><button class="haupt" data-act="zeigen" data-taste="Leertaste">Farbe 5 Sekunden zeigen</button></div>`;
  if(s.phase==='zeigen')return k+`<p>Alle merken sich die Farbe. Danach geht es von selbst weiter.</p>`;
  if(s.phase==='bauen')return k+`${ohne.length?`<div class="reihe">${ohne.map(i=>feld(s.bau[i][j0],c.spieler(i,j0),220)).join('')}</div><table style="font-size:20px;border-spacing:18px 6px"><tr><th></th><th>Farbton</th><th>Kraft</th><th>Helligkeit</th></tr>${ohne.map(i=>`<tr><th>${c.name(i)}</th>${TASTEN[i].map(t=>`<td><b>${t[0].toUpperCase()}</b> mehr, <b>${t[1].toUpperCase()}</b> weniger</td>`).join('')}</tr>`).join('')}</table>`:''}<p>${[0,1].flatMap(i=>[0,1].filter(j=>c.handy(i,j)||GS.teamHandy(c,i)&&s.dabei?.[i][j]).map(j=>`${c.spieler(i,j)} ${s.zu[i][j]?'✓':c.handy(i,j)?'mischt':'Handy weg, Farbe zählt'}`)).join(' · ')}</p><div class="reihe"><button class="haupt" data-act="fertig" data-taste="Leertaste">Alle fertig, vergleichen</button></div>`;
  return k+`<div class="reihe" style="align-items:flex-start">${feld(F,'Original')}${[0,1].flatMap(i=>[0,1].filter(j=>s.note[i][j]!==null).map(j=>feld(s.bau[i][j],`${c.spieler(i,j)}: <b>${z(s.note[i][j])}</b>`))).join('')}</div><p>${s.wer<0?'Gleich gut, kein Punkt.':`Am nächsten: <b>${c.spieler(...s.best)}</b>, Punkt für ${c.name(s.wer)}${s.fest?'':' (kommt gleich)'}.`}</p><div class="reihe"><button class="haupt" data-act="weiter" data-taste="Leertaste">Nächste Farbe</button></div>`}
});
GS.games.farbecht._note=note;GS.games.farbecht._hex=hex;
})();
