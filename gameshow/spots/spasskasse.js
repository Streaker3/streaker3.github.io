/* spasskasse: zwei alte Schulfreunde knallen sich im Restaurant Fotos auf den Tisch. Aufbau wie der Klassiker aus den Neunzigern, nur mit den Statussymbolen von heute. */
(()=>{const R_='#e8000b';
const an_=mensch({haar:'kurz',schnurr:'#3a2718',farben:{jacke:'#7d8794',jacke2:'#6f7986',hose:'#3b3f48',schuh:'#2a1a12',sohle:'#111',haut:'#cf9068',haar:'#3a2718'}}),rl=mensch({haar:'kurz',brille:'#2a2420',farben:{jacke:'#6b3f28',jacke2:'#5e3622',hose:'#2a2a30',schuh:'#1a1210',sohle:'#111',haut:'#c98662',haar:'#6e4a2a'}}),ob=mensch({haar:'zopf',farben:{jacke:'#f0ece2',jacke2:'#f0ece2',hose:'#16161a',haut:'#c98a62',haar:'#2a1a14'}});
/* ---------- Restaurant ---------- */
const holz=leinwand(1024,512,(x,w,h)=>{x.fillStyle='#7a4526';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.strokeStyle=`rgba(${i%2?'40,16,6':'190,120,70'},${.08+.1*rnd(i)})`;x.lineWidth=1+3*rnd(i+3);x.beginPath();const y=rnd(i+7)*h;x.moveTo(0,y);x.bezierCurveTo(300,y+14*rnd(i+1),700,y-14*rnd(i+2),w,y+6);x.stroke()}}),tapete=leinwand(1024,512,(x,w,h)=>{x.fillStyle='#4a1a1c';x.fillRect(0,0,w,h);x.fillStyle='#5a2224';for(let i=0;i<16;i+=2)x.fillRect(i*64,0,64,h)});
teil(new T.PlaneGeometry(16,10),stoff('#3a2118',{roughness:.6}),0,0,0).rotation.x=-PI/2;const rw=teil(new T.PlaneGeometry(16,4),stoff('#fff',{map:tapete}),0,2,-2.6);kiste(16,1.05,.08,stoff('#4a2716'),0,.52,-2.56);kiste(16,.06,.14,stoff('#6a3a20'),0,1.07,-2.54);const lw=teil(new T.PlaneGeometry(10,4),stoff('#fff',{map:tapete}),-4.6,2,0);lw.rotation.y=PI/2;const rrw=lw.clone();rrw.position.x=4.6;rrw.rotation.y=-PI/2;s.add(rrw);
for(const[x,y,w,h,f]of[[-1.9,1.95,.9,.65,'#c98a3a'],[0,2.1,.7,.9,'#46708a'],[2.0,1.95,1,.7,'#7a9a5a']]){kiste(w+.1,h+.1,.05,stoff('#b98a3c',{metalness:.5,roughness:.4}),x,y,-2.55);teil(new T.PlaneGeometry(w,h),stoff(f),x,y,-2.52)}
for(const x of[-3.1,3.1]){kugel(.09,leucht('#ffcf8a',2.4),x,1.95,-2.45);schein('#ffb050',1.7,x,1.95,-2.4,.5)}
/* Nachbartische, unscharf im Dunkeln */
for(const[x,z]of[[-3.2,-1.4],[3.1,-1.3]]){rohr(.5,.5,.04,stoff('#efe6d6'),x,.76,z);rohr(.52,.6,.5,stoff('#e6dcc8'),x,.52,z);rohr(.02,.02,.16,stoff('#efe9da'),x,.86,z);schein('#ffc060',.5,x,.99,z,.8)}
const tisch=gruppe();rund(1.25,.05,.86,.02,stoff('#fff',{map:holz,roughness:.45}),0,.755,0,tisch);rohr(.06,.08,.72,stoff('#2a1710'),0,.37,0,tisch);rohr(.3,.34,.04,stoff('#2a1710'),0,.03,0,tisch);
for(const q of[-1,1]){const g=gruppe();g.position.x=q*.9;kiste(.44,.05,.44,stoff('#6a1e22'),0,.44,0,g);kiste(.05,.62,.44,stoff('#5a2c18'),q*.21,.78,0,g);for(const a of[-1,1])for(const b of[-1,1])kiste(.04,.44,.04,stoff('#3a1c10'),a*.19,.22,b*.19,g)}
const glasM=new T.MeshStandardMaterial({color:'#dfe8ea',transparent:true,opacity:.28,roughness:.05}),glaeser=[[-.44,.3,'#e0a52a'],[.44,-.3,'#e0a52a']].map(([x,z,f])=>{const g=gruppe();g.position.set(x,.78,z);rohr(.036,.03,.15,glasM,0,.078,0,g);rohr(.032,.027,.1,stoff(f,{roughness:.2,emissive:'#6a3a00',emissiveIntensity:.6}),0,.055,0,g);rohr(.033,.033,.025,stoff('#fff8ea'),0,.118,0,g);return g});
rohr(.012,.012,1.1,stoff('#1a1412'),0,2.75,0);const schirm=teil(new T.CylinderGeometry(.09,.32,.2,36,1,true),stoff('#1f4a36',{side:T.DoubleSide}),0,2.18,0);kugel(.055,leucht('#ffe2b0',3),0,2.1,0);const ls=schein('#ffcf90',.9,0,2.08,0,.55);
/* ---------- Fotos ---------- */
const FW=900,FH=620,foto=(titel,f)=>{const t=leinwand(FW,FH,(x)=>{x.fillStyle='#fbf8f0';x.fillRect(0,0,FW,FH);x.save();x.beginPath();x.rect(34,34,FW-68,FH-68);x.clip();x.lineJoin=x.lineCap='round';f(x);x.restore()}),g=teil(new T.BoxGeometry(.27,.004,.186),[stoff('#eee'),stoff('#eee'),stoff('#a8a49e',{map:t,roughness:.7}),stoff('#eee'),stoff('#eee'),stoff('#eee')],0,-5,0);return g};
const K=(x,a,b,w,h,f,r=0)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()},O_=(x,a,b,r,f,q=r)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,r,q,0,0,7);x.fill()},V=(x,p,f)=>{x.fillStyle=f;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.fill()},himmel=(x,a,b)=>{const g=x.createLinearGradient(0,0,0,FH);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,FW,FH)};
const auto=(x,a,b,k,f)=>{x.save();x.translate(a,b);x.scale(k,k);V(x,[[-150,0],[-150,-46],[-92,-58],[-46,-104],[62,-104],[108,-58],[160,-44],[160,0]],f);V(x,[[-78,-58],[-40,-94],[4,-94],[4,-58]],'#cfe6f2');V(x,[[16,-58],[16,-94],[56,-94],[90,-58]],'#cfe6f2');for(const r of[-92,98]){O_(x,r,0,33,'#17181c');O_(x,r,0,15,'#c9ccd2')}K(x,144,-40,16,14,'#ffe9a0',4);x.restore()};
const haus=(x,a,b,k,w,d)=>{x.save();x.translate(a,b);x.scale(k,k);K(x,-170,-170,340,170,w);V(x,[[-206,-164],[0,-300],[206,-164]],d);K(x,-32,-104,64,104,'#6a3a20');for(const q of[-1,1]){K(x,q*104-36,-122,72,62,'#cfe6f2');x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(q*104-36,-122,72,62)}K(x,90,-290,36,70,'#8a4a3a');x.restore()};
const kopf=(x,a,b,r,h,hr)=>{O_(x,a,b-r*.12,r*1.06,hr);O_(x,a,b+r*.08,r*.92,h);V(x,[[a-r,b-r*.2],[a-r*.4,b-r*.62],[a+r*.5,b-r*.5],[a+r,b-r*.15],[a+r*.7,b-r],[a-r*.7,b-r]],hr)};
const F_={
 haus:foto('',x=>{himmel(x,'#7ec3ea','#e6f4f0');O_(x,740,130,52,'#ffe08a');K(x,0,430,FW,200,'#6aa84a');haus(x,440,470,1.15,'#f6e8c8','#b5452e')}),
 auto:foto('',x=>{himmel(x,'#f0b070','#f7e2c0');K(x,0,420,FW,200,'#56585e');auto(x,440,470,2.1,'#d8202a')}),
 boot:foto('',x=>{himmel(x,'#8fd0ee','#f0f8f4');K(x,0,390,FW,240,'#2f7fae');V(x,[[180,400],[720,400],[630,490],[250,490]],'#fbfbf6');V(x,[[440,90],[440,372],[650,372]],'#fff');V(x,[[424,130],[424,372],[260,372]],'#e8413a');K(x,428,80,8,320,'#7a4a2a');for(let i=0;i<9;i++)K(x,60+i*96,520+(i%3)*26,60,6,'#9fd0e6',3)}),
 schlaf:foto('',x=>{himmel(x,'#23305e','#4a4f86');O_(x,720,130,48,'#fff2c0');O_(x,742,118,42,'#2c3866');K(x,130,250,40,300,'#6a3a20');K(x,130,400,640,80,'#8a5230',10);K(x,180,330,200,90,'#fff',40);kopf(x,290,330,56,'#e0a27a','#5a3820');x.strokeStyle='#3a2010';x.lineWidth=6;for(const q of[268,312]){x.beginPath();x.arc(q,332,12,.2,2.9);x.stroke()}K(x,330,350,430,90,'#5f8fd0',36);x.fillStyle='#fff';x.font=`700 90px ${DIN}`;x.fillText('Z',410,250);x.font=`700 64px ${DIN}`;x.fillText('z',360,290);K(x,500,150,150,80,'#14161e',14);x.fillStyle='#ff5a4a';x.font=`700 70px ${DIN}`;x.fillText('9:00',520,214)}),
 park:foto('',x=>{himmel(x,'#bcd8e6','#eef2ec');K(x,0,400,FW,230,'#5a5c62');haus(x,250,420,1.0,'#efe0d0','#7a4a3a');for(const q of[380,790])K(x,q,430,12,170,'#fff');auto(x,585,520,1.05,'#3f8a5a');K(x,660,110,120,120,'#1f63c4',12);x.fillStyle='#fff';x.font='800 100px "Avenir Next",sans-serif';x.fillText('P',688,206);K(x,714,230,12,180,'#8a8c92')}),
 dosen:foto('',x=>{himmel(x,'#f2e6d0','#e0ceb0');K(x,60,300,780,16,'#a06a3a');K(x,60,520,780,16,'#a06a3a');const c=['#e8574a','#3f9ad0','#5ab06a','#f0b23a','#a06ac0','#40b8a8'];for(let r=0;r<2;r++)for(let i=0;i<4;i++)for(let k=0;k<2;k++){const X0=90+i*190,Y=(r?520:300)-86*(k+1);K(x,X0,Y+22,160,62,'#e6f0f2cc',12);K(x,X0-8,Y+6,176,22,c[(i+r*3+k*2)%6],9)}}),
 mann:foto('',x=>{himmel(x,'#dfe8ec','#c2d0d6');K(x,240,330,420,300,'#2f63b0',60);K(x,330,330,40,300,'#244e8c');K(x,530,330,40,300,'#244e8c');kopf(x,450,220,104,'#e0a27a','#3a2618');O_(x,412,232,9,'#1a1210');O_(x,488,232,9,'#1a1210');x.strokeStyle='#5a2a1a';x.lineWidth=8;x.beginPath();x.arc(450,262,34,.3,2.84);x.stroke();K(x,344,112,212,44,'#f0b220',22);K(x,330,146,240,14,'#d89a10',7);K(x,548,196,40,110,'#17181e',10);O_(x,590,300,38,'#e0a27a');K(x,650,90,180,90,'#fff',24);x.fillStyle='#2a8a4a';x.font=`700 56px ${DIN}`;x.fillText('„Hallo?“',664,152)})};
