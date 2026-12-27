// Müzik: Kenet Derin'in üç kanalı (110 BPM, Si bemol Kürdî), aynı anda döner; oyun ilerledikçe açılır.
// Hamle sesleri aynı dizinin beş notasından kısa vuruşlardır, müzikle çatışmaz.
const MUZ={bpm:109.994,pre:.5,beats:168,files:{ezgi:'muzik/ezgi.mp4',bas:'muzik/bas.mp4',davul:'muzik/davul.mp4'}};
function Ses(ctx){
  const T=()=>ctx.currentTime,B=60/MUZ.bpm,LEN=MUZ.beats*B;
  const G=(v,to)=>{const n=ctx.createGain();n.gain.value=v;to&&n.connect(to);return n};
  const lim=ctx.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=8;lim.attack.value=.003;lim.release.value=.18;lim.connect(G(.7,ctx.destination));
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;lp.Q.value=.5;lp.connect(lim);
  const bus={ezgi:G(0,lp),bas:G(0,lp),davul:G(0,lp)},fx=G(.8,lim),d=ctx.createDelay(1),fb=G(.28);d.delayTime.value=B*.75;fx.connect(G(.22,d));d.connect(fb).connect(d);d.connect(lim);
  // aşama: 0 ve 1 yavaş (davul çekilir), 2 ve 3 hızlı, 4 çok hızlı
  const LV=[{ezgi:.9,bas:.6,davul:0,f:3500},{ezgi:.9,bas:.8,davul:.25,f:7000},{ezgi:.9,bas:.9,davul:.6,f:14000},{ezgi:.9,bas:.9,davul:.75,f:14000},{ezgi:1,bas:1,davul:.95,f:20000}];
  let st=0,t0=null,buf=null,ready=null;
  const set=(tau=.35)=>{const l=LV[st];for(const k in bus)bus[k].gain.setTargetAtTime(l[k],T(),tau);lp.frequency.setTargetAtTime(l.f,T(),tau)};
  function play(){if(!buf||t0!==null)return;t0=T()+.06;for(const k in buf){const s=ctx.createBufferSource();s.buffer=buf[k];s.loop=true;s.loopStart=MUZ.pre;s.loopEnd=MUZ.pre+LEN;s.connect(bus[k]);s.start(t0,MUZ.pre)}set(.5)}
  const load=()=>ready??=Promise.all(Object.entries(MUZ.files).map(async([k,u])=>{const r=await fetch(u);if(!r.ok)throw Error(u);return[k,await ctx.decodeAudioData(await r.arrayBuffer())]})).then(a=>{buf=Object.fromEntries(a);play()}).catch(e=>console.warn('Müzik dosyası yok, yalnız hamle sesleri çalacak',e.message));
  const hz=m=>440*2**((m-69)/12),N=[70,73,75,77,80],nota=i=>N[((i%5)+5)%5]+12*Math.floor(i/5);
  function vur(t,m,v,len=.22,o=2){const e=G(0,fx),a=ctx.createOscillator(),b=ctx.createOscillator(),h=G(.25,e);a.type='triangle';a.frequency.value=hz(m);b.type='sine';b.frequency.value=hz(m)*o;a.connect(e);b.connect(h);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.003);e.gain.exponentialRampToValueAtTime(.0005,t+len);for(const x of[a,b]){x.start(t);x.stop(t+len+.02)}}
  let w=2;
  const act={isik(t){vur(t,58,.2,.18)},basla(t){vur(t,70,.24,.6);vur(t,77,.18,.6)},move(t,_,dir){w=Math.max(0,Math.min(7,w+dir));vur(t,nota(w),.13,.13)},rot(t){vur(t,nota(w+2),.15,.17,3)},
    hiz(t,_,y){(y>0?[0,2,4,7]:[7,4,2,0]).forEach((i,j)=>vur(t+j*B/4,nota(i+2),.22,.35))},
    drop(t){const e=G(0,fx),o=ctx.createOscillator();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(58.3,t+.07);o.connect(e);e.gain.setValueAtTime(.42,t);e.gain.exponentialRampToValueAtTime(.001,t+.2);o.start(t);o.stop(t+.22)},
    clear(t,_,n=1){for(let i=0;i<2+n;i++)vur(t+i*B/4,nota(3+i*(n>3?2:1)),.2,.4)},go(t){[0,5,10].forEach((i,j)=>vur(t+j*B/4,nota(i),.2,.5))},
    sector(t,_,c){(c==='mor'?[0,2,4,5,7,10]:c==='yesil'?[0,2,5,7]:[2,0]).forEach((i,j)=>vur(t+j*B/4,nota(i+3),.2,.55))}};
  return{ctx,load,play,act,setStage(i){st=i;set()},get muzik(){return t0!==null},
    phase:()=>t0===null?null:Math.max(0,(T()-t0)/B)%1,
    grid(){const n=T()+.004;if(t0===null)return n;const s=B/4;return t0+Math.ceil((n-t0)/s)*s}}
}
