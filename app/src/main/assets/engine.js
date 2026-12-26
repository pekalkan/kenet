// Re Kürdî: re mi♭ fa sol la si♭ do. Bütün sesler kodla üretilir, kayıt yoktur.
const SCALE=[0,1,3,5,7,8,10];
const CHORDS=[[0,2,4,6],[-2,0,2,4],[1,3,5,7],[-1,1,3,5]];   // Dm7, Sib, Mib, Dom (derece olarak)
const ROOTS=[0,-2,1,-1];
const STEPS=24;                                              // 6/4, onaltılık adımlar
const MOTIF=[[[0,4],[3,3],[6,2],[10,4],[14,7],[18,5],[21,4]],[[0,5],[3,4],[6,2],[10,5],[14,9],[18,7],[21,5]],
             [[0,5],[3,3],[6,1],[10,3],[14,8],[18,5],[21,3]],[[0,3],[3,1],[6,3],[10,6],[14,8],[18,6],[21,3]]];
const LAYERS=['su','motif','uzun','bas','davul','zirve'];
const STAGES=[{n:0,name:'Başlangıç',on:{su:1,motif:.8}},{n:3,name:'Uzun sesler',on:{su:.9,motif:.9,uzun:1}},
 {n:6,name:'Bas',on:{su:.7,motif:1,uzun:1,bas:1}},{n:12,name:'Davul',on:{su:.5,motif:1,uzun:1,bas:1,davul:1}},
 {n:24,name:'Zirve',on:{su:.4,motif:1,uzun:1,bas:1,davul:1,zirve:1}},{n:30,name:'Sakinleşme',on:{su:1,motif:.8,uzun:1,bas:.35}}];
const stageOf=n=>STAGES.reduce((a,s,i)=>n>=s.n?i:a,0);
const midi=(d,base=62)=>base+12*Math.floor(d/7)+SCALE[((d%7)+7)%7];
const hz=m=>440*2**((m-69)/12);