/* Wer, was, wann, wohin auf dem Tisch */
const LEG=[['haus',-1,9.6,-.30,.16,.10],['auto',-1,10.9,-.12,.22,-.12],['boot',-1,12.2,.05,.14,.07],['schlaf',1,16.6,.18,-.17,.16],['park',1,19.4,-.02,-.12,-.09],['dosen',1,22.3,.10,.02,.05],['mann',1,30.2,.02,.03,-.03]];
const DAU=[4.2,2.4,2.1,4.6,2.6,2.8,2.8,3.4,2.5,2.2,2.6,3.6,4.4,8.4];
const TIPP={...SITZ,armL:[34,66,14],armR:[34,66,14]},SCHLAG_={...SITZ,rumpf:30,kopf:-16,armL:[84,4,2],armR:[34,66,14]},SCHLAG_R={...SITZ,rumpf:30,kopf:-16,armL:[34,66,14],armR:[84,4,2]},ZUR={...SITZ,rumpf:-8,kopf:-4,armL:[30,72,12],armR:[30,72,12]};
const licht_=(k=1)=>{s.background.set('#0a0504');lampe({von:[.3,3.0,.9],auf:[0,.8,0],farbe:'#ffdcae',k:1.75*k,winkel:1.05,kante:[[0,2.4,-3],'#ff9a50',.55],rund:['#a06a4a','#2a1610',1.7*Math.min(1,k)],nah:.24})};
const legen=t=>LEG.forEach(([n,q,t0,x,z,d],i)=>{const m=F_[n],u=(t-t0)/.16;if(u<-1){m.position.y=-5;return}const e=kl(u),w=Math.exp(-Math.max(0,t-t0-.16)*9)*Math.sin((t-t0)*60)*.004;m.position.set(mix(q*.62,x,e),.783+i*.0045+(1-e)*.16+Math.max(0,w),mix(z*.5,z,e));m.rotation.set((1-e)*.5,(d+q*.0)+(1-e)*q*.6,0);m.visible=u>-.99});
/* Haltung: vorgebeugt bei eigenem Schlag */
const paar=(t,a={},b={})=>{const hieb=q=>LEG.filter(l=>l[1]===q).reduce((m,l)=>Math.max(m,st(l[2]-.35,l[2]-.02,t)*(1-st(l[2]+.5,l[2]+1.0,t))),0);an_.stell(-.84,0,PI/2,a.h??TIPP,{ernst:.2,...a});an_.haltung(hieb(-1),SCHLAG_);rl.stell(.84,0,-PI/2,b.h??TIPP,{ernst:.1,...b});rl.haltung(hieb(1),SCHLAG_R);for(const f of[an_,rl])f.root.updateMatrixWorld(true)};
const nah=(f,q,d=.62,fov=30,h=0,r=0)=>{const a=f.auge();blick(a.x-q*d*.82,a.y+h,a.z+d*.62,a.x-q*.03,a.y-.045,a.z,fov,r)},von_oben=(e,x=0)=>blick(x+.02,1.86-.10*e,.86,x,.78,.12,32-2*e,0),beben=t=>{for(const l of LEG){const u=t-l[2]-.1;if(u>0&&u<.35){const k=Math.exp(-u*12)*.012;cam.position.y+=Math.sin(u*120)*k;cam.position.x+=Math.sin(u*97)*k*.6}}cam.updateMatrixWorld(true)};
SPOT({name:'spasskasse',dauer:48.6,fassung:'neu',film:/[?&]alt\b/.test(location.search)?undefined:'vorschau/film/spasskasse-neu.mp4',menschen:[an_,rl,ob],vorher(t){legen(t);const h=Math.max(0,...LEG.map(l=>t>l[2]+.08?Math.exp(-(t-l[2]-.08)*9):0));glaeser.forEach((g,i)=>g.position.y=.78+.012*h*Math.abs(Math.sin(t*50+i)));schirm.rotation.z=Math.sin(t*2.2)*.012+.02*h*Math.sin(t*14)},
 szenen:[
 /* 1 Restaurant, einer sitzt, einer kommt */
 [DAU[0],(u,e,t)=>{licht_();rl.stell(.84,0,-PI/2,TIPP,{kopfY:.25*st(2.2,2.8,u)});if(u<2.6)an_.geh(-3.6,.35,PI/2,u,1.02,{ernst:.2});else{an_.stell(-.95,.35,PI/2+.1,STEH,{ernst:.1,kopfX:.12,zahn:redet(1,t)});an_.haltung(st(2.7,3.1,u)*(1-st(3.7,4.1,u)),{...STEH,armR:[62,20,-6]})}ob.geh(3.6,-1.75,-PI/2,u,.7,{});blick(1.0-.7*e,1.36,3.5-.5*e,-.05,1.14,0,35,0)}],
 [DAU[1],(u,e,t)=>{licht_();paar(t,{grins:.8*st(.2,.6,u)},{});nah(an_,-1,.7-.06*e,33)}],
 [DAU[2],(u,e,t)=>{licht_();paar(t,{},{zahn:redet(3,t),grins:.5});nah(rl,1,.7-.06*e,33)}],
 /* 4 Haus, Auto, Boot von oben */
 [DAU[3],(u,e,t)=>{licht_(1.1);paar(t,{},{});von_oben(e);beben(t);P.ab.value=.3}],
 /* 5 Er lehnt sich zurueck, Gegenueber schaut */
 [1.3,(u,e,t)=>{licht_();paar(t,{h:ZUR,grins:1,ernst:.5},{});nah(an_,-1,.72,32,-.04,.04)}],
 [1.3,(u,e,t)=>{licht_();paar(t,{h:ZUR},{blickY:-.8+.8*st(.7,.85,u),kopfX:.2-.2*st(.7,1,u),grins:st(.8,1.1,u)});nah(rl,1,.66-.05*e,30)}],
 /* 7 Schlaf */
 [DAU[5],(u,e,t)=>{licht_(1.1);paar(t,{},{});von_oben(e,.1);beben(t)}],
 /* 8 Parkplatz */
 [DAU[6],(u,e,t)=>{licht_();paar(t,{h:ZUR,ernst:.8,blickY:-.9,kopfX:.12},{});nah(an_,-1,.62-.08*e,28,0,-.05*e);beben(t)}],
 [DAU[7]-.2,(u,e,t)=>{licht_(1.1);paar(t,{},{});von_oben(e,.05);beben(t)}],
 /* 10 Der Andere bricht */
 [DAU[8],(u,e,t)=>{licht_();const q=st(.5,1.2,u);paar(t,{ernst:1-q,zahn:redet(10,t),kopfZ:-.12*q,kopfX:.1,blick:.4*Math.sin(u*9)*q,blickY:-.6},{});nah(an_,-1,.56-.1*e,27,.02,-.06)}],
 [DAU[9],(u,e,t)=>{licht_();paar(t,{},{zahn:redet(11,t),grins:1,ernst:.3});nah(rl,1,.6-.04*e,29)}],
 /* 12 Zweier: Wie machst du das? Da ist noch ein Foto */
 [DAU[10]-.0,(u,e,t)=>{licht_();paar(t,{kopfX:-.05,zahn:redet(12,t)},{h:ZUR,grins:1});blick(-.15+.2*e,1.32,2.5-.25*e,0,1.05,0,36,0);beben(t)}],
 [DAU[11],(u,e,t)=>{licht_(1.15);paar(t,{},{});blick(.02,1.62-.2*sanft(e),.62,.02,.78,.09,24-3*e,0);beben(t)}],
 /* 14 Er weint fast */
 [DAU[12],(u,e,t)=>{licht_();const q=st(.2,1.4,u);paar(t,{ernst:0,zahn:redet(14,t),kopfX:.22*q,kopfZ:-.1*q,blickY:-.8},{grins:1});an_.haltung(q,{...TIPP,armL:[78,96,6],rumpf:14});blick(.5-.1*e,1.3,1.75-.2*e,-.75,1.1,0,34,.02)}],
 [8.6,(u,e,t)=>{licht_(.35);paar(t,{},{});blick(0,1.3,3.2,0,1.0,0,36)}]],
 worte:[[2.6,3.35,'Schrober!',{id:1,v:'an',x:760,y:880,g:96}],[3.4,6.6,'Schnöder! Mensch! Gut siehst du aus. Und?',{id:2,v:'rl',y:890,g:84}],[6.85,8.5,'Was macht das Leben?',{id:3,v:'rl',y:890,g:84}],
 [9.65,10.75,'Mein Haus.',{id:4,v:'an',y:905,g:110,art:'klatsch'}],[10.95,12.05,'Mein Auto.',{id:5,v:'an',y:905,g:110,art:'klatsch'}],[12.25,13.25,'Mein Boot.',{id:6,v:'an',y:905,g:110,art:'klatsch'}],
 [16.65,18.6,'Mein Schlaf. Neun Stunden.',{id:7,v:'rl',y:905,g:110,art:'klatsch'}],[19.45,21.95,'Mein Parkplatz. Direkt vor der Tür.',{id:8,v:'rl',y:905,g:104,art:'klatsch'}],[22.35,24.5,'Meine Dosen. Alle mit Deckel.',{id:9,v:'rl',y:905,g:110,art:'klatsch'}],
 [25.4,27,'Alle?',{id:10,v:'an',y:890,g:100}],[27.3,29.0,'Alle.',{id:11,v:'rl',y:890,g:100}],[30.35,31.6,'Und wer ist das?',{id:12,v:'an',y:890,g:92}],[32.1,35.3,'Mein Handwerker. Der geht ans Telefon.',{id:13,v:'rl',y:905,g:100,art:'klatsch'}],[36.4,39.4,'Hast du … eine Nummer von dem?',{id:14,v:'an',y:890,g:88}],[40.8,44.4,'Wenn’s ums Angeben geht: Spaßkasse.',{id:15,v:'spk',y:-300,g:10}]],
 nachher(t){const r=t-D.szenen.slice(0,-1).reduce((a,b)=>a+b[0],0);if(r<=0)return;const w=raus(r/.35);X.fillStyle=R_;X.fillRect(0,0,W,H*w);if(r<.3)return;X.textAlign='center';X.textBaseline='middle';X.fillStyle='#fff';
  X.save();X.translate(W/2,205);O_(X,42,-86,19,'#fff');X.beginPath();X.lineWidth=34;X.strokeStyle='#fff';X.moveTo(64,-44);X.lineTo(-18,-44);X.arc(-18,-6,38,-PI/2,PI/2,true);X.lineTo(30,32);X.stroke();X.restore();
  X.font='700 92px "Avenir Next",sans-serif';X.fillText('Spaßkasse',W/2,320);const z=(a,y,g,x,f='700')=>{const v=r-a;if(v<0)return;X.save();X.translate(W/2,y);X.globalAlpha=st(0,.18,v);const k=1+.5*Math.pow(1-kl(v/.15),2);X.scale(k,k);X.font=`${f} ${g}px ${DIN}`;X.fillText(x,0,0,1720);X.restore()};
  z(.5,420,58,'Wenn’s ums Angeben geht.');z(1.9,590,96,'Dein Haus. Dein Auto. Deine Dosen.');z(3.4,730,140,'Unser Konto.');z(4.8,860,76,'Wir wissen, was davon bezahlt ist.');X.globalAlpha=st(5.4,5.8,r)*(!Q.has('alt')?1:.85);X.font=!Q.has('alt')?'600 53px "Avenir Next",sans-serif':'500 33px "Avenir Next",sans-serif';X.fillText('Boote zählen nicht. Dosen ohne Deckel auch nicht.',W/2,985);X.globalAlpha=1}});
})();
