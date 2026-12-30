/* Neue Spieloberflaeche auf dem Bildschirm. Zwei Fassungen je Spiel:
     wand = Inhalt auf der LED-Wand des Studios (tafel/wand-<id>.js, ohne eigene Datei: das alte Bild, umgefaerbt)
     welt = eigene 3D-Kulisse (tafel/welt-<id>.js)
   Hintergrund-Studio sind Standbilder (core/bilder/studio-*.jpg), Blitz, Pulte, Uhr und Lichter zeichnet diese Datei darueber.
   Anleitung zum Bauen: dev/TAFEL-API.md */
(function(){
const PI=Math.PI,F=GS.tafel={},WAND=GS.wand={},WELT=GS.welten={},frame=false;GS.proben={};
/* ---------- Werkzeug zum Malen (auch fuer die Spiele: GS.mal) ---------- */
const lw=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f?.(c.getContext('2d'),w,h);return c};
const kl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),st=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)},aus=(a,b,x)=>1-Math.pow(1-kl((x-a)/(b-a)),4),feder=(a,b,x)=>{x=kl((x-a)/(b-a));return x?1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2):0},mi=(a,b,k)=>a+(b-a)*k;
const rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const hx=c=>c.length===4?hx('#'+[...c.slice(1)].map(q=>q+q).join('')):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),fm=(a,b,k)=>{a=hx(a);b=hx(b);return'#'+a.map((v,i)=>Math.round(mi(v,b[i],k)).toString(16).padStart(2,'0')).join('')},fa=(c,a)=>{const[r,g,b]=hx(c);return`rgba(${r},${g},${b},${a})`};
const FARBE={tomate:['#ff5a45','#7a0a28'],mango:['#ffb01a','#a83200'],limette:['#b4e81e','#1c6414'],minze:['#1fdba0','#00505c'],himmel:['#2fb4ff','#1428a8'],traube:['#9670ff','#34108c'],kaugummi:['#ff7cc2','#960a62'],rot:['#ff3b2a','#6a0408'],blau:['#2f86ff','#04146a']},TEAM=[{f:'#ff3b2a',d:'#a80a14',k:'rot'},{f:'#2f86ff',d:'#0a3bb0',k:'blau'}];
/* h = Hoehe der Grossbuchstaben in Pixeln, cy ihre Mitte */
const FO=h=>`700 ${(h/.712).toFixed(1)}px "DIN Condensed","Avenir Next Condensed",sans-serif`,MX=lw(4,4).getContext('2d');
const br=(s,h)=>{MX.font=FO(100);return MX.measureText(String(s).toUpperCase()).width*h/100},pass=(s,h,w)=>Math.min(h,h*w/Math.max(1,br(s,h)));
function txt(x,s,cx,cy,h,{f='#fff',a='center',gl=0,gf,al=1,klein=false}={}){x.save();x.globalAlpha*=al;x.font=FO(h);x.textAlign=a;x.textBaseline='alphabetic';if(gl){x.shadowBlur=gl;x.shadowColor=gf||f}x.fillStyle=f;x.fillText(klein?s:String(s).toUpperCase(),cx,cy+h/2);x.restore()}
const cache=new Map();
/* Buchstaben mit Tiefe, laufen auf den Fluchtpunkt vx/vy zu. o/u = Verlauf vorne, se = Seite, ne = Schein */
function t3(x,s,cx,cy,h,{o='#fffdf2',u='#ffab2e',se='#a85a00',ne,tief=.075,vx=960,vy=600,k=1,al=1,dreh=0,a='center'}={}){if(k<=0||al<=0)return;s=String(s).toUpperCase();const w=br(s,h),mx=a==='left'?cx+w/2:a==='right'?cx-w/2:cx,key=[s,mx|0,cy|0,h|0,o,u,se,ne,tief,vx,vy].join();let c=cache.get(key);
 if(!c){const P=70+h*.12,W=Math.ceil(w+2*P),H=Math.ceil(h+2*P),L=mx-W/2,O=cy-H/2;c=lw(W,H,y=>{y.translate(-L,-O);y.font=FO(h);y.textAlign='center';const n=Math.max(10,Math.round(h*tief*.9)),z=(k,f)=>{const q=1-tief*k;y.save();y.translate(vx,vy);y.scale(q,q);y.translate(-vx,-vy);f();y.restore()};
   z(1,()=>{y.shadowColor=ne||u;y.shadowBlur=h*.2;y.fillStyle=ne||u;for(let i=0;i<2;i++)y.fillText(s,mx,cy+h/2)});for(let i=n*2;i>0;i--)z(i/n/2,()=>{y.fillStyle=fm(se,'#000000',.05+.6*i/n/2);y.fillText(s,mx,cy+h/2)});
   const g=y.createLinearGradient(0,cy-h/2,0,cy+h/2);g.addColorStop(0,o);g.addColorStop(.45,fm(o,u,.12));g.addColorStop(1,u);y.fillStyle=g;y.fillText(s,mx,cy+h/2);y.strokeStyle='#ffffffb0';y.lineWidth=Math.max(1.2,h*.008);y.strokeText(s,mx,cy+h/2)});c.mx=mx;cache.set(key,c);if(cache.size>90)cache.delete(cache.keys().next().value)}
 x.save();x.globalAlpha*=al;x.translate(mx,cy);x.rotate(dreh);x.scale(k,k);x.drawImage(c,-c.width/2,-c.height/2);x.restore()}
