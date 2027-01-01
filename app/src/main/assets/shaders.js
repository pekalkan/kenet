const H='#version 300 es\nprecision highp float;\n';
const SHOCK=`uniform vec4 uShock[4];uniform float uT;
vec2 push(vec2 p){vec2 o=vec2(0);for(int i=0;i<4;i++){float age=uT-uShock[i].z;if(age<0.||age>3.)continue;vec2 d=p-uShock[i].xy;float l=length(d)+1e-3,r=age*.95;o+=d/l*exp(-(l-r)*(l-r)*150.)*exp(-age*1.7)*uShock[i].w;}return o;}`;
const QUAD=H+`out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`;
// zemin: düz renk, üstünde çizgisel desen. 1 yağmur: eğik ince çizgiler, 2 çöl: kum tepelerinin sırtları ve uçuşan kum. Tahtanın içinde desen kısılır.
const FS_BG=H+`in vec2 v;out vec4 o;uniform float uAsp,uAk,uPx;uniform int uDesen;uniform vec3 uZemin,uVurgu;uniform vec4 uBoard;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
void main(){vec2 p=(v*2.-1.)*vec2(uAsp,1);vec3 c=uZemin;float s=0.;
 if(uDesen==1){for(int k=0;k<3;k++){float K=float(k),n=7.+K*5.;vec2 q=vec2(p.x+p.y*.16,p.y)*n*.5;float i=floor(q.x),r=h(i+K*71.),y=q.y*.16+uAk*(.75+.5*r)*(1.1-K*.22)+r*17.,f=fract(y),j=h(floor(y)+i*3.1+K*9.);
   float x=abs(fract(q.x)-.2-.6*j)/(n*.5),L=.22+.2*r;s+=step(.45,j)*smoothstep(uPx*1.5,uPx*.3,x)*smoothstep(L,0.,f)*step(.004,f)*(.62-K*.16);}}
 else if(uDesen==2){for(int k=0;k<7;k++){float K=float(k),x=p.x*.9+K*2.3+uAk*.022*(7.-K),y=.62-K*.25+.10*sin(x*1.25+K)+.045*sin(x*2.7+K*1.9);s=max(s*step(y,p.y),smoothstep(uPx*1.4,uPx*.4,abs(p.y-y))*(.20+.055*K));}
   for(int k=0;k<2;k++){float K=float(k),n=9.+K*6.;vec2 q=p*n;q.y+=.5*sin(q.x*.2+K*2.);float i=floor(q.y),r=h(i+K*37.),x=q.x*.045-uAk*(.16+.2*r)+r*13.,f=fract(x),j=h(floor(x)+i*5.3);s+=step(.72,j)*smoothstep(uPx*1.3,uPx*.3,abs(fract(q.y)-.5)/n)*smoothstep(0.,.12,f)*smoothstep(.3,.12,f)*.34;}}
 vec2 b=abs(p-uBoard.xy)-vec2(5.,10.)*uBoard.z;if(max(b.x,b.y)<0.)s*=.3;
 o=vec4(c+mix(uVurgu,vec3(1),.3)*s*.62,1);}`;
