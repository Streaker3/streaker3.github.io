/* Das Intro als vorgerechneter Film. Zu viert (?paare=1, Vorgabe der Show): vorschau/film/intro-ball.mp4 mit ton/intro-neu-ball.m4a, gebaut mit dev/blender/intro-final.sh.
   Mit &alt=1 (oder wenn der neue Film fehlt) die Fassung davor: intro-vier-led50-show.mp4, ohne Lichtpunkte mit &pur=1. Zu zweit: intro-zwei.mp4. Beide mit ton/intro.m4a.
   Der Film ist stumm, den Takt gibt die Tonspur vor. Der Ton ist rund 5 s laenger als der Film: der Applaus klingt aus, waehrend die Begruessung schon steht.
   Gleiche Meldungen wie core/intro-regie.js. Der neue Film wird nie still ersetzt: laedt er langsam, wartet die Show auf ihn. Nur mit ?echtzeit=1 (oder ohne die alten Filme) laeuft die alte gezeichnete Fassung. */
(function(){
const Q=new URLSearchParams(location.search),kn=document.getElementById('los'),oben=parent!==window,st=document.getElementById('st'),NEU=Q.has('paare')&&!Q.has('alt')&&!Q.has('pur'),DAUER=NEU?41.36:43.04,TON=NEU?'ton/intro-neu-ball.m4a':'ton/intro.m4a';
const alt=()=>{const l=['lib/three.js','core/intro-figur.js','core/intro-gang.js','core/intro-regie.js'],w=()=>{const u=l.shift();if(!u)return;const s=document.createElement('script');s.src=u;s.onload=w;document.body.append(s)};w()};
if(Q.has('echtzeit')||Q.has('name'))return alt();
const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';const PUR='vorschau/film/intro-'+(Q.has('paare')?'vier':'zwei')+'.mp4';v.src=NEU?'vorschau/film/intro-ball.mp4':Q.has('paare')&&!Q.has('pur')?'vorschau/film/intro-vier-led50-show.mp4':PUR;
let da=0,aus=false,t0=0,laeuft=false,rest=false,wache=NEU?0:setTimeout(()=>weg(),9000);const ton=new Audio(TON);ton.preload='auto';
const weg=()=>{if(aus||da>1)return;aus=true;clearTimeout(wache);v.replaceWith(st);alt()};
const fertig=()=>{if(aus||++da!==2)return;clearTimeout(wache);kn.disabled=false;kn.textContent='Intro abspielen';if(Q.has('stand'))__stand(+Q.get('stand'));if(oben)parent.postMessage('intro-bereit','*');window.__bereit=true};
v.addEventListener('error',()=>{if(NEU)setTimeout(()=>v.load(),1200);else if(v.src.includes('led50')){v.src=PUR;v.load()}else weg()});v.addEventListener(NEU?'canplay':'canplaythrough',fertig,{once:true});ton.addEventListener('canplaythrough',fertig,{once:true});ton.addEventListener('error',fertig,{once:true});
v.id='film';st.replaceWith(v);v.load();ton.load();
const los=(ab=0)=>{if(da<2||aus)return;kn.hidden=true;laeuft=true;rest=false;t0=performance.now()-ab*1000;v.classList.remove('steht');v.currentTime=ab;v.playbackRate=1;v.play().catch(()=>{});ton.pause();ton.currentTime=ab;ton.play().catch(e=>{if(e.name==='NotAllowedError'&&oben)parent.postMessage({stumm:'intro',ton:TON,seit:(performance.now()-t0)/1000},'*')})};
kn.onclick=()=>los();addEventListener('message',e=>{if(e.data==='los')los()});addEventListener('keydown',e=>{if(!aus&&(e.key===' '||e.key==='Enter')){e.preventDefault();los()}});
window.__stand=x=>{kn.hidden=true;laeuft=false;ton.pause();v.pause();v.currentTime=Math.min(+x,DAUER-.05);v.classList.toggle('steht',x>=DAUER-.1)};window.__los=los;
/* Ton gibt den Takt vor, der Film folgt: kleine Abweichung ueber das Tempo, grosse sofort */
(function f(){if(aus)return;if(laeuft){if(!ton.paused&&!ton.seeking&&ton.currentTime>.02){const d=performance.now()-ton.currentTime*1000-t0;t0+=Math.abs(d)>120?d:d*.04}const t=(performance.now()-t0)/1000;
 if(t<DAUER-.1){const d=t-v.currentTime;if(!v.seeking){if(Math.abs(d)>.25)v.currentTime=t;else v.playbackRate=Math.min(1.08,Math.max(.92,1+d*.8))}}else v.classList.add('steht');
 if(t>DAUER+.5&&!rest){rest=true;if(oben)parent.postMessage('intro-fertig','*')}}requestAnimationFrame(f)})();
})();
