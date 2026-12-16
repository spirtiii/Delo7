/* ================= HORROR v11: stream feed, living chat, new road scares, fullscreen, iPad zoom guard ================= */
/* ---------- iPad / iPhone: no double-tap or pinch zoom ---------- */
{let lastT=0,lastX=0,lastY=0;
 const stop=e=>{e.preventDefault()};
 document.addEventListener('gesturestart',stop,{passive:false});document.addEventListener('gesturechange',stop,{passive:false});document.addEventListener('gestureend',stop,{passive:false});
 document.addEventListener('dblclick',stop,{passive:false});
 document.addEventListener('touchmove',e=>{if(e.touches.length>1||(e.scale&&e.scale!==1))e.preventDefault()},{passive:false});
 document.addEventListener('touchend',e=>{const t=e.changedTouches[0],n=performance.now();if(!t)return;
  const quick=n-lastT<380&&Math.hypot(t.clientX-lastX,t.clientY-lastY)<40;lastT=n;lastX=t.clientX;lastY=t.clientY;
  if(!quick||e.target.closest('input,textarea,select'))return;e.preventDefault();
  // the browser drops the click of a cancelled tap: deliver it so buttons still answer a fast second tap
  const b=e.target.closest('button,.btn,[role=button]');if(b&&!b.disabled)b.click()},{passive:false})}
/* ---------- fullscreen ---------- */
const FS={el:document.documentElement,get ok(){return!!(this.el.requestFullscreen||this.el.webkitRequestFullscreen)},get on(){return!!(document.fullscreenElement||document.webkitFullscreenElement)}};
function fsSet(on){try{if(on&&!FS.on){const r=FS.el.requestFullscreen?FS.el.requestFullscreen({navigationUI:'hide'}):FS.el.webkitRequestFullscreen();if(r&&r.catch)r.catch(()=>{});
   try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}
  else if(!on&&FS.on){const x=document.exitFullscreen||document.webkitExitFullscreen;if(x){const r=x.call(document);if(r&&r.catch)r.catch(()=>{})}}}catch(e){}}
