{
const $=i=>document.getElementById(i),KEY='kenet-sahil-1',cv=$('c');
let store=null;try{store=JSON.parse(localStorage.getItem(KEY))}catch{}
const save=Object.assign({all:Core.blank(),snd:true},store),persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}};
const fmt=ms=>{if(ms==null)return'yok';const s=Math.round(ms)/1000,m=s/60|0;return m?m+':'+(s-m*60).toFixed(3).padStart(6,'0'):s.toFixed(3)},dlt=d=>d==null?'':(d<0?'−':'+')+(Math.abs(d)/1000).toFixed(3);
const RGB={mor:[.72,.22,1,1],yesil:[.10,1,.42,1],sari:[1,.78,.14,1]},NAME={mor:'Rekor',yesil:'Bugünkü en iyi',sari:'Rekora fark'};
let S;try{S=Scene(cv)}catch(e){console.error(e)}
if(!S){$('ovTitle').innerHTML='<div class="box" style="margin:20vh auto"><h2>Açılamadı</h2><p>Bu tarayıcı WebGL2 desteklemiyor. Başka bir tarayıcıda dene.</p></div>'}else main();
function main(){
let G=null,mode='title',cell=24,pos=0,fly=0,peak=0,since=0,lastN=0,done=[],demo=Core.Game();
// ---- yerleşim: oyun hep dikey sütun, tahta oranı sabit; geri kalan alan arka plan
$('secs').innerHTML=[1,2,3].map(i=>`<div class="sec num"><b>S${i}</b><span class="t"></span><span class="d"></span></div>`).join('');const secEl=[...$('secs').children].map(e=>({e,t:e.children[1],d:e.children[2]}));
let bdy={x:0,y:0};
function layout(){const r=$('safeIn').getBoundingClientRect(),TOP=122,BOT=50;cell=Math.max(8,Math.min((r.height-TOP-BOT-8)/20,r.width*.95/10));const bw=cell*10,w=Math.min(r.width-14,Math.max(bw,300)),x0=r.left+(r.width-bw)/2,free=Math.max(0,r.height-TOP-BOT-8-cell*20),y0=r.top+TOP+free*.45,lx=r.left+(r.width-w)/2;bdy={x:x0,y:y0};
  Object.assign($('top').style,{left:lx+'px',width:w+'px',top:y0-TOP+4+'px'});Object.assign($('bot').style,{left:lx+'px',width:w+'px',top:y0+cell*20+4+'px',height:BOT-4+'px'});Object.assign($('toast').style,{left:x0+'px',width:bw+'px',top:y0+cell*2.2+'px'});
  const yy=y0-TOP+44,u=Math.min(15,w/22);S.fit({x:x0,y:y0,cell},{hold:{x:lx+u*2.1,y:yy,u},next:[{x:lx+w-u*5.6,y:yy,u},{x:lx+w-u*1.3,y:yy-9,u:u*.54},{x:lx+w-u*1.3,y:yy+11,u:u*.54}]})}
// Giriş ekranının üç bandı: sınırlar u birimli basamaklarla iç içe geçer.
const kenet=()=>{const W=innerWidth,H=innerHeight,u=Math.round(Math.min(W/6,H/9.6)),x=Math.round((W-6*u)/2),y1=Math.round(H*.5),y2=Math.round(H*.77),e=$('ovTitle').style,X=n=>n===6&&x<4?W:x+n*u;
  const c1=[[0,y1],[X(4),y1],[X(4),y1+u],[X(5),y1+u],[X(5),y1-u],[X(6),y1-u],[X(6),y1],[W,y1]],c2=[[0,y2],[X(3),y2],[X(3),y2+u],[X(4),y2+u],[X(4),y2],[X(5),y2],[X(5),y2-u],[X(6),y2-u],[X(6),y2],[W,y2]];
  const yol=(id,p)=>{$(id).style.clipPath='polygon('+p.map(a=>a.map(v=>v+'px').join(' ')).join(',')+')'},kay=(p,d)=>p.map(([a,b])=>[a,b+d]);
  yol('b1',[[0,0],...c1,[W,0]]);yol('b2',[...kay(c1,-2),...kay(c2,2).reverse()]);yol('start',[...c2,[W,H],[0,H]]);
  e.setProperty('--u',u+'px');e.setProperty('--x',x+Math.round(u*.42)+'px');e.setProperty('--y1',y1+'px');e.setProperty('--y2',y2+'px')};
new ResizeObserver(()=>{layout();kenet()}).observe(cv);
// ---- ses
let eng=null,mstage=-1;
const running=()=>eng&&eng.ctx.state==='running'&&save.snd;
function audio(on){if(!on){eng?.ctx.suspend();return}if(!save.snd)return;
  try{if(!eng){eng=Ses(new(window.AudioContext||webkitAudioContext)());eng.load()}eng.ctx.resume().catch(()=>{})}catch(e){console.warn('Ses başlatılamadı',e)}}
// Hamle sesi beklemeden çalar; satır ve sektör sesleri müziğin adımına oturur.
function snd(k,arg,grid){if(running())eng.act[k](grid?eng.grid():eng.ctx.currentTime+.003,0,arg)}
function music(){if(!eng||!G)return;const L=G.laps;let s=L.phase==='warm'?0:L.lines<5?1:L.lines<10?2:L.lines<20?3:4;if(L.n&&s<2)s=2;if(s!==mstage){mstage=s;eng.setStage(s)}}
const beat=t=>{const p=(running()?eng.phase():null)??t/1000/(60/MUZ.bpm)%1;return Math.exp(-p*3.2)};
const buzz=p=>{try{if(navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(p)}catch{}};
// ---- ekranlar
let toastT;function toast(main,sub='',c=''){$('toast').innerHTML=`<div class="num ${c}">${main}${sub?`<small>${sub}</small>`:''}</div>`;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),c?1900:1300)}
const OV={title:'ovTitle',help:'ovHelp',pause:'ovPause',over:'ovOver'};let foc=0;
const btns=()=>OV[mode]?[...$(OV[mode]).querySelectorAll('button')]:[],mark=()=>btns().forEach((b,i)=>b.classList.toggle('f',i===foc));
let kapiT=0;
function show(m){const once=mode,T=$('ovTitle');mode=m;foc=0;for(const k in OV)if(k!=='title')$(OV[k]).hidden=k!==m;clearTimeout(kapiT);T.inert=m!=='title';if(m==='title'||m==='help'){if(T.hidden){T.classList.add('ac');T.hidden=false}kapiT=setTimeout(()=>T.classList.remove('ac'),40)}else if(!T.hidden){T.classList.add('ac');kapiT=setTimeout(()=>{T.hidden=true},once==='title'?520:0)}const hud=m!=='title'&&m!=='help';$('top').hidden=$('bot').hidden=!hud;$('pause').hidden=m!=='play';if(G){G.soft=false;G.held=0}tp=null;if(m!=='play'){clearTimeout(toastT);$('toast').classList.remove('on')}if(m==='title'){const a=save.all;$('recs').innerHTML=a.lap==null?'':`En iyi tur <b>${fmt(a.lap)}</b>`}mark()}
const recs=el=>{const a=save.all;el.innerHTML=a.s.some(v=>v!=null)?[['En iyi tur',fmt(a.lap)],...a.s.map((v,i)=>['Sektör '+(i+1),fmt(v)]),['İdeal tur',fmt(a.s.every(v=>v!=null)?a.s.reduce((x,y)=>x+y):null)]].map(([k,v])=>`<tr><td>${k}</td><td class="num">${v}</td></tr>`).join(''):''};
function emit(e,d){
  S.on[e]?.(G,d);
  if(e==='move'&&!d.auto)snd('move',d.d);else if(e==='rot')snd('rot');else if(e==='hold')snd('rot');
  else if(e==='drop'){snd('drop');buzz(10)}
  else if(e==='clear'){snd('clear',d.n,true);buzz(d.n===4?[25,35,45]:22)}
  else if(e==='go'){toast('Süre başladı');snd('go',0,true);since=0}
  else if(e==='sector'){toast(`S${d.i+1} ${fmt(d.t)}`,d.d==null?'İlk zaman':`${NAME[d.c]} ${dlt(d.d)}`,d.c);snd('sector',d.c,true);persist()}
  else if(e==='lap'){done.push(d);setTimeout(()=>mode==='play'&&toast(`Tur ${fmt(d.t)}`,d.d==null?'İlk tur':`${NAME[d.c]} ${dlt(d.d)}`,d.c),1500);buzz([30,40,60]);persist()}
  else if(e==='over'){audio(false);buzz([40,60,90]);const l=G.laps;$('overT').textContent='Kaza';$('overP').textContent=done.length?`${done.length} tur tamamladın. Bugünkü en iyi turun ${fmt(l.ses.lap)}.`:l.phase==='warm'?'Isınma turunda yığın tepeye ulaştı.':`Turun ${l.lines}. satırında yığın tepeye ulaştı.`;recs($('overRecs'));show('over')}
}
let ses={s:[null,null,null],lap:null};
function start(){done=[];clearTimeout(toastT);$('toast').classList.remove('on');G=Core.Game({all:save.all,emit});G.laps.ses=ses;S.reset();pos=-Core.WARM/Core.LAP;fly=peak=since=lastN=0;mstage=-1;show('play');audio(true);G.start()}
const pause=()=>{if(mode==='play'){show('pause');audio(false)}},resume=()=>{show('play');audio(true)};
const sndUI=()=>{$('snd').textContent=$('snd2').textContent='Ses: '+(save.snd?'açık':'kapalı')};const togSnd=()=>{save.snd=!save.snd;persist();sndUI();if(!save.snd)audio(false)};sndUI();
$('start').onclick=$('again').onclick=$('retry').onclick=start;$('resume').onclick=resume;$('pause').onclick=pause;$('home').onclick=()=>{G=null;show('title')};$('help').onclick=()=>show('help');$('helpOk').onclick=()=>show('title');$('snd').onclick=$('snd2').onclick=togSnd;
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
// ---- kontroller: klavye, gamepad ve dokunmatik aynı kapıdan geçer
function act(k,down){
  if(mode!=='play'){if(!down)return;document.body.classList.add('pad');const b=btns();if(k==='up'||k==='down'){foc=(foc+(k==='down'?1:-1)+b.length)%b.length;mark()}else if(k==='a')b[foc]?.click();else if(k==='start')mode==='pause'?resume():b[0]?.click();else if(k==='b'&&mode==='help')show('title');return}
  if(k==='left'||k==='right'){const d=k==='left'?-1:1;down?G.press(d):G.release(d)}else if(k==='down')G.soft=down;else if(!down)return;
  else if(k==='up')G.hard();else if(k==='b'||k==='y')G.rotate(1);else if(k==='a'||k==='x')G.rotate(-1);else if(k==='lb'||k==='rb'||k==='lt'||k==='rt')G.doHold();else if(k==='start'||k==='back')pause()}
