/* 3D auf dem Bildschirm: Intro der Show und Enthuellungen laufen als eigene Seite (iframe) ueber der Buehne.
   GS.film.lade(url) laedt unsichtbar vor, .los(id) spielt ab, sobald die Seite bereit ist, .weg() blendet aus.
   Werbung am Stueck: .vor(url) laedt den naechsten Spot daneben vor, .lade(url,true) laesst das alte Bild stehen, bis der neue laeuft. */
(function(){
const box=document.getElementById('film'),host=parent!==window?parent:window.opener;let f=null,url='',durch=false,bereit=false,will=null,lief=null,wache=0,alt=null,vf=null,vurl='',vbereit=false;
const bau=u=>{const x=document.createElement('iframe');x.allow='autoplay';x.tabIndex=-1;x.src=u;box.append(x);return x},altWeg=(ms=0)=>{const a=alt;alt=null;if(a)setTimeout(()=>a.remove(),ms)};
const kann=()=>{try{const g=document.createElement('canvas').getContext('webgl2');g?.getExtension('WEBGL_lose_context')?.loseContext();return!!g}catch{return false}};
const sag=x=>host?.postMessage({gsFilm:x},'*');
const F=GS.film={ok:kann(),sag,
 steht:()=>!!f&&!!lief,
 vor(u){if(vurl===(u||'')||u&&u===url)return;vf?.remove();vf=null;vurl=u||'';vbereit=false;if(u)vf=bau(u)},
 lade(u,halten){if(url===u)return;const v=vf&&vurl===u?vf:null,vb=vbereit;if(v){vf=null;vurl=''}if(halten&&f){clearTimeout(wache);altWeg();alt=f;f=null;alt.contentWindow?.postMessage('stopp','*')}else F.weg();url=u;durch=false;will=lief=null;bereit=!!v&&vb;f=v||bau(u);sag({stand:bereit?'bereit':'laedt'})},
 /* startet einmal je id; ab: fruehestens zu dieser Uhrzeit (ms) */
 los(id,ab=0){if(lief===id||will?.id===id)return;will={id,ab};clearTimeout(wache);wache=setTimeout(()=>{if(will){/* einmal gehakt heisst nicht, dass das Geraet kein 3D kann */F.weg();sag({hakt:1})}},url.startsWith('design-intro')?40000:14000);dran()},
 /* fertiges Schlussbild ohne Ablauf, wenn das Bildschirm-Fenster mittendrin neu geoeffnet wurde */
 still(id){if(lief===id)return;lief=id;will=null;f?.classList.add('an')},
 weg(){clearTimeout(wache);altWeg();F.vor(null);url='';will=lief=null;bereit=false;if(!f)return;const a=f;f=null;a.classList.remove('an');/* Intro zu Ende: Das Bild geht, der Applaus klingt noch aus */setTimeout(()=>a.remove(),durch?5200:a.dataset.lief?550:0)}};
function dran(){if(!bereit||!will||!f)return;const w=will,r=f,warte=Math.max(0,w.ab-Date.now());setTimeout(()=>{if(will!==w||f!==r)return;will=null;lief=w.id;clearTimeout(wache);r.dataset.lief=1;r.contentWindow.postMessage('los','*');r.classList.add('an');altWeg(900);sag({stand:'laeuft'})},warte)}
addEventListener('message',e=>{if(vf&&e.source===vf.contentWindow){if(e.data==='bereit')vbereit=true;return}if(!f||e.source!==f.contentWindow)return;const d=e.data;if(d==='bereit'||d==='intro-bereit'){bereit=true;sag({stand:'bereit'});dran()}else if(d==='intro-fertig'){durch=url.startsWith('design-intro');sag({stand:'fertig'})}else if(d?.stumm)sag(d)});
})();