const fleckT={};function fleck(x,cx,cy,r,f,al=1,ry=r){if(al<=0)return;const c=fleckT[f]??=lw(128,128,y=>{const g=y.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,fa(f,1));g.addColorStop(.25,fa(f,.5));g.addColorStop(.6,fa(f,.12));g.addColorStop(1,fa(f,0));y.fillStyle=g;y.fillRect(0,0,128,128)});x.save();x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,al);x.drawImage(c,cx-r,cy-ry,2*r,2*ry);x.restore()}
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
const kegelT={};function kegel(x,px,py,w,l,b,f,al){const c=kegelT[f]??=lw(256,512,y=>{const d=y.createImageData(256,512),[r,g,bl]=hx(f);for(let j=0;j<512;j++)for(let i=0;i<256;i++){const q=Math.abs(i-127.5)/(5+j/512*122),o=(j*256+i)*4;d.data[o]=r;d.data[o+1]=g;d.data[o+2]=bl;d.data[o+3]=q<1?255*Math.pow(1-q*q,1.6)*Math.pow(1-j/512,1.15):0}y.putImageData(d,0,0)});x.save();x.globalCompositeOperation='lighter';x.globalAlpha*=al;x.translate(px,py);x.rotate(w);x.drawImage(c,-b,0,2*b,l);x.restore()}
const linie=(x,a,b,c,d,f,w,al=1)=>{x.save();x.globalCompositeOperation='lighter';x.lineCap='round';for(const[m,k]of[[6,.12],[2.6,.3],[1,1]]){x.globalAlpha=al*k;x.strokeStyle=m===1?fm(f,'#ffffff',.6):f;x.lineWidth=w*m;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}x.restore()};
function konfetti(x,t,fs,n=120){if(t<=0||t>7)return;for(let i=0;i<n;i++){const u=t-rnd(i+5)*.35;if(u<0)continue;const q=i%2?1:-1,f=1-Math.exp(-u*2.3),px=960+q*(1010-f*(80+rnd(i)*rnd(i+9)*1150))+Math.sin(u*3+i)*18,py=900-f*(330+rnd(i+2)*640)+Math.max(0,u-.35)*(150+rnd(i+4)*190);if(py>1100)continue;x.save();x.translate(px,py);x.rotate(i+u*(2+rnd(i)*4));x.scale(1,Math.cos(u*(4+rnd(i+1)*6)+i));x.fillStyle=fs[i%fs.length];x.fillRect(-8,-12,16,24);x.restore()}}
const zeit=s=>s>=100?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):String(s);
GS.mal={PI,lw,kl,st,aus,feder,mi,rnd,hx,fm,fa,FO,br,pass,txt,t3,fleck,rr,kegel,linie,konfetti,FARBE,TEAM,zeit};

/* ---------- Zeit: laesst sich fuer Aufnahmen festhalten (GS.tafel.halt=Sekunde) ---------- */
F.halt=null;const jetzt=()=>F.halt??performance.now()/1000;F.jetzt=jetzt;
/* seit(name,wert): Sekunden, seit wert sich zuletzt geaendert hat. Beim ersten Mal gilt er als schon lange so, ausser neu=true */
/* Kommt der Bildschirm gerade von einer Webseite zurueck (ev.ausWeb), wurde die Seite neu geladen: Die Aufloesung faengt dann erst an, statt schon fertig dazustehen */
let evNun=null;const ausWeb=n=>/-(auf|ph|akt)$/.test(n)&&!frame&&evNun?.ausWeb&&Date.now()-evNun.ausWeb<15000&&performance.now()<15000;
/* Sagt dem Host einmal, dass die Aufloesung jetzt wirklich laeuft. Danach richten sich die Toene (GS.nachTV) */let losFuer=0,losT=null;const los=()=>{if(losFuer!==evNun.ausWeb){losFuer=evNun.ausWeb;losT=jetzt()}return true};
/* Erst nach dem ersten fertigen Bild: Das dauert in 3D beim ersten Mal ueber eine Sekunde, so lange wartet die Aufloesung */const losMelden=()=>{if(losT===null)return;const n=jetzt();for(const m of Object.values(merk))if(m.t>=losT)m.t=n;losT=null;dispatchEvent(new Event('tafel-los'))};
const merk={};F.seit=(n,w,neu)=>{const m=merk[n];neu||=!m&&ausWeb(n)&&los();if(!m||m.w!==w)merk[n]={w,t:m||neu?jetzt():jetzt()-99,alt:m?.w};return jetzt()-merk[n].t};F.vorher=n=>merk[n]?.alt;

