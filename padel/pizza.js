/* Pizzeria im Geschenk: Gastraum mit Steinofen, gedecktem Tisch und einer großen, dampfenden Pizza.
   Pizzeria.baue(T,{env,leinwand}) liefert {welt,spiele(t)}. Nullpunkt ist die Mitte des Fußbodens, der Raum ist 2×RAUM breit. */
const Pizzeria={RAUM:1.385,TISCH:.47};
Pizzeria.baue=(T,{env,leinwand})=>{
const PI=Math.PI,{RAUM,TISCH}=Pizzeria,kl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),st=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,x)=>a+(b-a)*x;
let saat=11;const r=()=>{saat=(saat*1664525+1013904223)>>>0;return saat/4294967296},rr=(a,b)=>a+(b-a)*r();
const welt=new T.Group(),stoff=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o}),glanz=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.4,clearcoat:.6,clearcoatRoughness:.25,envMap:env,envMapIntensity:.55,...o});
const netz=(g,m,x=0,y=0,z=0,e=welt,sch=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sch;o.receiveShadow=true;e.add(o);return o};
const bild=(w,h,fn)=>{const t=leinwand(w,h,fn);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const hell=(c,k)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)});
// Weicher Rauschring: Summe weniger Wellen, passt bei 2π nahtlos zusammen
const wellen=(n,lo,hi)=>{const W=[...Array(n)].map(()=>[Math.round(rr(lo,hi)),rr(0,2*PI),rr(.4,1)]),s=W.reduce((a,w)=>a+w[2],0);return w=>W.reduce((a,[k,f,g])=>a+Math.sin(w*k+f)*g,0)/s};

/* ---------- Raum ---------- */
netz(new T.BoxGeometry(2*RAUM,.08,2*RAUM),[0,0,1,0,0,0].map(k=>k?stoff('#fff',{roughness:.55,map:bild(1024,1024,(x,w)=>{const n=12,q=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const h=rr(-5,5);x.fillStyle=(i+j)%2?`hsl(15 ${56+h}% ${36+h*.5}%)`:`hsl(38 55% ${82+h*.6}%)`;x.fillRect(i*q,j*q,q,q)}x.strokeStyle='#6b4a3555';x.lineWidth=3;for(let i=0;i<=n;i++){x.strokeRect(i*q,-5,0,w+10);x.strokeRect(-5,i*q,w+10,0)}})}):stoff('#5a2c1a')),0,-.04,0,welt,false);
const ziegel=(sp,ze,f)=>bild(sp*48,ze*24,(x,w,h)=>{x.fillStyle='#d9c6a6';x.fillRect(0,0,w,h);for(let j=0;j<ze;j++)for(let i=-1;i<sp;i++){x.fillStyle=`hsl(${f+rr(-5,5)} ${50+rr(-8,8)}% ${40+rr(-7,7)}%)`;x.beginPath();x.roundRect(i*48+(j%2)*24+2,j*24+2,44,20,3);x.fill()}});
// Rückwand: unten Ziegel, oben Putz, mit Schild und gestreifter Markise in den Farben Italiens
const WH=.98,WZ=-RAUM+.05;netz(new T.BoxGeometry(2*RAUM,WH,.08),stoff('#f0dcb4'),0,WH/2,WZ);{const t=ziegel(22,8,13);netz(new T.BoxGeometry(2*RAUM,.4,.1),stoff('#fff',{map:t}),0,.2,WZ)}
const markise=bild(840,64,(x,w,h)=>{for(let i=0;i<21;i++){x.fillStyle=['#0c7a3c','#fbf6ea','#c8152b'][i%3];x.fillRect(i*w/21,0,w/21+1,h)}});
{const g=new T.PlaneGeometry(2*RAUM-.06,.3,84,6),a=g.attributes.position;for(let i=0;i<a.count;i++){const u=a.getY(i)/.3+.5,x=a.getX(i);a.setXYZ(i,x,WH+.02-(1-u)*.12-(u<.01?.03*Math.abs(Math.sin((x+RAUM-.03)/(2*RAUM-.06)*21*PI)):0),WZ+.05+(1-u)*.27)}g.computeVertexNormals();netz(g,stoff('#fff',{map:markise,side:T.DoubleSide,roughness:.7}))}