function fsUI(){for(const id of['fsBtn','tFs']){const b=$('#'+id);if(b)b.style.display=FS.ok?'':'none'}const n=$('#fsNote');if(n&&!FS.ok)n.textContent='Этот браузер не умеет полный экран для страниц. На iPhone: «Поделиться» → «На экран «Домой»», и игра откроется без панелей Safari.'}
for(const id of['fsBtn','tFs'])$('#'+id).addEventListener('click',e=>{e.stopPropagation();fsSet(!FS.on);A.click&&A.on&&A.click()});
$('#start').addEventListener('click',()=>{if(QS.fs)fsSet(true)});
for(const ev of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{setTimeout(resize,60);if(!FS.on&&state=='play')pauseGame()});
fsUI();
/* ---------- stream: camera feed drawn live + chat that escalates, never repeats, and reacts ---------- */
const SC={mode:null,t:0,ct:1,v:312,vt:0,bag:{},ev:null,fig:0,behind:0,feet:0,flash:0,flick:0,spam:0,don:0,red:0,typ:0,typU:'',typM:'',ftT:0,pend:[]};
const scC=$('#scam'),scG=scC.getContext('2d'),svcEl=()=>$('#svc');
const DEVN=(/iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1))?'айпада':/iPhone/.test(navigator.userAgent)?'айфона':/Android/.test(navigator.userAgent)?'телефона':'компа';
const hhmmNow=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
NICK.push('sonya_spit','dimon_krd','tihiy_chas','lera_ne_lera','pyotr1987','snegovik','nochnoi_dozor','kira_k','zavodskaya13');
const SCL={
 ride:[['ЛЕГЕНДА','привет из Казани','дэн го в подвал','шапка топ','кто водила','5 утра а я тут','скинул ссылку бате','ДЭН ТЫ БЕССМЕРТНЫЙ','почему так тихо в машине'],
  ['почему в машине иней','водила не моргает','у водилы руки синие','в зеркале кто-то есть','ЭТО ЖЁЛТОЕ ТАКСИ ИЗ ЛЕГЕНДЫ??','дэн, переднее сиденье пустое','руль сам крутится, я не шучу','отмотайте на 2:14','он не дышит. пар изо рта только у тебя',()=>'в зрителях '+SC.v+' человек и ещё один, которого нет в списке'],
  ['не смотрите на заднее сиденье','кто это сидит рядом с тобой','у меня тоже сейчас иней на окне','дэн выйди из машины','ВЫЙДИ ИЗ МАШИНЫ','водила улыбается в зеркале','у него нет лица',()=>'у меня '+hhmmNow()+' и кто-то стучит в окно. я на девятом этаже',()=>'кто смотрит с '+DEVN+' — выключи свет. он видит экраны']],
 inside:[['ВХОД','свети левее','фу, даже через экран воняет','пар изо рта, реально холодно','дэн ты бессмертный','где звук'],
  ['ЧТО ЭТО','там кто-то стоит','в конце коридора','почему он не двигается','СТРИМ ЛАГАЕТ?','у него нет лица','он ближе. отмотайте — он ближе','это манекен. это же манекен?'],
  ['ДЭН СЗАДИ','ДЭН','ДЭН ОТВЕТЬ','НЕ ОБОРАЧИВАЙСЯ','БЕГИ','я закрыл вкладку а звук всё равно идёт','у меня в комнате стало холодно',()=>'он посмотрел в камеру. он смотрит на тех, кто с '+DEVN]],
 phone:[['ты взял телефон','кто это держит камеру?','это водила','почему камера смотрит НА водилу'],
  ['ОН ЗА ТОБОЙ','СВЕТИ НА НЕГО','он не ходит когда на него смотрят','НЕ ДАЙ ЕМУ ПОДОЙТИ СЗАДИ','беги к машине','мы видим тебя его глазами'],
  ['ОГЛЯНИСЬ','водила это ты?','ghost_7 был в этом чате 10 лет назад','он сейчас в двух шагах','вторая камера у него в руках',()=>'у меня '+hhmmNow()+'. у тебя тоже. мы в одном времени']],
 lost:[['водила вернись','ты его бросил','дэн?','ДЭН'],['дэн пишет из темноты','мы всё видим','ВОДИЛА','почему стрим идёт с твоей машины'],['он сидит у тебя сзади','посмотри в зеркало','сейчас','СЕЙЧАС',()=>'выключи '+DEVN+'. пожалуйста']]};
function scStart(on,pool){SC.mode=on?pool:null;SC.t=0;SC.ct=1.2;SC.ev=null;SC.fig=0;SC.behind=0;SC.feet=0;SC.flash=0;SC.spam=0;SC.don=0;SC.red=0;SC.typ=0;SC.pend.length=0;$('#typing').textContent='';$('#chat').classList.remove('red');
 SC.v=pool=='phone'?1:pool=='lost'?0:pool=='inside'?Math.max(SC.v,640):312+((Math.random()*40)|0);if(on)scDraw()}
