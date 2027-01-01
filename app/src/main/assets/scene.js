// Çizim: sahil pisti, yuvarlak bloklar. Oyunun kuralını bilmez; Scene.draw(G,view) ile beslenir.
function Scene(cv){
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=Math.min(innerWidth,innerHeight)<500;
const hdr=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}}
const P={bg:prog(QUAD,FS_BG),line:prog(VS_L,FS_L),dot:prog(VS_D,FS_D),part:prog(VS_P,FS_P),out:prog(QUAD,FS_OUT),block:prog(VS_B,FS_B)};
// ---- pistler: kendi çizimimiz, gerçek pistler değil. Her bölümün teması: zemin, vurgu rengi, grilerin tonu, arka plan deseni ve pist çizgisi.
// Köşeler [sağ, yukarı, yarıçap]; düzlükler ve yuvarlatılmış virajlar. İlk nokta start düzlüğünün üstünde.
const TEMA=[
 {zemin:[0,0,0],vurgu:[.91,.082,.047],ton:[1,1,1],desen:0,cp:[[-.15,-.86,0],[1.12,-.86,.16],[1.48,-.42,.14],[.92,-.18,.12],[1.02,.12,.12],[1.46,.30,.16],[1.22,.90,.20],[.62,.84,.14],[.42,.28,.12],[.02,.20,.14],[-.22,.88,.18],[-1.02,.80,.20],[-1.46,.36,.18],[-1.18,.02,.12],[-.52,.04,.14],[-.62,-.34,.13],[-1.34,-.34,.16],[-1.40,-.86,.20]]},
 // Yağmur: uzun, akıcı virajlar
 {zemin:[.012,.036,.088],vurgu:[.16,.52,1],ton:[.90,.96,1],desen:1,cp:[[-.30,-.86,0],[1.20,-.86,.24],[1.46,-.30,.26],[1.02,.10,.22],[1.44,.52,.18],[1.10,.88,.20],[.30,.66,.28],[-.10,.06,.24],[-.52,.50,.22],[-.90,.88,.22],[-1.44,.66,.22],[-1.16,.10,.24],[-1.46,-.40,.24],[-1.02,-.86,.24]]},
 // Çöl: uzun düzlükler, sert dönüşler
 {zemin:[.070,.036,.014],vurgu:[1,.60,.12],ton:[1,.965,.90],desen:2,cp:[[-.20,-.88,0],[1.46,-.88,.12],[1.46,-.42,.12],[.30,-.42,.10],[.30,-.04,.10],[1.46,.10,.12],[1.46,.88,.14],[.90,.88,.12],[.62,.42,.10],[-.10,.42,.10],[-.34,.88,.12],[-1.46,.88,.14],[-1.46,.34,.12],[-.72,.12,.12],[-.72,-.32,.12],[-1.46,-.46,.12],[-1.46,-.88,.12]]}];
const M=520;
function pistYap(CP){const line=[],raw=[],n=CP.length;CP.forEach(([x,y,r],i)=>{if(!r){raw.push([x,y]);return}const a=CP[(i-1+n)%n],b=CP[(i+1)%n],u=[a[0]-x,a[1]-y],v=[b[0]-x,b[1]-y],lu=Math.hypot(...u),lv=Math.hypot(...v),d=Math.min(r,lu*.48,lv*.48),p=[x+u[0]/lu*d,y+u[1]/lu*d],q=[x+v[0]/lv*d,y+v[1]/lv*d];for(let k=0;k<=14;k++){const t=k/14,m=1-t;raw.push([m*m*p[0]+2*m*t*x+t*t*q[0],m*m*p[1]+2*m*t*y+t*t*q[1]])}});
  const c=[0];raw.forEach((a,i)=>{const b=raw[(i+1)%raw.length];c.push(c[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))});let k=0;for(let i=0;i<M;i++){const s=c[raw.length]*i/M;while(c[k+1]<s)k++;const a=raw[k],b=raw[(k+1)%raw.length],t=(s-c[k])/(c[k+1]-c[k]||1);line.push([a[1]+(b[1]-a[1])*t,-(a[0]+(b[0]-a[0])*t)])}
  const cum=[0];for(let i=0;i<M;i++){const a=line[i],b=line[(i+1)%M];cum.push(cum[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}const LEN=cum[M],ld=[];
  for(let i=0;i<=M;i++){const b=line[i%M],a=line[(i-1+M)%M],c=line[(i+1)%M],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy);for(let k=0;k<2;k++)ld.push(b[0],b[1],-dy/l,dx/l,cum[i]/LEN)}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(ld),gl.STATIC_DRAW);[[0,4,0],[1,1,16]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,20,o)});return{line,cum,LEN,vao}}
