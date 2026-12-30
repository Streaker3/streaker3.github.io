/* Null Komma Eins auf der LED-Wand: die Welle eines ganzen Songs liegt dunkel quer ueber der Wand, nur ein Spalt leuchtet.
   0,1 Sekunden sind ein Haar aus Licht, jede Stufe reisst den Spalt massstabsgerecht weiter auf. Aufloesung: der ganze Song rauscht los. */
(function(){
const M=GS.mal,{st,aus,feder,mi,kl,rnd,fa,fm,PI}=M,ST=[.1,.5,1,2,4,8,15],BREIT=[9,48,96,176,340,650,1150],HIM='#2fb4ff',z=n=>String(n).replace('.',','),sek=n=>z(n)+(n===1?' Sekunde':' Sekunden'),N=150,W=1920/N,CY=296;
GS.anspiel={ST,z,
 /* Titel in hoechstens n Zeilen teilen, damit die Schrift moeglichst gross wird: [zeilen,hoehe] */
 zeilen(s,h,w,n=3,hmax=1e9){s=String(s).trim();const wo=s.split(/\s+/);let best=[[s],M.pass(s,h,w)];for(let k=2;k<=Math.min(n,wo.length);k++){let bester=null;const teile=(ab,re)=>{if(re===1)return[[wo.slice(ab).join(' ')]];const o=[];for(let i=ab+1;i<=wo.length-re+1;i++)for(const q of teile(i,re-1))o.push([wo.slice(ab,i).join(' '),...q]);return o};if(wo.length>12)continue;for(const q of teile(0,k)){const g=Math.min(hmax/k/1.28,...q.map(l=>M.pass(l,h,w))),u=Math.max(...q.map(l=>M.br(l,100)));/* gleich gross: die gleichmaessigere Teilung */if(!bester||g>bester[1]*1.01||g>bester[1]*.99&&u<bester[2])bester=[q,g,u]}if(bester&&bester[1]>best[1]*1.12)best=bester.slice(0,2)}return best},
 /* Huelle des Songs, je Song anders */
 huelle:(i,nr)=>.16+.84*Math.abs(Math.sin(i*.137+nr*1.7)*Math.cos(i*.053+nr*2.9))*(.45+.55*rnd(i*3+nr*97))+.12*rnd(i+nr*31)};
/* Leuchtsaeule aus LED-Segmenten: hell in der Mitte, nach aussen in Farbe */
const SA={},saeule=(f,hell)=>SA[f+hell]??=M.lw(12,520,x=>{for(let y=0;y<520;y+=10){const d=Math.abs(y+5-260)/260;x.fillStyle=hell?fm(fm(f,'#ffffff',.92),f,Math.min(1,d*1.5)):f;x.fillRect(0,y,12,7)}});
function welle(x,nr,t,von,bis,f,hell,al,amp,cy=CY,kopf=null){const S=saeule(f,hell),a=Math.max(0,Math.floor(von/W)),b=Math.min(N-1,Math.ceil(bis/W));x.save();x.beginPath();x.rect(von,-10,bis-von,740);x.clip();if(hell)x.globalCompositeOperation='lighter';for(let i=a;i<=b;i++){let h=GS.anspiel.huelle(i,nr);if(kopf!==null){const d=Math.abs(i*W-kopf)/90;h=h*(.62+.25*Math.sin(t*19+i*1.7)+.16*Math.sin(t*31+i*.6))+.5*Math.exp(-d*d)}else h*=.9+.1*Math.sin(t*1.6-i*.12);const q=kl(h*amp,.04,1.12)*230;x.globalAlpha=al*(kopf!==null&&i*W>kopf?.55:1);x.drawImage(S,0,260-Math.min(260,q),12,2*Math.min(260,q),i*W+1,cy-q,W-3,2*q)}x.restore()}
/* Lichtkante eines Spalts */
function kante(x,X,f,k,b){x.save();x.globalCompositeOperation='lighter';const g=x.createLinearGradient(0,-10,0,700);g.addColorStop(0,fa(f,.25));g.addColorStop(.42,'#ffffff');g.addColorStop(1,fa(f,.2));x.fillStyle=g;x.globalAlpha=k;x.fillRect(X-b/2,-10,b,714);x.fillStyle=f;for(const[w,a]of[[b*4,.30],[b*11,.13]]){x.globalAlpha=k*a;x.fillRect(X-w/2,-10,w,714)}x.restore()}
/* Licht, das aus dem Spalt auf beide Seiten faellt */
function faecher(x,l,r,f,k,t){for(const[X,q]of[[l,1],[r,-1]])for(let i=0;i<5;i++){const w=q*(PI/2+(i-2)*.30+.07*Math.sin(t*.9+i*2));M.kegel(x,X,CY,w,820+120*Math.sin(i*3),70+36*(i%3),i%2?'#ffffff':f,k*(i%2?.20:.42))}}
function gesperrt(x,i,t,rand){const f=M.TEAM[i].f,k=st(0,.3,t),l=i?rand:-20,r=i?1940:rand;x.save();x.beginPath();x.rect(l,-10,r-l,714);x.clip();x.globalAlpha=.40*k;x.strokeStyle=f;x.lineWidth=26;for(let q=-10;q<34;q++){const X=l+q*74;x.beginPath();x.moveTo(X,720);x.lineTo(X+330,-20);x.stroke()}x.restore();
 const cx=i?1726:194,g=feder(0,.4,t),b=330;x.save();x.translate(cx,CY);x.rotate(i?.07:-.07);x.scale(g,g);x.fillStyle='rgba(3,4,12,.92)';M.rr(x,-b/2,-62,b,124,18);x.fill();x.lineWidth=6;x.strokeStyle=f;x.shadowBlur=34;x.shadowColor=f;x.stroke();x.shadowBlur=0;M.txt(x,'Gesperrt',0,0,66,{gl:16,gf:f});x.restore()}
/* Schallplatte, fuer die Aufloesung */
const PL={};const platte=f=>PL[f]??=M.lw(600,600,x=>{x.translate(300,300);x.fillStyle='#07080e';x.beginPath();x.arc(0,0,296,0,7);x.fill();for(let r=112;r<292;r+=3){x.strokeStyle=`rgba(255,255,255,${.035+.06*rnd(r)})`;x.lineWidth=1.4;x.beginPath();x.arc(0,0,r,0,7);x.stroke()}const g=x.createLinearGradient(-100,-100,100,100);g.addColorStop(0,fm(f,'#ffffff',.35));g.addColorStop(1,fm(f,'#000000',.45));x.fillStyle=g;x.beginPath();x.arc(0,0,104,0,7);x.fill();x.fillStyle='rgba(255,255,255,.8)';x.fillRect(-60,-46,120,12);x.fillRect(-40,-24,80,8);x.fillStyle='#07080e';x.beginPath();x.arc(0,0,13,0,7);x.fill()});
function dreh(x,cx,cy,r,w,f){x.save();x.translate(cx,cy);x.shadowBlur=50;x.shadowColor='#000';x.fillStyle='#07080e';x.beginPath();x.arc(0,0,r,0,7);x.fill();x.shadowBlur=0;x.rotate(w);x.drawImage(platte(f),-r,-r,2*r,2*r);x.rotate(-w);x.globalCompositeOperation='lighter';const g=x.createConicGradient(.6,0,0);for(const[a,k]of[[0,0],[.08,.34],[.16,0],[.5,0],[.58,.24],[.66,0],[1,0]])g.addColorStop(a,`rgba(190,230,255,${k})`);x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,2*PI);x.moveTo(r*.36,0);x.arc(0,0,r*.36,0,2*PI);x.fill('evenodd');x.restore()}
const HUE={};const huelle=u=>{const h=HUE[u]??=(()=>{const i=new Image();if(/^http/.test(u))i.crossOrigin='anonymous';/* sonst sperrt der Browser die Leinwand fuer die 3D-Wand */i.src=u;return i})();return h.complete&&h.naturalWidth?h:null};
GS.wand.anspiel={show:()=>'',
 dran:s=>s.auf||s.stufe<0||s.sperre[0]===s.sperre[1]?null:s.sperre[0]?1:0,
 steht:s=>!s.liste[s.nr]?'Songs aussuchen!':s.auf?s.wer===null?'Kein Punkt':'Nach '+sek(ST[Math.max(0,s.stufe)]):s.stufe<0?'Ohren auf!':sek(ST[s.stufe]),
 male(x,s,c,{t,seit,ev}){const so=s.liste[s.nr],b=ev.buzz,tn=seit('as-nr',s.nr),ts=seit('as-st',s.nr+'/'+s.stufe),tl=seit('as-lf',s.nr+'/'+s.lauf),ta=seit('as-auf',s.nr+'/'+s.auf),tb=seit('as-bz',b?b.i+'-'+b.j:''),auf=s.auf,an=s.stufe>=0;
  x.save();x.beginPath();x.rect(-20,-10,1960,714);x.clip();
  if(!so){welle(x,3,t,-10,1930,HIM,1,.35,.7,CY,(t*300)%2300);M.t3(x,'Noch keine Songs',960,250,190,{u:HIM,se:'#0a2a78',vy:800});M.txt(x,'Der Host muss erst welche aussuchen',960,480,70,{gl:26,gf:'#000000'});x.restore();return}
  const d=an?ST[s.stufe]:0,D=Math.max(.2,d),lauf=an&&!auf&&!b&&tl<D,f=b?M.TEAM[b.i].f:HIM,vorB=an?(s.stufe>0?BREIT[s.stufe-1]:0):0,br=an?BREIT[s.stufe]:0;let sp=mi(vorB,br,feder(0,.38,ts));if(!an)sp=0;const auB=an?br:6;if(auf)sp=mi(auB,2100,aus(.05,.6,ta));
  const l=960-sp/2,r=960+sp/2,tt=b?t-tb:t,kopf=auf?((t*620)%2500)-200:lauf?mi(l,r,kl(tl/D)):null,blitz=an&&!auf?Math.exp(-tl*(d<.3?5:3.2)):0;
  /* dunkle Glasfluegel, links rot und rechts blau angehaucht */
  for(const i of[0,1]){const a=i?r:-20,e=i?1940:l;if(e<=a)continue;const g=x.createLinearGradient(i?1940:-20,0,960,0);g.addColorStop(0,'rgba(3,6,20,.12)');g.addColorStop(.55,'rgba(2,5,18,.55)');g.addColorStop(1,'rgba(2,4,14,.84)');x.fillStyle=g;x.fillRect(a,-10,e-a,714)}
  const ruh=b?M.TEAM[b.i].f:'#4f9dff',ra=(b?.30:.40)+.25*blitz;welle(x,s.nr,tt,-20,l,ruh,0,ra,.94);welle(x,s.nr,tt,r,1940,ruh,0,ra,.94);
  /* Lichtfront: jedes Abspielen jagt als heller Streifen nach aussen durch die dunkle Welle */
  if(an&&!auf&&tl<1.1){const p=tl*1100;welle(x,s.nr,tt,Math.max(-20,l-p),Math.max(-20,l-p+170),f,1,.75*(1-tl/1.1),1);welle(x,s.nr,tt,Math.min(1940,r+p-170),Math.min(1940,r+p),f,1,.75*(1-tl/1.1),1)}
  /* Puls laeuft durch die schlafende Welle */
  if(!an){const p=(t*.32%1)*1200;for(const q of[-1,1])welle(x,s.nr,t,960+(q>0?p:-p-150),960+(q>0?p+150:-p),HIM,1,.45*(1-p/1200),.94)}
  [0,1].forEach(i=>{const tg=seit('as-g'+i,s.nr+'/'+s.sperre[i]);if(s.sperre[i]&&!auf)gesperrt(x,i,tg,i?r:l)});
  if(an||auf){/* im Spalt: Licht und die leuchtende Welle */
   if(sp>1){const g=x.createLinearGradient(l,0,r,0);const k=(auf?.55:.5+.35*blitz)*(auf?1:1);g.addColorStop(0,fa(f,.85*k));g.addColorStop(.5,fa(fm(f,'#02081e',.55),.8*k));g.addColorStop(1,fa(f,.85*k));x.fillStyle=g;x.fillRect(l,-10,sp,714);
    /* Scheinwerfer, die im Spalt kreisen */if(!auf&&sp>30){x.save();x.beginPath();x.rect(l,-10,sp,714);x.clip();for(let i=0;i<5;i++)M.kegel(x,960+(i-2)*sp*.3,740,PI+.5*Math.sin(tt*(.7+i*.13)+i*2.1),900,130,i%2?'#ffffff':f,.4+.4*blitz);M.fleck(x,960,CY,sp*.62+120,f,.7,330);x.restore()}}
   const hell=lauf||auf?1:.72+.10*Math.sin(tt*2.2);welle(x,s.nr,tt,l,r,auf&&s.wer!==null?M.TEAM[s.wer].f:f,1,auf?mi(1,.42,st(.6,1.1,ta)):hell,auf?1.06:1,auf?mi(CY,350,st(.4,1,ta)):CY,kopf);
   if(!auf||ta<.7){const k=(auf?1-st(.4,.7,ta):1)*(.8+.2*Math.sin(t*3));faecher(x,l,r,f,(.55+.9*blitz+(b?.5*Math.exp(-tb*3):0))*k,tt);if(s.stufe<=0&&!auf)kante(x,960,f,1,7+16*blitz);else{kante(x,l,f,.9*k,6);kante(x,r,f,.9*k,6)}}
   if(lauf&&sp>40){M.fleck(x,kopf,CY,260,'#ffffff',.8,330);kante(x,kopf,'#ffffff',.9,5)}
   if(blitz>.02){M.fleck(x,960,CY,280+sp*.6+500*blitz,f,blitz,300+300*blitz);M.linie(x,960-1100*blitz-sp/2,CY,960+1100*blitz+sp/2,CY,f,3,blitz)}
   /* Druckwellen beim Abspielen */if(!auf&&!b)for(let i=0;i<3;i++){const u=tl-i*.12,R=sp/2+u*1500;if(u>0&&u<.9){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.55*(1-u/.9);x.strokeStyle=f;x.lineWidth=5;for(const q of[-1,1]){x.beginPath();x.ellipse(960,CY,R,R*.8,0,q>0?-.8:PI-.8,q>0?.8:PI+.8);x.stroke()}x.restore()}}
   if(b)for(let i=0;i<4;i++){const u=(tb-i*.10)/.8;if(u>0&&u<1){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=1-u;x.strokeStyle=f;x.lineWidth=16*(1-u)+2;x.beginPath();x.arc(960,CY,sp/2+u*1200,0,7);x.stroke()}x.restore()}}
  /* Zeitleiste: jede Stufe ein Spalt in ihrer echten Breite */
  if(!auf){const Y=632,X=i=>960+(i-3)*204;const g=x.createLinearGradient(0,548,0,704);g.addColorStop(0,'rgba(2,4,16,0)');g.addColorStop(.45,'rgba(2,4,16,.80)');g.addColorStop(1,'rgba(2,4,16,.92)');x.fillStyle=g;x.fillRect(-20,548,1960,160);
   ST.forEach((q,i)=>{const j=i===s.stufe,w=i<s.stufe,k=j?feder(0,.35,ts):1,cx=X(i);if(j)M.fleck(x,cx,Y,150,f,.75*k,90);M.txt(x,z(q),cx,Y-14,j?mi(58,96,k):58,{f:j?'#ffffff':w?HIM:'#8ea6c4',gl:j?24:0,gf:f});x.save();x.globalCompositeOperation='lighter';x.fillStyle=j?'#ffffff':w?HIM:'#33496a';const u=[3,10,18,30,56,96,150][i];x.fillRect(cx-u/2,Y+50,u,j?9:6);x.restore()})}
  if(!an&&!auf){kante(x,960,HIM,.45+.25*Math.sin(t*2.4),4);const k=feder(.05,.5,tn);M.t3(x,'Song '+(s.nr+1),960,CY,270,{o:'#ffffff',u:HIM,se:'#0b2f8e',ne:HIM,vy:760,k})}
  if(auf){const im=s.bild&&huelle(s.bild),cx=330,cy=320,k=aus(.35,.85,ta),wer=s.wer;
   const g=x.createLinearGradient(0,0,1920,0);g.addColorStop(0,'rgba(2,5,18,.25)');g.addColorStop(.3,'rgba(2,5,18,.66)');g.addColorStop(.75,'rgba(2,5,18,.66)');g.addColorStop(1,'rgba(2,5,18,.15)');x.globalAlpha=st(.4,.9,ta);x.fillStyle=g;x.fillRect(-20,-10,1960,714);x.globalAlpha=1;
   const bx=mi(-460,cx,k);if(im){dreh(x,bx+mi(0,118,aus(.8,1.4,ta)),cy,196,t*2.4,HIM);x.save();x.translate(bx-46,cy);x.rotate(-.05+.012*Math.sin(t*.9));x.shadowBlur=60;x.shadowColor='#000';x.drawImage(im,-205,-205,410,410);x.shadowBlur=0;x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=4;x.strokeRect(-205,-205,410,410);x.restore()}else dreh(x,bx,cy,236,t*2.4,wer===null?HIM:M.TEAM[wer].f);
   const X=1215,B=1210,[Z,h]=GS.anspiel.zeilen(so.t,230,B,3,Math.min(400,380)),gl=h*1.26,y0=so.k?250:300;Z.forEach((q,i)=>M.t3(x,q,X,y0+(i-(Z.length-1)/2)*gl,h,{u:'#ffb01a',se:'#7a3200',ne:'#ffb01a',vx:X,vy:820,k:feder(.42+i*.1,.82+i*.1,ta)}));
   const y1=y0+(Z.length-1)/2*gl+h/2+Math.min(100,h*.4+38),al=aus(.85,1.2,ta);M.txt(x,so.k,X,Math.min(566,y1),M.pass(so.k,72,B),{al,gl:24,gf:'#000000'});
   const S=wer===null?null:c.teams[wer].name;if(S){const k2=feder(1.15,1.55,ta),h2=M.pass(S,54,760),w2=M.br(S,h2)+h2*1.2,T=M.TEAM[wer];x.save();x.translate(X,646);x.scale(k2,k2);const v=x.createLinearGradient(0,-46,0,46);v.addColorStop(0,fm(T.f,'#ffffff',.16));v.addColorStop(1,T.d);x.shadowBlur=40;x.shadowColor=T.f;x.fillStyle=v;M.rr(x,-w2/2,-46,w2,92,16);x.fill();x.shadowBlur=0;M.txt(x,S,0,0,h2);x.restore()}}
  x.restore()}};
})();
