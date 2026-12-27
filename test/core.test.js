const C=require('../app/src/main/assets/core.js'),A=require('assert');let n=0;const t=(name,f)=>{f();n++;console.log('ok',name)};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
t('sektör zamanları, taşan satır ve renkler',()=>{const all=C.blank(),ev=[],L=C.Laps(all,(e,d)=>ev.push([e,d]));
  L.add(4);A.equal(L.phase,'warm');L.add(1);A.equal(L.phase,'fly');
  const lap=ms=>{for(let i=0;i<30;i++){L.tick(ms[i/10|0]/10);L.add(1)}};
  lap([1000,2000,3000]);A.deepEqual(all.s.map(Math.round),[1000,2000,3000]);A.equal(Math.round(all.lap),6000);A(ev.filter(e=>e[0]==='sector').every(e=>e[1].c==='mor'&&e[1].d===null));
  ev.length=0;lap([900,2500,3000.5]);let s=ev.filter(e=>e[0]==='sector').map(e=>e[1]);A.deepEqual(s.map(x=>x.c),['mor','yavas','yavas']);A.equal(Math.round(s[0].d),-100);A.equal(Math.round(s[1].d),500);
  A.equal(Math.round(L.ideal()),5900);A.equal(Math.round(all.lap),6000);A.equal(L.last.c,'yavas')});
t('taşan satır sonraki sektöre yazılır, yavaş sektör rekoru bozmaz',()=>{const all={s:[500,500,500],lap:1500},ev=[];const L=C.Laps(all,(e,d)=>ev.push([e,d]));L.add(5);L.tick(700);L.add(4);L.add(4);L.add(4);
  A.equal(ev.find(e=>e[0]==='sector')[1].c,'yavas');A.equal(L.lines,12);A.equal(all.s[0],500)});
t('bölüm 60 satırda biter, süre durur, rekor işlenir',()=>{const rekor={t:null},all=C.PIST.map(C.blank);for(const[ms,c,d]of[[1000,'mor',null],[1100,'yavas',600],[900,'mor',-600]]){const ev=[],G=C.Game({rnd:rng(6),all,tur:C.BOLUM.tur,rekor,emit:(e,x)=>ev.push([e,x])}),L=G.laps;G.start();L.add(5);A.equal(L.kalan(),60);
  for(let i=0;i<6;i++){L.tick(ms);L.add(i===5?14:10)}A(L.bitti);A.equal(L.kalan(),0);A.equal(L.turlar.length,2);A.equal(L.p,1);const b=ev.filter(e=>e[0]==='bitis');A.equal(b.length,1);A.equal(b[0][1].c,c);A.equal(b[0][1].d,d);const t=L.t;L.tick(500);L.add(3);A.equal(L.t,t);A.equal(t,ms*6)}
  A.equal(rekor.t,5400)});
t('T-spin üçlü tekmesi',()=>{const G=C.Game({rnd:rng(3)}),R=C.ROWS,ev=[];const g=G.grid;const X={k:0,m:0,f:0,o:0};
  // klasik TST yuvası: sütun 3 dik kanal, üstte çıkıntı
  for(let y=R-3;y<R;y++)for(let x=0;x<10;x++)if(x!==3)g[y][x]={...X};g[R-2][4]=null;g[R-4][2]=null;g[R-5][2]={...X};g[R-4][3]=null;
  G.p={t:'T',r:0,x:3,y:R-6};A(G.fits(G.p));const ok=G.rotate(-1)||G.rotate(1);A(ok)});
