{
const $=i=>document.getElementById(i),KEY='kenet-t1-2',cv=$('c');
let store=null;try{store=JSON.parse(localStorage.getItem(KEY))}catch{}
const save=Object.assign({r:{},snd:true},store);const kayit=Core.PIST.map(p=>save.r[p.id]??=Core.blank());const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}};
const fmt=ms=>{if(ms==null)return'yok';const s=Math.round(ms)/1000,m=s/60|0;return m?m+':'+(s-m*60).toFixed(3).padStart(6,'0'):s.toFixed(3)},dlt=d=>d==null?'':(d<0?'−':'+')+(Math.abs(d)/1000).toFixed(3);
const NAME={mor:'Rekor',yesil:'Bugünkü en iyi',sari:'Rekora fark'};
let S;try{S=Scene(cv)}catch(e){console.error(e)}
if(!S){$('ovTitle').innerHTML='<div class="box" style="margin:20vh auto"><h2>Açılamadı</h2><p>Bu tarayıcı WebGL2 desteklemiyor. Başka bir tarayıcıda dene.</p></div>'}else main();
function main(){
let G=null,mode='title',cell=24,pos=0,fly=0,peak=0,since=0,lastN=0,done=[],demo=Core.Game();
// ---- yerleşim: oyun hep dikey sütun, tahta oranı sabit; geri kalan alan arka plan
$('secs').innerHTML=[1,2,3].map(i=>`<div class="sec num"><b>S${i} <i></i></b><span class="t"></span><span class="d"></span></div>`).join('');const secEl=[...$('secs').children].map(e=>({e,h:e.querySelector('i'),t:e.children[1],d:e.children[2]}));
let bdy={x:0,y:0};
function layout(){const r=$('safeIn').getBoundingClientRect(),TOP=122,BOT=50;cell=Math.max(8,Math.min((r.height-TOP-BOT-8)/20,r.width*.95/10));const bw=cell*10,w=Math.min(r.width-14,Math.max(bw,300)),x0=r.left+(r.width-bw)/2,free=Math.max(0,r.height-TOP-BOT-8-cell*20),y0=r.top+TOP+free*.45,lx=r.left+(r.width-w)/2;bdy={x:x0,y:y0};
  Object.assign($('top').style,{left:lx+'px',width:w+'px',top:y0-TOP+4+'px'});Object.assign($('bot').style,{left:lx+'px',width:w+'px',top:y0+cell*20+4+'px',height:BOT-4+'px'});Object.assign($('toast').style,{left:x0+'px',width:bw+'px',top:y0+cell*6+'px'});Object.assign($('hamle').style,{left:x0+'px',width:bw+'px',top:y0+cell*9.6+'px'});
  const yy=y0-TOP+44,u=Math.min(13,w/25);S.fit({x:x0,y:y0,cell},{hold:{x:lx+u*2.1,y:yy,u},next:[{x:lx+w-u*5.6,y:yy,u},{x:lx+w-u*1.3,y:yy-9,u:u*.54},{x:lx+w-u*1.3,y:yy+11,u:u*.54}]})}
new ResizeObserver(layout).observe(cv);
// ---- ses
let eng=null,mstage=-1,mpist=-1;
const running=()=>eng&&eng.ctx.state==='running'&&save.snd;
function audio(on){if(!on){eng?.ctx.suspend();return}if(!save.snd)return;
  try{if(!eng){eng=Ses(new(window.AudioContext||webkitAudioContext)());eng.load()}eng.ctx.resume().catch(()=>{})}catch(e){console.warn('Ses başlatılamadı',e)}}
// Hamle sesi beklemeden çalar; satır ve sektör sesleri müziğin adımına oturur.
function snd(k,arg,grid){if(running())eng.act[k](grid?eng.grid():eng.ctx.currentTime+.003,0,arg)}
function music(){if(!eng||!G||mode==='isik')return;const L=G.laps,h=L.hiz(),yari=L.phase!=='warm'&&L.lines%Core.SECT>=5?1:0,s=h>2?4:h>1?2+yari:yari;if(s!==mstage||L.p!==mpist){mstage=s;mpist=L.p;eng.setStage(Core.PIST[L.p].ses,s)}eng.tik()}
const beat=t=>{const p=(running()?eng.phase():null)??t/1000/(60/Core.PIST[G?.laps.p??0].bpm)%1;return Math.exp(-p*3.2)};
const buzz=p=>{try{if(navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(p)}catch{}};
// ---- ekranlar
let hamT;function hamle(s){const h=$('hamle');h.innerHTML=`<div>${s}</div>`;h.classList.add('on');clearTimeout(hamT);hamT=setTimeout(()=>h.classList.remove('on'),1100)}
const KAC=['','','ikili','üçlü','dörtlü'];
let toastT;function toast(main,sub='',c=''){$('toast').innerHTML=`<div class="num ${c}">${main}${sub?`<small>${sub}</small>`:''}</div>`;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),c?1900:1300)}
const OV={title:'ovTitle',help:'ovHelp',pause:'ovPause',over:'ovOver'};let foc=0;
const btns=()=>OV[mode]?[...$(OV[mode]).querySelectorAll('button')]:[],mark=()=>btns().forEach((b,i)=>b.classList.toggle('f',i===foc));
let kapiT=0,isikT=0,isikN=0,isikSon=0;const isik=n=>[...$('isik').children].forEach((e,i)=>e.classList.toggle('y',i<n));
function show(m){const T=$('ovTitle'),ac=m==='title'||m==='isik';mode=m;foc=0;for(const k in OV)if(k!=='title')$(OV[k]).hidden=k!==m;clearTimeout(kapiT);T.inert=m!=='title';T.classList.toggle('git',m==='isik'||m==='play');if(ac){T.classList.remove('bit');T.hidden=false;if(m==='title')isik(3)}else if(!T.hidden){T.classList.add('bit');kapiT=setTimeout(()=>{T.hidden=true},m==='play'?180:0)}const hud=!ac&&m!=='help';$('top').hidden=$('bot').hidden=!hud;$('pause').hidden=m!=='play';if(G){G.soft=false;G.held=0}tp=null;if(m!=='play'){$('hamle').classList.remove('on');clearTimeout(toastT);$('toast').classList.remove('on')}if(m==='title')audio(true);if(m==='title')$('recs').innerHTML=kayit.some(a=>a.lap!=null)?kayit.map((a,i)=>`<span>Pist ${i+1} <b>${fmt(a.lap)}</b></span>`).join(''):'';mark()}
const recs=(el,a,p)=>{el.innerHTML=a.s.some(v=>v!=null)?[[`Pist ${p+1} en iyi tur`,fmt(a.lap)],...a.s.map((v,i)=>['Sektör '+(i+1),fmt(v)]),['İdeal tur',fmt(a.s.every(v=>v!=null)?a.s.reduce((x,y)=>x+y):null)]].map(([k,v])=>`<tr><td>${k}</td><td class="num">${v}</td></tr>`).join(''):''};
function emit(e,d){
  S.on[e]?.(G,d);
  if(e==='move'&&!d.auto)snd('move',d.d);else if(e==='rot')snd('rot');else if(e==='hold')snd('rot');
  else if(e==='drop'){snd('drop');buzz(10)}
  else if(e==='clear'){snd('clear',d.n,true);buzz(d.n===4?[25,35,45]:22)}
  else if(e==='hamle'){const a=[d.b2b?'Arka arkaya':'',d.ts?(d.ts<2?'Mini T-spin ':'T-spin ')+KAC[d.n]:d.n===4?'Dörtlü':'',d.kombo>1?'Kombo '+d.kombo:'',d.tam?'Tam temizlik':''].map(s=>s.trim()).filter(Boolean);if(a.length)hamle(a.join('<br>'));if(d.ts||d.n===4||d.tam)snd('hamle',d.tam||d.b2b||d.ts>1?2:1,true)}
  else if(e==='birik'){hamle(d.top+' satır');snd('birik',d.top,true);buzz(18)}
  else if(e==='vites'){eng?.bogu(d.on);if(d.on){snd('bosAc');toast('Boş vites','Süre yarı hızda');buzz([15,30,15])}else{snd('bosKapat',d.n,true);if(d.n)hamle(d.n+' satır birden');buzz(d.n?[30,30,70]:15)}}
  else if(e==='go'){toast('Süre başladı');snd('go',0,true);since=0}
  else if(e==='sector'){toast(`S${d.i+1} ${fmt(d.t)}`,d.c==='bos'?'Boş vitesli, rekora girmez':d.d==null?'İlk zaman':`${NAME[d.c]} ${dlt(d.d)}`,d.c);if(d.c==='mor'&&d.d!=null)snd('sector',d.c,true);persist()}
  else if(e==='lap'){turSonu=true;snd('gecis');done.push(d);setTimeout(()=>mode==='play'&&toast(`Tur ${fmt(d.t)}`,d.d==null?'İlk tur':`${NAME[d.c]} ${dlt(d.d)}`,d.c),1500);buzz([30,40,60]);persist()}
  else if(e==='hiz'){if(d!==hizSon&&!turSonu)snd('hiz',d-hizSon,true);turSonu=false;hizSon=d}
  else if(e==='over'){audio(false);buzz([40,60,90]);const l=G.laps;$('overT').textContent='Kaza';$('overP').textContent=done.length?`${done.length} tur tamamladın. En hızlısı ${fmt(Math.min(...done.map(d=>d.t)))}.`:l.phase==='warm'?'Isınma turunda yığın tepeye ulaştı.':`Turun ${l.lines}. satırında yığın tepeye ulaştı.`;recs($('overRecs'),l.all,l.p);show('over')}
}
let hizSon=1,turSonu=false;const ses=kayit.map(Core.bugun);
function start(){done=[];clearTimeout(toastT);$('toast').classList.remove('on');G=Core.Game({all:kayit,emit});G.laps.sesler=ses;hizSon=1;turSonu=false;S.reset();pos=-Core.WARM/Core.LAP;fly=peak=since=lastN=0;mstage=-1;eng?.dur();isikT=isikN=0;isikSon=5*ISIK+350+Math.random()*550;isik(0);show('isik');audio(true)}
// Start ışıkları: beşi sırayla yanar, kısa ve belirsiz bir bekleyişten sonra hepsi söner ve oyun başlar.
const ISIK=260;function isikAdim(ms){isikT+=ms;const n=Math.min(5,isikT/ISIK|0);if(n!==isikN){isikN=n;isik(n);snd('isik',n);buzz(12)}if(isikT>=isikSon){isik(0);show('play');snd('basla');buzz(30);G.start();if(document.hidden)pause()}}
// Boş vites: aynı tuş açar ve erken bitirir. Süre dolunca bitiş, müziğin ölçü başını bekler.
let vitesT=0,vitesK=1e9;
function vitesSon(){if(!G.v.on||G.v.t<G.v.sure)return;const k=running()?eng.kalan():0;if(k<30||k>vitesK)G.vitesKapat();vitesK=k}
function vites(){if(mode!=='play'||!G)return;const n=performance.now();if(G.v.on){if(n-vitesT>600)G.vitesKapat()}else if(G.vitesHazir()){vitesT=n;vitesK=1e9;G.vitesAc(3000)}else snd('donemez')}
const pause=()=>{if(mode==='play'){show('pause');audio(false)}},resume=()=>{show('play');audio(true)};
const sndUI=()=>{$('snd2').textContent='Ses: '+(save.snd?'açık':'kapalı');$('snd').classList.toggle('kapali',!save.snd);$('snd').setAttribute('aria-label',save.snd?'Sesi kapat':'Sesi aç')};const togSnd=()=>{save.snd=!save.snd;persist();sndUI();if(!save.snd)audio(false);else if(mode==='title'||mode==='help')audio(true)};sndUI();
$('start').onclick=$('again').onclick=$('retry').onclick=start;$('resume').onclick=resume;$('pause').onclick=pause;$('vites').onclick=vites;$('home').onclick=()=>{G=null;show('title')};$('help').onclick=()=>show('help');$('helpOk').onclick=()=>show('title');$('snd').onclick=$('snd2').onclick=togSnd;
document.addEventListener('visibilitychange',()=>{if(mode==='play'){if(document.hidden)pause()}else if(mode!=='pause'&&mode!=='over')audio(!document.hidden)});
// ---- kontroller: klavye, gamepad ve dokunmatik aynı kapıdan geçer
function act(k,down){
  if(mode!=='play'){if(!down)return;document.body.classList.add('pad');const b=btns();if(k==='up'||k==='down'){foc=(foc+(k==='down'?1:-1)+b.length)%b.length;mark()}else if(k==='a')b[foc]?.click();else if(k==='start')mode==='pause'?resume():b[0]?.click();else if(k==='b'&&mode==='help')show('title');return}
  if(k==='left'||k==='right'){const d=k==='left'?-1:1;down?G.press(d):G.release(d)}else if(k==='down')G.soft=down;else if(!down)return;
  else if(k==='up')G.hard();else if(k==='b'||k==='y')G.rotate(1);else if(k==='a'||k==='x')G.rotate(-1);else if(k==='lt')G.rotate(2);else if(k==='rt')vites();else if(k==='lb'||k==='rb')G.doHold();else if(k==='start'||k==='back')pause()}
