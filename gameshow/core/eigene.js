/* Spiele, die nur einen Rahmen brauchen: Regeln, vielleicht eine Webseite, Punkte von Hand.
   GS.punkteSpiel(def) baut so ein Spiel. GS.eigene verwaltet die Spiele von eigene.html (liegen im Browser). */
(function(){
const LS='gameshow-eigene',esc=GS.esc,k='<g stroke="#1d1238" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">',P='var(--papier)',D='var(--dunkel)',svg=x=>`<svg viewBox="0 0 200 200">${k}${x}</g></svg>`;
GS.symbole={
 stern:svg(`<path d="M100 18l25 54 59 7-44 40 12 59-52-30-52 30 12-59-44-40 59-7z" fill="${P}"/>`),
 wuerfel:svg(`<rect x="30" y="30" width="140" height="140" rx="26" fill="${P}"/><g fill="${D}" stroke-width="6"><circle cx="66" cy="66" r="13"/><circle cx="134" cy="66" r="13"/><circle cx="100" cy="100" r="13"/><circle cx="66" cy="134" r="13"/><circle cx="134" cy="134" r="13"/></g>`),
 ball:svg(`<circle cx="100" cy="100" r="76" fill="${P}"/><path d="M100 66l32 24-12 38H80L68 90z" fill="${D}"/><path d="M100 66V26M132 90l40-14M120 128l24 34M80 128l-24 34M68 90L28 76" fill="none"/>`),
 stift:svg(`<path d="M34 166l12-46L134 32a16 16 0 0 1 24 0l10 10a16 16 0 0 1 0 24L80 154z" fill="${P}"/><path d="M34 166l12-46 34 34z" fill="${D}"/><path d="M116 50l34 34" fill="none"/>`),
 note:svg(`<path d="M76 146V44l86-18v98" fill="none" stroke-width="15"/><ellipse cx="56" cy="148" rx="27" ry="21" fill="${P}"/><ellipse cx="142" cy="126" rx="27" ry="21" fill="${P}"/>`),
 kamera:svg(`<path d="M24 62h38l14-24h48l14 24h38v104H24z" fill="${P}"/><circle cx="100" cy="112" r="35" fill="${D}"/><circle cx="100" cy="112" r="13" fill="${P}" stroke-width="6"/>`),
 blitz:svg(`<path d="M116 16L40 112h48l-14 72 84-104h-50z" fill="${P}"/>`),
 herz:svg(`<path d="M100 172S24 128 24 76a40 40 0 0 1 76-17 40 40 0 0 1 76 17c0 52-76 96-76 96z" fill="${P}"/>`),
 uhr:svg(`<circle cx="100" cy="108" r="70" fill="${P}"/><path d="M100 66v42l28 20M80 20h40M100 20v18" fill="none"/>`),
 becher:svg(`<path d="M52 40h96l-14 134H66z" fill="${P}"/><path d="M57 84h86l-5 48H62z" fill="${D}"/><path d="M40 40h120" fill="none"/>`)};
const zahl=x=>{x=String(x??'').trim().replace('%','').trim();if(/^\d{1,3}(\.\d{3})+$/.test(x))x=x.replace(/\./g,'');const n=parseFloat(x.replace(',','.'));return x!==''&&isFinite(n)&&Math.abs(n)<1e6?n:null};
GS.punkteSpiel=d=>({ohneBett:true,...d,
 init:()=>({ein:['',''],mal:0,ende:false}),
 actions:{
  seite(s,c){c.seite(d.url)},zurueck(s,c){c.seiteZu()},
  a(s,c,v){s.ein[0]=v},b(s,c,v){s.ein[1]=v},
  punkt(s,c,i){c.seiteZu();c.punkt(+i);s.mal++;c.ton('richtig')},
  dazu(s,c){const p=s.ein.map(x=>String(x).trim()===''?0:zahl(x));if(p.includes(null)||s.ein.every(x=>!String(x).trim()))return;c.seiteZu();p.forEach((x,i)=>c.punkt(i,Math.round(x)));s.ein=['',''];s.mal++;c.ton('treffer')},
  ende(s,c){c.seiteZu();s.ende=true;c.ton('trommel');c.ton('fanfare',2)},
  offen(s){s.ende=false}},
 show(s,c){const p=c.punkte,gr=Math.max(...p)>9999?15:Math.max(...p)>999?20:30;
  return`<div class="mitte" style="gap:4rem"><div class="gross umriss rein" data-key="k${s.ende}" style="font-size:${s.ende?13:10}rem">${s.ende?'Endstand':'Zwischenstand'}</div><div class="reihe" style="gap:10rem;align-items:flex-start">${[0,1].map(i=>`<div class="${i?'tb':'ta'}" style="display:grid;justify-items:center;gap:2.5rem;width:62rem">${c.schild(i)}<div class="klatsch" data-key="p${i}-${p[i]}-${s.ende}" style="--d:${s.ende?1.9+i*.3:0}s;position:relative;width:52rem;height:36rem;display:grid;place-items:center">${s.ende&&p[i]>=p[1-i]?`<div class="knall" style="position:absolute;inset:0">${GS.knall('#ffc02e',18)}</div>`:''}<span class="riesig umriss" style="position:relative;font-size:${s.ende?gr*.62:gr}rem;white-space:nowrap">${GS.punkte1000(p[i])}</span></div></div>`).join('')}</div></div>`},
 host(s,c){if(s.ende){const p=c.punkte;return`<p><b>${p[0]===p[1]?'Gleichstand. Die Schätzfrage rechts entscheidet.':`${c.name(p[0]>p[1]?0:1)} liegt vorn.`}</b> Beende rechts das Spiel für den Sieger.</p><div class="reihe"><button data-act="offen">Doch noch weiterspielen</button></div>`}
  const voll=s.ein.some(x=>String(x).trim());
  return`${d.url?`<div class="reihe"><button class="${s.mal||voll?'':'haupt'}" data-act="seite" data-taste="W">Webseite auf den Bildschirm</button><button data-act="zurueck">Zurück zur Show</button><a href="${esc(d.url)}" target="_blank" rel="noopener">Lieber in einem eigenen Fenster öffnen</a></div>`:''}
  <p>Einzelne Punkte:</p><div class="reihe"><button class="ta" data-act="punkt" data-arg="0" data-taste="1">Punkt ${c.name(0)}</button><button class="tb" data-act="punkt" data-arg="1" data-taste="2">Punkt ${c.name(1)}</button></div>
  <p>Oder das Ergebnis eintragen. Es wird dazugezählt, du kannst also auch jede Runde einzeln eingeben:</p>
  <div class="teams">${[0,1].map(i=>`<div class="${i?'tb':'ta'}"><label>${c.name(i)}<input type="text" inputmode="decimal" placeholder="z. B. 45" data-eingabe="${i?'b':'a'}" value="${esc(s.ein[i])}"></label></div>`).join('')}</div>
  <div class="reihe"><button class="${voll?'haupt':''}" data-act="dazu" ${voll?'data-taste="Leertaste"':'disabled'}>Dazuzählen</button><button class="${!voll&&(s.mal||!d.url)?'haupt':''}" data-act="ende" ${!voll&&s.mal?'data-taste="Leertaste"':''}>Endstand zeigen</button></div>`}});
const lies=()=>{try{const l=JSON.parse(localStorage.getItem(LS));return Array.isArray(l)?l:[]}catch{return[]}};
const link=u=>{try{const x=new URL(u);return/^https?:$/.test(x.protocol)?x.href:null}catch{return null}};
let alt='';
GS.eigene={lies,link,setze:l=>localStorage.setItem(LS,JSON.stringify(l)),
 baue:d=>GS.punkteSpiel({id:d.id,title:String(d.title||'Ohne Namen').slice(0,32),kurz:d.kurz||'Ein eigenes Spiel.',art:d.art==='aktiv'?'aktiv':'tisch',duo:GS.duos.includes(d.duo)?d.duo:'mango',icon:GS.symbole[d.symbol]||GS.symbole.stern,bestOf:d.ziel>0?d.ziel*2-1:undefined,
  regeln:(d.regeln||[]).filter(Boolean).slice(0,4).map(esc),material:(d.material||[]).filter(Boolean).map(esc),ablauf:[d.url?'„Webseite auf den Bildschirm“ tauscht das Bild gegen die Seite. Dann die Maus auf den Bildschirm schieben.':'Du leitest das Spiel frei und gibst hier die Punkte.','Bei Gleichstand hilft die Schätzfrage.'],url:link(d.url)}),
 anmelden(l){const j=JSON.stringify(l);if(j===alt)return false;alt=j;for(const a of[GS.liste,window.GS_SPIELE||[]])for(let i=a.length-1;i>=0;i--)if(a[i].startsWith('eigen-'))a.splice(i,1);for(const n in GS.games)if(n.startsWith('eigen-'))delete GS.games[n];
  for(const d of l){if(!/^eigen-[a-z0-9]+$/.test(d.id))continue;GS.game(GS.eigene.baue(d));window.GS_SPIELE?.push(d.id)}return true}};
})();