const L=M,PST=TEMA.map(x=>pistYap(x.cp));let tm=TEMA[0],pst=PST[0];
function at(p){const{line,cum,LEN}=pst;p=((p%1)+1)%1*LEN;let lo=0,hi=L;while(hi-lo>1){const m=lo+hi>>1;cum[m]<=p?lo=m:hi=m}const a=line[lo],b=line[(lo+1)%L],l=cum[lo+1]-cum[lo],t=(p-cum[lo])/l;return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,dx:(b[0]-a[0])/l,dy:(b[1]-a[1])/l}}
const harita=i=>'M'+PST[i].line.filter((_,k)=>k%4===0).map(([x,y])=>(x*20+20).toFixed(1)+' '+(32-y*20).toFixed(1)).join('L')+'Z';   // küçük pist resmi: 40 x 64
// ---- silinen satırdan araca akan küçük ışıklar
let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const NA=0,NB=130,N=NA+NB*4,pd=new Float32Array(N*5);for(let i=0;i<N;i++)pd.set([R(),R(),R(),R(),i<NA?-1:(i-NA)%4],i*5);
const vaoP=gl.createVertexArray(),bufP=gl.createBuffer();gl.bindVertexArray(vaoP);gl.bindBuffer(gl.ARRAY_BUFFER,bufP);gl.bufferData(gl.ARRAY_BUFFER,pd,gl.STATIC_DRAW);[[0,4,0],[1,1,16]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,20,o)});
const MAX=420,inst=new Float32Array(MAX*8),vaoB=gl.createVertexArray(),bufB=gl.createBuffer();gl.bindVertexArray(vaoB);gl.bindBuffer(gl.ARRAY_BUFFER,bufB);gl.bufferData(gl.ARRAY_BUFFER,inst.byteLength,gl.DYNAMIC_DRAW);[0,1].forEach(l=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,l*16);gl.vertexAttribDivisor(l,1)});
const vao0=gl.createVertexArray();
let W=0,Hh=0,asp=1,q=1,cs=.08,bx=0,by=0,T={},css={w:1,h:1},slots=null;
function target(w,h){const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);hdr?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
// board: ekrandaki tahta kutusu (css px), slots: tut ve sıradaki parçaların yerleri
function fit(board,sl){const d=Math.min(devicePixelRatio||1,2)*q;css={w:cv.clientWidth,h:cv.clientHeight};if(!css.w||!css.h)return;W=cv.width=Math.round(css.w*d);Hh=cv.height=Math.round(css.h*d);asp=W/Hh;
  for(const k in T){gl.deleteTexture(T[k].t);gl.deleteFramebuffer(T[k].f)}T={s:target(W,Hh)};
  cs=board.cell*2/css.h;[bx,by]=ndc(board.x+board.cell*5,board.y+board.cell*10);slots=sl}
