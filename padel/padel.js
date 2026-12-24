/* Padel-Match im Geschenk.
   Teil 1 rechnet das Match einmal aus (Ballphysik, Laufwege, Schläge), Teil 2 baut Platz und Figuren.
   Alles hängt nur an der Spielzeit t (Sekunden, 0 bis Padel.L), darum läuft das Match nahtlos in Schleife.
   Längen in Metern: x quer, y hoch, z längs, Netz bei z=0. Team A (0,1) steht bei z>0, Team B (2,3) bei z<0. */
const Padel=(()=>{
const HB=4.4,HL=8.6,AL=5.9,NETZ=.88,GLAS=2.7,ZAUN=3.5,KISTE=9.45,RB=.075,G=9.81;
const PI=Math.PI,kl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),st=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,x)=>a+(b-a)*x;

/* ================= Teil 1: Match ================= */
// Flugbahn aus Wurfparabeln, mit Aufprall auf Boden, Glas und Kartonwand
function flug(P,ziel,T,dauer,e=.76){
 let p=[...P],v=[(ziel[0]-P[0])/T,(RB-P[1])/T+G*T/2,(ziel[1]-P[2])/T],t=0;const S=[];
 for(let n=0;n<16&&t<dauer;n++){
  let d=dauer-t+.01,art='';const drin=Math.abs(p[0])<=HB&&Math.abs(p[2])<=HL,y=q=>p[1]+v[1]*q-G*q*q/2;
  const tb=(v[1]+Math.sqrt(Math.max(0,v[1]*v[1]+2*G*(p[1]-RB))))/G;if(tb<d){d=tb;art='boden'}
  for(const[a,l]of[[0,HB],[2,HL]]){if(!v[a])continue;
   const w=(Math.sign(v[a])*(l-RB)-p[a])/v[a];if(drin&&w>1e-6&&w<d&&y(w)<(a?GLAS:ZAUN)){d=w;art=a?'glas':'seite'}
   const k=(Math.sign(v[a])*KISTE-p[a])/v[a];if(k>1e-6&&k<d&&y(k)<5){d=k;art='kiste'+a}}
  S.push({t,p:[...p],v:[...v],art});
  const q=[p[0]+v[0]*d,y(d),p[2]+v[2]*d],aus=Math.abs(q[0])>HB+.05||Math.abs(q[2])>HL+.05;v=[v[0],v[1]-G*d,v[2]];t+=d;
  if(art==='boden'){q[1]=RB;if(aus){S.push({t,p:q,v:[0,0,0],ruht:1,art:''});break}const f=n?.76:e;v=[v[0]*.8,Math.abs(v[1])*f,v[2]*.8];if(v[1]<.5)v[1]=0}
  else if(art==='glas'||art==='kiste2')v=[v[0]*.92,v[1]*.92,-v[2]*.7];else if(art==='seite'||art==='kiste0')v=[-v[0]*.7,v[1]*.92,v[2]*.92];
  p=q}
 return S}
const ort=(S,t,o=[0,0,0])=>{let s=S[0];for(const k of S)if(k.t<=t+1e-9)s=k;const q=t-s.t;o[0]=s.p[0]+s.v[0]*q;o[1]=s.ruht?s.p[1]:Math.max(RB,s.p[1]+s.v[1]*q-G*q*q/2);o[2]=s.p[2]+s.v[2]*q;return o};
const wurf=(a,b,T)=>[{t:0,p:a,v:[(b[0]-a[0])/T,(b[1]-a[1])/T+G*T/2,(b[2]-a[2])/T],art:''}];

// Schlagarten: Bereich für Aufsprung (Abstand vom Netz) und Flugdauer
const ART={auf:[3.6,5.5,.72,.95],drive:[4.5,7.6,.75,1.15],lob:[6.6,8.1,1.75,2.25],kurzlob:[4.6,6.2,1.6,1.95],vol:[5.6,8,.62,1],block:[5,7.5,.7,1.1],band:[6.2,8.1,.72,1],smash:[4.6,7,.36,.48],stopp:[1.6,2.8,.62,.85],pass:[5.5,7.8,.45,.62],x3:[2,3,.23,.29]};
// Wie der Gegner den Ball nimmt: Höhe und Abstand vom Netz
const NIMM={vol:[.85,1.6,1.9,4],boden:[.5,1.15,4.4,7.6],glas:[.42,1.25,4.6,7.8],kopf:[2.2,2.5,2.6,6.6],kopfnah:[2.35,2.6,1.3,2.5]};
// Drehbuch: [Schlagart, wie der Gegner den Ball nimmt]
const PUNKTE=[
 {seite:1,samen:1,stand:'15 : 0',zug:[['auf','boden'],['drive','vol'],['vol','glas'],['lob','kopf'],['band','glas'],['drive','vol'],['vol','boden'],['lob','kopf'],['smash','aus']]},
 {seite:-1,samen:2,stand:'15 : 15',zug:[['auf','glas'],['lob','kopf'],['band','glas'],['lob','glas'],['lob','kopf'],['band','glas'],['drive','vol'],['vol','boden'],['lob','kopf'],['smash','aus']]},
 {seite:1,samen:3,stand:'30 : 15',zug:[['auf','boden'],['drive','vol'],['vol','glas'],['drive','vol'],['vol','boden'],['lob','glas'],['lob','glas'],['lob','kopf'],['band','glas'],['drive','vol'],['stopp','aus']]},
 {seite:-1,samen:4,stand:'40 : 15',zug:[['auf','boden'],['drive','vol'],['vol','boden'],['drive','vol'],['block','vol'],['block','vol'],['block','vol'],['block','vol'],['pass','aus']]},
 {seite:1,samen:5,stand:'GAME',zug:[['auf','glas'],['drive','vol'],['vol','glas'],['lob','kopf'],['smash','glas'],['lob','kopf'],['band','glas'],['drive','vol'],['vol','boden'],['kurzlob','kopfnah'],['x3','aus']]}];
const VOR=2.92; // Vorlauf bis zum Aufschlag: halten, zweimal prellen, fallen lassen
const team=i=>i>>1,vz=i=>i<2?1:-1; // Vorzeichen der eigenen Hälfte

