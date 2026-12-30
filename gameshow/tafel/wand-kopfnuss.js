/* Kopfnuss auf der LED-Wand: in der Mitte das Raetsel, links und rechts, wie weit jeder Spieler ist. Loesungen sieht man erst am Ende.
   Vor dem Start loest sich in der Mitte ein Mini-Raetsel von selbst, damit jeder sieht, wie es geht. */
(function(){
const M=GS.mal,{st,feder,mi,kl,fa,fm}=M,GO='#ffb01a',MI='#1fdba0',K=GS.kopfnuss,R=GS.raetsel;
const MEM={};const mem=k=>{for(const q in MEM)if(q!==k&&Object.keys(MEM).length>6)delete MEM[q];return MEM[k]??={}};
/* Raetsel mittig in ein Feld malen */
const brett=(x,e,L,z,o,cx,cy,B,H)=>{const[w,h]=e.masse(L),k=Math.min(B/w,H/h);x.save();x.translate(cx-w*k/2,cy-h*k/2);x.scale(k,k);e.male(x,L,z,{tv:true,...o});x.restore()};
/* Mini-Raetsel, das sich immer wieder selbst loest */
function demo(x,a,t,cx,cy,B,H){const L=GS_RAETSEL.probe[a==='licht2'?'licht':a],e=R[a==='licht2'?'licht':a],u=t%7,m=mem('demo-'+a+(t/7|0));let z=e.anfang(L),auf=-1;
 if(a.startsWith('licht')){const P=L.loes.map((p,i)=>{const q=st(.7+i*1.5,1.7+i*1.5,u);return q<=.05?null:[mi(200,p[0],q),mi(2,p[1],q)]});z=P.map(p=>p?Math.round(p[0]*10)+','+Math.round(p[1]*10):'-').join(';')}
 else if(a==='laser'){const d=[...z].map((c,i)=>c!==L.loes[i]&&L.tipp.includes(i)?i:-1).filter(i=>i>=0);z=[...z].map((c,i)=>{const k=d.indexOf(i);return k>=0&&u>1+k*1.1?L.loes[i]:c}).join('')}
 else if(a==='murdoku')z=e.schreib(L.loes.map((f,i)=>u>.8+i*.9?f:null));
 else{const D=e.weg(L);for(let k=0;k<4;k++)if(u>1+k*1.1&&D.get(z))z=e.nachb(L,z).map(q=>q[0]).find(q=>D.get(q)===D.get(z)-1)}
 if(a!=='murdoku'&&e.fertig(L,z)){m.seit??=t;auf=t-m.seit-.4;if(auf<0)auf=-1}else if(a==='murdoku'&&u>4)auf=u-4;
 brett(x,e,L,z,{t,mem:m,auf},cx,cy,B,H)}
/* Was heisst "neben"? Pflanze an der Wand: gruen = daneben, rot = schraeg oder hinter der Wand */
function neben(x,t,tp){const Mu=R.murdoku,Q=150,X0=130,Y0=112,zelle=(a,b)=>[X0+(a+.5)*Q,Y0+(b+.5)*Q];x.save();x.shadowBlur=40;x.shadowColor='rgba(31,219,160,.4)';x.fillStyle='#0b0a18';M.rr(x,X0-14,Y0-14,4*Q+28,3*Q+28,14);x.fill();x.restore();
 for(let a=0;a<4;a++)for(let b=0;b<3;b++){x.fillStyle=a<3?'#1f5a52':'#5a2f6b';x.fillRect(X0+a*Q,Y0+b*Q,Q,Q);x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=2;x.strokeRect(X0+a*Q,Y0+b*Q,Q,Q)}
 x.strokeStyle='#f3efff';x.lineWidth=10;x.lineCap='round';x.strokeRect(X0,Y0,4*Q,3*Q);x.beginPath();x.moveTo(X0+3*Q,Y0);x.lineTo(X0+3*Q,Y0+3*Q);x.stroke();
 x.save();x.translate(...zelle(2,1));x.scale(2.3,2.3);Mu.moebel(x,'P');x.restore();
 [[1,1,1,.8],[2,0,1,1.1],[2,2,1,1.4],[1,0,0,2.4],[1,2,0,2.7],[3,1,0,3.8]].forEach(([a,b,ja,ab])=>{const k=feder(ab,ab+.4,tp);if(k<=0)return;const[cx,cy]=zelle(a,b);x.save();x.translate(cx,cy);x.scale(k,k);x.shadowBlur=26;x.shadowColor=ja?'#34f08a':'#ff3b3b';x.fillStyle=ja?'#17a35a':'#c22334';x.beginPath();x.arc(0,0,46,0,7);x.fill();x.shadowBlur=0;x.strokeStyle='#fff';x.lineWidth=11;x.lineCap=x.lineJoin='round';x.beginPath();if(ja){x.moveTo(-20,2);x.lineTo(-5,18);x.lineTo(22,-16)}else{x.moveTo(-16,-16);x.lineTo(16,16);x.moveTo(16,-16);x.lineTo(-16,16)}x.stroke();x.restore()});
 const cx=1330;M.t3(x,'Was heißt „neben“?',cx-60,132,M.pass('Was heißt „neben“?',112,800),{u:MI,se:'#04553c',ne:MI,vx:960,vy:800,k:feder(0,.5,tp)});
 [['Direkt daneben, im selben Raum',.8,'#8dffb8'],['Schräg zählt nicht',2.4,'#ff9aa2'],['Durch die Wand zählt nicht',3.8,'#ff9aa2']].forEach(([z,ab,f],i)=>M.txt(x,z,cx,250+i*74,M.pass(z,60,980),{f,al:st(ab,ab+.3,tp),gl:22,gf:'#000000'}));
 [['Belegt',['P','W','K','M','D'],0,'#ff9aa2'],['Hier darf man stehen',['R','A','S'],1,'#8dffb8']].forEach(([n,L,r,f])=>{const al=st(4.8+r*.5,5.2+r*.5,tp),X=r?1590:1070;x.save();x.globalAlpha=al;M.txt(x,n,X,474,44,{f,al,gl:18,gf:'#000000'});L.forEach((c,i)=>{const px=X+(i-(L.length-1)/2)*98;x.fillStyle='rgba(10,30,40,.85)';M.rr(x,px-44,512,88,100,14);x.fill();x.save();x.translate(px,562);x.scale(1.35,1.35);Mu.moebel(x,c);x.restore()});x.restore()})}
GS.wand.kopfnuss={show:()=>'',
 dran:s=>s.phase==='ende'?s.sieger:null,
 steht:s=>s.phase==='erkl'?'So geht Murdoku':s.phase==='bereit'?K.ART[K.art(s)][0]:s.phase==='los'?s.ueben?'Zum Üben':'Wer löst es zuerst?':K.art(s)==='murdoku'?'Täter: '+K.level(s).p[K.level(s).taeter][0]:s.sieger===null?'So geht’s':'Gelöst!',
 male(x,s,c,{t,seit}){const a=K.art(s),A=K.ART[a],L=K.level(s),e=K.E(s),tp=seit('kn-p',s.nr+s.phase),ende=s.phase==='ende';
  x.save();x.beginPath();x.rect(-20,-10,1960,714);x.clip();x.fillStyle='rgba(2,10,18,.5)';x.fillRect(-20,-10,1960,714);
  if(s.phase==='erkl'){neben(x,t,tp);x.restore();return}
  if(s.phase==='bereit'){demo(x,a,t,520,346,760,640);const cx=1370;M.txt(x,s.plan.length>4?`Rätsel ${s.nr+1}`:'Übung',cx,130,54,{f:'#8dffd6',gl:20,gf:'#000000'});M.t3(x,A[0],cx,250,M.pass(A[0],150,900),{u:MI,se:'#04553c',ne:MI,vx:960,vy:800,k:feder(0,.5,tp)});A.slice(1).forEach((z,i)=>M.txt(x,z,cx,420+i*86,M.pass(z,56,940),{al:st(.3+i*.25,.7+i*.25,tp),gl:22,gf:'#000000'}));x.restore();return}
  const m=mem('spiel'+s.nr+(s.lauf||''));brett(x,e,L,ende?s.loesung:e.anfang(L),{t,mem:m,auf:ende&&s.loesung?tp-(a==='murdoku'?.6:.35):-1,hilfe:0},960,346,800,672);
  for(const i of[0,1]){const T=M.TEAM[i],cx=i?1650:270,sieg=ende&&s.sieger===i,g=x.createRadialGradient(cx,330,20,cx,330,330);g.addColorStop(0,fa(T.f,sieg?.7:.26));g.addColorStop(1,fa(T.f,0));x.fillStyle=g;x.fillRect(cx-330,0,660,704);
   const na=c.teams[i].name;M.t3(x,na,cx,92,M.pass(na,68,430),{u:fm(T.f,'#ffffff',.25),se:T.d,ne:T.f,vx:960,vy:800});
   for(const j of[0,1]){const y=235+j*215,n=c.teams[i].spieler[j]||'Spieler '+(j+1),[p,w]=K.wieweit(s,i,j),v=seit('kn'+i+j,s.nr+w),z=Math.exp(-v*4),ich=ende&&s.wer?.[0]===i&&s.wer[1]===j,da=s.da[i][j]||ich,X=cx-215,B=430;x.save();if(ende&&!ich)x.globalAlpha=.4;
    x.fillStyle='rgba(4,5,18,.82)';M.rr(x,X-14,y-66,B+28,170,18);x.fill();if(ich){x.save();x.strokeStyle=GO;x.lineWidth=6;x.shadowBlur=34;x.shadowColor=GO;M.rr(x,X-14,y-66,B+28,170,18);x.stroke();x.restore()}
    M.txt(x,n,X+8,y-26,M.pass(n,46,B-16),{a:'left'});x.fillStyle='rgba(255,255,255,.12)';M.rr(x,X+8,y+10,B-16,22,11);x.fill();const q=da?1:p;if(q>.01){x.save();x.fillStyle=da?GO:fm(T.f,'#ffffff',.15+.5*z);x.shadowBlur=14+30*z;x.shadowColor=da?GO:T.f;M.rr(x,X+8,y+10,Math.max(22,(B-16)*q),22,11);x.fill();x.restore()}M.txt(x,da?'Gelöst!':w,X+8,y+70,40,{a:'left',f:da?'#ffd36a':'#dfe6ff',al:.95});x.restore()}}
  x.restore()}};
})();