const KM={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'b',' ':'up',x:'b',z:'a',c:'lb',Shift:'lb',a:'lt',v:'rt',p:'start',Escape:'start'},key=e=>KM[e.key]||KM[e.key.toLowerCase?.()];
addEventListener('keydown',e=>{const k=key(e);if(e.metaKey||e.ctrlKey||e.altKey)return;if(mode!=='play'){if(e.key==='ArrowUp'||e.key==='ArrowDown'){act(e.key==='ArrowUp'?'up':'down',true);btns()[foc]?.focus();e.preventDefault()}else if(k==='start'&&!e.repeat)act('start',true);return}if(!k)return;e.preventDefault();if(!e.repeat)act(k,true)});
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
const HIZ=['','yavaş','hızlı','çok hızlı'],kad=h=>Math.min(3,h);const put=(el,s)=>{if(el.textContent!==s)el.textContent=s};
function hud(){const L=G.laps,A=L.all,cur=L.lines/Core.SECT|0,warm=L.phase==='warm',kal=Core.SECT-L.lines%Core.SECT,son=L.sonraki();
  $('sub').classList.toggle('uyari',!warm&&kal<=3&&son!==L.hiz());put($('lap'),warm?'Isınma':fmt(L.lapTime()));put($('sub'),warm?`${Math.max(0,Core.WARM-L.warm)} satır kaldı`:kal<=3&&son!==L.hiz()?`${kal} satır sonra ${HIZ[kad(son)]}`:`Pist ${L.p+1}, ${kal} satır`);
  secEl.forEach((o,i)=>{const live=!warm&&i===cur,r=!live&&L.cur[i];const cls='sec num'+(live?' now':r?' '+r.c:'');if(o.e.className!==cls)o.e.className=cls;put(o.h,'›'.repeat(kad(Core.PIST[L.p].hiz[i])));put(o.t,live?fmt(L.t-L.secT):r?fmt(r.t):A.s[i]==null?'':fmt(A.s[i]));put(o.d,live?(L.isaret?'boş vites':L.split.length?dlt(L.delta):''):r?r.c==='bos'?'boş vites':dlt(r.d)||'ilk zaman':A.s[i]==null?'':'rekor')});
  put($('best'),fmt(A.lap));put($('ideal'),fmt(L.ideal()));
  const v=G.v,hz=G.vitesHazir(),b=$('vites');$('dol').style.transform=`scaleX(${v.on?Math.max(0,1-v.t/v.sure):v.dol/Core.DOLU})`;$('dol').classList.toggle('hazir',hz||v.on);$('lap').classList.toggle('yarim',v.on&&v.t<v.sure);
  if(b.hidden===(hz||v.on)){b.hidden=!b.hidden;$('idealK').hidden=!b.hidden;if(hz)hamle('Boş vites hazır')}put(b,v.on?`Bitir ${Math.max(1,Math.ceil((v.sure-v.t)/1000))}`:'Boş vites')}