function rechne(){
 let z=0;const r=()=>{z=(z*1664525+1013904223)>>>0;return z/4294967296},rr=(a,b)=>a+(b-a)*r();
 const hits=[],keys=[[],[],[],[]],ball=[],punkte=[];let t=0;
 const start=s=>[[s*2.1,AL+.75],[-s*2.1,2.7],[-2.2,s>0?-7:-5.7],[2.2,s>0?-5.7:-7]];
 const kopie=o=>o.map(a=>[...a]);
 // Körper neben dem Ball: Vorhand rechts, Rückhand links, Überkopf davor
 const koerper=(i,C,art)=>{const v=vz(i),f=art==='kopf'?.22:.34,s=art==='kopf'?.2:art==='vh'?.66:-.56;return[C[0]-v*s,C[2]+v*f]};
 for(const P of PUNKTE){
  const t0=t,ts=t0+VOR,pos0=start(P.seite),S=pos0[0],heim=[P.seite,-P.seite,-1,1];
  pos0.forEach((p,i)=>{keys[i].push([t0,...p],[ts-.15,...p])});
  const H=[S[0]-.24,1,S[1]-.42],C0=[S[0]+.5,.66,S[1]-.42],Bo=[S[0]+.32,RB,S[1]-.5],D=[H[0],RB,H[2]-.05];
  ball.push({a:t0,halt:H});let q=t0+.6;for(let k=0;k<2;k++){ball.push({a:q,S:wurf(H,D,.3)},{a:q+.3,S:wurf(D,H,.34),prell:1});q+=.64}
  ball.push({a:q,halt:H},{a:ts-.64,S:wurf(H,Bo,.42)},{a:ts-.22,S:wurf(Bo,C0,.22),prell:1});
  let knoten=0;
  const suche=(n,z0)=>{ // Tiefensuche mit den besten Kandidaten je Schlag
   if(++knoten>120)return null;const[art,nimm]=P.zug[n],A=ART[art],von=z0.wer,g=1-team(von),v=g?-1:1,L=[];
   for(let k=0;k<420;k++){
    let tx=rr(-HB+.45,HB-.45);const T=rr(A[2],A[3]),tz=v*rr(A[0],A[1]);if(art==='auf')tx=-P.seite*rr(.7,3.4);
    const F=flug(z0.C,[tx,tz],T,nimm==='aus'?2.6:3.4,art==='x3'?1.04:.76),tn=T*z0.C[2]/(z0.C[2]-tz),n0=ort(F,tn);if(n0[1]<NETZ+.14)continue;
    // Bahn darf durch keinen Mitspieler oder Gegner gehen
    let frei=true;for(let i=0;i<4;i++)if(i!==von){const w=T*(z0.C[2]-z0.pos[i][1])/(z0.C[2]-tz);if(w>.05&&w<T){const o=ort(F,w);if(o[1]<2&&Math.abs(o[0]-z0.pos[i][0])<(team(i)===team(von)?.75:nimm==='aus'?.9:0))frei=false}}if(!frei)continue;
    if(nimm==='aus'){const ab=Math.min(...[0,1].map(i=>Math.hypot(z0.pos[g*2+i][0]-tx,z0.pos[g*2+i][1]-tz)));
     if(art==='x3'&&(F[1].art!=='boden'&&!F.some(s=>Math.abs(s.p[2])>HL+.2)))continue;const drueber=F.some(s=>Math.abs(s.p[2])>HL+.2);if(art==='x3'&&!drueber)continue;
     L.push({s:ab+r(),F,T,ende:true});continue}
    const N=NIMM[nimm],i1=F.findIndex(s=>s.t>=T-1e-6);let a=0,b=T-.03;
    if(nimm==='boden'||nimm==='glas'){const w=F.findIndex((s,i)=>i>0&&F[i-1].art==='glas'),bo2=F.findIndex((s,i)=>i>i1&&F[i-1].art==='boden');const tb=bo2<0?9:F[bo2].t;
     if(F.some((s,i)=>i>0&&s.t<tb&&F[i-1].art==='seite'))continue;
     if(nimm==='boden'){a=T+.12;b=w>0?Math.min(tb,F[w].t):tb}else{if(w<0||F[w].t>tb)continue;a=F[w].t+.08;b=tb}b-=.04}
    const zeiten=[];for(let q=a;q<b;q+=.03){const o=ort(F,q),za=o[2]*v;if(o[1]>=N[0]&&o[1]<=N[1]&&za>=N[2]&&za<=N[3])zeiten.push(q)}if(!zeiten.length)continue;
    const tc=zeiten[Math.floor(r()*zeiten.length)],C=ort(F,tc),dt=tc;
    for(const i of[g*2,g*2+1])for(const h of nimm.startsWith('kopf')?['kopf']:['vh','rh']){
     const b=koerper(i,C,h);if(Math.abs(b[0])>HB-.35||Math.abs(b[1])>HL-.4||b[1]*v<1)continue;
     const weg=Math.hypot(b[0]-z0.pos[i][0],b[1]-z0.pos[i][1]),tempo=weg/Math.max(.1,dt-.16);if(tempo>3.5||z0.t+dt-z0.letzt[i]<1.15)continue;
     L.push({s:-tempo*.45+r()*1.6+(z0.zuletzt[g]!==i?.7:0)+(h==='vh'?.12:0)+Math.abs(tx-z0.C[0])*.08,F,T,tc,C,i,h,b})}}
   L.sort((a,b)=>b.s-a.s);
   for(const k of L.slice(0,5)){
    if(k.ende){return[{...k,z0,art}]}
    const zeit=z0.t+k.tc,pos=kopie(z0.pos),hm=[...z0.heim],m=k.i^1;
    if(Math.abs(k.b[0])>.9&&Math.sign(k.b[0])!==hm[k.i]){hm[k.i]*=-1;hm[m]*=-1}
    // Aufstellung der drei anderen: vorne am Netz oder hinten, je nach Schlag
    const nm=P.zug[n][1],tief={};tief[g]=nm==='vol'?2.8:nm.startsWith('kopf')?4:6.3;
    tief[1-g]=['lob','kurzlob','vol','band','auf','smash','block','stopp'].includes(art)?2.9:Math.min(5.6,Math.abs(z0.pos[von][1])-.4);
    if(P.zug[n+1]&&['lob','kurzlob'].includes(P.zug[n+1][0])===false&&nm==='boden')tief[g]=5;
    for(let i=0;i<4;i++){if(i===k.i)continue;let x=hm[i]*2.1+k.C[0]*.14,zz=vz(i)*Math.max(2.3,tief[team(i)]);const dx=x-pos[i][0],dz=zz-pos[i][1],l=Math.hypot(dx,dz),mx=2.9*k.tc,f=l>mx?mx/l:1;pos[i]=[pos[i][0]+dx*f,pos[i][1]+dz*f]}
    pos[k.i]=k.b;if(Math.hypot(pos[m][0]-k.b[0],pos[m][1]-k.b[1])<1.25)continue;
    const letzt=[...z0.letzt];letzt[k.i]=zeit;const zuletzt=[...z0.zuletzt];zuletzt[g]=k.i;
    const rest=suche(n+1,{t:zeit,C:k.C,wer:k.i,pos,heim:hm,letzt,zuletzt});if(rest)return[{...k,z0,art,pos,zeit},...rest]}
   return null};
  let weg=null;for(let v=P.samen||1;!weg;v++){z=v*7919;knoten=0;P.samen=v;weg=suche(0,{t:ts,C:C0,wer:0,pos:pos0,heim,letzt:[ts,-9,-9,-9],zuletzt:[0,-1]})}
  let schlag={t:ts,wer:0,h:'auf',C:C0,art:'auf'};let te,pe;
  for(const k of weg){schlag.v=k.F[0].v;schlag.art=k.art;hits.push(schlag);const von=k.z0.t;ball.push({a:von,S:k.F,flug:1});
   if(k.ende){const i2=k.F.filter(s=>s.t>k.T+.05&&s.p[1]<=RB+.01)[0];te=von+Math.min(k.T+.75,i2?i2.t:9);pe=k}
   else{k.pos.forEach((p,i)=>i===k.i?keys[i].push([k.zeit-.05,...p],[k.zeit+.06,...p]):keys[i].push([k.zeit,...p]));schlag={t:k.zeit,wer:k.i,h:k.h,C:k.C,vol:k.z0&&P.zug[weg.indexOf(k)][1]==='vol'}}}
  // Punktende: Gewinner klatschen ab, dann gehen alle auf ihre neuen Plätze
  const sieger=team(pe.z0.wer),letzter=P===PUNKTE[PUNKTE.length-1],pz=pe.z0.pos,ab=te+(letzter?2.5:1.45),M=[0,1].map(a=>(pz[sieger*2][a]+pz[sieger*2+1][a])/2);
  const o=ort(pe.F,Math.min(1.1,te-pe.z0.t));
  for(let i=0;i<4;i++){const p=pz[i];if(team(i)===sieger){if(i===pe.z0.wer)keys[i].push([te-.1,p[0],p[1]]);const s=Math.sign(p[0]-pz[i^1][0])||1;if(letzter)keys[i].push([te+.9,...p]);keys[i].push([ab-.12,M[0]+s*.42,M[1]],[ab+.22,M[0]+s*.42,M[1]])}
   else{const dx=o[0]-p[0],dz=(vz(i)*kl(o[2]*vz(i),1.2,7.6))-p[1],l=Math.hypot(dx,dz),f=Math.min(1,1.5/(l||1));keys[i].push([te+.1,p[0]+dx*f,p[1]+dz*f],[te+1.2,p[0]+dx*f,p[1]+dz*f])}}
  const naechst=ab+(letzter?3.6:3.1);punkte.push({t0,ts,te,ab,sieger,M,stand:P.stand,bis:naechst,letzter});ball.at(-1).weg=te+1.3;t=naechst}
 // Zurück zum Anfang: letzte Taste gleich erste
 keys.forEach(k=>k.push([t,k[0][1],k[0][2]]));return{hits,keys,ball,punkte,L:t}}

