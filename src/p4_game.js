/* ================= GAME STATE ================= */
let state='title',mode='car',gtime=0,gmin=23*60+47,money=0,shake=0,glitchT=0,scare=0,fear=0,dawn=0,dawnOn=0,lock=0,battery=100,torchOn=1,stamina=1;
let cam={x:1200,y:1150},man={x:0,y:0,a:0,spd:0,stepT:0,side:0},passenger=null,mirror='empty',mirrorScareT=0,tg=[],hitLines=[],tip=0,hitCd=0;
let ghost={on:false,x:0,y:0,a:0,spd:56,litT:0,spawn:null,catchMode:'retry',vis:false,frozen:false},app=null,dying=false,checkpoint=null,endWanted=null;
let chase=null,pend=0,pendV=0,streamOn=false,streamT=0,streamPool=null,last=performance.now(),steerV=0,snowStop=0;
const walkers=[],F={honest:0,look:0,dench:null,told:false,paper:false};
let stalkOn=false,stalkT=40,ghostStep=0,blackLamps=[],hT=40,mayCar=false,leashArm=false,yardLock=false,grNear=0;
/* --- evidence / case file --- */
const EVD=[['mirror','Отражение','На заднем сиденье, рядом с Виталей, сидел кто-то в сером. Он тоже видел.'],['phone','Телефон Дэнчика','Трансляция идёт без хозяина. Один зритель — ghost_7. Он был в этом чате десять лет назад.'],
 ['steps','Босые следы','От морга до гаражей на Заводской. Теперь они появляются вокруг твоей машины.'],['log','Журнал вызовов','Каждый год 13 декабря в 03:12: «Седьмой. Заводская, 13». Почерк в каждой строке твой.'],
 ['cap','Шапка в снегу','Твоя шапка. Холодная, в инее. На тебе — точно такая же. В подкладке вышито: «С. Волков, 7».'],['ring','Кольцо из полыньи','Тонкое золотое кольцо. Внутри гравировка: «Лене от Серёжи. 13.12». Его так и не подарили.'],
 ['tag','Бирка из больницы','Картонная бирка на верёвочке: «Волков С. Поступил 14.12. Палата 7». Почерк Зины.'],['dent','Вмятина на капоте','На капоте вмятина и иней в форме ладони. Тела на дороге нет. Следов — тоже.'],
 ['grave','Фото с памятника','Волков Сергей, 1989–2016. «Седьмой, ответь». С фотографии смотрит твоё лицо.'],['paper','Газета','«Таксист пропал в метель». Северный вестник, 14 декабря 2016 года.'],['tape','Кассета Зины','«Машину нашли в гараже. Пустую. Двери изнутри поцарапаны».']];
let CASE={};try{CASE=JSON.parse(localStorage.getItem('ns_case')||'{}')}catch(e){}
const evEl=$('#ev');
function evidence(id){if(CASE[id]==2)return;const e=EVD.find(x=>x[0]==id);CASE[id]=2;try{localStorage.setItem('ns_case',JSON.stringify(CASE))}catch(_){}
 evEl.innerHTML='';const b=document.createElement('b');b.textContent=(e[3]=='show'?'Показания: ':e[3]=='per'?'Дело: ':'Улика: ')+e[1].replace(/^Показания: /,'');caseCheck();phNote(e[1]+' — '+e[2]);evEl.append(b,document.createTextNode(' · Дело №7'));evEl.classList.add('show');A.tape&&A.play('tape',.4,1.4);clearTimeout(evidence.t);evidence.t=setTimeout(()=>evEl.classList.remove('show'),3200)}
function renderCase(){caseRender()}
function renderEnds(){const L=$('#endList');L.innerHTML='';let f={};try{f=JSON.parse(localStorage.getItem('ns_end3')||'{}')}catch(e){}
 const H={loop:'Сдайся ему.',dawn:'Скажи правду тому, кто ждёт.',window:'Солги тому, кто ждёт.',driver:'Брось того, кто просил подождать.',silence:'Будь честен с голосом в рации.',ice:'Попроси прощения у той, что под льдом.',case:'Собери дело №7: найди три связи между уликами.'};
 Object.keys(ENDS).forEach((k,i)=>{const ok=f[k];const d=document.createElement('div');d.className='item'+(ok?'':' lock');const ic=document.createElement('div');ic.className='ic';ic.textContent=String(i+1);const t=document.createElement('div');const b=document.createElement('b');b.textContent=ok?ENDS[k][0]:'???';const p=document.createElement('p');p.textContent=ok?ENDS[k][1]:'Подсказка: '+H[k];t.append(b,p);d.append(ic,t);L.append(d)})}
const inp={l:0,r:0,g:0,b:0,kl:0,kr:0,kg:0,kb:0,run:0,kshift:0},act={label:'',pressed:false},joy={x:0,y:0,id:null};
/* --- async plumbing --- */
let gen=0;const W8=[];
class Abort extends Error{}
const until=c=>{const g=gen;return new Promise((res,rej)=>W8.push({c,res,rej,g}))};
function tickW(){for(let i=W8.length-1;i>=0;i--){const w=W8[i];if(w.g!==gen){W8.splice(i,1);w.rej(new Abort());continue}let ok=false;try{ok=w.c()}catch(e){console.error(e)}if(ok){W8.splice(i,1);w.res()}}}
const wait=s=>{const t=gtime+s;return until(()=>gtime>=t)};
/* --- voice --- */
const VOX=window.VOX||{};
const VO={on:true,v:null,ok:!!window.speechSynthesis,
 init(){if(!this.ok)return;const pick=()=>{const vs=speechSynthesis.getVoices();this.v=vs.find(v=>/^ru/i.test(v.lang)&&/google/i.test(v.name))||vs.find(v=>/^ru/i.test(v.lang))||null};pick();speechSynthesis.onvoiceschanged=pick},
 P:{'Виталя':[.7,1.05],'Дэнчик':[1.25,1.2],'Баба Валя':[1.55,.82],'Нервный':[1.05,1.35],'Зина':[1.25,1],'Серёга':[.8,1],'Человек в сером':[.05,.66],'Санитар':[.55,.88],'DENCHIK_IRL':[1.25,1.2],'':[.85,.95]},
 say(w,t){if(!this.on||!this.ok||Object.keys(VOX).length)return null;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[«»]/g,''));u.lang='ru-RU';if(this.v)u.voice=this.v;const p=this.P[w]||[1,1];u.pitch=p[0];u.rate=p[1];u.volume=1;speechSynthesis.speak(u);return u}catch(e){return null}},
 stop(){A.vstop&&A.vstop();if(this.ok)try{speechSynthesis.cancel()}catch(e){}}};
VO.init();


/* --- dialog --- */
let Q=[],cur=null,curT=0,typed=0;
const subEl=$('#sub'),sN=$('.n',subEl),sT=$('.t',subEl);
const kindOf=(w,k)=>k||(w=='Зина'?'radio':w==''?'nar':w=='Серёга'?'me':w=='Человек в сером'?'bad':'');
function say(arr,front){const it=arr.map(a=>({who:a[0],text:a[1],k:a[2]}));front?Q.unshift(...it):Q.push(...it)}
const talk=arr=>{say(arr);return until(()=>!cur&&!Q.length)};
const L=(w,t,k)=>talk([[w,t,k]]);
const talking=()=>cur||Q.length;
function dlgUpd(dt){
 if(!cur){if(!Q.length){subEl.style.display='none';return}cur=Q.shift();curT=0;typed=0;const k=kindOf(cur.who,cur.k);subEl.className=k;sN.textContent=cur.who||'';sN.style.display=cur.who?'block':'none';sT.textContent='';subEl.style.display='block';
  if(k=='radio'){A.radio();glitchT=Math.max(glitchT,.15)}if(k=='bad'){glitchT=.3;scare=Math.max(scare,.5)}
  const c=cur,f=VOX[cur.who+'|'+cur.text]||VOX['*|'+cur.text];
  if(VO.on&&f&&A.on){c.u=1;A.voice('vo/'+f+'.mp3').then(s=>{if(cur!==c){try{s.stop()}catch(e){}return}s.onended=()=>c.done=1}).catch(()=>c.done=1)}
  else if(!f){c.u=VO.say(cur.who,cur.text);if(c.u){c.u.onend=()=>c.done=1;c.u.onerror=()=>c.done=1}}
  for(const q of Q.slice(0,2)){const f2=VOX[q.who+'|'+q.text];if(f2&&VO.on)A.prefetch('vo/'+f2+'.mp3')}}
 curT+=dt;const Ln=cur.text.length,n=Math.min(Ln,Math.floor(curT*34));
 if(n>typed){if(n%3==0&&!cur.u)A.blip(kindOf(cur.who,cur.k));typed=n;sT.textContent=cur.text.slice(0,n)}
 const base=Ln/34+1.2+Ln*.02;
 if(curT>base&&(!cur.u||cur.done||curT>Ln*.12+4))cur=null;
}
subEl.addEventListener('pointerdown',e=>{e.stopPropagation();if(!cur)return;if(typed<cur.text.length)curT=cur.text.length/34;else{VO.stop();A.vstop();cur=null}});
const objEl=$('#obj'),warnEl=$('#warn');let objTxt='';const setObj=t=>{if(t!==objTxt){objTxt=t;objEl.innerHTML='';if(t){const s=document.createElement('small');s.textContent=mode=='foot'?'Пешком':'Задача';objEl.append(s,document.createTextNode(t))}}};
/* --- choices --- */
const chEl=$('#choice');
function choose(opts,def=0,t=9){
 chEl.innerHTML='';let picked=-1;const g0=gtime;
 opts.forEach((o,i)=>{const b=document.createElement('button');const n=document.createElement('i');n.textContent=i+1;b.append(n,document.createTextNode(o));b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();picked=i});chEl.append(b)});
 const bar=document.createElement('div');bar.className='bar';bar.innerHTML='<i></i>';chEl.append(bar);chEl.style.display='flex';A.blip('nar');
 return until(()=>{const k=1-(gtime-g0)/t;bar.firstChild.style.width=Math.max(0,k*100)+'%';if(picked<0&&k<=0)picked=def;if(picked>=0){chEl.style.display='none';return true}return false}).then(()=>picked);
}
/* --- action --- */
const actEl=$('#act');
function setAct(l){if(act.label!==l){act.label=l;act.pressed=false;actEl.textContent=l;actEl.style.display=l?'block':'none'}}
const press=l=>{setAct(l);return until(()=>{if(act.pressed&&act.label===l){act.pressed=false;setAct('');return true}return false})};
actEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();act.pressed=true});
/* --- cutscenes --- */
const cine={on:false,pos:new THREE.Vector3(),look:new THREE.Vector3(),cp:new THREE.Vector3(),cl:new THREE.Vector3(),k:1.6};
const CM=['m_sad','m_box','m_piano','m_basement','m_risset'];let cmI=0;
function cineStart(m){if(!cine.on){cine.cp.copy(camera.position);cine.cl.set(cam.x,0,cam.y-30);if(m!==0)A.mus(m||CM[cmI++%CM.length],.36)}cine.on=true;lock=1;document.body.classList.add('cine');setAct('')}
function cineEnd(keep){if(!keep)A.musStop(2.5);camera.near=20;camera.updateProjectionMatrix();cine.on=false;lock=0;document.body.classList.remove('cine')}
function shot(x,y,ang,dist,h,lx,ly,lh=14,k=1.6,snap){cine.pos.set(x+Math.cos(ang)*dist,h,y+Math.sin(ang)*dist);cine.look.set(lx??x,lh,ly??y);cine.k=k;if(snap){cine.cp.copy(cine.pos);cine.cl.copy(cine.look)}}
/* --- stream chat --- */
const chatEl=$('#chat'),msgsEl=$('#msgs'),donEl=$('#don');
const NICK=['kot_vasilii','zloy_pelmen','sanya_2009','dark_nastya','vadimka','lolkek777','marina_k','ghost_7','pivo_s_chipsami','ne_spi','artyom_ok','babka_v_teme'];
const NC=['#ff7a7a','#7ad1ff','#ffd27a','#b3ff7a','#d39cff','#ff9de2','#9effd8'];
const POOL={
 ride:['ЛЕГЕНДА','водила молчит жутко','дэн ты бессмертный','го в подвал','шапка топ','ЭТО ЖЁЛТОЕ ТАКСИ ИЗ ЛЕГЕНДЫ??','у водилы руки синие','почему в машине иней','привет из Казани','F','кринж','в зеркале кто-то есть','водила не моргает'],
 inside:['ВХОД','свети левее','ЧТО ЭТО','там кто-то стоит','ДЭН СЗАДИ','ДЭН','ДЭН ОТВЕТЬ','он высокий','звук пропал','почему он не двигается','СТРИМ ЛАГАЕТ?','у него нет лица'],
 phone:['ты взял телефон','ОН ЗА ТОБОЙ','СВЕТИ НА НЕГО','он не ходит когда на него смотрят','НЕ ДАЙ ЕМУ ПОДОЙТИ СЗАДИ','ОГЛЯНИСЬ','беги к машине','водила это ты?','ghost_7 был в этом чате 10 лет назад','ОН ЗА ТОБОЙ','СВЕТИ'],
 lost:['водила вернись','ты его бросил','дэн пишет из темноты','ВОДИЛА','он сидит у тебя сзади','мы всё видим']
};
function chat(u,t,c){const p=document.createElement('p');const i=document.createElement('i');i.style.color=c||NC[u.length%NC.length];i.textContent=u+': ';p.append(i,document.createTextNode(t));msgsEl.append(p);while(msgsEl.children.length>12)msgsEl.firstChild.remove()}
function donate(u,a,t){donEl.innerHTML='';const b=document.createElement('b');b.textContent=u+' · '+a+' ₽';donEl.append(b,document.createTextNode(t));donEl.style.display='block';A.don();chat(u,t,'#ffd84d');clearTimeout(donate.t);donate.t=setTimeout(()=>donEl.style.display='none',4200)}
function stream(on,pool){streamOn=on;streamPool=pool;chatEl.style.display=on?'block':'none';if(on)$('#chat .hd').innerHTML='<b>● LIVE</b> DENCHIK_IRL · <span>'+(pool=='phone'||pool=='lost'?1:312)+'</span> зрителей'}
/* --- helpers --- */
const near=(o,p,r=55)=>Math.hypot(o.x-p.x,o.y-p.y)<r;
const spd=c=>Math.hypot(c.vx,c.vy);
const toast=t=>{warnEl.textContent=t;clearTimeout(toast.t);toast.t=setTimeout(()=>{if(warnEl.textContent===t)warnEl.textContent=''},2200)};
function pay(v){v=Math.round(v*(1-Math.min(.6,tip)));money+=v;if(v>0){A.ding();toast('+'+v+' ₽');phMsg('900','Зачисление '+v+' ₽. Баланс: '+money.toLocaleString('ru-RU')+' ₽',true)}if(PH.cur){PH.orders.unshift(Object.assign(PH.cur,{fare:v,to:PH.cur.to||'—'}));PH.cur=null}}
function mirrorScare(d=.9){mirrorScareT=d;A.sting();A.play('whoosh',.8);glitchT=.3;scare=Math.max(scare,.8)}
async function jumpscare(){A.musStop(.15);A.hush(1);await wait(.85);const j=$('#js');j.style.display='block';A.scream();VO.stop();scare=1;shake=20;const t0=gtime;
 await until(()=>{const k=gtime-t0;const im=j.firstElementChild;im.style.transform=`translate(-50%,-50%) translate(${(Math.random()-.5)*60}px,${(Math.random()-.5)*60}px) scale(${1+k*.6})`;j.style.filter=Math.random()<.3?'invert(1) contrast(2)':'contrast(1.6) brightness(1.2)';return k>1});
 j.style.display='none'}
