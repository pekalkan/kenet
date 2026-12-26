const H='#version 300 es\nprecision highp float;\n';
const NOISE=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const SHOCK=`uniform vec4 uShock[4];uniform float uT;
vec2 push(vec2 p){vec2 o=vec2(0);for(int i=0;i<4;i++){float age=uT-uShock[i].z;if(age<0.||age>3.)continue;vec2 d=p-uShock[i].xy;float l=length(d)+1e-3,r=age*.95;o+=d/l*exp(-(l-r)*(l-r)*150.)*exp(-age*1.7)*uShock[i].w;}return o;}`;
const QUAD=H+`out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`;
const FS_WATER=H+`in vec2 v;out vec4 o;uniform sampler2D uTrk;uniform float uAsp,uBeat,uPeak,uF,uFly,uLen,uPix;uniform vec3 uC;uniform mat3 uR;uniform vec4 uCar;uniform vec2 uDir;uniform vec4 uS[3];${SHOCK}${NOISE}
void main(){vec2 p=(v*2.-1.)*vec2(uAsp,1);vec2 k=push(p);p+=k*.05;
 vec3 rd=uR*normalize(vec3(p,-uF));float t=uC.z/max(-rd.z,.05);vec2 w=uC.xy+rd.xy*t;float px=t*uPix;
 vec4 T=texture(uTrk,w/5.2+.5);float d=T.x,pr=fract(atan(T.y,T.w)/6.2831853+1.),cv=T.z;
 // deniz
 vec2 q=w*5.;float n1=fbm(q+vec2(uT*.10,-uT*.07)),n2_=fbm(q*2.1-vec2(uT*.13,uT*.05)+n1);
 vec3 night=mix(vec3(.004,.030,.062),vec3(.008,.085,.120),n1),dawn=mix(vec3(.030,.030,.085),vec3(.20,.085,.090),n1);
 vec3 c=mix(night,dawn,uPeak*.6);
 float glit=smoothstep(.60,.80,n2_)*smoothstep(3.4,.2,length(w-vec2(.3,1.5)));c+=glit*mix(vec3(.10,.36,.42),vec3(.75,.40,.22),uPeak*.8)*.5;
 float wd=d+(n2_-.5)*.10;
 // kıyı
 float edge=.115+.24*fbm(w*2.3+4.)-d;float land=smoothstep(-px,px,edge);
 c+=vec3(.10,.42,.44)*exp(-abs(edge+.012+.01*sin(uT*.8+n1*9.))*60.)*(1.-land)*.6;
 vec3 ld=mix(vec3(.010,.022,.026),vec3(.022,.044,.040),fbm(w*9.));
 vec2 ci=floor(w*26.),cf=fract(w*26.)-.5;float r=h(ci),r2=h(ci+7.3);vec2 off=(vec2(r2,h(ci+3.1))-.5)*.6;
 float town=step(.70,r)*smoothstep(.085,.12,d)*exp(-dot(cf-off,cf-off)*46.);ld+=town*mix(vec3(1.,.66,.30),vec3(.55,.80,1.),step(.8,r2))*(.5+.35*sin(uT*(.5+r2)+r*60.))*.85;
 c=mix(c,ld,land);
 // yolun ışığı çevreye ve suya vuruyor
 int si=int(clamp(pr*3.,0.,2.99));vec4 S=uS[si];float done=uFly*step(pr,uCar.z);
 vec3 lc=mix(vec3(.16,.50,.60),mix(vec3(.35,.95,1.),S.rgb,S.a),max(done,S.a*uFly*.0));float pw=mix(.62,1.25,done);
 c+=lc*pw*(exp(-max(wd,0.)*15.)*.20+exp(-max(wd,0.)*5.)*.035)*(1.+.25*uBeat);
 // asfalt, kerb, çizgi
 float hw=.044,road=smoothstep(px,-px,d-hw);vec3 as_=vec3(.016,.020,.026)+.012*n2(w*90.);
 float edgeL=smoothstep(px*1.2+.003,0.,abs(d-hw+.004));float st=step(.5,fract(pr*uLen/.055));float kb=smoothstep(.9,2.2,cv);
 vec3 ec=mix(lc*pw*1.5+.05,mix(vec3(1.,.13,.10),vec3(1.),st)*.8,kb);
 c=mix(c,as_+lc*pw*.10,road);c+=edgeL*ec*.85;
 float cl=exp(-d*d/(.00005+px*px*.6));c+=cl*lc*pw*(.55+.25*uBeat);
 // direk lambaları
 float a=(fract(pr*96.)-.5)/96.*uLen;float ld2=length(vec2(a,d-.066));c+=vec3(1.,.80,.52)*exp(-ld2*ld2/(.000045+px*px))*.75;c+=vec3(1.,.70,.40)*exp(-ld2*32.)*.07;
 // sektör ve başlangıç çizgileri
 for(int i=0;i<3;i++){float g=fract(pr-float(i)/3.+.5)-.5;float al=abs(g)*uLen;float on=smoothstep(.013+px,.013,al)*smoothstep(.062+px,.062,d);
  if(i==0){float ck=step(.5,fract(g*uLen/.013))==step(.5,fract((d)/.013))?1.:.12;c=mix(c,vec3(ck)*1.1,on);}else c+=on*vec3(1.,.95,.85)*.55;}
 // araç
 vec2 cd=w-uCar.xy;float cl2=length(cd);vec2 ax=vec2(dot(cd,uDir),dot(cd,vec2(-uDir.y,uDir.x)));
 float beam=smoothstep(.0,.04,ax.x)*exp(-ax.x*5.)*smoothstep(.10+.42*ax.x,.0,abs(ax.y));c+=beam*vec3(1.,.93,.75)*.42*(.4+road);
 float back=fract(uCar.z-pr);float tail=exp(-back*uLen*(3.2-1.6*uCar.w))*step(back,.5);c+=tail*exp(-d*d/.00035)*mix(vec3(1.,.35,.16),vec3(1.,.75,.4),uCar.w)*(1.1+1.6*uCar.w);
 c+=vec3(1.,.90,.72)*(exp(-cl2*cl2/.00042)*4.5+exp(-cl2*13.)*(.40+.7*uCar.w));
 c+=vec3(.02,.13,.16)*length(k)*.5;c*=mix(1.,.45,smoothstep(3.,7.5,t));c*=1.-.45*dot(v-.5,v-.5)*2.;o=vec4(c,1);}`;