// ---- döngü
let last=0,cnt=0,acc=0,fps=0;
function step(ms){pad();eng?.giris(mode==='title'||mode==='help');if(mode==='play'){G.update(ms);vitesSon()}else if(mode==='isik')isikAdim(ms);const g=G;if(g){const L=g.laps,n=L.phase==='warm'?L.warm-Core.WARM:L.n*Core.LAP+L.lines;if(n!==lastN){lastN=n;since=0}else if(mode==='play')since+=ms;
    const goal=(n+.85*(1-Math.exp(-since/2600)))/Core.LAP,k=r=>1-Math.exp(-ms/1000*r);pos+=(goal-pos)*k(2.4);fly+=((L.phase==='fly'?1:0)-fly)*k(3);peak+=((L.phase==='fly'&&L.lines>=20?1:0)-peak)*k(.7);music()}
  }
function draw(ms){S.draw(G||demo,ms/1000,{pos,fly,peak,beat:beat(last),dead:mode==='over',menu:!G||mode==='isik'});if(G)hud()}
function frame(now){const ms=Math.min(50,now-last||16);acc+=now-last;last=now;step(ms);draw(ms);if(++cnt===90){fps=Math.round(90000/acc);if(fps<50&&S.q>.45&&!document.hidden){S.q=Math.max(.45,S.q-.15);layout()}acc=cnt=0}requestAnimationFrame(frame)}
window.oyun={get G(){return G},get s(){return{fps,q:S.q,mode,pos,cell,N:S.N,hdr:S.hdr,ses:eng?.ctx.state,muzik:eng?.muzik||'',mz:eng?.durum}},step,draw,save,start,act,vites};
layout();show('title');requestAnimationFrame(n=>{last=n;frame(n)});
}}
