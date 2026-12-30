/* QR-Code als SVG. Byte-Modus, Fehlerstufe L, Version 1 bis 5 (bis 106 Zeichen), reicht fuer die Handy-Adresse. */
GS.qr=text=>{const B=[...new TextEncoder().encode(text)],DAT=[19,34,55,80,108],EC=[7,10,15,20,26],v=DAT.findIndex(d=>B.length+2<=d);if(v<0)return'';const n=21+v*4,D=DAT[v],E=EC[v];
 let bits='0100'+B.length.toString(2).padStart(8,'0')+B.map(b=>b.toString(2).padStart(8,'0')).join('');bits+='0'.repeat(Math.min(4,D*8-bits.length));while(bits.length%8)bits+='0';const w=bits.match(/.{8}/g).map(x=>parseInt(x,2));for(let i=0;w.length<D;i++)w.push(i%2?17:236);
 const ex=[],lo=[];for(let i=0,x=1;i<255;i++){ex[i]=x;lo[x]=i;x<<=1;if(x>255)x^=285}const mal=(a,b)=>a&&b?ex[(lo[a]+lo[b])%255]:0;let g=[1];for(let i=0;i<E;i++){const h=[...g,0];g.forEach((c,k)=>h[k+1]^=mal(c,ex[i]));g=h}
 const r=[...w,...Array(E).fill(0)];for(let i=0;i<D;i++){const f=r[i];if(f)g.forEach((c,k)=>r[i+k]^=mal(c,f))}const strom=[...w,...r.slice(D)].map(b=>b.toString(2).padStart(8,'0')).join('');
 const M=Array.from({length:n},()=>Array(n).fill(null)),fest=(y,x,d)=>{if(y>=0&&x>=0&&y<n&&x<n)M[y][x]=d?1:0};
 for(const[y,x]of[[0,0],[0,n-7],[n-7,0]])for(let a=-1;a<8;a++)for(let b=-1;b<8;b++)fest(y+a,x+b,a>=0&&a<7&&b>=0&&b<7&&(a===0||a===6||b===0||b===6||a>1&&a<5&&b>1&&b<5));
 if(v){const p=n-7;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)fest(p+a,p+b,Math.max(Math.abs(a),Math.abs(b))!==1)}
 for(let i=8;i<n-8;i++){fest(6,i,i%2===0);fest(i,6,i%2===0)}
 const F=M.map(z=>z.map(x=>x!==null));for(let i=0;i<9;i++){F[8][i]=F[i][8]=true;if(i<8)F[8][n-1-i]=F[n-1-i][8]=true}
 const maske=[(y,x)=>(y+x)%2,(y)=>y%2,(y,x)=>x%3,(y,x)=>(y+x)%3,(y,x)=>((y>>1)+(x/3|0))%2,(y,x)=>y*x%2+y*x%3,(y,x)=>(y*x%2+y*x%3)%2,(y,x)=>((y+x)%2+y*x%3)%2];let best=null;
 maske.forEach((ms,k)=>{const Q=M.map(z=>[...z]);let i=0,auf=true;for(let x=n-1;x>0;x-=2){if(x===6)x--;for(let s=0;s<n;s++){const y=auf?n-1-s:s;for(const c of[x,x-1])if(!F[y][c]){Q[y][c]=(+(strom[i++]||0))^(ms(y,c)===0?1:0)}}auf=!auf}
  let f=(1<<3|k)<<10;for(let b=14;b>9;b--)if(f>>b&1)f^=1335<<(b-10);f=((1<<3|k)<<10|f)^21522;const bit=b=>f>>b&1;
  for(let b=0;b<15;b++){const d=bit(b);if(b<6)Q[b][8]=d;else if(b<8)Q[b+1][8]=d;else Q[n-15+b][8]=d;if(b<8)Q[8][n-1-b]=d;else if(b<9)Q[8][7]=d;else Q[8][14-b]=d}Q[n-8][8]=1;
  let s=0;for(const Z of[Q,Q[0].map((_,x)=>Q.map(z=>z[x]))])for(const z of Z){let l=1;for(let x=1;x<=n;x++){if(z[x]===z[x-1])l++;else{if(l>4)s+=l-2;l=1}}const t=z.join('');for(const m of['10111010000','00001011101'])for(let q=t.indexOf(m);q>=0;q=t.indexOf(m,q+1))s+=40}for(let y=1;y<n;y++)for(let x=1;x<n;x++)if(Q[y][x]===Q[y-1][x]&&Q[y][x]===Q[y][x-1]&&Q[y][x]===Q[y-1][x-1])s+=3;if(!best||s<best.s)best={s,Q}});
 let d='';best.Q.forEach((z,y)=>z.forEach((x,i)=>{if(x)d+=`M${i+4} ${y+4}h1v1h-1z`}));return`<svg viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><path fill="#fff" d="M0 0h${n+8}v${n+8}H0z"/><path d="${d}"/></svg>`};
