/* Flagge zeigen auf der LED-Wand: verdeckte Flagge in der Mitte, Gucklöcher gehen wie eine Blende auf, darunter die Punkteleiter. Beim Aufloesen wachsen alle Loecher zusammen und die Flagge weht. */
(function(){
const M=GS.mal,{st,aus,feder,mi,kl,fa,fm,PI}=M,GO='#ffb01a',LI='#9670ff',F=GS.flagge,W=780,H=585,X0=960-W/2,Y0=22,R=.062*W;
const B={};const flagge=k=>{const b=B[k]??=(()=>{const o={},i=new Image();i.onload=()=>{o.c=M.lw(W*1.5,H*1.5,x=>x.drawImage(i,0,0,W*1.5,H*1.5))};i.src=F.bild(k);return o})();return b.c};
/* Abdeckung: dunkle Wand mit laufenden Schraegstreifen und Fragezeichen */
function decke(x,t){x.fillStyle='#0b0a22';x.fillRect(X0,Y0,W,H);x.save();x.beginPath();x.rect(X0,Y0,W,H);x.clip();x.fillStyle=fa(LI,.13);const o=t*14%72;for(let q=-10;q<24;q++){x.beginPath();x.moveTo(X0+q*72+o,Y0);x.lineTo(X0+q*72+36+o,Y0);x.lineTo(X0+q*72+36+o-H*.6,Y0+H);x.lineTo(X0+q*72+o-H*.6,Y0+H);x.fill()}M.fleck(x,960,Y0+H/2,420,LI,.32,200);x.restore();M.txt(x,'?',960,Y0+H/2,300,{f:'#ffffff',al:.10+.03*Math.sin(t*2)})}
/* wehende Flagge, k = wie stark */
function weht(x,c,t,k){const n=78,b=W/n;for(let q=0;q<n;q++){const u=q/n,p=t*3.4-u*8,y=Math.sin(p)*13*k*(.25+u),l=Math.cos(p)*k*(.25+u);x.drawImage(c,q*b*1.5,0,b*1.5,H*1.5,X0+q*b,Y0+y,b+.8,H);x.fillStyle=l>0?`rgba(0,0,0,${l*.26})`:`rgba(255,255,255,${-l*.17})`;x.fillRect(X0+q*b,Y0+y,b+.8,H)}}
function kreuz(x,X,Y,t,f){x.save();x.translate(X,Y);x.shadowBlur=26;x.shadowColor=f;x.strokeStyle='#ffffff';x.lineWidth=6;x.beginPath();x.arc(0,0,R*(1+.05*Math.sin(t*6)),0,7);x.stroke();x.rotate(t*.6);x.strokeStyle=f;x.lineWidth=9;for(let q=0;q<4;q++){x.beginPath();x.moveTo(R*.72,0);x.lineTo(R*1.3,0);x.stroke();x.rotate(PI/2)}x.restore()}
const chip=(x,s,X,Y,f,tf='#ffffff',k=1,h=40)=>{const w=M.br(s,h)+56;x.save();x.translate(X,Y);x.scale(k,k);x.shadowBlur=30;x.shadowColor=f;x.fillStyle=f;M.rr(x,-w/2,-h*.85,w,h*1.7,14);x.fill();x.shadowBlur=0;M.txt(x,s,0,0,h,{f:tf});x.restore()};
GS.wand.flagge={show:()=>'',
 dran:s=>s.phase==='offen'&&!F.voll(s)?s.dran:s.wer&&s.phase!=='auf'?s.wer[0]:null,
 steht(s){const w=F.wert(s),p=w===1?'1 Punkt':w+' Punkte';return s.phase==='bereit'?'Welche Flagge?':s.phase==='auf'?F.NAME[F.code(s)]:s.phase==='antwort'?'Welches Land?':'Noch '+p},
 male(x,s,c,{t,seit}){const k=F.code(s),bild=flagge(k),tn=seit('fl-n',s.nr),tp=seit('fl-p',s.nr+s.phase+s.falsch),offen=s.phase==='auf';if(s.liste.length>1)flagge(s.liste[(s.nr+1)%s.liste.length]);
  x.save();x.beginPath();x.rect(-20,-10,1960,714);x.clip();x.fillStyle='rgba(3,3,18,.55)';x.fillRect(-20,-10,1960,714);
  /* Rahmen */x.save();x.shadowBlur=60;x.shadowColor=offen&&s.sieger!==null?M.TEAM[s.sieger].f:LI;x.fillStyle='#04040f';M.rr(x,X0-14,Y0-14,W+28,H+28,20);x.fill();x.restore();
  const u=offen?tp-.15:-1,weg=offen?kl(u/1.15):0;
  if(weg<1){decke(x,t);if(bild&&(s.loch.length||offen)){const kr=s.loch.map((l,q)=>{const a=seit('fl-l'+q,s.nr+'/'+l.join());return[X0+l[0]*W,Y0+l[1]*H,R*feder(0,.45,a),a,l[2]]});if(offen&&!kr.length)kr.push([960,Y0+H/2,0,9,0]);
    x.save();x.beginPath();x.rect(X0,Y0,W,H);x.clip();x.beginPath();for(const[a,b,r]of kr){const g=r+Math.pow(kl(u/1.15),2.2)*1000;x.moveTo(a+g,b);x.arc(a,b,g,0,7)}x.clip();x.drawImage(bild,X0,Y0,W,H);x.restore();
    if(!offen)for(const[a,b,r,z,i]of kr){x.save();x.beginPath();x.rect(X0-4,Y0-4,W+8,H+8);x.clip();const g=Math.exp(-z*3);x.strokeStyle=fm('#ffffff',M.TEAM[i].f,.35);x.lineWidth=5+8*g;x.shadowBlur=12+50*g;x.shadowColor=M.TEAM[i].f;x.beginPath();x.arc(a,b,r,0,7);x.stroke();if(g>.02){x.globalAlpha=g;x.lineWidth=4;x.beginPath();x.arc(a,b,r+90*(1-g),0,7);x.stroke()}x.restore()}}
   if(s.ziel&&s.phase==='offen')kreuz(x,X0+s.ziel[0]*W,Y0+s.ziel[1]*H,t,M.TEAM[s.dran].f)}
  else if(bild)weht(x,bild,t,st(0,.8,u-1.15));
  /* Punkteleiter */const w=F.wert(s),n=s.loch.length,by=652,bw=W/10;for(let q=0;q<10;q++){const v=10-q,jetzt=v===w&&s.phase!=='bereit',alt=v>w,z=jetzt?seit('fl-w',s.nr+'/'+w+n):9,p=1+.25*Math.exp(-z*6);x.save();x.translate(X0+(q+.5)*bw,by);x.scale(jetzt?p*1.12:1,jetzt?p*1.12:1);x.fillStyle=jetzt?GO:alt?'rgba(8,8,28,.7)':'rgba(40,34,92,.95)';if(jetzt){x.shadowBlur=36;x.shadowColor=GO}M.rr(x,-bw/2+4,-31,bw-8,62,10);x.fill();x.shadowBlur=0;M.txt(x,String(v),0,0,jetzt?52:42,{f:jetzt?'#2a1200':'#ffffff',al:alt?.22:jetzt?1:.8});x.restore()}
  /* links Rot, rechts Blau */
  for(const i of[0,1]){const T=M.TEAM[i],cx=i?1645:275,wer=s.wer?.[0]===i&&s.phase!=='auf',dran=s.phase==='offen'&&!F.voll(s)&&s.dran===i,sp=s.sperre[i],hell=wer||dran||offen&&s.sieger===i,z=seit('fl-t'+i,[s.phase,dran,wer,sp>0].join());
   const g=x.createRadialGradient(cx,330,20,cx,330,330);g.addColorStop(0,fa(T.f,hell?.62:.16));g.addColorStop(1,fa(T.f,0));x.fillStyle=g;x.fillRect(cx-330,0,660,704);
   const na=c.teams[i].name;M.t3(x,na,cx,150,M.pass(na,72,430),{u:fm(T.f,'#ffffff',.25),se:T.d,ne:T.f,vx:960,vy:800});
   if(offen){if(s.sieger===i&&tp>1.5){const q=feder(0,.5,tp-1.5);M.t3(x,'+'+s.bekommt,cx,330,190,{u:GO,se:'#7a3200',ne:GO,vx:960,vy:800,k:q});M.txt(x,s.bekommt===1?'Punkt':'Punkte',cx,470,60,{al:st(1.7,2,tp),gl:18,gf:'#000000'})}}
   else if(wer){const wn=c.teams[i].spieler[s.wer[1]]||na;M.t3(x,wn,cx,350,M.pass(wn,120,430),{u:GO,se:'#7a3200',ne:GO,vx:960,vy:800,k:feder(0,.45,z)});M.txt(x,'sagt das Land'+'.'.repeat(1+Math.floor(t*2)%3),cx,460,46,{al:.9,gl:16,gf:'#000000'})}
   else{if(sp)chip(x,'Gesperrt',cx,300,'#7d1320','#ffffff',feder(0,.4,z),50);else if(dran)chip(x,s.ziel?'zielt …':'sucht ein Loch',cx,300,T.f,'#ffffff',feder(0,.4,z),46);else if(s.phase==='offen')M.txt(x,F.voll(s)?'Letzte Chance!':'darf buzzern',cx,300,46,{al:.75,gl:16,gf:'#000000'});if(sp&&sp<9)M.txt(x,sp===1?'noch 1 Loch':`noch ${sp} Löcher`,cx,380,42,{al:.85,gl:16,gf:'#000000'})}
  }
  x.restore()}};
})();
