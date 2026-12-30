/* Roehrenfernseher ueber jedem Werbespot, live: Antennensignal (288 Zeilen, verschmierte Farbe, Rauschen, Stoerungen), dann Bildroehre (Zeilen, Lochmaske, Woelbung, Nachleuchten, Gehaeuse).
   ROEHRE(breite,hoehe) -> {c:Leinwand, zeig(t,dauer,bild,tafel)}. Alles haengt nur an der Zeit t. */
/* Welcher Spot laeuft so? Alle (Wunsch vom 25.12.), nur der Trailer nicht. Ausnahmen je Spot in spots.html (localStorage.spotfilter2), ?filter=roehre|aus gilt immer */
const SPOTFILTER={vorgabe:{trailer:'aus'},wahl(){try{return JSON.parse(localStorage.spotfilter2||'{}')}catch{return{}}},von(n){return this.wahl()[n]??this.vorgabe[n]??'roehre'},setz(n,f){localStorage.spotfilter2=JSON.stringify({...this.wahl(),[n]:f})}};
function ROEHRE(W,H){
 const c=Object.assign(document.createElement('canvas'),{width:W,height:H}),g=c.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!g)return null;
 const SW=768,SH=288,KOPF=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D a,b;uniform vec2 px;uniform float t,ende,st,an,aus;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,7.)),h(vec2(i+1.,7.)),f);}
`;
 /* 1: das Signal. Helligkeit scharf mit Saum, Farbe breit und leicht versetzt, Geisterbild, Zeilenzittern, Schnee */
 const SIGNAL=KOPF+`
vec3 q(vec2 p){p=clamp(p,vec2(0.),vec2(1.));vec3 x=textureLod(a,p,0.).rgb;vec4 y=textureLod(b,p,0.);return x*(1.-y.a)+y.rgb;}
vec3 q2(vec2 p){return(q(p-vec2(0.,.0012))+q(p+vec2(0.,.0012)))*.5;}
void main(){float z=floor(uv.y*288.),feld=floor(t*50.);vec2 p=uv;
 p.y+=(mod(feld,2.)-.5)*.0011+st*.045*sin(t*9.);p.y=mix(p.y,fract(p.y),step(.001,st));
 p.x+=(h(vec2(z,feld))-.5)*(.0007+.010*st)+(n1(t*2.3+uv.y*3.)-.5)*.0012;
 float riss=smoothstep(.0,.06,uv.y-fract(t*1.7))*smoothstep(.22,.10,uv.y-fract(t*1.7));p.x+=st*riss*.05*(n1(uv.y*40.+feld)-.3);
 vec3 m=q2(p),l=q2(p-vec2(.0016,0.)),r=q2(p+vec2(.0016,0.));vec3 L=vec3(.299,.587,.114);float hell=dot(m,L)*1.5-(dot(l,L)+dot(r,L))*.25;
 hell+=dot(q(p-vec2(.021,0.)),L)*(.045+.08*st);
 vec2 f=vec2(0.);float s=0.;for(int i=-4;i<=4;i++){float w=exp(-float(i*i)*.11);vec3 v=q(p+vec2(float(i)*.0026-.0034,float(i&1)*.0016));f+=vec2(dot(v,vec3(.596,-.274,-.322)),dot(v,vec3(.211,-.523,.312)))*w;s+=w;}f/=s;
 float dreh=(n1(t*.9)-.5)*.10+st*.9*(n1(t*6.)-.5);f=mat2(cos(dreh),sin(dreh),-sin(dreh),cos(dreh))*f*1.18;
 vec3 k=vec3(hell+.956*f.x+.621*f.y,hell-.272*f.x-.647*f.y,hell-1.106*f.x+1.703*f.y);
 vec2 e=vec2(floor(uv.x*768./2.),z);float s1=h(e+feld*vec2(17.3,9.1)),s2=h(e.yx*1.3+feld*vec2(3.7,29.));
 k+=(s1-.5)*(.085+.5*st)+vec3(s2-.5,.0,.5-s2)*.035;
 float funke=step(.99965-.004*st,h(vec2(floor(uv.x*60.),z)+feld*vec2(5.1,2.3)));k+=funke*.7;
 float schnee=1.-smoothstep(.30,.75,an);k=mix(k,vec3(pow(s1,1.4)*.95),schnee);
 o=vec4(clamp(k,0.,1.),1.);}`;
 /* 2: die Bildroehre */
 const GLAS=KOPF+`
