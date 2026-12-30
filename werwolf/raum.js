/* Leitung vom großen Bildschirm zu allen Handys. Raum(schluesselName,{offen,handy,weg,tot,ersetzt})
   handy(g,p) bekommt jede Nachricht eines Geräts, g ist seine feste Kennung. sende(g,x) schickt zurück. */
function Raum(LS,h){
 const ALT=12*3600e3,STILL=8000;let ws=null,offen=false,vorbei=false,code='',schluessel='',gehoert=0,gemeldet=0,totT=0,istTot=false;const G=new Map(),zuletzt=new Map();
 const raus=(nr,x)=>{if(offen&&ws?.readyState===1)ws.send(nr+'|'+(typeof x==='string'?x:JSON.stringify(x)))};
 const von=g=>[...G.values()].filter(x=>x.g===g);
 const weg=nr=>{const g=G.get(nr);if(!g)return;G.delete(nr);if(!von(g.g).length)h.weg(g.g)};
 function empfange(x){const n=gehoert=Date.now();if(n-gemeldet>2000){gemeldet=n;ws.send('k')}const i=x.indexOf('|');if(i<1)return;const nr=x.slice(0,i),t=x.slice(i+1),g=G.get(nr);if(!t)return weg(nr);
  if(t==='q'){if(!g)raus(nr,{a:'neu'});else g.zeit=n;return}if(t.length>4000)return;let p;try{p=JSON.parse(t)}catch{return}if(!p||typeof p!=='object')return;
  if(p.a==='hallo'){if(typeof p.g!=='string'||p.g.length<16||p.g.length>60)return;/* dasselbe Handy in zwei Fenstern: das neuere zählt */for(const y of von(p.g))if(y.nr!==nr){raus(y.nr,{a:'ersetzt'});G.delete(y.nr)}G.set(nr,{nr,g:p.g,zeit:n});return h.handy(p.g,p)}
  if(!g)return raus(nr,{a:'neu'});g.zeit=n;if(typeof p.i==='number'){raus(nr,{a:'ok',i:p.i});if(p.i<=(zuletzt.get(g.g)||0))return;zuletzt.set(g.g,p.i)}h.handy(g.g,p)}
 async function melde(c){for(let n=0;!vorbei;n++){const w=new WebSocket(RELAIS+c+'?bildschirm'),a=await new Promise(ok=>{w.onopen=()=>w.send(JSON.stringify({h:schluessel}));w.onmessage=e=>ok(String(e.data));w.onclose=()=>ok('');setTimeout(()=>ok(''),8000)});if(a==='ok')return w;w.onmessage=w.onclose=w.onopen=null;w.close();if(a==='belegt')return null;tot(true);await new Promise(r=>setTimeout(r,Math.min(500*2**n,5000)))}return null}
 const tot=x=>{if(!x){clearTimeout(totT);totT=0;if(istTot){istTot=false;h.tot(false)}return}if(istTot||totT)return;totT=setTimeout(()=>{totT=0;istTot=true;h.tot(true)},4000)};
 function horche(w){ws=w;offen=true;gehoert=Date.now();tot(false);w.onmessage=e=>{if(w===ws)empfange(String(e.data))};w.onclose=e=>{if(w!==ws)return;if(e.code===4001){vorbei=true;offen=false;return h.ersetzt()}neu()}}
 async function neu(){if(!offen||vorbei)return;offen=false;ws.onmessage=ws.onclose=null;ws.close();tot(true);const w=await melde(code);if(w)horche(w)}
 const merke=()=>{try{localStorage.setItem(LS,JSON.stringify({code,schluessel,zeit:Date.now()}))}catch{}};
 const wuerfle=()=>{const Z='ABCDEFGHJKLMNPQRSTUVWXYZ';return Array.from(crypto.getRandomValues(new Uint32Array(4)),z=>Z[z%Z.length]).join('')};
 (async()=>{let r=null;try{r=JSON.parse(localStorage.getItem(LS))}catch{}if(!r||Date.now()-r.zeit>ALT)r=null;schluessel=r?.schluessel||kennung();let w=null;if(r)w=await melde(code=r.code);while(!w&&!vorbei)w=await melde(code=wuerfle());if(!w)return;merke();setInterval(merke,60000);
  let ort=location.href.replace(/[?#].*$/,'').replace(/[^/]*$/,'');if(LOKAL&&/^(localhost|127\.)/.test(location.hostname))try{const l=await(await fetch('/lan')).json();if(l.ip)ort=ort.replace(/\/\/[^/]+/,`//${l.ip}:${l.port}`)}catch{}
  horche(w);h.offen({code,url:ort+'handy.html'+(/[?&]echt/.test(location.search)?'?echt':'')+'#'+code})})();
 let vor=Date.now();setInterval(()=>{const n=Date.now();if(n-vor>5000){gehoert=n;for(const g of G.values())g.zeit=n}vor=n;if(!offen)return;for(const g of[...G.values()])if(n-g.zeit>STILL)weg(g.nr);if(n-gehoert>STILL)return neu();if(n-gehoert>2500)try{ws.send('p')}catch{}},2000);
 return{sende(g,x){for(const y of von(g))raus(y.nr,x)},da:g=>von(g).length>0}}