function walkNPC(h,pts,sp,o={}){return new Promise((res,rej)=>{const g=gen;h.g.visible=true;walkers.push({h,pts:pts.slice(),sp,o,res,rej,g,x:pts[0].x,y:pts[0].y,i:1})})}
const place=(h,x,y,a=0)=>{h.g.visible=true;h.g.position.set(x,0,y);h.g.rotation.y=-a};
function exitCar(){mode='foot';const fx=Math.cos(player.a),fy=Math.sin(player.a);let sd=1;man.x=player.x-fy*22*sd;man.y=player.y+fx*22*sd;if(man.y<player.y){man.x=player.x+fy*22;man.y=player.y-fx*22}man.a=Math.PI/2;manPush(man);A.door();setCtl()}
function enterCar(){mayCar=false;leashArm=false;mode='car';A.door();setCtl()}
async function leaveCar(){setObj('Выйди из машины');await until(()=>spd(player)<20);await press('ВЫЙТИ ИЗ МАШИНЫ');exitCar()}
async function nearAct(p,label,r){for(;;){await until(()=>mode=='foot'&&near(man,p,r)&&!dying);setAct(label);const ok=await Promise.race([until(()=>act.pressed).then(()=>1),until(()=>!near(man,p,r+8)||dying).then(()=>0)]);setAct('');if(ok){act.pressed=false;return}}}
const carP={get x(){return player.x},get y(){return player.y},n:'Такси'};
async function backToCar(label='СЕСТЬ В МАШИНУ'){mayCar=true;ringTrail(player.x,player.y,36);tg=[{p:carP,c:'245,197,24'}];setObj('Вернись к машине');await nearAct(player,label,36);tg=[];enterCar()}
async function goTo(p,c,obj,label,r=26){tg=[{p,c:c||'200,200,200'}];setObj(obj);if(label)await nearAct(p,label,r);else await until(()=>mode=='foot'&&near(man,p,r)&&!dying);tg=[]}
async function pickup(pk,who,key,col){const h=npc[key];if(col){if(h.mats&&h.mats.Shirt)h.mats.Shirt.color.set(col);else if(h.g.children[2]&&h.g.children[2].material)h.g.children[2].material.color.set(col)}place(h,pk.x+18,pk.y-8);tg=[{p:pk,c:'245,197,24'}];setObj('Забери: '+who+' · '+pk.n);
 await until(()=>{if(mode!=='car')return false;if(near(player,pk,80)&&spd(player)>=70)toast('Притормози');return near(player,pk,80)&&spd(player)<70});
 tg=[];lock=1;await walkNPC(h,[{x:pk.x+18,y:pk.y-8},{x:player.x,y:player.y}],60);h.g.visible=false;A.door();lock=0;PH.cur={who,from:pk.n,t:clockStr(),type:SIDE.cur?SIDE.cur.type:'Заказ'}}
async function driveTo(p,script,o={}){
 tg=[{p,c:'90,230,140'}];hitLines=o.hit||[];tip=0;if(o.chase){chase={t:o.chase,bust:0,from:o.from};spawnPolice()}if(PH.cur){PH.cur.to=p.n;if(o.chase)PH.cur.type='Срочный'}PH.curDist=Math.hypot(p.x-player.x,p.y-player.y)*1.3;let tg0=gtime;
 const sp=script?script():Promise.resolve();
 await until(()=>{if(chase&&(chase.t<=0||chase.bust>1.7)){say([['',chase.t<=0?'Не успели. «Ещё раз! Гони!»':'Прижали к обочине. «Ещё раз! Гони!»']],true);cur=null;player.x=chase.from.x;player.y=chase.from.y;player.vx=player.vy=player.av=0;player.a=0;chase.t=o.chase;chase.bust=0;spawnPolice()}
  if(o.timer){o.timer.t-=gtime-tg0;tg0=gtime}setObj(chase?('Вези: '+p.n+' · '+Math.ceil(chase.t)+' с'):o.timer?('Вези: '+p.n+' · '+(o.timer.t>0?Math.ceil(o.timer.t)+' с':'опаздываем')):('Вези: '+p.n));
  if(mode=='car'&&near(player,p,80)){if(spd(player)<70)return true;toast('Тормози у метки')}return false});
 tg=[];chase=null;police=null;setObj('');await sp;await until(()=>!talking());hitLines=[];
}
function spawnPolice(){police=mkCar(chase.from.x-260,chase.from.y-200,0,{col:0xe8ecef,cop:1,max:370,acc:300,m:1.2,stuck:0,rev:0})}
function setGhost(x,y,o={}){Object.assign(ghost,{on:true,car:false,vis:true,x,y,litT:0,spawn:{x,y},catchMode:'retry',spd:56,hunt:true},o)}
const ghostOff=()=>{ghost.on=false;ghost.vis=false};