const{hits,keys,ball,punkte,L}=rechne();
/* Laufwege als Tabelle: monotone kubische Kurven durch die Stützpunkte */
const FPS=60,N=Math.round(L*FPS),dtS=L/N;
function kurve(K,a){const n=K.length,m=[],d=[];for(let i=0;i<n-1;i++)d[i]=(K[i+1][a]-K[i][a])/Math.max(1e-4,K[i+1][0]-K[i][0]);
 m[0]=m[n-1]=0;for(let i=1;i<n-1;i++){const h0=K[i][0]-K[i-1][0],h1=K[i+1][0]-K[i][0];m[i]=d[i-1]*d[i]<=0?0:(h0+h1)*3/((2*h1+h0)/d[i-1]+(h1+2*h0)/d[i])}
 const o=new Float32Array(N+1);let j=0;for(let i=0;i<=N;i++){const t=i*dtS;while(j<n-2&&t>K[j+1][0])j++;const h=Math.max(1e-4,K[j+1][0]-K[j][0]),u=kl((t-K[j][0])/h),u2=u*u,u3=u2*u;o[i]=(2*u3-3*u2+1)*K[j][a]+(u3-2*u2+u)*h*m[j]+(3*u2-2*u3)*K[j+1][a]+(u3-u2)*h*m[j+1]}return o}
const glatt=(A,s)=>{let B=A;for(let n=0;n<3;n++){const C=new Float32Array(N+1);let sum=0;for(let k=-s;k<=s;k++)sum+=B[(k+N)%N];for(let i=0;i<N;i++){C[i]=sum/(2*s+1);sum+=B[(i+s+1)%N]-B[(i-s+N)%N]}C[N]=C[0];B=C}return B};
const wrap=t=>((t%L)+L)%L,punktBei=t=>punkte.find(p=>t<p.bis)||punkte[punkte.length-1];
// Ballort. o[3] ist die Sichtbarkeit (nach dem Punkt verschwindet der Ball, beim Aufschläger taucht er wieder auf)
function ballOrt(t,o=[0,0,0,1]){t=wrap(t);let b=ball[0];for(const k of ball){if(k.a>t)break;b=k}
 if(b.halt){o[0]=b.halt[0];o[1]=b.halt[1];o[2]=b.halt[2];o[3]=st(b.a,b.a+.25,t);if(ball[ball.indexOf(b)-1]?.prell)o[3]=1}else{ort(b.S,t-b.a,o);o[3]=b.weg?1-st(b.weg-.3,b.weg,t):1}return o}
const spieler=keys.map((K,i)=>{const x=kurve(K,1),zz=kurve(K,2),vx=new Float32Array(N+1),vzz=new Float32Array(N+1),ph=new Float32Array(N+1),sp=new Float32Array(N+1),gx=new Float32Array(N+1),gz=new Float32Array(N+1),o=[0,0,0,1];
 for(let j=0;j<=N;j++){const a=(j-1+N)%N,b=(j+1)%N;vx[j]=(x[b]-x[a])/(2*dtS);vzz[j]=(zz[b]-zz[a])/(2*dtS);sp[j]=Math.hypot(vx[j],vzz[j])}
 for(let j=0;j<=N;j++){const t=j*dtS,P=punktBei(t);if(j)ph[j]=ph[j-1]+2*PI*sp[j]/(4*schritt(sp[j]))*dtS;
  let dx=0,dz=-vz(i);if(t<P.te+.3||t>P.bis-.4){ballOrt(t,o);const bx=o[0]-x[j],bz=o[2]-zz[j],l=Math.hypot(bx,bz)||1;dz*=1.1;if(t>P.ts-.2&&t<P.te+.3){dx+=bx/l*.9;dz+=bz/l*.5}else if(i===0&&t<P.ts)dx=-Math.sign(x[j])*.35}
  else if(team(i)===P.sieger&&t>P.ab-.6&&t<P.ab+.35){dx=P.M[0]-x[j];dz=P.M[1]-zz[j]+.001}else if(sp[j]>.5){dx=vx[j];dz=vzz[j]}
  for(const h of hits)if(h.wer===i&&Math.abs(h.t-t)<.3){dx=h.h==='rh'?-.25*vz(i):h.h==='vh'?.2*vz(i):.1*vz(i);dz=-vz(i)}
  const l=Math.hypot(dx,dz)||1;gx[j]=dx/l;gz[j]=dz/l}
 return{x,z:zz,vx:glatt(vx,2),vz:glatt(vzz,2),sp,ph,gx:glatt(gx,7),gz:glatt(gz,7),hits:hits.filter(h=>h.wer===i)}});
function schritt(v){return Math.min(.5,.17+.1*v)}
// Geglätteter Ball für die Kamera
const bx=new Float32Array(N+1),bz=new Float32Array(N+1);{const o=[0,0,0,1];for(let j=0;j<=N;j++){ballOrt(j*dtS,o);bx[j]=kl(o[0],-HB,HB);bz[j]=kl(o[2],-HL,HL)}}const kx=glatt(bx,55),kz=glatt(bz,55);
const lies=(A,t)=>{const q=wrap(t)/dtS,i=Math.min(N-1,Math.floor(q));return mix(A[i],A[i+1],q-i)};
const blick=t=>[lies(kx,t),lies(kz,t)];
// Aufprallgeräusche: [Zeit, Art, Stärke]
const toene=[];hits.forEach(h=>toene.push([h.t,'schlag',h.art==='smash'||h.art==='x3'?1:.6]));ball.forEach((b,i)=>{if(b.prell)toene.push([b.a,'boden',.3]);if(b.flug){const e=b.weg||ball[i+1]?.a||L;b.S.forEach((s,j)=>{if(j&&b.a+s.t<e-.02)toene.push([b.a+s.t,b.S[j-1].art==='boden'?'boden':'glas',.35])})}});toene.sort((a,b)=>a[0]-b[0]);

return{HB,HL,AL,NETZ,GLAS,ZAUN,RB,L,N,hits,keys,ball,punkte,spieler,lies,wrap,punktBei,ballOrt,blick,toene,schritt,team,vz,kl,st,mix,dtS}})();

/* ================= Teil 2: Platz und Figuren ================= */
Padel.baue=(T,{env,leinwand})=>{
const{HB,HL,AL,NETZ,GLAS,ZAUN,RB,L,kl,st,mix,lies,wrap,punktBei,ballOrt,schritt,team,vz}=Padel,PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const rnd=i=>{const x=Math.sin(i*91.7+1.3)*43758.5453;return x-Math.floor(x)};
const welt=new T.Group(),stoff=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});
const netz=(g,m,x=0,y=0,z=0,e=welt,sch=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sch;o.receiveShadow=true;e.add(o);return o};
const farbtextur=(w,h,fn)=>{const t=leinwand(w,h,fn);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};

/* ---------- Schneelandschaft und Platz ---------- */
const KI=9.62;{const g=new T.PlaneGeometry(2*KI,2*KI,90,90);g.rotateX(-PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),d=Math.max(Math.abs(x)-HB-.35,Math.abs(z)-HL-.2);a.setY(i,d<0?-.12:-.12+st(0,1.6,d)*(.3+.22*Math.sin(x*1.3+z*.5)+.16*Math.sin(z*1.7-x*.6))+rnd(i)*.02)}g.computeVertexNormals();netz(g,stoff('#dfe8fa',{roughness:.95}),0,0,0,welt,false)}
const PX=80,platzT=farbtextur(2*HB*PX,2*HL*PX,(x,w,h)=>{x.fillStyle='#1257c4';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){x.fillStyle=rnd(i)>.5?'#ffffff0c':'#00103010';x.fillRect(rnd(i+.3)*w,rnd(i+.6)*h,2.5,2.5)}
 x.fillStyle='#fff';const b=7,y=z=>(z+HL)*PX;x.fillRect(0,y(-AL)-b/2,w,b);x.fillRect(0,y(AL)-b/2,w,b);x.fillRect(w/2-b/2,y(-AL-.2),b,(2*AL+.4)*PX)});