const VS_P=H+`layout(location=0)in vec4 aR;layout(location=1)in float aK;uniform float uAsp,uPx,uBeat,uCell;uniform vec4 uBurst[4];uniform vec2 uCarS,uBy;${SHOCK}
out vec3 vC;out float vA,vSoft;
void main(){float sd=aR.w;vec3 r=aR.xyz*2.-1.;vec2 p;float size,al;vec3 col;vSoft=0.;
 if(aK<0.){p=vec2(r.x*(uAsp+.1),mod(r.y+1.+uT*(.008+.02*sd),2.)-1.)*1.05;p+=.05*vec2(sin(uT*.21+sd*30.),cos(uT*.17+sd*50.));col=mix(vec3(.2,.6,.7),vec3(1.,.8,.55),step(.8,sd));size=1.+2.*pow(sd,5.);al=(.10+.28*sd*sd)*(.7+.3*sin(uT*(.6+sd)+sd*40.));if(aR.z>.985){size*=9.;al*=.10;vSoft=1.;}}
 else{vec4 b=uBurst[int(aK)];float life=1.15+.45*sd,age=uT-b.x;if(age<0.||age>life){gl_Position=vec4(9);gl_PointSize=0.;return;}
  float u=age/life;vec2 st=vec2((aR.x-.5)*10.*uCell+uBy.x,b.y+(aR.y-.5)*uCell*b.z);float q=1.-exp(-age*4.);
  vec2 sp=st+vec2(r.x*.4+sin(sd*50.)*.4,abs(r.z)*.6+.1)*q*.15+vec2(sin(age*4.+sd*30.),cos(age*3.+sd*20.))*.025*q;
  float e=smoothstep(.22,1.,u);e*=e;p=mix(sp,uCarS,e);col=mix(vec3(.5,1.,1.),vec3(1.,.78,.45),e);al=(1.-smoothstep(.93,1.,u))*(.16+.34*sd*sd+.45*e);size=1.2+1.3*sd;}
 p+=push(p)*(.10+.05*sd);vC=col;vA=al;gl_Position=vec4(p.x/uAsp,p.y,0,1);gl_PointSize=max(1.6,size*uPx);}`;