/* ================= STORY ================= */
async function story(){
 // ---------- PROLOGUE ----------
F.stage=0;A.mus('m_intro',.4,3);
 cineStart(0);shot(P.start.x,P.start.y,-1.2,420,380,P.start.x,P.start.y,0,1,true);shot(P.start.x,P.start.y,.9,120,60,P.start.x,P.start.y,8,.5);
 await talk([['','23:47. Северный район. Минус двадцать три.'],['','Ты просыпаешься за рулём. Мотор работает. Ты не помнишь, как сюда приехал.']]);
 shot(P.start.x,P.start.y,2.0,120,38,P.start.x,P.start.y,9,.7);await L('Серёга','Опять уснул... Сколько я тут стою?');
 cineEnd(1);
 await L('Зина','Седьмой! Седьмой, ответь. Где ты был? Три часа тишина в эфире.');
 if(await choose(['Не помню. Я правда не помню.','Работал. Всё нормально.'],1)==0){F.honest++;await talk([['Серёга','Не помню, Зин. Правда не помню.'],['Зина','...Опять. Ладно, Серёж. Держись моего голоса. Слышишь? Только моего.']])}
 else await talk([['Серёга','Работал. Всё нормально.'],['Зина','Ты всегда так говоришь. Каждую ночь одно и то же.']]);
 await L('Зина','Бар «Сугроб», клиент. И, Серёж... не бери сегодня никого в сером.');A.musStop(5);
 // ---------- M1: Виталя ----------
 F.stage=1;await pickup(P.bar,'Виталя','pax','#6b4a30');passenger='pax';mirror='pax';
 await L('Виталя','О, шеф! Ленина, пять. Только это... быстро.');
 await driveTo(P.dom5,async()=>{await wait(4);await L('Виталя','Слышь, шеф. А ты давно в зеркало смотрел?');await L('Серёга','А что?');await L('Виталя','Глянь. Кто там сидит? Рядом со мной.');
  if(await choose(['Посмотреть в зеркало','Смотреть на дорогу'],1)==0){F.look++;mirrorScare(1.5);await wait(.9);await jumpscare();evidence('mirror');await wait(.4);await L('Виталя','ВИДЕЛ?! Скажи, что ты тоже видел!','bad');await L('Серёга','...Там пусто. Там никого нет.')}
  else{await L('Серёга','Я смотрю на дорогу.');await L('Виталя','Правильно. Не смотри. Он не любит, когда на него смотрят.')}
  await wait(3);await L('Виталя','У нас в пятом доме лифт по ночам сам ездит. Вчера открылся на моём этаже. Пустой. Только снег на полу. И мокрые следы. Босые.');evidence('t_vit')},{hit:['Э! Аккуратнее!','Шеф, я щас всё верну!','Ты права купил?']});
 await L('Виталя','Шеф... не жди тут. И не оглядывайся, когда поедешь.');passenger=null;mirror='empty';pay(350);
 cineStart();place(npc.pax,player.x,player.y);place(ghostH,P.dom5.x-40,P.dom5.y-46,Math.PI/2);ghostH.g.visible=true;
 shot(P.dom5.x,P.dom5.y,1.9,110,45,P.dom5.x-20,P.dom5.y-20,14,1.2);
 await walkNPC(npc.pax,[{x:player.x,y:player.y},{x:P.dom5.x-30,y:P.dom5.y-40}],45);
 A.sting();glitchT=.4;ghostH.g.visible=false;npc.pax.g.visible=false;trail([{x:P.dom5.x-40,y:P.dom5.y-40},{x:P.dom5.x+30,y:P.dom5.y+120},{x:P.dom5.x+60,y:P.dom5.y+300}]);await wait(.8);cineEnd();
 app={x:1200,y:1640,trig:0};stalkOn=true;stalkT=50;
 await sideOffer();F.stage=2;
 // ---------- M2: Дэнчик ----------
 await talk([['Зина','Седьмой, вокзал. Парень с телефоном, блогер. Везти в Больницу номер три. В заброшку.'],['Серёга','Ночью? В заброшку?'],['Зина','Деньги вперёд, Серёж. Деньги вперёд.']]);
 await pickup(P.vokzal,'Дэнчик','dench');passenger='dench';mirror='dench';stream(true,'ride');
 await L('Дэнчик','Всем привет, чат! Это Дэнчик, мы в такси, едем в самую стрёмную заброшку города!');
 await driveTo(P.hospGate,async()=>{await wait(3);await L('Дэнчик','Водила, поздоровайся с чатом! Нет? Ну ладно, он стесняется.');await wait(1);
  await L('Дэнчик','Короче. Больница номер три. Закрыли в шестнадцатом. Говорят, там до сих пор кто-то ходит. Высокий. В сером пальто.');
  donate('ghost_7',500,'спроси водилу почему у него нет отражения');await wait(1.5);await L('Дэнчик','Ха, донат! «Спроси водилу, почему у него нет отражения». Чат, вы больные.');
  await L('Дэнчик','...Стоп. Реально. Камера тебя не видит. Пустое сиденье и руль сам крутится.');
  if(await choose(['«Камера глючит. Холодно.»','«Может, меня тут и нет.»'],0)==1){F.honest++;await L('Серёга','Может, меня тут и нет, пацан.');await L('Дэнчик','...Чат, мне не смешно.')}else await L('Серёга','Камера глючит. Холодно.');
  await wait(2);donate('taxi_7_serega',7,'ТЫ УЖЕ ПРИЕХАЛ')},{hit:['Чат, он нас убьёт!','Водила, полегче!','Это в клип!']});
 await L('Дэнчик','Всё, я внутрь. Подожди меня пять минут, ладно? Не уезжай.');passenger=null;mirror='empty';pay(1200);stream(true,'inside');
 cineStart();place(npc.dench,player.x+10,player.y-20);
 shot(player.x,player.y,1.4,90,40,P.hospDoor.x,P.hospDoor.y,20,.7);
 await walkNPC(npc.dench,[{x:player.x+10,y:player.y-20},{x:2610,y:1080}],55);shot(2610,1080,1.5,80,35,2650,800,16,.9);
 await walkNPC(npc.dench,[{x:2610,y:1080},{x:2650,y:800},{x:P.hospDoor.x,y:P.hospDoor.y+20}],55);
 shot(P.hospDoor.x,P.hospDoor.y+20,1.2,60,22,P.hospDoor.x,P.hospDoor.y+20,17,1.5);npc.dench.g.rotation.y=-Math.PI/2*-1;
 await L('Дэнчик','Чат, если я не вернусь... ставьте лайк. Шучу. Шучу же.');
 place(ghostH,P.hospDoor.x+30,P.hospDoor.y-5,Math.PI);ghostH.g.visible=true;await wait(.4);ghostH.g.visible=false;A.sting();glitchT=.5;
 await walkNPC(npc.dench,[{x:P.hospDoor.x,y:P.hospDoor.y+20},{x:P.hospDoor.x,y:P.hospDoor.y-12}],40);npc.dench.g.visible=false;cineEnd();
 await wait(3);chat('DENCHIK_IRL','...тут кто-то есть?..','#9146ff');await wait(2.5);chat('DENCHIK_IRL','он стоит у меня за спиной и дышит мне в','#9146ff');await wait(1);stream(false);evidence('p_dench');
 await talk([['','Стрим оборвался. Тишина. Пять минут. Десять.'],['Зина','Седьмой... он не вернётся. Сходи за ним.']]);
 if(await choose(['Пойти за ним','Уехать отсюда'],1)==0){
  F.dench='searched';await leaveCar();await L('','Фонарь включён. Сзади щёлкает остывающий мотор.');
  await goTo(P.phone,'180,200,255','Найди Дэнчика','ПОДОБРАТЬ ТЕЛЕФОН');
  stream(true,'phone');A.sting();evidence('phone');chat('ghost_7','ты взял телефон');await wait(1.2);chat('ghost_7','теперь он смотрит на ТЕБЯ');
  checkpoint={x:man.x,y:man.y,a:man.a};setGhost(2620,1040,{spd:52});
  await L('','Чат пишет: «свети на него, он не ходит, когда на него смотрят».');
  await backToCar();ghostOff();stream(false);
  await L('Серёга','Твою мать... твою мать...');await wait(1);mirror='dench';mirrorScare(1.6);await wait(1.7);mirror='empty';
  await L('','На заднем сиденье никого. Только мокрые следы. И телефон, который всё ещё пишет.');
 }else{F.dench='left';await talk([['Серёга','Нет. Нет. Я туда не пойду.'],['Зина','Ты его бросил, Седьмой. Он это запомнит.','radio']]);
  await wait(2);stream(true,'lost');chat('DENCHIK_IRL','водила ты где','#9146ff');await wait(2);chat('DENCHIK_IRL','тут темно и кто-то держит меня за руку','#9146ff');await wait(2.5);chat('DENCHIK_IRL','он говорит ты следующий','#9146ff');await wait(2);stream(false);mirrorScare(.8)}
 // ---------- M2b: Звонок с твоего номера ----------
 await wait(5);
 await talk([['Зина','Седьмой... тут вызов. Гаражи на Заводской, первый ряд.'],['Зина','Серёж. Номер, с которого звонят... Это твой домашний.','radio'],['Серёга','У меня нет домашнего, Зин. Уже десять лет нет.'],['Зина','Я знаю. Я знаю, Серёжа.','radio']]);
 tg=[{p:P.capP,c:'255,170,90'}];setObj('Гаражи · первый ряд');await until(()=>mode=='car'&&near(player,P.capP,130)&&spd(player)<70);tg=[];
 {const pts=[];for(let i=0;i<=26;i++){const a=i/26*TAU*1.4;pts.push({x:P.capP.x+Math.cos(a)*(40+i*.8),y:P.capP.y+Math.sin(a)*(30+i*.6)})}trail(pts,9,'boot')}
 await leaveCar();
 await L('','Вокруг гаражей — следы ботинок. Твой размер. Они ходят по кругу. Много раз.');
 await goTo(P.capP,'255,200,140','Центр круга','ПОДНЯТЬ',24);
 evidence('cap');await talk([['Серёга','Моя шапка... Она же на мне.'],['','Где-то под снегом звонит телефон. Звонит. Звонит.']]);
 for(let i=0;i<3;i++){A.play('notify',1,.8);await wait(1.1)}
 await press('ОТВЕТИТЬ');A.radio();
 await talk([['Трубка','Не возвращайся в машину, Серёжа. Он уже сидит в ней.','bad'],['Серёга','Кто это?'],['Трубка','Это ты. Только позже.']]);evidence('r_call');
 if(await choose(['Вернуться к машине','Стоять и ждать'],0,8)==1){F.honest++;await talk([['','Ты стоишь. Минута. Две. Снег перестаёт падать — снежинки просто висят в воздухе.'],['','Фары такси мигают три раза. Сами.']]);mirrorScare(.6)}
 await backToCar();
 mirror='grey';A.hush(3);await wait(2.6);mirror='empty';
 A.knock();shake=4;await wait(1.2);
 await L('','В багажнике кто-то стучит. Изнутри.');
 if(await choose(['Открыть багажник','Уехать, не оглядываясь'],1,8)==0){
  await leaveCar();const [bx,by]=front(player,0,-34);
  await goTo({x:bx,y:by,n:'Багажник'},'255,200,140','Багажник','ОТКРЫТЬ',22);
  cineStart();shot(bx,by,player.a+Math.PI,40,26,bx,by,4,.6);A.door();await wait(.6);
  await talk([['','Внутри пусто. Только иней на обивке — в форме свернувшегося человека.'],['','Он ещё тёплый.']]);
  place(ghostH,bx-Math.cos(player.a)*40,by-Math.sin(player.a)*40,player.a);ghostH.g.visible=true;shot(bx,by,player.a+Math.PI,60,30,bx-Math.cos(player.a)*40,by-Math.sin(player.a)*40,20,.2);
  await wait(.7);await jumpscare();ghostH.g.visible=false;cineEnd();
  await backToCar();
 }else{await L('Серёга','Не оглядываться. Не оглядываться.');await wait(2);A.knock();await L('','Стук затихает. Потом сзади кто-то тихо говорит: «Холодно».','bad')}
 // ---------- M2c: Больница — ловушка ----------
 await wait(3);
 await talk([['Зина','Седьмой... Телефон того мальчика снова в эфире. Он стримит. Из больницы.','radio'],['Зина','На третьем этаже горит свет. Больницу обесточили пять лет назад.'],['Серёга','Я туда больше не пойду.'],['Зина','Там ребёнок, Серёжа. Может, он ещё живой.','radio']]);
 tg=[{p:P.hospGate,c:'255,170,90'}];setObj('Больница №3');await until(()=>mode=='car'&&near(player,P.hospGate,120)&&spd(player)<70);tg=[];
 await leaveCar();
 await goTo(P.hospYard,'255,200,140','Двор больницы');
 cineStart('m_build');shot(P.hospGate.x,P.hospGate.y-80,1.57,110,46,P.hospGate.x,P.hospGate.y,8,.6,true);
 A.play('scrape',1.2,.8);A.play('hit',.9,1,3);shake=6;await L('','За спиной с лязгом захлопываются ворота. Цепь сама наматывается на прутья.');
 shot(2690,575,1.3,160,80,2690,575,40,.5);
 await talk([['','В окнах третьего этажа один за другим загораются огни. А потом гаснут. Все разом.'],['Серёга','Зина... Зина, я заперт.'],['Зина','Седьмой, у ворот щиток. Замок на электричестве. Найди три предохранителя. Слышишь? Три.','radio']]);
 cineEnd();yardLock=true;checkpoint={x:man.x,y:man.y,a:man.a};
 setGhost(2690,610,{spd:44});
 {const FS=[P.fz1,P.fz2,P.fz3],left=FS.slice();let got=0;
  while(left.length){tg=left.map(p=>({p,c:'255,220,120'}));setObj('Предохранители: '+got+' / 3 · свети на них');
   await until(()=>mode=='foot'&&!dying&&left.some(p=>near(man,p,26)));const p=left.find(p=>near(man,p,26));
   await nearAct(p,'ВЗЯТЬ ПРЕДОХРАНИТЕЛЬ',26);left.splice(left.indexOf(p),1);got++;A.play('tape',.5,1.6);toast('Предохранитель '+got+' / 3');checkpoint={x:man.x,y:man.y,a:man.a};
   if(got==1){await L('','Из окон первого этажа на тебя смотрят. Много лиц. Все одинаковые.','bad');
    HUN[0].on=true;HUN[0].x=HUN[0].sx=2350;HUN[0].y=HUN[0].sy=560;HUN[1].on=true;HUN[1].x=HUN[1].sx=2880;HUN[1].y=HUN[1].sy=560;A.play('laugh',.9,.8)}
   else if(got==2){evidence('tag');await L('','К предохранителю привязана бирка. «Волков С. Палата семь».');const fx=Math.cos(man.a),fy=Math.sin(man.a);ghost.x=man.x-fx*70;ghost.y=man.y-fy*70;A.sting();glitchT=.4;A.play('growl',1)}
   else{for(const u of HUN)u.spd=60;ghost.spd=58;await L('','Они идут. Все сразу.','bad')}}
  tg=[];}
 await goTo(P.hospBox,'255,220,120','Щиток у ворот','ВСТАВИТЬ ПРЕДОХРАНИТЕЛИ',24);
 A.play('buzz',1,1.2,1);glitchT=.5;await L('','Щиток искрит. Замок щёлкает. Ворота открыты. Беги!');yardLock=false;
 await backToCar();ghostOff();for(const u of HUN){u.on=false;u.h.g.visible=false}
 await talk([['Серёга','Это были не люди. Это были не люди...'],['Зина','Ты выбрался, Седьмой. Только больше не смотри на окна.','radio']]);
 // ---------- M3: Санитар + Депо ----------
 await L('Зина','Седьмой. У больницы, с заднего двора, голосует человек в белом халате. Странно... больница пятый год закрыта.');
 await pickup(P.hospSide,'Санитар','san');passenger='san';mirror='pax';
 await L('Санитар','В депо. К Михалычу, в будку сторожа. Он ждёт.');
 await driveTo(P.depot,async()=>{await wait(3);await L('Санитар','В шестнадцатом я тут работал. В ночь на четырнадцатое к нам привезли таксиста. Без документов. С инеем на ресницах.');
  await L('Санитар','Тёплый был, когда привезли. Через час остыл. А ещё через час — пропал с каталки.');
  await L('Санитар','Нашли только следы на снегу. Босые. От морга до гаражей на Заводской.');evidence('t_san');await wait(1);
  await L('Санитар','Ты на него похож. Тебе не говорили?');
  if(await choose(['«Это был я?»','«Не говорили.»'],1)==0){F.honest++;await L('Серёга','Это... это был я?');await L('Санитар','Шапка у тебя такая же. И пальцы такие же синие.')}else{await L('Серёга','Не говорили.');await L('Санитар','Скажут ещё.')}},{hit:['Тише.','Аккуратно, шеф.']});
 await L('Санитар','Подожди тут. Я быстро.');passenger=null;mirror='empty';pay(600);
 cineStart();place(npc.san,player.x,player.y);const lg=glow(0,0,40,0xffd08a,.7,1);
 shot(P.depot.x,P.depot.y,1.3,110,55,3450,2300,10,.6);
 await walkNPC(npc.san,[{x:player.x,y:player.y},{x:3300,y:2200},{x:3460,y:2200},{x:3460,y:2310},{x:3600,y:2320}],50,{onStep:w=>lg.position.set(w.x+6,1,w.y)});
 npc.san.g.visible=false;lg.material.opacity=0;await wait(1);A.scream();shake=6;glitchT=.6;await wait(1.2);cineEnd();
 await talk([['Зина','Седьмой?.. Что там у тебя? Что это был за звук?'],['Серёга','Не знаю, Зин. Схожу посмотрю.']]);
 trail([{x:3600,y:2320},{x:3460,y:2310},{x:3460,y:2200},{x:3300,y:2190},{x:P.depot.x+20,y:P.depot.y+30}]);
 await leaveCar();
 await L('','На снегу — босые следы. Свежие. Ведут от вагонов прямо к машине.');evidence('steps');
 await goTo(P.booth,'255,200,120','Будка сторожа','ОТКРЫТЬ ЖУРНАЛ',24);
 state='card';$('#log').style.display='flex';await until(()=>state=='play');
 evidence('log');await talk([['Серёга','Это мой почерк. Каждый год. Это мой почерк.']]);A.die&&A.thud();glitchT=.8;await wait(.6);await jumpscare();await L('Человек в сером','Сегодня три двенадцать. Не опаздывай, Седьмой.','bad');
 checkpoint={x:man.x,y:man.y,a:man.a};setGhost(3560,2420,{spd:55});
 await backToCar();ghostOff();F.stage=3;
 await sideOffer();
 // ---------- M3b: Встречная ----------
 await L('Зина','Седьмой... Площадь, клиент. Только не гони. Метель.','radio');
 tg=[{p:P.square,c:'90,230,140'}];setObj('Вези себя на площадь');
 {let tOk=0;await until(()=>{if(mode=='car'&&spd(player)>70&&!chase){const fx=Math.cos(player.a),fy=Math.sin(player.a);let clear=true;for(let k=30;k<=240;k+=30)if(inBld(player.x+fx*k,player.y+fy*k,12))clear=false;tOk=clear?tOk+1:0}else tOk=0;return tOk>150||(mode=='car'&&near(player,P.square,420))})}
 tg=[];setObj('');
 {const a=player.a,fx=Math.cos(a),fy=Math.sin(a),cx=player.x+fx*22,cy=player.y+fy*22,vx=cx+fx*200,vy=cy+fy*200;
  const vic=npc.pax;if(vic.mats&&vic.mats.Shirt)vic.mats.Shirt.color.set('#6b4a30');dieH(vic,false);place(vic,vx,vy,a+Math.PI);
  player.vx=player.vy=player.av=0;lock=1;cineStart(0);camera.near=1.5;camera.updateProjectionMatrix();A.hush(1.2);
  const t0=gtime;let d=0,hit=false;
  await until(()=>{const t=gtime-t0;d=Math.min(186,t*150);shot(cx+fx*d,cy+fy*d,0,0,11.5,cx+fx*(d+120),cy+fy*(d+120),9,1,true);if(!hit&&d>150){hit=true;A.play('gliss',1)}return d>=186});
  A.crash(700);A.play('body',1.4);A.play('hit',1.2,1,4);shake=26;$('#flash').style.opacity=1;await wait(.12);$('#flash').style.opacity=0;vic.g.visible=false;$('#black').style.opacity=1;
  player.x=cx+fx*150;player.y=cy+fy*150;player.vx=player.vy=0;cam.x=player.x;cam.y=player.y;
  const bx=vx+fx*55,by=vy+fy*55;place(vic,bx,by,a+Math.PI);dieH(vic,true);vic.mixer&&vic.mixer.update(6);
  A.set('heart',1,.9);await wait(1.8);
  const ex=player.x+fx*24,ey=player.y+fy*24;shot(ex,ey,0,0,11.5,bx,by,1,1,true);$('#black').style.opacity=0;
  await talk([['','Глухой удар. Хруст. Тишина. Только дворники скребут по стеклу.'],['Серёга','Нет. Нет-нет-нет... Он сам вышел. Он сам вышел под колёса!']]);
  if(await choose(['Выйти и посмотреть','Уехать. Никто не видел.'],0,8)==0){
   A.door();await wait(.5);const t1=gtime;
   await until(()=>{const k=Math.min(1,(gtime-t1)/4.5),px=lerp(ex,bx-fx*14,k),py=lerp(ey,by-fy*14,k);shot(px,py,0,0,11+Math.sin((gtime-t1)*9)*.5-k*3,bx,by,1,1,true);if(Math.random()<.05)A.step(false);return k>=1});
   await L('','Он лежит лицом в снег. Ты переворачиваешь его за плечо.');
   shot(bx-fx*9,by-fy*9,0,0,5,bx,by,2,1,true);A.sting();
   await L('Серёга','Виталя?.. Ты же вышел у пятого дома. Час назад.');
   A.hush(1.2);await wait(1.2);dieH(vic,false);vic.g.rotation.y=-(a+Math.PI);shot(bx-fx*12,by-fy*12,0,0,8,bx,by,15,1,true);
   await jumpscare();
   await L('Виталя','Шеф... Ты опять не посмотрел в зеркало.','bad');
   vic.g.visible=false;place(ghostH,player.x,player.y,a);ghostH.g.visible=true;
   shot(bx-fx*12,by-fy*12,0,0,11,player.x,player.y,14,1,true);await wait(.3);A.play('whoosh',1);
   await L('','В твоей машине, за рулём, кто-то сидит. Высокий. Голова упирается в потолок.');
   A.sting();glitchT=.6;ghostH.g.visible=false;evidence('dent');
   await L('','Моргнул — и пусто. На дороге ни тела, ни крови. Только вмятина на капоте.');
   F.fled=false;exitCar();man.x=bx-fx*14;man.y=by-fy*14;man.a=a;cam.x=man.x;cam.y=man.y;cineEnd();lock=0;await backToCar();
  }else{
   F.fled=true;A.set('heart',.6,.9);cineEnd();lock=0;await L('','Ты давишь на газ. Не смотришь. Не смотришь.');
   await wait(3);mirror='pax';mirrorScare(.6);await L('Виталя','Шеф... За что?','bad');await wait(2);mirror='empty';
   await L('','В зеркале пусто. На заднем сиденье — снег. И отпечаток подошвы на потолке.');evidence('dent');
  }
  A.set('heart',0);dieH(vic,false);vic.g.visible=false;}
 // ---------- M4: Баба Валя ----------
 await L('Зина','Седьмой... Садовая, два. Бабушка. Она звонит каждую ночь. Просит именно тебя.');
 await pickup(P.dom2,'Баба Валя','gran');passenger='gran';mirror='empty';
 await talk([['Баба Валя','Здравствуй, Серёженька.'],['Серёга','Мы... знакомы?']]);
 await driveTo(P.cemGate,async()=>{await wait(3);await L('Баба Валя','На кладбище, сынок. К внучку. У него сегодня день.');
  await L('Баба Валя','Он тоже таксовал. Седьмой номер. Уехал в такую же ночь и не вернулся. Гроб хоронили пустой.');evidence('t_gran');
  await L('Баба Валя','Ты почему в зеркало не смотришь, Серёженька? Посмотри.');A.sting();glitchT=.4;
  await L('Серёга','...Вас нет в зеркале.');
  await L('Баба Валя','А тебя нет в окнах, сынок. Я каждую ночь смотрю. Тебя нигде нет. Это ты, Серёженька?','bad');
  if(await choose(['«Да, ба. Это я.»','«Вы ошиблись, бабушка.»'],1)==0){F.told=true;await L('Серёга','Да, ба. Это я.');await L('Баба Валя','Я знала. Я по голосу знала. Ты только домой не забудь дорогу.')}
  else{await L('Серёга','Вы ошиблись, бабушка.');await L('Баба Валя','Он тоже так говорил. Что я ошиблась. Каждую ночь.','bad')}},{hit:['Ой, сынок!','Тише, тише...']});
 await L('Баба Валя','Проводи меня. Тут темно.');passenger=null;pay(0);
 await leaveCar();place(npc.gran,player.x+16,player.y);
 setObj('Иди за ней');tg=[{p:{get x(){return npc.gran.g.position.x},get y(){return npc.gran.g.position.z},n:'Баба Валя'},c:'200,160,255'}];
 await walkNPC(npc.gran,[{x:player.x+16,y:player.y},{x:1650,y:2230},{x:1650,y:2470},{x:1700,y:2545}],38,{lead:true});tg=[];
 cineStart();shot(1700,2560,-2.2,70,28,1700,2552,14,.6);npc.gran.g.rotation.y=Math.PI/2;
 await L('Баба Валя',F.told?'Вот он, твой камушек. Ты пришёл к себе, сынок. Не бойся.':'Вот он. А ты говоришь — ошиблась.');
 shot(1700,2560,-1.2,55,20,1700,2552,16,1);await wait(1);npc.gran.g.visible=false;A.sting();glitchT=.5;await wait(1);cineEnd();
 await goTo(P.grave,'255,80,60','Могила','ПОСМОТРЕТЬ',30);
 state='card';$('#grave').style.display='flex';await until(()=>state=='play');
 evidence('grave');await talk([['Серёга','Волков Сергей. Восемьдесят девятый...'],['Серёга','Это моё лицо. Это же моё лицо.']]);await wait(.8);await jumpscare();await L('Человек в сером','Наконец-то ты посмотрел.');
 checkpoint={x:man.x,y:man.y,a:man.a};setGhost(1650,2260,{spd:54});
 await backToCar();ghostOff();F.stage=4;
 await sideOffer();
 // ---------- M4b: Лена ----------
 await talk([['Зина','Седьмой... Ленина, пять. Девушка. Просит отвезти к Лесному пруду.'],['Зина','Она сказала, ты знаешь, кто она.','radio'],['Серёга','Ленина, пять... Там, где лифт с мокрыми следами.']]);
 await pickup(P.dom5,'Девушка','lena');passenger='lena';mirror='lena';
 await L('Лена','Привет, Серёжа. Ты не изменился. Печку включишь? Мне так холодно.');
 await driveTo(P.pondRoad,async()=>{await wait(3);await L('Серёга','Мы знакомы?');
  await L('Лена','Ты обещал заехать за мной в полночь. Тринадцатого. Я ждала на пруду, у нашего места. Долго ждала.');
  await L('Лена','Лёд был тонкий. А ты всё не ехал. Я пошла тебе навстречу. Прямо по льду.');evidence('t_lena');
  A.sting();glitchT=.4;mirror='wet';await wait(2.5);
  await L('','С её волос капает вода. На заднем сиденье — лужа. Она замерзает прямо на глазах.');
  if(await choose(['«Лена... ты утонула?»','Молчать и ехать'],1)==0){F.honest++;await L('Серёга','Лена... Ты утонула. Ты же утонула.');await L('Лена','А ты не приехал. Мы оба не дожили до утра, Серёжа.')}
  else{await L('','Ты молчишь. Она смотрит на тебя в зеркало. Не моргая.');await L('Лена','Ты всегда молчал, когда было страшно.')}
  await wait(1.5);mirror='empty';A.hush(2);await wait(2);await L('','Заднее сиденье пустое. Только мокрый след. И голос из рации:');await L('Лена','Я подожду у полыньи. Как в тот раз.','radio')},{hit:['Серёжа, тише!','Мне холодно...']});
 passenger=null;mirror='empty';
 await leaveCar();
 await L('','У леса гаснет фонарь. Потом ещё один. Потом ещё. Как будто кто-то идёт за тобой и выключает свет.');
 {const gen0=gen;const ls=liveLamps.slice().sort((a,b)=>Math.hypot(a.x-P.pondRoad.x,a.y-P.pondRoad.y)-Math.hypot(b.x-P.pondRoad.x,b.y-P.pondRoad.y)).slice(0,9);
  (async()=>{for(const l of ls){if(gen!==gen0)return;lampOff(l);A.play('buzz',.6,.7,.4);await wait(.9).catch(()=>{})}})();
  blackLamps=ls}
 await goTo(P.pond,'170,210,255','Лесной пруд');
 A.play('ice',.9);shake=3;await L('','Лёд трещит под ногами. Подо льдом что-то белеет.');
 await goTo(P.hole,'170,210,255','Полынья','ДОСТАТЬ',20);
 cineStart();place(npc.lena,P.pond.x+70,P.pond.y+40,Math.PI);shot(P.hole.x,P.hole.y,.6,70,30,P.pond.x+70,P.pond.y+40,14,.7);
 evidence('ring');
 await talk([['Лена','Это не моё кольцо. Оно твоё. Ты его так и не отдал.'],['Лена','Останься со мной, Серёжа. Подо льдом тихо. Никаких вызовов. Никакого серого.']]);
 const lc=await choose(['«Прости меня, Лена.»','Молча уйти'],1,9);
 if(lc==0){F.lena=1;F.honest++;await talk([['Серёга','Прости меня. Я должен был приехать.'],['Лена','Я знаю. Я простила. А он — нет.']])}
 else await L('Лена','Опять уходишь. Тогда беги, Серёжа. Он уже здесь.','bad');
 npc.lena.g.visible=false;A.play('ice',1.2,.8);A.play('growl',.9);shake=8;glitchT=.6;cineEnd();
 await L('','Лёд ломается. Из полыньи кто-то вылезает. Высокий. В мокром сером пальто.','bad');
 checkpoint={x:man.x,y:man.y,a:man.a};setGhost(P.hole.x,P.hole.y,{spd:60});
 await backToCar();ghostOff();
 // ---------- M5: Нервный + погоня ----------
 F.stage=5;await wait(6);A.play('static',1.2,.8,1.2);glitchT=.8;scare=1;await L('Зина','ОНА ТЕБЯ НЕ ЖДЁТ. ОНА ТЕБЯ НЕ ЖДЁТ.','bad');await wait(1.5);
 await talk([['Зина','Серёжа?.. Серёжа, это ты?.. Ответь мне...','radio'],['Зина','...Седьмой. Ларёк у Мира, семь. Срочный.']]);
 await pickup(P.kiosk,'Нервный','pax','#3d4a3a');passenger='pax';mirror='pax';
 await L('Нервный','Гони! На вокзал! Быстро, быстро!');
 await driveTo(P.vokzal,async()=>{await wait(3);await L('Нервный','Не смотри в зеркало. Слышишь? Только не смотри в зеркало.');
  await L('Нервный','Он сел вместе со мной. Ты что, не видишь? Он сидит рядом!');mirror='grey';A.sting();glitchT=.5;await wait(3);mirror='pax';
  await L('Нервный','Десять лет назад он сел к таксисту на Заводской. Таксиста так и не нашли.');evidence('t_nerv');
  await L('Нервный','А он с тех пор катается. Ему нужен водитель. Ему всегда нужен водитель.')},{chase:95,from:P.kiosk,hit:['Не тормози!!','Они нас прижмут!']});
 await L('Нервный','Держи газету. Там всё про тебя. Возьмёшь?');
 if(await choose(['Взять газету','Выбросить в окно'],0)==0){F.paper=true;evidence('paper');passenger=null;mirror='empty';pay(2500);state='card';$('#paper').style.display='flex';await until(()=>state=='play');F.honest++}
 else{passenger=null;mirror='empty';pay(2500);await L('Нервный','Зря. Правда всё равно тебя найдёт.')}
 // ---------- M6: Дачи, Зина ----------
 await L('Зина','Седьмой... приезжай на дачи «Рассвет». Участок тринадцать. Мне надо... тебе сказать. Пока не три двенадцать.','radio');
 tg=[{p:P.dachaRoad,c:'255,170,90'}];setObj('Дачи «Рассвет»');await until(()=>mode=='car'&&near(player,P.dachaRoad,90)&&spd(player)<70);tg=[];
 await leaveCar();
 await goTo(P.dacha13,'255,180,100','Участок 13');
 if(F.honest>=5){cineStart();place(npc.zina,P.dacha13.x,P.dacha13.y-14,Math.PI/2);shot(P.dacha13.x,P.dacha13.y,0,60,22,P.dacha13.x,P.dacha13.y-6,15,.9);
  await walkNPC(npc.zina,[{x:P.dacha13.x,y:P.dacha13.y-14},{x:P.dacha13.x,y:P.dacha13.y-4}],20);
  await talk([['Зина','Серёжа. Это правда ты.'],['Зина','Я десять лет держу рацию включённой. Я вынимала батарейки — она всё равно говорит твоим голосом. Каждую ночь: «Седьмой на линии».'],['Зина','Ты всё это время был честен со мной. Значит, ты ещё можешь уйти.']]);
  shot(P.dacha13.x,P.dacha13.y,2.6,55,20,P.dacha13.x,P.dacha13.y-4,15,.9);
  if(await choose(['«Выключи её, Зина. Отпусти меня.»','«Не выключай. Я ещё вернусь.»'],1)==0)return endSilence();
  await talk([['Серёга','Не выключай. Мне надо закончить смену.'],['Зина','Тогда иди. Только не садись к нему. Слышишь? Иди на свет.']]);npc.zina.g.visible=false;cineEnd();
 }else{await talk([['','В окне горит свет. Дверь открыта. Внутри никого.'],['','На столе шипит рация.'],['Серёга','Седьмой на линии. Седьмой на линии. Заводская, тринадцать.','bad'],['Серёга','...Это мой голос.']]);await wait(.5);await jumpscare();
  checkpoint={x:man.x,y:man.y,a:man.a};setGhost(P.dacha13.x-200,P.dacha13.y+60,{spd:56});await backToCar();ghostOff()}
 if(mode=='foot')await backToCar();
 // ---------- M6b: Потерянное время ----------
 await wait(3);$('#black').style.opacity=1;A.hush(3);await wait(1.6);
 player.x=SQ.x;player.y=SQ.y+260;player.vx=player.vy=player.av=0;player.a=-Math.PI/2;cam.x=player.x;cam.y=player.y;
 $('#black').style.opacity=0;glitchT=.5;
 await talk([['','Ты моргнул. На часах 02:58. Ты стоишь у площади и не помнишь дороги.'],['','На пассажирском сиденье — снег. И отпечаток ладони на стекле. С твоей стороны.']]);
 await L('Зина','Седьмой... четырнадцать минут. Четырнадцать минут до трёх двенадцати.','radio');
 // ---------- M7: Финал ----------
 F.stage=6;phMsg('Неизвестный','03:12. Заводская, 13. Не опаздывай.');await L('Зина','Седьмой. Заводская, тринадцать. Тебя ждут.','bad');
 tg=[{p:P.z13,c:'255,60,60'}];setObj('Заводская, 13');
 await wait(4);A.sting();await L('','В зеркале — фигура. Она бежит за машиной. Она не отстаёт.','bad');
 {const fx=Math.cos(player.a),fy=Math.sin(player.a);setGhost(player.x-fx*380,player.y-fy*380,{car:true,spd:150,catchMode:'car'})}
 await until(()=>{setObj('Заводская, 13 · не тормози');return mode=='car'&&near(player,P.z13,230)});ghost.car=false;ghostOff();
 tg=[];player.dead=1;lock=1;A.die();glitchT=.6;
 await talk([['','03:12. Двигатель заглох. Фары мигнули и погасли.'],['Серёга','Нет. Нет-нет-нет...']]);lock=0;
 await leaveCar();g13light.material.opacity=.5;trail([{x:955,y:1790},{x:955,y:1800},{x:man.x,y:man.y+10}],8);
 await goTo(P.rec,'255,190,90','Гараж 13','ВКЛЮЧИТЬ МАГНИТОФОН',20);
 evidence('tape');A.tape();await talk([['Зина','Седьмой... Серёжа, ответь. Это Зина. Сегодня четырнадцатое. Ты не вернулся со смены.','radio'],['Зина','Машину нашли здесь. В гараже. Пустую. Двери изнутри... поцарапаны.','radio'],['Зина','Если слышишь — не вози его. Не вози его больше. Иди домой, Серёжа.','radio']]);
 cineStart();setGhost(955,1800,{hunt:false});ghost.a=-Math.PI/2;A.sting();scare=1;
 shot(955,1790,1.57,40,6,955,1795,24,.6);
 await L('Человек в сером','Ты возил меня десять лет, Серёжа.');
 shot(955,1790,2.2,70,30,955,1780,18,.8);
 await L('Человек в сером','Ты знаешь, кто я?');
 if(await choose(['«Ты тот, кого я вёз.»','«Ты — это я.»'],0)==1)await L('Человек в сером','Почти. Я — то, что от тебя осталось на той дороге.');else await L('Человек в сером','Я тот, кто сказал тебе «гони». А ты послушался.');
 await L('Человек в сером','Каждую ночь одних и тех же. Виталя. Баба Валя. Мальчик с телефоном. Мне нужен водитель.');
 await L('Человек в сером',F.fled?'А Виталю ты сбил и уехал. Совсем как я когда-то.':'Ты вышел к Витале. Посмотрел. Ты не такой, как я.');
 const opts=F.dench=='left'?['«Возьми мальчика с телефоном.»','«Нет. Я никуда не поеду.»']:['«Нет. Я никуда не поеду.»','«Ладно. Поехали.»'];
 if(F.lena)opts.push('«Отвези меня к Лене.»');const lenaI=F.lena?opts.length-1:-1;let caseI=-1;if(caseScore()>=3){opts.push('«Дело №7. Я знаю, что случилось.»');caseI=opts.length-1}
 const c=await choose(opts,F.dench=='left'?1:0,caseI>=0?14:10);if(c===caseI){cineEnd(1);return endCase()}cineEnd();
 if(c===lenaI)return endIce();
 if(F.dench=='left'&&c==0)return endNewDriver();
 if(F.dench!='left'&&c==1)return endLoop();
 await L('Человек в сером','Тогда беги, Седьмой.');
 Object.assign(ghost,{hunt:true,catchMode:'endA',spd:58});
 tg=[{p:{get x(){return player.x},get y(){return player.y},n:'Сесть к нему'},c:'255,60,60'},{p:{x:P.door2.x,y:P.door2.y,n:'Садовая, 2 · свет в окне'},c:'255,196,120'}];
 setObj('Беги на свет. Или сядь к нему.');
 for(;;){await until(()=>endWanted||(mode=='foot'&&(near(man,player,36)||near(man,P.door2,30))));
  if(endWanted)break;if(near(man,P.door2,30)){endWanted='b';break}
  setAct('СЕСТЬ К НЕМУ');const ok=await Promise.race([until(()=>act.pressed).then(()=>1),until(()=>!near(man,player,40)||endWanted).then(()=>0)]);setAct('');if(ok){act.pressed=false;endWanted='a';break}}
 tg=[];if(endWanted=='a')return endLoop();return F.told?endDawn():endWindow();
}
/* ================= ENDINGS ================= */
async function endLoop(){ghostOff();lock=1;if(mode=='foot')enterCar();player.dead=0;setObj('');
 cineStart();shot(player.x,player.y,2,90,40,player.x,player.y,10,.6);
 await talk([['','Ты садишься за руль. Мотор заводится сам. Сзади скрипит мокрое пальто.'],['Человек в сером','Поехали, Серёжа. Смена только началась.']]);
 A.crash(600);shake=20;$('#flash').style.opacity=1;await wait(.2);$('#flash').style.opacity=0;$('#black').style.opacity=1;$('#black').textContent='23:47';await wait(2.4);showEnd('loop')}
