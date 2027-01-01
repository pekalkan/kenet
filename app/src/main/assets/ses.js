// Müzik: her pistin kendi parçası var. 'katman' parçalarda bütün kanallar birlikte döner ve oyun ilerledikçe açılır;
// 'bolum' parçalarda her hız basamağının ayrı bölümü var, geçiş müziğin ölçü başında olur.
// Hamle sesleri çalan parçanın dizisinden beş notadır, müzikle çatışmaz. kat sırası [düzey x5 aşama].
const F3=[5000,20000,11000,20000,20000],uc=(ad,a,b,c)=>[['muzik/'+ad+'1.mp4',[...a,0,0,0]],['muzik/'+ad+'2.mp4',[0,0,...b,0]],['muzik/'+ad+'3.mp4',[0,0,0,0,c]]];
const PARCA={
  yagA:{ad:'Kenet Yagmur A',bpm:124,beats:64,olcu:4,adim:1/4,nota:[66,68,71,73,75],kok:51.9,bolum:[0,0,1,1,2],f:F3,kat:uc('yagmura',[.9,1.02],[.62,.69],.77)},
  yagB:{ad:'Kenet Yagmur B',bpm:86,beats:32,olcu:2,adim:1/8,nota:[64,66,69,71,73],kok:46.2,bolum:[0,0,1,1,2],f:F3,kat:uc('yagmurb',[.81,.91],[.7,.78],.88)},
  colA:{ad:'Kenet Col A',bpm:122,beats:64,uz:[32,64,64],olcu:4,adim:1/4,nota:[64,67,69,71,74],kok:55,bolum:[0,0,1,1,2],f:F3,kat:uc('cola',[1.2,1.35],[.71,.79],.88)},   // uz: bölümlerin vuruş sayısı farklıysa
  colB:{ad:'Kenet Col B',bpm:140,beats:64,uz:[32,64,64],olcu:4,adim:1/4,nota:[65,67,70,72,74],kok:49,bolum:[0,0,1,1,2],f:F3,kat:uc('colb',[.83,.93],[.7,.78],.88)},
  d:{ad:'Kenet Pist D',bpm:85,beats:64,olcu:2,adim:1/8,nota:[64,67,69,71,74],kok:61.7,bolum:[0,0,1,1,2],f:[5000,20000,11000,20000,20000],
    kat:[['muzik/d1.mp4',[1.2,1.35,0,0,0]],['muzik/d2.mp4',[0,0,.72,.8,0]],['muzik/d3.mp4',[0,0,0,0,.88]]]},
  derin:{ad:'Kenet Derin',gir:80,   // gir: tur geçişinde sakin başından değil, dolu çaldığı 21. ölçüden başlar
    bpm:109.994,beats:168,olcu:4,adim:1/4,nota:[70,73,75,77,80],kok:58.3,f:[3500,7000,14000,14000,20000],
    kat:[['muzik/ezgi.mp4',[.9,.9,.9,.9,1]],['muzik/bas.mp4',[.6,.8,.9,.9,1]],['muzik/davul.mp4',[0,.25,.6,.75,.95]]]}};