const ndc=(x,y)=>[(x*2-css.w)/css.h,1-y*2/css.h];
// ---- pist haritasının yeri: düz, kuşbakışı; geniş ekranda yan yatar
let view=[1,0,.5],oy=0;const camera=()=>{oy=by;view=asp>1?[0,-1,Math.min(asp/1.72,cs*9.6)]:[1,0,Math.min(asp/1.14,cs*5.5)]};
function project(x,y){const[c,s,z]=view;return[(c*x+s*y)*z,(-s*x+c*y)*z+oy]}
// ---- olaylar
let t=10,shock=Array.from({length:4},()=>[0,0,-99,0]),si=0,burst=Array.from({length:4},()=>[-99,0,1,0]),bi=0,shake=0,vuru=0,trail=[],vis={x:3,y:0,flash:0,al:1,id:null},boost=0,bos=0,par=0,cak=0,el=0,kz=0,ke=0,vurdu=false,mor=0,ak=0,hizA=1;
const wx=x=>(x-5)*cs+bx,wy=y=>(y-10)*cs+by,Y=y=>Core.ROWS-1-y;
const ring=(x,y,s)=>{shock[si++%4]=[x,y,t,s]};
const on={
  // yer: taş zemine değdi, hâlâ oyuncunun elinde; parlar ve kilitlenene kadar söner
  spawn(G){vis={x:G.p.x,y:G.p.y,flash:.25,al:0,id:G.p}},rot(){vis.flash=.45},
  drop(G,{n}){const cs_=G.cells(),k=Core.KIND[G.p.t];if(n>1)for(const x of new Set(cs_.map(c=>c[0]))){const ty=Math.min(...cs_.filter(c=>c[0]===x).map(c=>c[1]));trail.push({x,y:Y(ty)+1,h:n,k,a:1})}shake=.55},
  lock(G,{cs:c}){const ys=c.map(p=>Y(p[1])),xs=c.map(p=>p[0]);ring(wx(Math.min(...xs)+1.2),wy(Math.min(...ys)),.6)},
  clear(G,{rows,n}){const m=rows.reduce((a,b)=>a+b)/n;burst[bi++%4]=[t+.04,wy(Y(m)+.5),Math.max(...rows)-Math.min(...rows)+1,0];ring(bx,wy(Y(m)+.5),.9+.35*n);shake=.35+.25*n;boost=Math.min(1,.45+.2*n)},
  lap(){par=1},
  birik(G,{n}){shake=.2+.1*n;boost=Math.min(1,.4+.2*n)},vites(G,{on:a,n,rows}){if(a||!n)return;for(let i=0;i<n;i+=4){const r=rows.slice(i,i+4);burst[bi++%4]=[t+.05+i*.02,wy(Y(r[0])-r.length/2+1),r.length,0]}shake=Math.min(2.4,.6+.2*n);boost=1;if(!calm)cak=Math.min(1,.35+n*.07)},
};
// ---- çizim
const use=(o,tg)=>{gl.useProgram(o.p);gl.bindFramebuffer(gl.FRAMEBUFFER,tg?tg.f:null);gl.viewport(0,0,tg?tg.w:W,tg?tg.h:Hh);return o.u};
const tex=(l,i,o)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.uniform1i(l,i)};
const full=()=>{gl.bindVertexArray(vao0);gl.drawArrays(gl.TRIANGLES,0,3)};
const mask=(c,[x,y])=>{const h=(a,b)=>c.some(p=>p[0]===a&&p[1]===b);return(h(x-1,y)?1:0)|(h(x+1,y)?2:0)|(h(x,y+1)?4:0)|(h(x,y-1)?8:0)};
let n=0;const add=(x,y,w,h,kind,m,glow,al)=>{if(n<MAX)inst.set([x,y,w,h,kind,m,glow,al],n++*8)};
// Kazada her taş kendi yönüne fırlar ve aşağı dökülür (s: çarpmadan sonra geçen süre). Az hareket isteyen ekranda yalnız söner.
const sac=(x,y,s)=>{if(s<=0)return[0,0,1];if(calm)return[0,0,Math.max(0,1-s*2)];const r=(a,b)=>{const v=Math.sin(x*a+y*b)*43758.5453;return v-Math.floor(v)},c=Math.max(0,s-r(7.1,3.7)*.12);return[((x-4.5)*.9+(r(12.9,78.2)-.5)*9)*c,(3+r(39.3,11.1)*13)*c-31*c*c,1]};
// Damalı bayrak: bölüm bitince tahtada kalan taşlar ve dışarıdan gelenler soldan sağa dizilir, bayrak dalgalanır. Rekorda üzerinden mor bir dalga geçer.
const BW=18,BH=10,BAS=.42;let bsec=null;
function bayrakSec(G){const c=[],n=BW*BH;G.grid.forEach((r,y)=>r.forEach((k,x)=>k&&c.push({x,y:Y(y),k:k.z?7:k.k,r:rast(x+y*10,12.9)})));c.sort((a,b)=>a.r-b.r);const ic=Math.min(c.length,n);
  for(let i=c.length;i<n;i++){const sol=rast(i,3.1)<.5;c.push({x:sol?-3-rast(i,5.9)*7:12+rast(i,5.9)*7,y:3+rast(i,7.7)*14,k:i%7===2?0:i%7})}
  const a=c.slice(0,n);for(let i=n-1;i>0;i--){const j=Math.floor(rast(i,8.3)*(i+1));[a[i],a[j]]=[a[j],a[i]]}bsec={a,fazla:c.slice(n),ic}}
