// Araba sesleri: kayıt değil, synth. Her ses (ctx, çıkış, t, tarz) alır; tarz 'yumusak' ya da 'gercek'.
const Motor=(()=>{
  const nb=c=>{if(c._g)return c._g;const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);let s=7;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1}return c._g=b};
  const egri=k=>{const a=new Float32Array(1025);for(let i=0;i<1025;i++)a[i]=Math.tanh((i/512-1)*k)/Math.tanh(k);return a};
  // devir: [[saniye, Hz], ...]  ses: [[saniye, 0..1], ...]
  function motor(c,out,t,tarz,devir,ses,kaz=1){
    const g=tarz==='gercek',son=devir.at(-1)[0]+.02,top=c.createGain(),lp=c.createBiquadFilter(),sh=c.createWaveShaper(),on=c.createGain();
    on.gain.value=g?.5:.3;sh.curve=egri(g?3:1.2);lp.type='lowpass';lp.Q.value=g?2:.8;
    const cok=g?[[1,'sawtooth',.5],[.5,'sawtooth',.45],[1.5,'square',.16],[2.01,'sawtooth',.2]]:[[1,'triangle',.7],[.5,'sine',.5],[2,'sawtooth',.12]];
    const yol=(p,m)=>{devir.forEach(([s,f],i)=>i?p.exponentialRampToValueAtTime(f*m,t+s):p.setValueAtTime(f*m,t))};
    for(const[m,tip,v]of cok){const o=c.createOscillator(),a=c.createGain();o.type=tip;yol(o.frequency,m);a.gain.value=v;o.connect(a).connect(on);o.start(t);o.stop(t+son)}
    if(g){const n=c.createBufferSource(),bp=c.createBiquadFilter(),a=c.createGain();n.buffer=nb(c);n.loop=true;bp.type='bandpass';bp.Q.value=.9;yol(bp.frequency,5);a.gain.value=.22;n.connect(bp).connect(a).connect(on);n.start(t);n.stop(t+son)}
    yol(lp.frequency,g?7:4.5);if(!g)kaz*=1.9;on.connect(sh).connect(lp).connect(top).connect(out);
    ses.forEach(([s,v],i)=>i?top.gain.linearRampToValueAtTime(v*kaz,t+s):top.gain.setValueAtTime(v*kaz,t));return son}
  const tik=(c,out,t,v)=>{const n=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();n.buffer=nb(c);b.type='bandpass';b.frequency.value=2200;b.Q.value=1.2;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+.05);n.connect(b).connect(a).connect(out);n.start(t);n.stop(t+.06)};
  // Marş motoru: dişli inlemesi yükselir, motorun sıkıştırması onu saniyede 13-20 kez kısar
  function mars(c,out,t,sn){const e=c.createGain(),bp=c.createBiquadFilter(),am=c.createGain(),l=c.createOscillator(),lg=c.createGain();bp.type='bandpass';bp.Q.value=1.1;bp.frequency.setValueAtTime(700,t);bp.frequency.exponentialRampToValueAtTime(1700,t+sn);
    am.gain.value=.6;l.frequency.setValueAtTime(13,t);l.frequency.linearRampToValueAtTime(20,t+sn);lg.gain.value=.4;l.connect(lg).connect(am.gain);
    for(const[f,v]of[[210,.5],[423,.4],[846,.22]]){const o=c.createOscillator(),a=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.6,t);o.frequency.exponentialRampToValueAtTime(f*1.25,t+sn);a.gain.value=v;o.connect(a).connect(bp);o.start(t);o.stop(t+sn+.1)}
    const n=c.createBufferSource(),a=c.createGain();n.buffer=nb(c);n.loop=true;a.gain.value=.25;n.connect(a).connect(bp);n.start(t);n.stop(t+sn+.1);bp.connect(am).connect(e).connect(out);
    e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(3,t+.05);e.gain.setValueAtTime(3,t+sn-.03);e.gain.linearRampToValueAtTime(0,t+sn+.06);l.start(t);l.stop(t+sn+.1)}
  return{
    // 'Başla': marş basar (tam), motor tutar, devir fırlar, bir gaz daha, sonra ışıklar sönene kadar rölantide bekler. Rölantiyi söndüren kazancı döndürür.
    kontak(c,o,t,z,tam){const g=c.createGain(),sn=tam?.62:.04,u=t+sn;g.connect(o);if(tam)mars(c,g,t+.05,sn-.05);
      const d=[[0,62],[.1,300],[.2,330],[.5,135],[.62,130],[.74,270],[1.05,100],[5,96]],s=[[0,0],[.03,1],[.22,.95],[.5,.5],[.62,.5],[.72,.85],[1.05,.34],[1.5,.2],[4.6,.18],[5,0]];
      motor(c,g,u,'yumusak',d,s);motor(c,g,u,'gercek',d,s.map(([a,b])=>[a,b*.5]));
      const n=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();n.buffer=nb(c);b.type='lowpass';b.frequency.setValueAtTime(5000,u);b.frequency.exponentialRampToValueAtTime(300,u+.35);a.gain.setValueAtTime(.7,u);a.gain.exponentialRampToValueAtTime(.001,u+.4);n.connect(b).connect(a).connect(g);n.start(u);n.stop(u+.42);return g},
    // Bir ışık yanınca: kısa gaz
    gaz(c,o,t,z,i=0){const f=95+i*14;motor(c,o,t,z,[[0,f],[.07,f*1.7],[.2,f]],[[0,0],[.02,.5],[.08,.55],[.2,0]],.8)},
    // Işıklar sönünce: iki vitesli kalkış
    kalkis(c,o,t,z){motor(c,o,t,z,[[0,130],[.38,390],[.41,250],[.8,470],[.83,320],[1.35,520]],[[0,0],[.03,.9],[.375,.9],[.395,.1],[.42,.85],[.795,.8],[.815,.1],[.84,.65],[1.35,0]]);tik(c,o,t+.385,.25);tik(c,o,t+.805,.2)},
    // Sektör hızlanıyor: vites yukarı
    yukari(c,o,t,z){motor(c,o,t,z,[[0,260],[.17,400],[.2,270],[.55,430]],[[0,0],[.02,.7],[.165,.75],[.185,.08],[.21,.7],[.35,.5],[.55,0]]);tik(c,o,t+.175,.25)},
    // Sektör yavaşlıyor: iki vites aşağı
    asagi(c,o,t,z){motor(c,o,t,z,[[0,400],[.12,300],[.15,390],[.28,240],[.31,300],[.55,150]],[[0,0],[.02,.6],[.12,.4],[.15,.65],[.28,.35],[.31,.55],[.55,0]]);tik(c,o,t+.13,.2);tik(c,o,t+.29,.2)},
    // Elektrik motoru: ince bir inleme f notasına tırmanır, başta hızlı titrer, tepede söner
    elektrik(c,o,t,f,sn,v){const e=c.createGain(),lp=c.createBiquadFilter(),am=c.createGain(),l=c.createOscillator(),lg=c.createGain(),son=t+sn+.32;lp.type='lowpass';lp.frequency.setValueAtTime(f*1.5,t);lp.frequency.exponentialRampToValueAtTime(f*5,t+sn);
      am.gain.value=.75;l.frequency.setValueAtTime(24,t);l.frequency.exponentialRampToValueAtTime(70,t+sn);lg.gain.setValueAtTime(.25,t);lg.gain.linearRampToValueAtTime(0,t+sn);l.connect(lg).connect(am.gain);l.start(t);l.stop(son);
      for(const[m,tip,a]of[[1,'triangle',.7],[1.006,'sawtooth',.16],[2,'sine',.3],[3,'sine',.12]]){const s=c.createOscillator(),g=c.createGain();s.type=tip;s.frequency.setValueAtTime(f*m*.25,t);s.frequency.exponentialRampToValueAtTime(f*m,t+sn);g.gain.value=a;s.connect(g).connect(am);s.start(t);s.stop(son)}
      am.connect(lp).connect(e).connect(o);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+Math.min(.05,sn*.3));e.gain.setValueAtTime(v,t+sn*.8);e.gain.exponentialRampToValueAtTime(.001,son)},
    // Kaza: lastik çığlığı, 0,3 saniye sonra çarpma, ardından motorun sönmesi
    kaza(c,o,t){const v=t+.3,gur=(tip,f0,f1,q,a,s,sn)=>{const n=c.createBufferSource(),b=c.createBiquadFilter(),e=c.createGain();n.buffer=nb(c);n.loop=true;b.type=tip;b.Q.value=q;b.frequency.setValueAtTime(f0,s);b.frequency.exponentialRampToValueAtTime(f1,s+sn);n.connect(b).connect(e).connect(o);n.start(s);n.stop(s+sn+.03);return[e.gain,a,s,sn]};
      {const[g,a,s,sn]=gur('bandpass',1500,950,7,2.4,t,.34);g.setValueAtTime(0,s);g.linearRampToValueAtTime(a,s+.05);g.setValueAtTime(a,s+.26);g.linearRampToValueAtTime(0,s+sn)}
      for(const f of[1040,1385]){const s=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),e=c.createGain();s.type='triangle';s.frequency.setValueAtTime(f*1.1,t);s.frequency.linearRampToValueAtTime(f*.78,t+.32);l.frequency.value=37;lg.gain.value=f*.045;l.connect(lg).connect(s.frequency);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.2,t+.05);e.gain.setValueAtTime(.2,t+.25);e.gain.linearRampToValueAtTime(0,t+.33);s.connect(e).connect(o);s.start(t);l.start(t);s.stop(t+.36);l.stop(t+.36)}
      {const[g,a,s,sn]=gur('lowpass',4200,160,.8,.75,v,.55);g.setValueAtTime(a,s);g.exponentialRampToValueAtTime(.001,s+sn)}
      for(const[f,a,sn]of[[311,.2,.7],[517,.15,.55],[883,.1,.42],[1462,.07,.3],[2210,.04,.22]]){const s=c.createOscillator(),e=c.createGain();s.type='triangle';s.frequency.setValueAtTime(f,v);s.frequency.exponentialRampToValueAtTime(f*.94,v+sn);e.gain.setValueAtTime(a,v);e.gain.exponentialRampToValueAtTime(.001,v+sn);s.connect(e).connect(o);s.start(v);s.stop(v+sn+.02)}
      motor(c,o,v+.04,'yumusak',[[0,330],[.18,210],[.5,140],[.62,165],[1.1,48]],[[0,.8],[.18,.6],[.5,.4],[.62,.45],[1.1,0]])},
    // Tur bitti: araba soldan sağa geçer
    gecis(c,o,t,z){const p=c.createStereoPanner();p.pan.setValueAtTime(-.9,t);p.pan.linearRampToValueAtTime(-.4,t+.5);p.pan.linearRampToValueAtTime(.5,t+.75);p.pan.linearRampToValueAtTime(.95,t+1.4);p.connect(o);motor(c,p,t,z,[[0,440],[.5,430],[.75,310],[1.4,290]],[[0,0],[.35,.3],[.6,.95],[.8,.6],[1.4,0]])}
  }})();
