/* Ein Handy: Name eingeben, Rolle geheim ansehen, wählen. Alles Wissen kommt vom großen Bildschirm. */
(function(){
const $=s=>document.querySelector(s),R=Regeln.ROLLEN,M=$('main'),K=$('header'),F=$('footer');
const lies=k=>{try{return localStorage.getItem(k)}catch{return null}},merke=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
/* ?spieler=2 trennt mehrere Test-Tabs in einem Browser */
const extra=new URLSearchParams(location.search).get('spieler')||'',ID='werwolf-ich'+extra;let ich=lies(ID);if(!ich){ich=kennung();merke(ID,ich)}
let v=null,war='',d=null,gesehen=false,finger=false,spaeter=null,fehler='',sperre=null;
const code=()=>{const c=location.hash.slice(1).toUpperCase();return/^[A-Z]{4}$/.test(c)?c:null};
function verbinde(){d?.schluss();v=null;war='';const c=code();if(!c)return start();mitte('<p class="leise">Verbinde mit dem Dorf …</p>');
 d=Draht(c,{auf(){$('.leitung').hidden=true;d.sende({a:'hallo',g:ich});d.nachholen()},zu(){$('.leitung').hidden=false},post,keinRaum(){$('.leitung').hidden=true;fehler='Diesen Raum gibt es nicht mehr.';start()}})}
function post(p){if(p.a==='nein'){fehler=p.text;const e=$('.fehler');if(e)e.textContent=p.text;return}if(p.a==='ersetzt'){d.schluss();kopf(false);return mitte('<h2>Hier geht es nicht weiter</h2><p>Das Spiel ist in einem anderen Fenster offen.</p><button class="knopf" data-t="neu">Hier weiterspielen</button>')}
 const x=JSON.stringify(p);if(x===war)return;war=x;const alt=v;v=p;if(alt&&alt.phase!==p.phase){if(p.phase==='rollen')gesehen=false;if(p.art==='liste')navigator.vibrate?.(60)}
 /* Nicht unter dem Finger neu zeichnen, sonst geht der Tipp verloren */if(finger)spaeter=true;else male(alt?.phase!==p.phase)}
const mitte=h=>{M.className='mitte';M.innerHTML=h};
function kopf(an){K.hidden=!an;F.hidden=true;if(an)$('.ich').textContent=v?.name||''}
function start(){d?.schluss();d=null;kopf(false);mitte(`<h1>Werwolf</h1><p class="leise">Gib den Code vom großen Bildschirm ein.</p><form data-f="code"><input class="codefeld" name="c" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Raumcode" required><p class="fehler" role="alert">${esc(fehler)}</p><button class="knopf">Weiter</button></form>`);fehler=''}
const tu=(t,id)=>d?.sicher({a:'tu',t,id});
const alle=l=>`<div class="alle">${l.map(x=>`<div class="${x.lebt?'':'weg'}">${Bilder.rolle(x.rolle)}<b>${esc(x.name)}</b><span>${R[x.rolle].name}</span></div>`).join('')}</div>`;
function male(neu){
 if(neu)scrollTo(0,0);
 if(v.a==='neuling'){kopf(false);return mitte(`<h1>Werwolf</h1>${v.laeuft?'<p>Gerade läuft eine Runde. Du bist in der nächsten dabei.</p>':''}<form data-f="name"><label for="n">Dein Name</label><input id="n" name="n" maxlength="12" autocomplete="given-name" value="${esc(lies('werwolf-name'+extra)||'')}" required><p class="fehler" role="alert"></p><button class="knopf">Ins Dorf ziehen</button></form>`)}
 kopf(true);
 if(v.a==='lobby')return mitte(`${Bilder.haus(v.haus)}<h2>Du wohnst jetzt hier</h2><p>${v.laeuft?'In der nächsten Runde bist du dabei.':'Gleich bekommst du deine geheime Rolle.'}</p><div class="namen">${v.leute.map(n=>`<span>${esc(n)}</span>`).join('')}</div>${v.laeuft?'':'<button class="knopf still" data-t="raus">Wieder ausziehen</button>'}`);
 const r=R[v.rolle];
 if(v.art==='rolle'){mitte(`<button class="dreh" type="button" aria-label="Rolle ansehen, gedrückt halten"><span class="ruecken">${MOND}Gedrückt halten</span><span class="vorn">${Bilder.rolle(v.rolle)}<strong>${r.name}</strong></span></button><div class="geheim"><p>${r.ziel}</p>${rudel()}</div>${v.fertig?'<p class="leise">Warte auf die anderen.</p>':`<button class="knopf" data-t="fertig" ${gesehen?'':'disabled'}>Ich kenne meine Rolle</button>`}`);return}
 F.hidden=v.ende||!v.lebt;if(!F.hidden){F.innerHTML='<button type="button">Meine Rolle: gedrückt halten</button>'}
 if(v.art==='ende'){return mitte(`<h2>${v.gewonnen?'Du hast gewonnen':'Du hast verloren'}</h2>${alle(v.alle)}`)}
 if(v.art==='tot')return mitte(`<h2>${v.titel}</h2><p>${v.text}</p><details><summary class="knopf still">Alle Rollen ansehen</summary>${alle(v.alle)}</details>`);
 if(v.art==='tag')return mitte(`<h2>${v.titel}</h2><p>${v.text}</p>${wissen()}<button class="knopf ${v.bereit?'':'still'}" data-t="fertig">${v.bereit?'Doch noch weiterreden':'Ich will abstimmen'}</button><p class="leise">Wenn das mehr als die Hälfte will, wird abgestimmt.</p>`);
 if(v.art!=='liste')return mitte(`<h2>${v.titel}</h2>`);
 const h=v.hexe,voll=v.gewaehlt.length>=v.zahl||v.frei,gleich=v.viele;
 M.className=v.fertig||v.uneinig?'fertig':'';
 M.innerHTML=`${v.befund?`<p class="zettel"><b>${esc(v.befund.name)}</b> ist ${v.befund.wolf?'<b>ein Werwolf</b>':'<b>kein Werwolf</b>'}.</p>`:''}${v.liebe&&v.phase==='nacht'&&v.nacht===1?`<p class="zettel">Du bist verliebt in <b>${esc(v.liebe)}</b>. Stirbt eine Person von euch, stirbt auch die andere.</p>`:''}
 ${h?`<div class="zettel trank"><span>${!h.heil?'Der Heiltrank ist verbraucht.':h.opfer?(h.selbst?'Die Wölfe sind an <b>deiner</b> Tür.':`Die Wölfe wollen <b>${esc(h.opfer)}</b> fressen.`):'Heute Nacht ist niemand in Gefahr.'}</span>${h.opfer?`<button data-t="heilen" aria-pressed="${h.heilen}" ${v.fertig?'disabled':''}>${h.heilen?'Gerettet':'Retten'}</button>`:''}</div>`:''}
 <div><h2>${v.titel}</h2><p class="leise">${esc(v.text)}</p></div>
 <div class="wahl ${gleich?'viele':''}">${v.liste.map(x=>`<button data-id="${x.id}" aria-pressed="${v.gewaehlt.includes(x.id)}" ${v.fertig?'disabled':''}><span>${esc(x.name)}${x.ich?' (du)':''}</span>${x.marken?.length?`<small>${esc(x.marken.join(', '))}</small>`:''}</button>`).join('')}</div>
 <div class="unten">${v.fertig?'<p>Gewählt. Schau auf den Bildschirm.</p>':v.uneinig?'<p>Ihr seid euch noch nicht einig.</p>':`<button class="knopf" data-t="fertig" ${voll?'':'disabled'}>${v.knopf}</button>${v.enthalten?'<button class="knopf still" data-t="enthalten">Enthalten</button>':''}`}</div>`}
const rudel=()=>v.rudel?`<p>${v.rudel.length?`Mit dir im Rudel: <b>${esc(v.rudel.join(', '))}</b>`:'Du bist der einzige Werwolf.'}</p>`:'';
const wissen=()=>'';
const MOND='<svg viewBox="0 0 60 60" aria-hidden="true"><path fill="#efe4c8" d="M39 6a25 25 0 1 0 15 36A21 21 0 0 1 39 6z"/></svg>';
/* Rolle kurz ansehen, auch mitten im Spiel */
function fuss(an){F.classList.toggle('offen',an);const b=F.querySelector('button');if(!b||!v?.rolle)return;b.textContent=an?[R[v.rolle].name,v.rudel?.length?'Rudel: '+v.rudel.join(', '):'',v.liebe?'verliebt in '+v.liebe:'',v.wissen?.length?v.wissen.map(w=>`${w.name}: ${w.wolf?'Werwolf':'kein Werwolf'}`).join(', '):''].filter(Boolean).join(' · '):'Meine Rolle: gedrückt halten'}
function karte(an){const k=$('.dreh');if(!k)return;k.classList.toggle('offen',an);if(an&&!gesehen){gesehen=true;const b=$('[data-t=fertig]');if(b)b.disabled=false}}
addEventListener('pointerdown',e=>{finger=true;if(e.target.closest('.dreh'))karte(true);if(e.target.closest('footer'))fuss(true);wach()});
const los=()=>{karte(false);fuss(false);setTimeout(()=>{finger=false;if(spaeter){spaeter=null;male()}},60)};addEventListener('pointerup',los);addEventListener('pointercancel',los);addEventListener('blur',los);
addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&document.activeElement?.matches('.dreh,footer button')){e.preventDefault();karte(true);fuss(true)}});addEventListener('keyup',()=>{karte(false);fuss(false)});
addEventListener('contextmenu',e=>e.preventDefault());
M.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||b.closest('form'))return;const t=b.dataset.t;if(b.dataset.id)return tu('ziel',b.dataset.id);if(t==='neu')return verbinde();if(t==='raus')return d.sicher({a:'raus'});if(t)tu(t)});
M.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(f.dataset.f==='code'){const c=f.c.value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c)){$('.fehler').textContent='Der Code hat vier Buchstaben.';return}if(code()===c)verbinde();else location.hash=c}else{const n=f.n.value.trim();if(!n)return;$('.fehler').textContent='';merke('werwolf-name'+extra,n);d.sicher({a:'name',name:n});document.activeElement?.blur()}});
$('.rollen-knopf').onclick=()=>{$('.buch div').innerHTML=`<div class="alle">${(v?.kader||[]).map(([k,n])=>`<div>${Bilder.rolle(k)}<span><b>${n>1?n+' × ':''}${R[k].name}</b>${R[k].kurz}</span></div>`).join('')}</div>`;$('.buch').showModal()};
$('.buch .knopf').onclick=()=>$('.buch').close();
async function wach(){if(sperre&&!sperre.released)return;try{sperre=await navigator.wakeLock?.request('screen')}catch{}}
addEventListener('hashchange',verbinde);verbinde();
})();