const KM={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'b',' ':'up',x:'b',z:'a',c:'lb',Shift:'lb',p:'start',Escape:'start'},key=e=>KM[e.key]||KM[e.key.toLowerCase?.()];
addEventListener('keydown',e=>{const k=key(e);if(e.metaKey||e.ctrlKey||e.altKey)return;if(mode!=='play'){if(e.key==='ArrowUp'||e.key==='ArrowDown'){act(e.key==='ArrowUp'?'up':'down',true);btns()[foc]?.focus();e.preventDefault()}else if(k==='start'&&!e.repeat)act('start',true);return}if(!k)return;e.preventDefault();if(!e.repeat)act(k,true)});
addEventListener('keyup',e=>{const k=key(e);if(k&&mode==='play')act(k,false)});
const PM={0:'a',1:'b',2:'x',3:'y',4:'lb',5:'rb',6:'lt',7:'rt',8:'back',9:'start',12:'up',13:'down',14:'left',15:'right'};let prev={};
function pad(){if(window.Android)return;const gp=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!gp)return;const n={};for(const i in PM){const b=gp.buttons[i];n[PM[i]]=!!(b&&(b.pressed||b.value>.5))}
  const x=gp.axes[0]||0,y=gp.axes[1]||0,X=Math.abs(x),Yy=Math.abs(y);n.left||=x<-.5&&X>=Yy;n.right||=x>.5&&X>=Yy;n.down||=y>.6&&Yy>X;n.up||=y<-.85&&Yy>X*1.5;const old=prev;prev=n;for(const k in n)if(n[k]!==!!old[k])act(k,n[k])}