async function endDawn(){ghostOff();lock=1;setObj('');cineStart();place(npc.gran,1398,712,Math.PI);
 shot(1420,700,.3,80,30,1405,700,16,.7);
 await talk([['Баба Валя','Серёженька... Я знала. Я свет не выключала.'],['Серёга','Ба... я замёрз. Я так замёрз.'],['Баба Валя','Заходи, сынок. Смена закончилась.']]);
 dawnOn=1;A.dawn();shot(1420,700,.3,300,220,1405,700,0,.15);await L('','Метель стихла. Над Северным районом светает.');await until(()=>dawn>=1);await wait(1);showEnd('dawn')}
async function endWindow(){ghostOff();lock=1;setObj('');cineStart();shot(1420,700,.3,90,40,1395,690,30,.6);
 A.knock();await talk([['','Ты стучишь. Долго. За дверью шаркают тапки.'],['Баба Валя','Кто там?.. Серёженька?'],['Серёга','Ба, это я! Открой!'],['Баба Валя','Нет... Ты же сам сказал, что я ошиблась. Мой Серёжа не стал бы врать.','bad']]);
 for(const b of B)if(b.gran){b.granW.visible=false;b.granG.material.opacity=0}A.thud();glitchT=.6;
 await talk([['','В окне второго дома гаснет свет. Впервые за десять лет.'],['Человек в сером','Ну вот. Больше тебя никто не ждёт.']]);
 $('#black').style.opacity=1;await wait(2);showEnd('window')}