/* ---------- Studio ---------- */
const PL={},platte=n=>PL[n]??=Object.assign(new Image(),{src:'core/bilder/studio-'+n+'.jpg'});
const proj=(x,y,z)=>{const n=.0079,f=16.6-z,d=y-4.35,v=f*Math.cos(n)+d*Math.sin(n),h=d*Math.cos(n)-f*Math.sin(n);return[960+2015.3*x/v,540-2015.3*h/v]};
const RAND=Array.from({length:61},(_,i)=>{const a=(i/60-.5)*1.72,q=y=>proj(15.35*Math.sin(a),y,3.4-15.35*Math.cos(a));return[q(11.75),q(2.35)]});
const wandPfad=x=>{x.beginPath();RAND.forEach(([o],i)=>i?x.lineTo(...o):x.moveTo(...o));[...RAND].reverse().forEach(([,u])=>x.lineTo(...u));x.closePath()};
const RASTER=lw(6,6,x=>{x.fillStyle='rgba(0,0,0,.30)';x.fillRect(0,5,6,1);x.fillRect(5,0,1,6)});
const pw=(q,lx,ly,lz)=>{const w=-q*.36,c=Math.cos(w),s=Math.sin(w);lx*=.9;ly*=.9;lz*=.9;return proj(q*5.05+lx*c+lz*s,.5+ly,1.5-lx*s+lz*c)};
const PU=[-1,1].map(q=>Array.from({length:41},(_,i)=>{const l=(i/40-.5)*3.56;return[pw(q,l,1.88,.52),pw(q,l,.22,.52)]}));
const pultC=[null,null];
function pult(x,i,d){const T=TEAM[i],h=Math.round(d.hell*20)/20,key=[d.wert,d.name,d.ziel,d.mb,d.probe,h].join('|');let P=pultC[i];
 if(!P||P.key!==key){const c=lw(800,374,y=>{const g=y.createLinearGradient(0,0,0,374),a=mi(.55,1,Math.min(1,h));g.addColorStop(0,fm(T.f,'#ffffff',.08*Math.min(1,h)));g.addColorStop(1,T.d);y.fillStyle=g;y.fillRect(0,0,800,374);if(h<1){y.fillStyle=`rgba(0,0,0,${.62*(1-h)})`;y.fillRect(0,0,800,374)}
    d.wert===''?txt(y,d.name,400,170,pass(d.name,120,690),{al:a,gl:26,gf:'#ffffff'}):txt(y,d.name,400,276,pass(d.name,54,700),{al:a});if(d.probe){y.fillStyle='#ffffff';rr(y,230,270,340,70,35);y.fill();txt(y,'Probe',400,306,46,{f:T.d})}else if(d.mb){y.fillStyle='#ffcf5a';rr(y,190,308,420,56,28);y.fill();txt(y,'Matchball',400,337,36,{f:'#2a1200'})}else for(let q=0;q<d.ziel&&d.ziel>1&&d.ziel<=8;q++){y.beginPath();y.arc(400+(q-(d.ziel-1)/2)*46,338,13,0,7);y.fillStyle=q<d.wert?fa('#ffffff',a):'rgba(0,0,0,.38)';y.fill()}});P=pultC[i]={key,c}}
 const c=lw(800,374,y=>{y.drawImage(P.c,0,0);y.save();y.translate(400,128);y.scale(d.sch,d.sch);txt(y,String(d.wert),0,0,pass(String(d.wert),190,560),{gl:30*Math.min(1,h),gf:'#ffffff',al:mi(.55,1,Math.min(1,h))});y.restore();y.fillStyle=y.createPattern(RASTER,'repeat');y.globalAlpha=.5;y.fillRect(0,0,800,374)}),Q=PU[i];
 for(let k=0;k<40;k++){const[a,b]=Q[k],[e]=Q[k+1];x.drawImage(c,k*20,0,20,374,a[0],a[1],e[0]-a[0]+1,b[1]-a[1])}
 if(d.hell>1||d.sch>1.02){const m=pw(i?1:-1,0,1.05,.6);fleck(x,m[0],m[1],520,T.f,.5*Math.min(1,(d.sch-1)*2+Math.max(0,d.hell-1)),330)}}