function Engine(ctx,vol){
  const T=()=>ctx.currentTime,g=(v,to)=>{const n=ctx.createGain();n.gain.value=v;to&&n.connect(to);return n};
  const filt=(type,f,q=.7)=>{const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;return n};
  const lim=ctx.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=6;lim.attack.value=.004;lim.release.value=.2;
  const zone=filt('lowpass',19000,.6),master=g(.8);lim.connect(zone).connect(master).connect(ctx.destination);
  const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
  const buf=(sec,ch,f)=>{const b=ctx.createBuffer(ch,sec*ctx.sampleRate|0,ctx.sampleRate);for(let c=0;c<ch;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=f(i/d.length)}return b};
  const noise=buf(3,1,()=>rnd()*2-1),rev=ctx.createConvolver();rev.buffer=buf(3.2,2,x=>(rnd()*2-1)*(1-x)**3.2);
  const wet=g(.5,lim);rev.connect(wet);
  const dly=ctx.createDelay(2),fb=g(.34),dl=filt('lowpass',2600);dly.connect(dl).connect(fb).connect(dly);dl.connect(g(.45,lim));dl.connect(g(.3,rev));
  const bus={},duck=g(1,lim);
  for(const k of LAYERS)bus[k]=g(0,k==='uzun'||k==='bas'||k==='zirve'?duck:lim);
  bus.ses=g(vol.ses,lim);
  bus.uzun.connect(g(.5,rev));bus.motif.connect(g(.35,rev));bus.motif.connect(g(.3,dly));bus.zirve.connect(g(.3,rev));bus.ses.connect(g(.55,rev));bus.ses.connect(g(.22,dly));
  let stage=0,bpm=110;
  const sixteenth=()=>60/bpm/4;
  function gates(tau=.5){for(const k of LAYERS)bus[k].gain.setTargetAtTime((STAGES[stage].on[k]||0)*vol[k],T(),tau);bus.ses.gain.setTargetAtTime(vol.ses,T(),.05)}
  const env=(n,t,a,peak,d)=>{n.gain.setValueAtTime(.0001,t);n.gain.linearRampToValueAtTime(peak,t+a);n.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  const osc=(type,f,t,end,to,det=0)=>{const o=ctx.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(to);o.start(t);o.stop(end);return o};
  const hiss=(t,len,type,f,q,peak,to)=>{const s=ctx.createBufferSource(),b=filt(type,f,q),e=g(0,to);s.buffer=noise;s.connect(b).connect(e);env(e,t,.002,peak,len);s.start(t,rnd()*2);s.stop(t+len+.05)};
  // camsı tıngırtı
  function bell(t,m,peak,to,len=.9){const f=hz(m),e=g(0,to),o=osc('sine',f,t,t+len+.1,e),mg=g(0,o.frequency);env(e,t,.004,peak,len);mg.gain.setValueAtTime(f*1.6,t);mg.gain.exponentialRampToValueAtTime(1,t+len*.4);osc('sine',f*2.001,t,t+len+.1,mg)}
  // insan sesi: kaynak + dört biçimlendirici tepe. a, l, u, y arasında kayar
  const V={a:[[800,1],[1200,.65],[2850,.16],[3700,.07]],l:[[370,.42],[1050,.12],[2700,.05],[3500,.02]],u:[[350,1],[720,.34],[2500,.035],[3400,.015]],y:[[300,.8],[2050,.24],[2850,.15],[3600,.05]]};
  function voice(t,m,word,len,peak){
    const f=hz(m),tract=g(0,bus.ses),src=g(.5),end=t+len+.12;
    const os=[-7,6].map(d=>osc('sawtooth',f,t,end,src,d));
    const lfo=ctx.createOscillator(),lg=g(0);lfo.frequency.value=5.1;lfo.connect(lg);os.forEach(o=>lg.connect(o.detune));lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(len>.8?16:4,t+Math.min(len,.8));lfo.start(t);lfo.stop(end);
    const br=ctx.createBufferSource(),bg=g(.05,src);br.buffer=noise;br.connect(bg);br.start(t,rnd());br.stop(end);
    const path=word==='ta'?[['a',0]]:word==='lu'?[['l',0],['l',.05],['u',.12]]:[['a',0],['a',.3*len],['l',.3*len+.08],['l',.3*len+.13],['u',.3*len+.22],['u',.66*len],['y',.82*len]];
    for(let i=0;i<4;i++){const b=filt('bandpass',V[path[0][0]][i][0]),a=g(0,tract);src.connect(b).connect(a);
      path.forEach(([v,at],j)=>{const[F,A]=V[v][i];b.Q[j?'linearRampToValueAtTime':'setValueAtTime'](F/(90+i*30),t+at);b.frequency[j?'linearRampToValueAtTime':'setValueAtTime'](F,t+at);a.gain[j?'linearRampToValueAtTime':'setValueAtTime'](A*3,t+at)})}
    const e=tract.gain,hold=word==='taluy'?.72*len:len*.35;
    e.setValueAtTime(0,t);e.linearRampToValueAtTime(peak,t+(word==='taluy'?.06:.018));e.setValueAtTime(peak,t+hold);e.linearRampToValueAtTime(0,t+len);
    if(word[0]==='t')hiss(t-.004<0?0:t-.004,.028,'highpass',3200,.5,peak*.35,bus.ses);
  }
  const drum={kick(t,p=.8){const e=g(0,bus.davul),o=osc('sine',120,t,t+.4,e);env(e,t,.002,p,.32);o.frequency.setValueAtTime(125,t);o.frequency.exponentialRampToValueAtTime(44,t+.09);
      if((STAGES[stage].on.davul||0)*vol.davul>.05){duck.gain.setTargetAtTime(.5,t,.008);duck.gain.setTargetAtTime(1,t+.06,.09)}},
    clap(t){hiss(t,.16,'bandpass',1700,.8,.42,bus.davul);hiss(t+.012,.1,'bandpass',2300,.8,.25,bus.davul)},hat(t,p){hiss(t,.045,'highpass',8000,.7,p,bus.davul)}};
  // su: süzülen gürültü, yavaş dalga
  {const s=ctx.createBufferSource(),lp=filt('lowpass',520,.4),e=g(.2,bus.su);s.buffer=noise;s.loop=true;s.connect(lp).connect(e);const l=ctx.createOscillator(),lg=g(260,lp.frequency),l2=g(.09,e.gain);l.frequency.value=.11;l.connect(lg);l.connect(l2);l.start();s.start()}
  // bar içindeki tek adımı planlar
  function step(n,t){
    const bar=(n/STEPS|0)%4,s=n%STEPS,c=CHORDS[bar],d=sixteenth(),peak=stage===4;
    for(const[at,deg]of MOTIF[bar])if(at===s)bell(t,midi(deg,74),.17-(s?.03:0),bus.motif);
    if(s===0){const len=d*STEPS;for(const deg of c)for(const det of[-8,7]){const lp=filt('lowpass',500,.8),e=g(0,bus.uzun);lp.connect(e);osc('sawtooth',hz(midi(deg,50)),t,t+len+1.1,lp,det);
        lp.frequency.setValueAtTime(420,t);lp.frequency.linearRampToValueAtTime(peak?1900:1050,t+len*.6);lp.frequency.linearRampToValueAtTime(480,t+len+1);
        e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.05,t+.9);e.gain.setValueAtTime(.05,t+len-.2);e.gain.linearRampToValueAtTime(0,t+len+1)}}
    if([0,3,6,10,12,15,18,22].includes(s)){const f=hz(midi(ROOTS[bar],38)),lp=filt('lowpass',700,3),e=g(0,bus.bas),l=d*2.4;lp.connect(e);osc('sawtooth',f,t,t+l+.1,lp);osc('sine',f,t,t+l+.1,e);env(e,t,.006,.3,l);lp.frequency.setValueAtTime(760,t);lp.frequency.exponentialRampToValueAtTime(130,t+l*.7)}
    if(peak?s%4===0:[0,8,12,20].includes(s))drum.kick(t);
    if(s===4||s===16||(peak&&s===22))drum.clap(t);
    if(s%2===0)drum.hat(t,s%4===2?.16:.07);else if(peak)drum.hat(t,.05);
    {const deg=c[[0,1,2,3,2,1][s%6]]+(s%12<6?0:7),lp=filt('lowpass',2400,1),e=g(0,bus.zirve);lp.connect(e);osc('sawtooth',hz(midi(deg,62)),t,t+.3,lp);env(e,t,.004,.085,d*1.6);lp.frequency.setValueAtTime(2800,t);lp.frequency.exponentialRampToValueAtTime(500,t+.2)}
    if(rnd()<.035){const e=g(0,bus.su),f=350+rnd()*500,o=osc('sine',f,t,t+.2,e);env(e,t,.01,.12,.12);o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.1,t+.12)}
  }
  let walk=2;
  const tone=(c,i)=>c[((i%4)+4)%4]+7*Math.floor(i/4);
  const act={
    move(t,bar,dir){walk+=dir;if(walk>6)walk=4;if(walk<0)walk=2;voice(t,midi(tone(CHORDS[bar],walk),62),'ta',.24,.3)},
    rot(t,bar){voice(t,midi(tone(CHORDS[bar],walk+1),62),'lu',.36,.32)},
    drop(t,bar){const e=g(0,bus.ses),o=osc('sine',110,t,t+.5,e),f=hz(midi(ROOTS[bar],50));env(e,t,.003,.55,.4);o.frequency.setValueAtTime(f*2,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);hiss(t,.35,'bandpass',900,.6,.14,bus.ses);bell(t,midi(CHORDS[bar][0],74),.16,bus.ses)},
    clear(t,bar){const c=CHORDS[bar];[c[0],c[2],c[1]+7].forEach((d,i)=>voice(t+i*.014,midi(d,62),'taluy',2.3,.2));[0,1,2,3,4,5].forEach(i=>bell(t+i*sixteenth(),midi(tone(c,i),74),.1,bus.ses,1.1))}
  };
  act.sector=(t,bar,c)=>{const n=c==='mor'?[0,2,4,7,9,11]:c==='yesil'?[0,2,4,7]:[0,2];n.forEach((d,i)=>bell(t+i*.07,midi(CHORDS[bar][0]+d,74),.2,bus.ses,1.4))};
  act.go=(t,bar)=>{[0,4,7].forEach((d,i)=>bell(t+i*.05,midi(CHORDS[bar][0]+d,74),.18,bus.ses,1.2))};
  gates(.01);
  return{ctx,step,act,gates,sixteenth,setStage(i){stage=i;gates()},setBpm(b){bpm=b;dly.delayTime.setTargetAtTime(60/b*.75,T(),.05)},setZone(on){zone.frequency.cancelScheduledValues(T());zone.frequency.setTargetAtTime(on?650:19000,T(),on?.12:.25)},
    setMaster(v){master.gain.setTargetAtTime(v,T(),.03)}};
}