async function endNewDriver(){ghostOff();cineStart();player.dead=0;setObj('');
 place(npc.dench,player.x-30,player.y+30);shot(player.x,player.y,1.8,110,45,player.x,player.y,10,.6);
 await talk([['Человек в сером','Мальчик с телефоном. Ты его бросил. Он подойдёт.'],['','Из темноты выходит Дэнчик. Телефон светит ему в лицо. Глаза пустые.'],['Дэнчик','Всем привет, чат. Сегодня я... за рулём.','bad']]);
 await walkNPC(npc.dench,[{x:player.x-30,y:player.y+30},{x:player.x,y:player.y}],40);npc.dench.g.visible=false;A.door();
 player.dead=0;lock=1;const t0=gtime;await until(()=>{player.vx=Math.cos(player.a)*180;player.vy=Math.sin(player.a)*180;return gtime-t0>3});
 await talk([['','Жёлтое такси уезжает в метель. Ты остаёшься в гараже. Свободный. Один.'],['','Где-то в эфире: «Седьмой на линии. Новый Седьмой».']]);$('#black').style.opacity=1;await wait(2);showEnd('driver')}
async function endIce(){ghostOff();lock=1;setObj('');cineStart();
 await talk([['Человек в сером','К Лене... Хорошо, Седьмой. Это последний заказ.']]);
 $('#black').style.opacity=1;await wait(1.5);player.x=P.pondRoad.x;player.y=P.pondRoad.y;man.x=P.pond.x;man.y=P.pond.y+20;cam.x=man.x;cam.y=man.y;place(npc.lena,P.hole.x+14,P.hole.y,Math.PI);
 shot(P.hole.x,P.hole.y,1.2,80,40,P.hole.x,P.hole.y,10,.5,true);$('#black').style.opacity=0;
 await talk([['Лена','Ты приехал. Всё-таки приехал.'],['Серёга','Прости, что так поздно.'],['','Лёд под ногами больше не трещит. Он просто тихо расходится.']]);
 snowStop=1;A.thud();await wait(1.2);$('#black').style.opacity=1;await wait(2);showEnd('ice')}