/* Uhr: der Ring auf der Buehne brennt ab, die Zahl steht darauf */
const ringP=a=>proj(2.56*Math.sin(a),.76,.6+2.56*Math.cos(a));
function ring(x,anteil,f,s,o={}){const N=72;x.save();x.lineCap='round';const zug=(a,b)=>{x.beginPath();for(let i=0;i<=N;i++){const p=ringP(PI+mi(a,b,i/N)*2*PI);i?x.lineTo(...p):x.moveTo(...p)}x.stroke()};x.strokeStyle='rgba(4,5,12,.86)';x.lineWidth=20;zug(anteil,1);x.globalCompositeOperation='lighter';for(const[w,a]of[[44,.14],[24,.3],[9,1]]){x.lineWidth=w;x.globalAlpha=a;x.strokeStyle=w===9?fm(f,'#ffffff',.55):f;zug(0,anteil)}const e=ringP(PI+anteil*2*PI);x.restore();fleck(x,e[0],e[1],70,'#ffffff',.9);if(s!=null)steht(x,s,176,f,o)}
/* Schrift, die auf der Buehne steht, mit Spiegelung */
function steht(x,s,h,f,o={}){h=pass(s,h,o.breit||700);const y=996-h/2;x.save();x.translate(0,2*996);x.scale(1,-1);t3(x,s,960,996+h/2,h,{u:f,se:fm(f,'#000000',.4),al:.16,vy:560});x.restore();t3(x,s,960,y,h,{u:f,se:fm(f,'#000000',.4),vy:420,...o})}
function buzzer(x,i,j,k){const p=pw(i?1:-1,j?1.05:-1.05,2.5,.2);fleck(x,p[0],p[1],240*k,TEAM[i].f,k);fleck(x,p[0],p[1],90*k,'#ffffff',k*.9);linie(x,p[0]-420*k,p[1],p[0]+420*k,p[1],TEAM[i].f,2.2,.7*k)}
/* Blitz auf der Wand: trennt Rot und Blau, wer mehr Punkte hat, drueckt ihn zum anderen */
const SCHRAEG=.24,ecke=(front,t,s,a,n=26)=>{const p=[];for(let i=0;i<=n;i++){const y=-120+840*i/n;p.push([front+(330-y)*SCHRAEG+(rnd(i*7+Math.floor(t*18)*31+s)-.5)*a+Math.sin(y*.008+t*1.7+s)*12,y])}return p},zug=(x,p)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q))};
let front=null,tempo=0,letzt=0;
function blitz(x,t,ziel,k,ruhig){const dt=Math.min(.05,Math.max(0,t-letzt));letzt=t;if(front===null)front=ziel;for(let i=0;i<4;i++){tempo+=((ziel-front)*70-tempo*7.5)*dt/4;front+=tempo*dt/4}
 x.save();wandPfad(x);x.clip();x.globalCompositeOperation='lighter';
 for(const i of[0,1]){const g=x.createLinearGradient(front,0,i?1920:0,0);g.addColorStop(0,fa(TEAM[i].f,.40*k));g.addColorStop(.5,fa(TEAM[i].f,.20*k));g.addColorStop(1,fa(TEAM[i].f,.30*k));x.fillStyle=g;x.beginPath();x.moveTo(front+450*SCHRAEG,-120);x.lineTo(i?2000:-80,-120);x.lineTo(i?2000:-80,720);x.lineTo(front-390*SCHRAEG,720);x.fill()}
 x.lineJoin='round';const z=ecke(front,t,1,30),kr=k*(1+Math.min(2,Math.abs(tempo)/500));for(const[w,f,a]of[[84,'#8a6bff',.10],[40,'#b9a2ff',.18],[16,'#ffffff',.35],[5,'#ffffff',1]]){x.strokeStyle=f;x.globalAlpha=Math.min(1,a*kr);x.lineWidth=w*Math.sqrt(kr);zug(x,z);x.stroke()}
 if(!ruhig){for(let s=2;s<5;s++){x.strokeStyle=s%2?'#ff8a7a':'#8ac0ff';x.globalAlpha=Math.min(1,.5*kr);x.lineWidth=2.4;zug(x,ecke(front,t,s*9,110));x.stroke()}
  for(let i=0;i<34;i++){const u=(t*(.5+rnd(i))+rnd(i+50))%1,y=-40+740*rnd(i+90),q=rnd(i+20)>.5?1:-1;x.globalAlpha=Math.min(1,(1-u)*kr*.9);x.fillStyle=q>0?'#9cc8ff':'#ffb0a0';x.fillRect(front+(330-y)*SCHRAEG+q*u*(90+rnd(i)*220),y-u*60,5,5)}}
 x.restore();x.save();wandPfad(x);x.clip();x.fillStyle=x.createPattern(RASTER,'repeat');x.globalAlpha=.8;x.fillRect(0,0,1920,740);x.restore()}