const FS_P=H+`in vec3 vC;in float vA,vSoft;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;float a=mix(exp(-d*4.5)-.011,.5*smoothstep(1.,.6,d),vSoft);o=vec4(vC*a*vA,1);}`;
const FS_BLUR=H+`in vec2 v;out vec4 o;uniform sampler2D uTex;uniform vec2 uD;void main(){vec3 c=texture(uTex,v).rgb*.227;c+=(texture(uTex,v+uD*1.385).rgb+texture(uTex,v-uD*1.385).rgb)*.316;c+=(texture(uTex,v+uD*3.231).rgb+texture(uTex,v-uD*3.231).rgb)*.0703;o=vec4(c,1);}`;
const TONE=`vec3 tone(vec3 c){return pow(1.-exp(-c*1.55),vec3(.88));}`;
const FS_OUT=H+`in vec2 v;out vec4 o;uniform sampler2D uTex,uB1,uB2;uniform float uT,uAsp;uniform vec4 uBoard;uniform float uDim;${TONE}
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec3 c=texture(uTex,v).rgb+texture(uB1,v).rgb*.5+texture(uB2,v).rgb*.65;
 vec2 p=(v*2.-1.)*vec2(uAsp,1)-uBoard.xy;float cs=uBoard.z,d=box(p,vec2(5.,10.)*cs+.012,.022);
 float in_=smoothstep(.003,-.003,d);vec3 dim=mix(c,texture(uB1,v).rgb,.35)*uDim+vec3(.0,.005,.010);c=mix(c,dim,in_);
 vec2 g=abs(fract(p/cs+vec2(5.,10.))-.5);float dots=smoothstep(.44,.5,g.x)*smoothstep(.44,.5,g.y);c+=in_*dots*vec3(.05,.12,.13);
 float line=exp(-abs(d)*650.)*.4+exp(-abs(d)*60.)*.05;c+=line*vec3(.35,.85,.85)*(.45+.55*smoothstep(1.,-1.,p.y));
 c=tone(c)+(rnd(v+fract(uT))-.5)/200.;o=vec4(c,1);}`;
const VS_B=H+`layout(location=0)in vec4 iA;layout(location=1)in vec4 iB;uniform float uAsp,uPad;uniform vec4 uBoard;out vec2 q,uvS;flat out vec4 B;flat out vec2 S;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 pad=vec2(uPad);B=iB;S=iA.zw;q=(c*(iA.zw+2.*pad)-pad);vec2 p=(iA.xy+q-vec2(5.,10.))*uBoard.z+uBoard.xy;vec2 n=vec2(p.x/uAsp,p.y);uvS=n*.5+.5;gl_Position=vec4(n,0,1);}`;
const FS_B=H+`in vec2 q,uvS;flat in vec4 B;flat in vec2 S;out vec4 o;uniform sampler2D uTex,uB1;uniform float uHalo,uT,uBeat,uK;${TONE}
vec3 pal(int i){return vec3[8](vec3(.25,.92,1.),vec3(1.,.78,.32),vec3(.80,.52,1.),vec3(.35,1.,.62),vec3(1.,.38,.42),vec3(.32,.55,1.),vec3(1.,.55,.25),vec3(1.))[i];}
void main(){int kind=int(B.x/10.),ci=int(mod(B.x,10.));vec3 t=pal(ci);float glow=B.z,al=B.w;
 if(kind==2){if(uHalo<.5)discard;vec2 w=q/S;if(w.x<0.||w.x>1.||w.y<0.||w.y>1.)discard;float e=smoothstep(0.,.25,w.x)*smoothstep(1.,.75,w.x);o=vec4(t*e*pow(1.-w.y,1.5)*al*.55,0);return;}
 int m=int(B.y);vec2 lo=vec2((m&1)>0?-.4:.035,(m&4)>0?-.4:.035),hi=vec2((m&2)>0?1.4:.965,(m&8)>0?1.4:.965);
 vec2 cc=(lo+hi)*.5,hs=(hi-lo)*.5;vec2 pp=q-cc,a=abs(pp)-hs+.17;float d=length(max(a,0.))+min(max(a.x,a.y),0.)-.17;
 if(uHalo>.5){if(kind==1||uK<0.)discard;float hd=length(max(abs(q-.5)-.5,0.));o=vec4(t*exp(-hd*5.5)*(.17+.08*uBeat+glow*.9)*al,0);return;}
 if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)discard;float cov=smoothstep(.02,-.02,d);
 if(kind==1){float l=smoothstep(.07,.02,abs(d+.03));o=vec4(t*(l*.55+cov*.05),(l*.4+cov*.03))*al;return;}
 vec2 dir=max(a,0.);dir=length(dir)>.001?normalize(dir):(a.x>a.y?vec2(1,0):vec2(0,1));vec2 n=dir*sign(pp);float ed=smoothstep(-.2,-.01,d);vec2 nn=n*ed;
 vec3 bg=texture(uTex,uvS-nn*.035).rgb*.8+texture(uB1,uvS-nn*.05).rgb*1.1;
 float li=dot(nn,normalize(vec2(-.45,.9)));vec3 c=bg*(t*1.1+.35)+t*.30;
 c+=t*pow(max(-li,0.),1.4)*1.25+t*ed*.22;c+=(t*.35+.75)*pow(max(li,0.),2.2)*.8;
 c+=vec3(1)*smoothstep(.04,.0,abs(d+.055))*smoothstep(-.15,.7,li)*.55;
 float dg=fract((gl_FragCoord.x*.45+gl_FragCoord.y)*uK);c+=(t*.6+.4)*smoothstep(.13,.0,abs(dg-.5))*.10*(1.-ed);
 c+=t*.06*uBeat+mix(t,vec3(1.,.95,.85),.7)*glow*1.8;
 o=vec4(tone(c),1)*cov*al;}`;
