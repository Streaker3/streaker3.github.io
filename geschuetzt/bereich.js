// Einfache Passwortabfrage für die Oberfläche, kein echter Schutz. Liste und Passwort: projekte.js
import {projekte,passwortHash} from './projekte.js';
const $=s=>document.querySelector(s),knopf=$('.schloss'),fenster=$('#passwort'),feld=$('#passwort input'),meldung=$('#passwort .meldung'),bereich=$('#arbeit'),MERKEN='bereich-offen';
const hash=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const el=(name,klasse,inhalt)=>{const e=document.createElement(name);if(klasse)e.className=klasse;if(inhalt)e.textContent=inhalt;return e};
const bild=src=>{const b=el('img');b.src=src;b.alt='';return b};
function zeigen(){
  $('#arbeit .projekte').replaceChildren(...projekte.map(p=>{
    const a=el('a','karte');a.href=p.link;
    const pic=el('picture');pic.append(bild(p.bild));
    const oben=el('div','oben');oben.append(el('small','',p.stand),el('h3','',p.name));
    const leiste=el('div','leiste'),t=el('span');t.append(el('b','',p.name),el('i','',p.text));leiste.append(bild(p.icon),t,el('em','','Öffnen'));
    a.append(pic,oben,leiste);return a}));
  bereich.hidden=false;knopf.querySelector('span').textContent='Wieder sperren'}
function sperren(){sessionStorage.removeItem(MERKEN);bereich.hidden=true;knopf.querySelector('span').textContent='Mit Passwort freischalten'}
knopf.onclick=()=>{if(!bereich.hidden)return sperren();meldung.textContent='';feld.value='';fenster.showModal();feld.focus()};
$('#passwort .ab').onclick=()=>fenster.close();
$('#passwort form').onsubmit=async e=>{
  e.preventDefault();fenster.classList.remove('falsch');
  if(await hash(feld.value.trim())===passwortHash){sessionStorage.setItem(MERKEN,'1');fenster.close();zeigen();bereich.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  else{meldung.textContent='Das Passwort stimmt nicht.';void fenster.offsetWidth;fenster.classList.add('falsch');feld.select()}};
// Im selben Tab bleibt der Bereich offen, auch nach dem Zurückkommen aus einem Projekt.
if(sessionStorage.getItem(MERKEN))zeigen();