// Giriş ekranının müziği (Kenet Giris 2, 100 BPM), nakaratın ilk vuruşundan başlar: 'Başla'da kesilir, start ışıkları sessizlikte yanar.
const GIRIS={dosya:'muzik/giris.mp4',bpm:100,sure:38.4,guc:1.1};
const PRE=.5;
function Ses(ctx){
  const T=()=>ctx.currentTime;
  const G=(v,to)=>{const n=ctx.createGain();n.gain.value=v;to&&n.connect(to);return n};
  const lim=ctx.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=8;lim.attack.value=.003;lim.release.value=.18;lim.connect(G(.7,ctx.destination));
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;lp.Q.value=.5;const bog=ctx.createBiquadFilter(),bogG=G(1,lim);bog.type='lowpass';bog.frequency.value=20000;bog.Q.value=.6;lp.connect(bog).connect(bogG);   // tam şarjda müzik boğulur
  const fx=G(.8,lim),d=ctx.createDelay(1),fb=G(.28);fx.connect(G(.22,d));d.connect(fb).connect(d);d.connect(lim);
  // istenen parça ve aşama; aşama 0 ve 1 yavaş, 2 ve 3 hızlı, 4 çok hızlı
  let pk='d',st=0,cal=null,eski=null,ready=null;const buf={};
  const P=()=>PARCA[pk],B=()=>60/P().bpm,A=()=>B()*P().adim,grup=()=>P().bolum?.[st]??-1;
  const eko=()=>d.delayTime.setTargetAtTime(A()*3,T(),.05);eko();
  function duzey(tau,t=T()){if(!cal)return;const p=PARCA[cal.k];for(const[i,g]of cal.g)g.gain.setTargetAtTime(p.kat[i][1][st],t,tau);lp.frequency.setTargetAtTime(p.f[st],t,tau)}
  function calistir(t,bas=0){const p=P(),b=60/p.bpm,suz=ctx.createBiquadFilter(),out=G(1,suz),c={k:pk,gr:grup(),t0:t,B:b,A:b*p.adim,L:b*p.olcu,out,suz,g:[],src:[]};suz.type='lowpass';suz.frequency.value=20000;suz.Q.value=.6;suz.connect(lp);
    p.kat.forEach((x,i)=>{if(c.gr>=0&&i!==c.gr)return;const s=ctx.createBufferSource(),g=G(c.gr>=0?x[1][st]:0,out);s.buffer=buf[pk][i];s.loop=true;s.loopStart=PRE;s.loopEnd=PRE+(p.uz?.[i]??p.beats)*b;s.connect(g);s.start(t,PRE+bas*b);c.g.push([i,g]);c.src.push(s)});return c}
  // Her karede çağrılır: istenen parça ya da bölüm değiştiyse çalan müziğin sıradaki ölçü başında geçer.
  function tik(){if(!buf[pk])return;const n=T();if(cal&&n<cal.t0)return;
    if(!cal){cal=calistir(n+.06);duzey(.5);return}
    if(cal.k===pk&&cal.gr===grup())return;
    if(cal.k!==pk)return kopru(n);
    const t=cal.t0+Math.ceil((n+.03-cal.t0)/cal.L)*cal.L;eski=cal;eski.out.gain.setTargetAtTime(0,t-.006,.012);for(const s of eski.src)s.stop(t+.15);cal=calistir(t);duzey(cal.gr>=0?.02:.3,t)}
  // Parça değişince (tur sonu): eski parça derine inerken bir yükseliş gelir, yeni parça ölçü başında tam güçle girer.
  function kopru(n){const t=cal.t0+Math.ceil((n+1.3-cal.t0)/cal.L)*cal.L,sn=t-n,o=cal;eski=o;
    o.suz.frequency.setValueAtTime(9000,n);o.suz.frequency.exponentialRampToValueAtTime(220,t);o.out.gain.setValueAtTime(1,n);o.out.gain.linearRampToValueAtTime(.7,t-.02);o.out.gain.setTargetAtTime(0,t-.01,.06);for(const s of o.src)s.stop(t+.5);
    act.yuksel(n,0,sn);const y=yuk;yuk=null;y.e.gain.cancelScheduledValues(t);y.e.gain.setTargetAtTime(0,t,.05);y.s.stop(t+.4);kopY=y.s;act.gum(t,0,.9);
    cal=calistir(t,P().gir??0);duzey(.02,t)}
  // Pist müziğini bırakır; sonraki oyun parçayı baştan başlatır.
  function dur(){rolanti?.disconnect();rolanti=null;if(kopY){try{kopY.stop()}catch{}kopY=null}if(yuk){try{yuk.s.stop()}catch{}yuk=null}for(const p of[bog.frequency,bogG.gain])p.cancelScheduledValues(0);bog.frequency.value=20000;bogG.gain.value=1;for(const c of[eski,cal])if(c){c.out.gain.cancelScheduledValues(0);c.out.gain.value=0;c.out.disconnect();for(const s of c.src)try{s.stop()}catch{}}cal=eski=null}
  let gir=null,gbuf=null;
  function giris(ac){if(ac===!!gir||(ac&&(!gbuf||ctx.state!=='running')))return;
    if(ac){dur();const s=ctx.createBufferSource(),g=G(GIRIS.guc,lim),t=T()+.05;s.buffer=gbuf;s.loop=true;s.loopStart=PRE;s.loopEnd=PRE+GIRIS.sure;s.connect(g);s.start(t,PRE);gir={s,g,t}}
    else{const n=T();gir.g.gain.setTargetAtTime(0,n,.07);gir.s.stop(n+.5);gir=null}}
  const cek=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return ctx.decodeAudioData(await r.arrayBuffer())},dene=async f=>{try{await f()}catch(e){console.warn('Müzik dosyası yok',e.message)}};
  const load=()=>ready??=dene(async()=>{gbuf=await cek(GIRIS.dosya)});
  // Yalnız seçili bölümün parçaları bellekte durur: açılmış ses çok yer tutar. Bölüm değişince öncekiler bırakılır.
  let istek=[];async function yukle(ad){istek=ad;for(const k in buf)if(!ad.includes(k))delete buf[k];await load();for(const k of ad){if(istek!==ad)return;if(!buf[k])await dene(async()=>{const b=await Promise.all(PARCA[k].kat.map(x=>cek(x[0])));if(istek.includes(k))buf[k]=b})}}
  // Tam şarj: müzik derine iner, biriken her satırda biraz açılır; bitince ölçü başında tam güçle döner.
  function bogu(ac,k=0){const n=T(),c=simdi(),t=ac||!c?n:olcuBasi(n,.15);for(const p of[bog.frequency,bogG.gain])p.cancelScheduledValues(n);bog.frequency.setTargetAtTime(ac?Math.min(3200,300*1.24**k):20000,t,ac?.14:.03);bogG.gain.setTargetAtTime(ac?Math.min(1,.72+k*.03):1,t,.05)}
  // pay: ölçü başı bu kadar az geçtiyse sonrakini bekleme
  const olcuBasi=(n,pay=.02)=>{const c=simdi();return c?c.t0+Math.ceil((n-pay-c.t0)/c.L)*c.L:n};
  const simdi=()=>cal&&T()<cal.t0&&eski?eski:cal;
  const hz=m=>440*2**((m-69)/12),nota=i=>P().nota[((i%5)+5)%5]+12*Math.floor(i/5);
  function vur(t,m,v,len=.22,o=2){const e=G(0,fx),a=ctx.createOscillator(),b=ctx.createOscillator(),h=G(.25,e);a.type='triangle';a.frequency.value=hz(m);b.type='sine';b.frequency.value=hz(m)*o;a.connect(e);b.connect(h);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.003);e.gain.exponentialRampToValueAtTime(.0005,t+len);for(const x of[a,b]){x.start(t);x.stop(t+len+.02)}}
  let w=2;
  const dizi=(t,a,v,len)=>a.forEach((i,j)=>vur(t+j*A(),nota(i),v,len));
  // Araba sesleri (motor.js) yalnız start, hız değişimi ve tur sonunda çalar.
  const mot=G(.6,lim),araba=(k,t,a)=>Motor[k](ctx,mot,t,'yumusak',a);
  let yuk=null,kopY=null,rolanti=null;
  // Bölümün havası: yağmur hışırtısı ya da çöl rüzgârı, müziğin altında kısık çalar. Start ışıklarında biraz daha açıktır.
  let ort=null;
  function ortam(ad){if(ort){const o=ort,n=T();ort=null;o.g.gain.cancelScheduledValues(n);o.g.gain.setTargetAtTime(0,n,.25);setTimeout(()=>{for(const s of o.s)try{s.stop()}catch{}o.g.disconnect()},1600)}
    if(!ad)return;const n=T(),L=ctx.sampleRate*3|0,g=ctx.createBuffer(1,L,ctx.sampleRate),x=g.getChannelData(0),son=ctx.sampleRate*.25|0;for(let i=0;i<L;i++)x[i]=Math.random()*2-1;for(let i=0;i<son;i++){const k=i/son;x[L-son+i]=x[L-son+i]*Math.sqrt(1-k)+(i?x[i-1]:x[0])*Math.sqrt(k)}
    const s=ctx.createBufferSource(),a=ctx.createBiquadFilter(),b=ctx.createBiquadFilter(),e=G(0,lim),S=[s],yag=ad==='yagmur',v=yag?.05:.16;s.buffer=g;s.loop=true;a.type=yag?'highpass':'bandpass';a.frequency.value=yag?1100:420;a.Q.value=yag?.4:1.1;b.type='lowpass';b.frequency.value=yag?6500:1400;
    for(const[f,d,p]of yag?[[.13,.012,e.gain]]:[[.11,190,a.frequency],[.07,.05,e.gain]]){const o=ctx.createOscillator(),k=G(d);o.frequency.value=f;o.connect(k).connect(p);o.start(n);S.push(o)}
    s.connect(a).connect(b).connect(e);s.start(n);e.gain.setTargetAtTime(v*1.9,n,.5);e.gain.setTargetAtTime(v,n+2.8,1.2);ort={s:S,g:e}}
  const act={isik(t,_,n){araba('gaz',t,n-1)},kontak(t,_,tam){rolanti?.disconnect();rolanti=araba('kontak',t,tam);act.gum(t,0,.85);if(tam)vur(t,nota(5),.2,.5);act.gum(t+(tam?.62:.04),0,.6)},basla(t){if(rolanti){const r=rolanti;rolanti=null;r.gain.setTargetAtTime(0,t,.05);setTimeout(()=>r.disconnect(),600)}araba('kalkis',t)},gecis(t){araba('gecis',t)},move(t,_,dir){w=Math.max(0,Math.min(7,w+dir));vur(t,nota(w),.13,.13)},rot(t){vur(t,nota(w+2),.15,.17,3)},
    hiz(t,_,y){araba(y>0?'yukari':'asagi',t)},
    // Tam şarj: elektrik motoru yükselir, satırlar birikirken nota tırmanır, bitince hepsi birden patlar
    bosAc(t){act.gum(t,0,.6);Motor.elektrik(ctx,mot,t,hz(nota(5)),.95,.5)},
    // Akım: silinen satır pili biraz daha doldurur, kısa bir yükseliş duyulur
    akim(t,_,k){Motor.elektrik(ctx,mot,t,hz(nota(3+k)),.16+k*.05,.16+k*.03)},
    birik(t,_,top){dizi(t,[top,top+2,top+4],Math.min(.32,.2+top*.01),.5)},
    // Bitişe doğru yükselen hava sesi; erken bitirilirse kesilir
    yuksel(t,_,sn){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),e=G(0,lim),L=ctx.sampleRate,g=ctx.createBuffer(1,L,L),x=g.getChannelData(0);for(let i=0;i<L;i++)x[i]=Math.random()*2-1;s.buffer=g;s.loop=true;b.type='bandpass';b.Q.value=1.4;b.frequency.setValueAtTime(300,t);b.frequency.exponentialRampToValueAtTime(5200,t+sn);e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(.3,t+sn);s.connect(b).connect(e);s.start(t);s.stop(t+sn+3.4);yuk={s,e}},
    yukKes(t){if(!yuk)return;yuk.e.gain.cancelScheduledValues(t);yuk.e.gain.setTargetAtTime(0,t,.08);yuk.s.stop(t+.5);yuk=null},
    bosKapat(t,_,k){if(yuk){yuk.e.gain.cancelScheduledValues(t);yuk.e.gain.setTargetAtTime(0,t,.03);yuk.s.stop(t+.3);yuk=null}araba('yukari',t);if(!k)return;act.gum(t,0,Math.min(.95,.45+k*.06));dizi(t,Array.from({length:Math.min(12,3+k)},(_,i)=>i+2),.19,.6)},
    // Kaza: çalan müzik yavaşlayıp ölür, çarpmadan sonra parçanın kendi dizisinden dört nota aşağı iner; ilk üçünde D, N, F dizilir, sonuncuda bir taş kopar (scene.js HARFT, KOP)
    kaza(t){for(const p of[bog.frequency,bogG.gain])p.cancelScheduledValues(t);bog.frequency.setTargetAtTime(20000,t,.02);bogG.gain.setTargetAtTime(1,t,.02);if(yuk){yuk.e.gain.cancelScheduledValues(t);yuk.e.gain.setTargetAtTime(0,t,.03);yuk.s.stop(t+.2);yuk=null}
      for(const c of[eski,cal])if(c){c.out.gain.cancelScheduledValues(t);c.out.gain.setValueAtTime(t<c.t0?0:1,t);c.out.gain.linearRampToValueAtTime(0,t+.75);for(const s of c.src){s.playbackRate.setValueAtTime(1,t);s.playbackRate.exponentialRampToValueAtTime(.3,t+.75);try{s.stop(t+.8)}catch{}}}cal=eski=null;
      Motor.kaza(ctx,mot,t);act.gum(t+.3,0,.62);[[4,1.05,.28,.45],[3,1.35,.28,.45],[1,1.65,.28,.5],[0,2.05,.36,1.3]].forEach(([i,s,v,l],j)=>{if(j<3)act.gum(t+s,0,.24);vur(t+s,nota(i),v,l);vur(t+s,nota(i-5),v*.7,l*1.1)});act.gum(t+2.05,0,.4)},
    // Bitiş: bayrak soldan sağa dizilirken nota tırmanır, son taşta akor gelir; rekorda üstüne parlak bir çağrı eklenir
    bitis(t,_,rek){for(let i=0;i<8;i++)vur(t+.84+i*.088,nota(i),.27+i*.02,.34);const s=t+1.62;act.gum(s,0,.55);for(const m of[5,7,9,12])vur(s,nota(m),.2,1.5);vur(s,nota(0),.26,1.6);if(rek)for(const[i,m]of[10,12,14,17].entries()){vur(s+.28+i*.09,nota(m),.2,.9,2.76);vur(s+1.0+i*.09,nota(m),.12,.8,2.76)}},
    gum(t,_,g){const e=G(0,lim),o=ctx.createOscillator();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(38,t+.35);o.connect(e);e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.001,t+.7);o.start(t);o.stop(t+.72)},
    // Tam şarj doldu: hiçbir hamleye benzemeyen, iki kez çınlayan parlak bir çağrı. Silme sesinin arkasından gelir. 'son' kısa hatırlatmadır.
    hazir(t,_,son){const v=son?.16:.3;t+=son?0:.45;for(const j of son?[0]:[0,.36])for(const[i,m]of[7,9,12].entries()){const s=t+j+i*.075;vur(s,nota(m),v,.7,2.76);vur(s,nota(m-5),v*.6,.5)}},
    hamle(t,_,s){dizi(t+A()*2,s>1?[5,7,9,10,12]:[5,7,9],.17,.45)},donemez(t){vur(t,nota(-2),.12,.1)},
    drop(t){const e=G(0,fx),o=ctx.createOscillator();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(P().kok,t+.07);o.connect(e);e.gain.setValueAtTime(.42,t);e.gain.exponentialRampToValueAtTime(.001,t+.2);o.start(t);o.stop(t+.22)},
    clear(t,_,n=1){for(let i=0;i<2+n;i++)vur(t+i*A(),nota(3+i*(n>3?2:1)),.2,.4)},go(t){[0,5,10].forEach((i,j)=>vur(t+j*A(),nota(i),.2,.5))},
    sector(t,_,c){(c==='mor'?[0,2,4,5,7,10]:[0,2,5,7]).forEach((i,j)=>vur(t+j*A(),nota(i+3),.2,.55))}};
  return{ctx,load,yukle,act,tik,dur,giris,bogu,ortam,kalan(){const n=T();return simdi()?Math.max(0,(olcuBasi(n)-n)*1000):0},cikis:lim,setStage(k,i){if(k!==pk){pk=k;eko()}st=i;if(cal&&cal.k===pk&&cal.gr===grup())duzey(.35)},get muzik(){return simdi()?PARCA[simdi().k].ad:''},get durum(){return{parca:cal?.k,bolum:cal?.gr,st,bekliyor:!!cal&&T()<cal.t0,giris:!!gir,bogu:Math.round(bog.frequency.value),olcu:cal?+(((T()-cal.t0)/cal.L)%1).toFixed(3):null}},
    phase(){if(gir)return Math.max(0,(T()-gir.t)*GIRIS.bpm/60)%1;const c=simdi();return c?Math.max(0,(T()-c.t0)/c.B)%1:null},
    grid(){const n=T()+.004,c=simdi();return c&&n>=c.t0?c.t0+Math.ceil((n-c.t0)/c.A)*c.A:n}}
}
