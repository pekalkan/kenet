const C=require('../app/src/main/assets/core.js'),A=require('assert');let n=0;const t=(name,f)=>{f();n++;console.log('ok',name)};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
t('sektör zamanları, taşan satır ve renkler',()=>{const all=C.blank(),ev=[],L=C.Laps(all,(e,d)=>ev.push([e,d]));
  L.add(4);A.equal(L.phase,'warm');L.add(1);A.equal(L.phase,'fly');
  const lap=ms=>{for(let i=0;i<30;i++){L.tick(ms[i/10|0]/10);L.add(1)}};
  lap([1000,2000,3000]);A.deepEqual(all.s.map(Math.round),[1000,2000,3000]);A.equal(Math.round(all.lap),6000);A(ev.filter(e=>e[0]==='sector').every(e=>e[1].c==='mor'&&e[1].d===null));
  ev.length=0;lap([900,2500,3000.5]);let s=ev.filter(e=>e[0]==='sector').map(e=>e[1]);A.deepEqual(s.map(x=>x.c),['mor','sari','sari']);A.equal(Math.round(s[0].d),-100);A.equal(Math.round(s[1].d),500);
  A.equal(Math.round(L.ideal()),5900);A.equal(Math.round(all.lap),6000);A.equal(L.last.c,'sari')});
t('yeni oturumda rekor değil ama günün iyisi yeşil',()=>{const all={s:[500,500,500],sp:[Array(10).fill(1),null,null],lap:1500},ev=[];const L=C.Laps(all,(e,d)=>ev.push([e,d]));L.add(5);L.tick(700);L.add(4);A.equal(Math.round(L.delta),699);L.add(4);L.add(4);
  A.equal(ev.find(e=>e[0]==='sector')[1].c,'yesil');A.equal(L.lines,12);A.equal(L.split.length,2);A.equal(all.s[0],500)});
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
  const ilk=G.p.y;G.update(Math.ceil(B/8)*8);A.equal(G.p.y,ilk+1);L.add(5);A.equal(L.hiz(),1);L.add(8);A.equal(L.sonraki(),2);L.add(2);A.equal(L.hiz(),2);A.equal(G.iv,B);
  G.hard();A.equal(G.iv,B/2);L.add(10);A.equal(L.hiz(),4);A.equal(L.sonraki(),2);L.add(10);A.equal(L.p,1);A.equal(L.hiz(),2);A.equal(L.sonraki(),1);A.deepEqual(L.cur,[null,null,null]);
  A.deepEqual(ev.filter(e=>e[0]==='hiz').map(e=>e[1]),[2,4,2])});
t('her pistin rekoru ayrı',()=>{const all=C.PIST.map(C.blank),L=C.Laps(all,()=>{});L.add(5);const lap=ms=>{for(let i=0;i<30;i++){L.tick(ms);L.add(1)}};lap(100);lap(200);A.equal(Math.round(all[0].lap),3000);A.equal(Math.round(all[1].lap),6000);A.equal(L.last.c,'mor');A.equal(L.p,0);lap(150);A.equal(L.last.c,'sari');A.equal(Math.round(all[0].lap),3000);A.equal(Math.round(L.sesler[1].lap),6000)});
console.log(n,'test geçti');