vec3 lin(vec3 x){return x*x;}
vec3 zeile(vec2 p){float y=p.y*288.-.5,i=floor(y);vec3 s=vec3(0.);for(int k=0;k<2;k++){vec3 v=lin(texture(a,vec2(p.x,(i+float(k)+.5)/288.)).rgb);float d=y-i-float(k);vec3 b=mix(vec3(.28),vec3(.385),sqrt(v));s+=v*exp(-d*d/(2.*b*b))*(.40/b)*.98;}return s;}
void main(){vec2 p=uv*2.-1.;float asp=px.x/px.y;p*=1.022;p*=1.+vec2(.030,.040)*p.yx*p.yx;
 vec2 r=abs(p)*vec2(asp,1.)-vec2(asp,1.)+.13;float d=length(max(r,0.))+min(max(r.x,r.y),0.)-.13;
 vec2 s=p*.5+.5;
 /* ein- und ausschalten: Strich, der aufgeht, am Ende Strich und Punkt */
 float auf=smoothstep(.10,.34,an),zu=1.-smoothstep(0.,.55,aus),brei=1.-smoothstep(.5,.92,aus);float hoch=max(.004,auf*zu);vec2 w=vec2((s.x-.5)/max(.003,brei)+.5,(s.y-.5)/hoch+.5);float drin=step(abs(w.y-.5),.5)*step(abs(w.x-.5),.5);
 vec2 e=(1.-hoch)*vec2(0.,1.);vec3 k=zeile(clamp(w,0.,1.));
 vec3 gl=lin(textureLod(a,clamp(w,0.,1.),2.6).rgb)*.10+lin(textureLod(a,clamp(w,0.,1.),4.5).rgb)*.13;k=k*.80+gl;
 float strich=(1.-hoch)*smoothstep(.0,.06,an)*(1.-smoothstep(.93,1.,aus));k=k*drin*mix(1.,2.2,strich)+strich*drin*vec3(.75,.88,1.)*1.6;k+=strich*vec3(.35,.5,.8)*exp(-abs(s.y-.5)*38.)*step(abs(s.x-.5),.5*brei+.02)*.8;
 /* Lochmaske: rote, gruene, blaue Streifen, jede zweite Gruppe versetzt */
 float m=mod(gl_FragCoord.x*1080./px.y,3.);vec3 mk=vec3(smoothstep(1.4,.2,abs(m-.5)),smoothstep(1.4,.2,abs(m-1.5)),smoothstep(1.4,.2,abs(m-2.5)));k*=mix(vec3(1.),mk*1.72,.24);
 /* Flimmern: Netzbrummen als wandernder Balken, leichte Helligkeitsschwankung */
 k*=1.+.045*sin((s.y+t*.23)*6.283)+.018*sin(t*47.)+.022*(n1(t*13.)-.5);
 k*=1.-.36*dot(p,p)*.5;k=mix(vec3(dot(k,vec3(.3,.6,.1))),k,1.10)*vec3(1.03,1.,.90);
 k+=vec3(.010,.012,.014)*(1.-smoothstep(-.35,.0,d));
 float licht=smoothstep(.55,.0,length((p-vec2(-.62,.66))*vec2(.9,2.2)));k+=licht*vec3(.018,.021,.026);
 vec3 bild=sqrt(clamp(k,0.,1.));
 /* Rahmen: dunkler Kunststoff, in dem sich das Bild spiegelt */
 vec2 sp=clamp(vec2(.5)+(s-.5)*(1.-max(0.,d)*2.6),0.,1.);vec3 refl=textureLod(a,sp,6.).rgb;float kante=smoothstep(.0,.05,d);
 vec3 rahmen=vec3(.052,.048,.045)*(1.+.5*uv.y)+refl*refl*.26*exp(-d*16.)*auf*zu+.02*smoothstep(.006,.0,abs(d-.012))*uv.y;rahmen*=.35+.65*kante;rahmen+=(h(gl_FragCoord.xy)-.5)*.006;
 o=vec4(mix(bild,rahmen,smoothstep(-.0015,.0025,d)),1.);}`;
 const VS=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
 const bau=fs=>{const p=g.createProgram();for(const[t,q]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,fs]]){const s=g.createShader(t);g.shaderSource(s,q);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))console.error('Roehre: '+g.getShaderInfoLog(s));g.attachShader(p,s)}g.linkProgram(p);return{p,u:n=>g.getUniformLocation(p,n)}};
 const P1=bau(SIGNAL),P2=bau(GLAS),tex=mip=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);return x},A=tex(),B=tex(),Z=tex(1);
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,SW,SH,0,g.RGBA,g.UNSIGNED_BYTE,null);const F=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,F);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,Z,0);g.bindVertexArray(g.createVertexArray());
 const lade=(e,x,q,al)=>{g.activeTexture(g.TEXTURE0+e);g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!al);if(q)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,q);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([0,0,0,al?0:255]))};
 /* Empfangsstoerung: alle paar Sekunden kurz, Zeitpunkte fest gewuerfelt, nie auf Anfang und Schlusstafel */
 const w=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)},stoer=(t,d)=>{const i=Math.floor(t/7),a=i*7+1.5+w(i)*4.5,u=t-a;return t<2||t>d-8||u<0||u>.42?0:Math.sin(Math.PI*u/.42)**.7*(.45+.55*w(i+40))};
 const setze=(P,t,d,W_,H_)=>{g.useProgram(P.p);g.uniform1i(P.u('a'),0);g.uniform1i(P.u('b'),1);g.uniform2f(P.u('px'),W_,H_);g.uniform1f(P.u('t'),t);g.uniform1f(P.u('st'),stoer(t,d));g.uniform1f(P.u('an'),t);g.uniform1f(P.u('aus'),Math.max(0,Math.min(1,(t-d+.6)/.6)));g.viewport(0,0,W_,H_);g.drawArrays(g.TRIANGLES,0,3)};
 return{c,zeig(t,d,bild,tafel){try{lade(0,A,bild);lade(1,B,tafel,1)}catch(e){return}g.bindFramebuffer(g.FRAMEBUFFER,F);setze(P1,t,d,SW,SH);g.bindFramebuffer(g.FRAMEBUFFER,null);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,Z);g.generateMipmap(g.TEXTURE_2D);setze(P2,t,d,W,H)}}}