// Android kabuğunun köprüsü: gamepad tuşları ve telefonun geri tuşu
window.padKey=(name,down)=>act(name,!!down);
window.sysBack=()=>{if(mode==='play')pause();else if(mode==='pause')resume();else if(mode==='title'){try{window.Android?.exit()}catch{}}else{G=null;show('title')}};
let tp=null;
addEventListener('pointerdown',e=>{if(eng&&eng.ctx.state!=='running'&&mode==='play')audio(true);document.body.classList.remove('pad');if(mode!=='play'||e.target.closest('button')||tp)return;const n=performance.now();tp={id:e.pointerId,x0:e.clientX,y0:e.clientY,ax:e.clientX,ay:e.clientY,ly:e.clientY,lt:n,t0:n,vy:0}});
addEventListener('pointermove',e=>{if(!tp||e.pointerId!==tp.id||tp.done||mode!=='play')return;const n=performance.now(),dt=Math.max(1,n-tp.lt);tp.vy=tp.vy*.4+(e.clientY-tp.ly)/dt*.6;tp.ly=e.clientY;tp.lt=n;const dx=e.clientX-tp.x0,dy=e.clientY-tp.y0,X=Math.abs(dx),Yy=Math.abs(dy);if(X>9||Yy>9)tp.moved=true;
  if(tp.vy>.95&&dy>34&&Yy>X*1.4){tp.done=true;G.hard();return}if(tp.vy<-.8&&dy<-36&&Yy>X*1.4){tp.done=true;G.doHold();return}
  const st=Math.max(18,cell*.85);while(e.clientX-tp.ax>=st){tp.ax+=st;G.move(1)}while(tp.ax-e.clientX>=st){tp.ax-=st;G.move(-1)}
  if(tp.vy<.95)while(e.clientY-tp.ay>=cell){tp.ay+=cell;G.down(true)}if(e.clientY<tp.ay)tp.ay=e.clientY});