/* ---------- Steinofen mit Feuer ---------- */
const ofen=new T.Group();ofen.position.set(-.94,0,-.9);ofen.rotation.y=.72;welt.add(ofen);
const zm=stoff('#fff',{map:ziegel(20,14,12)}),zm2=stoff('#fff',{map:ziegel(16,6,16)});
netz(new T.CylinderGeometry(.37,.39,.34,40),zm2,0,.17,0,ofen);netz(new T.CylinderGeometry(.41,.41,.035,40),stoff('#cdb48c'),0,.355,0,ofen);
{const g=new T.SphereGeometry(.36,48,24,0,2*PI,0,PI/2);g.scale(1,.98,1);netz(g,zm,0,.37,0,ofen)}
netz(new T.CylinderGeometry(.065,.08,.3,20),zm2,0,.8,-.08,ofen);netz(new T.CylinderGeometry(.09,.09,.03,20),stoff('#8a7355'),0,.95,-.08,ofen);
const tor=(a,h)=>{const f=new T.Shape();f.moveTo(-a,0);f.lineTo(a,0);f.lineTo(a,h);f.absarc(0,h,a,0,PI);f.lineTo(-a,0);return f};
{const f=tor(.185,.07);f.holes.push(tor(.135,.07));netz(new T.ExtrudeGeometry(f,{depth:.12,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:24}),stoff('#b98d62'),0,.372,.26,ofen)}
const glutU={t:{value:0}};netz(new T.ShapeGeometry(tor(.137,.07),24),new T.ShaderMaterial({uniforms:glutU,vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 u;uniform float t;float n(vec2 p){return sin(p.x*41.+sin(p.y*30.-t*7.)*1.4)*.5+sin(p.x*73.-t*3.+p.y*22.)*.3;}void main(){float h=u.y/.2,k=smoothstep(.2,1.,1.15-h-abs(u.x)*2.2+n(u)*.22);vec3 c=mix(vec3(.07,.012,.004),vec3(2.3,.5,.05),k);c=mix(c,vec3(3.,1.9,.6),smoothstep(.62,1.,k));gl_FragColor=vec4(c,1.);}'}),0,.374,.366,ofen,false);
const feuer=new T.PointLight('#ff7a24',.5,1.7,1.7);feuer.position.set(-.62,.52,-.5);welt.add(feuer);
// Holzscheite daneben
const holz=stoff('#8a5a33'),schnitt=stoff('#e0b47c');[[0,0],[.085,0],[.17,0],[.042,.072],[.127,.072]].forEach(([x,y])=>{const o=netz(new T.CylinderGeometry(.041,.041,.26,14),[holz,schnitt,schnitt],-1.3+.04+x,.042+y,-.36);o.rotation.x=PI/2});

/* ---------- Tisch mit Karodecke ---------- */
const TR=1,TZ=.14,tisch=new T.Group();tisch.position.set(0,0,TZ);welt.add(tisch);
{const na=180,nr=20,P=[],U=[],I=[],w=wellen(3,9,17);for(let i=0;i<=nr;i++)for(let j=0;j<=na;j++){const a=j/na*2*PI,s=i/nr*1.3,ueber=Math.max(0,s-TR),q=Math.min(s,TR)+ueber*(.12+.2*w(a)*st(0,.25,ueber)),y=TISCH-Math.pow(ueber,1.06);P.push(Math.cos(a)*q,ueber?y:TISCH,Math.sin(a)*q);U.push(Math.cos(a)*s*3.4,Math.sin(a)*s*3.4);if(i<nr&&j<na){const k=i*(na+1)+j,l=k+na+1;I.push(k,k+1,l,l,k+1,l+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const t=bild(256,256,x=>{x.fillStyle='#e9e0d0';x.fillRect(0,0,256,256);x.fillStyle='#c00c2299';x.fillRect(0,0,128,256);x.fillRect(0,0,256,128);x.strokeStyle='#ffffff14';for(let i=0;i<256;i+=4)x.strokeRect(i,-2,0,260)});t.wrapS=t.wrapT=T.RepeatWrapping;netz(g,stoff('#fff',{map:t,side:T.DoubleSide,roughness:.85}),0,0,0,tisch)}
netz(new T.CylinderGeometry(.8,.78,.035,72),[stoff('#7c4a22'),stoff('#fff',{roughness:.6,map:bild(512,512,(x,w)=>{x.fillStyle='#a86c36';x.fillRect(0,0,w,w);for(let i=0;i<260;i++){x.strokeStyle=`rgba(${r()>.5?'70,34,10':'222,160,96'},${rr(.05,.22)})`;x.lineWidth=rr(1,4);const y=rr(0,w),d=rr(-9,9);x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+d,w*.6,y-d,w,y+d*.5);x.stroke()}x.fillStyle='#4a260c66';for(let i=1;i<5;i++)x.fillRect(0,i*w/5,w,3)})}),stoff('#7c4a22')],0,TISCH+.018,0,tisch);

/* ---------- Pizza: Teig mit gewölbtem Rand, gemalter Belag, dazu echte Zutaten obendrauf ---------- */
const pizza=new T.Group();pizza.position.y=TISCH+.036;tisch.add(pizza);const PR=.755;pizza.scale.setScalar(PR);
const randW=wellen(5,3,13),randH=wellen(6,4,19),kante=wellen(6,5,23),SOSSE=.835;
// Weiche Kleckse statt Weichzeichner (den kann Safari auf dem Canvas nicht)
const tupf=(x,cx,cy,q,farbe,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,q);g.addColorStop(0,`rgba(${farbe},${a})`);g.addColorStop(.55,`rgba(${farbe},${a*.6})`);g.addColorStop(1,`rgba(${farbe},0)`);x.fillStyle=g;x.fillRect(cx-q,cy-q,2*q,2*q)};
const fleck=(x,cx,cy,q,zack=.28)=>{const n=26,w=wellen(4,2,7);x.beginPath();for(let i=0;i<=n;i++){const a=i/n*2*PI,l=q*(1+zack*w(a));x.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l)}x.closePath();x.fill()};
const G=1536,kaese=[],braun=[];for(let i=0;i<92;i++){const a=i*2.39996,q=Math.sqrt((i+.5)/92)*.8;kaese.push([Math.cos(a)*q+rr(-.03,.03),Math.sin(a)*q+rr(-.03,.03),rr(.055,.105)])}for(let i=0;i<150;i++){const a=rr(0,2*PI),q=Math.sqrt(r())*.78;braun.push([Math.cos(a)*q,Math.sin(a)*q,rr(.012,.05),rr(.2,.75)])}
const pz=v=>(v/2.1+.5)*G,sosse=(x,k)=>{x.beginPath();for(let i=0;i<=220;i++){const a=i/220*2*PI,l=(SOSSE+.018*kante(a))*k;x.lineTo(pz(Math.cos(a)*l),pz(Math.sin(a)*l))}x.closePath()};
const belag=bild(G,G,x=>{x.fillStyle='#b8722a';x.fillRect(0,0,G,G);
 // Rand: goldbraun gebacken mit hellen Stellen und dunklen Röstblasen
 const rand=(n,f,a0,a1,q0,q1,l0=.84,l1=1.03)=>{for(let i=0;i<n;i++){const a=rr(0,2*PI),l=rr(l0,l1);tupf(x,pz(Math.cos(a)*l),pz(Math.sin(a)*l),rr(q0,q1)*G/2.1,f,rr(a0,a1))}};
 rand(200,'226,164,84',.2,.5,.03,.08);rand(300,'140,62,14',.18,.45,.02,.07);rand(170,'92,36,8',.25,.55,.012,.045,.88,1);rand(80,'34,14,5',.5,.9,.008,.03,.89,.98);rand(90,'244,214,160',.1,.3,.004,.014);
 // Soße, zum Rand hin eingekocht
 x.save();x.shadowColor='#7a1a04';x.shadowBlur=26;x.fillStyle='#9c1a08';sosse(x,1);x.fill();x.restore();x.save();sosse(x,1);x.clip();for(let i=0;i<260;i++){const a=rr(0,2*PI),l=Math.sqrt(r())*.85;tupf(x,pz(Math.cos(a)*l),pz(Math.sin(a)*l),rr(14,60),r()>.5?'226,72,22':'132,14,6',rr(.15,.4))}
 // Geschmolzener Käse: erst orange Fettränder, dann cremige Mitte, dann Röstflecken
 for(const[a,b,q]of kaese){x.fillStyle='#d0691acc';fleck(x,pz(a),pz(b),q*1.13*G/2.1)}for(const[a,b,q]of kaese){x.save();x.shadowColor='#e9983a';x.shadowBlur=20;x.fillStyle=['#eba93a','#efb64e','#e39a2c'][Math.floor(r()*3)];fleck(x,pz(a),pz(b),q*G/2.1);x.restore();tupf(x,pz(a+rr(-.02,.02)),pz(b+rr(-.02,.02)),q*.8*G/2.1,'248,208,124',.7)}
 for(const[a,b,q,s]of braun){tupf(x,pz(a),pz(b),q*G/2.1,'158,68,12',s*.95);if(s>.45)tupf(x,pz(a),pz(b),q*.5*G/2.1,'78,28,6',s*.85)}
 for(let i=0;i<420;i++){const a=rr(0,2*PI),l=Math.sqrt(r())*.8;x.save();x.translate(pz(Math.cos(a)*l),pz(Math.sin(a)*l));x.rotate(rr(0,PI));x.fillStyle=['#3f5a1ecc','#5c6e26cc','#2f3d14cc','#d8501899'][i%4];x.fillRect(-rr(2,6),-1.4,rr(4,11),2.8);x.restore()}x.restore()});
const hoehe=leinwand(G/2,G/2,x=>{const h=v=>pz(v)/2;x.fillStyle='#777';x.fillRect(0,0,G,G);for(let i=0;i<1500;i++)tupf(x,rr(0,G/2),rr(0,G/2),rr(3,12),r()>.5?'255,255,255':'0,0,0',rr(.05,.18));for(const[a,b,q]of kaese)tupf(x,h(a),h(b),q*1.2*G/4.2,'255,255,255',.75);for(const[a,b,q,s]of braun)tupf(x,h(a),h(b),q*G/4.2,'255,255,255',s*.6)});
const rauh=leinwand(512,512,x=>{x.fillStyle='rgb(0,185,0)';x.fillRect(0,0,512,512);const g=x.createRadialGradient(256,256,0,256,256,512/2.1*.87);g.addColorStop(0,'rgb(0,80,0)');g.addColorStop(.92,'rgb(0,92,0)');g.addColorStop(1,'rgba(0,92,0,0)');x.fillStyle=g;x.fillRect(0,0,512,512)});
const teigM=new T.MeshPhysicalMaterial({map:belag,bumpMap:hoehe,bumpScale:2.2,roughness:1,roughnessMap:rauh,clearcoat:.16,clearcoatRoughness:.3,envMap:env,envMapIntensity:.6}),krume=stoff('#e0b469',{roughness:.95,side:T.DoubleSide});
const flach=(x,z)=>.075+.012*Math.sin(x*9+1)*Math.sin(z*8)+.006*Math.sin(x*23+z*17);
// Querschnitt bei Winkel a: innen Belag, außen der aufgegangene Rand, der sich unter die Pizza rollt
const NI=26,NA=20,punkt=(i,a)=>{const c=Math.cos(a),s=Math.sin(a);if(i<=NI){const q=i/NI*.838;return[c*q,flach(c*q,s*q),s*q]}
 const f=(i-NI)/NA*1.3*PI,b=.082+.012*randW(a),h=.105+.035*randH(a),m=.838+b,q=m-Math.cos(f)*b,u=flach(c*.838,s*.838);return[c*q,Math.max(0,mix(u,.045,st(0,PI,f))+Math.sin(f)*h),s*q]};
function stueck(a0,a1,n){const g=new T.Group(),P=[],U=[],I=[],m=NI+NA+1;for(let j=0;j<=n;j++)for(let i=0;i<m;i++){const p=punkt(i,mix(a0,a1,j/n));P.push(...p);U.push(p[0]/2.1+.5,.5-p[2]/2.1);if(j<n&&i<m-1){const k=j*m+i,l=k+m;I.push(k,l,k+1,l,l+1,k+1)}}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setIndex(I);o.computeVertexNormals();netz(o,teigM,0,0,0,g);
 for(const a of[a0,a1]){const S=[],J=[];for(let i=0;i<m;i++){const p=punkt(i,a);S.push(...p,p[0],0,p[2]);if(i<m-1){const k=i*2;J.push(k,k+1,k+2,k+2,k+1,k+3)}}const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(S,3));w.setIndex(J);w.computeVertexNormals();netz(w,krume,0,0,0,g)}
 pizza.add(g);return g}
// Ein Stück ist angeschnitten und schon etwas herausgezogen (vorne rechts, zur Kamera hin)
const S0=.72,S1=S0+PI/4,SM=(S0+S1)/2,rest=stueck(S1,S0+2*PI,220),ecke=stueck(S0,S1,34);ecke.position.set(Math.cos(SM)*.15,.035,Math.sin(SM)*.15);
const winkel=a=>((a-S0)%(2*PI)+2*PI)%(2*PI),frei=(x,z,q)=>{const l=Math.hypot(x,z),a=winkel(Math.atan2(z,x)),rand=w=>Math.abs(Math.sin(a-w))*l*(Math.cos(a-w)>0?1:9);return l+q<.83&&l>q*.6&&rand(0)>q*.9&&rand(S1-S0)>q*.9},in_=(x,z)=>winkel(Math.atan2(z,x))<S1-S0?ecke:rest;
const belegt=[],lege=(n,q,abst,fn,l0=.1,l1=.8)=>{let v=0;for(let i=0;i<n&&v<4000;v++){const a=rr(0,2*PI),l=Math.sqrt(rr(l0*l0,l1*l1)),x=Math.cos(a)*l,z=Math.sin(a)*l;if(!frei(x,z,q)||belegt.some(b=>Math.hypot(b[0]-x,b[1]-z)<(b[2]+q)*abst))continue;belegt.push([x,z,q]);fn(x,flach(x,z),z,in_(x,z),i);i++}};
// Salami: gewölbte Scheiben mit knusprigem Rand
const salamiT=bild(256,256,x=>{const g=x.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'#bb2f1a');g.addColorStop(.78,'#a01d0e');g.addColorStop(.93,'#7a1609');g.addColorStop(1,'#4c0c05');x.fillStyle=g;x.fillRect(0,0,256,256);for(let i=0;i<150;i++){const a=rr(0,2*PI),l=Math.sqrt(r())*112;x.fillStyle=r()>.35?`rgba(244,170,120,${rr(.3,.8)})`:`rgba(110,14,6,${rr(.3,.6)})`;fleck(x,128+Math.cos(a)*l,128+Math.sin(a)*l,rr(2,7),.4)}});
const salamiG=(()=>{const g=new T.LatheGeometry([[0,.008],[.4,.009],[.75,.016],[.95,.036],[1,.04],[1.02,.032],[.97,.018],[.75,0],[0,-.004]].map(([a,b])=>new T.Vector2(a*.118,b)),40),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.245+.5,p.getZ(i)/.245+.5);return g})(),salamiM=glanz('#fff',{map:salamiT,roughness:.42,clearcoat:.4,side:T.DoubleSide});
lege(15,.118,.97,(x,y,z,e)=>{const o=netz(salamiG,salamiM,x,y+.004,z,e);o.rotation.set(rr(-.1,.1),rr(0,6),rr(-.1,.1));o.scale.set(rr(.92,1.06),rr(.7,1.3),rr(.92,1.06))},.14,.78);
// Mozzarella, Tomaten, Oliven
const mozM=glanz('#f0dcb4',{roughness:.36,clearcoat:.5});lege(12,.075,.86,(x,y,z,e)=>{const g=new T.SphereGeometry(.078,28,16),a=g.attributes.position,w=wellen(3,2,5);for(let i=0;i<a.count;i++){const q=Math.atan2(a.getZ(i),a.getX(i)),f=1+.2*w(q);a.setXYZ(i,a.getX(i)*f,Math.max(-.01,a.getY(i)*.3),a.getZ(i)*f)}g.computeVertexNormals();netz(g,mozM,x,y,z,e).rotation.y=rr(0,6)});
const tomT=bild(128,128,x=>{x.fillStyle='#d9281a';x.fillRect(0,0,128,128);x.fillStyle='#f0583a';x.beginPath();x.arc(64,64,50,0,7);x.fill();x.fillStyle='#b81c10';for(let k=0;k<3;k++){x.save();x.translate(64,64);x.rotate(k*2.09);x.beginPath();x.ellipse(0,-27,17,13,0,0,7);x.fill();x.fillStyle='#f6c869';for(let i=0;i<5;i++){x.beginPath();x.ellipse(-10+i*5,-27+(i%2)*7-3,2,3.4,.4,0,7);x.fill()}x.fillStyle='#b81c10';x.restore()}});
const tomM=glanz('#d3210f',{roughness:.22,clearcoat:1}),tomO=glanz('#fff',{map:tomT,roughness:.25,clearcoat:1});lege(8,.06,.92,(x,y,z,e)=>{const o=new T.Group();e.add(o);o.position.set(x,y-.004,z);o.rotation.set(rr(-.25,.25),rr(0,6),rr(-.25,.25));netz(new T.SphereGeometry(.058,24,12,0,2*PI,PI/2,PI/2).translate(0,.04,0),tomM,0,0,0,o);const d=netz(new T.CircleGeometry(.058,28),tomO,0,.04,0,o);d.rotation.x=-PI/2});
const olM=glanz('#1b1420',{roughness:.25,clearcoat:.9});lege(13,.036,1,(x,y,z,e)=>{const o=netz(new T.TorusGeometry(.026,.0125,12,26),olM,x,y+.009,z,e);o.rotation.set(PI/2+rr(-.3,.3),rr(-.3,.3),0)});
// Basilikum: gewölbte Blätter mit Mittelrippe
const blattT=bild(128,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1f7a24');g.addColorStop(.5,'#46a838');g.addColorStop(1,'#1f7a24');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#9ad47a';x.lineWidth=4;x.beginPath();x.moveTo(64,0);x.lineTo(64,h);x.stroke();x.lineWidth=2;x.strokeStyle='#86c86a99';for(let i=0;i<8;i++)for(const s of[-1,1]){x.beginPath();x.moveTo(64,h-20-i*28);x.quadraticCurveTo(64+s*34,h-38-i*28,64+s*62,h-62-i*28);x.stroke()}}),blattM=glanz('#fff',{map:blattT,roughness:.45,clearcoat:.35,side:T.DoubleSide});
const blatt=(x,y,z,e,dreh,l,kipp=.12)=>{const g=new T.PlaneGeometry(1,1,10,16),a=g.attributes.position,wz=rr(.6,1.2);for(let i=0;i<a.count;i++){const u=a.getX(i)*2,v=a.getY(i)+.5,b=.3*Math.pow(Math.sin(PI*Math.pow(v,.78)),.8);a.setXYZ(i,u*b*l,(.03+.16*Math.sin(v*PI)*wz+.1*u*u*b*3+.02*Math.sin(v*22)*Math.abs(u))*l,-v*l)}g.computeVertexNormals();const o=netz(g,blattM,x,y+.012,z,e);o.rotation.set(kipp,dreh,0,'YXZ');return o};
[0,2.2,4.1].forEach((d,i)=>blatt(-.02,flach(0,0)+.012+i*.006,-.03,rest,d+.4,.2,.2));lege(9,.07,.62,(x,y,z,e)=>blatt(x,y+.02,z,e,rr(0,6),rr(.13,.19)));
// Käsefäden zwischen Pizza und herausgezogenem Stück
const fadenM=glanz('#eebb58',{roughness:.3,clearcoat:.6});for(const[w,sg]of[[S0,-1],[S1,1]])for(let i=0;i<6;i++){const l=.2+i*.105+rr(-.03,.03),a=new T.Vector3(Math.cos(w)*l,flach(Math.cos(w)*l,Math.sin(w)*l)-.012,Math.sin(w)*l),b=a.clone().add(ecke.position),m=a.clone().lerp(b,.5);m.y-=rr(.012,.03);const g=new T.TubeGeometry(new T.CatmullRomCurve3([a,m,b]),16,1,8),p=g.attributes.position,c=new T.CatmullRomCurve3([a,m,b]),d=rr(.006,.013);for(let k=0;k<=16;k++){const q=c.getPointAt(k/16),s=d*(1+2.2*Math.pow(Math.abs(k/8-1),3));for(let j=0;j<=8;j++){const n=k*9+j;p.setXYZ(n,q.x+(p.getX(n)-q.x)*s,q.y+(p.getY(n)-q.y)*s,q.z+(p.getZ(n)-q.z)*s)}}g.computeVertexNormals();netz(g,fadenM,0,0,0,pizza)}

/* ---------- Auf dem Tisch: Weingläser, Öl, Kerzen ---------- */
const glasM=new T.MeshPhysicalMaterial({color:'#dfeaf2',transparent:true,opacity:.24,roughness:.12,envMap:env,envMapIntensity:.8,side:T.DoubleSide,depthWrite:false}),dreh=(p,n=28)=>new T.LatheGeometry(p.map(([a,b])=>new T.Vector2(a,b)),n);
const steh=(w,q=.905)=>[Math.cos(w)*q,TISCH,Math.sin(w)*q];
for(const w of[2.72,.2]){const[x,y,z]=steh(w);netz(dreh([[0,.003],[.042,.003],[.044,.007],[.007,.014],[.005,.09],[.022,.105],[.046,.14],[.049,.18],[.041,.235]]),glasM,x,y,z,tisch,false);netz(dreh([[0,.108],[.021,.109],[.043,.139],[.0455,.17],[0,.17]]),glanz('#5c0614',{roughness:.1,clearcoat:1}),x,y,z,tisch)}
{const[x,y,z]=steh(3.52,.9);netz(dreh([[0,0],[.045,0],[.048,.01],[.048,.15],[.02,.2],[.017,.26],[.02,.262],[.02,.275],[0,.275]]),glanz('#12401f',{roughness:.12,clearcoat:1}),x,y,z,tisch);netz(new T.CylinderGeometry(.0487,.0487,.075,28,1,true),stoff('#f6ead0'),x,y+.085,z,tisch);netz(new T.CylinderGeometry(.0486,.0486,.012,28,1,true),stoff('#c8152b'),x,y+.112,z,tisch)}
const flammen=[];for(const w of[5.88,2.2]){const[x,y,z]=steh(w,.9);netz(new T.CylinderGeometry(.045,.05,.016,28),glanz('#d9a441',{metalness:.8}),x,y+.008,z,tisch);netz(new T.CylinderGeometry(.022,.024,.12,20),stoff('#c4061f',{roughness:.5}),x,y+.075,z,tisch);const f=netz(new T.SphereGeometry(.013,14,12).scale(1,2.1,1).translate(0,.02,0),hell('#ffa838',2),x,y+.14,z,tisch,false);f.receiveShadow=false;flammen.push(f)}

/* ---------- Stühle, Bäcker, Weihnachtsschmuck ---------- */
const lack=stoff('#7a3f1d',{roughness:.5});for(const s of[-1,1]){const g=new T.Group();g.position.set(s*1.16,0,TZ+.12);g.rotation.y=-s*PI/2;welt.add(g);netz(new T.BoxGeometry(.36,.03,.3),lack,0,.27,.1,g);for(const x of[-.16,.16]){netz(new T.BoxGeometry(.028,.68,.028),lack,x,.34,-.06,g);netz(new T.BoxGeometry(.028,.27,.028),lack,x,.135,.22,g)}for(const y of[.42,.52,.63])netz(new T.BoxGeometry(.32,.05,.018),lack,0,y,-.06,g)}
const koch=new T.Group();koch.position.set(.3,0,-1.09);welt.add(koch);const haut=stoff('#eab58c',{roughness:.6}),weiss=stoff('#fbf8f2'),rot=stoff('#c4061f'),dunkel=stoff('#2b1a12');
netz(dreh([[0,0],[.13,0],[.15,.1],[.14,.3],[.09,.42],[0,.44]]),weiss,0,.12,0,koch);netz(new T.TorusGeometry(.075,.024,12,28),rot,0,.555,0,koch).rotation.x=PI/2;const kopf=new T.Group();kopf.position.y=.66;koch.add(kopf);netz(new T.SphereGeometry(.105,28,22),haut,0,0,0,kopf);netz(new T.SphereGeometry(.021,14,12),stoff('#e08f6c'),0,-.004,.108,kopf);
for(const s of[-1,1]){netz(new T.SphereGeometry(.0125,12,10),dunkel,s*.038,.025,.096,kopf);const b=netz(new T.SphereGeometry(.032,14,10).scale(1.25,.48,.55),dunkel,s*.03,-.035,.1,kopf);b.rotation.z=-s*.35}
netz(new T.CylinderGeometry(.092,.09,.07,28),weiss,0,.105,0,kopf);[[0,0,0,.09],[.06,-.01,.02,.06],[-.06,-.01,.02,.06],[0,-.01,-.06,.06],[.02,-.01,.065,.055]].forEach(([x,y,z,q])=>netz(new T.SphereGeometry(q,20,14),weiss,x,.175+y,z,kopf));
const arm=(s)=>{const g=new T.Group();g.position.set(s*.12,.5,0);koch.add(g);netz(new T.CapsuleGeometry(.034,.15,8,16).translate(0,-.09,0),weiss,0,0,0,g);netz(new T.SphereGeometry(.036,16,12),haut,0,-.2,0,g);return g},armL=arm(-1),armR=arm(1);armL.rotation.set(-.5,0,-.35);
// Baum im Topf, Geschenke, Lichterkette
const gruen=stoff('#14693a'),birnen=[],baum=(x,z,k)=>{const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(k);welt.add(g);netz(new T.CylinderGeometry(.1,.075,.13,20),stoff('#b4512f'),0,.065,0,g);for(let i=0;i<4;i++){const q=.25-i*.05,y=.24+i*.15;netz(new T.ConeGeometry(q,.24,10),gruen,0,y,0,g).rotation.y=i;for(let j=0;j<6-i;j++){const a=j/(6-i)*2*PI+i;birnen.push([x+Math.cos(a)*q*.86*k,(y-.09)*k,z+Math.sin(a)*q*.86*k])}}const s=netz(new T.OctahedronGeometry(.05),hell('#ffc94a',2),0,.87,0,g,false);return s};
const sterne=[baum(1.08,-1.02,1.08),baum(-1.13,1.12,.72)];
const paket=(x,z,q,c,b,d)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=d;welt.add(g);netz(new T.BoxGeometry(q,q*.8,q),stoff(c),0,q*.4,0,g);netz(new T.BoxGeometry(q*1.02,q*.82,q*.2),stoff(b),0,q*.4,0,g);netz(new T.BoxGeometry(q*.2,q*.82,q*1.02),stoff(b),0,q*.4,0,g);for(const s of[-1,1]){const o=netz(new T.TorusGeometry(q*.15,q*.045,8,18),stoff(b),s*q*.14,q*.93,0,g);o.rotation.set(0,.3,s*.5)}};
paket(1.14,1.13,.25,'#1d8a4a','#f3d27a',.3);paket(.9,1.24,.16,'#c4061f','#fff4dc',-.3);paket(1.24,.9,.15,'#2358c9','#fff4dc',.9);
for(let i=0;i<=22;i++){const u=i/22,x=mix(-RAUM+.08,RAUM-.08,u);birnen.push([x,WH-.17-.05*Math.abs(Math.sin(u*4*PI)),WZ+.34])}
const FARB=['#ffcf6a','#ff5a48','#6ab8ff','#6fe08a'],lampen=new T.InstancedMesh(new T.SphereGeometry(.0155,10,8),new T.MeshBasicMaterial({color:'#fff'}),birnen.length),mt=new T.Matrix4(),fc=new T.Color();birnen.forEach((b,i)=>{lampen.setMatrixAt(i,mt.makeTranslation(...b));lampen.setColorAt(i,fc.set(FARB[i%4]).multiplyScalar(1.8))});welt.add(lampen);

