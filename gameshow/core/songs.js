/* Songliste fuer "Null Komma Eins". Lieder kommen aus Apples freier Hoerproben-Suche (30 s aus dem Lied) oder als eigene Datei (dann ab dem echten Anfang).
   Liste: localStorage "gameshow-songs". Eigene Dateien: IndexedDB "gameshow-songs" im selben Browser. */
(function(){
const KEY='gameshow-songs',API='https://itunes.apple.com/',puffer=new Map(),info=new Map();let laeuft=null,lfd=0;
const db=()=>new Promise((ok,nein)=>{const r=indexedDB.open('gameshow-songs',1);r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onsuccess=()=>ok(r.result);r.onerror=()=>nein(r.error)});
const tx=async(art,fn)=>{const d=await db();return new Promise((ok,nein)=>{const r=fn(d.transaction('d',art).objectStore('d'));r.onsuccess=()=>ok(r.result);r.onerror=()=>nein(r.error)})};
const S=GS.songs={
 liste(){try{const l=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(l))return l}catch{}return(window.GS_SONGS||[]).map(([t,k,id])=>({id:'a'+id,apple:id,t,k,start:0}))},
 setze(l){localStorage.setItem(KEY,JSON.stringify(l))},
 async suche(q,n=12){const r=await fetch(API+'search?'+new URLSearchParams({term:q,country:'de',media:'music',entity:'song',limit:n}));return(await r.json()).results.filter(x=>x.previewUrl).map(x=>{info.set(x.trackId,x);return{id:'a'+x.trackId,apple:x.trackId,t:x.trackName,k:x.artistName,j:(x.releaseDate||'').slice(0,4),bild:x.artworkUrl100,start:0}})},
 datei:{setze:(id,b)=>tx('readwrite',s=>s.put(b,id)),hole:id=>tx('readonly',s=>s.get(id)),weg:id=>tx('readwrite',s=>s.delete(id))},
 async holeInfo(ids){ids=ids.filter(i=>i&&!info.has(i));if(ids.length)for(const x of(await(await fetch(API+'lookup?country=de&id='+ids.join(','))).json()).results)info.set(x.trackId,x)},
 bild:s=>{const x=info.get(s.apple);return x?.artworkUrl100?.replace('100x100','600x600')||''},
 /* Uebungslied fuer die Proberunde, selbst gespielt: "Alle meine Entchen" als Spieluhr. Braucht kein Internet */
 uebung(){const a=GS.audio(),R=a.sampleRate,T=.36,L=[[60,1],[62,1],[64,1],[65,1],[67,2],[67,2],[69,1],[69,1],[69,1],[69,1],[67,4],[69,1],[69,1],[69,1],[69,1],[67,4],[65,1],[65,1],[65,1],[65,1],[64,2],[64,2],[62,1],[62,1],[62,1],[62,1],[60,4]],n=L.reduce((x,l)=>x+l[1],0),p=a.createBuffer(1,Math.ceil((n*T+1.2)*R),R),d=p.getChannelData(0);let t=0;
  for(const[m,l]of L){const f=440*2**((m-57)/12),von=Math.round(t*R),dauer=Math.min(l*T+.9,2.2);for(let i=0;i<dauer*R&&von+i<d.length;i++){const z=i/R,h=Math.min(1,z/.004);d[von+i]+=.3*h*(Math.sin(2*Math.PI*f*z)*Math.exp(-2.6*z)+.45*Math.sin(4*Math.PI*f*z)*Math.exp(-4.5*z)+.18*Math.sin(2*Math.PI*f*5.4*z)*Math.exp(-14*z)+.3*Math.sin(Math.PI*f*z)*Math.exp(-3*z))}t+=l*T}return p},
 async laden(s){if(puffer.has(s.id))return puffer.get(s.id);let b;if(s.id==='ueben'){const p=S.uebung();puffer.set(s.id,p);return p}if(s.apple){/* bekannte Adresse zuerst, sonst bei Apple nachschlagen */let q=s.url?await fetch(s.url).catch(()=>null):null;if(!q?.ok){await S.holeInfo([s.apple]);const u=info.get(s.apple)?.previewUrl;if(!u)throw Error('Keine Hörprobe');q=await fetch(u)}b=await q.arrayBuffer()}else{const d=await S.datei.hole(s.id);if(!d)throw Error('Datei fehlt in diesem Browser');b=await d.arrayBuffer()}
  const p=await GS.audio().decodeAudioData(b);if(puffer.size>12)puffer.delete(puffer.keys().next().value);puffer.set(s.id,p);return p},
 /* erste hoerbare Stelle, damit 0,1 Sekunden nicht Stille sind */
 anfang(p){if(p._a!==undefined)return p._a;const x=p.getChannelData(0);let i=0;while(i<x.length&&Math.abs(x[i])<.012)i+=4;return p._a=i<x.length?Math.max(0,i/p.sampleRate-.004):0},
 stopp(sek=.08){lfd++;/* laedt gerade noch einer? Der startet dann nicht mehr */if(!laeuft)return;const l=laeuft;laeuft=null;GS.stille(l,sek)},
 async spiel(s,dauer=30){const nr=++lfd,p=await S.laden(s);if(nr!==lfd)return 0;S.stopp(.02);const a=GS.audio(),q=a.createBufferSource(),g=a.createGain(),t=a.currentTime+.03,von=Math.min(p.duration-.2,(s.start||0)+(s.start?0:S.anfang(p)));dauer=Math.min(dauer,p.duration-von);q.buffer=p;q.connect(g).connect(a.destination);g.gain.setValueAtTime(.9,t);g.gain.setValueAtTime(.9,t+dauer-.004);g.gain.linearRampToValueAtTime(0,t+dauer+.004);q.start(t,von,dauer+.02);laeuft={q,g};q.onended=()=>{if(laeuft?.q===q)laeuft=null};return dauer}};
})();