netz(new T.BoxGeometry(2*HB,.12,2*HL),[1,1,0,1,1,1].map(k=>k?stoff('#0b2f70'):stoff('#fff',{map:platzT,roughness:.9})),0,-.06,0,welt,false);
netz(new T.BoxGeometry(2*HB+.7,.1,2*HL+.5),stoff('#e9edf5'),0,-.1,0,welt,false);
// Netz mit weißer Kante
const masche=(rx,ry,farbe,dick)=>{const t=leinwand(64,64,x=>{x.clearRect(0,0,64,64);x.strokeStyle=farbe;x.lineWidth=dick;x.strokeRect(0,0,64,64)});t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return new T.MeshStandardMaterial({map:t,transparent:true,side:T.DoubleSide,roughness:.7,depthWrite:false})};
netz(new T.PlaneGeometry(2*HB,NETZ-.05),masche(70,7,'#10131c',13),0,(NETZ-.05)/2,0);netz(new T.BoxGeometry(2*HB,.085,.045),stoff('#fff'),0,NETZ-.04,0);netz(new T.BoxGeometry(.06,NETZ,.03),stoff('#fff'),0,NETZ/2,0);
const stahl=stoff('#141a2a',{metalness:.6,roughness:.4,envMap:env,envMapIntensity:.6});
for(const s of[-1,1]){netz(new T.CylinderGeometry(.055,.055,NETZ+.06,12),stahl,s*HB,NETZ/2,0);}
// Glaswände, Zaun und Pfosten
const glas=new T.MeshStandardMaterial({color:'#bfe0ff',transparent:true,opacity:.1,roughness:.05,metalness:.1,envMap:env,envMapIntensity:.5,depthWrite:false,side:T.DoubleSide}),kante=stoff('#dff1ff',{transparent:true,opacity:.75});
const pfosten=(x,z,h)=>netz(new T.BoxGeometry(.09,h,.09),stahl,x,h/2,z),SEITE=3.4;
for(const s of[-1,1]){for(let i=0;i<4;i++){const b=2*HB/4;netz(new T.PlaneGeometry(b-.05,GLAS),glas,-HB+b*(i+.5),GLAS/2,s*HL,welt,false)}
 for(let i=0;i<=4;i++)pfosten(-HB+2*HB/4*i,s*(HL+.05),i%4?GLAS:ZAUN);netz(new T.BoxGeometry(2*HB,.05,.05),kante,0,GLAS,s*HL,welt,false);
 for(const q of[-1,1]){const g=netz(new T.PlaneGeometry(SEITE,GLAS),glas,q*HB,GLAS/2,s*(HL-SEITE/2),welt,false);g.rotation.y=PI/2;netz(new T.BoxGeometry(.05,.05,SEITE),kante,q*HB,GLAS,s*(HL-SEITE/2),welt,false);pfosten(q*(HB+.05),s*(HL-SEITE),ZAUN);pfosten(q*(HB+.05),s*1.1,ZAUN);
  const lz=HL-SEITE-1.1,m=netz(new T.PlaneGeometry(lz,ZAUN),masche(lz*3,ZAUN*3,'#1a2236',5),q*HB,ZAUN/2,s*(1.1+lz/2),welt,false);m.rotation.y=PI/2;netz(new T.BoxGeometry(.05,.05,lz),stahl,q*HB,ZAUN,s*(1.1+lz/2),welt,false)}}
/* ---------- Drumherum: Tannen, Schneemänner, Lichterketten, Päckchen, Anzeigetafel ---------- */
const gruen=stoff('#1c6b43'),schneeM=stoff('#f6f9ff',{roughness:.9}),holz=stoff('#6b4426');
const tanne=(x,z,g,k)=>{const e=new T.Group();e.position.set(x,.1,z);e.scale.setScalar(g);e.rotation.y=k;welt.add(e);netz(new T.CylinderGeometry(.13,.16,.5,8),holz,0,.2,0,e);
 for(let i=0;i<4;i++){const r=1.02-i*.21,h=1.05-i*.08,y=.85+i*.56;netz(new T.ConeGeometry(r,h,11),gruen,0,y,0,e);const c=netz(new T.ConeGeometry(r*.62,h*.62,11),schneeM,0,y+h*.215,0,e);c.rotation.y=.3}};
[[-8.3,-8.2,1.35],[-6.3,-8.6,1.05],[8.2,-8.3,1.4],[6.2,-8.5,1.1],[-8.6,-5.7,1.1],[8.7,-5.5,1.15],[-8.6,-1.6,1],[8.7,-1.9,.95],[-8.7,8,.9],[8.6,7.9,.95],[7.1,-6.9,.75],[8.7,2.7,.8],[-8.7,3.9,.8]].forEach((a,i)=>tanne(...a,i*1.7));
const kohle=stoff('#15151c'),karotte=stoff('#f07b1d'),zuschauer=[];
[[-6.1,-1.5,.85,'#c4061f'],[-6.7,.7,1,'#1c8a55'],[-6.2,3,.8,'#e9a21c'],[6.4,-3.4,.85,'#1c8a55'],[6.5,.4,1,'#c4061f'],[6.3,3.6,.9,'#2f63d8'],[-6.5,6,.75,'#2f63d8'],[6.5,6.2,.8,'#e9a21c']].forEach(([x,z,g,c],i)=>{const e=new T.Group(),K=new T.Group();e.position.set(x,.12,z);e.scale.setScalar(g);welt.add(e);K.position.y=1.22;e.add(K);const ku=(r,y,p)=>netz(new T.SphereGeometry(r,24,18),schneeM,0,y,0,p);ku(.56,.42,e);ku(.4,1,e);ku(.29,.3,K);
 netz(new T.TorusGeometry(.27,.085,10,24),stoff(c),0,.08,0,K).rotation.x=PI/2;const n=netz(new T.ConeGeometry(.05,.3,8),karotte,0,.3,-.4,K);n.rotation.x=-PI/2;for(const s of[-1,1]){netz(new T.SphereGeometry(.038,8,8),kohle,s*.1,.38,-.265,K);const a=netz(new T.CylinderGeometry(.018,.028,.62,6),holz,s*.58,1.22,0,e);a.rotation.z=-s*.95;}
 netz(new T.CylinderGeometry(.19,.21,.3,16),kohle,0,.68,0,K);netz(new T.CylinderGeometry(.33,.33,.035,20),kohle,0,.54,0,K);netz(new T.CylinderGeometry(.215,.215,.07,16),stoff(c),0,.58,0,K);e.userData={K,i,x,z};zuschauer.push(e)});
[[-7.6,8.7,.7,'#c4061f','#f3cf7a'],[-6.6,8.5,.5,'#1c8a55','#fff'],[7.4,8.8,.65,'#2f63d8','#fff'],[6.6,8.3,.45,'#e9a21c','#c4061f'],[-8.4,1.4,.6,'#e9a21c','#c4061f'],[8.4,.7,.6,'#1c8a55','#f3cf7a']].forEach(([x,z,g,c,b],i)=>{const e=new T.Group();e.position.set(x,.2,z);e.rotation.y=i*.7;welt.add(e);netz(new T.BoxGeometry(g,g*.8,g),stoff(c,{roughness:.45}),0,g*.4,0,e);netz(new T.BoxGeometry(g*1.03,g*.83,g*.2),stoff(b),0,g*.4,0,e);netz(new T.BoxGeometry(g*.2,g*.83,g*1.03),stoff(b),0,g*.4,0,e)});
// Masten mit Lichterketten
const MAST=4.5,birnen=[],mast=[[-5.15,-HL-.1],[-5.15,0],[-5.15,HL+.1],[5.15,HL+.1],[5.15,0],[5.15,-HL-.1]];mast.forEach(([x,z])=>{netz(new T.CylinderGeometry(.05,.07,MAST,10),stahl,x,MAST/2,z);netz(new T.SphereGeometry(.11,12,10),stoff('#f3b544',{metalness:.8,roughness:.3,envMap:env}),x,MAST+.05,z)});
mast.forEach(([x,z],i)=>{if(i===2)return;const[a,b]=mast[(i+1)%6],n=Math.round(Math.hypot(a-x,b-z)/.75),pt=[];for(let k=0;k<=n;k++){const u=k/n;pt.push(V(mix(x,a,u),MAST-.05-3.2*u*(1-u)*.75,mix(z,b,u)));if(k&&k<n)birnen.push(pt[k])}netz(new T.TubeGeometry(new T.CatmullRomCurve3(pt),n*3,.014,5),kohle)});
const BF=['#ffb52e','#ff4a3d','#46d483','#5aa2ff'].map(c=>new T.Color(c)),lichter=new T.InstancedMesh(new T.SphereGeometry(.085,10,8),new T.MeshBasicMaterial(),birnen.length),mt=new T.Matrix4(),fc=new T.Color();birnen.forEach((p,i)=>{lichter.setMatrixAt(i,mt.makeTranslation(p.x,p.y-.09,p.z));lichter.setColorAt(i,BF[i%4])});lichter.frustumCulled=false;welt.add(lichter);
// Anzeigetafel hinter dem fernen Glas
const tc=document.createElement('canvas');tc.width=768;tc.height=256;const tx=tc.getContext('2d'),tt=new T.CanvasTexture(tc);tt.colorSpace=T.SRGBColorSpace;tt.anisotropy=8;let tafelText=null;
const tafel=new T.Group();tafel.position.set(-7.1,2.5,-3.7);tafel.rotation.set(-.25,.42,0,'YXZ');welt.add(tafel);netz(new T.BoxGeometry(3.9,1.4,.14),stahl,0,0,0,tafel);netz(new T.PlaneGeometry(3.72,1.24),new T.MeshBasicMaterial({map:tt}),0,0,.075,tafel,false);for(const s of[-1,1])netz(new T.CylinderGeometry(.05,.05,3.4,8),stahl,s*1.6,-1.5,-.05,tafel);
const zeige=(txt,an)=>{const k=txt+an;if(k===tafelText)return;tafelText=k;tx.fillStyle='#070b18';tx.fillRect(0,0,768,256);tx.textAlign='center';tx.textBaseline='middle';tx.font='800 168px "Avenir Next",Avenir,"Segoe UI",sans-serif';tx.fillStyle=an?'#ffd35a':'#1c2336';tx.fillText(txt,384,140);tt.needsUpdate=true};

