// Çizim: sahil pisti, cam bloklar, ışıklar. Oyunun kuralını bilmez; Scene.draw(G,view) ile beslenir.
function Scene(cv){
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=Math.min(innerWidth,innerHeight)<500;
const hdr=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}}
const P={water:prog(QUAD,FS_WATER),part:prog(VS_P,FS_P),blur:prog(QUAD,FS_BLUR),out:prog(QUAD,FS_OUT),block:prog(VS_B,FS_B)};
// ---- pist: kendi çizimimiz, gerçek bir pist değil
const CP=[[.88,-.55],[.90,.05],[.84,.55],[.92,1.05],[.66,1.45],[.24,1.34],[.14,.98],[-.22,.92],[-.40,1.32],[-.78,1.40],[-.96,1.02],[-.70,.62],[-.84,.22],[-.36,.04],[-.30,-.34],[-.82,-.46],[-.96,-.88],[-.70,-1.32],[-.26,-1.16],[.02,-1.46],[.48,-1.52],[.82,-1.18]];
const line=[];for(let i=0;i<CP.length;i++){const g=j=>CP[(i+j+CP.length)%CP.length],[a,b,c,d]=[g(-1),g(0),g(1),g(2)];for(let k=0;k<22;k++){const t=k/22;line.push([0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t**3)))}}
const L=line.length,cum=[0];for(let i=0;i<L;i++){const a=line[i],b=line[(i+1)%L];cum.push(cum[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}const LEN=cum[L];
const bend=line.map((_,i)=>{const a=line[(i-5+L)%L],b=line[i],c=line[(i+5)%L];let d=Math.atan2(c[1]-b[1],c[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0]);d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));return d/(Math.hypot(c[0]-a[0],c[1]-a[1])/2)});
function at(p){p=((p%1)+1)%1*LEN;let lo=0,hi=L;while(hi-lo>1){const m=lo+hi>>1;cum[m]<=p?lo=m:hi=m}const a=line[lo],b=line[(lo+1)%L],l=cum[lo+1]-cum[lo],t=(p-cum[lo])/l;return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,dx:(b[0]-a[0])/l,dy:(b[1]-a[1])/l}}
const TN=288,BOX=5.2,map=new Float32Array(TN*TN*4);
for(let j=0;j<TN;j++)for(let i=0;i<TN;i++){const x=((i+.5)/TN-.5)*BOX,y=((j+.5)/TN-.5)*BOX;let bd=1e9,bs=0,bc=0;for(let s=0;s<L;s+=1){const a=line[s],b=line[(s+1)%L],ex=b[0]-a[0],ey=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(y-a[1])*ey)/(ex*ex+ey*ey))),qx=x-a[0]-ex*t,qy=y-a[1]-ey*t,d=qx*qx+qy*qy;if(d<bd){bd=d;bs=(cum[s]+(cum[s+1]-cum[s])*t)/LEN;bc=bend[s]}}map.set([Math.sqrt(bd),Math.sin(bs*6.2831853),bc,Math.cos(bs*6.2831853)],(j*TN+i)*4)}
const trk=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,trk);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,TN,TN,0,gl.RGBA,gl.FLOAT,map);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
// ---- ışık noktaları: ilk bölüm havada yüzer, gerisi silinen satırdan araca akar
let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const NA=small?900:1800,NB=small?1400:2600,N=NA+NB*4,pd=new Float32Array(N*5);for(let i=0;i<N;i++)pd.set([R(),R(),R(),R(),i<NA?-1:(i-NA)%4],i*5);
const vaoP=gl.createVertexArray(),bufP=gl.createBuffer();gl.bindVertexArray(vaoP);gl.bindBuffer(gl.ARRAY_BUFFER,bufP);gl.bufferData(gl.ARRAY_BUFFER,pd,gl.STATIC_DRAW);[[0,4,0],[1,1,16]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,20,o)});
const MAX=420,inst=new Float32Array(MAX*8),vaoB=gl.createVertexArray(),bufB=gl.createBuffer();gl.bindVertexArray(vaoB);gl.bindBuffer(gl.ARRAY_BUFFER,bufB);gl.bufferData(gl.ARRAY_BUFFER,inst.byteLength,gl.DYNAMIC_DRAW);[0,1].forEach(l=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,l*16);gl.vertexAttribDivisor(l,1)});
const vao0=gl.createVertexArray();
let W=0,Hh=0,asp=1,q=1,cs=.08,bx=0,by=0,T={},css={w:1,h:1},slots=null;
function target(w,h){const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);hdr?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
// board: ekrandaki tahta kutusu (css px), slots: tut ve sıradaki parçaların yerleri
function fit(board,sl){const d=Math.min(devicePixelRatio||1,2)*q;css={w:cv.clientWidth,h:cv.clientHeight};if(!css.w||!css.h)return;W=cv.width=Math.round(css.w*d);Hh=cv.height=Math.round(css.h*d);asp=W/Hh;
  for(const k in T){gl.deleteTexture(T[k].t);gl.deleteFramebuffer(T[k].f)}const w=n=>Math.max(1,W/n|0),h=n=>Math.max(1,Hh/n|0);T={s:target(W,Hh),a:target(w(4),h(4)),b:target(w(4),h(4)),c:target(w(12),h(12)),d:target(w(12),h(12))};
  cs=board.cell*2/css.h;[bx,by]=ndc(board.x+board.cell*5,board.y+board.cell*10);slots=sl}