// pist: tek, düz bir çizgi; geçilen yol koyu yeşile döner, tur bitince bir an parlar. aL = yer, normal yönü, ilerleme
const VS_L=H+`layout(location=0)in vec4 aL;layout(location=1)in float aP;uniform float uAsp,uW;uniform vec4 uV;out float vS,vP;
void main(){float s=gl_VertexID%2==0?1.:-1.;vec2 q=mat2(uV.x,-uV.y,uV.y,uV.x)*aL.xy*uV.z+vec2(0.,uV.w),n=mat2(uV.x,-uV.y,uV.y,uV.x)*aL.zw;q+=n*s*uW*2.;vS=s*2.;vP=aP;gl_Position=vec4(q.x/uAsp,q.y,0,1);}`;
const FS_L=H+`in float vS,vP;out vec4 o;uniform float uCar,uFly;uniform vec3 uIsik;uniform vec2 uEl;uniform float uKz,uMor;uniform vec3 uZemin;void main(){float w=fwidth(vS),a=smoothstep(1.+w*.5,1.-w*.5,abs(vS));vec3 c=mix(vec3(.15)+uZemin*.9,mix(mix(vec3(.09,.40,.21),vec3(.91,.082,.047),uKz),vec3(.56,.33,.86),uMor),uFly*step(vP,uCar));c=mix(c,vec3(.21,.79,.435),uIsik.y)*uIsik.x;
 // Tam şarj: pistte ileri doğru akan altı ışık ve arabanın arkasında parlak bir iz
 float ak=.55*pow(fract(vP*6.-uEl.y),7.)+exp(-fract(uCar-vP)*20.);c=mix(c,vec3(.62,1.,.78),min(1.,ak)*uEl.x);o=vec4(c*a,a);}`;
const VS_D=H+`uniform vec4 uD[4];uniform float uAsp;out float vK;void main(){vec4 d=uD[gl_VertexID];vK=d.w;gl_Position=vec4(d.x/uAsp,d.y,0,1);gl_PointSize=d.z;}`;
const FS_D=H+`in float vK;out vec4 o;uniform vec3 uVurgu;void main(){float d=length(gl_PointCoord*2.-1.),w=fwidth(d),a=smoothstep(1.,1.-w*1.5,d),in_=smoothstep(.64+w,.64-w,d);vec3 c=vK>.5?uVurgu*in_:mix(vec3(.42),vec3(0),in_);o=vec4(c*a,a);}`;
const VS_P=H+`layout(location=0)in vec4 aR;layout(location=1)in float aK;uniform vec3 uVurgu;uniform float uAsp,uPx,uBeat,uCell;uniform vec4 uBurst[4];uniform vec2 uCarS,uBy;${SHOCK}
out vec3 vC;out float vA,vSoft;
void main(){float sd=aR.w;vec3 r=aR.xyz*2.-1.;vec2 p;float size,al;vec3 col;vSoft=0.;
 if(aK<0.){p=vec2(r.x*(uAsp+.1),mod(r.y+1.+uT*(.008+.02*sd),2.)-1.)*1.05;p+=.05*vec2(sin(uT*.21+sd*30.),cos(uT*.17+sd*50.));col=mix(vec3(.2,.6,.7),vec3(1.,.8,.55),step(.8,sd));size=1.+2.*pow(sd,5.);al=(.10+.28*sd*sd)*(.7+.3*sin(uT*(.6+sd)+sd*40.));if(aR.z>.985){size*=9.;al*=.10;vSoft=1.;}}
 else{vec4 b=uBurst[int(aK)];float life=1.15+.45*sd,age=uT-b.x;if(age<0.||age>life){gl_Position=vec4(9);gl_PointSize=0.;return;}
  float u=age/life;vec2 st=vec2((aR.x-.5)*10.*uCell+uBy.x,b.y+(aR.y-.5)*uCell*b.z);float q=1.-exp(-age*4.);
  vec2 sp=st+vec2(r.x*.4+sin(sd*50.)*.4,abs(r.z)*.6+.1)*q*.15+vec2(sin(age*4.+sd*30.),cos(age*3.+sd*20.))*.025*q;
  float e=smoothstep(.22,1.,u);e*=e;p=mix(sp,uCarS,e);col=mix(vec3(.8),uVurgu,e);al=(1.-smoothstep(.93,1.,u))*(.16+.34*sd*sd+.45*e);size=1.2+1.3*sd;}
 p+=push(p)*(.10+.05*sd);vC=col;vA=al;gl_Position=vec4(p.x/uAsp,p.y,0,1);gl_PointSize=max(1.6,size*uPx);}`;