/* ---------- Figuren ---------- */
const TYP=[{trikot:'#d3122e',hose:'#ffffff',haut:'#f0bf9b',haar:'#5b3217',frisur:'kurz',schl:'#ffd23c'},{trikot:'#d3122e',hose:'#ffffff',haut:'#8d5a3a',haar:'#1b120d',frisur:'zopf',schl:'#ffd23c'},
 {trikot:'#12905a',hose:'#1b2438',haut:'#e9b088',haar:'#d9a441',frisur:'zopf',schl:'#ff6a2b'},{trikot:'#12905a',hose:'#1b2438',haut:'#c98d62',haar:'#20150f',frisur:'bart',schl:'#ff6a2b'}];
const HUEFTE=.9,OS=.43,US=.43,KNOE=.08,OA=.29,UA=.28;
const glied=(r1,r2,l)=>{const pt=[];for(let i=0;i<=6;i++){const w=-PI/2+i/6*PI/2;pt.push(new T.Vector2(Math.cos(w)*r1,Math.sin(w)*r1))}for(let i=0;i<=6;i++){const w=i/6*PI/2;pt.push(new T.Vector2(Math.max(.0001,Math.cos(w)*r2),l+Math.sin(w)*r2))}return new T.LatheGeometry(pt,18)};
const profil=(a,n=22)=>new T.LatheGeometry(new T.SplineCurve(a.map(p=>new T.Vector2(...p))).getPoints(26).map(p=>(p.x=Math.max(.0001,p.x),p)),n);
const schlaegerG=(()=>{const f=new T.Shape();f.moveTo(-.035,.13);f.bezierCurveTo(-.05,.2,-.15,.24,-.15,.37);f.bezierCurveTo(-.15,.56,.15,.56,.15,.37);f.bezierCurveTo(.15,.24,.05,.2,.035,.13);f.closePath();for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(i*i+j*j>5)continue;const h=new T.Path();h.absarc(i*.042,.37+j*.042,.011,0,2*PI);f.holes.push(h)}const g=new T.ExtrudeGeometry(f,{depth:.03,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:2,curveSegments:10});g.translate(0,0,-.015);return g})();
const figuren=TYP.map((c,i)=>{const e=new T.Group();welt.add(e);const m={trikot:stoff(c.trikot,{roughness:.7}),hose:stoff(c.hose),haut:stoff(c.haut,{roughness:.6}),haar:stoff(c.haar),schuh:stoff('#fafafa',{roughness:.5}),rot:stoff('#d3122e'),weiss:stoff('#fff',{roughness:1}),schl:stoff(c.schl,{roughness:.35}),griff:kohle};
 const o={e,i,rumpf:new T.Group(),becken:new T.Group(),kopf:new T.Group(),schl:new T.Group()};e.add(o.rumpf,o.becken,o.kopf,o.schl);const teil=(g,mat,p=e,x=0,y=0,z=0)=>netz(g,mat,x,y,z,p);
 const r=teil(profil([[.0001,-.04],[.15,-.03],[.165,.08],[.185,.28],[.2,.4],[.15,.5],[.06,.545],[.0001,.55]]),m.trikot,o.rumpf);r.scale.set(1.08,1,.74);teil(new T.CylinderGeometry(.058,.065,.14,12),m.haut,o.rumpf,0,.57,0);
 // Rückennummer
 const nr=teil(new T.PlaneGeometry(.2,.2),new T.MeshStandardMaterial({transparent:true,roughness:.7,map:farbtextur(64,64,x=>{x.font='800 58px "Avenir Next",Avenir,sans-serif';x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(i%2+1,32,36)})}),o.rumpf,0,.3,.152);nr.castShadow=false;
 const b=teil(profil([[.0001,-.13],[.12,-.12],[.18,-.05],[.175,.06],[.15,.12],[.0001,.13]]),m.hose,o.becken);b.scale.set(1.06,1,.8);if(c.frisur==='zopf'){const ro=teil(new T.CylinderGeometry(.165,.27,.26,22,1,true),new T.MeshStandardMaterial({color:c.hose,side:T.DoubleSide,roughness:.8}),o.becken,0,-.1,0);ro.scale.z=.85}
 // Kopf, Blick nach -z
 const k=o.kopf;const sch=teil(new T.SphereGeometry(.165,28,22),m.haut,k);sch.scale.set(.95,1.05,.97);teil(new T.SphereGeometry(.028,10,8),m.haut,k,0,-.015,-.165);
 for(const s of[-1,1]){const a=teil(new T.SphereGeometry(.021,10,8),kohle,k,s*.058,.025,-.146);a.scale.y=1.35;teil(new T.SphereGeometry(.033,10,8),m.haut,k,s*.158,-.005,0)}
 const mu=teil(new T.TorusGeometry(.048,.0085,6,14,PI),stoff('#8c2f2a'),k,0,-.05,-.148);mu.rotation.set(-.35,0,PI);
 const ha=teil(new T.SphereGeometry(.176,24,16,0,2*PI,0,PI*.52),m.haar,k,0,.012,.018);ha.rotation.x=.72;
 if(c.frisur==='zopf'){o.zopf=new T.Group();o.zopf.position.set(0,.0,.165);k.add(o.zopf);const zg=glied(.045,.02,.26);zg.rotateX(PI);teil(zg,m.haar,o.zopf);teil(new T.SphereGeometry(.04,10,8),m.rot,o.zopf,0,.01,0)}
 if(c.frisur==='bart'){const ba=teil(new T.SphereGeometry(.15,20,14,0,2*PI,PI*.66,PI*.34),m.haar,k,0,-.012,-.03);ba.scale.set(1,1.08,1.02)}
 // Weihnachtsmütze: gebogener Zipfel mit Bommel
 const hut=new T.Group();hut.position.set(0,.085,.012);hut.rotation.x=.16;k.add(hut);const kr=teil(new T.TorusGeometry(.148,.037,12,26),m.weiss,hut);kr.rotation.x=PI/2;kr.scale.z=1.1;
 teil(profil([[.15,0],[.142,.07],[.105,.15],[.06,.2],[.0001,.215]]),m.rot,hut);o.zipfel=new T.Group();o.zipfel.position.set(0,.15,.02);hut.add(o.zipfel);const zi=glied(.085,.025,.2);teil(zi,m.rot,o.zipfel);teil(new T.SphereGeometry(.048,14,12),m.weiss,o.zipfel,0,.235,0);
 // Gliedmaßen
 o.g={};for(const s of['l','r']){o.g[s]={os:teil(glied(.088,.066,OS),m.haut),hb:teil(glied(.108,.092,OS*.52),m.hose),us:teil(glied(.066,.042,US),m.haut),so:teil(glied(.05,.048,.13),m.schuh),oa:teil(glied(.057,.045,OA),m.haut),ae:teil(glied(.077,.066,OA*.5),m.trikot),ua:teil(glied(.046,.034,UA),m.haut),ha:teil(new T.SphereGeometry(.049,14,12),m.haut),sb:teil(glied(.036,.034,.05),m.weiss),fuss:new T.Group()};
  const fu=o.g[s].fuss;e.add(fu);const sg=new T.CapsuleGeometry(.052,.13,6,14);sg.rotateX(PI/2);const sh=teil(sg,m.schuh,fu,0,-.018,-.05);sh.scale.y=.95;const so=teil(new T.BoxGeometry(.1,.025,.235),m.schl,fu,0,-.066,-.05)}
 teil(schlaegerG,m.schl,o.schl);teil(new T.CylinderGeometry(.021,.023,.2,10),m.griff,o.schl,0,.04,0);const ra=teil(new T.TorusGeometry(.148,.012,8,28),m.griff,o.schl,0,.375,0);ra.scale.y=1.02;return o});