function scPick(mode,lvl){const T=SCL[mode]||SCL.ride;const tier=Math.random()<.7?lvl:Math.max(0,lvl-1);const key=mode+tier;let b=SC.bag[key];if(!b||!b.length){b=SC.bag[key]=T[tier].slice().sort(()=>Math.random()-.5)}const x=b.pop();return typeof x=='function'?x():x}
function scNick(){return NICK[(Math.random()*NICK.length)|0]}
function scTick(dt){if(!SC.mode)return;SC.t+=dt;SC.flash=Math.max(0,SC.flash-dt);SC.flick=Math.max(0,SC.flick-dt);SC.red=Math.max(0,SC.red-dt);$('#chat').classList.toggle('red',SC.red>0);
 const lvl=Math.min(2,Math.floor(SC.t/(SC.mode=='ride'?24:SC.mode=='inside'?7:8)));
 // viewers
 SC.vt-=dt;if(SC.vt<=0){SC.vt=.5;if(SC.mode=='ride')SC.v+=((Math.random()*14)|0)-3;else if(SC.mode=='inside')SC.v+=((Math.random()*90)|0)-(lvl>1?80:10);else if(SC.mode=='lost'&&SC.t>9)SC.v=Math.random()<.3?13:1;
  const s=svcEl();if(s)s.textContent=SC.mode=='phone'?'1':(lvl>1&&Math.random()<.15)?'7 777':String(Math.max(0,SC.v))}
 // someone is typing… then sometimes nothing arrives
 if(SC.typ>0){SC.typ-=dt;if(SC.typ<=0){$('#typing').textContent='';if(SC.typM)chat(SC.typU,SC.typM);SC.typM=''}}
 for(let i=SC.pend.length-1;i>=0;i--){const p=SC.pend[i];p.t-=dt;if(p.t<=0){SC.pend.splice(i,1);p.f()}}
 SC.ct-=dt;if(SC.ct<=0){const r=Math.random();const fast=SC.mode=='phone'||lvl>=2;
  SC.ct=(fast?.35:.75)+Math.random()*(fast?.7:1.3);if(r<.08)SC.ct+=2.5+Math.random()*2; // sudden silence
  const msg=scPick(SC.mode,lvl),u=scNick();
  if(lvl>=1&&Math.random()<.12&&!SC.typ){SC.typ=2+Math.random()*2;SC.typU=Math.random()<.5?'ghost_7':'taxi_7_serega';SC.typM=Math.random()<.4?'':(SC.typU=='ghost_7'?scPick(SC.mode,2):['я уже приехал','посмотри на меня','я сижу сзади','не оборачивайся, Серёжа'][(Math.random()*4)|0]);$('#typing').textContent=SC.typU+' печатает…'}
  else if(lvl>=1&&Math.random()<.1){chat(u,msg);const el=$('#msgs').lastChild;SC.pend.push({t:.9,f:()=>{if(el&&el.lastChild){el.lastChild.textContent='[сообщение удалено]';el.style.opacity=.5}}})}
  else{chat(u,msg);if(Math.random()<.18)for(let k=1;k<=2;k++)SC.pend.push({t:k*.16,f:()=>chat(scNick(),scPick(SC.mode,lvl))})}
  // one burst per stream: the whole chat types the same thing
  if(lvl>=2&&!SC.spam&&Math.random()<.25){SC.spam=1;const w=SC.mode=='inside'?'ОН СМОТРИТ В КАМЕРУ':SC.mode=='phone'?'ОГЛЯНИСЬ':'ОН В МАШИНЕ';SC.red=1.6;A.sting();glitchT=Math.max(glitchT,.3);for(let k=0;k<7;k++)SC.pend.push({t:k*.09,f:()=>chat(scNick(),w,'#ff3b3b')})}
  if(lvl>=2&&!SC.don&&SC.mode!='phone'&&Math.random()<.12){SC.don=1;donate('taxi_7_serega',7,SC.mode=='inside'?'я тоже здесь, Дэн':'ты уже приехал')}}
 scDraw()}