t('satır silinir, kareler iner, kenar maskeleri kopar',()=>{const G=C.Game({rnd:rng(5)}),R=C.ROWS;for(let x=0;x<10;x++)if(x<3||x>6)G.grid[R-1][x]={k:1,m:8,f:0,o:0};G.grid[R-2][0]={k:1,m:4,f:0,o:0};G.p={t:'I',r:0,x:3,y:5};G.hard();A(G.clear);G.update(C.CLEAR+10);A.equal(G.clear,null);A(G.grid[R-1][0]);A.equal(G.grid[R-1][0].m,0);A.equal(G.grid[R-1].filter(Boolean).length,1);A.equal(G.laps.warm,1)});
t('tutma, ön döndürme ve tekrar kaydırma',()=>{const G=C.Game({rnd:rng(9)});G.start();const a=G.p.t;G.doHold();A.equal(G.hold,a);const b=G.p.t;G.doHold();A.equal(G.p.t,b);G.press(-1);G.update(600);A(Math.min(...G.cells().map(c=>c[0]))===0);G.release(-1);A.equal(G.held,0)});
t('bot turları tamamlar, zaman tutarlı, kaza oyunu bitirir',()=>{const all=C.blank();let laps=0;const G=C.Game({rnd:rng(42),all,emit:(e,d)=>{if(e==='lap'){laps++;A(Math.abs(d.s.reduce((a,s)=>a+s.t,0)-d.t)<1e-6)}}});G.start();let k=0;
  while(!G.over&&laps<5&&k++<4000){if(!G.p){G.update(16);continue}let best=null;for(let r=0;r<4;r++)for(let x=-2;x<10;x++){const p={...G.p,r,x};if(!G.fits(p))continue;let y=p.y;while(G.fits(p,r,x,y+1))y++;const cs=G.cells(p,r,x,y),occ=(a,b)=>!!G.grid[b]?.[a]||cs.some(c=>c[0]===a&&c[1]===b);let h=0,holes=0,bump=0,ln=0,pv=null;for(let y2=0;y2<22;y2++)if([...Array(10).keys()].every(a=>occ(a,y2)))ln++;for(let a=0;a<10;a++){let H=0;for(let b=0;b<22;b++){if(occ(a,b))H=H||22-b;else if(H)holes++}h+=H;if(pv!==null)bump+=Math.abs(H-pv);pv=H}const c=.51*h-.76*ln+.36*holes*2+.18*bump;if(!best||c<best.c)best={c,r,x}}
    G.p.r=best.r;G.p.x=best.x;G.update(200);if(G.p)G.hard()}
  A.equal(laps,5);A(all.lap>0);while(!G.over){G.p?G.hard():G.update(16)}A(G.over)});
t('hız sektöre ve piste göre değişir, düşen taşı bozmaz',()=>{const ev=[],G=C.Game({rnd:rng(7),all:C.PIST.map(C.blank),emit:(e,d)=>ev.push([e,d])}),L=G.laps,B=6e4/C.PIST[0].bpm;G.start();A.equal(G.iv,B);
  const ilk=G.p.y;G.update(Math.ceil(B/8)*8);A.equal(G.p.y,ilk+1);L.add(5);L.add(8);A.equal(L.hiz(),2);A.equal(L.sonraki(),4);L.add(2);A.equal(L.hiz(),4);A.equal(G.iv,B);A.deepEqual([0,1,2].map(i=>L.kad(C.PIST[0].hiz[i],0)),[1,2,3]);A.deepEqual([0,1,2].map(i=>L.kad(C.PIST[1].hiz[i],1)),[2,1,3]);
  G.hard();A.equal(G.iv,B/4);L.add(10);A.equal(L.hiz(),10);A.equal(L.sonraki(),6);L.add(10);A.equal(L.p,1);A.equal(L.hiz(),6);A.equal(L.sonraki(),2);A.deepEqual(L.cur,[null,null,null]);
  A.deepEqual(ev.filter(e=>e[0]==='hiz').map(e=>e[1]),[4,10,6])});
t('her pistin rekoru ayrı',()=>{const all=C.PIST.map(C.blank),L=C.Laps(all,()=>{});L.add(5);const lap=ms=>{for(let i=0;i<30;i++){L.tick(ms);L.add(1)}};lap(100);lap(200);A.equal(Math.round(all[0].lap),3000);A.equal(Math.round(all[1].lap),6000);A.equal(L.last.c,'mor');A.equal(L.p,0);lap(150);A.equal(L.last.c,'yavas');A.equal(Math.round(all[0].lap),3000)});
const dolu=(G,y,bos=[])=>{for(let x=0;x<10;x++)G.grid[y][x]=bos.includes(x)?null:{k:1,m:0,f:0,o:0}},I=(G,x,y=5)=>{G.p={t:'I',r:1,x:x-2,y}};
const kur=()=>{const ev=[],G=C.Game({rnd:rng(11),all:C.PIST.map(C.blank),emit:(e,d)=>ev.push([e,d])});G.start();G.laps.add(5);G.v.dol=C.DOLU;return{G,ev,R:C.ROWS}};
t('boş vites: taş asılı kalır, saat yarı hızda akar, süresi dolunca biter',()=>{const{G,ev}=kur(),S=C.PIST[0].vites;A(G.vitesAc(400));A(!G.vitesAc());const y=G.p.y,t0=G.laps.t;G.update(4000);A.equal(G.p.y,y);A(Math.abs(G.laps.t-t0-2000)<9);
  G.update(S-4000+392);A(G.v.on);A(Math.abs(G.laps.t-t0-(S/2+392))<17);G.update(24);A(!G.v.on);G.update(2000);A(G.p.y>y);A(!G.vitesHazir());A.equal(G.v.dol,0);A.equal(ev.filter(e=>e[0]==='vites').length,2)});