/* ---------- Dampf ---------- */
const dampfT=leinwand(128,256,x=>{for(let i=0;i<150;i++){const v=i/150,y=226-v*196;tupf(x,64+Math.sin(v*7.5)*17*(.35+v),y,rr(7,13)+v*13,'255,255,255',.085*Math.sin(PI*Math.pow(v,.7)))}}),ND=16,dampf=[...Array(ND)].map((_,i)=>{const o=new T.Sprite(new T.SpriteMaterial({map:dampfT,color:'#fff6ea',transparent:true,opacity:0,depthWrite:false}));o.renderOrder=5;welt.add(o);const a=i*2.39996,l=Math.sqrt((i+.5)/ND)*.56;return{o,x:Math.cos(a)*l,z:Math.sin(a)*l,v:rr(.15,.23),f:r(),d:rr(-.5,.5)}});

function spiele(t){glutU.t.value=t;feuer.intensity=.55+.12*Math.sin(t*11)+.1*Math.sin(t*17.3+1);flammen.forEach((f,i)=>f.scale.set(1+.1*Math.sin(t*13+i),1+.16*Math.sin(t*9+i*2),1));
 for(const k of dampf){const u=(t*k.v+k.f)%1,s=k.o;s.position.set(k.x*(1-u*.25)+Math.sin(t*.8+k.f*9+u*4)*.07*u,TISCH+.12+u*.85,TZ+k.z*(1-u*.25)+Math.cos(t*.6+k.f*7)*.04*u);s.scale.set((k.d<0?-1:1)*(.17+u*.24),.34+u*.5,1);s.material.rotation=k.d*.5+Math.sin(t*.7+k.f*9)*.12;s.material.opacity=.62*st(0,.18,u)*(1-st(.35,1,u))}
 koch.rotation.z=Math.sin(t*2)*.03;kopf.rotation.set(Math.sin(t*1.3)*.05+.12,Math.sin(t*.9)*.25,0);armR.rotation.set(0,0,2.45+Math.sin(t*6)*.28);sterne.forEach(s=>s.rotation.y=t)}
spiele(0);return{welt,spiele}};
