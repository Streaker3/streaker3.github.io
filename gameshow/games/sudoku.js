(function(){
/* Sudoku mit Loesungswort. Immer das erste Spiel des Abends: beide Teams bekommen dasselbe Gitter, beide Handys im Team fuellen dasselbe Blatt.
   Buchstaben stehen im Zustand als Ziffern 0..8 (s.abc = die neun Buchstaben von A bis Z). loes/vor/feld[i] = 81 Zeichen, '.' = leer.
   Gitter werden frisch gebaut und sind allein mit "nur ein Buchstabe passt" loesbar, also leicht und eindeutig. */
const WOERTER=['PUNKTSIEG','GOLDFISCH','FRUCHTEIS','KNOBLAUCH','TRAMPOLIN','SCHUBLADE','STACHELIG','KUSCHELIG','SCHWINDEL','MORGENTAU','WOCHENTAG','STERNBILD','TEUFLISCH','SCHAUKELN','BLITZKURS','SAMTWEICH'],ERSTES='FRUCHTEIS',UEB_WORT='KOMPLIZEN',VORGABEN=43,MITTE=2;
const BIT=n=>{let c=0;while(n){n&=n-1;c++}return c},R=i=>i/9|0,S=i=>i%9,B=i=>(R(i)/3|0)*3+(S(i)/3|0);
const NACH=[...Array(81)].map((_,i)=>[...Array(81).keys()].filter(k=>k!==i&&(R(k)===R(i)||S(k)===S(i)||B(k)===B(i))));
const EINHEIT=[R,S,B].flatMap(f=>[...Array(9)].map((_,n)=>[...Array(81).keys()].filter(i=>f(i)===n)));
const frei=(g,i)=>{let m=511;for(const k of NACH[i])if(g[k]>=0)m&=~(1<<g[k]);return m};
/* volles Gitter, Zeile 5 steht schon */
function fuelle(g){let best=-1,m=0,n=10;for(let i=0;i<81;i++)if(g[i]<0){const f=frei(g,i),b=BIT(f);if(b<n){best=i;m=f;n=b;if(b<2)break}}if(best<0)return true;if(!n)return false;for(const v of GS.mischen([0,1,2,3,4,5,6,7,8]))if(m>>v&1){g[best]=v;if(fuelle(g))return true}g[best]=-1;return false}
/* so loest ein Mensch ein leichtes Sudoku */
function leicht(vor){const g=[...vor];for(let neu=true;neu;){neu=false;for(let i=0;i<81;i++)if(g[i]<0){const f=frei(g,i);if(BIT(f)===1){g[i]=Math.log2(f);neu=true}}for(const E of EINHEIT)for(let v=0;v<9;v++){if(E.some(i=>g[i]===v))continue;const w=E.filter(i=>g[i]<0&&frei(g,i)>>v&1);if(w.length===1){g[w[0]]=v;neu=true}}}return g.every(v=>v>=0)}
function baue(wort){const abc=[...wort].sort().join(''),g=Array(81).fill(-1);[...wort].forEach((b,k)=>g[36+k]=abc.indexOf(b));fuelle(g);const v=[...g],zu=GS.mischen([...Array(81).keys()]).sort((a,b)=>(R(b)===4)-(R(a)===4));let n=81,m=9;
 for(const i of zu){const mitte=R(i)===4;if(mitte?m<=MITTE:n<=VORGABEN)continue;const w=v[i];v[i]=-1;if(leicht(v)){n--;if(mitte)m--}else v[i]=w}
 const t=a=>a.map(x=>x<0?'.':x).join('');return{wort,abc,loes:t(g),vor:t(v),feld:[t(v),t(v)]}}
const setz=(t,i,v)=>t.slice(0,i)+v+t.slice(i+1),leer=t=>t.split('.').length-1;
const LEER=()=>({phase:'bereit',cur:[[null,null],[null,null]],wortDa:[false,false],sieger:null,fest:true});
const fest=(s,c)=>{if(s.phase!=='ende'||s.fest!==false)return;s.fest=true;c.punkt(s.sieger);c.ton('richtig')};
const gewonnen=(s,c,i)=>{s.phase='ende';s.sieger=i;s.fest=false;s.feld[i]=s.loes;c.ton('trommel');GS.nachher(s,c,3300,fest)};
GS.sudoku={leer,rest:(s,i)=>leer(s.feld[i]),baue,leicht,
 setze(s,c,i,k,v){if(s.phase!=='los'||s.vor[k]!=='.'||s.feld[i][k]===v)return false;s.feld[i]=setz(s.feld[i],k,v);
  /* Das Wort in der Mitte entscheidet, der Rest geht dann von selbst auf */
  if(!s.wortDa[i]&&s.feld[i].slice(36,45)===s.loes.slice(36,45)){s.wortDa[i]=true;if(s.ueben){s.feld[i]=s.loes;c.ton('treffer')}else gewonnen(s,c,i)}return true}};
GS.game({
 id:'sudoku',title:'Sudoku',art:'tisch',duo:'himmel',bestOf:1,musik:s=>s.phase==='los',
 kurz:'Buchstaben statt Zahlen. Wer findet das Wort in der Mitte?',
 icon:`<svg viewBox="0 0 200 200"><g stroke="#1d1238" stroke-linejoin="round"><rect x="18" y="18" width="164" height="164" rx="14" fill="var(--papier)" stroke-width="10"/><path d="M23 73h154v54H23z" fill="var(--hell)" stroke-width="0"/><path d="M73 20v160M127 20v160M20 73h160M20 127h160" fill="none" stroke-width="8"/></g><g fill="none" stroke="#1d1238" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M36 114l12-28 12 28M41 104h14"/><path d="M92 86v28h9q9 0 9-7.500t-9-7.500h-9h7q8 0 8-6.500t-8-6.500z"/><path d="M165 91q-5-6-11-6-12 0-12 15t12 15q6 0 11-6"/></g></svg>`,
 regeln:['In jede Zeile, jede Spalte und jeden Kasten kommt <b>jeder der neun Buchstaben genau einmal</b>.','Die <b>markierte Zeile in der Mitte</b> ergibt ein Wort.','Beide Handys im Team füllen <b>dasselbe Gitter</b>. Teilt euch auf!','Beide Teams haben dasselbe Rätsel. <b>Wer zuerst das Wort in der Mitte hat, gewinnt.</b>'],
 material:['Vier Handys, voll geladen'],
 ablauf:['Du musst nichts tun: Steht das Wort richtig in der Mitte, löst sich das Gitter von selbst auf.','Falsche Buchstaben zeigt das Handy nicht an, sonst könnte man einfach durchprobieren.','Hängen beide Teams? „Hilfe für beide“ deckt überall denselben Buchstaben auf.','Die neun Buchstaben sind ein Anagramm. Wer das Wort errät, darf es sofort eintragen.','Ohne Handys: Das Rätsel steht groß auf dem Bildschirm, jedes Team malt es ab. Du klickst dann an, wer fertig ist.'],
 live:['feld','cur','wortDa'],fest,
 ueben:{runden:1,kann:{setzen:'Buchstabe gesetzt'},tat:(s,c,i,j,f,w)=>f==='zelle'&&!/-$/.test(w)?'setzen':null,
  sagen:['Tippt ein leeres Feld an, dann unten einen Buchstaben. Ob er stimmt, sagt euch das Handy nicht.','Mit „Notizen“ schreibt ihr klein hinein, was noch möglich ist. Das sieht nur euer eigenes Handy.','Das umrandete Feld zeigt euch, wo euer Partner gerade ist.','Steht das Wort in der Mitte, löst sich alles auf und ihr habt gewonnen.'],
  sagenOhne:['Malt das Gitter vom Bildschirm ab. In jede Zeile, Spalte und jeden Kasten kommt jeder Buchstabe genau einmal.'],
  host:(s,c,{ende})=>s.genug?ende:'<div class="reihe"><button class="haupt" data-act="genug" data-taste="Leertaste">Alle haben es ausprobiert</button></div>'+GS.games.sudoku.host(s,c),
  init:()=>({...baue(UEB_WORT),phase:'los'})},
 inhalt:s=>s.phase!=='bereit'&&!s.ueben?[['sudoku',s.wort]]:[],
 /* Das Spiel faengt immer mit ERSTES an, der Host kann vor dem Start ein anderes Wort nehmen */
 init(){return{...baue(ERSTES),nr:0,lauf:0,...LEER()}},
 actions:{
  los(s,c){if(s.phase!=='bereit')return;s.phase='los';c.ton('gong')},
  anders(s){if(s.phase!=='bereit')return;const l=GS.frisch('sudoku',WOERTER.length,i=>WOERTER[i]).map(i=>WOERTER[i]).filter(w=>w!==s.wort);Object.assign(s,baue(l[0]))},
  hilfe(s,c){if(s.phase!=='los')return;/* nie in der Mitte, sonst gewinnen beide gleichzeitig */const k=[...Array(81).keys()].filter(i=>s.vor[i]==='.'&&R(i)!==4),beide=k.filter(i=>s.feld.every(f=>f[i]!==s.loes[i])),l=GS.mischen(beide.length?beide:k.filter(i=>s.feld.some(f=>f[i]!==s.loes[i])));if(l[0]===undefined)return;const i=l[0];s.vor=setz(s.vor,i,s.loes[i]);s.feld=s.feld.map(f=>setz(f,i,s.loes[i]));c.ton('plopp')},
  genug(s,c){s.genug=true;c.ton('richtig')},
  fertig(s,c,i){if(s.phase==='los'&&!s.ueben)gewonnen(s,c,+i)}},
 show:()=>'',
 host(s,c){const g=t=>`<div style="display:grid;grid-template-columns:repeat(9,1.7em);width:max-content;font:700 1.05rem/1.7 'Avenir Next',sans-serif;text-align:center;border:2px solid">${[...s.loes].map((v,i)=>`<span style="border-right:${S(i)%3===2&&S(i)<8?2:0}px solid;border-bottom:${R(i)%3===2&&R(i)<8?2:0}px solid;${R(i)===4?'background:#ffc02e;color:#1d1238;':''}opacity:${s.vor[i]==='.'?1:.55}">${s.abc[v]}</span>`).join('')}</div>`,L=`<div class="loesung">${s.wort}<small>Das Lösungswort in der Mitte. Nur du siehst das.</small></div>`,st=`<p>${[0,1].map(i=>`<b>${c.name(i)}</b>: noch ${leer(s.feld[i])} Felder${s.wortDa[i]?', hat das Wort':''}`).join('<br>')}</p>`;
  if(s.phase==='bereit')return L+'<p>Sobald du startest, erscheint das Gitter auf allen vier Handys gleichzeitig.</p><div class="reihe"><button class="haupt" data-act="los" data-taste="Leertaste">Los!</button><button data-act="anders">Anderes Wort</button></div>';
  if(s.phase==='los')return L+(GS.irgendeinHandy(c)?st:'<p>Ohne Handys: Das Rätsel steht auf dem Bildschirm.</p>')+`<div class="reihe"><button data-act="hilfe" data-taste="1">Hilfe für beide: ein Buchstabe</button>${s.ueben?'':[0,1].map(i=>`<button class="${i?'tb':'ta'}" data-act="fertig" data-arg="${i}">${c.name(i)} ist fertig</button>`).join('')}</div>${g()}`;
  return L+`<p><b>${c.name(s.sieger)}</b> hatte das Wort zuerst. Das andere Team hatte noch ${leer(s.feld[1-s.sieger])} Felder offen.</p>`}
});
})();