t('boş vites: satır hemen sayılır, altta bekler, sonda hep birden gider',()=>{const{G,ev,R}=kur();dolu(G,R-1,[9]);dolu(G,R-2,[9]);dolu(G,R-3,[0,9]);dolu(G,R-4,[9]);G.vitesAc();I(G,9);G.hard();
  A.equal(G.laps.lines,3);A.equal(G.v.n,3);A.equal(G.clear,null);A(G.p);A(G.grid.slice(R-3).every(r=>r.every(c=>c&&c.z)));A.equal(G.grid[R-4][0],null);A(G.grid[R-4][9]);
  const p=G.p;G.vitesKapat();A(G.clear.z);G.hard();A.equal(G.p,p);G.update(400);A.equal(G.clear,null);A.equal(G.p,p);A(G.fits(G.p));A.equal(G.laps.lines,3);A.equal(G.grid[R-1][0],null);A(G.grid[R-1][9]);A.equal(G.grid[R-2].filter(Boolean).length,0);A.equal(G.v.dol,0);A.equal(ev.filter(e=>e[0]==='clear').length,0)});
t('boş vites: bitince taş yığının içinde kalmaz',()=>{const{G,R}=kur();dolu(G,R-1,[9]);dolu(G,R-2,[9]);dolu(G,R-3,[9]);dolu(G,R-4,[9]);dolu(G,R-9,[4,5,9]);G.vitesAc();I(G,9);G.hard();A.equal(G.v.n,4);G.p={t:'O',r:0,x:4,y:R-8};A(G.fits(G.p));G.vitesKapat();G.update(400);A(G.p);A(G.fits(G.p))});
t('boş vites: taşınca birikmiş satır kurtarır, satır yoksa kaza olur',()=>{let{G,R}=kur();dolu(G,R-1,[9]);dolu(G,R-2,[9]);dolu(G,R-3,[9]);dolu(G,R-4,[9]);G.vitesAc();I(G,9);G.hard();A.equal(G.v.n,4);for(let y=2;y<R-4;y++)dolu(G,y,[0]);G.p={t:'O',r:0,x:4,y:0};G.hard();A(!G.over);A(!G.v.on);G.update(400);A(!G.over);A(G.p);
  ({G,R}=kur());G.vitesAc();for(let y=2;y<R;y++)dolu(G,y,[0]);G.p={t:'O',r:0,x:4,y:0};G.hard();A(G.over)});
t('boş vites: ısınmada açılmaz, her dolduğunda yeniden kullanılır',()=>{const G=C.Game({rnd:rng(2),all:C.PIST.map(C.blank)});G.start();G.v.dol=C.DOLU;A(!G.vitesHazir());G.laps.add(5);for(let i=0;i<3;i++){G.v.dol=C.DOLU;A(G.vitesAc());A(!G.vitesHazir());G.vitesKapat();A(!G.vitesHazir());A.equal(G.v.dol,0)}});
t('boş vites: çoklu satır daha hızlı doldurur, üç dörtlü tam doldurur',()=>{for(const[n,k]of[[1,1],[2,3],[3,5],[4,8]]){const{G,ev,R}=kur();G.v.dol=0;for(let i=1;i<=n;i++)dolu(G,R-i,[9]);I(G,9);G.hard();A.equal(G.v.dol,k);A.deepEqual(ev.filter(e=>e[0]==='dolum').at(-1)[1],{kac:k,dol:k,hazir:false})}
  const{G,ev,R}=kur();G.v.dol=0;for(let a=0;a<4;a++){for(let i=1;i<5;i++)dolu(G,R-i,[9]);I(G,9);G.hard();G.update(200);G.grid.forEach(r=>r.fill(null))}A.equal(G.v.dol,C.DOLU);A.deepEqual(ev.filter(e=>e[0]==='dolum').map(e=>e[1].hazir),[false,false,true,false])});
