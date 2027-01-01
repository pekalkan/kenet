// Kenet çekirdeği: kurallar, döndürme, tur ve sektör zamanları. Ekrandan bağımsızdır (node core.test.js).
const Core=(()=>{
const COLS=10,ROWS=22,HID=2,LOCK=500,CLEAR=170,DAS=167,ARR=33,SOFT=33,TUT=90;   // DAS: tuş bu kadar basılı kalınca taş kendiliğinden kayar (resmî öneri 10 kare). TUT: basılı tuşla gelen yeni taş kaymadan önce bekler
const WARM=5,SECT=10,LAP=30,DOLU=24,DOLUM=[0,1,3,5,8],UZAT=[0,300,700,1200,1800];   // Tam şarj 24 birimde dolar. DOLUM: tekli, ikili, üçlü, dörtlü kaç birim doldurur (T-spin iki katı); üç dörtlü bir tam şarjdır
// UZAT: tam şarjda silinen tekli, ikili, üçlü, dörtlü süreyi kaç ms uzatır (T-spin iki katı). Süre dolup ölçü başı beklenirken uzamaz
// Pistler: her tur bir pisttir. hiz = müziğin bir vuruşunda düşen satır, sektör sırasıyla. Rekorlar kimliğe bağlıdır; hız ya da parça değişirse kimlik de değişmeli.
// İlk bölüm: saniyede yaklaşık 2,8 / 5,7 / 8,5 satır, ikinci pistte 7,3 / 3,7 / 11 (Tetris'in 5-9. seviyeleri). Daha hızlısı sonraki bölümlerin işi.
// vites = tam şarjın süresi (ms): müziğin 10 ve 6 ölçüsü, yaklaşık 14 ve 13 saniye. Kural değişirse de kimlik değişmeli.
// ses, ses.js içindeki parçanın adıdır. Pist D 170 BPM'dir, taşlar davulun yarı hızdaki nabzına (85) göre düşer.
const PIST=[{id:'pistd-246c',ses:'d',bpm:85,hiz:[2,4,6],vites:10*2*6e4/85},{id:'derin-426c',ses:'derin',bpm:109.994,hiz:[4,2,6],vites:6*4*6e4/109.994},
  // Yağmur: saniyede 6,2 / 12,4 / 8,3 ve 5,7 / 11,5 / 8,6 satır. Çöl: 6,1 / 10,2 / 14,2 ve 11,7 / 7 / 14. Yağmur B 172 BPM'dir, taşlar yarı hızdaki nabzına (86) göre düşer.
  {id:'yagmura-364',ses:'yagA',bpm:124,hiz:[3,6,4],vites:7*4*6e4/124},{id:'yagmurb-486',ses:'yagB',bpm:86,hiz:[4,8,6],vites:10*2*6e4/86},
  {id:'cola-357',ses:'colA',bpm:122,hiz:[3,5,7],vites:7*4*6e4/122},{id:'colb-536',ses:'colB',bpm:140,hiz:[5,3,6],vites:8*4*6e4/140}];
// Bölüm: 2 tur, her tur bir pist ve bir parça. pist: PIST içindeki sıra; tema: scene.js içindeki görünüş; ortam: ses.js içindeki arka ses. Amaç, 60 satırı en kısa sürede silmek. Tur sayısı ya da pistler değişirse kimlik de değişmeli.
const BOLUMLER=[{id:'b1-60-5',ad:'Sahil',tema:0,pist:[0,1],tur:2},{id:'b2-60-2',ad:'Yağmur',tema:1,ortam:'yagmur',pist:[2,3],tur:2},{id:'b3-60-2',ad:'Çöl',tema:2,ortam:'ruzgar',pist:[4,5],tur:2}],BOLUM=BOLUMLER[0];
const stageColors=st=>[null,...[0,1,2,3,4,5,6].map(k=>`hsl(${(st.hue+(k-3)*st.spread+720)%360} 72% 64%)`)];
const SHAPES={I:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],J:[[1,0,0],[1,1,1],[0,0,0]],L:[[0,0,1],[1,1,1],[0,0,0]],
  O:[[1,1],[1,1]],S:[[0,1,1],[1,1,0],[0,0,0]],T:[[0,1,0],[1,1,1],[0,0,0]],Z:[[1,1,0],[0,1,1],[0,0,0]]};
const IDS={I:1,J:2,L:3,O:4,S:5,T:6,Z:7};
const rot=m=>m.map((row,r)=>row.map((_,c)=>m[m.length-1-c][r]));
const ROT={}; for(const k in SHAPES){const a=[SHAPES[k]];for(let i=1;i<4;i++)a.push(rot(a[i-1]));ROT[k]=a;}
const K={'01':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'10':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'12':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'21':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
 '23':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],'32':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'30':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'03':[[0,0],[1,0],[1,1],[0,-2],[1,-2]]};
