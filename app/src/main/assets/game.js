{
const $=i=>document.getElementById(i),KEY='kenet-t1-2',cv=$('c');
let store=null;try{store=JSON.parse(localStorage.getItem(KEY))}catch{}
const save=Object.assign({r:{},b:{},u:{},snd:true},store);// Seçili bölüm ve ona ait kayıtlar; bolumSec değiştirir.
let B=Core.BOLUMLER.find(b=>b.id===save.bolum)||Core.BOLUMLER[0],rekor,kayit;const kayitAl=()=>{rekor=save.b[B.id]??={t:null};kayit=B.pist.map(p=>save.r[Core.PIST[p].id]??=Core.blank())};kayitAl();const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}};
const fmt=ms=>{if(ms==null)return'yok';const s=Math.round(ms)/1000,m=s/60|0;return m?m+':'+(s-m*60).toFixed(3).padStart(6,'0'):s.toFixed(3)},dlt=d=>d==null?'':(d<0?'−':'+')+(Math.abs(d)/1000).toFixed(3);
const kisa=ms=>{const s=Math.floor(ms/100)/10,m=s/60|0;return m?m+':'+(s-m*60).toFixed(1).padStart(4,'0'):s.toFixed(1)};
const SATIR=Core.LAP*B.tur,AMAC=SATIR+' satırı en kısa sürede sil.';
let S;try{S=Scene(cv)}catch(e){console.error(e)}
if(!S){$('ovTitle').innerHTML='<div class="box" style="margin:20vh auto"><h2>Açılamadı</h2><p>Bu tarayıcı WebGL2 desteklemiyor. Başka bir tarayıcıda dene.</p></div>'}else main();
function main(){
let G=null,mode='title',cell=24,pos=0,fly=0,peak=0,since=0,lastN=0,demo=Core.Game();
// ---- yerleşim: oyun hep dikey sütun, tahta oranı sabit; geri kalan alan arka plan
$('secs').innerHTML=[1,2,3].map(i=>`<div class="sec num"><b>S${i} <i></i></b><span class="t"></span></div>`).join('');const secEl=[...$('secs').children].map(e=>({e,h:e.querySelector('i'),t:e.children[1]}));
let bdy={x:0,y:0};
// Tahtanın üstünde iki sıralık yer ayrılır: yeni taş orada doğar, yığın tepeye yaklaşınca da görünür kalır.
function layout(){const r=$('safeIn').getBoundingClientRect(),TOP=112,BOT=60,UST=Core.HID;cell=Math.max(8,Math.min((r.height-TOP-BOT-8)/(20+UST),r.width*.95/10));const bw=cell*10,w=Math.min(r.width-14,Math.max(bw,300)),x0=r.left+(r.width-bw)/2,free=Math.max(0,r.height-TOP-BOT-8-cell*(20+UST)),y0=r.top+TOP+cell*UST+free*.45,ub=y0-cell*UST-TOP,lx=r.left+(r.width-w)/2;bdy={x:x0,y:y0};
  Object.assign($('top').style,{left:lx+'px',width:w+'px',top:ub+4+'px'});Object.assign($('bot').style,{left:lx+'px',width:w+'px',top:y0+cell*20+4+'px',height:BOT-4+'px'});
  const yy=ub+46,u=Math.min(13,w/25);S.fit({x:x0,y:y0,cell},{hold:{x:lx+u*2.1,y:yy,u},next:[{x:lx+w-u*5.6,y:yy,u},{x:lx+w-u*1.3,y:yy-9,u:u*.54},{x:lx+w-u*1.3,y:yy+11,u:u*.54}]})}
new ResizeObserver(layout).observe(cv);
// ---- ses
let eng=null,mstage=-1,mpist=-1;
const running=()=>eng&&eng.ctx.state==='running'&&save.snd;
function audio(on){if(!on){eng?.ctx.suspend();return}if(!save.snd)return;
  try{if(!eng){eng=Ses(new(window.AudioContext||webkitAudioContext)());eng.yukle(sesler())}eng.ctx.resume().catch(()=>{})}catch(e){console.warn('Ses başlatılamadı',e)}}
// Hamle sesi beklemeden çalar; satır ve sektör sesleri müziğin adımına oturur.
function snd(k,arg,grid){if(running())eng.act[k](grid?eng.grid():eng.ctx.currentTime+.003,0,arg)}
function music(){if(!eng||!G||mode==='isik'||G.over)return;const L=G.laps;if(L.bitti)return eng.tik();const h=L.sira(),yari=L.phase!=='warm'&&L.lines%Core.SECT>=5?1:0,s=h>2?4:h>1?2+yari:yari;if(s!==mstage||L.p!==mpist){mstage=s;mpist=L.p;eng.setStage(Core.PIST[L.p].ses,s)}eng.tik()}
const beat=t=>{const p=(running()?eng.phase():null)??t/1000/(60/Core.PIST[G?.laps.p??B.pist[0]].bpm)%1;return Math.exp(-p*3.2)};
const buzz=p=>{try{if(navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(p)}catch{}};
// ---- ekranlar
// Oyun sırasında tahtanın üstüne yazı çıkmaz. Kısa haberler 'satır kaldı' yazısının yerinde bir an görünür.
let yazi='',yazT=0;const haber=(s,ms=1200)=>{yazi=s;yazT=ms};const parla=i=>{const e=secEl[i].e;e.classList.remove('parla');void e.offsetWidth;e.classList.add('parla')};
const KAC=['','','ikili','üçlü','dörtlü'];
const OV={title:'ovTitle',help:'ovHelp',pause:'ovPause',over:'ovOver'};let foc=0;
const btns=()=>OV[mode]?[...$(OV[mode]).querySelectorAll('button:not(.yan)')].filter(b=>!b.hidden):[],mark=()=>btns().forEach((b,i)=>b.classList.toggle('f',i===foc));
let kapiT=0,isikT=0,isikN=0,isikSon=0;const isik=n=>[...$('isik').children].forEach((e,i)=>e.classList.toggle('y',i<n));
function show(m){const T=$('ovTitle'),ac=m==='title'||m==='isik';mode=m;foc=0;for(const k in OV)if(k!=='title')$(OV[k]).hidden=k!==m;clearTimeout(kapiT);T.inert=m!=='title';T.classList.toggle('git',m==='isik'||m==='play');if(ac){T.classList.remove('bit');T.hidden=false;if(m==='title')isik(3)}else if(!T.hidden){T.classList.add('bit');kapiT=setTimeout(()=>{T.hidden=true},m==='play'?180:0)}const kz=m==='over'&&!son;$('ovOver').classList.toggle('kaza',kz);$('ovOver').classList.toggle('bitti',m==='over'&&!!son);$('ileri').hidden=!(m==='over'&&son&&Core.BOLUMLER[Core.BOLUMLER.indexOf(B)+1]);$('retry').classList.toggle('go',$('ileri').hidden);if(m==='over')overT0=performance.now();const hud=!ac&&m!=='help'&&m!=='over';$('top').hidden=$('bot').hidden=!hud;$('pause').hidden=m!=='play';if(G){G.soft=false;G.held=0}tp=null;if(m!=='play'){yazT=0}if(m==='title'){eng?.ortam();audio(true);bolumYaz()}mark()}
const sesler=()=>B.pist.map(i=>Core.PIST[i].ses);
// Bölüm seçimi: ana ekrandaki oklar, gamepad ve klavyede sağ sol
function bolumYaz(){const i=Core.BOLUMLER.indexOf(B),t=S.tema(B.tema),r=document.documentElement.style;r.setProperty('--zemin',t.zemin);r.setProperty('--vurgu',t.vurgu);$('bAd').textContent=B.ad;$('bNo').textContent=`Bölüm ${i+1}/${Core.BOLUMLER.length}`;$('bPist').setAttribute('d',S.harita(B.tema));$('recs').innerHTML=rekor.t==null?AMAC:`<span>Rekor <b>${fmt(rekor.t)}</b></span>`}
function bolumSec(y){const n=Core.BOLUMLER.length;B=Core.BOLUMLER[(Core.BOLUMLER.indexOf(B)+y+n)%n];save.bolum=B.id;kayitAl();persist();eng?.yukle(sesler());bolumYaz();if(running())eng.act.rot(eng.ctx.currentTime+.003)}
function emit(e,d){
  S.on[e]?.(G,d);
  if(e==='move'&&!d.auto)snd('move',d.d);else if(e==='rot')snd('rot');else if(e==='hold')snd('rot');
  else if(e==='drop'){snd('drop');buzz(10)}
  else if(e==='clear'){snd('clear',d.n,true);buzz(d.n===4?[25,35,45]:22)}
  else if(e==='hamle'){const a=d.tam?'Tam temizlik':d.ts?(d.ts<2?'Mini T-spin':('T-spin '+KAC[d.n]).trim())+(d.b2b?' ×2':''):d.n===4?'Dörtlü'+(d.b2b?' ×2':''):d.kombo>3?'Kombo '+d.kombo:'';if(a)haber(a+arti);if(d.ts||d.n===4||d.tam)snd('hamle',d.tam||d.b2b||d.ts>1?2:1,true)}
  else if(e==='dolum'){arti=d.kac>4?' +'+d.kac:'';const b=$('dol');b.classList.remove('art');if(d.kac>1){void b.offsetWidth;b.classList.add('art')}}   // çoklu satırın ödülü: tam şarj çizgisi parlayarak uzar
  else if(e==='birik'){if(yukT&&G.v.sure-G.v.t>1500){yukT=false;snd('yukKes')}if(d.uz){const b=$('dol');b.classList.remove('art');void b.offsetWidth;b.classList.add('art')}haber(d.top+' satır birikti',1500);eng?.bogu(true,d.top);snd('birik',d.top,true);if(d.uz)snd('akim',d.n);buzz(Math.min(70,14+d.top*6))}
  else if(e==='vites'){eng?.bogu(d.on);if(d.on){yukT=false;snd('bosAc');buzz([15,30,15])}else{snd('bosKapat',d.n,true);if(d.n)haber(d.n+' satır birden',1600);buzz(d.n?[40,30,60+Math.min(120,d.n*12)]:15)}}
  else if(e==='go'){snd('go',0,true);since=0}
  else if(e==='sector'){parla(d.i);if(d.c==='mor'&&d.d!=null)snd('sector',d.c,true);persist()}
  else if(e==='lap'){turSonu=true;snd('gecis');persist();if(G.laps.bitti)return;haber(`Tur ${G.laps.n} ${kisa(d.t)}`,2200);buzz([30,40,60])}
  else if(e==='bitis'){son=d;bitT=0;dnfYer=null;persist();snd('bitis',d.c==='mor');buzz([40,50,40,50,140])}
  else if(e==='hiz'){if(d!==hizSon&&!turSonu)snd('hiz',d-hizSon,true);turSonu=false;hizSon=d}
  else if(e==='over'){kazaT=kazaS=0;dnfYer=null;yazT=0;snd('kaza');buzz([30,60,140])}
}
// Kaza: lastik sesi ve çarpma, taşlar dağılıp dökülür, taşlardan DNF dizilir, sonra arabanın pistte kaldığı yer görünür. kazaS: kazadan beri geçen saniye
let kazaT=0,kazaN=0,overT0=0,susT=0;const KAZA=1900;let kazaS=0,bitS=0,dnfYer=null;
function kazaSon(){const l=G.laps,isi=l.phase==='warm',n=isi?0:SATIR-l.kalan(),u=save.u[B.id]||0;kazaN=n;
  $('overT').textContent='DNF';$('overS').hidden=isi;$('overS').innerHTML=`<b id="kN">0</b> / ${SATIR} satır`;$('overP').className='';
  $('overP').textContent=isi?'Yığın ısınmada tepeye ulaştı, süre daha başlamamıştı.':l.kalan()<=10?`Bitişe yalnız ${l.kalan()} satır kalmıştı.`:!u?`Bitişe ${l.kalan()} satır kalmıştı.`:n>u?`En uzağa bu sefer gittin, önceki ${u} satırdı.`:n===u?'En uzak denemenle aynı yerdesin.':`En uzağın ${u} satır.`;
  if(n>u){save.u[B.id]=n;persist()}tablo([]);$('retry').textContent='Yeniden dene';$('overS').classList.remove('mor');kazaT=0;eng?.ortam();show('over');clearTimeout(susT);susT=setTimeout(()=>{if(mode==='over')audio(false)},4000)}
// Bölüm sonu: son satırlar patlar, taşlar damalı bayrağa dizilip dalgalanır, sonra sonuç ekranı açılır; araba arkada zafer turu atar.
let son=null,bitT=0,yukT=false;const BEKLE=2500;
const tablo=r=>{$('overRecs').innerHTML=r.filter(a=>a[1]!=null).map(([k,v])=>`<tr><td>${k}</td><td class="num">${fmt(v)}</td></tr>`).join('')};
function sonuc(){const L=G.laps,d=son;eng?.bogu(true,3);$('overT').textContent='Bölüm bitti';$('overS').hidden=false;$('overS').textContent=fmt(d.t);$('overS').classList.toggle('mor',d.c==='mor');$('overP').className=d.c==='mor'?'key mor':'';$('overP').textContent=d.d==null?'İlk süren, artık rekorun bu.':d.c==='mor'?`Yeni rekor, ${dlt(d.d)}`:`Rekora fark ${dlt(d.d)}`;
  tablo([...L.turlar.map((t,i)=>[`Tur ${i+1}`,t.t]),['Rekor',rekor.t],['İdeal süre',L.ideal()<rekor.t?L.ideal():null]]);$('retry').textContent='Tekrar oyna';show('over')}
let hizSon=1,turSonu=false;
function start(tam){tam=tam===true;kontak=tam?2:1;son=null;clearTimeout(susT);kazaT=kazaN=0;yazT=0;hazirT=-1;S.tema(B.tema);G=Core.Game({all:kayit,emit,tur:B.tur,rekor,pist:B.pist});hizSon=1;turSonu=false;S.reset();pos=-Core.WARM/Core.LAP;fly=peak=since=lastN=0;mstage=-1;eng?.dur();ortB=false;isikN=0;isikT=tam?-1300:-350;isikSon=5*ISIK+350+Math.random()*550;isik(0);show('isik');audio(true)}
// Start ışıkları: beşi sırayla yanar, kısa ve belirsiz bir bekleyişten sonra hepsi söner ve oyun başlar.
// 'Başla'da önce motor çalışır, sonra ışıklar yanar; bölüm sonundaki tekrarda marş kısadır.
const ISIK=260;let kontak=0,ortB=false;function isikAdim(ms){if(!ortB&&running()){ortB=true;eng.ortam(B.ortam)}if(kontak&&running()){snd('kontak',kontak>1);buzz([20,40,90]);kontak=0}isikT+=ms;const n=Math.max(0,Math.min(5,isikT/ISIK|0));if(n!==isikN){isikN=n;isik(n);snd('isik',n);buzz(12)}if(isikT>=isikSon){isik(0);show('play');snd('basla');buzz(30);G.start();if(document.hidden)pause()}}
// Tam şarj: aynı tuş açar ve erken bitirir. Süre dolunca bitiş, müziğin ölçü başını bekler.
let vitesT=0,vitesK=1e9;
function vitesSon(){if(!G.v.on||G.v.t<G.v.sure)return;const k=running()?eng.kalan():0;if(k<30||k>vitesK)G.vitesKapat();vitesK=k}
// Süre bitmeden önce yükselen ses, tam ölçü başındaki patlamaya bağlanır.
// Tam şarj dolunca: çağrı sesi, üst satırda haber, tahtanın çerçevesinde nabız. Kullanılmazsa 12 saniye sonra bir kez hatırlatır.
let hazirT=-1,arti='';const HATIR=12000;
function vitesHaber(ms){if(!G.vitesHazir()){hazirT=G.v.dol>=Core.DOLU?Math.max(0,hazirT):-1;return}
  if(hazirT<=0){hazirT=1;snd('hazir',0);haber(document.body.classList.contains('pad')?'Tam şarj: RT':'Tam şarj hazır',2600);buzz([20,60,20])}
  else if(hazirT<HATIR&&(hazirT+=ms)>=HATIR){snd('hazir',1);haber('Tam şarj hazır',1500)}}
function vitesYuksel(){const v=G.v;if(v.on&&!yukT&&v.sure-v.t<1500){yukT=true;snd('yuksel',1.5)}}
function vites(){if(mode!=='play'||!G||G.over)return;const n=performance.now();if(G.v.on){if(n-vitesT>600)G.vitesKapat()}else if(G.vitesHazir()){vitesT=n;vitesK=1e9;G.vitesAc(3000)}else snd('donemez')}
const pause=()=>{if(mode==='play'){show('pause');audio(false)}},resume=()=>{show('play');audio(true)};
const sndUI=()=>{$('snd2').textContent='Ses: '+(save.snd?'açık':'kapalı');$('snd').classList.toggle('kapali',!save.snd);$('snd').setAttribute('aria-label',save.snd?'Sesi kapat':'Sesi aç')};const togSnd=()=>{save.snd=!save.snd;persist();sndUI();if(!save.snd)audio(false);else if(mode==='title'||mode==='help')audio(true)};sndUI();
$('start').onclick=()=>start(true);$('again').onclick=$('retry').onclick=()=>start();$('ileri').onclick=()=>{bolumSec(1);start()};$('onc').onclick=()=>bolumSec(-1);$('snr').onclick=()=>bolumSec(1);$('resume').onclick=resume;$('pause').onclick=pause;$('vites').onclick=vites;$('home').onclick=()=>{G=null;show('title')};$('help').onclick=()=>show('help');$('helpOk').onclick=()=>show('title');$('snd').onclick=$('snd2').onclick=togSnd;
document.addEventListener('visibilitychange',()=>{if(mode==='play'){if(document.hidden)pause()}else if(mode==='over'){if(document.hidden)audio(false);else if(son)audio(true)}else if(mode!=='pause')audio(!document.hidden)});
// ---- kontroller: klavye, gamepad ve dokunmatik aynı kapıdan geçer
function act(k,down){
  if(mode!=='play'){if(!down||mode==='over'&&performance.now()-overT0<450)return;document.body.classList.add('pad');const b=btns();if(k==='up'||k==='down'){foc=(foc+(k==='down'?1:-1)+b.length)%b.length;mark()}else if(mode==='title'&&(k==='left'||k==='right'))bolumSec(k==='left'?-1:1);else if(k==='a')b[foc]?.click();else if(k==='start')mode==='pause'?resume():b[0]?.click();else if(k==='b'&&mode==='help')show('title');return}
  if(k==='left'||k==='right'){const d=k==='left'?-1:1;down?G.press(d):G.release(d)}else if(k==='down')G.soft=down;else if(!down)return;
  else if(k==='up')G.hard();else if(k==='b'||k==='y')G.rotate(1);else if(k==='a'||k==='x')G.rotate(-1);else if(k==='lt')G.rotate(2);else if(k==='rt')vites();else if(k==='lb'||k==='rb')G.doHold();else if(k==='start'||k==='back')pause()}
const KM={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'b',' ':'up',x:'b',z:'a',c:'lb',Shift:'lb',a:'lt',v:'rt',p:'start',Escape:'start'},key=e=>KM[e.key]||KM[e.key.toLowerCase?.()];
addEventListener('keydown',e=>{const k=key(e);if(e.metaKey||e.ctrlKey||e.altKey)return;if(mode!=='play'){if(e.key==='ArrowUp'||e.key==='ArrowDown'){act(e.key==='ArrowUp'?'up':'down',true);btns()[foc]?.focus();e.preventDefault()}else if(mode==='title'&&(k==='left'||k==='right')){act(k,true);e.preventDefault()}else if(k==='start'&&!e.repeat)act('start',true);return}if(!k)return;e.preventDefault();if(!e.repeat)act(k,true)});
addEventListener('keyup',e=>{const k=key(e);if(k&&mode==='play')act(k,false)});
const PM={0:'a',1:'b',2:'x',3:'y',4:'lb',5:'rb',6:'lt',7:'rt',8:'back',9:'start',12:'up',13:'down',14:'left',15:'right'};let prev={};
function pad(){if(window.Android)return;const gp=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!gp)return;const n={};for(const i in PM){const b=gp.buttons[i];n[PM[i]]=!!(b&&(b.pressed||b.value>.5))}
  const x=gp.axes[0]||0,y=gp.axes[1]||0,X=Math.abs(x),Yy=Math.abs(y);n.left||=x<-.5&&X>=Yy;n.right||=x>.5&&X>=Yy;n.down||=y>.6&&Yy>X;n.up||=y<-.85&&Yy>X*1.5;const old=prev;prev=n;for(const k in n)if(n[k]!==!!old[k])act(k,n[k])}
// Android kabuğunun köprüsü: gamepad tuşları ve telefonun geri tuşu
window.padKey=(name,down)=>act(name,!!down);
window.sysBack=()=>{if(mode==='play')pause();else if(mode==='pause')resume();else if(mode==='title'){try{window.Android?.exit()}catch{}}else{G=null;show('title')}};
let tp=null;
// Tarayıcı ses iznini parmak kalkınca verir; bu yüzden dokunuşun sonunda da denenir.
for(const e of['pointerdown','touchend','click'])addEventListener(e,()=>{if(eng&&eng.ctx.state!=='running'&&mode!=='pause'&&mode!=='over')audio(true)});
addEventListener('pointerdown',e=>{document.body.classList.remove('pad');if(mode!=='play'||e.target.closest('button'))return;if(tp){if(!tp.moved&&!tp.done&&performance.now()-tp.t0<250){tp.done=true;vites()}return}const n=performance.now();tp={id:e.pointerId,x0:e.clientX,y0:e.clientY,ax:e.clientX,ay:e.clientY,ly:e.clientY,lt:n,t0:n,vy:0}});
addEventListener('pointermove',e=>{if(!tp||e.pointerId!==tp.id||tp.done||mode!=='play')return;const n=performance.now(),dt=Math.max(1,n-tp.lt);tp.vy=tp.vy*.4+(e.clientY-tp.ly)/dt*.6;tp.ly=e.clientY;tp.lt=n;const dx=e.clientX-tp.x0,dy=e.clientY-tp.y0,X=Math.abs(dx),Yy=Math.abs(dy);if(X>9||Yy>9)tp.moved=true;
  if(tp.vy>.95&&dy>34&&Yy>X*1.4){tp.done=true;G.hard();return}if(tp.vy<-.8&&dy<-36&&Yy>X*1.4){tp.done=true;G.doHold();return}
  const st=Math.max(18,cell*.85);while(e.clientX-tp.ax>=st){tp.ax+=st;G.move(1)}while(tp.ax-e.clientX>=st){tp.ax-=st;G.move(-1)}
  if(tp.vy<.95)while(e.clientY-tp.ay>=cell){tp.ay+=cell;G.down(true)}if(e.clientY<tp.ay)tp.ay=e.clientY});
const up=e=>{if(!tp||e.pointerId!==tp.id)return;if(!tp.done&&!tp.moved&&performance.now()-tp.t0<320&&mode==='play')G.rotate(e.clientX>bdy.x+cell*5?1:-1);tp=null};addEventListener('pointerup',up);addEventListener('pointercancel',()=>tp=null);
addEventListener('contextmenu',e=>e.preventDefault());
// ---- zaman ekranı
const put=(el,s)=>{if(el.textContent!==s)el.textContent=s};
function hud(){const L=G.laps,A=L.all,cur=L.lines/Core.SECT|0,warm=L.phase==='warm',fly=L.phase==='fly',kal=Core.SECT-L.lines%Core.SECT,uyari=fly&&kal<=3&&L.kalan()>3&&L.sonraki()!==L.hiz();
  put($('lap'),warm?'Isınma':kisa(L.t));put($('sub'),L.bitti?'bitti':yazT>0?yazi:`${warm?Math.max(0,Core.WARM-L.warm):L.kalan()} satır kaldı`);
  secEl.forEach((o,i)=>{const live=fly&&i===cur,r=!live&&L.cur[i];const p=uyari&&cur===2&&i===0?1:0;const cls='sec num'+(live?' now':r?' '+r.c:'')+(uyari&&i===(cur+1)%3?' uyari':'')+(o.e.classList.contains('parla')?' parla':'');if(o.e.className!==cls)o.e.className=cls;const pi=p?B.pist[(L.n+1)%B.pist.length]:L.p;put(o.h,'›'.repeat(L.kad(Core.PIST[pi].hiz[i],pi)));put(o.t,live?kisa(L.t-L.secT):r?kisa(r.t):'')});
  put($('best'),fmt(rekor.t));put($('turK'),`Tur ${Math.min(B.tur,L.n+1)}/${B.tur}`);$('turK').hidden=!$('vites').hidden;
  const v=G.v,hz=G.vitesHazir(),b=$('vites');$('dol').style.transform=`scaleX(${v.on?G.vitesKalan():v.dol/Core.DOLU})`;$('dol').classList.toggle('hazir',hz||v.on);$('lap').classList.toggle('yarim',v.on&&v.t<v.sure);
  if(b.hidden===(hz||v.on))b.hidden=!b.hidden;put(b,v.on?`Bitir ${Math.max(1,Math.ceil((v.sure-v.t)/1000))}`:'Tam şarj')}
// ---- döngü
let last=0,cnt=0,acc=0,fps=0,zafer=0;
function step(ms){pad();if(mode!=='pause'){if(G?.over)kazaS+=ms/1000;if(son)bitS+=ms/1000;else bitS=0}eng?.giris(mode==='title'||mode==='help');if(mode==='over'&&!son&&kazaN){kazaT+=ms;put($('kN'),String(Math.round(kazaN*(1-(1-Math.min(1,kazaT/700))**3))))}if(mode==='play'&&G.over){if((kazaT+=ms)>=KAZA)kazaSon()}else if(mode==='play'){G.update(ms);vitesSon();vitesYuksel();vitesHaber(ms);yazT=Math.max(0,yazT-ms);if(son&&(bitT+=ms)>=BEKLE)sonuc()}else if(mode==='isik')isikAdim(ms);const g=G;if(g){const L=g.laps,n=L.phase==='warm'?L.warm-Core.WARM:L.n*Core.LAP+L.lines;if(n!==lastN){lastN=n;since=0}else if(mode==='play'&&!g.over)since+=ms*(g.v.on?2.6:1);
    if(son&&mode==='over')zafer+=ms/11000;else zafer=0;const goal=L.bitti?B.tur-.0005+zafer:(n+.85*(1-Math.exp(-since/2600)))/Core.LAP,k=r=>1-Math.exp(-ms/1000*r);pos+=(goal-pos)*k(L.bitti||g.v.on?6:2.4);fly+=((L.phase!=='warm'?1:0)-fly)*k(3);peak+=((L.phase==='fly'&&L.lines>=20?1:0)-peak)*k(.7);music()}
  }
let kalG=0;   // çerçevedeki geri sayım: süre uzayınca sıçramaz, akarak yükselir
function draw(ms){if(G&&mode==='over'){const r=$('overT').getBoundingClientRect();dnfYer={x:(r.left+r.width/2-bdy.x)/cell,y:20-(r.top+r.height/2-bdy.y)/cell,u:r.width/(son?18:17)/cell,h:son?6:3.5}}const kal=G?G.vitesKalan():0;kalG=kal>kalG&&kal<.999?kalG+(kal-kalG)*(1-Math.exp(-ms/90)):kal;S.draw(G||demo,ms/1000,{pos,fly,peak,beat:beat(last),kaza:G?.over?kazaS:-1,yer:dnfYer,ekran:mode==='over',bit:son&&G?bitS:-1,rek:son?.c==='mor',hiz:G&&mode!=='isik'?G.laps.kad():1,sure:kalG,hazir:mode==='play'&&!!G?.vitesHazir(),menu:!G||mode==='isik'});if(G)hud()}
function frame(now){const ms=Math.min(50,now-last||16);acc+=now-last;last=now;step(ms);draw(ms);if(++cnt===90){fps=Math.round(90000/acc);if(fps<50&&S.q>.45&&!document.hidden){S.q=Math.max(.45,S.q-.15);layout()}acc=cnt=0}requestAnimationFrame(frame)}
window.oyun={get G(){return G},get s(){return{fps,q:S.q,mode,pos,cell,N:S.N,hdr:S.hdr,ses:eng?.ctx.state,muzik:eng?.muzik||'',mz:eng?.durum}},step,draw,save,start,act,vites,bolumSec,get B(){return B}};
$('amac').textContent=AMAC;layout();show('title');requestAnimationFrame(n=>{last=n;frame(n)});
}}
