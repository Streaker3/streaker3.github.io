/* Startseite: Show starten oder weiterspielen, danach der grosse Bildschirm mit den Hinweisen, wenn ein Handy oder das Netz fehlt */
(function(){
const $=i=>document.getElementById(i),H=GS.handys,esc=GS.esc,F={tomate:'#ff5a45',mango:'#ffb01a',limette:'#b4e81e',minze:'#1fdba0',himmel:'#2fb4ff',traube:'#9670ff',kaugummi:'#ff7cc2'};
$('liste').innerHTML=GS_SPIELE.filter(i=>GS.games[i]).map(i=>{const g=GS.games[i];return`<div style="--f:${F[g.duo]||'#ffcf5a'}"><b>${esc(g.title)}</b><span>${esc(g.kurz)}</span></div>`}).join('');
/* Ein Handy ist kein grosser Bildschirm: dort gleich zur Code-Eingabe */
const handy=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600;$('amGross').hidden=handy;$('amKlein').hidden=!handy;
$('amKlein').addEventListener('submit',e=>{e.preventDefault();const c=$('code').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length===4)location.href='handy.html'+location.search+'#'+c;else $('code').focus()});
/* Laeuft noch ein Abend von vorhin? */
const war=(()=>{try{const e=JSON.parse(localStorage.getItem('sdp-online-v1')),r=JSON.parse(localStorage.getItem('sdp-online-raum'));return!!r&&Date.now()-r.zeit<12*3600e3&&(e?.phase!=='start'||e.ergebnisse.length>0||Object.keys(e.handys||{}).length>0)}catch{return false}})();
if(war){$('los').textContent='Weiterspielen';$('frisch').hidden=false}
let an=false,wach=null;const wachBleiben=async()=>{try{wach=await navigator.wakeLock.request('screen')}catch{}},voll=()=>document.documentElement.requestFullscreen?.().catch(()=>{});
function los(neu){if(an)return;an=true;GS.audio();voll();wachBleiben();if(neu)window.__host.frisch();$('start').hidden=true;$('buehne').hidden=false;document.documentElement.classList.add('an');scrollTo(0,0);$('show').src='show.html';H.eroeffne(neu).catch(e=>console.error(e));setInterval(stand,1000);ruhe()}
$('los').onclick=()=>los(!war);let sicher=0;$('frisch').onclick=e=>{if(Date.now()-sicher>4000){sicher=Date.now();e.target.textContent='Alten Stand löschen?';setTimeout(()=>e.target.textContent='Neu anfangen',4000);return}los(true)};
/* Trailer */
const T=$('trailer'),v=T.querySelector('video');document.querySelector('[data-trailer]').onclick=()=>{T.showModal();v.play().catch(()=>{})};T.addEventListener('close',()=>v.pause());T.onclick=e=>{if(e.target===T||e.target.tagName==='BUTTON')T.close()};
/* ---------- Waehrend der Show ---------- */
let still=0;const ruhe=()=>{document.documentElement.classList.remove('still');$('vollbild').hidden=!an||!!document.fullscreenElement;clearTimeout(still);still=setTimeout(()=>{document.documentElement.classList.add('still');$('vollbild').hidden=true},2500)};
addEventListener('mousemove',ruhe);$('show').addEventListener('load',()=>{try{$('show').contentWindow.addEventListener('mousemove',ruhe);$('show').contentWindow.addEventListener('click',()=>{GS.audio();ruhe()});const s=$('show').contentDocument.createElement('style');s.textContent='html{cursor:none}';$('show').contentDocument.head.append(s)}catch{}});
addEventListener('fullscreenchange',ruhe);$('vollbild').onclick=voll;document.addEventListener('visibilitychange',()=>{if(an&&!document.hidden)wachBleiben()});
/* Aus Versehen geschlossen: der Browser fragt nach, der Stand bleibt sowieso erhalten */
addEventListener('beforeunload',e=>{if(an&&!vorbei&&window.__host.ev?.phase!=='start')e.preventDefault()});
const gesehen=new Set(),seit={};let vorbei=false,bild='';
/* Karte erst, wenn ein Handy laenger fehlt. Wer nie da war, fehlt auch nicht. Nach anderthalb Minuten geht sie wieder weg */
function stand(){if(!an||vorbei)return;const ev=window.__host.ev,n=Date.now(),nun={...H.alle,...(H.leiter?{L:true}:{})};for(const k in nun){gesehen.add(k);delete seit[k]}if(H.info&&!H.tot)for(const k of gesehen)if(!nun[k])seit[k]??=n;
 $('balken').hidden=!H.tot;if(H.tot)$('balken').textContent=navigator.onLine===false?'Kein Internet. Es geht von selbst weiter, sobald es wieder da ist.':'Verbindung weg. Ich verbinde neu …';
 const name=k=>ev.teams[k[0]].spieler[k[2]]||'Ein Handy',fehlt=ev.phase==='start'&&!ev.ergebnisse.length||ev.qr?[]:Object.keys(seit).filter(k=>n-seit[k]>(k==='L'?5000:9000)&&(k==='L'||n-seit[k]<90000)),L=fehlt.includes('L'),w=fehlt.filter(k=>k!=='L').map(name);
 const h=fehlt.length&&H.info&&!H.tot?`<div class="qr">${GS.qr(H.info.url)}</div><div><b>${L?'Spielleitung fehlt':w.length>1?'Handys fehlen':esc(w[0])+' fehlt'}</b><p>${L?'Handy entsperren. Hilft das nicht, Code scannen und „Ich leite die Show“ antippen.':'Handy entsperren. Hilft das nicht, Code scannen und den Namen antippen.'}</p><div class="code">${H.info.code}</div></div>`:'';
 if(h!==bild){bild=h;$('karte').innerHTML=h;$('karte').hidden=!h}}
window.__buehne=was=>{if(was==='ersetzt'){vorbei=true;$('show').src='about:blank';GS.stille?.();const d=document.createElement('div');d.className='mitte';d.innerHTML='<h2>Hier ist Schluss</h2><p>Die Show läuft jetzt in einem anderen Fenster weiter.</p><button class="los">Hierher zurückholen</button>';d.querySelector('button').onclick=()=>location.reload();$('buehne').append(d);return}stand()};
})();