async function endSilence(){cineStart();setObj('');shot(P.dacha13.x,P.dacha13.y,1.57,70,35,P.dacha13.x,P.dacha13.y-4,12,.5);
 await talk([['Зина','Конец смены, Седьмой.'],['','Щелчок. Рация замолкает. Впервые за десять лет — тишина.']]);
 A.thud();VO.stop();snowStop=1;dawnOn=1;A.dawn();npc.zina.g.visible=true;
 await L('','Снег перестаёт. Зина стоит у калитки одна. Следов, кроме её, на снегу нет.');await until(()=>dawn>=1);showEnd('silence')}
const ENDS={
 loop:['ПЕТЛЯ','23:47. Северный район. Минус двадцать три. Таксист просыпается за рулём у гаражей и не помнит, как сюда приехал. Седьмой выходит на смену. Снова.'],
 dawn:['РАССВЕТ','07:12. Соседи нашли на Садовой, 2 открытую дверь и следы на снегу. Одни. Ведущие от гаражей. В окне второго дома больше не горит свет: его больше некому ждать.'],
 window:['ПОГАСШЕЕ ОКНО','Ты соврал ей, когда она спросила. Она перестала ждать. Теперь ты бродишь по Северному району пешком, и ни одно окно не горит для тебя.'],
 driver:['НОВЫЙ ВОДИТЕЛЬ','Ты свободен. Но каждую ночь в 23:47 у гаражей просыпается за рулём парень с телефоном. Его стрим идёт до сих пор. В нём один зритель.'],
 ice:['ПОД ЛЬДОМ','Весной на Лесном пруду нашли две цепочки следов, уходящих к полынье. Одни — босые, маленькие. Другие — в ботинках. Обратно не вёл никто. Жёлтое такси до сих пор стоит у леса, и рация в нём молчит.'],
 silence:['ТИШИНА','Зина выключила рацию. Утром на Заводской, 13 нашли ржавую «седьмую» под брезентом и записку её почерком: «Смена окончена».']
};
function showEnd(k){
 state='end';cineEnd();lock=1;let f={};try{f=JSON.parse(localStorage.getItem('ns_end3')||'{}')}catch(e){}f[k]=1;try{localStorage.setItem('ns_end3',JSON.stringify(f))}catch(e){}const n=Object.keys(f).length;
 $('#endT').textContent=ENDS[k][0];$('#endP').textContent=ENDS[k][1];$('#again').textContent=k=='loop'?'НАЧАТЬ СМЕНУ СНОВА':'ИГРАТЬ СНОВА';
 $('#endS').textContent='Концовки: '+n+' из '+Object.keys(ENDS).length+(n<Object.keys(ENDS).length?' · ответы решают, какая будет следующей':'')+' · заработано '+money+' ₽';$('#end').style.display='flex'}

/* ================= SETUP / INPUT ================= */
function resetWorld(){
 seed=21;parked=[];
 for(let n=0;parked.length<64&&n<12000;n++){
  const x=180+R()*(WS-360),y=180+R()*(WS-360);
  if(isRoad(x,y)||inBld(x,y,26)||nearPOI(x,y,110)||inCem(x,y,20)||obst.some(o=>Math.hypot(o.x-x,o.y-y)<40)||parked.some(p=>Math.hypot(p.x-x,p.y-y)<60))continue;
  if(!inBld(x,y,70)&&R()<.7)continue;
  parked.push(mkCar(x,y,(R()<.5?0:Math.PI/2)+(R()-.5)*.25,{col:CC[parked.length%CC.length],snow:1,m:1.4,van:R()<.18}));
 }
 player=mkCar(P.start.x,P.start.y,0,{taxi:1});police=null;parts=[];reset3D();
}
function newGame(){
 gen++;W8.length=0;walkers.length=0;resetWorld();Q=[];cur=null;VO.stop();money=0;gmin=23*60+47;gtime=0;dawn=0;dawnOn=0;snowStop=0;lock=0;battery=100;stamina=1;mode='car';passenger=null;mirror='empty';tg=[];app=null;
 Object.assign(F,{honest:0,look:0,dench:null,told:false,paper:false,lena:0,fled:false,stage:0});sysReset();mayCar=false;leashArm=false;yardLock=false;for(const u of HUN){u.on=false;u.spd=46;u.h.g.visible=false}dieH(npc.pax,false);camera.near=20;camera.updateProjectionMatrix();A.musStop(1);stalkOn=false;stalkT=40;hT=40;for(const l of blackLamps)lampOff(l,false);blackLamps=[];
 ghostOff();dying=false;endWanted=null;chase=null;stream(false);setAct('');chEl.style.display='none';for(const k in npc)npc[k].g.visible=false;g13light.material.opacity=0;
 for(const b of B)if(b.gran){b.granW.visible=true;b.granG.material.opacity=.5}
 cam.x=player.x;cam.y=player.y;A.reset();WX.forced=-1;camera.clearViewOffset();CAMM.init=false;setCtl();$('#topR').style.display='flex';$('#keys').style.display=coarse?'none':'block';setTimeout(()=>$('#keys').style.display='none',25000);cineEnd();$('#black').style.opacity=0;$('#black').textContent='';state='play';
 story().catch(e=>{if(!(e instanceof Abort))console.error(e)});
}
function titleAudio(){if(state!='title')return;A.init();A.vols();A.mus('m_menu',.5,3);A.set('dogs',.26);A.set('wind',.34,.9)}
addEventListener('pointerdown',titleAudio);addEventListener('keydown',titleAudio);
(function sub(){setTimeout(()=>{if(state=='title'&&A.on){const j=$('#js');j.style.display='block';j.style.opacity=.13;A.play('whoosh',.35);if(Math.random()<.5)A.play(Math.random()<.5?'dogbark':'howl',.3,.9,8);setTimeout(()=>{j.style.display='none';j.style.opacity=''},90)}sub()},14000+Math.random()*12000)})();
$('#start').onclick=()=>{A.init();applyQS();A.musStop(1.5);A.set('dogs',0);$('#title').style.display='none';newGame();last=performance.now()};$('#keys').style.display='none';
let prevState='title',menuFrom=null;
const showOv=(id,on)=>$('#'+id).style.display=on?'flex':'none';
function pauseGame(){if(state!='play')return;prevState=state;state='pause';showOv('pause',1);if(A.on)A.c.suspend();VO.stop()}
function resumeGame(){showOv('pause',0);state='play';last=performance.now();if(A.on)A.c.resume()}
$('#pauseBtn').onclick=pauseGame;$('#pResume').onclick=resumeGame;
$('#pMenu').onclick=()=>{showOv('pause',0);if(A.on)A.c.resume();newGame();last=performance.now()};
let subId=null;const openSub=(id,from)=>{menuFrom=from;subId=id;if(from)showOv(from,0);else if(state=='play'){state='sub';VO.stop()}if(id=='case')renderCase();if(id=='ends')renderEnds();if(id=='settings')syncSet();showOv(id,1)};
const closeSub=id=>{showOv(id,0);subId=null;if(menuFrom)showOv(menuFrom,1);else if(state=='sub'){state='play';last=performance.now()}};
$('#pSettings').onclick=()=>openSub('settings','pause');$('#pCase').onclick=()=>openSub('case','pause');
$('#tSettings').onclick=()=>openSub('settings','title');$('#tCase').onclick=()=>openSub('case','title');$('#tEnds').onclick=()=>openSub('ends','title');$('#endCase').onclick=()=>openSub('case','end');
$('#setBack').onclick=()=>closeSub('settings');$('#caseBack').onclick=()=>closeSub('case');$('#endsBack').onclick=()=>closeSub('ends');
const SLK=['vol','mu','sfx','amb','vox','look'];
function syncSet(){for(const sg of document.querySelectorAll('#settings .seg[data-k]')){const k=sg.dataset.k;for(const b of sg.children)b.classList.toggle('on',+b.dataset.v==+QS[k])}
 for(const k of SLK){const el=$('#s_'+k);if(el){el.value=QS[k];const o=el.nextElementSibling;if(o&&o.tagName=='OUTPUT')o.textContent=QS[k]}}
 const pf=PROF[QS.q],custom=Object.keys(pf).some(k=>pf[k]!=QS[k]);$('#profNote').textContent=custom?'Профиль изменён вручную':'Профиль: '+['Низкое','Среднее','Высокое','Ультра'][QS.q]}