const up=e=>{if(!tp||e.pointerId!==tp.id)return;if(!tp.done&&!tp.moved&&performance.now()-tp.t0<320&&mode==='play')G.rotate(e.clientX>bdy.x+cell*5?1:-1);tp=null};addEventListener('pointerup',up);addEventListener('pointercancel',()=>tp=null);
addEventListener('contextmenu',e=>e.preventDefault());
// ---- zaman ekranı
const put=(el,s)=>{if(el.textContent!==s)el.textContent=s};
function hud(){const L=G.laps,cur=L.lines/Core.SECT|0,warm=L.phase==='warm';
  put($('lap'),warm?'Isınma':fmt(L.lapTime()));put($('sub'),warm?`${Math.max(0,Core.WARM-L.warm)} satır kaldı`:`Tur ${L.n+1}, ${Core.SECT-L.lines%Core.SECT} satır`);
  secEl.forEach((o,i)=>{const live=!warm&&i===cur,r=!live&&L.cur[i];const cls='sec num'+(live?' now':r?' '+r.c:'');if(o.e.className!==cls)o.e.className=cls;put(o.t,live?fmt(L.t-L.secT):r?fmt(r.t):save.all.s[i]==null?'':fmt(save.all.s[i]));put(o.d,live?(L.split.length?dlt(L.delta):''):r?dlt(r.d)||'ilk zaman':save.all.s[i]==null?'':'rekor')});
  put($('best'),fmt(save.all.lap));put($('ideal'),fmt(L.ideal()))}
// ---- döngü
let last=0,cnt=0,acc=0,fps=0;
function step(ms){pad();if(mode==='play')G.update(ms);const g=G;if(g){const L=g.laps,n=L.phase==='warm'?L.warm-Core.WARM:L.n*Core.LAP+L.lines;if(n!==lastN){lastN=n;since=0}else if(mode==='play')since+=ms;
    const goal=(n+.85*(1-Math.exp(-since/2600)))/Core.LAP,k=r=>1-Math.exp(-ms/1000*r);pos+=(goal-pos)*k(2.4);fly+=((L.phase==='fly'?1:0)-fly)*k(3);peak+=((L.phase==='fly'&&L.lines>=20?1:0)-peak)*k(.7);music()}
  else{pos+=ms/13000;fly=1;peak=0}}
function draw(ms){const L=G?.laps;S.draw(G||demo,ms/1000,{pos,fly,peak,beat:beat(last),dead:mode==='over',menu:!G,sec:!G?[RGB.mor,RGB.yesil,RGB.sari]:[0,1,2].map(i=>{const c=L?.cur[i];return c&&(L.lines===0||i<(L.lines/Core.SECT|0))?RGB[c.c]:[0,0,0,0]})});if(G)hud()}
function frame(now){const ms=Math.min(50,now-last||16);acc+=now-last;last=now;step(ms);draw(ms);if(++cnt===90){fps=Math.round(90000/acc);if(fps<50&&S.q>.45&&!document.hidden){S.q=Math.max(.45,S.q-.15);layout()}acc=cnt=0}requestAnimationFrame(frame)}
window.oyun={get G(){return G},get s(){return{fps,q:S.q,mode,pos,cell,N:S.N,hdr:S.hdr,ses:eng?.ctx.state}},step,draw,save,start,act};
layout();kenet();$('ovTitle').hidden=true;show('title');document.fonts?.ready.then(()=>layout);requestAnimationFrame(n=>{last=n;frame(n)});
}}
