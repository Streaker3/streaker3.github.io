/* Der große Bildschirm führt das Spiel: Raum, Uhr, Erzähler, Dorf. Die Regeln stehen in regeln.js, die Handys in handy.js. */
(function(){
const $=s=>document.querySelector(s),R=Regeln,{ROLLEN,SONDER}=R,LS='werwolf-stand',B=document.body,buehne=$('.buehne');
let info=null,lauf=0,uhr=0,uhrT=0,uhrFertig=null,wartend=false;
/* Z überlebt ein Neuladen: Leute, Einstellungen, laufende Partie */
let Z={leute:[],rollen:null,zeit:3,ton:true,stimme:true,spiel:null};try{const a=JSON.parse(localStorage.getItem(LS));if(a&&Date.now()-a.am<12*3600e3)Z={...Z,...a}}catch{}
let G=Z.spiel?R.Spiel(Z.spiel):null;
const merke=()=>{Z.am=Date.now();Z.spiel=G?.S||null;try{localStorage.setItem(LS,JSON.stringify(Z))}catch{}};
const phase=()=>G?G.S.phase:'lobby',rollen=()=>Z.rollen||R.vorschlag(Z.leute.length),aus=a=>a[Math.floor(Math.random()*a.length)];
const und=l=>l.length<2?l[0]||'':l.slice(0,-1).join(', ')+' und '+l[l.length-1],nr=()=>Math.random().toString(36).slice(2,8);

/* ---------- Leitung zu den Handys ---------- */
const raum=Raum('werwolf-raum',{offen(i){info=i;$('.qr').innerHTML=qrCode(i.url);if(phase()==='lobby')lobby()},handy,weg(){dorf();},tot(x){stoerung(x?'Keine Verbindung zum Spiele-Server. Es wird weiter versucht.':'')},ersetzt(){stopp();stoerung('Das Spiel läuft jetzt in einem anderen Fenster.')}});
const stoerung=t=>{const s=$('.stoerung');s.hidden=!t;s.textContent=t};
const putz=x=>String(x??'').replace(/[<>&"'`{}|\\]/g,'').replace(/\s+/g,' ').trim().slice(0,12).trim();
function handy(g,p){
 const da=Z.leute.find(l=>l.g===g);
 if(p.a==='hallo'){dorf();return zeig(g)}
 if(p.a==='name'){const n=putz(p.name);if(!n)return raum.sende(g,{a:'nein',text:'Bitte gib einen Namen ein.'});const gleich=Z.leute.find(l=>l.g!==g&&l.name.toLowerCase()===n.toLowerCase());
  if(gleich){/* anderes oder zurückgesetztes Handy: Platz übernehmen, wenn das alte nicht mehr verbunden ist */if(raum.da(gleich.g))return raum.sende(g,{a:'nein',text:'Den Namen gibt es schon. Nimm einen anderen.'});if(da)return raum.sende(g,{a:'nein',text:'Den Namen gibt es schon. Nimm einen anderen.'});gleich.g=g}
  else if(da){if(phase()==='lobby')da.name=n}else{if(Z.leute.length>=R.MAX)return raum.sende(g,{a:'nein',text:`Das Dorf ist voll. Mehr als ${R.MAX} gehen nicht.`});const frei=[...Array(R.MAX).keys()].find(i=>!Z.leute.some(l=>l.haus===i));Z.leute.push({g,id:nr(),name:n,haus:frei});Klang.spiel('klopf')}
  merke();dorf();if(phase()==='lobby'){lobby();return alleZeigen()}return zeig(g)}
 if(!da)return zeig(g);
 if(p.a==='raus'){if(phase()==='lobby'||!G.p(da.id)){Z.leute=Z.leute.filter(l=>l!==da);merke();if(phase()==='lobby')lobby();dorf();zeig(g);sendeLobby()}return}
 if(p.a==='tu'&&G&&!wartend){if(G.aktion(da.id,p)){merke();stand()}zeig(g)}}
function zeig(g){const l=Z.leute.find(x=>x.g===g);if(!l)return raum.sende(g,{a:'neuling',laeuft:phase()!=='lobby'});const k=kaderListe();
 if(!G||!G.p(l.id))return raum.sende(g,{a:'lobby',name:l.name,haus:l.haus,laeuft:phase()!=='lobby',leute:Z.leute.map(x=>x.name),kader:k});raum.sende(g,{a:'sicht',kader:k,haus:l.haus,...G.sicht(l.id)})}
const alleZeigen=()=>Z.leute.forEach(l=>zeig(l.g)),sendeLobby=()=>{if(phase()==='lobby')alleZeigen()};
function kaderListe(){const r=G?zaehl(G.S.sp.map(x=>x.rolle)):{...rollen()};if(!G){const s=Object.values(r).reduce((a,b)=>a+b,0);r.dorf=Math.max(0,Z.leute.length-s)}return Object.keys(ROLLEN).filter(k=>r[k]).map(k=>[k,r[k]])}
const zaehl=l=>l.reduce((a,x)=>(a[x]=(a[x]||0)+1,a),{});

/* ---------- Dorf ---------- */
function dorf(){const l=G?Z.leute.filter(x=>G.p(x.id)):Z.leute,ph=phase(),D=$('.dorf');const zeile=l.length>8?[l.slice(0,Math.ceil(l.length/2)),l.slice(Math.ceil(l.length/2))]:[l];D.classList.toggle('zwei',l.length>8);
 while(D.children.length>zeile.length)D.lastChild.remove();zeile.forEach((z,i)=>{let g=D.children[i];if(!g){g=document.createElement('div');g.className='gasse';D.append(g)}
  const alt=new Map([...g.children].map(e=>[e.dataset.id,e]));z.forEach((x,j)=>{let e=alt.get(x.id);alt.delete(x.id);if(!e){e=document.createElement('button');e.dataset.id=x.id;e.innerHTML=Bilder.haus(x.haus)+'<b></b><small></small>'}if(g.children[j]!==e)g.insertBefore(e,g.children[j]||null);
   const s=G?.p(x.id),tot=s&&!s.lebt&&!verdeckt.has(x.id);e.className='heim'+(tot?' tot':'')+(raum.da(x.g)?'':' fort')+(ph==='rollen'&&s&&!G.fertig(s)?' dunkel':'');e.title=`${x.name} entfernen`;e.querySelector('b').textContent=x.name;e.querySelector('small').textContent=tot||ph==='ende'?ROLLEN[s.rolle].name:''});alt.forEach(e=>e.remove())})}
const verdeckt=new Set();/* schon tot, aber noch nicht verkündet */
$('.dorf').onclick=async e=>{const h=e.target.closest('.heim');if(!h)return;const l=Z.leute.find(x=>x.id===h.dataset.id);if(!l)return;const s=G?.p(l.id);if(s&&(!s.lebt||phase()==='ende'||wartend))return;
 if(!await frage(`${l.name} entfernen?`,s?'Die Person scheidet aus, das Spiel geht ohne sie weiter. Ihre Rolle wird aufgedeckt.':'Mit dem QR-Code kann sie jederzeit wieder dazukommen.','Entfernen'))return;
 if(!s){Z.leute=Z.leute.filter(x=>x!==l);zeig(l.g)}else if(!wartend){const war=phase();G.entferne(l.id);merke();if(phase()!==war)return buehneAuf();stand()}merke();dorf();if(phase()==='lobby'){lobby();sendeLobby()}else alleZeigen()};
function frage(t,p,ja){const d=$('.frage');d.querySelector('h2').textContent=t;d.querySelector('p').textContent=p;d.querySelector('.ja').textContent=ja;d.returnValue='';d.showModal();return new Promise(ok=>d.onclose=()=>ok(d.returnValue==='ja'))}

/* ---------- Uhr ---------- */
function stopp(){clearInterval(uhrT);uhrT=0;uhr=0}
function stelle(sek,fertig){stopp();uhrFertig=fertig;if(!sek)return;uhr=Date.now()+sek*1000;tick();uhrT=setInterval(tick,250)}
let letzteS=0;function tick(){const s=Math.max(0,Math.ceil((uhr-Date.now())/1000)),u=$('.uhr');if(u){u.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;u.classList.toggle('knapp',s<=10);if(s!==letzteS&&s<=5&&s>0)Klang.spiel('tick')}letzteS=s;if(!s){const f=uhrFertig;stopp();f?.()}}

/* ---------- Bühne ---------- */
const male=h=>{buehne.innerHTML=h},licht=x=>{B.dataset.licht=x};
const sag=t=>Klang.sprich(t),pause=ms=>new Promise(r=>setTimeout(r,ms));
function lobby(){B.dataset.phase='lobby';licht('nacht');const n=Z.leute.length,r=rollen(),f=R.pruefe(r,n),k=(x)=>`<button data-r="${x}" aria-pressed="${!!r[x]}" title="${ROLLEN[x].kurz}">${Bilder.rolle(x)}${ROLLEN[x].name}</button>`;
 male(`<h1>Werwolf</h1><p>Haltet die Handykamera auf den Mond. Jedes Handy bekommt eine geheime Rolle.${info?` Raumcode: <span class="code">${info.code}</span>`:''}</p>
 <div class="kader"><div class="wolfzahl">${Bilder.rolle('wolf')}<button data-w="-1" aria-label="Ein Werwolf weniger" ${r.wolf<2?'disabled':''}>−</button><span>${r.wolf} ${r.wolf===1?'Werwolf':'Werwölfe'}</span><button data-w="1" aria-label="Ein Werwolf mehr" ${r.wolf>5?'disabled':''}>+</button></div>${SONDER.map(k).join('')}</div>
 <div class="zeitwahl">Reden: ${[2,3,5,0].map(z=>`<button data-z="${z}" aria-pressed="${Z.zeit===z}">${z?z+' Min.':'ohne Uhr'}</button>`).join('')}${Z.rollen?'<button data-auto>Rollen wieder automatisch</button>':''}</div>
 <div class="reihe"><button class="haupt" data-start ${f||!info?'disabled':''}>Spiel starten</button>${!info?'<p>Raum wird geöffnet …</p>':f?`<p>${n?f:'Noch ist das Dorf leer.'}</p>`:`<p>${n} im Dorf</p>`}</div>`);dorf()}
buehne.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;Klang.wach();
 if(d.r||d.w){const r={...rollen()};if(d.r)r[d.r]=r[d.r]?0:1;else r.wolf=Math.max(1,r.wolf+ +d.w);Z.rollen=r}else if(d.z)Z.zeit=+d.z;else if('auto'in d)Z.rollen=null;else if('start'in d)return start();else if('weiter'in d)return weiter();else if('mehr'in d){if(uhr)uhr+=60000;return tick()}else if('neu'in d){G=null;merke();verdeckt.clear();lobby();return alleZeigen()}else return;merke();lobby();sendeLobby()};
function start(){if(R.pruefe(rollen(),Z.leute.length))return;Klang.wach();G=R.Spiel();G.start(Z.leute,rollen());verdeckt.clear();buehneAuf()}
function weiter(){if(wartend||!G||phase()==='lobby')return;G.weiter();buehneAuf()}
/* Zählt mit, wer schon getippt hat. Namen stehen nur dort, wo sie nichts verraten */
function stand(){if(wartend)return;const z=$('.zaehler'),d=G.dran(),f=d.filter(G.fertig).length,ph=phase();if(z){const offen=d.filter(x=>!G.fertig(x));z.innerHTML=ph==='tag'?`<b>${f}</b> von ${d.length} wollen abstimmen`:ph==='schuss'?'':ph==='rollen'?(offen.length<4&&offen.length?`Es fehlt noch: <b>${esc(und(offen.map(x=>x.name)))}</b>`:`<b>${f}</b> von ${d.length} kennen ihre Rolle`):`<b>${f}</b> von ${d.length} sind fertig`}
 if(ph==='rollen')dorf();if(['abend','nacht'].includes(ph)&&Z.leute.some(l=>G.p(l.id)?.rolle==='wolf'))for(const l of Z.leute)if(G.p(l.id)?.rolle==='wolf'&&G.p(l.id).lebt)zeig(l.g);
 if(ph==='tag'?f*2>d.length:G.alleFertig()){const m=lauf;/* nachts eine Mindestdauer, damit niemand aus dem Tempo etwas abliest */const rest=['abend','nacht'].includes(ph)?Math.max(700,seit+(ph==='abend'?9000:7000)*TEMPO-Date.now()):500;clearTimeout(stand.t);stand.t=setTimeout(()=>{if(m===lauf&&(ph==='tag'?G.dran().filter(G.fertig).length*2>G.dran().length:G.alleFertig()))weiter()},rest)}}
let seit=0;const TEMPO=/[?&]schnell/.test(location.search)?.08:1;
const knopfWeiter=(t='Weiter')=>`<button class="neben" data-weiter>${t}</button>`;
async function buehneAuf(){const m=++lauf,S=G.S,ph=S.phase,da=()=>m===lauf;stopp();clearTimeout(stand.t);Klang.halt();seit=Date.now();
 const tote=S.tote.map(t=>({...t,...G.p(t.id)}));if(['morgen','urteil','knall'].includes(ph))tote.forEach(t=>verdeckt.add(t.id));else verdeckt.clear();
 /* Enthüllungen erst auf dem Bildschirm, dann auf den Handys */wartend=['morgen','urteil','knall'].includes(ph);merke();B.dataset.phase=ph;if(!wartend)alleZeigen();else Z.leute.forEach(l=>{const s=G.p(l.id);if(s)raum.sende(l.g,{a:'sicht',kader:kaderListe(),haus:l.haus,name:l.name,rolle:s.rolle,lebt:true,art:'ruhe',titel:'Schau auf den Bildschirm',text:''})});dorf();
 const auf=()=>{verdeckt.clear();dorf()},w=async t=>{if(TEMPO===1){await sag(t);await pause(300)}else await pause(300);return da()},frei=async(ms)=>{await pause(ms*TEMPO);if(da()){wartend=false;weiter()}};
 switch(ph){
 case'rollen':licht('abend');Klang.atmo('tag');male(`<h2>Schaut auf eure Handys</h2><p>Haltet die Karte gedrückt, um eure Rolle zu sehen. Zeigt sie niemandem.</p><div class="zaehler"></div>${knopfWeiter('Ohne die anderen starten')}`);stand();return void sag('Willkommen im Dorf. Schaut euch auf dem Handy eure Rolle an, und zeigt sie niemandem.');
 case'abend':licht('nacht');Klang.atmo('nacht');Klang.spiel('heulen');male(`<h2>${S.nacht===1?'Die erste Nacht':'Nacht '+S.nacht}</h2><p>Alle wählen gleichzeitig am Handy, auch wer keine Gabe hat. Redet nicht.</p><div class="zaehler"></div>${knopfWeiter()}`);stelle(75*Math.max(TEMPO,.3),weiter);stand();return void sag(S.nacht===1?'Die erste Nacht bricht an. Ab jetzt redet niemand mehr. Alle nehmen ihr Handy und treffen ihre Wahl.':aus(['Es wird wieder Nacht im Dorf. Alle nehmen ihr Handy und treffen ihre Wahl.','Die Sonne ist weg, und im Wald knackt es. Trefft eure Wahl am Handy.','Die Türen werden verriegelt. Trefft eure Wahl am Handy.']));
 case'nacht':licht('nacht');male(`<h2>Kurz vor Mitternacht</h2><p>Noch einmal wählen alle. Schaut auf euer Handy.</p><div class="zaehler"></div>${knopfWeiter()}`);stelle(60*Math.max(TEMPO,.3),weiter);stand();return void sag('Kurz vor Mitternacht. Schaut noch einmal alle auf euer Handy.');
 case'morgen':{licht('morgen');Klang.atmo('tag');Klang.spiel('glocke');male('<h2>Der Morgen graut</h2>');if(!await w(aus(['Der Morgen graut. Das Dorf wacht auf.','Die Glocke läutet. Langsam gehen die Türen auf.','Es wird hell. Alle zählen nach, wer noch da ist.'])))return;
  if(!tote.length){male('<h2>Alle leben noch</h2><p>In dieser Nacht ist niemand gestorben.</p>');if(!await w('In dieser Nacht ist niemand gestorben.'))return;return frei(1200)}
  male(`<h2>${esc(und(tote.map(t=>t.name)))} ${tote.length>1?'haben':'hat'} die Nacht nicht überlebt</h2>`);if(!await w(`${und(tote.map(t=>t.name))} ${tote.length>1?'haben':'hat'} die Nacht nicht überlebt.`))return;karten(tote);auf();if(!await w(satz(tote)))return;return frei(2200)}
 case'schuss':{const j=G.p(S.jaeger[0]);licht(S.nach==='tag'?'morgen':'abend');male(`<h2>${esc(j.name)} legt an</h2><p>Der Jäger darf noch eine Person mitnehmen.</p><div class="uhr"></div>${knopfWeiter('Ohne Schuss weiter')}`);stelle(40,weiter);stand();return void sag(`${j.name} war Jäger und hat noch einen Schuss. Wen nimmt der Jäger mit?`)}
 case'knall':{if(!tote.length){male('<h2>Kein Schuss</h2><p>Der Jäger lässt das Gewehr sinken.</p>');if(!await w('Der Jäger lässt das Gewehr sinken.'))return;return frei(600)}
  Klang.spiel('schuss');male(`<h2>${esc(tote[0].name)} ist getroffen</h2>`);if(!await w(`${tote[0].name} ist getroffen.`))return;karten(tote);auf();if(!await w(satz(tote)))return;return frei(1800)}
 case'tag':{licht('tag');Klang.atmo('tag');const v=S.raunen?.verdacht,t=v&&v.l.length===1&&v.h>1&&G.p(v.l[0]).lebt?`In der Nacht haben die meisten <b>${esc(G.name(v.l[0]))}</b> verdächtigt.`:'Wer benimmt sich heute seltsam?';male(`<h2>Wer von euch ist ein Werwolf?</h2><p>${t}</p>${Z.zeit?'<div class="uhr"></div>':''}<div class="zaehler"></div><div class="reihe">${Z.zeit?'<button class="neben" data-mehr>Eine Minute mehr</button>':''}${knopfWeiter('Jetzt abstimmen')}</div>`);if(Z.zeit)stelle(Z.zeit*60,weiter);stand();return void sag(aus(['Jetzt wird geredet. Wer von euch ist ein Werwolf?','Das Dorf versammelt sich. Wer hat heute Nacht nicht geschlafen?','Redet miteinander. Mindestens einer lügt.']))}
 case'wahl':licht('abend');Klang.spiel('glocke');male(`<h2>${S.runde===2?`Stichwahl: ${esc(und(S.kand.map(G.name)))}`:'Wer muss das Dorf verlassen?'}</h2><p>Stimmt am Handy ab. Die Stimmen werden gleich alle aufgedeckt.</p><div class="uhr"></div><div class="zaehler"></div>${knopfWeiter('Abstimmung schließen')}`);stelle(60,weiter);stand();return void sag(S.runde===2?`Gleichstand. Jetzt entscheidet ihr zwischen ${und(S.kand.map(G.name))}.`:'Der Abend kommt. Das Dorf stimmt ab. Wer muss gehen?');
 case'urteil':{licht('abend');const u=S.wahl,n={};u.stimmen.forEach(s=>s.fuer?(n[s.fuer]=n[s.fuer]||[]).push(G.name(s.von)):0);const k=Object.keys(n).sort((a,b)=>n[b].length-n[a].length),e=u.stimmen.filter(s=>!s.fuer).map(s=>G.name(s.von)),h=k.length?n[k[0]].length:0;let i=0;
  Klang.spiel('trommel');male(`<h2>Das Dorf hat gewählt</h2><div class="stimmen">${k.slice(0,6).map(x=>`<div class="${n[x].length===h?'meist':''}"><b>${esc(G.name(x))}</b>${n[x].map(y=>`<span style="animation-delay:${(.5+i++*.22).toFixed(2)}s">${esc(y)}</span>`).join('')}</div>`).join('')}${e.length?`<div><b>Enthalten</b>${e.map(y=>`<span class="leer">${esc(y)}</span>`).join('')}</div>`:''}</div>${k.length?'':'<p>Niemand hat eine Stimme bekommen.</p>'}`);
  if(!await w('Das Dorf hat gewählt.'))return;await pause((1500+i*330)*TEMPO);if(!da())return;
  if(u.stich){if(!await w('Gleichstand.'))return;return frei(300)}
  if(!u.raus){male('<h2>Niemand muss gehen</h2><p>Das Dorf ist sich nicht einig geworden.</p>');if(!await w('Das Dorf ist sich nicht einig. Heute muss niemand gehen.'))return;return frei(800)}
  if(!await w(`${G.name(u.raus)} muss gehen.`))return;karten(tote);auf();if(!await w(satz(tote)))return;return frei(2200)}
 case'ende':{const s=S.sieger,X={dorf:['Das Dorf hat gewonnen','Kein Werwolf ist mehr übrig.','tag','dorf'],wolf:['Die Werwölfe haben gewonnen','Gegen sie kommt das Dorf nicht mehr an.','nacht','wolf'],liebe:['Die Liebe hat gewonnen',`${esc(und((S.paar||[]).map(G.name)))} sind als Einzige übrig.`,'abend','amor'],narr:['Der Narr hat gewonnen',`${esc(und(S.sp.filter(x=>x.rolle==='narr').map(x=>x.name)))} wollte genau das.`,'tag','narr'],niemand:['Niemand hat gewonnen','Das Dorf ist leer.','nacht','wache']}[s];
  licht(X[2]);$('.zeichen').innerHTML=Bilder.rolle(X[3]);Klang.atmo(X[2]==='nacht'?'nacht':'tag');Klang.spiel('sieg',s==='wolf');if(s==='wolf')setTimeout(()=>Klang.spiel('heulen'),1200);
  male(`<h2>${X[0]}</h2><p>${X[1]}</p><div class="reihe"><button class="haupt" data-neu>Neue Runde</button></div>`);return void sag(X[0]+'.')}
 }}
const satz=t=>t.map(x=>x.grund==='liebe'?`${x.name} stirbt vor Kummer und war ${ROLLEN[x.rolle].name}.`:`${x.name} war ${ROLLEN[x.rolle].name}.`).join(' ');
const karten=t=>male(`<div class="tote">${t.map((x,i)=>`<div><h2>${esc(x.name)}</h2><div class="karte" style="animation-delay:${i*.5}s">${Bilder.rolle(x.rolle)}<h3>${ROLLEN[x.rolle].name}</h3></div>${x.grund==='liebe'?'<p>stirbt vor Kummer</p>':''}</div>`).join('')}</div>`);

/* ---------- Leiste und Kulisse ---------- */
const schalter=()=>{$('[data-k=ton]').setAttribute('aria-pressed',Z.ton);$('[data-k=stimme]').setAttribute('aria-pressed',Z.stimme);Klang.stumm(!Z.ton);Klang.stimme(Z.stimme)};
$('.leiste').onclick=async e=>{const k=e.target.closest('button')?.dataset.k;if(!k)return;Klang.wach();if(k==='ton'||k==='stimme'){Z[k]=!Z[k];merke();schalter()}if(k==='qr')B.classList.toggle('gross-qr');if(k==='voll')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{});
 if(k==='ende'&&await frage('Partie beenden?','Alle kommen zurück ins Dorf, die Rollen verfallen.','Beenden')){++lauf;stopp();Klang.halt();wartend=false;B.classList.remove('gross-qr');G=null;verdeckt.clear();merke();lobby();alleZeigen()}};
$('.mond').onclick=()=>{if(phase()!=='lobby')B.classList.toggle('gross-qr')};
$('.b1').innerHTML=Bilder.wald(7,1600,240,90,70,210);$('.b2').innerHTML=Bilder.wald(29,1600,230,64,60,225);$('.augen').innerHTML=[[12,40,0],[81,55,3.2],[63,20,6]].map(([x,y,d])=>`<i style="left:${x}%;top:${y}%;animation-delay:${d}s"></i>`).join('');
function sterne(){const c=$('.sterne'),d=Math.min(2,devicePixelRatio||1),w=c.width=innerWidth*d,h=c.height=innerHeight*d,x=c.getContext('2d');let z=5;const r=()=>(z=(z*16807)%2147483647)/2147483647;for(let i=0;i<170;i++){x.globalAlpha=.25+r()*.7;x.fillStyle='#f6ecd0';x.beginPath();x.arc(r()*w,r()*r()*h*.75,(.4+r()*r()*1.5)*d,0,7);x.fill()}}
sterne();addEventListener('resize',sterne);schalter();
let sperre=null;const wachBleiben=()=>{if(!document.hidden)navigator.wakeLock?.request('screen').then(x=>sperre=x,()=>{})};document.addEventListener('visibilitychange',wachBleiben);wachBleiben();addEventListener('pointerdown',()=>Klang.wach(),{once:true});
if(G)buehneAuf();else lobby();
if(TEMPO!==1)window.Test={get G(){return G},get Z(){return Z}};
})();