const FS_P=H+`in vec3 vC;in float vA,vSoft;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;float a=mix(exp(-d*4.5)-.011,.5*smoothstep(1.,.6,d),vSoft);o=vec4(vC*a*vA,1);}`;
const FS_OUT=H+`in vec2 v;out vec4 o;uniform sampler2D uTex;uniform float uAsp;uniform vec4 uBoard;uniform vec3 uSure,uKa,uZemin;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec3 c=texture(uTex,v).rgb;vec2 p=(v*2.-1.)*vec2(uAsp,1)-uBoard.xy;float d=box(p,vec2(5.,10.)*uBoard.z+.012,.012),w=fwidth(p.y);
 
 // Tam şarjda çerçeve geri sayımdır: ışık yukarıdan aşağı söner. uSure = kalan süre, patlama parıltısı
 float k=uBoard.w,yan=(p.y/(10.*uBoard.z)+1.)*.5,dolu=k*step(yan,uSure.x*1.02),kal=1.+2.*dolu;
 // uKa: kaza anı (x çerçeve kızarır, y tahta kaybolur, z çarpma parıltısı)
 kal+=1.5*uKa.x;float g=1.-uKa.y;
 c+=vec3(.040*(1.-.6*k))*step(d,0.)*g*(1.-smoothstep(.04,.3,max(c.r,max(c.g,c.b))-max(uZemin.b,uZemin.r)));c+=(vec3(.16*uSure.y)+vec3(.42,.035,.02)*uKa.z)*step(d,0.);c=mix(c,mix(vec3(mix(mix(.17,.85,uSure.z),.95,dolu)+.6*uSure.y),vec3(.91,.082,.047),uKa.x),g*smoothstep(w*1.2*kal,w*(1.2*kal-.8),abs(d)));o=vec4(c,1);}`;
const VS_B=H+`layout(location=0)in vec4 iA;layout(location=1)in vec4 iB;uniform float uAsp,uPad;uniform vec4 uBoard;out vec2 q,uvS;flat out vec4 B;flat out vec2 S;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 pad=vec2(uPad);B=iB;S=iA.zw;q=(c*(iA.zw+2.*pad)-pad);float bo=iB.y<0.?-iB.y:1.;vec2 p=(iA.xy+.5+(q-.5)*bo-vec2(5.,10.))*uBoard.z+uBoard.xy;vec2 n=vec2(p.x/uAsp,p.y);uvS=n*.5+.5;gl_Position=vec4(n,0,1);}`;
const FS_B=H+`in vec2 q;flat in vec4 B;flat in vec2 S;out vec4 o;uniform float uHalo;uniform vec3 uVurgu,uTon;   // vurgu: bölümün rengi, ton: grilerin hafif boyası, 8: rekor moru
vec3 pal(int i){return i==2?uVurgu:i==8?vec3(.69,.42,1.):uTon*vec3[8](vec3(1),vec3(.545,.545,.565),vec3(0),vec3(.714,.714,.73),vec3(.40,.40,.42),vec3(.475,.475,.50),vec3(.85,.85,.86),vec3(1))[i];}
void main(){int kind=int(B.x/10.);vec3 t=pal(int(mod(B.x,10.)));float al=B.w;
 if(kind==2){if(uHalo<.5)discard;vec2 w=q/S;if(w.x<.08||w.x>.92||w.y<0.||w.y>1.)discard;o=vec4(t*pow(1.-w.y,1.5)*al*.22,0);return;}
 if(uHalo>.5)discard;
 float d=length(q-.5),w=fwidth(d);if(kind==1){float l=smoothstep(.035+w,.035,abs(d-.425))*.5*al;o=vec4(mix(t,vec3(1),.35)*l,l);return;}
 float a=smoothstep(.465+w*.5,.465-w*.5,d)*al;o=vec4(mix(t,vec3(1),clamp(B.z,0.,1.))*a,a);}`;