const KI={'01':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'10':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'12':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]],'21':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
 '23':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'32':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'30':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'03':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]]};
// 180 derece: SRS+ tekmeleri
const K2={'02':[[0,0],[0,1],[1,1],[-1,1],[1,0],[-1,0]],'20':[[0,0],[0,-1],[-1,-1],[1,-1],[-1,0],[1,0]],'13':[[0,0],[1,0],[1,2],[1,1],[0,2],[0,1]],'31':[[0,0],[-1,0],[-1,2],[-1,1],[0,2],[0,1]]};
const KIND={I:0,O:1,T:2,S:3,Z:4,J:5,L:6};
function Laps(kayit,emit,tur=Infinity,rekor={t:null},pist){   // kayit: pist başına kalıcı rekor {s:[ms|null x3],lap}; rekor: bölümün en iyi süresi; pist: bölümün pistleri (kayit ile aynı sırada)
  const liste=Array.isArray(kayit)?kayit:[kayit],sira=pist||liste.map((_,i)=>i);let all=liste[0];
  const L={phase:'warm',warm:0,lines:0,t:0,secT:0,lapT:0,cur:[null,null,null],turlar:[],p:sira[0],n:0,bitti:false,vites:false,isaret:false,get all(){return all}};
  L.hiz=(sek=L.lines/SECT|0,p=L.p)=>L.phase==='warm'?1:PIST[p].hiz[sek];
  // Hız basamağı: 1 yavaş, 2 hızlı, 3 çok hızlı (saniyedeki satıra göre)
  L.kad=(h=L.hiz(),p=L.p)=>{const s=h*PIST[p].bpm/60;return s<4.5?1:s<8?2:3};
  // Müziğin basamağı: sektörün hızı pistin kendi sektörleri içinde kaçıncı (1 en yavaş, 3 en hızlı); böylece her parçanın üç bölümü de duyulur
  L.sira=()=>L.phase==='warm'?1:1+PIST[L.p].hiz.filter(h=>h<L.hiz()).length;
  L.satir=()=>6e4/PIST[L.p].bpm/L.hiz();   // bir satır düşme süresi, ms
  L.sonraki=()=>{const s=L.lines/SECT|0;return L.phase==='warm'?PIST[L.p].hiz[0]:s<2?L.hiz(s+1):L.hiz(0,sira[(L.n+1)%liste.length])};
  const rate=(t,best)=>best==null||t<best?'mor':'yavas';
  L.ideal=()=>{const s=liste.flatMap(a=>a.s);return s.every(v=>v!=null)?s.reduce((a,b)=>a+b):null};   // bölümün en iyi sektörlerinin toplamı
  L.toplam=tur*LAP;L.kalan=()=>L.bitti?0:L.toplam-L.n*LAP-L.lines;
  L.tick=dt=>{if(L.phase==='fly')L.t+=dt};
  L.lapTime=()=>L.phase==='fly'?L.t-L.lapT:0;
  // Tam şarjın değdiği sektör işaretlenir: süresi yazılır ama sektör rekoruna ve ideal süreye girmez. Tur rekoru geçerlidir.
  L.bosVites=ac=>{L.vites=ac;if(ac)L.isaret=true};
  L.add=n=>{
    if(L.phase==='warm'){L.warm+=n;if(L.warm>=WARM){L.phase='fly';L.t=L.secT=L.lapT=0;emit('go')}else emit('warm',WARM-L.warm);return}
    for(let i=0;i<n&&!L.bitti;i++){
      const s=L.lines/SECT|0;if(L.lines===0)L.cur=[null,null,null];
      L.lines++;const st=L.t-L.secT;

      if(L.lines%SECT===0){
        const old=all.s[s],bos=L.isaret,c=bos?'bos':rate(st,old);L.cur[s]={t:st,c,d:bos||old==null?null:st-old};L.isaret=L.vites;
        if(c==='mor')all.s[s]=st;
        L.secT=L.t;emit('sector',{i:s,...L.cur[s]});
        if(L.lines===LAP){const lt=L.t-L.lapT,o=all.lap,lc=rate(lt,o);if(lc==='mor')all.lap=lt;
          L.n++;L.lines=0;L.lapT=L.t;L.last={t:lt,c:lc,d:o==null?null:lt-o,s:[...L.cur]};L.turlar.push(L.last);
          if(L.n>=tur){L.bitti=true;L.phase='bitti';const o=rekor.t,c=rate(L.t,o);if(c==='mor')rekor.t=L.t;emit('lap',L.last);emit('bitis',{t:L.t,c,d:o==null?null:L.t-o});return}
          emit('lap',L.last);if(liste.length>1){const i=L.n%liste.length;L.p=sira[i];all=liste[i];L.cur=[null,null,null]}}
        emit('hiz',L.hiz())
      }else emit('line')
    }};
  return L}