function bayrak(s,yer,rek){const ox=5+(yer?(yer.x-5)*ke:0),oy=10.5+(yer?(yer.y-10.5)*ke:0),bo=.5+(yer?(yer.u-.5)*ke:0);
  for(const c of bsec.fazla){const a=1-(s-BAS)*3;if(a>0)add(c.x,c.y,1,1,c.k,0,0,a)}
  for(let i=0;i<BW*BH;i++){const c=bsec.a[i],X=i%BW,Yk=i/BW|0,bey=(X>>1)+(Yk>>1)&1,T=BAS+.42+X/(BW-1)*.62+rast(i,5.3)*.1,u=Math.max(0,Math.min(1,(s-T+.42)/.42)),e=u<.5?4*u*u*u:1-(2-2*u)**3/2,kon=s-T,ac=Math.max(0,Math.min(1,(s-BAS-.5)*1.4)),gen=(.25+.75*X/(BW-1))*ac;
    const f=X*.42-Yk*.10-s*4.6,dal=calm?0:Math.sin(f)*gen*.85,ege=calm?0:Math.cos(f)*gen;let b=bo*(1-.10*ege),hx=ox+(X-(BW-1)/2)*bo-.5,hy=oy+((BH-1)/2-Yk+dal)*bo-.5,k=bey?4:0;
    if(rek&&!bey&&kon>0){const w=(s-1.6)%3.2*13-X;if(s>1.6&&w>0&&w<9)k=8}
    if(calm){add(hx,hy,1,1,k,-bo,0,Math.max(0,Math.min(1,kon*5)));continue}
    if(kon>0)b*=1+.35*Math.exp(-kon*9);const yay=Math.sin(u*Math.PI)*(rast(i,4.7)-.5)*4;
    add(c.x+(hx-c.x)*e+yay*.5,c.y+(hy-c.y)*e+yay,1,1,u<1?c.k:k,-(1+(b-1)*e),0,1)}}
