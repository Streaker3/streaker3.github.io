/* Fernbedienung der Spielleitung: zeigt, was der grosse Bildschirm schickt, und meldet jeden Fingertipp zurueck */
(function(){
const code=location.hash.slice(1).toUpperCase().replace(/[^A-Z]/g,'').slice(0,4),$=i=>document.getElementById(i),esc=GS.esc,merk={get(k){try{return localStorage.getItem('sdp-'+k)}catch{return null}},set(k,v){try{localStorage.setItem('sdp-'+k,v)}catch{}}};
let g=merk.get('g');if(!g)merk.set('g',g=kennung());
if(code.length!==4)return location.replace('handy.html'+location.search);
const spiel=$('spiel'),kopf=$('kopf'),fuss=$('fuss'),dran=$('dran'),blatt=$('blatt'),ueber=$('ueber'),netz=$('netz'),main=document.querySelector('main');
let P={},versatz=0,mehrAuf=false,seit=0,stWar='',keyWar='',phWar='',gesperrt=0;
/* ---------- Uhr mit dem grossen Bildschirm abgleichen ---------- */
let n=0,ab=0,best=1e9;const frage=()=>{if(n-->0)d.sende({a:'zeit',n:ab=Date.now()})},uhrAn=p=>{const b=Date.now();if(p.n!==ab)return;if(b-ab<best){best=b-ab;const v=p.t-(ab+b)/2;if(Math.abs(v-versatz)>15){versatz=v;zeige()}}setTimeout(frage,60)};
const zeiten=h=>String(h||'').replace(/data-bis="(\d+)"/g,(_,x)=>`data-bis="${Math.round(+x-versatz)}"`);
/* ---------- Anzeigen ---------- */
function zeige(){if(P.html===undefined)return;document.body.className=P.art||'';const h=P.haupt;
 GS.setzeUhr(P.uhr?{...P.uhr,ende:P.uhr.ende-versatz}:null);
 GS.morph(kopf,`<h1>${esc(P.titel)}</h1><div class="stand">${P.stand?P.stand.map((x,i)=>`<span class="${i?'tb':'ta'}"><i>${esc(x.n)}</i><b>${x.p}</b></span>`).join('')+`<small>${esc(P.wofuer)}</small>`:'<small style="color:var(--leise);text-transform:none;font:500 15px/1 var(--text)">Du leitest die Show</small>'}</div>${P.mehr||P.pause===2?'<div class="rechts"><button class="btn" data-mehr>Mehr</button></div>':''}`);
 dran.hidden=!P.jetzt;if(P.jetzt)GS.morph(dran,`<b>Jetzt</b><span>${esc(P.jetzt)}</span>`);
 GS.morph(spiel,zeiten(P.html));if(P.ph!==phWar){phWar=P.ph;document.documentElement.classList.remove('gelesen')}if(P.key!==keyWar){keyWar=P.key;main.scrollTop=0}
 if(P.st!==stWar){stWar=P.st;seit=Date.now();gesperrt=0;setTimeout(frei,(P.frist||300)+10)}
 const u=P.uhr;GS.morph(fuss,`${u?`<div id="uhrband" data-key="uhr"><b data-uhr></b><button class="btn mini" data-h="zeit" data-arg="-10">−10</button><button class="btn mini" data-h="zeit" data-arg="10">+10</button><span class="fuell"></span><button class="btn" data-h="uhr">${u.laeuft?'Uhr anhalten':'Uhr weiter'}</button></div>`:''}<button class="btn" id="zurueck" data-key="z" data-h="undo" ${P.undo?'':'disabled'} aria-label="Letzten Schritt zurücknehmen: ${esc(P.undo)}">Zurück</button>${h?`<button id="weiter" data-key="w" class="${h.k} ${h.t.length>26?'lang':''} ${h.ruhig?'ruhig':''}" data-h="${esc(h.h)}" data-act="${esc(h.act)}" ${h.arg!==null?`data-arg="${esc(h.arg)}"`:''} ${h.zu?'disabled':''}>${esc(h.t)}</button>`:`<div class="wartet gross" data-key="x">${esc(P.wartet)}</div>`}`);
 GS.morph(ueber,zeiten(P.ueber));frei();blattZeigen()}
const frei=()=>{const b=$('weiter');if(b)b.classList.toggle('warte',Date.now()-seit<(P.frist||300)||!!gesperrt)};
function blattZeigen(){blatt.hidden=!mehrAuf;if(!mehrAuf)return;GS.morph(blatt,`<div><div class="zeile" style="align-items:center"><h2 style="flex:1">Mehr</h2><button class="btn" data-mehr style="flex:none">Schließen</button></div><div class="zeile">${P.pause?`<button class="btn" data-h="pause">${P.pause===2?'Pause beenden':'Pause machen'}</button>`:''}<button class="btn" data-h="abend">Korrigieren</button><button class="btn" data-h="hilfe">Hilfe</button></div><aside>${P.mehr||''}</aside><button class="btn neustart" data-h="neustart">Alles neu starten</button></div>`)}
/* ---------- Bedienen ---------- */
const wach=async()=>{try{await navigator.wakeLock.request('screen')}catch{}};
document.addEventListener('click',e=>{wach();const m=e.target.closest('[data-mehr]');if(m||e.target===blatt){mehrAuf=!mehrAuf;return blattZeigen()}
 const b=e.target.closest('[data-h],[data-act]');if(!b||b.disabled||!d.da)return;const gross=b.id==='weiter';
 if(gross){/* gerade erst erschienen oder schon gedrueckt: nicht doppelt weiterdruecken */if(Date.now()-seit<(P.frist||300)||gesperrt)return;gesperrt=setTimeout(()=>{gesperrt=0;frei()},2500);frei();/* Probe: Der Text zum Vorlesen rutscht nach dem ersten Schritt nach unten */if(P.ph==='ueben'){document.documentElement.classList.add('gelesen');main.scrollTop=0}}
 navigator.vibrate?.(gross?25:12);d.sicher({a:'klick',h:b.dataset.h||'',act:b.dataset.act||'',arg:b.dataset.arg??null,...(gross?{st:P.st}:{})});
 if(blatt.contains(b)&&/^(pause|abend|hilfe|qr|schaetz|abbruch|neustart|willkommen|sieg)$/.test(b.dataset.h||'')&&!b.dataset.scharf){mehrAuf=false;blattZeigen()}});
const feld=i=>({sch:i.dataset.sch,eingabe:i.dataset.eingabe,team:i.dataset.team,sp:i.dataset.sp}),da=i=>i?.matches?.('input')&&(i.dataset.sch??i.dataset.eingabe??i.dataset.team)!==undefined;let auf=false,ts=0,tn=null;
const raus=()=>{clearTimeout(ts);ts=0;if(tn){const x=tn;tn=null;d.sicher(x)}};
document.addEventListener('focusin',e=>{if(da(e.target))auf=true});
document.addEventListener('input',e=>{if(!da(e.target))return;tn={a:'ein',d:feld(e.target),wert:e.target.value,...(auf?{auf:1}:{})};auf=false;ts||=setTimeout(raus,120)});
document.addEventListener('focusout',e=>{if(!da(e.target))return;raus();d.sicher({a:'ein',d:feld(e.target),wert:e.target.value,zu:1})});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input'))e.target.blur()});
/* ---------- Leitung ---------- */
let zuT=0;const ende=(t,p)=>{document.body.className='';P={};kopf.innerHTML=fuss.innerHTML=ueber.innerHTML='';dran.hidden=blatt.hidden=true;spiel.innerHTML=`<div class="voll"><h1>${t}</h1><p>${p}</p><a class="btn" href="handy.html${location.search}#${code}">Zur Auswahl</a></div>`};
spiel.innerHTML='<div class="voll"><h1>Verbinde …</h1></div>';
const d=Draht(code,{auf(){clearTimeout(zuT);netz.hidden=true;d_().sende({a:'setz',sitz:'L',g});d_().nachholen();n=6;best=1e9;frage()},zu(){clearTimeout(zuT);zuT=setTimeout(()=>netz.hidden=false,1200)},keinRaum(){netz.hidden=true;ende('Raum nicht gefunden','Der Code steht auf dem großen Bildschirm.')},
 post(p){if(p.a==='zeit')return uhrAn(p);if(p.a==='pult'){Object.assign(P,p.d);return zeige()}if(p.a==='weg'){d.schluss();ende('Abgelöst','Ein anderes Handy leitet jetzt die Show.')}}});function d_(){return d}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wach()});setInterval(()=>{if(d.da){n=4;best=1e9;frage()}},90000);
window.__leiter={get P(){return P},d};
})();