const OBENV=V(0,1,0),tq=new T.Quaternion(),tm=new T.Matrix4(),a1=V(),a2=V(),a3=V();
const lege=(o,p,d)=>{o.position.copy(p);o.quaternion.setFromUnitVectors(OBENV,d)};
const basis=(q,x,y,z)=>q.setFromRotationMatrix(tm.makeBasis(x,y,z));
// Zwei-Knochen-Kette: liefert Gelenk, zieht das Ziel notfalls in Reichweite
function kette(a,ziel,l1,l2,pol,gelenk){const d=a1.subVectors(ziel,a);let l=d.length();const max=l1+l2-.004;if(l>max){d.multiplyScalar(max/l);ziel.copy(a).add(d);l=max}if(l<.12){l=.12}d.normalize();const c=(l1*l1+l*l-l2*l2)/(2*l1*l),h=l1*Math.sqrt(Math.max(0,1-c*c));a2.copy(pol).addScaledVector(d,-pol.dot(d)).normalize();gelenk.copy(a).addScaledVector(d,l1*c).addScaledVector(a2,h)}
// Schlagposen: Hand (rechts, hoch, vorn), Richtung der Schlägerspitze, Drehung der Schultern
const BEREIT={h:[.13,1.08,.4],d:[-.35,.75,.5],w:0},LOCKER={h:[.3,.8,.12],d:[.1,-.45,.85],w:0};
const POSE={vh:{aus:{h:[.56,1.12,-.36],d:[.35,.55,-.75],w:-1},nach:{h:[-.22,1.42,.42],d:[-.75,.55,.1],w:.75},d:[.9,.08,.35],w:-.05},rh:{aus:{h:[-.42,1.12,-.02],d:[-.4,.6,-.7],w:.95},nach:{h:[.52,1.4,.4],d:[.7,.65,.1],w:-.55},d:[-.9,.1,.35],w:.25},
 kopf:{aus:{h:[.34,1.62,-.2],d:[.1,-.2,-.95],w:-.85},nach:{h:[-.22,.85,.46],d:[-.35,-.75,.45],w:.75},d:[.12,.95,.28],w:.1},auf:{aus:{h:[.48,.98,-.46],d:[.3,-.1,-.95],w:-.75},nach:{h:[-.12,1.45,.5],d:[-.35,.9,.2],w:.5},d:[.75,-.35,.5],w:0}};
