/* Sudoku auf der LED-Wand: links das Gitter von Rot, rechts das von Blau, aber nur als Lichter. Buchstaben stehen nie auf dem Bildschirm, sonst schreibt der andere ab.
   Dazwischen das Loesungswort, das erst am Ende aufgeht. */
(function(){
const M=GS.mal,{aus,st,feder,mi,kl,fa,fm}=M,GO='#ffb01a',HI='#2fb4ff',G=GS.sudoku;
const gitter=(x,X,Y,k,f,male)=>{const w=k*9;x.save();x.fillStyle='rgba(3,4,16,.86)';x.shadowBlur=60;x.shadowColor=fa(f,.7);M.rr(x,X-14,Y-14,w+28,w+28,20);x.fill();x.restore();x.save();x.fillStyle=fa(GO,.16);x.fillRect(X,Y+4*k,w,k);x.restore();
 for(let q=0;q<81;q++)male(q,X+(q%9+.5)*k,Y+((q/9|0)+.5)*k);
 for(let i=0;i<=9;i++){const d=i%3===0;x.fillStyle=d?fm(f,'#ffffff',.35):'rgba(255,255,255,.16)';const b=d?4:1.5;x.fillRect(X+i*k-b/2,Y,b,w);x.fillRect(X,Y+i*k-b/2,w,b)}
 x.save();x.strokeStyle=GO;x.lineWidth=5;x.shadowBlur=22;x.shadowColor=GO;x.strokeRect(X,Y+4*k,w,k);x.restore()};
GS.wand.sudoku={show:()=>'',
 steht:s=>s.phase==='bereit'?'Handys bereit?':s.phase==='los'?'Wer findet das Wort?':s.fest?'Wort gefunden!':'Gefunden hat es …',
 male(x,s,c,{t,seit}){const tp=seit('su-p',s.phase),ohne=!GS.irgendeinHandy(c)&&!s.zeigGitter,ende=s.phase==='ende';
  x.save();x.beginPath();x.rect(-20,-10,1960,714);x.clip();x.fillStyle='rgba(2,4,20,.5)';x.fillRect(-20,-10,1960,714);
  if(s.phase==='los'&&ohne){/* ohne Handys: das Raetsel zum Abmalen */const k=70;gitter(x,645,28,k,HI,(q,X,Y)=>{if(s.vor[q]!=='.')M.txt(x,s.abc[s.vor[q]],X,Y,40)});M.txt(x,'Malt es ab',320,250,70,{gl:20,gf:HI});M.txt(x,'Buchstaben:',320,360,40,{al:.8});M.txt(x,[...s.abc].join(' '),320,430,M.pass([...s.abc].join(' '),52,500),{f:'#ffe2a6'});M.txt(x,'Mitte = Wort',1600,340,70,{f:'#ffe2a6',gl:20,gf:GO});x.restore();return}
  const k=64,Y=62;
  for(const i of[0,1]){const T=M.TEAM[i],X=i?1920-70-k*9:70,sieg=ende&&s.sieger===i,matt=ende&&!sieg;x.save();if(matt)x.globalAlpha=.45;
   gitter(x,X,Y,k,T.f,(q,cx,cy)=>{const vor=s.vor[q]!=='.',da=s.feld[i][q]!=='.',u=seit('su'+i+'-'+q,da),mitte=(q/9|0)===4,ein=s.phase==='bereit'?0:st(0,.35,tp-(q%9+(q/9|0))*.035);
    if(sieg){const v=tp-.25-(q%9+(q/9|0))*.09;if(v>0){const z=feder(0,.35,v);x.save();x.translate(cx,cy);x.scale(z,z);x.fillStyle=mitte?GO:fm(T.f,'#000000',.12);M.rr(x,-k/2+5,-k/2+5,k-10,k-10,8);x.fill();M.txt(x,s.abc[s.loes[q]],0,0,34,{f:mitte?'#2a1200':'#ffffff'});x.restore();return}}
    if(!da||!ein)return;const p=vor?1:feder(0,.3,u),b=vor?0:Math.exp(-u*2.2);x.save();x.translate(cx,cy);x.scale(p*ein,p*ein);x.fillStyle=vor?'rgba(170,185,235,.30)':fm(T.f,'#ffffff',.1+.6*b);if(!vor){x.shadowBlur=14+40*b;x.shadowColor=T.f}M.rr(x,-k/2+7,-k/2+7,k-14,k-14,8);x.fill();x.restore()});
   x.restore()}
  /* Mitte: Wort und Rest */
  const mx=960,sl=54,wb=9*sl,w0=mx-wb/2,wy=ende?330:200;M.txt(x,'Das Wort in der Mitte',mx,ende?230:110,44,{f:'#ffe2a6',gl:20,gf:'#000000'});
  if(!ende)for(let q=0;q<9;q++){const l=.5+.5*Math.sin(t*2.2-q*.5);x.fillStyle='rgba(4,4,16,.85)';M.rr(x,w0+q*sl+4,wy-42,sl-8,84,8);x.fill();x.strokeStyle=fa(GO,.45+.4*l);x.lineWidth=3;x.stroke();M.txt(x,'?',w0+(q+.5)*sl,wy,46,{f:fm(GO,'#ffffff',.3),al:.5+.5*l})}
  else for(let q=0;q<9;q++){const v=tp-1.5-q*.13,z=kl(v/.3);x.save();x.translate(w0+(q+.5)*sl,wy);x.scale(Math.abs(Math.cos(z*Math.PI))+.02,1+.25*Math.sin(z*Math.PI));const an=z>.5;x.fillStyle=an?GO:'rgba(4,4,16,.85)';x.shadowBlur=an?34:0;x.shadowColor=GO;M.rr(x,-sl/2+3,-52,sl-6,104,8);x.fill();x.shadowBlur=0;M.txt(x,an?s.wort[q]:'?',0,0,an?66:46,{f:an?'#2a1200':'#ffe2a6'});x.restore()}
  if(s.phase==='los')for(const i of[0,1]){const n=G.leer(s.feld[i]),T=M.TEAM[i],u=seit('su-n'+i,n),X=mx+(i?130:-130);M.txt(x,'noch',X,345,34,{al:.85,gl:14,gf:'#000000'});M.t3(x,String(n),X,445,118,{o:'#ffffff',u:fm(T.f,'#ffffff',.2),se:T.d,ne:T.f,vx:960,vy:800,k:1+.2*Math.exp(-u*7)});if(s.wortDa[i]){const q=seit('su-w'+i,true),z=feder(0,.4,q);x.save();x.translate(X,575);x.scale(z,z);x.fillStyle=GO;x.shadowBlur=30;x.shadowColor=GO;M.rr(x,-112,-30,224,60,12);x.fill();x.shadowBlur=0;M.txt(x,'Hat das Wort',0,0,32,{f:'#2a1200'});x.restore()}}
  if(s.phase==='bereit'){M.txt(x,'Neun Buchstaben',mx,370,56,{gl:20,gf:'#000000'});M.txt(x,'ein Gitter, ein Wort',mx,450,56,{gl:20,gf:'#000000'})}
  if(ende){const a=tp-2.8,T=M.TEAM[s.sieger];if(a>0)M.t3(x,'Wort gefunden!',mx,520,M.pass('Wort gefunden!',80,540),{o:'#ffffff',u:fm(T.f,'#ffffff',.2),se:T.d,ne:T.f,vx:960,vy:800,k:feder(0,.45,a)})}
  x.restore()}};
})();
