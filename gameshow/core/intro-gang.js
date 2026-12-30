/* Gemalter Gang unter der Halle plus Shader fuer Figuren und Bild. Wenige Lichter: alle 12 m eine warme Roehre (z=12j+6) und ein grosser Ventilator mit kaltem Licht dahinter (z=12j+10),
   dazu das rote und blaue Leuchten der Laeufer. dicht=1 schaltet alle Roehren ein (Sprint). Die Figuren werfen Schatten auf Boden und Wand. */
(()=>{const{T,PI,V3,kl,st,mix,rnd}=INTRO;
const RAUSCH=`float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.17;}`;
const LICHT=`uniform float aus,t,dicht,dunst,fanan;uniform vec4 roe;uniform vec3 pr,pb,cr,cb,roehre,fan,tief,torf;uniform vec2 kraft;
float an(float k){float z=k*4.+2.,e=roe.x>0.?(abs(z-roe.x)<1.?roe.y:abs(z-roe.z)<1.?roe.w:0.):1.;return e*step(aus,z)*max(dicht,step(abs(mod(k,3.)-1.),.1))*(.92+.08*sin(t*50.+k*9.));}
float fl(float j){float a=fract((t*.42+j*.3)*5.);return fanan*(.5+.5*smoothstep(.0,.3,a)*smoothstep(1.,.7,a));}
float sf(vec3 p,vec3 l,vec3 f){vec2 a=l.xz-p.xz,b=f.xz-p.xz;float s=clamp(dot(a,b)/max(dot(a,a),.001),0.,1.);float d=length(b-a*s),y=mix(p.y,l.y,s);return 1.-smoothstep(.27,.13,d)*smoothstep(1.8,1.6,y);}
float roehren(vec3 p,vec3 n){float k=floor(p.z/4.),s=0.;for(float i=-1.;i<=1.;i++){vec3 L=vec3(0.,2.85,(k+i)*4.+2.),d=L-p;float l=length(d),q=an(k+i)*max(0.,dot(n,d/l)*.9+.1)*smoothstep(.3,.85,d.y/l)/(1.+l*l*.1);if(p.y>2.95)q=an(k+i)*max(0.,-n.y)*1.5/(1.+l*l*.75);
#ifdef SCHATTEN
q*=sf(p,L,pr)*sf(p,L,pb);
#endif
s+=q;}return s;}
float faecher(vec3 p,vec3 n){float j=floor((p.z-4.)/12.),s=0.;for(float i=0.;i<=1.;i++){vec3 L=vec3(2.42,1.75,(j+i)*12.+10.),d=L-p;float l=length(d),q=fl(j+i)*max(0.,dot(n,d/l)*.9+.1)*smoothstep(.0,.75,d.x/l)/(1.+l*l*.09);
#ifdef SCHATTEN
q*=sf(p,L,pr)*sf(p,L,pb);
#endif
s+=q;}return s;}
vec3 lauf(vec3 p,vec3 n){vec3 a=pr-p,b=pb-p;float x=length(a),y=length(b);return cr*kraft.x*max(0.,dot(n,a/x)*.85+.15)/(1.+x*x*1.6)+cb*kraft.y*max(0.,dot(n,b/y)*.85+.15)/(1.+y*y*1.6);}
float hof(vec3 o,vec3 r,float L,vec3 q){q-=o;float b=dot(q,r),h=sqrt(max(dot(q,q)-b*b,.03));return (atan((L-b)/h)+atan(b/h))/h;}
vec3 nebel(vec3 c,vec3 p){vec3 r=p-cameraPosition;float L=length(r);r/=L;c=mix(c,tief,1.-exp(-L*L*.0026));float j=floor(cameraPosition.z/12.),sg=sign(r.z);vec3 g=vec3(0.);for(float i=0.;i<3.;i++){float q=j+i*sg;vec3 a=vec3(0.,2.7,q*12.+6.),b=vec3(2.3,1.75,q*12.+10.);g+=roehre*an(q*3.+1.)*hof(cameraPosition,r,L,a)*.55+fan*fl(q)*hof(cameraPosition,r,L,b)*.45;}return c+g*.02*dunst+torf*hof(cameraPosition,r,L,vec3(0.,1.6,100.))*.5;}`;
const TUPFER=`vec3 h3(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}vec3 tupf(vec3 p){vec3 i=floor(p),f=fract(p),z=vec3(0.);float m=9.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c=-1;c<=1;c++){vec3 g=vec3(a,b,c),h=h3(i+g+50.),d=g+h-f;float q=dot(d,d);if(q<m){m=q;z=h3(i+g+91.);}}return z-.5;}`;
const FIG_V=`#include <common>
#include <skinning_pars_vertex>
attribute float gid;varying vec3 vN,vP,vW;varying float vG;uniform float umr;
void main(){#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vN=normalize(mat3(modelMatrix)*objectNormal);if(umr>.5){float d=distance(w.xyz,cameraPosition);w.xyz+=vN*clamp(d*.0021,.0012,.011);}vP=position;vW=w.xyz;vG=gid;gl_Position=projectionMatrix*viewMatrix*w;}`.replace('void main(){#','void main(){\n#');
const FIG_F=`varying vec3 vN,vP,vW;varying float vG;uniform vec3 jacke,jacke2,hose,schuh,sohle,haut,haar,rand,linie;uniform vec2 blick;uniform float ernst,blitzl,grins,zahn,naht,poster,hell;${RAUSCH}${TUPFER}${LICHT}
float strich(float d,float w){return smoothstep(w,w-fwidth(d)*1.3,d);}
void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);int g=int(vG+.5);vec3 c=haut,gl=vec3(0.);vec3 p=vP;float ax=abs(p.x);
 float pin=fb(vec2(p.x*9.+p.z*14.,p.y*34.)),wob=(pin-.5)*(vG<.5?.1:.34);
 if(g==1){c=jacke;float arm=smoothstep(.165,.172,ax+(p.y-1.4)*.35);c=mix(c,jacke2,arm*step(p.y,1.52));c=mix(c,jacke*.42,strich(abs(p.y-1.012),.014)*step(ax,.2));if(ax>.2){vec2 q=vec2(ax-.172,1.405-p.y);float s=dot(q,vec2(-.8565,.516));gl+=rand*strich(abs(p.z+.012-.0*s),.0075)*step(.0,s)*1.5;c=mix(c,jacke*.42,smoothstep(.985,.98,p.y-(ax-.425)*.6));}else if(p.z>0.){gl+=rand*strich(ax,.0045)*step(p.y,1.42)*1.2;}
  if(ax<.17&&p.z<0.){float w=strich(abs(p.y-1.3+ax*.75),.02)+strich(abs(p.y-1.235+ax*.75),.0085);c=mix(c,jacke2,min(1.,w));}}
 else if(g==2){c=hose;c=mix(c,hose*1.9,strich(abs(p.z-.004),.008)*step(.1,ax));c=mix(c,hose*.5,strich(abs(p.y-.185),.004));}
 else if(g==3){c=schuh;float s=p.z*.9-p.y*.9;c=mix(c,rand*.8,strich(abs(s+.03),.012)*step(p.z,.09));c=mix(c,vec3(.05),strich(abs(fract(p.z*32.)-.5),.2)*step(.03,p.z)*step(p.z,.1)*step(abs(ax-.117),.022)*step(.085,p.y));}
 else if(g==4){c=mix(vec3(.05),sohle,naht);gl+=rand*.55*smoothstep(.034,.03,p.y);}
 else if(g==6){c=haar;c*=.75+.6*smoothstep(.45,.7,ns(vec2(atan(p.x,p.y-1.6)*26.,p.z*7.)));}
 /* Gesicht: gemalt, darum in jeder Naehe scharf */
 float auge=0.;if(g==0&&p.z>.03&&p.y>1.54){float s=sign(p.x);vec2 q=vec2((ax-.0345)/.0175,(p.y-1.6655-(ax-.034)*.12)/.0088);float ober=1.-ernst*.42*(1.15-.55*q.x)-q.x*q.x*.95,unter=-.78*(1.-q.x*q.x);float offen=smoothstep(0.,.12,ober-q.y)*smoothstep(0.,.12,q.y-unter);
  vec2 ir=vec2((ax-.0345)*s-blick.x*.0088,p.y-1.6652-blick.y*.004);float r=length(ir);vec3 w=mix(vec3(.86,.88,.92),vec3(.42,.42,.6),smoothstep(-.1,.9,q.y));w=mix(w,rand*.75+.04,strich(r,.0076));w=mix(w,vec3(.01),strich(r,.0038));w=mix(w,vec3(.02),strich(abs(r-.0076),.0011));w+=2.*strich(length(ir-vec2(.0025,.003)),.0016);
  c=mix(c,haut*.45,smoothstep(1.75,.8,length(q*vec2(.8,.62)-vec2(0.,.25)))*.75);c=mix(c,w,offen);auge=offen;
  float lid=strich(abs(q.y-ober),.2+.1*q.x)*step(abs(q.x),1.12);c=mix(c,vec3(.015,.01,.03),lid);auge*=1.-lid;
  float bx=ax-.012,by=p.y-(1.6845+bx*mix(.12,.3,ernst)-bx*bx*4.-ernst*.0035);c=mix(c,haar*.6,strich(abs(by),.0042*(1.-bx*9.))*step(0.,bx)*step(bx,.052));
  float m=p.y-1.602+ax*ax*2.5+ernst*ax*.05-grins*smoothstep(.006,.027,-p.x)*.0042;c=mix(c,haut*.28,strich(abs(m),.0013)*step(ax,.025));
  if(zahn>.01){vec2 z=vec2(ax/.0215,(p.y-1.6015-ax*ax*4.)/(.0088*zahn));float d=dot(z,z);c=mix(c,vec3(.06,.01,.03),smoothstep(1.35,1.2,d));vec3 za=vec3(.85,.84,.8)*(1.-.5*strich(abs(fract(p.x*130.)-.5),.06));c=mix(c,za,smoothstep(1.,.85,d)*smoothstep(.02,.1,abs(z.y)));}c=mix(c,haut*vec3(.78,.5,.52),strich(abs(m),.0085)*step(ax,.021)*.55*(1.-zahn));
  c=mix(c,rand*.9,strich(abs(p.y-1.64-(ax-.05)*.25),.0042)*step(.038,ax)*step(ax,.068)*.9);}
 /* Licht in gemalten Flaechen: jede Pinselflaeche bekommt eine eigene Richtung */
 vec3 fz=tupf(p*(g==0?vec3(58.,40.,58.):g==6?vec3(70.,26.,40.):vec3(30.,17.,30.))),m1=normalize(n+fz*(g==0?.38:.62));c*=1.+fz.x*.28;c=mix(c,c*vec3(.72,.9,1.25),step(.18,fz.y)*.6);
 float a1=roehren(vW,m1)*2.6+blitzl*max(0.,m1.y*.5+.5),a2=faecher(vW,m1)*2.7;vec3 fk=mix(fan,vec3(dot(fan,vec3(.33))),g==0?.72:.15)*.8;float s1=smoothstep(.34,.4,a1+wob*.4),s2=smoothstep(1.,1.08,a1+wob*.6),k1=smoothstep(.3,.36,a2+wob*.4),k2=smoothstep(.95,1.05,a2+wob*.6);
 vec3 f=c*mix(vec3(.02,.014,.06),vec3(.06,.03,.115),smoothstep(-.6,.9,m1.y));f+=c*roehre*(s1*.4+s2*.5)+c*fk*(k1*.4+k2*.6);
 vec2 h=mat2(.82,.57,-.57,.82)*gl_FragCoord.xy/9.;float pk=length(fract(h)-.5);f+=c*roehre*.5*(1.-s1)*smoothstep(.02,-.04,pk-.5*smoothstep(.12,.36,a1+wob*.4));f+=c*fan*.5*(1.-k1)*smoothstep(.02,-.04,pk-.5*smoothstep(.1,.32,a2+wob*.4));
 vec3 tl=lauf(vW,m1);float tm=max(tl.r,max(tl.g,tl.b));f+=(c*.95+.06)*tl*smoothstep(.12,.2,tm+wob*.2)*1.15;
 float fr=1.-max(0.,dot(n,v));float ri=smoothstep(.62,.7,fr+fz.z*.16);vec3 hin=normalize(-v+vec3(0.,.55,0.));float ge=smoothstep(.0,.5,dot(n,hin)+.45);f+=naht*rand*ri*ge*(g==0?.3:.62);f+=fan*smoothstep(.55,.62,fr+fz.x*.14)*smoothstep(.12,.4,a2)*.75+roehre*smoothstep(.55,.62,fr+fz.y*.14)*smoothstep(.15,.5,a1)*.6;
 if(auge>.0)f=mix(f,c*(.32+.6*s1+.35*k1)+tl*.16,auge);
 f+=c*hell*(g==0?1.:.35)*smoothstep(-.2,.5,dot(m1,v))*mix(vec3(.55,.5,.6),rand,.35);f+=gl*1.5*naht;f=mix(f,vec3(.003,.002,.008)+rand*1.3*step(.66,fr+fz.x*.16)*step(-.1,n.y),poster);gl_FragColor=vec4(mix(nebel(f,vW),f,poster),1.);}`;
/* ---------- Gang ---------- */
const GANG_F=`#define SCHATTEN
varying vec3 vW,vN;varying vec2 vU,vD;varying float vA;${RAUSCH}${LICHT}
#ifdef BODEN
uniform sampler2D tDiffuse;varying vec4 vR;uniform vec4 ringe[6];uniform vec3 lache;uniform float spiegel;
#endif
void main(){vec3 n=normalize(vN),p=vW;vec2 q=abs(n.x)>.5?p.zy:abs(n.y)>.5?p.xz:p.xy;
 float a=fb(q*vec2(.9,2.6)+vA*13.),b=ns(q*vec2(3.,17.)+vA*5.),d=ns(q*vec2(1.3,.35)+31.);vec3 c=mix(vec3(.13,.12,.24),vec3(.21,.18,.3),smoothstep(.3,.75,a));c=mix(c,vec3(.08,.13,.22),smoothstep(.45,.75,d)*.6);c*=.93+.14*smoothstep(.45,.6,b);
 if(vA>2.5&&vA<3.5)c=vec3(.42,.19,.16)*(.75+.4*step(.5,b));if(vA>3.5&&vA<4.5)c=vec3(.1,.2,.27)*(.8+.4*step(.5,b));
 if(vA<.5&&abs(n.x)>.5){c=mix(c,vec3(.44,.31,.13),smoothstep(.03,.0,abs(p.y-1.02+.02*(a-.5))-.05)*step(.36,b+a*.5));c*=mix(.62,1.,smoothstep(.0,.03,p.y-.96+.03*a));c*=1.-.75*smoothstep(.013,.006,abs(fract(p.z/2.)-.5)*2.);}
 vec2 e=min(vU,vD-vU);float ka=min(e.x,e.y);if(vA>.5)c+=vec3(.26,.22,.2)*smoothstep(.035,.02,ka+(a-.5)*.03)*step(.4,b);
 float ki=ns(q*vec2(1.6,21.)+vA*3.)*.6+ns(q*vec2(5.,60.))*.4;float l=roehren(p,n)*2.2,lk=faecher(p,n)*2.6;l=mix(l,floor(l*4.+ki*1.1)/4.,.5);lk=mix(lk,floor(lk*4.+ki*1.1)/4.,.5);c*=.86+.28*smoothstep(.4,.6,ki);
 vec3 f=c*(vec3(.02,.014,.06)+roehre*max(l,0.)*.8+fan*max(lk,0.)*.62);
#ifdef BODEN
 float pf=smoothstep(.5,.56,fb(p.xz*vec2(.75,.32)+4.));pf=max(pf,smoothstep(1.,.86,length((p.xz-lache.xy)*vec2(.8,1.))/lache.z+(a-.5)*.25));vec2 uv=vR.xy/vR.w;float wl=0.;for(int i=0;i<6;i++){vec2 q=p.xz-ringe[i].xy;float D=length(q),al=ringe[i].z;if(al>0.&&al<3.5){float fr=al*.95,w=sin((D-fr)*34.)*exp(-pow((D-fr*.62)/(fr*.42+.05),2.))*exp(-al*1.15)*ringe[i].w;uv+=q/max(D,.02)*vec2(1.,-1.)*w*.03;wl+=w;}}uv+=(vec2(ns(p.xz*8.+t*2.),ns(p.xz*8.+9.-t*2.))-.5)*.018*(1.-spiegel);vec3 sp=texture2D(tDiffuse,uv).rgb;f=mix(f*.75+sp*.22,f*.12+sp*(.95+max(wl,-.5)*.8),pf);f=mix(f,sp*(1.1+clamp(wl,-.6,.8)*.5),spiegel);f+=(roehre*.05+tief*2.)*max(wl,0.)*pf;f+=roehre*.12*smoothstep(.05,.0,abs(pf-.5)-.3)*0.;
 float ls=smoothstep(.05,.04,abs(abs(p.x)-1.55));f=mix(f,vec3(.5,.34,.1)*(.03+l+lk*.5),ls*step(.35,b)*(1.-pf*.7));
#endif
 vec3 tl=lauf(p,n);f+=(c*1.3+.022)*tl*(.7+.6*step(.5,b));gl_FragColor=vec4(nebel(f,p),1.);}`;
const GANG_V=`attribute float art;attribute vec2 dim;varying vec3 vW,vN;varying vec2 vU,vD;varying float vA;
#ifdef BODEN
uniform mat4 textureMatrix;varying vec4 vR;
#endif
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vD=dim;vU=uv*dim;vA=art;
#ifdef BODEN
vR=textureMatrix*vec4(position,1.);vA=.3;
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`;
function gang(s,licht,LANG=26){const teile=[],decke=[],tuer=[];let ort=teile;const K=(x,y,z,w,h,d,art)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);const D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]].flatMap(q=>[q,q,q,q]).flat();g.setAttribute('dim',new T.Float32BufferAttribute(D,2));g.setAttribute('art',new T.Float32BufferAttribute(Array(24).fill(art),1));ort.push(g)};
 const Z=LANG*4;K(2.55,1.6,Z/2,.2,3.4,Z,0);ort=decke;K(0,3.25,Z/2,5.4,.2,Z,0);K(-8,1.6,Z/2,.2,3.4,Z,0);K(-5.3,3.25,Z/2,5.4,.2,Z,0);ort=teile;
 for(let i=0;i<=LANG;i++){K(2.36,1.6,i*4,.24,3.2,.46,1);K(-2.4,1.6,i*4,.46,3.2,.46,1);K(0,2.99,i*4,5,.34,.46,1);K(-2.4,.06,i*4,.62,.14,.62,2);K(2.3,.06,i*4,.34,.14,.62,2);if(i%3!==2)K(2.4,1.25+.5*rnd(i),i*4+1.1,.12,.5,.36,rnd(i)>.5?3:4)}
 for(const[y,r,a]of[[2.62,.1,3],[2.4,.055,4],[2.27,.04,4]]){K(2.36-r*.4,y,Z/2,r*1.6,r*1.6,Z,a)}
 const m=new T.ShaderMaterial({uniforms:{...licht},vertexShader:GANG_V,fragmentShader:GANG_F});
 K(-5.2,1.6,100,5.5,3.4,.6,1);K(0,3,100,5,.5,.6,1);K(0,1.6,101.2,5,3.4,.1,0);
 ort=tuer;K(0,1.4,0,2.52,2.8,.24,1);K(0,.55,-.14,2.2,.12,.08,3);K(0,2.2,-.14,2.2,.12,.08,3);
 const netz_=t=>{const o=new T.Mesh(T.mergeGeometries(t),m);s.add(o);return o};netz_(teile);const dach=netz_(decke),tor=[netz_(tuer),netz_(tuer)];tor.forEach(o=>o.position.z=100);
 const glut=new T.Mesh(new T.PlaneGeometry(5,2.9),new T.ShaderMaterial({uniforms:{c:{value:new T.Color('#fff1d6')},k:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(c*k*(.8+.4*v.y),1.);}'}));glut.position.set(0,1.4,100.5);glut.rotation.y=PI;s.add(glut);
 const bd=new T.Reflector(new T.PlaneGeometry(11,Z),{textureWidth:960,textureHeight:540,shader:{name:'b',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:'#define BODEN\n'+GANG_V,fragmentShader:'#define BODEN\n'+GANG_F}});Object.assign(bd.material.uniforms,licht);bd.rotation.x=-PI/2;bd.position.set(-2.6,0,Z/2);s.add(bd);
 const ro=new T.InstancedMesh(new T.BoxGeometry(1.5,.05,.09),new T.ShaderMaterial({uniforms:{...licht},vertexShader:'varying float vK;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vK=floor(w.z/4.);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float vK;'+LICHT+'void main(){gl_FragColor=vec4(roehre*mix(.02,3.2,an(vK)),1.);}'}),LANG);const O=new T.Object3D();for(let i=0;i<LANG;i++){O.position.set(0,2.79,i*4+2);O.updateMatrix();ro.setMatrixAt(i,O.matrix)}ro.frustumCulled=false;s.add(ro);
 /* Schilder an der Wand */
 for(let i=0;i<LANG;i+=3){const c=document.createElement('canvas');c.width=1024;c.height=384;const x=c.getContext('2d');x.fillStyle='#fff';x.font='700 300px "DIN Condensed"';x.textBaseline='middle';x.fillText(i%2?'STUDIO':'BÜHNE',20,215);const X=x.measureText(i%2?'STUDIO':'BÜHNE').width+70;x.beginPath();x.moveTo(X,160);x.lineTo(X+130,160);x.lineTo(X+130,90);x.lineTo(X+270,195);x.lineTo(X+130,300);x.lineTo(X+130,230);x.lineTo(X,230);x.fill();const tx=new T.CanvasTexture(c);tx.anisotropy=8;const p=new T.Mesh(new T.PlaneGeometry(2.5,.94),new T.ShaderMaterial({transparent:true,uniforms:{...licht,bild:{value:tx}},vertexShader:'varying vec2 v;varying vec3 vW;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`uniform sampler2D bild;varying vec2 v;varying vec3 vW;${RAUSCH}${LICHT}void main(){float a=texture2D(bild,v).a*step(.33,fb(vW.zy*vec2(5.,9.)));vec3 n=vec3(-1.,0.,0.);gl_FragColor=vec4(nebel(vec3(.75,.7,.62)*(roehre*roehren(vW,n)*1.5+tief*1.5+fan*faecher(vW,n)*1.5+lauf(vW,n)*1.5),vW),a*.85);}`}));p.position.set(2.44,1.62,i*4+2.2);p.rotation.y=-PI/2;s.add(p)}
 /* Ventilatoren: rechts gross hinter den Laeufern, links weit hinten in der Nebenhalle */
 const vf=new T.ShaderMaterial({uniforms:{...licht},transparent:true,vertexShader:'varying vec2 v;varying vec3 vW;void main(){v=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec2 v;varying vec3 vW;'+RAUSCH+LICHT+`void main(){float r=length(v),j=floor(vW.z/12.),w=atan(v.y,v.x)+(t*.42+j*.3)*6.2832+r*.55;float b=smoothstep(.44,.5,abs(fract(w*5./6.2832)-.5)+.12);float g=smoothstep(.92,.9,r)*(1.-b)*smoothstep(.17,.19,r)*step(.025,abs(v.x))*step(.025,abs(v.y));float ri=smoothstep(.02,.0,abs(r-.95)-.035);vec3 c=mix(vec3(.004,.004,.014),fan*fanan*(.62-.42*r+.2*ns(v*5.)),g)+fan*ri*.1;gl_FragColor=vec4(nebel(c,vW),smoothstep(1.,.985,r));}`});
 for(let j=0;j<9;j++)for(const[x,g,y,dr]of[[2.445,2.5,1.62,-1],[-7.88,3.1,1.6,1]]){const m=new T.Mesh(new T.PlaneGeometry(g,g),vf);m.position.set(x,y,j*12+10);m.rotation.y=dr*PI/2;s.add(m)}
 /* Lichtkegel unter den warmen Roehren */
 const kf=new T.ShaderMaterial({uniforms:{...licht},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec3 n,w;varying float h;void main(){h=uv.y;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'varying vec3 n,w;varying float h;'+RAUSCH+LICHT+'void main(){float f=pow(abs(dot(normalize(n),normalize(cameraPosition-w))),2.2);float r=.55+.6*fb(vec2(w.x*.9+w.z*.7,w.y*.8-t*.25));gl_FragColor=vec4(roehre*f*r*h*h*.3*an(floor(w.z/12.)*3.+1.)*smoothstep(.4,2.2,distance(w,cameraPosition)),1.);}'});
 for(let j=0;j<9;j++){const m=new T.Mesh(new T.CylinderGeometry(.42,1.75,2.75,40,1,true),kf);m.scale.x=1.25;m.position.set(0,1.4,j*12+6);s.add(m)}
 return{boden:bd,dach,tor,glut,rohr:ro}}
/* ---------- Pinsel: macht aus dem Bild gemalte Flaechen (Kuwahara) ---------- */
const PINSEL={uniforms:{tDiffuse:{value:null},px:{value:new T.Vector2(1/1920,1/1080)}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 px;varying vec2 v;void main(){vec3 z=vec3(0.);float g=0.;for(int k=0;k<4;k++){vec2 s=vec2(k==0||k==3?-1.:1.,k<2?-1.:1.);vec3 m=vec3(0.),q=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=min(texture2D(tDiffuse,v+px*s*vec2(float(i),float(j))*1.35).rgb,vec3(12.));m+=c;q+=c*c;}m/=16.;q=abs(q/16.-m*m);float w=1./(1e-5+pow((q.r+q.g+q.b)/(.02+dot(m,m)),3.));z+=m*w;g+=w;}gl_FragColor=vec4(z/g,1.);}`};
/* ---------- Bild am Ende: Linien, Farbversatz, Raster, Korn ---------- */
const BILD={uniforms:{tDiffuse:{value:null},t:{value:0},ab:{value:0},zug:{value:0},linien:{value:0},mitte:{value:new T.Vector2(.5,.5)},schlag:{value:0},weiss:{value:0},blende:{value:0},quer:{value:0},cr:{value:null},cb:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float t,ab,zug,linien,schlag,blende,quer,weiss;uniform vec2 mitte;uniform vec3 cr,cb;varying vec2 v;${RAUSCH}
 vec3 h(vec2 u,vec2 d,vec2 z){vec3 c=vec3(0.);for(int i=0;i<7;i++){float k=float(i)/6.-.5;vec2 q=u+z*k;c+=vec3(texture2D(tDiffuse,q+d).r,texture2D(tDiffuse,q).g,texture2D(tDiffuse,q-d).b);}return c/7.;}
 void main(){vec2 m=v-mitte;m.x*=1.778;float r=length(m),w=atan(m.y,m.x);vec2 ri=(v-mitte);vec3 c=h(v,ri*ab*.02+vec2(ab*.0012,0.),ri*zug*smoothstep(.3,.95,r)+vec2(quer*(.25+smoothstep(.0,.5,abs(v.y-.45))),0.));
 float f=floor(t*18.);if(linien>0.){float s=0.;for(float i=0.;i<2.;i++){float k=w*(26.+i*31.)/6.2832+hs(vec2(f,i))*50.,id=floor(k),x=abs(fract(k)-.5),h1=hs(vec2(id,f+i*7.));float st=.36+.5*hs(vec2(id,f+3.+i));float br=.42*smoothstep(st,st+.75,r);s=max(s,step(.62,h1)*smoothstep(br,br*.55,x)*step(st,r));}vec3 lf=mix(vec3(1.,.97,.9),m.x>0.?cr*1.3:cb*1.3,step(.55,hs(vec2(floor(w*9.),f))));c=mix(c,lf,s*linien);}
 float l=dot(c,vec3(.3,.55,.15));vec2 g=mat2(.866,.5,-.5,.866)*v*vec2(1.778,1.)*100.;float pk=smoothstep(.02,-.05,length(fract(g)-.5)-sqrt(clamp(l,0.,1.))*.52);c=mix(c,c*(.72+.5*pk),.32*smoothstep(.03,.2,l)*smoothstep(1.1,.4,l));
 if(schlag>2.5){vec3 se=mix(cr,cb,smoothstep(-.012,.012,v.x-.5+(v.y-.5)*.16));float sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),k=l+(hs(floor(v*vec2(1.778,1.)*300.))-.5)*.05;vec3 z=mix(vec3(.012,.006,.03),se*.28,step(.035,k));z=mix(z,se*.95,step(.1,k));z=mix(z,vec3(1.,.93,.8),step(.42,k));c=mix(z,c,smoothstep(.16,.3,sa)*step(l,.4));}else if(schlag>0.){float b=step(.17+.1*hs(floor(v*vec2(1.778,1.)*260.)),l);vec3 z=schlag>1.5?mix(vec3(.02,.01,.06),vec3(1.,.96,.88),1.-b):mix(vec3(.03,.01,.09),mix(cb,cr,smoothstep(.45,.55,v.x+(v.y-.5)*.3))*1.5,b);c=z;}
 c=pow(max(c,vec3(0.)),vec3(1.26))*1.2;c=mix(c,c*vec3(.86,.94,1.18),smoothstep(.25,.0,l));c=c/(1.+max(vec3(0.),c-.75)*.55);c*=1.-.5*pow(length((v-.5)*vec2(1.05,1.)),2.2);c+=(hs(v*900.+fract(t)*7.)-.5)*.018;c*=1.-blende;c*=step(.062,v.y)*step(v.y,.938);
 c=mix(c,vec3(1.,.93,.8),weiss);c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`};
Object.assign(INTRO,{FIG_V,FIG_F,gang,BILD,PINSEL})})();
