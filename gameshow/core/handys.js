/* Der grosse Bildschirm fuehrt die Show. Diese Datei haelt die Leitung zu den Handys: Raum mit vier Buchstaben, wer sitzt wo, Buzzer, Uhrenabgleich.
   Plaetze: 0-0 0-1 (erstes Paar) 1-0 1-1 (zweites Paar) L (Spielleitung) */
(function(){
const LS='sdp-online-raum',ALT=12*3600e3,SITZE=['0-0','0-1','1-0','1-1'],STILL=8000,GNADE=3500;
const H=GS.handys={info:null,da:{},alle:{},aus:false,tot:false,leiter:false,start:true,beiMeldung:()=>{},beiLeiter:()=>{},neu(){letzt={}},
 sende(s,b){sitze=s;bild=b;for(const k of SITZE){const x=JSON.stringify(b[k]??null);if(letzt[k]!==x&&b[k]){letzt[k]=x;an(k,b[k])}}plaetze()},
 /* Ansicht fuer die Spielleitung, nur die Felder, die sich geaendert haben */
 pult(p){pult=p;pultLos()},eroeffne,schluss};
let sitze={},bild={},letzt={},pult=null,pultWar={},pultT=0;
let ws=null,offen=false,code='',schluessel='',gehoert=0,gemeldet=0,vorbei=false;
const G=new Map(),wer=s=>{for(const x of G.values())if(x.sitz===s)return x};
const raus=(nr,x)=>{if(offen&&ws?.readyState===1)ws.send(nr+'|'+(typeof x==='string'?x:JSON.stringify(x)))},an=(s,x)=>{const w=wer(s);if(w)raus(w.nr,x)};
function pultLos(){if(pultT)return;pultT=setTimeout(()=>{pultT=0;const w=wer('L');if(!w||!pult)return;const d={};let n=0;for(const k in pult){const x=JSON.stringify(pult[k]);if(pultWar[k]!==x){pultWar[k]=x;d[k]=pult[k];n++}}if(n)raus(w.nr,{a:'pult',d})},60)}
/* Wer noch keinen Platz hat, sieht live, was frei ist */
let platzWar='';const belegt=()=>[...SITZE,'L'].filter(wer),platzBild=()=>({a:'plaetze',sitze,belegt:belegt(),start:H.start});
function plaetze(){const x=JSON.stringify(platzBild());if(x===platzWar)return;platzWar=x;for(const g of G.values())if(!g.sitz)raus(g.nr,x)}
/* Kurz weg ist nicht weg: erst nach ein paar Sekunden melden */
const fort=new Map();function stand(){const da={};for(const s of SITZE)if(wer(s)||fort.has(s))da[s]=true;const l=!!wer('L')||fort.has('L'),neu=JSON.stringify(da)!==JSON.stringify(H.alle)||l!==H.leiter;H.alle=da;H.da={...da};H.leiter=l;plaetze();if(neu)H.beiMeldung({typ:'da'})}
function weg(nr,sofort){const g=G.get(nr);if(!g)return;G.delete(nr);const s=g.sitz;if(s&&!sofort){clearTimeout(fort.get(s));fort.set(s,setTimeout(()=>{fort.delete(s);stand()},GNADE))}stand()}
/* Buzzer: kurz sammeln, dann gewinnt die frueheste echte Druckzeit, nicht das schnellere Netz */
let warte=[];const buzzern=b=>{warte.push(b);if(warte.length===1)setTimeout(()=>{const l=warte.sort((x,y)=>x.t-y.t);warte=[];H.beiMeldung({typ:'buzz',sitz:l[0].sitz,auch:l.slice(1).map(x=>x.sitz),abstand:l[1]?Math.round(l[1].t-l[0].t):null})},190)};
const zuletzt=new Map();/* letzte Nummer je Geraet: nach einem Abriss kommt manches doppelt */
function lies(nr,p){let g=G.get(nr);const n=Date.now();
 if(p.a==='hallo'||p.a==='setz'){if(typeof p.g!=='string'||p.g.length>60)return;if(!g)G.set(nr,g={nr,g:p.g,sitz:null});g.g=p.g}
 if(!g)return raus(nr,{a:'neu'});g.gehoert=n;
 if(p.a==='hallo'){if(g.sitz){g.sitz=null;stand()}return raus(nr,platzBild())}
 if(p.a==='zeit')return raus(nr,{a:'zeit',n:p.n,t:n});
 if(p.a==='setz'){const s=p.sitz;if(s!=='L'&&!SITZE.includes(s))return;const alt=wer(s);if(alt&&alt.nr!==nr){/* selbst wieder verbunden, aber inzwischen sitzt hier jemand anderes */if(alt.g!==p.g&&p.auto)return raus(nr,{a:'weg'});if(alt.g!==p.g)raus(alt.nr,{a:'weg'});alt.sitz=null}
  g.sitz=s;clearTimeout(fort.get(s));fort.delete(s);if(s==='L'){pultWar={};raus(nr,{a:'platz',code});pultLos()}stand();if(p.name&&s!=='L')H.beiMeldung({typ:'name',sitz:s,name:String(p.name)});if(s!=='L'){if(bild[s])letzt[s]=JSON.stringify(bild[s]);raus(nr,bild[s]||{art:'warte',titel:'Verbunden',text:'Gleich geht es los.'})}return}
 if(typeof p.i!=='number'||!g.sitz)return;raus(nr,{a:'ok',i:p.i});if(p.i<=(zuletzt.get(g.g)||0))return;zuletzt.set(g.g,p.i);
 if(g.sitz==='L')return H.beiLeiter(p);
 if(p.a==='wert'){if(p.wert==='buzz')buzzern({sitz:g.sitz,t:Math.min(n,Math.max(n-700,+p.t||n))});else H.beiMeldung({typ:'wert',sitz:g.sitz,feld:String(p.feld??'').slice(0,20),wert:String(p.wert??'').slice(0,60)})}
}
function empfange(x){const n=gehoert=Date.now();if(n-gemeldet>2000){gemeldet=n;ws.send('k')}const i=x.indexOf('|');if(i<1)return;const nr=x.slice(0,i),t=x.slice(i+1),g=G.get(nr);if(!t)return weg(nr);if(t==='q'){if(!g)raus(nr,{a:'neu'});else g.gehoert=n;return}
 if(t.length>20000)return;let p;try{p=JSON.parse(t)}catch{return}if(p&&typeof p==='object')try{lies(nr,p)}catch(e){console.error(e)}}
/* ---------- Raum beim Server ---------- */
async function melde(c,s){for(let n=0;!vorbei;n++){const w=new WebSocket(RELAIS+c+'?bildschirm'),a=await new Promise(ok=>{w.onopen=()=>w.send(JSON.stringify({h:s}));w.onmessage=e=>ok(String(e.data));w.onclose=()=>ok('');setTimeout(()=>ok(''),8000)});if(a==='ok')return w;w.onmessage=w.onclose=w.onopen=null;w.close();if(a==='belegt')return null;tot(true);await new Promise(r=>setTimeout(r,Math.min(500*2**n,5000)))}return null}
let totT=0;const tot=x=>{if(!x){clearTimeout(totT);totT=0;if(H.tot){H.tot=false;H.beiMeldung({typ:'neu'})}return}if(H.tot||totT)return;totT=setTimeout(()=>{totT=0;H.tot=true;H.beiMeldung({typ:'tot'})},4000)};
const wuerfle=()=>{const Z='ABCDEFGHJKLMNPQRSTUVWXYZ';return Array.from(crypto.getRandomValues(new Uint32Array(4)),z=>Z[z%Z.length]).join('')};
function horche(w){ws=w;offen=true;gehoert=Date.now();tot(false);w.onmessage=e=>{if(w===ws)empfange(String(e.data))};w.onclose=e=>{if(w!==ws)return;if(e.code===4001){vorbei=true;offen=false;return H.beiMeldung({typ:'ersetzt'})}neuVerbinden()}}
async function neuVerbinden(){if(!offen||vorbei)return;offen=false;ws.onmessage=ws.onclose=null;ws.close();tot(true);for(const nr of[...G.keys()])weg(nr);const w=await melde(code,schluessel);if(w)horche(w)}
const merke=()=>{try{localStorage.setItem(LS,JSON.stringify({code,schluessel,zeit:Date.now()}))}catch{}};
/* frisch = neuer Abend, neuer Code. Sonst nach dem Neuladen derselbe Raum, damit die Handys einfach weiterlaufen */
async function eroeffne(frisch){let r=null;try{r=JSON.parse(localStorage.getItem(LS))}catch{}if(frisch||!r||Date.now()-r.zeit>ALT)r=null;schluessel=r?.schluessel||kennung();let w=null;if(r)w=await melde(code=r.code,schluessel);while(!w&&!vorbei)w=await melde(code=wuerfle(),schluessel);if(!w)return;merke();setInterval(merke,60000);
 /* Beim Ausprobieren auf diesem Rechner brauchen die Handys die Adresse im WLAN */let ort=location.href.replace(/[?#].*$/,'').replace(/[^/]*$/,'');if(LOKAL&&/^(localhost|127\.)/.test(location.hostname))try{const l=await(await fetch('/lan')).json();if(l.ip)ort=`http://${l.ip}:${l.port}/`}catch{}
 H.info={code,url:ort+'handy.html'+(/[?&]echt/.test(location.search)?'?echt':'')+'#'+code,ort:ort.replace(/^https?:\/\//,'').replace(/\/$/,'')};horche(w);H.beiMeldung({typ:'neu'})}
function schluss(){vorbei=true;offen=false;if(ws){ws.onclose=null;ws.close()}}
let vor=Date.now();setInterval(()=>{const n=Date.now();if(n-vor>5000){gehoert=n;for(const g of G.values())g.gehoert=n}vor=n;if(!offen)return;for(const g of[...G.values()])if(n-g.gehoert>STILL)weg(g.nr);if(n-gehoert>STILL)return neuVerbinden();if(n-gehoert>2500)try{ws.send('p')}catch{}},2000);
})();