const ndc=(x,y)=>[(x*2-css.w)/css.h,1-y*2/css.h];
// ---- kamera
const F=1.7;let cam;
function camera(t){const wide=asp>1,yaw=(wide?Math.PI/2:0)+(calm?0:.05*Math.sin(t*.07)),til=.50+(calm?0:.03*Math.sin(t*.05)),dist=wide?Math.max(1.72*F/asp,1.22*F):Math.max(1.06*F/asp,1.55*F);
  const cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(til),st=Math.sin(til);
  const r=[cy,sy,0],u=[-sy*ct,cy*ct,st],b=[sy*st,-cy*st,ct];const o=wide?[0,0]:[0,-.06];
  cam={C:[b[0]*dist+o[0],b[1]*dist+o[1],b[2]*dist],r,u,b}}
function project(x,y){const d=[x-cam.C[0],y-cam.C[1],-cam.C[2]],dot=v=>d[0]*v[0]+d[1]*v[1]+d[2]*v[2],z=-dot(cam.b);return[dot(cam.r)/z*F,dot(cam.u)/z*F]}
// ---- olaylar
let t=10,shock=Array.from({length:4},()=>[0,0,-99,0]),si=0,burst=Array.from({length:4},()=>[-99,0,1,0]),bi=0,shake=0,trail=[],vis={x:3,y:0,flash:0,al:1,id:null},boost=0;
const wx=x=>(x-5)*cs+bx,wy=y=>(y-10)*cs+by,Y=y=>Core.ROWS-1-y;
const ring=(x,y,s)=>{shock[si++%4]=[x,y,t,s]};
const on={
  spawn(G){vis={x:G.p.x,y:G.p.y,flash:.25,al:0,id:G.p}},rot(){vis.flash=.45},
  drop(G,{n}){const cs_=G.cells(),k=Core.KIND[G.p.t];if(n>1)for(const x of new Set(cs_.map(c=>c[0]))){const ty=Math.min(...cs_.filter(c=>c[0]===x).map(c=>c[1]));trail.push({x,y:Y(ty)+1,h:n,k,a:1})}shake=.55},
  lock(G,{cs:c}){const ys=c.map(p=>Y(p[1])),xs=c.map(p=>p[0]);ring(wx(Math.min(...xs)+1.2),wy(Math.min(...ys)),.6)},
  clear(G,{rows,n}){const m=rows.reduce((a,b)=>a+b)/n;burst[bi++%4]=[t+.04,wy(Y(m)+.5),Math.max(...rows)-Math.min(...rows)+1,0];ring(bx,wy(Y(m)+.5),.9+.35*n);shake=.35+.25*n;boost=Math.min(1,.45+.2*n)},
};
// ---- çizim
const use=(o,tg)=>{gl.useProgram(o.p);gl.bindFramebuffer(gl.FRAMEBUFFER,tg?tg.f:null);gl.viewport(0,0,tg?tg.w:W,tg?tg.h:Hh);return o.u};
const tex=(l,i,o)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.uniform1i(l,i)};
const full=()=>{gl.bindVertexArray(vao0);gl.drawArrays(gl.TRIANGLES,0,3)};
function blur(src,a,b,r){for(let i=0;i<2;i++){let u=use(P.blur,b);tex(u.uTex,0,i?a:src);gl.uniform2f(u.uD,(1+i)*r/a.w,0);full();u=use(P.blur,a);tex(u.uTex,0,b);gl.uniform2f(u.uD,0,(1+i)*r/a.h);full()}}
const mask=(c,[x,y])=>{const h=(a,b)=>c.some(p=>p[0]===a&&p[1]===b);return(h(x-1,y)?1:0)|(h(x+1,y)?2:0)|(h(x,y+1)?4:0)|(h(x,y-1)?8:0)};
let n=0;const add=(x,y,w,h,kind,m,glow,al)=>{if(n<MAX)inst.set([x,y,w,h,kind,m,glow,al],n++*8)};
function board(G,dead){n=0;
  for(const a of trail)add(a.x,a.y,1,a.h,20+a.k,0,0,a.a);
  const cl=G.clear;G.grid.forEach((r,y)=>r.forEach((c,x)=>{if(!c||y<Core.HID-1&&!c.o)return;let g=c.f*.45,al=dead?.45:1;if(cl?.rows.includes(y)){const u=Math.max(0,Math.min(1,cl.t/Core.CLEAR*1.7-Math.abs(x-4.5)*.12));g=u;al=1-u*u*.85}if(Y(y)<20)add(x,Y(y)+c.o,1,1,c.k,c.m,g,al)}));
  if(G.p){const p=G.p,k=Core.KIND[p.t],now=G.cells(),gy=G.ghost();for(const c of now){const m=mask(now,c);if(gy!==p.y&&Y(c[1]+gy-p.y)<20)add(c[0],Y(c[1]+gy-p.y),1,1,10+k,m,0,1);const yy=Y(c[1])-(vis.y-p.y);if(yy<19.95)add(c[0]+vis.x-p.x,yy,1,1,k,m,.08+vis.flash*.4,vis.al*Math.min(1,(19.95-yy)*2))}}
}
function mini(type,s,al){const m=Core.ROT[type][0],c=[];m.forEach((r,i)=>r.forEach((v,j)=>v&&c.push([j,i])));const X=c.map(a=>a[0]),Z=c.map(a=>a[1]),ox=(Math.min(...X)+Math.max(...X)+1)/2,oy=(Math.min(...Z)+Math.max(...Z)+1)/2;n=0;for(const p of c)add(5+p[0]-ox,10+oy-p[1]-1,1,1,Core.KIND[type],mask(c,p),.16,al);flush(...ndc(s.x,s.y),s.u*2/css.h,true)}
function flush(x,y,z,noHalo){const u=P.block.u;gl.bindBuffer(gl.ARRAY_BUFFER,bufB);gl.bufferSubData(gl.ARRAY_BUFFER,0,inst.subarray(0,n*8));gl.uniform4f(u.uBoard,x,y,z,0);gl.uniform1f(u.uK,.75/(z*Hh));for(const hl of noHalo?[0]:[1,0]){gl.uniform1f(u.uHalo,hl);gl.uniform1f(u.uPad,hl?.8:0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}}
function draw(G,dt,v){ // v: {pos,fly,sec:[[r,g,b,a]x3],beat,peak,dead,menu}
  t+=dt;const k=r=>1-Math.exp(-dt*r);shake*=1-k(9);boost*=1-k(1.6);vis.flash*=1-k(8);vis.al+=(1-vis.al)*k(30);trail=trail.filter(a=>(a.a*=1-k(7))>.02);
  if(G.p){vis.x+=(G.p.x-vis.x)*k(55);vis.y+=(G.p.y-vis.y)*k(38)}
  for(const r of G.grid)for(const c of r)if(c){c.f*=1-k(6);if(!G.clear&&c.o>0)c.o=Math.max(0,c.o-dt*(6+9*c.o))}
  camera(t);const car=at(v.pos),cS=project(car.x,car.y),sh=new Float32Array(shock.flat()),B=v.beat,pr=((v.pos%1)+1)%1;gl.disable(gl.BLEND);
  let u=use(P.water,T.s);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,trk);gl.uniform1i(u.uTrk,0);gl.uniform1f(u.uAsp,asp);gl.uniform1f(u.uT,t);gl.uniform1f(u.uBeat,B);gl.uniform1f(u.uPeak,v.peak);gl.uniform1f(u.uF,F);gl.uniform1f(u.uFly,v.fly);gl.uniform1f(u.uLen,LEN);gl.uniform1f(u.uPix,2/Hh/F);gl.uniform3f(u.uC,...cam.C);gl.uniformMatrix3fv(u.uR,false,[...cam.r,...cam.u,...cam.b]);gl.uniform4f(u.uCar,car.x,car.y,pr,boost);gl.uniform2f(u.uDir,car.dx,car.dy);gl.uniform4fv(u.uS,v.sec.flat());gl.uniform4fv(u.uShock,sh);full();
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);u=use(P.part,T.s);gl.uniform1f(u.uAsp,asp);gl.uniform1f(u.uT,t);gl.uniform1f(u.uCell,cs);gl.uniform1f(u.uPx,Hh/260);gl.uniform2f(u.uBy,bx,by);gl.uniform2f(u.uCarS,...cS);gl.uniform4fv(u.uBurst,burst.flat());gl.uniform4fv(u.uShock,sh);gl.bindVertexArray(vaoP);gl.drawArrays(gl.POINTS,0,N);gl.disable(gl.BLEND);
  blur(T.s,T.a,T.b,1);blur(T.a,T.c,T.d,1);
  const X=bx+(calm?0:Math.sin(t*70)*shake*.0015),Yb=by-(calm?0:shake*.006),z=v.menu?1e-4:cs;
  u=use(P.out,null);tex(u.uTex,0,T.s);tex(u.uB1,1,T.a);tex(u.uB2,2,T.c);gl.uniform1f(u.uT,t);gl.uniform1f(u.uAsp,asp);gl.uniform1f(u.uDim,.44);gl.uniform4f(u.uBoard,v.menu?99:X,Yb,z,0);full();
  if(v.menu)return;
  u=use(P.block,null);tex(u.uTex,0,T.s);tex(u.uB1,1,T.a);gl.uniform1f(u.uBeat,B);gl.uniform1f(u.uAsp,asp);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(vaoB);
  board(G,v.dead);flush(X,Yb,cs);if(G.hold)mini(G.hold,slots.hold,G.used?.35:1);slots.next.forEach((s,i)=>G.queue[i]&&mini(G.queue[i],s,1-i*.12));
}
return{on,draw,fit,at,get q(){return q},set q(v){q=v},reset(){trail=[];boost=0},N,LEN,hdr}}