/* feed renderer: a 240×135 canvas, drawn by hand every frame */
const scNoise=[0,1,2,3].map(()=>{const c=document.createElement('canvas');c.width=120;c.height=68;const g=c.getContext('2d'),d=g.createImageData(120,68);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);return c});
const scFace=$('#js img');
function scHead(g,x,y,s,eyes=1){g.fillStyle='#c4c1b8';g.beginPath();g.ellipse(x,y,s*.42,s*.58,0,0,TAU);g.fill();if(eyes){g.fillStyle='#000';g.beginPath();g.ellipse(x-s*.16,y-s*.08,s*.1,s*.15,0,0,TAU);g.ellipse(x+s*.16,y-s*.08,s*.1,s*.15,0,0,TAU);g.fill();g.fillRect(x-s*.12,y+s*.25,s*.24,s*.05)}}
function scFigure(g,x,y,h){g.fillStyle='#3a3b3e';g.fillRect(x-h*.11,y-h*.8,h*.22,h*.8);g.fillRect(x-h*.15,y-h*.78,h*.3,h*.42);scHead(g,x,y-h*.88,h*.16)}
function scDraw(){const g=scG,W=240,H=135,t=SC.t,m=SC.mode;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,W,H);
 const jit=SC.flick>0?(Math.random()-.5)*6:0;g.save();g.translate(jit,0);
 if(SC.ev=='nosig'){g.drawImage(scNoise[(Math.random()*4)|0],0,0,W,H);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,W,H);g.fillStyle='#e8e2d4';g.font="700 14px 'PT Mono',monospace";g.textAlign='center';g.fillText('НЕТ СИГНАЛА',W/2,H/2+5);g.restore();return}
 if(SC.ev=='face'){if(scFace&&scFace.complete&&scFace.naturalWidth){const s=1.25+Math.random()*.15;g.drawImage(scFace,W/2-W*s/2,H/2-W*s/2,W*s,W*s)}else scHead(g,W/2,H/2,150);g.fillStyle='rgba(120,0,0,.25)';g.fillRect(0,0,W,H)}
 else if(m=='ride'){// from the back seat: windscreen, empty driver seat, wheel turning on its own
  const z=SC.ev=='seat'?1.55:1;g.save();if(z>1){g.translate(60,85);g.scale(z,z);g.translate(-60,-85)}
  const gr=g.createLinearGradient(0,0,0,70);gr.addColorStop(0,'#0b1424');gr.addColorStop(1,'#2a3b58');g.fillStyle=gr;g.beginPath();g.moveTo(38,8);g.lineTo(202,8);g.lineTo(226,72);g.lineTo(14,72);g.fill();
  const lx=((t*70)%320)-40;g.fillStyle='rgba(255,215,160,.22)';g.fillRect(lx,8,26,64);
  g.fillStyle='rgba(220,230,245,.7)';for(let i=0;i<26;i++){const a=i*2.4+t*.3,r=((t*40+i*13)%80)+4;g.fillRect(120+Math.cos(a)*r*1.4,40+Math.sin(a)*r*.5,1.2,1.2)}
  g.fillStyle='#16161a';g.fillRect(0,70,W,30);g.fillStyle='rgba(255,170,80,.8)';g.fillRect(48,78,3,2);g.fillRect(66,78,3,2);
  g.fillStyle='#34343b';g.fillRect(28,82,62,60);g.fillRect(44,58,30,22);g.fillRect(150,82,62,60);g.fillRect(166,58,30,22);g.fillStyle='#45454d';g.fillRect(28,82,62,4);g.fillRect(150,82,62,4);
  g.save();g.translate(60,92);g.rotate(steerV*2.2);g.strokeStyle='#050505';g.lineWidth=4;g.beginPath();g.ellipse(0,0,24,10,0,0,TAU);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(-22,0);g.lineTo(22,0);g.moveTo(0,0);g.lineTo(0,10);g.stroke();g.restore();
  if(SC.flash>0||(SC.t>40&&Math.sin(t*1.7)>.995)){g.save();g.filter='blur(1px)';g.globalAlpha=.8;g.fillStyle='#2e2f33';g.fillRect(164,72,34,30);scHead(g,181,52,40);g.restore()}
  g.restore()}
 else if(m=='inside'&&SC.ev=='selfie'){// front camera: his face lit by the phone, and someone pale over his shoulder in the dark
  g.fillStyle='#030303';g.fillRect(0,0,W,H);
  if(SC.behind){g.save();g.filter='blur(1.5px)';g.globalAlpha=.75+Math.sin(t*7)*.05;const hx=172+Math.sin(t*2)*1.5;const hg=g.createRadialGradient(hx,40,2,hx,40,30);hg.addColorStop(0,'#a9a69d');hg.addColorStop(1,'rgba(40,40,40,0)');g.fillStyle=hg;g.beginPath();g.ellipse(hx,42,20,30,0,0,TAU);g.fill();
   g.fillStyle='#000';g.beginPath();g.ellipse(hx-7,38,4.5,7,0,0,TAU);g.ellipse(hx+7,38,4.5,7,0,0,TAU);g.fill();g.restore()}
  g.save();g.filter='blur(.8px)';const fg=g.createRadialGradient(112,118,6,112,92,62);fg.addColorStop(0,'#8c9298');fg.addColorStop(.5,'#3b4045');fg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=fg;g.beginPath();g.ellipse(112,88,34,46,0,0,TAU);g.fill();
  g.fillStyle='rgba(12,12,14,.95)';g.beginPath();g.ellipse(112,50,38,18,0,0,TAU);g.fill();
  g.fillStyle='#120c09';g.beginPath();g.ellipse(100,82,4.5,3.2,0,0,TAU);g.ellipse(124,82,4.5,3.2,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.7)';g.fillRect(101,81,1.2,1.2);g.fillRect(125,81,1.2,1.2);
  g.fillStyle='#1a0e0a';g.beginPath();g.ellipse(112,108,5,SC.behind?7:2.5,0,0,TAU);g.fill();g.restore()}
 else if(m=='inside'&&SC.ev=='mirror'){g.fillStyle='#0d0d10';g.fillRect(0,0,W,H);g.strokeStyle='#5a5348';g.lineWidth=5;g.strokeRect(70,12,100,112);g.fillStyle='#14161a';g.fillRect(72,14,96,108);
  g.fillStyle='rgba(255,240,200,.3)';g.beginPath();g.arc(130,70,22,0,TAU);g.fill();g.fillStyle='#1a1a1c';g.fillRect(110,62,26,62);g.fillStyle='#b88d6c';g.beginPath();g.ellipse(123,52,9,12,0,0,TAU);g.fill();
  if(SC.behind){g.fillStyle='#2b2f36';g.fillRect(84,58,24,66);g.fillStyle='#d8b460';g.fillRect(85,36,22,8);scHead(g,96,50,26,1)}
  g.fillStyle='rgba(255,255,255,.05)';g.beginPath();g.moveTo(72,14);g.lineTo(110,14);g.lineTo(80,122);g.lineTo(72,122);g.fill()}
 else if(m=='inside'&&SC.ev=='floor'){g.fillStyle='#16130f';g.fillRect(0,0,W,H);g.strokeStyle='#221d17';for(let i=0;i<12;i++){g.beginPath();g.moveTo(i*24,0);g.lineTo(i*24-40,H);g.stroke()}g.fillStyle='rgba(255,240,200,.2)';g.beginPath();g.ellipse(40,110,60,20,.3,0,TAU);g.fill();
  if(SC.feet){const fx=150+Math.min(0,(t%30)*-2);for(const dx of[0,30]){g.fillStyle='#8f877b';g.beginPath();g.ellipse(fx+dx,92,10,22,.1,0,TAU);g.fill();for(let k=0;k<5;k++){g.beginPath();g.arc(fx+dx-7+k*3.5,70-(k==0?0:2),2.2,0,TAU);g.fill()}}g.fillStyle='rgba(120,160,190,.5)';for(let k=0;k<6;k++)g.fillRect(140+k*9,118+((t*30+k*7)%14),1.5,3)}}
 else if(m=='inside'){// corridor in one-point perspective, Dench's light, someone at the end
  const sw=Math.sin(t*1.9)*5+Math.sin(t*5.3)*1.5,vx=120+sw,vy=62;g.fillStyle='#0c0b0a';g.fillRect(0,0,W,H);
  g.fillStyle='#3a332b';g.beginPath();g.moveTo(0,H);g.lineTo(vx-16,vy+10);g.lineTo(vx+16,vy+10);g.lineTo(W,H);g.fill();
  g.fillStyle='#2c2823';g.beginPath();g.moveTo(0,0);g.lineTo(vx-16,vy-14);g.lineTo(vx-16,vy+10);g.lineTo(0,H);g.fill();g.beginPath();g.moveTo(W,0);g.lineTo(vx+16,vy-14);g.lineTo(vx+16,vy+10);g.lineTo(W,H);g.fill();
  g.fillStyle='#050505';g.fillRect(vx-16,vy-14,32,24);g.strokeStyle='#0a0908';g.lineWidth=2;for(const k of[.25,.5,.72]){const x0=lerp(0,vx-16,k),x1=lerp(W,vx+16,k),h=lerp(H,24,k);g.strokeRect(x0-6,vy+10-h*.85,8,h*.6);g.strokeRect(x1-2,vy+10-h*.85,8,h*.6)}
  if(SC.fig&&!(SC.flick>0&&Math.random()<.5)){const fh=[0,18,34,62][SC.fig];scFigure(g,vx+(SC.fig==3?14:2),vy+10+fh*.08,fh)}
  const on=!(SC.flick>0&&Math.random()<.6);if(on){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(vx+sw,68,4,vx+sw,68,80);gr.addColorStop(0,'rgba(255,235,190,.6)');gr.addColorStop(1,'rgba(255,235,190,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  else{g.fillStyle='rgba(0,0,0,.7)';g.fillRect(0,0,W,H)}}
 else if(m=='phone'){// the feed is his point of view: you, from behind
  g.fillStyle='#070a10';g.fillRect(0,0,W,H);g.fillStyle='#1d2430';g.fillRect(0,80,W,55);g.fillStyle='rgba(220,230,245,.6)';for(let i=0;i<30;i++)g.fillRect((i*53+t*20)%W,(i*29+t*45)%H,1.3,1.3);
  if(ghost.on){const dx=man.x-ghost.x,dy=man.y-ghost.y,d=Math.max(20,Math.hypot(dx,dy)),rel=wrapA(Math.atan2(dy,dx)-ghost.a),sx=W/2+Math.sin(rel)*W*.9,hh=clamp(2400/d,8,170);
   const face=Math.cos(man.a-Math.atan2(-dy,-dx));g.fillStyle='#0f1115';g.fillRect(sx-hh*.13,88-hh*.75,hh*.26,hh*.75);g.beginPath();g.ellipse(sx,88-hh*.84,hh*.1,hh*.12,0,0,TAU);g.fill();
   if(torchOn){if(face>.6){g.fillStyle=`rgba(255,250,235,${clamp((face-.6)*2.5,0,.95)})`;g.fillRect(0,0,W,H)}else{g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,240,200,.18)';g.beginPath();g.moveTo(sx,88-hh*.5);g.lineTo(sx+Math.cos(man.a-ghost.a)*400-60,0);g.lineTo(sx+Math.cos(man.a-ghost.a)*400+60,H);g.fill();g.globalCompositeOperation='source-over'}}
   g.strokeStyle='rgba(200,200,190,.35)';g.lineWidth=3;g.beginPath();g.moveTo(10,H);g.lineTo(40,H-28);g.stroke()}
  else{g.drawImage(scNoise[(Math.random()*4)|0],0,0,W,H)}}
 else{// lost: darkness, breathing, a face pressed against the lens
  g.fillStyle='#020203';g.fillRect(0,0,W,H);if(SC.flash>0||Math.sin(t*1.3)>.97){g.save();g.filter='blur(3px)';const fg=g.createRadialGradient(120,72,10,120,72,95);fg.addColorStop(0,'#8a6a55');fg.addColorStop(.6,'#3a2a22');fg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=fg;g.fillRect(0,0,W,H);
   g.fillStyle='#050302';g.beginPath();g.ellipse(88,60,13,7,-.1,0,TAU);g.ellipse(152,60,13,7,.1,0,TAU);g.fill();g.fillStyle='rgba(230,230,220,.8)';g.beginPath();g.arc(88,60,2.4,0,TAU);g.arc(152,60,2.4,0,TAU);g.fill();g.fillStyle='#0a0504';g.beginPath();g.ellipse(120,104,9,5,0,0,TAU);g.fill();g.restore()}}
 g.restore();
 // camera artefacts: noise, scanlines, vignette, LIVE tag, timecode
 g.globalAlpha=SC.ev=='face'?.35:.14+(SC.flick>0?.25:0);g.drawImage(scNoise[(Math.random()*4)|0],0,0,W,H);g.globalAlpha=1;
 g.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<H;y+=3)g.fillRect(0,y,W,1);
 const vg=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.65);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.75)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 if(Math.floor(t*2)%2){g.fillStyle='#ff2a2a';g.beginPath();g.arc(10,10,3.5,0,TAU);g.fill()}g.fillStyle='#fff';g.font="700 9px Inter,sans-serif";g.textAlign='left';g.fillText('LIVE',17,13);
 g.textAlign='right';g.font="9px 'PT Mono',monospace";g.fillStyle='rgba(255,255,255,.75)';const s=Math.floor(t);g.fillText((m=='phone'?'cam2 ':'')+'00:'+String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'),W-6,13)}
/* Dench inside the hospital: three different endings of the stream, chosen per run */
async function denchInside(){const v=(Math.random()*3)|0;SC.ev=null;
 await wait(1.6);chat('DENCHIK_IRL','чат, тут ОЧЕНЬ холодно. пар изо рта','#9146ff');await wait(2.4);
 SC.fig=1;chat('DENCHIK_IRL','вы это видите? в конце коридора','#9146ff');await wait(2.4);
 SC.fig=2;SC.flick=.5;A.play('whisper',.35,.8,2);await wait(1.8);chat('DENCHIK_IRL','он не двигается. он просто стоит','#9146ff');await wait(2.2);
 SC.flick=1.2;await wait(1.2);SC.fig=3;A.play('heart',.5);await wait(1.6);
 if(v==0){SC.ev='selfie';chat('DENCHIK_IRL','ща разверну камеру. всё норм. всё норм','#9146ff');await wait(2.6);SC.behind=1;SC.red=1.2;await wait(1.8);chat('DENCHIK_IRL','он стоит у меня за спиной и дышит мне в','#9146ff');await wait(1)}
 else if(v==1){SC.ev='mirror';chat('DENCHIK_IRL','тут зеркало. гляньте, какой я бледный','#9146ff');await wait(2.6);SC.behind=1;chat('ghost_7','за тобой в зеркале стоит водила');await wait(1.6);chat('DENCHIK_IRL','водила?? ты зачем пошёл за мной','#9146ff');await wait(2);chat('DENCHIK_IRL','стоп. ты же в машине','#9146ff');await wait(1.3)}
 else{SC.ev='floor';A.play('hit',.5);chat('DENCHIK_IRL','у меня выбили телефон','#9146ff');await wait(2.2);SC.feet=1;A.play('steps',.4,.7);await wait(2.6);chat('DENCHIK_IRL','тут кто-то босиком. он мокрый','#9146ff');await wait(1.5)}
 SC.ev='face';A.sting();glitchT=.6;scare=Math.max(scare,.7);if(QS.vib&&navigator.vibrate)try{navigator.vibrate([60,40,120])}catch(e){}await wait(.8);SC.ev='nosig';await wait(1.4)}
/* ---------- road scares v3: photo from the back seat, a passenger beside you, your car on the news, knocks from the trunk, the man under the lamp ---------- */
const EVX={seat:0,seatLook:0,fig:null,back:false,backCam:new THREE.PerspectiveCamera(70,16/9,1,1500)};
const _bE=new THREE.Vector3(),_bT=new THREE.Vector3();
function evRun3(e){const fx=Math.cos(player.a),fy=Math.sin(player.a);
 if(e==15){EVX.back=true;glitchT=Math.max(glitchT,.25)}
 else if(e==16){EVX.seat=9;EVX.seatLook=0}
 else if(e==17){radBuild();if(!RAD.built)return;let best=null,bd=1e9;for(const k in P){const p=P[k];if(!p.n)continue;const d=Math.hypot(p.x-player.x,p.y-player.y);if(d<bd){bd=d;best=p}}
  RAD.f=91.3;radSetOn(true);RAD.auto=12;say([['Радио','Внимание водителям. Прямо сейчас у остановки «'+(best?best.n:'Заводская')+'» едет жёлтая «Волга», бортовой номер семь. Не садитесь в эту машину. Водитель погиб десять лет назад.','radio'],['Радио','...Повторяю. Он едет мимо вас. Не смотрите в его сторону.','radio']])}
 else if(e==18){let k=0;const kn=()=>{if(state!='play')return;A.knock();shake=Math.max(shake,3);vehBump(5)};kn();setTimeout(kn,700);setTimeout(kn,1400);setTimeout(()=>{if(state=='play'&&!talking())say([['','Стук идёт из багажника. Потом — тихо, изнутри: «Серёжа... открой. Здесь холодно».','bad']])},2600)}
 else if(e==19){const ls=liveLamps.filter(l=>{const dx=l.x-player.x,dy=l.y-player.y,d=Math.hypot(dx,dy);return!l.off&&d>300&&d<700&&(dx*fx+dy*fy)/d>.85});if(!ls.length)return;ls.sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y));
  const L=ls[ls.length-1];EVX.fig={x:L.x,y:L.y,t:7,l:L};A.play('buzz',.6,.5,.5);for(const l of ls.slice(0,-1)){lampOff(l);setTimeout(()=>{if(!blackLamps.includes(l))lampOff(l,false)},7000)}}}