for(const sg of document.querySelectorAll('#settings .seg[data-k]'))sg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=sg.dataset.k,v=+b.dataset.v;QS[k]=v;if(k=='q'){Object.assign(QS,PROF[v]);if(IS_MOB&&v<2)QS.mr=0;AQ.lvl=0}if(k=='cam'){CAMM.m=v;CAMM.init=false}saveQS();syncSet();applyQS();if(A.on)A.click()});
for(const k of SLK){const el=$('#s_'+k);if(el)el.oninput=e=>{QS[k]=+e.target.value;saveQS();syncSet();applyQS()}}
for(const b of document.querySelectorAll('#setTabs button'))b.onclick=()=>{for(const x of document.querySelectorAll('#setTabs button'))x.classList.toggle('on',x===b);for(const pg of document.querySelectorAll('#settings .spage'))pg.style.display=pg.dataset.p==b.dataset.p?'block':'none';if(A.on)A.click()};
function applyQS(){VO.on=!!QS.v;safeSurf(!QS.f);if(A.on)A.vols();setShadows(QS.f==1&&AQ.lvl<5?QS.sh:0);CAMM.m=QS.cam;document.documentElement.style.setProperty('--bs',[.82,1,1.2][QS.btn]);devShow();resize()}
addEventListener('keydown',e=>{if(e.code=='Escape'){if(state=='sub'&&subId)closeSub(subId);else if(state=='play')pauseGame();else if(state=='pause')resumeGame()}});
$('#again').onclick=()=>{$('#end').style.display='none';newGame();last=performance.now()};
VO.on=!!QS.v;safeSurf(!QS.f);
for(const id of['paper','grave','log'])$('#'+id+'Ok').onclick=()=>{$('#'+id).style.display='none';state='play'};
try{const f=JSON.parse(localStorage.getItem('ns_end3')||'{}');$('#found').textContent=Object.keys(f).length+' / '+Object.keys(ENDS).length}catch(e){}
const coarse=matchMedia('(pointer:coarse)').matches;if(!coarse)$('#ctl').style.display='none';else $('#keys').style.display='none';
for(const[id,k]of[['left','l'],['right','r'],['gas','g'],['brake','b'],['run','run'],['hb','hb']]){const el=$('#'+id);
 const on=e=>{e.preventDefault();inp[k]=1;el.classList.add('on')},off=()=>{inp[k]=0;el.classList.remove('on')};
 el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('pointerleave',off)}
{const jz=$('#jz'),jb=$('#joy'),kn=$('#joy i');
 jz.addEventListener('pointerdown',e=>{e.preventDefault();joy.id=e.pointerId;joy.cx=e.clientX;joy.cy=e.clientY;const r=jz.getBoundingClientRect();jb.style.left=(e.clientX-r.left)+'px';jb.style.top=(e.clientY-r.top)+'px';jb.style.display='block';try{jz.setPointerCapture(e.pointerId)}catch(_){}});
 jz.addEventListener('pointermove',e=>{if(e.pointerId!==joy.id)return;let dx=e.clientX-joy.cx,dy=e.clientY-joy.cy;const d=Math.hypot(dx,dy),m=50;if(d>m){dx*=m/d;dy*=m/d}joy.x=dx/m;joy.y=dy/m;kn.style.transform=`translate(${dx}px,${dy}px)`});
 const up=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;kn.style.transform='';jb.style.display='none'};jz.addEventListener('pointerup',up);jz.addEventListener('pointercancel',up)}
const km={ArrowLeft:'kl',KeyA:'kl',ArrowRight:'kr',KeyD:'kr',ArrowUp:'kg',KeyW:'kg',ArrowDown:'kb',KeyS:'kb',Space:'kb',ShiftLeft:'kshift'};
addEventListener('keydown',e=>{if(km[e.code]){inp[km[e.code]]=1;e.preventDefault()}if((e.code=='KeyE'||e.code=='Enter')&&act.label)act.pressed=true;if(chEl.style.display=='flex'&&/^Digit[1-4]$/.test(e.code)){const b=chEl.children[+e.code.slice(5)-1];if(b&&b.tagName=='BUTTON')b.dispatchEvent(new Event('pointerdown'))}});
addEventListener('keyup',e=>{if(km[e.code])inp[km[e.code]]=0});
addEventListener('contextmenu',e=>e.preventDefault());
function setCtl(){const f=mode=='foot';$('#ctl').style.display=f||!coarse?'none':'flex';$('#jz').style.display=f&&coarse?'block':'none';$('#run').style.display=f&&coarse?'block':'none';
 const land=innerWidth>innerHeight;document.documentElement.style.setProperty('--dash',f?(land?'96px':'130px'):(land?'110px':'190px'));document.documentElement.style.setProperty('--top',f?'14px':(land?'70px':'64px'));$('#jhint').style.display=f&&coarse?'block':'none';setTimeout(()=>$('#jhint').style.display='none',5000);
 $('#keys').textContent=f?'WASD — идти · Shift — бежать · E — действие':'стрелки / WASD · пробел — тормоз · Shift — ручник · E — действие'}
{const c=$('#paperPh');c.width=300;c.height=120;const g=c.getContext('2d');g.fillStyle='#4b4840';g.fillRect(0,0,300,120);g.fillStyle='#d8d4c8';g.fillRect(0,80,300,40);
 g.fillStyle='#bfa64a';g.beginPath();g.moveTo(80,90);g.lineTo(90,70);g.lineTo(130,62);g.lineTo(180,62);g.lineTo(205,74);g.lineTo(225,78);g.lineTo(228,92);g.lineTo(80,94);g.fill();
 g.fillStyle='#222';g.beginPath();g.arc(110,94,9,0,TAU);g.arc(200,94,9,0,TAU);g.fill();g.fillStyle='#333';g.fillRect(140,66,30,10);
 const d=g.getImageData(0,0,300,120);for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*70,l=(d.data[i]+d.data[i+1]+d.data[i+2])/3;d.data[i]=d.data[i+1]=d.data[i+2]=l+n}g.putImageData(d,0,0)}
{const c=$('#gravePh');c.width=120;c.height=150;const g=c.getContext('2d');g.fillStyle='#b9ad8e';g.fillRect(0,0,120,150);g.fillStyle='#3a3226';g.beginPath();g.ellipse(60,70,24,30,0,0,TAU);g.fill();g.fillRect(22,100,76,50);g.fillStyle='#1d1914';g.fillRect(34,38,52,12);g.fillStyle='#e8e0cc';g.fillRect(44,64,8,3);g.fillRect(68,64,8,3);
 const d=g.getImageData(0,0,120,150);for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*50;d.data[i]+=n;d.data[i+1]+=n*.9;d.data[i+2]+=n*.7}g.putImageData(d,0,0)}