const blank=()=>({s:[null,null,null],lap:null});
function Game({rnd=Math.random,all=blank(),emit=()=>{},tur,rekor,pist}={}){
  const G={grid:Array.from({length:ROWS},()=>Array(COLS).fill(null)),queue:[],bag:[],p:null,hold:null,used:false,over:false,clear:null,held:0,das:0,rep:0,soft:false,fall:0,lockT:0,resets:0,low:0,lastRot:false,kick:0,pre:0,preHold:false,b2b:false,kombo:0,
    v:{dol:0,on:false,n:0,t:0,sure:0,ilk:0,ek:0}};   // v: tam şarj. n = altta bekleyen satır, ilk = uzamadan önceki süre
  const laps=G.laps=Laps(all,emit,tur,rekor,pist);
  const next=()=>{while(G.queue.length<6){if(!G.bag.length){const b=Object.keys(SHAPES);for(let i=b.length-1;i>0;i--){const j=rnd()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}G.bag=b}G.queue.push(G.bag.shift())}return G.queue.shift()};
  const cells=G.cells=(p=G.p,r=p.r,x=p.x,y=p.y)=>{const o=[],m=ROT[p.t][r];for(let i=0;i<m.length;i++)for(let j=0;j<m.length;j++)if(m[i][j])o.push([x+j,y+i]);return o};
  const fits=G.fits=(p,r=p.r,x=p.x,y=p.y)=>cells(p,r,x,y).every(([a,b])=>a>=0&&a<COLS&&b<ROWS&&(b<0||!G.grid[b][a]));
  const ground=G.ground=()=>!!G.p&&!fits(G.p,G.p.r,G.p.x,G.p.y+1);
  const die=()=>{G.p=null;if(G.v.on&&G.v.n)return G.vitesKapat();G.over=true;emit('over')};
  function spawn(t){if(laps.bitti)return;t??=next();const p={t,r:0,x:t==='O'?4:3,y:1};G.lastRot=false;if(!fits(p)){p.y=0;if(!fits(p)){G.queue.unshift(t);return die()}}G.p=p;G.iv=laps.satir();G.fall=G.lockT=G.resets=0;G.low=p.y;if(G.held){G.das=Math.min(G.das,DAS-TUT);G.rep=0}emit('spawn');
    if(G.preHold){G.preHold=false;G.doHold()}if(G.pre){const d=G.pre;G.pre=0;G.rotate(d)}}
  const moved=()=>{if(G.p.y>G.low){G.low=G.p.y;G.resets=0}if(G.resets<15){G.lockT=0;G.resets++}};
  G.move=(d,auto)=>{const p=G.p;if(!p||!fits(p,p.r,p.x+d))return false;p.x+=d;G.lastRot=false;moved();emit('move',{d,auto});return true};
  G.rotate=d=>{const p=G.p;if(!p){if(!G.over)G.pre=d;return false}if(p.t==='O')return false;const to=(p.r+d+4)%4,yari=d===2,tab=(yari?K2:p.t==='I'?KI:K)[''+p.r+to];
    for(let i=0;i<tab.length;i++){const[a,b]=tab[i];if(fits(p,to,p.x+a,p.y-b)){p.r=to;p.x+=a;p.y-=b;G.lastRot=true;G.kick=yari?-1:i;moved();emit('rot',d);return true}}return false};
  G.down=user=>{const p=G.p;if(!p||!fits(p,p.r,p.x,p.y+1))return false;p.y++;G.lastRot=false;if(p.y>G.low){G.low=p.y;G.resets=0;G.lockT=0}return true};
  G.hard=()=>{const p=G.p;if(!p||G.clear)return;const y0=p.y;while(fits(p,p.r,p.x,p.y+1))p.y++;if(p.y!==y0)G.lastRot=false;emit('drop',{n:p.y-y0});lock()};
  G.doHold=()=>{if(!G.p){if(!G.over)G.preHold=true;return}if(G.used)return;const t=G.p.t,h=G.hold;G.hold=t;G.p=null;spawn(h||undefined);G.used=true;emit('hold')};
  G.press=d=>{G.held=d;G.das=G.rep=0;G.move(d)};G.release=d=>{if(G.held===d)G.held=0};
  G.ghost=()=>{let y=G.p.y;while(fits(G.p,G.p.r,G.p.x,y+1))y++;return y};
  function tspin(p){if(p.t!=='T'||!G.lastRot)return 0;const occ=([x,y])=>x<0||x>=COLS||y>=ROWS||(y>=0&&!!G.grid[y][x]),c=[[p.x,p.y],[p.x+2,p.y],[p.x+2,p.y+2],[p.x,p.y+2]];
    if(c.filter(occ).length<3)return 0;return[[0,1],[1,2],[2,3],[3,0]][p.r].every(i=>occ(c[i]))||G.kick===4?2:1}
  function lock(){const p=G.p,cs=cells(p),ts=tspin(p),has=(a,b)=>cs.some(c=>c[0]===a&&c[1]===b);
    for(const[x,y]of cs)if(y>=0)G.grid[y][x]={k:KIND[p.t],m:(has(x-1,y)?1:0)|(has(x+1,y)?2:0)|(has(x,y+1)?4:0)|(has(x,y-1)?8:0),f:1,o:0};
    G.p=null;G.used=false;emit('lock',{cs});if(cs.every(c=>c[1]<HID))return die();
    const v=G.v,rows=[];for(let y=0;y<ROWS-v.n;y++)if(G.grid[y].every(v=>v))rows.push(y);const n=rows.length;
    if(v.on){if(n){   // satır hemen sayılır ama silinmez, en alta iner ve tam şarj bitene kadar bekler
        rows.forEach((y,i)=>{const r=G.grid.splice(y-i,1)[0];for(let j=y-i;j<ROWS-1;j++)G.grid[j].forEach(c=>c&&(c.o-=1));for(const c of r){c.z=1;c.f=1;c.o=0}G.grid.push(r)});v.n+=n;const uz=v.t<v.sure?UZAT[n]*(ts?2:1):0;v.sure+=uz;emit('birik',{n,top:v.n,uz});say(n)}
      return spawn()}
    if(!n){G.kombo=0;if(ts)emit('hamle',{ts,n:0,kombo:0,b2b:false,tam:false});return spawn()}
    const zor=n===4||ts>0,b2b=zor&&G.b2b;G.b2b=zor;G.kombo++;{const d0=v.dol,kac=DOLUM[n]*(ts?2:1);v.dol=Math.min(DOLU,d0+kac);emit('dolum',{kac,dol:v.dol,hazir:d0<DOLU&&v.dol>=DOLU})}
    G.clear={rows,t:0,d:CLEAR};emit('clear',{rows,ts,n});emit('hamle',{ts,n,kombo:G.kombo,b2b,tam:G.grid.every((r,y)=>rows.includes(y)||r.every(c=>!c))});say(n)}
  const say=n=>{laps.add(n);if(laps.bitti)G.vitesKapat()};
  G.vitesHazir=()=>!G.over&&!G.v.on&&G.v.dol>=DOLU&&laps.phase==='fly';
  // ek: süre dolduktan sonra ölçü başını beklemek için tanınan en uzun pay; bu payda saat normal akar
  G.vitesAc=(ek=0)=>{if(!G.vitesHazir())return false;Object.assign(G.v,{on:true,dol:0,n:0,t:0,sure:PIST[laps.p].vites,ilk:PIST[laps.p].vites,ek});G.fall=G.lockT=0;laps.bosVites(true);emit('vites',{on:true});return true};
  // Gösterge: kalan süre, ilk süreye göre. Uzayınca çizgi büyür ama tam boyu geçmez
  G.vitesKalan=()=>G.v.on?Math.max(0,Math.min(1,(G.v.sure-G.v.t)/G.v.ilk)):0;
  G.vitesKapat=()=>{const v=G.v;if(!v.on)return;v.on=false;laps.bosVites(false);const n=v.n,rows=Array.from({length:n},(_,i)=>ROWS-n+i);v.n=0;G.fall=G.lockT=0;if(G.p)G.iv=laps.satir();if(n)G.clear={rows,t:0,d:CLEAR*1.8,z:true};emit('vites',{on:false,n,rows})};
  function finish(){const rows=G.clear.rows;G.clear=null;for(const y of rows){G.grid[y-1]?.forEach(c=>c&&(c.m&=~4));G.grid[y+1]?.forEach(c=>c&&(c.m&=~8))}
    for(const y of rows){G.grid.splice(y,1);G.grid.unshift(Array(COLS).fill(null));for(let j=1;j<=y;j++)G.grid[j].forEach(c=>c&&(c.o+=1))}emit('cleared',rows);if(G.p){if(!fits(G.p))G.p.y+=rows.length}else spawn()}
  G.update=dt=>{if(G.over)return;while(dt>0&&!G.over){const d=Math.min(dt,8);dt-=d;step(d)}};
  function step(dt){const v=G.v;laps.tick(v.on&&v.t<v.sure?dt/2:dt);if(v.on&&(v.t+=dt)>=v.sure+v.ek)G.vitesKapat();if(G.over)return;
    if(G.held){G.das+=dt;if(G.das>=DAS&&G.p){G.rep+=dt;while(G.rep>=ARR){G.rep-=ARR;if(!G.move(G.held,true)){G.rep=0;break}}}}
    if(G.clear){G.clear.t+=dt;if(G.clear.t>=G.clear.d)finish();return}if(!G.p)return;
    if(v.on){if(G.soft){G.fall+=dt;while(G.fall>=SOFT){G.fall-=SOFT;if(!G.down(true)){G.fall=0;break}}}if(G.soft&&ground()){G.lockT+=dt;if(G.lockT>=LOCK)lock()}else G.lockT=0;return}   // taş kendiliğinden düşmez ve kilitlenmez
    const iv=G.soft?Math.min(SOFT,G.iv):G.iv;G.fall+=dt;while(G.fall>=iv){G.fall-=iv;if(!G.down(G.soft)){G.fall=0;break}}
    if(ground()){G.lockT+=dt;if(G.lockT>=LOCK)lock()}else G.lockT=0}
  G.start=()=>spawn();return G}
return{Game,Laps,blank,PIST,BOLUMLER,BOLUM,COLS,ROWS,HID,LOCK,CLEAR,WARM,SECT,LAP,DOLU,DOLUM,UZAT,ROT,KIND}})();
if(typeof module!=='undefined')module.exports=Core;