function evTick3(dt,now){// called from render3D: places the passenger and the figure, handles the back-seat photo flag
 if(EVX.seat>0){EVX.seat-=dt;const cm=camMode();if(cm!==2||mode!='car'||cine.on){EVX.seat=0;ghostH.g.visible=false}
  else{pM.g.updateMatrixWorld(true);_bE.set(-1.6,-5.2,4.6).applyMatrix4(pM.body.matrixWorld);ghostH.g.visible=true;ghostH.g.position.copy(_bE);ghostH.g.rotation.y=-(player.a-.35);ghostH.spd=0;
   if(CAMM.ly>.45&&!EVX.seatLook){EVX.seatLook=1;EVX.seat=Math.min(EVX.seat,.35);A.sting();glitchT=.5;scare=Math.max(scare,.8);if(QS.vib&&navigator.vibrate)try{navigator.vibrate(90)}catch(e){}}
   if(EVX.seat<=0){ghostH.g.visible=false;if(!EVX.seatLook)say([['','Ты чувствуешь, что пассажирское сиденье продавлено. Будто кто-то только что встал с него.']]);else say([['','Сиденье рядом пустое. На обивке — иней в форме человека.','bad']])}}}
 if(EVX.fig){const f=EVX.fig;f.t-=dt;const d=Math.hypot(f.x-player.x,f.y-player.y);if(f.t<=0||d<160||cine.on){EVX.fig=null;ghostH.g.visible=false;if(d<160){A.play('whoosh',.5);glitchT=.3}}
  else{ghostH.g.visible=!(Math.random()<.05);ghostH.g.position.set(f.x+8,0,f.y+8);ghostH.g.rotation.y=-Math.atan2(player.y-f.y,player.x-f.x);ghostH.spd=0}}}
