/* Pixelbrei auf der LED-Wand: ein echtes Bild, klassisch verpixelt. Die Kloetzchen werden stufenlos kleiner (GS.mosaik in games/pixelbrei.js) */
(function(){
const M=GS.mal,{st,aus,feder,mi,kl,rnd,fa,fm,PI}=M,X=GS.mosaik,D=()=>GS.games.pixelbrei._daten;
const mot=s=>{const[a,i]=s.liste[s.nr],q=D()[a==='d'?'D':'E'][i];X.vor(s);return a==='d'?{e:[q[0],q[1]],name:q[4],teile:[q[2],q[3]]}:{e:[q[0]],name:q[1]}};
GS.pixelMotiv=mot;
/* wie weit das Bild ist (0..1); kn = wie weit der Weg zur Aufloesung schon ist, s.p = Stand beim Erkennen */
const weit=(s,c,ta)=>{const p=X.stand(s,c);return s.auf?mi(p,1,aus(0,.75,ta)):p};
GS.pixelWeit=weit;
/* Bildschirm mit Rahmen und Lichtschein in den Farben des Bildes */
function schirm(x,e,p,cx,cy,g,t,o={}){const hell=o.hell??1;X.rand(e).forEach((f,i)=>M.fleck(x,cx+(i%2?1:-1)*g*.42,cy+(i>1?1:-1)*g*.40,g*.62,fm(f,'#1fdba0',.25),(.42+.06*Math.sin(t*1.7+i))*hell));
 x.save();x.fillStyle='#02080a';M.rr(x,cx-g/2-16,cy-g/2-16,g+32,g+32,20);x.shadowColor='#000';x.shadowBlur=60;x.fill();x.shadowBlur=26;x.shadowColor=o.f||'#1fdba0';x.lineWidth=4;x.strokeStyle=o.f||'#8df5d2';x.stroke();x.shadowBlur=0;x.globalAlpha=hell;X.male(x,e,p,cx,cy,g);
 x.globalAlpha=1;const l=x.createLinearGradient(cx-g/2,cy-g/2,cx+g/2,cy+g/2);l.addColorStop(0,'rgba(255,255,255,.13)');l.addColorStop(.32,'rgba(255,255,255,.02)');l.addColorStop(1,'rgba(0,0,0,.16)');x.fillStyle=l;x.fillRect(cx-g/2,cy-g/2,g,g);
 if(o.blitz>0){x.globalAlpha=o.blitz;x.fillStyle='#fff';x.fillRect(cx-g/2,cy-g/2,g,g)}x.restore()}
/* Balken aus Kloetzchen, die nach rechts immer feiner werden */
function balken(x,cx,y,br,p,t){const h=26;x.save();x.shadowBlur=0;let u=cx-br/2,g=h;for(;u<cx+br/2-2;){const w=Math.max(4,h*Math.pow(1/6,(u-cx+br/2)/br)),z=Math.max(1,Math.round(h/w)),q=(u-cx+br/2)/br,an=q<p,kante=an&&p-q<.02;x.globalAlpha=an?1:.24;x.fillStyle=kante?'#fff':an?fm('#0a7f6a','#8dffdb',q):'#bfe9de';for(let k=0;k<z;k++)x.fillRect(u,y-h/2+k*h/z,w-Math.max(1.2,w*.12),h/z-Math.max(1.2,w*.12));u+=w}x.restore();if(p>0&&p<1)M.fleck(x,cx-br/2+br*p,y,46,'#ffffff',.55+.2*Math.sin(t*6))}
/* loser Pixelstaub, der bei jeder Stufe zum Bild gezogen wird */
function staub(x,t,ts,halb,f,al){x.save();x.globalCompositeOperation='lighter';for(let i=0;i<90;i++){const q=i%2?1:-1,u=(t*(.03+.05*rnd(i))+rnd(i+7))%1,zug=Math.exp(-ts*2.2),d=halb+40+(rnd(i+3)*560)*(1-.55*zug),g=8+30*rnd(i+11)*rnd(i+5),y=20+680*((rnd(i+17)+u*.35)%1);x.globalAlpha=al*(.25+.75*Math.pow(.5+.5*Math.sin(t*2+i),2))*(1-d/760);if(x.globalAlpha<=0)continue;x.fillStyle=f[i%f.length];x.fillRect(960+q*d-g/2,y-g/2,g,g)}x.restore()}
function schloss(x,cx,cy,w,f,t){const k=feder(0,.4,t);x.save();x.translate(cx,cy);x.rotate(-.06);x.scale(k,k);x.fillStyle='rgba(3,4,12,.88)';M.rr(x,-w/2,-66,w,132,20);x.fill();x.lineWidth=6;x.strokeStyle=f;x.shadowBlur=34;x.shadowColor=f;x.stroke();x.restore();M.txt(x,'Gesperrt',cx,cy,68*k,{gl:18,gf:f})}
GS.wand.pixelbrei={show:()=>'',
 steht:s=>s.auf?null:!s.an?(s.liste[s.nr][0]==='d'?'Zwei Bilder, ein Wort':'Augen auf!'):s.scharf?'Schärfer wird es nicht':undefined,
 male(x,s,c,{t,seit,ev}){const m=mot(s),dop=m.e.length>1,ts=seit('px-an',s.nr+'/'+s.an),ta=seit('px-auf',s.nr+'/'+s.auf),mint='#1fdba0',b=ev.buzz,T=ev.game?.timer,p=weit(s,{rest:GS.rest(T),dauer:T?.dauer},ta);
  if(!s.an&&!s.auf){staub(x,t,ts,dop?430:250,[mint,'#0a7f6a','#c9fbe9'],.8);const F=['.###.','#...#','...#.','..#..','.....','..#..'],w=dop?78:92;for(const q of dop?[-1,1]:[0])F.forEach((z,j)=>[...z].forEach((p,i)=>{const v=.04*(i+j)+(q>0?.18:0),k=feder(v,v+.35,ts);if(p!=='#'||k<=0)return;const mx=960+q*330+(i-2)*w,my=345+(j-2.5)*w;x.save();x.translate(mx,my);x.scale(k*(1-.12*Math.pow(.5+.5*Math.sin(t*3-(i+j)*.7),6)),k);x.shadowBlur=34;x.shadowColor=mint;const g=x.createLinearGradient(0,-w/2,0,w/2);g.addColorStop(0,'#d8fff2');g.addColorStop(1,mint);x.fillStyle=g;M.rr(x,-w*.46,-w*.46,w*.92,w*.92,12);x.fill();x.restore()}));if(dop)M.t3(x,'+',960,345,150,{u:mint,se:'#00505c',vy:900,k:feder(.4,.8,ts)});return}
  staub(x,t,s.auf?9:ts,dop?620:330,[mint,'#0a7f6a','#c9fbe9'],b||s.auf?.35:.8);
  if(!s.auf){const gr=dop?480:560,cy=dop?300:318,tb=b?seit('bz',b.i+'-'+b.j):9,k=(b?1+.03*Math.exp(-tb*6):1)*mi(.86,1,feder(0,.35,ts));m.e.forEach((e,i)=>schirm(x,e,p,960+(dop?(i?300:-300):0),cy,gr*k,t,{f:b?M.TEAM[b.i].f:null,blitz:Math.max(0,.9-ts*3)}));if(dop)M.t3(x,'+',960,cy,130,{u:mint,se:'#00505c',vy:900});
   if(!s.scharf)balken(x,960,dop?596:648,dop?1080:560,p,b?0:t);
   [0,1].forEach(i=>{const zu=X.zu(s,i),tg=seit('px-g'+i,s.nr+'/'+zu);if(zu)schloss(x,i?1590:330,dop?600:300,430,M.TEAM[i].f,tg)});return}
  /* Aufloesung */
  if(dop){const k=aus(.0,.5,ta);m.e.forEach((e,i)=>{const cx=960+(i?300:-300)*mi(1,.82,k);schirm(x,e,p,cx,mi(300,188,k),mi(480,300,k),t);M.txt(x,m.teile[i],cx,372,M.pass(m.teile[i],50,420),{al:aus(.5,.8,ta),gl:16,gf:'#000000'})});M.t3(x,'+',960,190,100,{u:mint,se:'#00505c',vy:900});M.t3(x,m.name,960,540,M.pass(m.name,200,1500),{u:'#ffb01a',se:'#7a3200',ne:'#ffb01a',vy:1000,k:feder(.75,1.15,ta)})}
  else{const k=aus(.7,1.2,ta),br=1010,cx=mi(960,470,k);schirm(x,m.e[0],p,cx,332,572,t);const Z=m.name.length>13&&/[- ]/.test(m.name)?m.name.split(/(?<=-)| /):[m.name],h=Math.min(...Z.map(q=>M.pass(q,Z.length>1?170:250,br)));Z.forEach((q,i)=>M.t3(x,q,1310,(s.wer===null?330:285)+(i-(Z.length-1)/2)*h*1.25,h,{u:'#ffb01a',se:'#7a3200',ne:'#ffb01a',vy:900,vx:1310,k:feder(.95+i*.12,1.35+i*.12,ta)}))}
  const u=X.satz(s),al=aus(1.4,1.8,ta);M.txt(x,u,dop?960:1310,dop?694:520,M.pass(u,dop?44:66,1100),{al,gl:20,gf:'#000000',f:s.wer===null?'#fff':fm(M.TEAM[s.wer].f,'#ffffff',.55)})}};
})();