/* ================= UPDATE ================= */
function sparks(x,y,n,p){for(let i=0;i<n;i++){const a=R()*TAU,s=60+R()*p;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.25+R()*.4,t:'s'})}}
function snowPuff(x,y,vx,vy,k=1){parts.push({x,y,z:1,vx:vx*.25+(R()-.5)*70,vy:vy*.25+(R()-.5)*70,vz:30+R()*60*k,l:.6+R()*.5,t:'w'})}
function snowChunk(x,y,vx,vy,e){const a=R()*TAU,sp=40+R()*120*e;parts.push({x:x+(R()-.5)*10,y:y+(R()-.5)*10,z:3+R()*4,vx:vx*.45+Math.cos(a)*sp,vy:vy*.45+Math.sin(a)*sp,vz:60+R()*140*e,l:1.2+R()*.8,t:'c'})}
const PAXN={lena:()=>'Лена',san:()=>'Санитар',pax:()=>chase?'Нервный':'Виталя',dench:()=>'Дэнчик',gran:()=>'Баба Валя'};
function impact(imp,px,py,src){
 if(imp<70)return;sparks(px,py,Math.min(30,imp/12|0),imp*.8);shake=Math.max(shake,Math.min(14,imp/28));A.crash(imp);if(src=='p'){vehBump(Math.min(14,imp/30));if(QS.vib&&navigator.vibrate&&imp>120)try{navigator.vibrate(Math.min(120,imp/4|0))}catch(e){}}
 if(src=='p'&&passenger&&hitLines.length&&imp>120&&hitCd<=0){hitCd=3;tip+=.12;const it={who:(PAXN[passenger]||(()=>''))(),text:hitLines[(R()*hitLines.length)|0]};if(cur)Q.unshift(cur);Q.unshift(it);cur=null}
}
let latA=0;
function update(dt){
 gtime+=dt;gmin=dawnOn?Math.min(gmin+dt*45,31*60+12):gmin+dt/3.2;hitCd-=dt;if(chase)chase.t-=dt;
 const foot=mode=='foot';
 const steer=(inp.r||inp.kr)-(inp.l||inp.kl);
 const pin=(lock||foot||player.dead)?{gas:0,brake:0,steer:0}:{gas:inp.g||inp.kg,brake:inp.b||inp.kb,steer,hb:inp.hb||inp.kshift};
 steerV=lerp(steerV,pin.steer,Math.min(1,dt*6));
 const ov0=player.av*spd(player);
 stepCar(player,pin,dt);if((lock||foot||player.dead)&&!endWanted){const k=Math.max(0,1-4*dt);player.vx*=k;player.vy*=k;player.av*=k;player.brake=!player.dead&&!foot}
 latA=lerp(latA,ov0,Math.min(1,dt*8));
 if(police){const p=police,tx=player.x+player.vx*.5,ty=player.y+player.vy*.5,d=Math.hypot(player.x-p.x,player.y-p.y);
  const da=wrapA(Math.atan2(ty-p.y,tx-p.x)-p.a);p.max=d>550?520:d>250?400:350;
  if(spd(p)<25)p.stuck+=dt;else p.stuck=Math.max(0,p.stuck-dt);if(p.stuck>1.2){p.rev=1;p.stuck=0}if(p.rev>0)p.rev-=dt;
  stepCar(p,p.rev>0?{gas:0,brake:1,steer:-Math.sign(da)}:{gas:Math.abs(da)<2.1,brake:Math.abs(da)>2.1&&spd(p)>90,steer:clamp(da*2.2,-1,1)},dt);
  const[i1,x1,y1]=collideStatic(p);impact(i1,x1,y1,'c');const[i2,x2,y2]=collideCars(player,p);impact(i2,x2,y2,'p');
  if(chase){if(d<62&&spd(player)<130)chase.bust+=dt;else chase.bust=Math.max(0,chase.bust-dt*.6);warnEl.textContent=chase.bust>.3?'ПРИЖИМАЮТ':''}}
 for(const c of parked){const[ii,ix,iy]=collideCars(player,c);impact(ii,ix,iy,'p');if(police){const[j,jx,jy]=collideCars(police,c);impact(j,jx,jy,'c')}
  if(Math.abs(c.vx)+Math.abs(c.vy)+Math.abs(c.av)>.5){c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=c.av*dt;const k=Math.max(0,1-2.6*dt);c.vx*=k;c.vy*=k;c.av*=Math.max(0,1-3*dt);const[i3,x3,y3]=collideStatic(c);if(i3>120)impact(i3,x3,y3,'c');updParked(c)}}
 const[is,sx,sy]=collideStatic(player);impact(is,sx,sy,'p');
 for(const c of police?[player,police]:[player]){const fx=Math.cos(c.a),fy=Math.sin(c.a),s=spd(c);const w=[[c.x-fx*14-fy*9,c.y-fy*14+fx*9],[c.x-fx*14+fy*9,c.y-fy*14-fx*9]];
  if(!c.rw||s<=12)c.rw=w;else for(let i=0;i<2;i++)if(Math.hypot(w[i][0]-c.rw[i][0],w[i][1]-c.rw[i][1])>5){addTrack(c.rw[i][0],c.rw[i][1],w[i][0],w[i][1],4.5,c.road?.35:1);c.rw[i]=w[i]}
  if((!c.road&&s>90&&R()<.8)||c.slip>140){const k=R()<.5?0:1;snowPuff(w[k][0],w[k][1],-c.vx,-c.vy,c.road?.5:1)}
  for(const m of moundsNear(c.x,c.y)){if(m.h<.3)continue;const d=Math.hypot(m.x-c.x,m.y-c.y);if(d<m.r+12){const e=clamp(s/250,.2,1);m.h=Math.max(.18,m.h-.55-e*.3);setMound(m);for(let n=0;n<14+e*26;n++)snowChunk(m.x,m.y,c.vx,c.vy,e);c.vx*=.86;c.vy*=.86;shake=Math.max(shake,2+e*4);if(c===player)vehBump(6+e*8);A.play('steps',.7,.55+R()*.2,.5)}}}
 // on foot: joystick, screen-relative
 if(foot&&!dying&&!lock){let jx=joy.x+((inp.kr?1:0)-(inp.kl?1:0)),jy=joy.y+((inp.kb?1:0)-(inp.kg?1:0));const m=Math.min(1,Math.hypot(jx,jy));
  const running=(inp.run||inp.kshift)&&stamina>.05&&m>.35;stamina=clamp(stamina+(running?-dt*.3:dt*.18),0,1);
  if(m>.12){const ta=Math.atan2(jy,jx),d=wrapA(ta-man.a);man.a+=clamp(d,-9*dt,9*dt)}
  const sp=m>.3?m*(running?135:78):0;man.x+=Math.cos(man.a)*sp*dt;man.y+=Math.sin(man.a)*sp*dt;manPush(man);man.spd=sp;
  if(sp>5){man.stepT-=dt;if(man.stepT<=0){man.stepT=running?.28:.44;A.step(running);man.side^=1;const s=man.side?3:-3,fx=Math.cos(man.a),fy=Math.sin(man.a);addFoot(man.x,man.y,man.a,man.side?1:-1,'boot')}}}
 else man.spd=0;
 if(foot&&!cine.on&&!dying){const d=Math.hypot(man.x-player.x,man.y-player.y);if(!mayCar){if(d>62)leashArm=true;if(leashArm&&d<48){man.x=player.x+(man.x-player.x)/d*48;man.y=player.y+(man.y-player.y)/d*48;if(!toast.t2||gtime-toast.t2>4){toast.t2=gtime;toast('Рано возвращаться. Сначала дело.')}}}
  if(yardLock){man.x=clamp(man.x,2255,2905);man.y=clamp(man.y,560,1088)}}
 battery=foot?Math.max(0,battery-dt*.45):Math.min(100,battery+dt*6);
 torchOn=foot&&battery>0&&!(battery<20&&Math.random()<.15)&&!(fear>.65&&Math.random()<.08);
 // ghost
 if(ghost.on&&foot&&!dying){const dx=man.x-ghost.x,dy=man.y-ghost.y,d=Math.hypot(dx,dy);
  const lit=torchOn&&d<300&&Math.abs(wrapA(Math.atan2(ghost.y-man.y,ghost.x-man.x)-man.a))<.45;ghost.frozen=lit||!ghost.hunt;
  if(lit&&ghost.hunt){ghost.litT+=dt;if(ghost.litT>2.2){const r=200+R()*40,sa=(R()-.5)*1.2;ghost.x=man.x-Math.cos(man.a+sa)*r;ghost.y=man.y-Math.sin(man.a+sa)*r;ghost.litT=0;glitchT=.3;A.sting()}}
  else if(ghost.hunt){ghost.litT=Math.max(0,ghost.litT-dt);const s=ghost.spd*(1+.4*Math.sin(gtime*9));ghost.x+=dx/d*s*dt;ghost.y+=dy/d*s*dt;ghost.a=Math.atan2(dy,dx);ghostStep+=s*dt;if(ghostStep>9){ghostStep=0;ghost.side=-(ghost.side||1);addFoot(ghost.x,ghost.y,ghost.a,ghost.side,'bare')}}
  if(d>520&&ghost.hunt){ghost.x=man.x-Math.cos(man.a)*260;ghost.y=man.y-Math.sin(man.a)*260}
  fear=lerp(fear,clamp(1-d/330,0,1),Math.min(1,dt*3));
  if(d<14&&ghost.hunt)caught()}
 else fear=Math.max(0,fear-dt*.4);
 if(ghost.on&&ghost.car&&mode=='car'&&!dying&&!cine.on){const dx=player.x-ghost.x,dy=player.y-ghost.y,d=Math.max(1,Math.hypot(dx,dy)),v=spd(player),s=Math.min(310,Math.max(ghost.spd,v*.82)+(d<160?40:0));
  if(d>640){ghost.car=false;ghost.carT=0;ghostOff();A.play('whoosh',.8);toast('Оторвался!');fear=0}
  ghost.x+=dx/d*s*dt;ghost.y+=dy/d*s*dt;ghost.a=Math.atan2(dy,dx);ghost.frozen=false;ghost.vis=true;ghostStep+=s*dt;if(ghostStep>16){ghostStep=0;ghost.side=-(ghost.side||1);addFoot(ghost.x,ghost.y,ghost.a,ghost.side,'bare')}
  fear=lerp(fear,clamp(1-d/380,0,1),Math.min(1,dt*3));if(d<220&&Math.random()<dt*1.5)mirrorScareT=.3;if(d<28)caught()}
 grNear=0;
 for(const u of HUN){if(!u.on)continue;u.h.g.visible=true;u.h.eyes.color.setScalar(.6+.4*Math.random());if(!foot||dying||cine.on){animH(u.h,u.x,u.y,u.a,0,dt);continue}
  const dx=man.x-u.x,dy=man.y-u.y,d=Math.max(1,Math.hypot(dx,dy)),lit=torchOn&&d<300&&Math.abs(wrapA(Math.atan2(u.y-man.y,u.x-man.x)-man.a))<.45;u.h.frozen=lit;
  if(lit)animH(u.h,u.x,u.y,u.a,0,dt);else{const sp=u.spd*(1+.5*Math.sin(gtime*7+u.k));u.x+=dx/d*sp*dt;u.y+=dy/d*sp*dt;u.a=Math.atan2(dy,dx);u.st+=sp*dt;if(u.st>9){u.st=0;u.sd=-(u.sd||1);addFoot(u.x,u.y,u.a,u.sd,'bare')}animH(u.h,u.x,u.y,u.a,sp,dt)}
  if(d>600){u.x=man.x-dx/d*320;u.y=man.y-dy/d*320}
  fear=Math.max(fear,clamp(1-d/300,0,1));if(!lit)grNear=grNear?Math.min(grNear,d):d;if(d<14)caught()}
 if(ghost.on&&ghost.vis&&ghost.hunt&&!ghost.frozen){const d=Math.hypot((foot?man:player).x-ghost.x,(foot?man:player).y-ghost.y);grNear=grNear?Math.min(grNear,d):d}
 if(ghost.carT){ghost.carT-=dt;if(ghost.carT<=0){ghost.carT=0;ghost.car=false;ghostOff();A.play('whoosh',.8);toast('Отстал...')}}
 if(state=='play'&&mode=='car'&&stalkOn&&!cine.on&&!chase&&!ghost.on&&!talking()&&!app&&chEl.style.display!='flex'){hT-=dt;if(hT<=0){hT=32+Math.random()*34;const e=evPick(),fx=Math.cos(player.a),fy=Math.sin(player.a);
  if(e==0){A.knock();shake=5;say([['','Стук по крыше. Три раза. Ты едешь один.']])}
  else if(e==1){A.radio();glitchT=.3;say([['Зина','...Седьмой... ты не один в машине...','radio']])}
  else if(e==2&&!passenger){const m0=mirror;mirror='grey';A.sting();setTimeout(()=>{if(mirror=='grey')mirror=m0},650)}
  else if(e==5||e==6){const d=380;setGhost(player.x-fx*d,player.y-fy*d,{car:true,spd:140,catchMode:'car'});ghost.carT=22;A.play('growl',.8);mirrorScare(.5);toast('В зеркале — он. Бежит за машиной. Гони!')}
  else if(e==7){A.play('scrape',.9);shake=6;say([['','Кто-то ведёт ногтями по двери. Снаружи. На полном ходу.']])}
  else if(e==3){let k=0;for(const l of liveLamps){const dx=l.x-player.x,dy=l.y-player.y,dd=Math.hypot(dx,dy);if(dd<650&&dx*fx+dy*fy>0&&!l.off){const t=k++*180;setTimeout(()=>{if(!blackLamps.includes(l))lampOff(l)},t);setTimeout(()=>{if(!blackLamps.includes(l))lampOff(l,false)},5000+t)}}A.play('buzz',.7,.6,.5)}
  else if(e>=8)evRun(e);
  else{const x=player.x+fx*320,y=player.y+fy*320;trail([{x:x-fy*140,y:y+fx*140},{x:x+fy*140,y:y-fx*140}],9);A.play('whisper',.6,.9,2)}}}
 if(stalkOn&&!app&&mode=='car'&&!cine.on&&!chase&&state=='play'&&spd(player)>60){stalkT-=dt;if(stalkT<=0){stalkT=45+R()*45;const fx=Math.cos(player.a),fy=Math.sin(player.a),sd=R()<.5?-1:1,x=player.x+fx*340-fy*sd*70,y=player.y+fy*340+fx*sd*70;if(!inBld(x,y,20)){app={x,y,trig:0};trail([{x:x-fy*sd*120,y:y+fx*sd*120},{x,y}],9)}}}
 if(app&&mode=='car'){const d=Math.hypot(player.x-app.x,player.y-app.y),ang=Math.abs(wrapA(Math.atan2(app.y-player.y,app.x-player.x)-player.a));if(d<300&&ang<.5)app.trig+=dt;if(d<110||app.trig>.45){A.sting();glitchT=.4;scare=.9;app=null}}
 for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.vz!=null){q.vz-=380*dt;q.z+=q.vz*dt;if(q.z<.5){q.z=.5;q.vz*=-.25;q.vx*=.5;q.vy*=.5}}const fr=q.t=='c'?1.2:3;q.vx*=1-fr*dt;q.vy*=1-fr*dt;q.l-=dt;if(q.l<=0)parts.splice(i,1)}
 if(parts.length>700)parts.splice(0,parts.length-700);
 for(let i=walkers.length-1;i>=0;i--){const w=walkers[i];if(w.g!==gen){walkers.splice(i,1);continue}const t=w.pts[w.i];
  if(w.o.lead&&mode=='foot'&&Math.hypot(man.x-w.x,man.y-w.y)>95){animH(w.h,w.x,w.y,Math.atan2(t.y-w.y,t.x-w.x),0,dt);continue}
  const dx=t.x-w.x,dy=t.y-w.y,d=Math.hypot(dx,dy),st=w.sp*dt;
  if(d<=st){w.x=t.x;w.y=t.y;w.i++;if(w.i>=w.pts.length){walkers.splice(i,1);w.res();continue}}else{w.x+=dx/d*st;w.y+=dy/d*st}
  animH(w.h,w.x,w.y,Math.atan2(dy,dx),w.sp,dt);if(w.o.onStep)w.o.onStep(w)}
 const fo=mode=='car'?player:man;const lx=fo.x+(mode=='car'?player.vx*.38:Math.cos(man.a)*40),ly=fo.y+(mode=='car'?player.vy*.38:Math.sin(man.a)*40);
 cam.x=lerp(cam.x,lx,Math.min(1,3.2*dt));cam.y=lerp(cam.y,ly,Math.min(1,3.2*dt));
 shake=Math.max(0,shake-dt*30);glitchT-=dt;scare=Math.max(0,scare-dt*.8);mirrorScareT-=dt;if(dawnOn)dawn=Math.min(1,dawn+dt/9);
 pendV+=(-14*pend-1.6*pendV+latA*.0035)*dt;pend+=pendV*dt;
 if(streamOn){streamT-=dt;if(streamT<=0){streamT=streamPool=='phone'?.35+R()*.5:.7+R()*1.2;const pool=POOL[streamPool]||POOL.ride;chat(NICK[(R()*NICK.length)|0],pool[(R()*pool.length)|0])}}
 sysUpdate(dt);tickW();dlgUpd(dt);
 A.upd({gr:grNear,car:player,foot,sir:police?Math.hypot(player.x-police.x,player.y-police.y):0,fear:Math.max(fear,scare*.6),night:1-dawn,talk:!!cur,rpm:VEH.rpm,storm:WX.storm},dt);
}
async function caught(){dying=true;await jumpscare().catch(()=>{});
 if(ghost.catchMode=='car'){const fx=Math.cos(player.a),fy=Math.sin(player.a);ghost.x=player.x-fx*420;ghost.y=player.y-fy*420;player.vx*=.2;player.vy*=.2;say([['','Он отпустил. Пока.']],true);cur=null;dying=false;return}
 if(ghost.catchMode=='endA'){dying=false;endWanted='a';return}
 if(checkpoint){man.x=checkpoint.x;man.y=checkpoint.y;man.a=checkpoint.a}for(const u of HUN)if(u.on){u.x=u.sx;u.y=u.sy}ghost.x=ghost.spawn.x;ghost.y=ghost.spawn.y;ghost.litT=0;battery=Math.max(battery,60);
 say([['','Ты очнулся в снегу. Он где-то рядом.']],true);cur=null;dying=false}
