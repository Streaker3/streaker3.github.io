(function(){
/* Dinge und Vergleiche kommen aus core/silhouetten.js: [Name, '', Mass in cm, h = Hoehe / l = Breite im Bild, Wort dazu] */
const D=GS.silDinge,NR=new Map(D.map((d,i)=>[d[0],i])),P=GS.silPaare.map(p=>p.map(n=>NR.get(n))).filter(p=>p.every(i=>i!==undefined)),SP=30;
/* echte Breite und Hoehe der ganzen Form in cm, wenn das Mass cm betraegt */
const gr=(i,cm)=>{const q=GS.sil(D[i][0]);return D[i][3]==='h'?[cm*q.b/q.h,cm]:[cm,cm*q.h/q.b]};
const cm=n=>n>=100?(n/100).toLocaleString('de-DE',{maximumFractionDigits:n>=2000?0:n>=1000?1:2})+' m':n.toLocaleString('de-DE',{maximumFractionDigits:1})+' cm',wort=i=>D[i][4]||(D[i][3]==='h'?'hoch':'lang');
const paarName=([a,b])=>D[a][0]+' / '+D[b][0];
/* Frische Vergleiche zuerst, und moeglichst kein Ding zweimal am selben Abend */
function paare(){const l=GS.frisch('augenmass',P.length,i=>paarName(P[i])).map(i=>P[i]),da=new Set(),vorn=[],rest=[];for(const p of l){if(p.some(i=>da.has(i)))rest.push(p);else{vorn.push(p);p.forEach(i=>da.add(i))}}return[...vorn,...rest]}
/* Beide Formen in gemeinsamer Einheit: die laengste Seite des linken Dings ist 1. So geht kein echtes Mass aufs Handy */
const szene=s=>{const[a,b]=s.liste[s.nr],m=D[a][2],L=gr(a,m),R=gr(b,m),u=Math.max(...L),f=(i,g)=>({pfad:GS.sil(D[i][0]).pfad,b:GS.sil(D[i][0]).b,h:GS.sil(D[i][0]).h,name:D[i][0],w:g[0]/u,v:g[1]/u});return{links:f(a,L),rechts:f(b,R)}};
const leer=s=>{s.phase='stellen';s.werte=[null,null];s.fertig=[false,false];s.ab=[null,null];s.wer=null};
/* Wer im Team zieht: jede Runde der andere. Hat nur einer ein Handy, zieht immer der. -1 = kein Handy, dann zieht der Host */
const zieher=(s,c,i)=>{const j=s.nr%2;return c.handy(i,j)?j:c.handy(i,1-j)?1-j:-1};
const punkt=(s,c)=>{if(s.wer>=0&&!s.gab){s.gab=true;c.punkt(s.wer)}};
const klemm=(s,w)=>{const a=D[s.liste[s.nr][0]][2];return Math.max(a/SP,Math.min(a*SP,w))};
const bildchen=(s,i,H=120,B=300)=>{const z=szene(s),f=(s.werte[i]??D[s.liste[s.nr][0]][2])/D[s.liste[s.nr][0]][2],w=z.rechts.w*f,v=z.rechts.v*f,k=Math.min((B-32)/(z.links.w+w),(H-8)/Math.max(z.links.v,v)),x0=(B-16-(z.links.w+w)*k)/2,t=(q,x,w,v,far)=>`<g transform="translate(${x.toFixed(2)} ${(H-v*k).toFixed(2)}) scale(${(w*k/q.b).toFixed(5)})"><path d="${q.pfad}" fill="${far}"/></g>`;
 return`<svg viewBox="0 0 ${B} ${H}" style="display:block;width:100%;background:#0d0f1a;border-radius:8px">${t(z.links,x0,z.links.w,z.links.v,'#fff')}${t(z.rechts,x0+z.links.w*k+16,w,v,i?'#5b9bff':'#ff6a5e')}</svg>`};
GS.game({
 id:'augenmass',title:'Augenmaß',art:'tisch',duo:'mango',bestOf:7,ohneBett:true,musik:s=>s.phase==='stellen',
 kurz:'Weißt du, wie groß die Dinge wirklich sind?',
 icon:`<svg viewBox="0 0 200 200"><g stroke="#1d1238" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><rect x="24" y="104" width="52" height="70" rx="8" fill="var(--dunkel)"/><rect x="92" y="30" width="60" height="144" rx="8" fill="var(--papier)"/><path d="M12 176h176M174 44v116M162 58l12-16 12 16M162 146l12 16 12-16" fill="none"/></g></svg>`,
 regeln:['Auf dem Handy stehen zwei Dinge nebeneinander. Das <b>weiße stimmt</b>, das farbige hat eine falsche Größe.','Zieht es mit <b>zwei Fingern</b> auf die echte Größe. Beide Teams gleichzeitig, und keiner sieht das andere Handy.','Pro Team zieht <b>ein Handy</b>, jede Runde das andere. Flüstern ist erlaubt.','Wer <b>näher an der echten Größe</b> liegt, holt den Punkt.'],
 material:[],
 ablauf:['Beide Teams ziehen auf dem Handy und drücken Fertig. Du siehst beide Versionen, der Fernseher nicht.','Mit der Leertaste löst du auf.','Hat ein Team kein Handy, stellst du die Größe hier mit den Knöpfen ein.'],
 /* Geuebt wird mit Dingen, die im Spiel nie gesucht sind, sondern hoechstens als weisses Vergleichsding auftauchen */
 live:['werte','fertig'],fest:punkt,haengt:s=>s.phase==='auf'&&s.wer>=0&&!s.gab,
 ueben:{runden:2,kann:{zieh:'gezogen'},stand:(s,c,i,j)=>s.phase==='stellen'&&s.werte[i]!=null&&zieher(s,c,i)===j?['zieh']:[],
  sagenOhne:['Das weiße Ding hat die richtige Größe, das farbige nicht. Ihr sagt, wie groß es im Vergleich sein muss.','Sagt mir „größer“, „kleiner“ und „Stopp“, ich stelle es hier ein. Jede Runde bestimmt der andere.'],
  sagen:['Das weiße Ding hat die richtige Größe, das farbige nicht. Zieht es mit zwei Fingern groß oder klein, bis beide zusammenpassen.','Pro Team zieht nur ein Handy, jede Runde das andere. Das zweite Handy zeigt, wer dran ist.','Vergesst nicht, auf „Fertig“ zu drücken. Mit „Doch ändern“ kommt ihr zurück.'],
  init:()=>({liste:[['Mann (1,80 m)','Zimmertür'],['Bierflasche 0,5 l','Basketball']].map(p=>p.map(n=>NR.get(n)))}),naechste:'Zweite Übung: Jetzt zieht der Partner',naechsteOhne:'Zweite Übung: Jetzt sagt der Partner an'},
 inhalt:s=>[['augenmass',s.liste[s.nr]?[paarName(s.liste[s.nr])]:[]]],
 init(){const s={liste:paare(),nr:0,start:0};leer(s);return s},
 actions:{
  mal(s,c,x){const[i,f]=String(x).split('*').map(Number);if(s.phase!=='stellen')return;s.werte[i]=klemm(s,(s.werte[i]??D[s.liste[s.nr][0]][2])*f)},
  fest(s,c,i){i=+i;if(s.phase!=='stellen')return;s.fertig[i]=!s.fertig[i];if(s.fertig[i]){s.werte[i]??=D[s.liste[s.nr][0]][2];c.ton('plopp')}},
  auf(s,c){if(s.phase!=='stellen')return;const e=D[s.liste[s.nr][1]][2];s.ab=s.werte.map(w=>w==null?null:Math.abs(w/e-1)*100);const[a,b]=s.ab.map(q=>q??1e9);s.wer=Math.abs(a-b)<.05?-1:a<b?0:1;s.phase='auf';s.gab=false;c.ton('trommel');if(s.wer>=0){c.ton('richtig',3.6);const nr=s.nr;/* Punkt erst, wenn der Sieger auf dem Bildschirm steht */setTimeout(()=>c.spaeter((z,k)=>{if(z.phase==='auf'&&z.nr===nr)punkt(z,k)}),3700)}},
  weiter(s,c){if(s.phase==='auf')punkt(s,c);s.nr++;if(s.nr>=s.liste.length){s.liste=paare();s.nr=0}leer(s);c.ton('wusch')}},
 kommt:([a,b])=>[paarName([a,b]),`${cm(D[a][2])} ${wort(a)} und ${cm(D[b][2])} ${wort(b)}`],
 /* Schlichte Ersatzansicht. Gezeigt wird sonst die LED-Wand oder die 3D-Welt aus tafel/ */
 show(s,c){const[a,b]=s.liste[s.nr],auf=s.phase==='auf',G=auf?[[a,D[a][2],'var(--tinte)'],[b,s.werte[0],'#e3372b'],[b,D[b][2],'#c98600'],[b,s.werte[1],'#1f6fe0']].filter(g=>g[1]!=null):[[a,D[a][2],'var(--tinte)'],[b,null,'var(--tinte)']],M=G.map(g=>g[1]==null?gr(b,D[a][2]):gr(g[0],g[1])),k=Math.min(44/Math.max(...M.map(m=>m[1])),(148-6*G.length)/M.reduce((q,m)=>q+m[0],0));
  return`<div class="reihe" style="position:absolute;left:0;right:0;top:4rem;height:10rem"><span class="titel umriss" style="font-size:7rem">${auf?s.wer<0?'Gleich gut!':'Näher dran:':'Wie groß ist es in echt?'}</span>${auf&&s.wer>=0?c.schild(s.wer):''}</div>
  <div style="position:absolute;left:6rem;right:6rem;top:16rem;height:46rem;display:flex;align-items:flex-end;justify-content:space-around">${G.map((g,i)=>g[1]==null?`<span class="titel" style="font-size:30rem;line-height:1">?</span>`:`<svg viewBox="0 0 ${GS.sil(D[g[0]][0]).b} ${GS.sil(D[g[0]][0]).h}" style="width:${(M[i][0]*k).toFixed(2)}rem;height:${(M[i][1]*k).toFixed(2)}rem"><path d="${GS.sil(D[g[0]][0]).pfad}" fill="${g[2]}"/></svg>`).join('')}</div>
  <div style="position:absolute;left:3rem;right:3rem;top:62rem;height:.9rem;background:var(--tinte);border-radius:1rem"></div>
  <div class="titel" style="position:absolute;left:6rem;right:6rem;top:66rem;display:flex;justify-content:space-around;font-size:5rem"><span>${GS.esc(D[a][0])}${auf?' '+cm(D[a][2]):''}</span><span>${GS.esc(D[b][0])}${auf?' '+cm(D[b][2]):''}</span></div>`},
 host(s,c){const[a,b]=s.liste[s.nr],auf=s.phase==='auf',e=D[b][2],proz=i=>s.werte[i]==null?'noch nichts gezogen':`${cm(s.werte[i])}, ${Math.round(Math.abs(s.werte[i]/e-1)*100)} % zu ${s.werte[i]>e?'groß':'klein'}`;
  const k=`<p>Runde ${s.nr+1}</p><div class="loesung">${GS.esc(D[b][0])}: ${cm(e)} ${wort(b)}<small>${GS.esc(D[a][0])}: ${cm(D[a][2])} ${wort(a)}. Das ist das weiße Vergleichsding.</small></div>`;
  const teams=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:12px 0">${[0,1].map(i=>{const j=zieher(s,c,i);return`<div><p style="margin:0 0 6px"><b>${c.name(i)}</b>${auf?'':s.fertig[i]?' · fertig':j<0?' · kein Handy':' · '+c.spieler(i,j)+' zieht'}</p><div id="am-v${i}">${bildchen(s,i)}</div><p id="am-p${i}" style="margin:6px 0">${proz(i)}</p>${auf||j>=0?'':`<div class="reihe"><button data-act="mal" data-arg="${i}*0.8">−−</button><button data-act="mal" data-arg="${i}*0.95">−</button><button data-act="mal" data-arg="${i}*1.05">+</button><button data-act="mal" data-arg="${i}*1.25">++</button></div>`}</div>`}).join('')}</div>`;
  if(!auf)return k+teams+`<div class="reihe"><button class="haupt" data-act="auf" data-taste="Leertaste" ${c.ueben&&![0,1].every(i=>s.fertig[i]||s.werte[i]!=null)?'disabled':''}>${s.fertig.every(Boolean)?'Beide fertig: auflösen':'Auflösen'}</button><button data-act="weiter">Überspringen</button></div>`;
  return k+teams+`<p>${s.wer<0?'Gleich gut, kein Punkt.':`Punkt für <b>${c.name(s.wer)}</b>.`}</p><div class="reihe"><button class="haupt" data-act="weiter" data-taste="Leertaste">Nächste Runde</button></div>`}
});
GS.games.augenmass._d={D,paare,szene,zieher,klemm,SP,
 /* Host-Vorschau mitlaufen lassen, ohne bei jedem Fingerzug alles neu zu bauen */
 live(s,i){const v=document.getElementById('am-v'+i),p=document.getElementById('am-p'+i);if(v)v.innerHTML=bildchen(s,i);if(p){const e=D[s.liste[s.nr][1]][2],w=s.werte[i];p.textContent=`${cm(w)}, ${Math.round(Math.abs(w/e-1)*100)} % zu ${w>e?'groß':'klein'}`}}};
})();