function backCamSet(){pM.g.updateMatrixWorld(true);_bE.set(-12.5,14.8,3.6).applyMatrix4(pM.body.matrixWorld);_bT.set(6,11.6,-3.2).applyMatrix4(pM.body.matrixWorld);const c=EVX.backCam;c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();c.position.copy(_bE);c.lookAt(_bT);
 CK.g.visible=true;for(const m of CK.hide)m.visible=false;return c}
function backCapture(){EVX.back=false;try{const c=document.createElement('canvas');const w=360,h=Math.round(w*innerHeight/innerWidth);c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(cv,0,0,w,h);
  // a pale hand at the edge of the frame: whoever took it was sitting right there
  g.save();g.filter='blur(2px)';g.globalAlpha=.85;const hgr=g.createLinearGradient(0,h,0,h*.45);hgr.addColorStop(0,'#3a3833');hgr.addColorStop(1,'#a39d92');g.fillStyle=hgr;g.strokeStyle=hgr;g.lineCap='round';g.beginPath();g.ellipse(w*.9,h*1.05,w*.07,h*.13,-.35,0,TAU);g.fill();for(let k=0;k<4;k++){const bx=w*(.855+k*.022),by=h*.93;g.lineWidth=w*(.011-k*.001);g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx-w*(.03-k*.004),h*(.72-k*.03),bx-w*(.05-k*.012),h*(.56+Math.abs(k-1.5)*.05));g.stroke()}g.restore();
  const im=g.getImageData(0,0,w,h);for(let i=0;i<im.data.length;i+=4){const n=(Math.random()-.5)*30,l=(im.data[i]+im.data[i+1]+im.data[i+2])/3;im.data[i]=l*.9+n;im.data[i+1]=l*.95+n;im.data[i+2]=l*1.05+n}g.putImageData(im,0,0);
  g.font="12px 'PT Mono',monospace";g.fillStyle='#ffb46a';g.fillText('13.12 '+clockStr(),8,h-8);
  PH.photos.unshift({src:c.toDataURL('image/jpeg',.72),t:clockStr(),haunt:true});if(PH.photos.length>12)PH.photos.pop();
  phMsg('Неизвестный','[фото] я сзади. не оборачивайся');A.play('notify',.8,.7);setTimeout(()=>{if(state=='play'){mirrorScare(.9);A.sting()}},2600)}catch(e){}}