// DNF: dağılan taşların bir kısmı havada asılı kalır, sonra toplanıp harfleri dizer. Her harf inen bir notada kilitlenir (HARFT, ses.js ile aynı);
// son notada F'nin kırmızı taşı kopup düşer. m<0: taşın boyu.
const HARFT=[1.05,1.35,1.65],KOP=2.05,HARF=[['11110','10001','10001','10001','10001','10001','11110'],['10001','10001','11001','10101','10011','10001','10001'],['11111','10000','10000','11110','10000','10000','10000']];
const HEDEF=HARF.flatMap((h,l)=>h.flatMap((r,i)=>[...r].flatMap((c,j)=>c==='1'?[{l,x:l*6+j-8,y:3-i,kop:l===2&&i===3&&j===3}]:[])));
const rast=(i,a)=>{const v=Math.sin(i*a+a)*43758.5453;return v-Math.floor(v)};let secim=null,harfN=0;
function sec(G){const c=[];G.grid.forEach((r,y)=>r.forEach((k,x)=>k&&c.push({x,y,k:k.z?7:k.k,r:rast(x+y*10,12.9)})));c.sort((a,b)=>a.r-b.r);while(c.length<HEDEF.length){const i=c.length;c.push({x:rast(i,3.1)*9,y:Core.ROWS+2+rast(i,7.7)*4,k:i%7,yok:true})}secim=new Map;HEDEF.forEach((h,i)=>{h.i=i;h.c=c[i];if(!c[i].yok)secim.set(c[i].x+c[i].y*10,h)})}
function dnf(dead,yer){const s=Math.max(0,dead-.3),ox=5+(yer?(yer.x-5)*ke:0),oy=11+(yer?(yer.y-11)*ke:0),bo=.53+(yer?(yer.u-.53)*ke:0);
  for(const h of HEDEF){const c=h.c,i=h.i,T=HARFT[h.l],var_=T-rast(i,5.3)*.14,u=Math.max(0,Math.min(1,(dead-var_+.55)/.55)),e=u<.5?4*u*u*u:1-(2-2*u)**3/2,kon=dead-T;let hx=ox+h.x*bo-.5,hy=oy+h.y*bo-.5,b=bo,al=1;
    if(kon>0&&!calm){b*=1+.4*Math.exp(-kon*9);if(dead>3)b*=1+.16*Math.exp(-((((dead-3)%3.4*16-h.x-9)/2.2)**2))}
    if(h.kop&&!calm){if(kon>0)hx+=Math.sin(kon*42)*.09*Math.min(1,kon*4)*(dead<KOP?1:0);const k=dead-KOP;if(k>0){hx+=k*1.6;hy+=k*2-17*k*k;if(hy<-12)continue}}
    if(calm){al=Math.max(0,Math.min(1,kon*6));add(hx,hy,1,1,h.kop?2:0,-b,0,al);continue}
    const y0=Y(c.y),a=rast(i,2.3)*6.283,g=(1.5+3.5*rast(i,9.1))*(1-Math.exp(-3.2*s)),x=c.x+(c.x-4.5)*.35*(1-Math.exp(-3*s))+Math.cos(a)*g,y=y0+(10-y0)*.2*(1-Math.exp(-2*s))+Math.sin(a)*g-1.2*s*s,yay=Math.sin(u*Math.PI)*(rast(i,4.7)-.5)*5;
    add(x+(hx-x)*e+yay*.7,y+(hy-y)*e+yay,1,1,u<1?(h.kop?2:c.k):h.kop?2:0,-(1+(b-1)*e),0,1)}}