const lerp3=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)],misch=(A,B,u)=>({h:lerp3(A.h,B.h,u),d:lerp3(A.d,B.d,u),w:mix(A.w,B.w,u)});
const F=V(),RR=V(),W=V(),P=V(),SP=V(),C=V(),RS=V(),HR=V(),HLi=V(),DR=V(),NR=V(),X=V(),Y=V(),Z=V(),SA=V(),EL=V(),FU=V(),KN=V(),VD=V(),KO=V(),BL=V(),PO=V(),HFT=V(),bo=[0,0,0,1];
const lok=(o,x,y,f)=>o.copy(W).addScaledVector(RR,x).addScaledVector(OBENV,y).addScaledVector(F,f);
function stelle(o,t){const s=Padel.spieler[o.i],pk=punktBei(t),i=o.i,q=o.i*1.7;W.set(lies(s.x,t),0,lies(s.z,t));F.set(lies(s.gx,t),0,lies(s.gz,t)).normalize();RR.set(-F.z,0,F.x);VD.set(lies(s.vx,t),0,lies(s.vz,t));const v=VD.length(),ph=lies(s.ph,t),lauf=st(.12,.8,v);if(v>.01)VD.multiplyScalar(1/v);
 const aktiv=st(pk.t0+.9,pk.ts-.5,t)*(1-st(pk.te+.1,pk.te+.7,t)),sieg=team(i)===pk.sieger,nach=t-pk.te,arm=Math.sin(ph);
 let h=null;for(const k of s.hits)if(Math.abs(t-k.t)<.62){h=k;break}
 // Grundhaltung: bereit im Ballwechsel, sonst locker mit schwingenden Armen
 let H=misch(LOCKER,BEREIT,aktiv);H.h[2]+=-arm*.17*lauf*(1-aktiv*.6);H.h[1]+=Math.sin(t*2.6+q)*.012;let lw=.0,hock=.015+(.03+.04*lauf)*aktiv+.055*aktiv+.03*st(1,3,v),hoch=0,lehn=.05+.12*aktiv,schritt1=0,linksZiel=null;
 let hand=null,kontakt=0;
 if(h){const D=POSE[h.h],u=t-h.t,vol=h.vol&&h.h!=='kopf',aus=vol?misch(BEREIT,D.aus,.55):D.aus,nac=vol?misch(BEREIT,D.nach,.45):D.nach;
  // Trefferpunkt in Körperkoordinaten, damit der Schläger den Ball genau trifft
  const dl=Math.hypot(...D.d),dd=D.d.map(x=>x/dl);a3.set(h.C[0]-W.x,0,h.C[2]-W.z);const K={h:[a3.dot(RR)-dd[0]*.37,h.C[1]-dd[1]*.37,a3.dot(F)-dd[2]*.37],d:dd,w:D.w};
  if(u<-.24)H=misch(H,aus,st(-.6,-.24,u));else if(u<0){const x=(u+.24)/.24;H=misch(aus,K,x*x);H.h[2]+=Math.sin(x*PI)*.05}else if(u<.18){const x=u/.18;H=misch(K,nac,1-(1-x)*(1-x))}else H=misch(nac,H,st(.18,.6,u));
  kontakt=st(-.4,-.05,u)*(1-st(.08,.45,u));lw=H.w;hock+=kontakt*kl((1.25-h.C[1])*.42,0,.27);lehn+=kontakt*kl((1.3-h.C[1])*.4,-.12,.3);
  if(h.h==='kopf'){const x=kl((u+.3)/.52);hoch=4*x*(1-x)*kl(h.C[1]-2.0,.08,.45)*1.02;const z=st(-.6,-.25,u)*(1-st(-.03,.12,u));linksZiel=[[-.2,1.98,.3],z]}
  else linksZiel=h.h==='rh'?[[-.45,1.1,-.25],st(-.05,.15,u)*(1-st(.2,.55,u))]:[[-.5,1.2,.32],st(-.55,-.2,u)*(1-st(.15,.5,u))];schritt1=kontakt*(h.h==='kopf'?.12:.26)}
 // Kleiner Hüpfer, wenn der Gegner schlägt
 if(aktiv>.5&&!h)for(const k of Padel.hits)if(team(k.wer)!==team(i)){const u=(t-k.t+.12)/.26;if(u>0&&u<1)hoch+=4*u*(1-u)*.06}
 let jub=0,kopfNeig=0;
 if(nach>0&&t<pk.bis){const dauer=pk.letzter?2.2:1.05;if(sieg){jub=st(.12,.4,nach)*(1-st(dauer-.25,dauer+.1,nach));hoch+=Math.abs(Math.sin((nach+i*.09)*(pk.letzter?6.2:5.2)))*.2*jub;H=misch(H,{h:[.33,1.98,.08],d:[.15,1,.1],w:0},jub);linksZiel=[pk.letzter?[-.36,1.95,.08]:[-.3,1.5+.12*Math.sin(nach*13),.32],jub];
   const ab=st(pk.ab-.42,pk.ab-.04,t)*(1-st(pk.ab+.1,pk.ab+.45,t));if(ab>0){hock-=.04*ab;HFT.set(pk.M[0],1.72,pk.M[1]);linksZiel=[[HFT.sub(W).dot(RR),1.72,HFT.dot(F)],ab]}}
  else{const g=st(.3,.8,nach)*(1-st(2,2.8,nach));kopfNeig=.55*g;lehn+=.16*g;H=misch(H,{h:[.27,.72,.14],d:[0,-.95,.3],w:0},g)}}
  // Becken, Rücken, Schultern
 const wippe=Math.abs(Math.sin(ph))*.035*lauf+Math.sin(t*2.6+q)*.006;P.copy(W);P.y=HUEFTE-hock+hoch+wippe;P.addScaledVector(F,-.05*hock*4+.1*schritt1);SP.copy(OBENV).addScaledVector(F,lehn+hock*.35).addScaledVector(VD,kl(v*.045,0,.2)).normalize();
 const wd=lw-arm*.16*lauf*(1-kontakt);RS.copy(RR).multiplyScalar(Math.cos(wd)).addScaledVector(F,Math.sin(wd));C.copy(P).addScaledVector(SP,.1);
 const rahm=(q,r,up)=>{Y.copy(up);X.copy(r).addScaledVector(Y,-r.dot(Y)).normalize();Z.crossVectors(X,Y);basis(q,X,Y,Z)};
 o.rumpf.position.copy(C);X.copy(RR).lerp(RS,.8).normalize();rahm(o.rumpf.quaternion,V().copy(X),SP);o.becken.position.copy(P);X.copy(RR).lerp(RS,.3).normalize();rahm(o.becken.quaternion,V().copy(X),V().copy(OBENV).lerp(SP,.4).normalize());
 // Kopf schaut zum Ball
 KO.copy(C).addScaledVector(SP,.62).addScaledVector(OBENV,.12);ballOrt(t,bo);BL.set(bo[0],bo[1],bo[2]).sub(KO);if(aktiv<.3&&!(i===0&&t<pk.ts))BL.copy(F).multiplyScalar(3);let gi=Math.atan2(BL.dot(RR),BL.dot(F)),ne=Math.atan2(BL.y,Math.hypot(BL.x,BL.z));gi=kl(gi,-1.15,1.15)*.9;ne=kl(ne,-.6,.75)*.8-kopfNeig;
 X.copy(RR).multiplyScalar(Math.cos(gi)).addScaledVector(F,-Math.sin(gi));Z.crossVectors(X,OBENV);basis(o.kopf.quaternion,X,OBENV,Z);o.kopf.quaternion.multiply(tq.setFromAxisAngle(a3.set(1,0,0),ne));o.kopf.position.copy(KO);
 o.zipfel.rotation.set(1.15+Math.sin(ph*2)*.16*lauf-hoch*1.6+.05*Math.sin(t*3+q),0,.5+.16*Math.sin(ph)*lauf+.05*Math.sin(t*2.1+q));if(o.zopf)o.zopf.rotation.set(-.35-.25*lauf-hoch*1.5+.12*Math.sin(ph*2)*lauf,0,.25*Math.sin(ph)*lauf);
 // Arme und Schläger
 const hebe=hoch*(h&&h.h==='kopf'?.0:1);lok(HR,H.h[0],H.h[1]+hebe-(h?0:hock*.8),H.h[2]);DR.set(0,0,0).addScaledVector(RR,H.d[0]).addScaledVector(OBENV,H.d[1]).addScaledVector(F,H.d[2]).normalize();
 SA.copy(C).addScaledVector(SP,.41).addScaledVector(RS,.205);PO.set(0,-.8,0).addScaledVector(RS,.7).addScaledVector(F,-.35);if(H.h[1]>1.55)PO.addScaledVector(RS,.7).addScaledVector(OBENV,.5);kette(SA,HR,OA,UA,PO,EL);arme(o.g.r,SA,EL,HR);
 NR.copy(F).addScaledVector(DR,-F.dot(DR));if(NR.lengthSq()<.02)NR.copy(RR).addScaledVector(DR,-RR.dot(DR));NR.normalize();X.crossVectors(DR,NR);basis(o.schl.quaternion,X,DR,NR);o.schl.position.copy(HR);
 // Linke Hand: stützt den Schläger, balanciert, zeigt zum Ball oder hält ihn vor dem Aufschlag
 lok(HLi,-.29,.84-hock*.8+hebe,.1+arm*.2*lauf);KN.copy(HR).addScaledVector(DR,.17);KN.addScaledVector(RR,-.03);HLi.lerp(KN,aktiv*(1-lauf*.45)*(h?1-st(-.6,-.35,t-h.t)*(h.h==='rh'?1-st(-.2,-.05,t-h.t)>0?0:1:1)*(1-st(.4,.6,t-h.t)):1));
 if(linksZiel){lok(KN,linksZiel[0][0],linksZiel[0][1]+(jub?hebe:0),linksZiel[0][2]);HLi.lerp(KN,linksZiel[1])}
 if(i===0&&t<pk.ts-.1){const g=st(pk.t0-.1,pk.t0+.3,t)*(1-st(pk.ts-.55,pk.ts-.2,t));KN.set(pk.halt[0],Math.max(bo[1],.82)-.06+(bo[1]>.85?0:.1),pk.halt[2]);HLi.lerp(KN,g)}
 SA.copy(C).addScaledVector(SP,.41).addScaledVector(RS,-.205);PO.set(0,-.8,0).addScaledVector(RS,-.7).addScaledVector(F,-.35);kette(SA,HLi,OA,UA,PO,EL);arme(o.g.l,SA,EL,HLi);
 // Beine: Standfuß bleibt am Boden, während der Körper darüber hinwegläuft
 const S=schritt(v);for(const n of['l','r']){const g=o.g[n],sg=n==='l'?-1:1,u=((ph/(2*PI)+(sg<0?.5:0))%1+1)%1,stand=u<.5;let off,heb=0,kipp=0;if(stand)off=S*(1-4*u);else{const w=(u-.5)*2;off=S*(-1+2*st(0,1,w));heb=Math.sin(w*PI)*(.07+.05*v);kipp=Math.sin(w*PI)*.55}
  FU.copy(W).addScaledVector(RR,sg*(.125+.12*aktiv*(1-lauf*.7)+.07*kontakt)).addScaledVector(VD,off*lauf);const vorn=h&&(h.h==='rh'?sg>0:sg<0);FU.addScaledVector(F,vorn?schritt1:-schritt1*.6);FU.y=KNOE+heb*lauf+hoch*.92;
  SA.copy(P).addScaledVector(X.copy(RR).lerp(RS,.3).normalize(),sg*.095);SA.y-=.03;PO.copy(F).addScaledVector(RR,sg*.18);kette(SA,FU,OS,US,PO,KN);
  Y.subVectors(KN,SA).normalize();lege(g.os,SA,Y);lege(g.hb,SA,Y);Y.subVectors(FU,KN).normalize();lege(g.us,KN,Y);g.so.position.copy(FU).addScaledVector(Y,-.13);g.so.quaternion.copy(g.us.quaternion);
  Y.copy(OBENV);X.copy(RR).addScaledVector(F,-sg*.22).normalize();Z.crossVectors(X,Y);basis(g.fuss.quaternion,X,Y,Z);g.fuss.quaternion.multiply(tq.setFromAxisAngle(a3.set(1,0,0),-kipp*lauf-hoch*1.4));g.fuss.position.copy(FU)}}
function arme(g,S,E,H){Y.subVectors(E,S).normalize();lege(g.oa,S,Y);lege(g.ae,S,Y);Y.subVectors(H,E).normalize();lege(g.ua,E,Y);g.sb.position.copy(H).addScaledVector(Y,-.1);g.sb.quaternion.copy(g.ua.quaternion);g.ha.position.copy(H)}

/* ---------- Ball mit Schweif, Konfetti zum Spielgewinn ---------- */
const kugel=netz(new T.SphereGeometry(RB,18,14),stoff('#e6ff3a',{emissive:'#c8f000',emissiveIntensity:.75,roughness:.6}));
const NS=16,schweif=new T.InstancedMesh(new T.SphereGeometry(RB*.85,10,8),new T.MeshBasicMaterial({color:'#e9ff70',transparent:true,opacity:.2,depthWrite:false}),NS);schweif.frustumCulled=false;welt.add(schweif);
const NK=130,konf=new T.InstancedMesh(new T.PlaneGeometry(.17,.11),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.4}),NK),dm=new T.Object3D();for(let i=0;i<NK;i++)konf.setColorAt(i,fc.set(['#ffcf4a','#e2203a','#ffffff','#27b06f','#4d8dff'][i%5]));konf.frustumCulled=false;welt.add(konf);
const NW=70,flockP=new Float32Array(NW*3),flocken=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(flockP,3)),new T.PointsMaterial({size:.011,color:'#fff',transparent:true,opacity:.7,depthWrite:false}));flocken.frustumCulled=false;welt.add(flocken);

