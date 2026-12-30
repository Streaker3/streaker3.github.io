/* Leitung vom Handy zum grossen Bildschirm. Verbindet sich von selbst neu.
   Draht(code,{auf,zu,post,keinRaum}): auf = Bildschirm ist da (jedes Mal neu anmelden), zu = Verbindung oder Bildschirm weg.
   d.sicher({...}) kommt garantiert an, auch wenn die Leitung zwischendurch abreisst; d.sende({...}) nur, wenn gerade verbunden. */
function Draht(code,h){
 let ws=null,da=false,gehoert=0,versuch=0,ende=false,t=0,sprung=0;const offen=[];let nr=Date.now();
 const zu=()=>{if(da){da=false;h.zu?.()}},roh=x=>{if(ws?.readyState===1){ws.send(typeof x==='string'?x:JSON.stringify(x));return true}return false};
 const auf=()=>{da=true;versuch=0;h.auf()};
 function neu(){if(ende)return;clearTimeout(t);const alt=ws;ws=null;if(alt){alt.onclose=alt.onmessage=null;try{alt.close()}catch{}}
  const w=ws=new WebSocket(RELAIS+code);gehoert=Date.now();
  w.onmessage=e=>{const x=String(e.data);gehoert=Date.now();if(x==='o')return;if(x==='B1')return auf();if(x==='B0')return h.zu?.(da=false);if(x==='B-'){ende=true;return h.keinRaum?.()}
   let p;try{p=JSON.parse(x)}catch{return}if(p.a==='neu')return auf();if(p.a==='ok'){while(offen.length&&offen[0].i<=p.i)offen.shift().fertig?.(true);return}h.post(p)};
  w.onclose=()=>{if(w!==ws)return;zu();warte()};
 }
 const warte=()=>{clearTimeout(t);t=setTimeout(neu,Math.min(4000,250*2**versuch++))};
 const puls=setInterval(()=>{if(ende)return;const n=Date.now(),geschlafen=n-sprung>6000;sprung=n;if(geschlafen)gehoert=Math.max(gehoert,n-5500);if(n-gehoert>7500){zu();return neu()}roh('q')},2500);
 /* aus dem Hintergrund zurueck: gleich nachsehen, ob die Leitung noch steht */
 const wach=()=>{if(document.hidden||ende)return;if(!roh('q'))return neu();const g=gehoert;setTimeout(()=>{if(gehoert===g&&!ende)neu()},1500)};
 document.addEventListener('visibilitychange',wach);addEventListener('online',wach);addEventListener('pageshow',wach);sprung=Date.now();neu();
 return{get da(){return da},sende:x=>da&&roh(x),
  sicher(x){return new Promise(fertig=>{nr=Math.max(nr+1,Date.now());const p={i:nr,x:{...x,i:nr},t:Date.now(),fertig};offen.push(p);if(da)roh(p.x)})},
  /* nach dem Anmelden: was noch nicht bestaetigt ist, noch einmal. Ein alter Druck auf den Buzzer verfaellt */
  nachholen(){const n=Date.now();for(let i=offen.length-1;i>=0;i--)if(offen[i].x.fluechtig&&n-offen[i].t>1500)offen.splice(i,1)[0].fertig(false);offen.forEach(p=>roh(p.x))},
  schluss(){ende=true;clearInterval(puls);clearTimeout(t);if(ws){ws.onclose=null;ws.close()}}}}