t('boş vites: değdiği sektör işaretlenir, sektör rekoruna girmez, tur rekoru geçer, gösterge taşınır',()=>{const all=C.PIST.map(C.blank),ev=[],G=C.Game({rnd:rng(4),all,emit:(e,d)=>ev.push([e,d])}),L=G.laps;G.start();L.add(5);
  const sek=()=>ev.filter(e=>e[0]==='sector').map(e=>e[1].c);G.v.dol=C.DOLU;L.tick(1000);L.add(5);G.vitesAc();L.tick(500);L.add(5);L.add(2);G.vitesKapat();L.tick(1000);L.add(8);L.tick(2000);L.add(10);
  A.deepEqual(sek(),['bos','bos','mor']);A.deepEqual(all[0].s.map(v=>v&&Math.round(v)),[null,null,2000]);A.equal(L.turlar.length,1);A.equal(Math.round(all[0].lap),4500);A.equal(L.last.c,'mor');
  G.v.dol=C.DOLU;L.tick(900);L.add(30);A.equal(L.p,0);A.equal(L.ideal(),null);A.equal(G.v.dol,C.DOLU);for(let i=0;i<3;i++){L.tick(1000);L.add(10)}A.deepEqual(sek().slice(-3),['mor','mor','mor']);A.deepEqual(all[0].s.map(Math.round),[1000,1000,1000])});
t('bölüm boş viteste biterse satırlar patlar, yeni taş gelmez',()=>{for(const bos of[true,false]){const ev=[],G=C.Game({rnd:rng(8),all:C.PIST.map(C.blank),tur:1,emit:(e,d)=>ev.push(e)}),R=C.ROWS;G.start();G.laps.add(5);G.laps.add(28);G.v.dol=C.DOLU;if(bos)A(G.vitesAc());for(let i=1;i<5;i++)dolu(G,R-i,[9]);I(G,9);G.hard();
  A(G.laps.bitti);A(!G.v.on);A(G.clear);A.equal(G.p,null);G.update(2000);A.equal(G.clear,null);A.equal(G.p,null);A(!G.over);A(!G.vitesHazir());G.hard();G.rotate(1);G.doHold();G.update(500);A.equal(G.p,null);A(G.grid.every(r=>r.every(c=>!c)))}});
t('kombo, arka arkaya ve tam temizlik',()=>{const{G,ev,R}=kur();const h=()=>ev.filter(e=>e[0]==='hamle').at(-1)[1];for(let k=0;k<2;k++){for(let i=1;i<5;i++)dolu(G,R-i,[9]);I(G,9);G.hard();A.equal(h().n,4);A.equal(h().kombo,k+1);A.equal(h().b2b,k>0);A(h().tam);G.update(200)}
  dolu(G,R-1,[9]);I(G,9);G.hard();A(!h().b2b);A(!h().tam);A.equal(h().kombo,3);G.update(200);G.p={t:'O',r:0,x:0,y:5};G.hard();A.equal(G.kombo,0)});
t('kısa basış tek hücre kaydırır; basılı tuşla gelen taş hemen kaymaz',()=>{for(const ms of[60,120,160]){const{G}=kur();G.p={t:'T',r:0,x:0,y:20};G.press(1);G.update(ms);G.release(1);G.update(50);A.equal(G.p.x,1)}
  const{G}=kur();G.press(1);G.update(600);G.hard();const x=G.p.x;G.update(80);A.equal(G.p.x,x);G.update(200);A(G.p.x>x)});
t('180 derece döndürme',()=>{const{G}=kur();for(const k of'IJLSTZ'){G.p={t:k,r:0,x:3,y:8};A(G.rotate(2));A.equal(G.p.r,2);A.equal(G.p.x,3);A(G.rotate(2));A.equal(G.p.r,0)}G.p={t:'O',r:0,x:4,y:8};A(!G.rotate(2))});
console.log(n,'test geçti');