function board(G,dead,yer,bit,rek){n=0;const s=dead-.3;if(bit>=BAS&&!G.clear){if(!bsec)bayrakSec(G);bayrak(bit,yer,rek);return}if(dead>=0){if(!secim)sec(G);if(dead<1.6){const e=(x,y,k,o,f)=>{const[a,b,al]=sac(x,y,s);if(Y(y)+b>-8)add(x+a,Y(y)+o+b,1,1,k,0,f,al)};G.grid.forEach((r,y)=>r.forEach((c,x)=>c&&(calm||!secim.has(x+y*10))&&e(x,y,c.z?7:c.k,c.o,c.f*.45)))}dnf(dead,yer);return}
  for(const a of trail)add(a.x,a.y,1,a.h,20+a.k,0,0,a.a);
  const cl=G.clear;G.grid.forEach((r,y)=>r.forEach((c,x)=>{if(!c)return;let g=c.f*.45,al=1;if(cl?.rows.includes(y)){const u=Math.max(0,Math.min(1,cl.t/cl.d*1.7-Math.abs(x-4.5)*.12));g=u;al=1-u*u*.85}add(x,Y(y)+c.o,1,1,c.z?7:c.k,c.m,g,al)}));
  if(G.p){const p=G.p,k=Core.KIND[p.t],now=G.cells(),gy=G.ghost();for(const c of now){const m=mask(now,c);if(gy!==p.y)add(c[0],Y(c[1]+gy-p.y),1,1,10+k,m,0,1);const yy=Y(c[1])-(vis.y-p.y);if(c[1]>=0)add(c[0]+vis.x-p.x,yy,1,1,k,m,Math.max(.08+vis.flash*.4,(vis.yer||0)*.5),vis.al)}}
}
function mini(type,s,al){const m=Core.ROT[type][0],c=[];m.forEach((r,i)=>r.forEach((v,j)=>v&&c.push([j,i])));const X=c.map(a=>a[0]),Z=c.map(a=>a[1]),ox=(Math.min(...X)+Math.max(...X)+1)/2,oy=(Math.min(...Z)+Math.max(...Z)+1)/2;n=0;for(const p of c)add(5+p[0]-ox,10+oy-p[1]-1,1,1,Core.KIND[type],mask(c,p),.16,al);flush(...ndc(s.x,s.y),s.u*2/css.h,true)}
function flush(x,y,z,noHalo){const u=P.block.u;gl.bindBuffer(gl.ARRAY_BUFFER,bufB);gl.bufferSubData(gl.ARRAY_BUFFER,0,inst.subarray(0,n*8));gl.uniform4f(u.uBoard,x,y,z,0);for(const hl of noHalo?[0]:[1,0]){gl.uniform1f(u.uHalo,hl);gl.uniform1f(u.uPad,hl?.8:0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}}
function draw(G,dt,v){ // v: {pos,fly,beat,peak,kaza,ekran,menu}. kaza: kazadan beri geçen saniye, yoksa -1
  t+=dt;const k=r=>1-Math.exp(-dt*r);shake*=1-k(9);boost*=1-k(1.6);par*=1-k(1.5);cak*=1-k(5);vis.flash*=1-k(8);vis.al+=(1-vis.al)*k(30);trail=trail.filter(a=>(a.a*=1-k(7))>.02);
  // Taş her karede tam yerindedir: süzülerek çizilirse zeminde buz üstündeymiş gibi hissettiriyor.
  if(G.p){vis.x=G.p.x;vis.y=G.p.y;const yer=G.ground?.()&&!G.v?.on;vis.yer=yer?1-.75*Math.min(1,G.lockT/Core.LOCK):0}
  for(const r of G.grid)for(const c of r)if(c){c.f*=1-k(6);if(!G.clear&&c.o>0)c.o=Math.max(0,c.o-dt*(6+9*c.o));else if(c.o<0)c.o=Math.min(0,c.o+dt*(6-9*c.o))}bos+=((G.v?.on?1:0)-bos)*k(10);
  kz+=((v.kaza>=0?1:0)-kz)*k(v.kaza>=0?14:30);ke+=((v.ekran?1:0)-ke)*k(5);if(v.kaza>=.3&&!vurdu&&!v.ekran){vurdu=true;shake=3;if(!calm)vuru=1}vuru*=1-k(4);const sol=Math.max(0,Math.min(1,((v.kaza>=0?v.kaza:v.bit??-1)-.6)*3))*(1-ke);mor+=((v.bit>=0&&v.rek?1:0)-mor)*k(3);if(v.kaza>=0)while(harfN<3&&v.kaza>=HARFT[harfN]){harfN++;shake=.9}
  camera();if(asp<1&&ke>.001&&v.yer){const ust=1-72/css.h,alt=(v.yer.y+v.yer.h*v.yer.u-10)*cs+by+44/css.h,z0=view[2]*.85;oy+=((ust+alt)/2-oy)*ke;view[2]+=(Math.min(z0,Math.max(.05,(ust-alt)/2.84))-view[2])*ke} /* pist, yazının üstünde kalan boşluğa sığar */const cS=project(at(v.pos).x,at(v.pos).y),sh=new Float32Array(16),pr=((v.pos%1)+1)%1,px=2/css.h;sh.fill(-99);gl.disable(gl.BLEND);
  // Desen müziğin hızına göre akar; az hareket isteyen ekranda durur
  hizA+=((v.hiz||1)-hizA)*k(1.2);if(!calm)ak+=dt*(.55+.30*hizA)*(G.v?.on?.35:1);
  let u=use(P.bg,T.s);gl.uniform1f(u.uAsp,asp);gl.uniform1i(u.uDesen,tm.desen);gl.uniform3f(u.uZemin,...tm.zemin);gl.uniform3f(u.uVurgu,...tm.vurgu);gl.uniform1f(u.uAk,ak);gl.uniform1f(u.uPx,2/css.h);gl.uniform4f(u.uBoard,v.menu||v.ekran?99:bx,by,cs,0);full();if(!v.menu){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  u=use(P.line,T.s);gl.uniform1f(u.uAsp,asp);gl.uniform1f(u.uW,px*.8);gl.uniform3f(u.uIsik,(1-.65*bos)*(asp<1?1:1-.6*ke)*(1-.75*sol),par,0);gl.uniform1f(u.uKz,kz);gl.uniform1f(u.uMor,mor);gl.uniform3f(u.uZemin,...tm.zemin);gl.uniform4f(u.uV,...view,oy);gl.uniform1f(u.uCar,v.bit>=0?1:pr);el=(el+(calm?0:dt*(1.6+4*boost)))%1;gl.uniform2f(u.uEl,bos,el);gl.uniform1f(u.uFly,v.fly);gl.bindVertexArray(pst.vao);gl.drawArrays(gl.TRIANGLE_STRIP,0,(L+1)*2);
  const D=Hh/css.h,mk=[0,1/3,2/3].map((p,i)=>{const a=at(p);return[...project(a.x,a.y),(i?11:15)*D,0]});mk.push([...cS,(17+boost*5+ke*(calm?4:5+4*Math.sin(t*4)))*D,1]);u=use(P.dot,T.s);gl.uniform3f(u.uVurgu,...tm.vurgu);gl.uniform1f(u.uAsp,asp);gl.uniform4fv(u.uD,mk.flat());gl.bindVertexArray(vao0);gl.drawArrays(gl.POINTS,0,4);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);u=use(P.part,T.s);gl.uniform3f(u.uVurgu,...tm.vurgu);gl.uniform1f(u.uAsp,asp);gl.uniform1f(u.uT,t);gl.uniform1f(u.uCell,cs);gl.uniform1f(u.uPx,Hh/260);gl.uniform2f(u.uBy,bx,by);gl.uniform2f(u.uCarS,...cS);gl.uniform4fv(u.uBurst,burst.flat());gl.uniform4fv(u.uShock,sh);gl.bindVertexArray(vaoP);gl.drawArrays(gl.POINTS,0,N)}gl.disable(gl.BLEND);
  const X=bx+(calm?0:Math.sin(t*70)*shake*.0015),Yb=by-(calm?0:shake*.006),z=v.menu?1e-4:cs;
  u=use(P.out,null);tex(u.uTex,0,T.s);gl.uniform1f(u.uAsp,asp);gl.uniform4f(u.uBoard,v.menu?99:X,Yb,z,bos);gl.uniform3f(u.uSure,v.sure??0,v.menu?0:cak,v.hazir?.35+.65*v.beat:0);gl.uniform3f(u.uKa,kz,ke,vuru);gl.uniform3f(u.uZemin,...tm.zemin);full();
  if(v.menu)return;
  u=use(P.block,null);gl.uniform3f(u.uVurgu,...tm.vurgu);gl.uniform3f(u.uTon,...tm.ton);gl.uniform1f(u.uAsp,asp);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(vaoB);
  board(G,v.kaza,v.yer,v.bit,v.rek);flush(X,Yb,cs);if(v.ekran)return;if(G.hold)mini(G.hold,slots.hold,G.used?.35:1);slots.next.forEach((s,i)=>G.queue[i]&&mini(G.queue[i],s,1-i*.12));
}
return{on,draw,fit,at,get q(){return q},set q(v){q=v},reset(){trail=[];boost=bos=par=cak=kz=ke=0;vurdu=false;secim=bsec=null;harfN=mor=0},tema(i){tm=TEMA[i];pst=PST[i];const r=c=>'rgb('+c.map(x=>Math.round(x*255))+')';return{zemin:r(tm.zemin),vurgu:r(tm.vurgu)}},harita,N,hdr}}