let V=null;/* aktueller Stand fuers Zeichnen: {ev,g,c,art,mb} */
const lage=()=>{const p=V.c.punkte,z=V.c.ziel,d=p[0]-p[1];return kl(z?d/z:d/Math.max(8,p[0]+p[1]),-1,1)};
/* Seiten mit eigenem Vollbild (malt), z. B. die Begruessung im Studio aus dem Intro. Danach blendet das normale Studio darunter auf */let eigen=null;
function studio(x,t){if(V.seite?.malt){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';const w=V.seite.malt(x,t,{ev:V.ev,seit:F.seit,klein:frame});eigen=w&&{f:w,t};return}studio0(x,t);if(eigen){const u=(t-eigen.t)/.7;if(u>=1||u<0)eigen=null;else eigen.f(x,u)}}
function studio0(x,t){const{ev,g,c,k:K}=V,p=c.punkte,d=V.seite||GS.wand[g.id]||{},b=V.seite&&!V.seite.buzz?null:ev.buzz,probe=ev.phase==='ueben'&&!ev.pause&&!ev.schaetz&&!ev.qr,S=V.seite?ev:ev.game.s,h=FARBE[g.duo][0];
 const sP=[0,1].map(i=>F.seit(K+'p'+i,p[i])),vor=[0,1].map(i=>F.vorher(K+'p'+i)),plus=[0,1].map(i=>sP[i]<8&&vor[i]!=null&&p[i]>vor[i]),neuer=plus[0]&&plus[1]?sP[0]<=sP[1]?0:1:plus[0]?0:plus[1]?1:-1,beide=plus[0]&&plus[1]&&Math.abs(sP[0]-sP[1])<.2,u=neuer<0?99:sP[neuer];
 const bz=F.seit('bz',b?b.i+'-'+b.j:''),ziel=b?TEAM[b.i].k:u<2.6&&!beide?TEAM[neuer].k:g.duo;F.seit('pl',ziel,true);const w=F.seit('pl',ziel),um=st(0,b?.2:.45,w),von=F.vorher('pl')||g.duo,stoss=Math.max(b?Math.exp(-bz*7)*(bz<.8):0,u<1?Math.exp(-u*6):0),fz=FARBE[ziel][0];
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.save();x.translate(960+Math.sin(t*91)*stoss*9,560+Math.sin(t*113)*stoss*9);x.translate(-960,-560);
 for(const[n,a]of um<1?[[von,1],[ziel,um]]:[[ziel,1]]){const P=platte(n);if(P.complete&&P.naturalWidth){x.globalAlpha=a;x.drawImage(P,0,0,1920,1080)}}x.globalAlpha=1;
 blitz(x,t,960+lage()*620,(d.blitz??1)*(b?.45:1)*(1+stoss*1.2),frame);
 for(let i=0;i<6;i++){const q=i%2?1:-1;kegel(x,960+q*(700+(i>>1)*130),-40,-q*(.10+.16*Math.sin(t*.8+i*1.9)),1000,120,i%3?fz:'#fff4e0',stoss>.05||u<2.6?.5:.32)}
 const dran=d.dran?.(S,c);[0,1].forEach(i=>pult(x,i,{wert:d.leer||probe?'':p[i],name:ev.teams[i].name,ziel:c.ziel||0,mb:V.mb.includes(i),probe,sch:plus[i]?1+.55*Math.exp(-sP[i]*5):1,hell:b?(b.i===i?1.15:mi(1,.15,st(0,.25,bz))):u<2.6&&!beide?(i===neuer?1.15:.4):dran===0||dran===1?(i===dran?1.1:.5):.86}));
 if(b)buzzer(x,b.i,b.j,mi(.55,1.6,Math.exp(-bz*3)));
 const T=V.seite&&!V.seite.uhr?null:ev.game.timer;if(b){const f=fm(TEAM[b.i].f,'#ffffff',.25);if(b.bis){/* fuenf Sekunden zum Antworten: Ring brennt ab, die Zahl steht gross auf der Buehne, der Name darueber */const r=Math.max(0,b.bis-Date.now()),n=Math.ceil(r/1000),q=1-(r/1000%1||0);ring(x,kl(r/((b.dauer||5)*1000)),n<=2?'#ffb01a':TEAM[b.i].f,null);steht(x,String(n),196,n<=2?'#ffcf5a':f,{o:'#ffffff',ne:TEAM[b.i].f,k:feder(.12,.4,bz)*(1+.16*Math.exp(-q*7))});const h=pass(b.name,74,640);x.save();x.fillStyle='rgba(3,4,12,.72)';rr(x,960-300,700,600,78,18);x.globalAlpha=aus(0,.2,bz);x.fill();x.restore();txt(x,b.name,960,740,pass(b.name,68,560),{gl:26,gf:TEAM[b.i].f,al:aus(0,.2,bz)})}else steht(x,b.name,170,f,{o:'#ffffff',ne:TEAM[b.i].f,k:feder(0,.32,bz)})}
 else if(T&&!d.ohneUhr){const r=GS.rest(T),s=Math.ceil(r/1000),kn=r<=Math.min(5000,T.dauer*.3)&&T.laeuft;ring(x,kl(r/T.dauer),kn?'#ff3b2a':h,zeit(s),{k:kn?1+.10*Math.pow(1-(r/1000%1||0),0)*Math.exp(-((1-(r/1000%1))%1)*5):1})}
 else if(!d.ohneTitel){const q=d.steht?.(S,c),s=q===undefined?g.title:q;if(s)steht(x,s,100,h,{})}
 d.male?.(x,S,c,{t,seit:F.seit,ev});
 if(neuer>=0)konfetti(x,u-.05,[...(beide?[TEAM[0].f,TEAM[1].f]:[TEAM[neuer].f,fm(TEAM[neuer].f,'#ffffff',.45)]),'#ffffff','#ffcf5a'],frame?40:110);
 if(stoss>.02){x.globalCompositeOperation='lighter';x.fillStyle=fa(fz,Math.min(.6,stoss*.45));x.fillRect(-20,-20,1960,1120)}x.restore()}

/* ---------- 3D-Welten ---------- */
let W=null,dreiDa=null;const drei=()=>dreiDa??=new Promise((r,e)=>{const l=['lib/three.js','core/schrift-din.js'].filter(u=>!document.querySelector(`script[src="${u}"]`)),w=()=>{const u=l.shift();if(!u)return r();const s=document.createElement('script');s.src=u;s.onload=w;s.onerror=e;document.body.append(s)};w()});
const BX=+new URLSearchParams(location.search).get('breit')||1920,BY=BX*9/16;let R=null;function technik(){if(R)return R;const T=THREE,c=document.getElementById('tfw'),r=new T.WebGLRenderer({canvas:c,antialias:false,powerPreference:'high-performance'});r.setPixelRatio(1);r.setSize(BX,BY,false);c.addEventListener('webglcontextlost',ohne3d);r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const k=new T.EffectComposer(r,new T.WebGLRenderTarget(BX,BY,{type:T.HalfFloatType,samples:4})),p=new T.RenderPass(new T.Scene(),new T.PerspectiveCamera()),b=new T.UnrealBloomPass(new T.Vector2(BX/2,BY/2),.5,.6,.8);k.addPass(p);/* einzelne kaputte oder viel zu helle Bildpunkte abfangen, sonst blitzt der Schein */k.addPass(new T.ShaderPass({name:'grenze',uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse;varying vec2 v;void main(){vec4 c=texture2D(tDiffuse,v);if(!(c.r+c.g+c.b<1e4)||!(c.r+c.g+c.b>-1e4))c=vec4(0.,0.,0.,1.);gl_FragColor=clamp(c,0.,6.);}'}));k.addPass(b);k.addPass(new T.OutputPass());return R={r,k,p,b}}
/* 3D-Schrift aus den DIN-Umrissen: hoehe in Einheiten, mittig um 0 */
function schrift3d(s,{hoehe=1,tiefe=.25,fase=.02}={}){const T=THREE,G=[];let x=0;s=String(s).toUpperCase();for(const b of s){const z=DIN.z[b];if(!z){x+=220;continue}const formen=[],loecher=[];const teile=[];for(const q of z[1]||[]){if(q[0]===0)teile.push([]);teile.at(-1).push(q)}for(const u of teile){const p=new T.Path();for(const q of u){if(q[0]===0)p.moveTo(q[1]+x,q[2]);else if(q[0]===1)p.lineTo(q[1]+x,q[2]);else if(q[0]===2)p.quadraticCurveTo(q[1]+x,q[2],q[3]+x,q[4]);else p.bezierCurveTo(q[1]+x,q[2],q[3]+x,q[4],q[5]+x,q[6])}/* doppelte Punkte raus, sonst reisst die Fase */const pts=p.getPoints(6).filter((v,i,a)=>{const w=a[(i+1)%a.length];return Math.hypot(v.x-w.x,v.y-w.y)>.6});if(pts.length<3)continue;(T.ShapeUtils.isClockWise(pts)?formen:loecher).push(pts)}
  const inn=(q,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i].y>q.y!==P[j].y>q.y&&q.x<(P[j].x-P[i].x)*(q.y-P[i].y)/(P[j].y-P[i].y)+P[i].x)c=!c;return c};for(const f of formen){const S=new T.Shape(f);S.holes=loecher.filter(l=>inn(l[0],f)).map(l=>new T.Path(l));G.push(new T.ExtrudeGeometry(S,{depth:tiefe/hoehe*DIN.hoehe,bevelEnabled:fase>0,bevelSize:fase/hoehe*DIN.hoehe,bevelThickness:fase/hoehe*DIN.hoehe,bevelSegments:2,curveSegments:6}))}x+=z[0]}
 if(!G.length)return new T.BufferGeometry();const g=T.mergeGeometries(G),m=hoehe/DIN.hoehe;/* Gruppen: 0 Vorderseite, 1 Seiten; so gehen zwei Materialien */let o=0;g.clearGroups();for(const q of G){for(const r of q.groups)g.addGroup(o+r.start,r.count,r.materialIndex);o+=q.attributes.position.count;q.dispose()}g.translate(-x/2,-DIN.hoehe/2,0);g.scale(m,m,m);g.breite=x*m;return g}
/* kein WebGL oder Grafikkarte weg: auf die LED-Wand wechseln */
const ohne3d=()=>{if(F.kein3d)return;F.kein3d=true;R=null;dispatchEvent(new Event('tafel-neu'))};
async function weltAn(id){if(W?.id===id)return;weltAus();const w=W={id,S:null};try{await drei()}catch{return ohne3d()}if(W!==w)return;let k;try{k=technik()}catch(e){console.warn(e);return ohne3d()}const T=THREE;
 const K={T,renderer:k.r,schrift3d,TEAM:TEAM.map(t=>t.f),FARBE,mal:GS.mal,seit:F.seit,vorher:F.vorher,
  /* Leinwand als Textur; male(x,w,h) zeichnet neu und laedt hoch */
  tafel(w,h){const c=lw(w,h),x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let key;return{t,c,x,male(f,neu){if(neu!==undefined){if(neu===key)return;key=neu}x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,w,h);f(x,w,h);t.needsUpdate=true}}},
  studioLicht(){const p=new T.PMREMGenerator(k.r),e=p.fromScene(new T.RoomEnvironment(),.04).texture;p.dispose();return e},
  /* Punkt im Raum -> rem auf dem Bild (160 x 90) */
  auf(v,cam){const p=v.clone().project(cam);return[(p.x+1)*80,(1-p.y)*45]}};
 try{w.S=WELT[id].bau(T,K)}catch(e){console.error('Welt',id,e);return ohne3d()}document.getElementById('tfw').classList.add('da');F.weltBereit=id;V&&w.S&&dreh(true)}
function weltAus(){if(!W)return;document.getElementById('tfw')?.classList.remove('da');const s=W.S?.scene;W.S?.weg?.();s?.traverse(o=>{o.geometry?.dispose?.();for(const m of[].concat(o.material||[])){for(const v of Object.values(m))v?.isTexture&&v.dispose();m.dispose?.()}});W=null;F.weltBereit=null}
let wt=0;function welt(t){const S=W?.S;if(!S)return;const{ev,c}=V,T=ev.game.timer,r=GS.rest(T),dt=kl(t-wt,0,.1);wt=t;S.bild({t,dt,breit:BX,s:ev.game.s,c,ev,seit:F.seit,punkte:c.punkte,buzz:ev.buzz||null,uhr:T?{rest:r/1000,anteil:kl(r/T.dauer),laeuft:!!T.laeuft}:null,matchball:V.mb,lage:lage()});if(F.nurRechnen)return;const k=technik();k.p.scene=S.scene;k.p.camera=S.cam;k.b.strength=S.bloom??.45;k.b.radius=S.bloomRadius??.6;k.b.threshold=S.bloomAb??.8;k.r.toneMappingExposure=S.belichtung??1;k.k.render()}

/* ---------- Ablauf ---------- */
F.art=ev=>{const id=ev.game?.id;if(GS.games[id]?.ohneTafel?.(ev.game.s))return null;const w=ev.look?.[id]||'wand';return w==='comic'?null:w==='welt'&&WELT[id]&&!F.kein3d?'welt':'wand'};
const box=()=>{let b=document.getElementById('tf');if(!b){b=document.createElement('div');b.id='tf';b.innerHTML='<canvas id="tfs" width="1920" height="1080"></canvas><canvas id="tfw" width="1920" height="1080" hidden></canvas>';document.body.prepend(b)}return b};
let laeuft=0,X=null,ber=0;
const film=document.getElementById('film');
function dreh(einmal){cancelAnimationFrame(laeuft);if(!V)return;if(F.halt===null&&film?.querySelector('iframe.an')){laeuft=requestAnimationFrame(()=>dreh());return}/* 3D-Film liegt darueber */const t=jetzt(),n=performance.now();if(einmal||!frame||n-ber>120){ber=n;try{V.art==='welt'&&!frame?welt(t):studio(X??=document.getElementById('tfs').getContext('2d'),t)}catch(e){console.error('Tafel',e)}losMelden()}if(F.halt===null)laeuft=requestAnimationFrame(()=>dreh())}
F.zeichne=()=>dreh(true);
const leiste=(ev,c,mb)=>ev.phase==='ueben'?`<div class="tf-stand" data-key="tfsp">${[0,1].map(i=>`<div class="tf-team probe ${i?'tb':'ta'}${ev.buzz&&ev.buzz.i!==i?' matt':''}"><span style="font-size:${Math.min(4.6,GS.passt(4.6,27,ev.teams[i].name)*1.35)}rem">${GS.esc(ev.teams[i].name)}</span><em>Probe</em></div>`).join('')}</div>`:`<div class="tf-stand" data-key="tfst">${[0,1].map(i=>`<div class="tf-team ${i?'tb':'ta'}${ev.buzz&&ev.buzz.i!==i?' matt':''}"><b data-key="${c.punkte[i]}" class="rein">${c.punkte[i]}</b><span style="font-size:${Math.min(3.6,GS.passt(3.6,27,ev.teams[i].name)*1.35)}rem">${GS.esc(ev.teams[i].name)}</span>${mb.includes(i)?'<em>Matchball</em>':c.ziel>1&&c.ziel<=8?`<i>${Array.from({length:c.ziel},(_,k)=>`<u class="${k<c.punkte[i]?'an':''}"></u>`).join('')}</i>`:''}</div>`).join('')}</div>`;
/* liefert [Klasse, HTML] fuer die Spielphase oder null (altes Bild) */
F.spiel=(ev,c,mb)=>{evNun=ev;const art=F.art(ev);if(!art)return null;const g=GS.games[ev.game.id],w=WAND[g.id],s=ev.game.s;box();
 if(art==='welt'){const D=WELT[g.id];return`<div class="tf welt duo-${g.duo}${frame?' klein':''}" data-key="w-${g.id}">${D.hud?.(s,c,ev)||''}</div>${D.ohneStand?'':leiste(ev,c,mb)}${ev.buzz?`<div class="tf-buzz klatsch ${ev.buzz.i?'tb':'ta'}" data-key="bz">${GS.esc(ev.buzz.name)}${ev.buzz.bis?`<b class="tf-bis" data-bis="${ev.buzz.bis}"></b>`:''}</div>`:ev.game.timer&&!D.ohneUhr?`<div class="tf-uhr${ev.game.timer.dauer<=8000?' kurz':''}" data-key="tfu"><span data-uhr></span><div data-balken></div></div>`:''}`}
 return w?.show?`<div class="tf wand duo-${g.duo}" data-key="w-${g.id}">${w.show(s,c,ev)}</div>`:`<div class="tf wand alt duo-${g.duo}" data-key="a-${g.id}"><div class="tf-alt">${g.show(s,c)}</div></div>`};
F.nach=(root,ev,c,mb)=>{const g=GS.games[ev.game.id],art=F.art(ev),neu=!V||V.k!=='s';V={ev,g,c,art,mb,k:'s'};const b=box();b.hidden=false;document.getElementById('tfs').hidden=art==='welt'&&!frame;document.getElementById('tfw').hidden=art!=='welt'||frame;if(neu)frisch();
 if(art==='welt'&&!frame)weltAn(g.id);else weltAus();const el=root.querySelector('.tf'),D=art==='welt'?WELT[g.id]:WAND[g.id];if(D?.show||D?.hud)D.nachRender?.(el,s_(ev),c,{seit:F.seit,ev});else g.nachRender?.(el,s_(ev),c,'show');dreh(true)};
const s_=ev=>ev.game.s;
/* neuer Abschnitt: Merker des alten Spiels weg, die Abendpunkte (A...) bleiben */
function frisch(){front=null;for(const k in merk)if(k[0]!=='A')delete merk[k]}
/* Seiten zwischen den Spielen (core/tafel-seiten.js) auf derselben LED-Wand */
F.seiten={};F.seite=(ev,k)=>{const f=ev.look?.alles==='comic'?null:F.seiten[k];if(!f)return null;box();const s=f(ev);if(s)s.name=k;return s};
F.nachSeite=(root,ev,s,p,mb)=>{const neu=!V||V.k!=='A'||V.seite.name!==s.name;V={ev,g:{duo:s.duo||'mango',title:null},c:{teams:ev.teams,punkte:s.leer?[0,0]:p,ziel:0},art:'wand',mb:s.leer||s.ohneMb?[]:mb,k:'A',seite:s};if(neu){const f=front;frisch();front=f}weltAus();box().hidden=false;document.getElementById('tfs').hidden=false;document.getElementById('tfw').hidden=true;dreh(true)};
F.weg=()=>{if(!V)return;V=null;cancelAnimationFrame(laeuft);weltAus();const b=document.getElementById('tf');if(b)b.hidden=true};
F.css=t=>{const s=document.createElement('style');s.textContent=t;document.head.append(s)};
Object.values(FARBE).length&&['tomate','mango','limette','minze','himmel','traube','kaugummi','rot','blau'].forEach(n=>setTimeout(()=>platte(n),1500));
})();