function spiele(zeit,uhr){const t=wrap(zeit),pk=punktBei(t);figuren.forEach(o=>stelle(o,t));
 ballOrt(t,bo);kugel.position.set(bo[0],bo[1],bo[2]);kugel.scale.setScalar(Math.max(.001,bo[3]));kugel.visible=bo[3]>.01;const b0=[0,0,0,1];for(let i=0;i<NS;i++){ballOrt(t-(i+1)*.011,b0);const d=Math.hypot(b0[0]-bo[0],b0[1]-bo[1],b0[2]-bo[2]);dm.rotation.set(0,0,0);dm.position.set(b0[0],b0[1],b0[2]);dm.scale.setScalar(t<.25||d<.05||d>8||bo[3]<.9?.0001:(1-i/NS)*.95);dm.updateMatrix();schweif.setMatrixAt(i,dm.matrix)}schweif.instanceMatrix.needsUpdate=true;
 // Stand springt nach dem Punkt um und blinkt kurz
 const n=Padel.punkte.indexOf(pk),neu=t>pk.te+.45,txt=neu?pk.stand:n?Padel.punkte[n-1].stand:'0 : 0',seit=t-pk.te-.45;zeige(txt,!(neu&&seit<1.5&&(seit*4|0)%2===1));
 const freu=st(.1,.4,t-pk.te)*(1-st(2,2.8,t-pk.te));zuschauer.forEach(e=>{const{K,i,x,z}=e.userData,a=Math.atan2(x-bo[0]*(bo[3]>.5?1:0),z-bo[2]*(bo[3]>.5?1:0));e.rotation.y=Math.atan2(x,z*.3);K.rotation.y=kl(Math.atan2(Math.sin(a-e.rotation.y),Math.cos(a-e.rotation.y)),-.9,.9);e.position.y=.12+Math.abs(Math.sin((t-pk.te)*7+i))*.32*freu});
 for(let i=0;i<birnen.length;i++)lichter.setColorAt(i,fc.copy(BF[i%4]).multiplyScalar(1.1+.9*Math.sin(uhr*1.8+i*2.4)));lichter.instanceColor.needsUpdate=true;
 const kt=pk.letzter?t-pk.te-.25:-1;konf.visible=kt>0&&kt<4.4;if(konf.visible){for(let i=0;i<NK;i++){const s=i%2?1:-1,d=1-Math.exp(-2*kt),x=s*4.2-s*(1+rnd(i)*4.6)*d,y=.3+(3.4+rnd(i+200)*3.2)*d-kt*1.05,z=(rnd(i+400)-.5)*9*d+2;dm.position.set(x,Math.max(.02,y),z);dm.rotation.set(kt*(3+rnd(i)*6),i,kt*4);dm.scale.setScalar(1-st(3.4,4.3,kt));dm.updateMatrix();konf.setMatrixAt(i,dm.matrix)}konf.instanceMatrix.needsUpdate=true}
 for(let i=0;i<NW;i++){flockP[i*3]=(rnd(i)-.5)*18+Math.sin(uhr*.6+i)*.4;flockP[i*3+1]=6-((uhr*(.35+rnd(i+9)*.3)+rnd(i+30)*6)%6);flockP[i*3+2]=(rnd(i+60)-.5)*18}flocken.geometry.attributes.position.needsUpdate=true}
Padel.punkte.forEach(p=>{p.halt=Padel.ball.find(b=>b.a===p.t0&&b.halt).halt});
return{welt,spiele}};

/* ---------- Schriftzug PADEL aus eigenen Buchstabenformen ---------- */
Padel.schrift=(T,hoch)=>{const PI=Math.PI,B=.25,poly=(f,a)=>{a.forEach((p,i)=>i?f.lineTo(...p):f.moveTo(...p));f.closePath();return f},neu=a=>poly(new T.Shape(),a),loch=a=>poly(new T.Path(),a);
 const bogen=(x,y,r)=>[...Array(25)].map((_,i)=>[x+Math.sin(i/24*PI)*r,y-Math.cos(i/24*PI)*r]);
 const P=neu([[0,0],[B,0],[B,.33],...bogen(.42,.665,.335),[0,1]]);P.holes.push(loch([[B,.54],...bogen(.41,.665,.125),[B,.79]]));
 const A=neu([[0,0],[.26,0],[.32,.19],[.62,.19],[.68,0],[.94,0],[.62,1],[.32,1]]);A.holes.push(loch([[.385,.39],[.555,.39],[.47,.68]]));
 const D=neu([[0,0],...bogen(.34,.5,.5),[0,1]]);D.holes.push(loch([[B,.22],...bogen(.34,.5,.28),[B,.78]]));
 const E=neu([[0,0],[.68,0],[.68,.21],[B,.21],[B,.4],[.6,.4],[.6,.6],[B,.6],[B,.79],[.68,.79],[.68,1],[0,1]]),Lx=neu([[0,0],[.64,0],[.64,.22],[B,.22],[B,1],[0,1]]);
 const g=new T.Group(),stoff=(r,g,b)=>new T.ShaderMaterial({uniforms:{c:{value:new T.Vector3(r,g,b)}},vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;uniform vec3 c;void main(){gl_FragColor=vec4(c*(.45+.62*max(dot(normalize(n),vec3(.29,.77,.57)),0.)),1.);}'}),vorn=stoff(1.12,1,.8),seite=stoff(.8,.02,.05);let x=0;
 const I=neu([[0,0],[B,0],[B,1],[0,1]]),Te=neu([[.24,0],[.49,0],[.49,.78],[.73,.78],[.73,1],[0,1],[0,.78],[.24,.78]]),Ha=neu([[0,0],[B,0],[B,.39],[.53,.39],[.53,0],[.78,0],[.78,1],[.53,1],[.53,.61],[B,.61],[B,1],[0,1]]);
 const N=neu([[0,0],[.24,0],[.24,.56],[.56,0],[.8,0],[.8,1],[.56,1],[.56,.44],[.24,1],[0,1]]),Zet=neu([[0,0],[.7,0],[.7,.21],[.33,.21],[.7,.8],[.7,1],[.02,1],[.02,.79],[.36,.79],[0,.2]]);
 const Er=neu([[0,0],[B,0],[B,.33],[.36,.33],[.54,0],[.82,0],[.61,.385],...bogen(.42,.665,.335).slice(5),[0,1]]);Er.holes.push(loch([[B,.54],...bogen(.41,.665,.125),[B,.79]]));
 const ZEICHEN={P:[P,.755],A:[A,.94],D:[D,.84],E:[E,.68],L:[Lx,.64],I:[I,.25],T:[Te,.73],H:[Ha,.78],N:[N,.8],Z:[Zet,.7],R:[Er,.82]},formen={};
 // quer: alles in einer Zeile, hoch: eine Zeile je Eintrag
 const zeilen=hoch.map(z=>{let x=0;const l=[];for(const c of z){if(c===' '){x+=.36;continue}const[f,b]=ZEICHEN[c],q=formen[c]??=new T.ExtrudeGeometry(f,{depth:.2,bevelEnabled:true,bevelSize:.018,bevelThickness:.02,bevelSegments:3}).translate(-b/2,-.5,-.1);
  const e=new T.Group();e.add(new T.Mesh(q,[vorn,seite]));g.add(e);l.push([e,x+b/2]);x+=b+.12}return{l,b:x-.12}});
 g.userData.ordne=h=>{if(g.userData.hoch===h)return;g.userData.hoch=h;let x=0,y=0;const ges=zeilen.reduce((a,z)=>a+z.b+.48,-.48);for(const z of zeilen){const x0=h?-z.b/2:x-ges/2;for(const[e,m]of z.l){e.position.x=x0+m;e.userData.y=y}if(h)y-=1.28;else x+=z.b+.48}g.userData.breite=h?Math.max(...zeilen.map(z=>z.b)):ges};
 g.userData.ordne(false);return g};
if(typeof module!=='undefined')module.exports=Padel;
