/* ================= SYSTEMS v10: car sim, cameras, radio, phone, navigator, case file, side orders, events, traffic, quality ================= */
const clockStr=()=>{const h=String(Math.floor(gmin/60)%24).padStart(2,'0'),m=String(Math.floor(gmin)%60).padStart(2,'0');return h+':'+m};
/* ---------- vehicle: gears, rpm, fuel, temperature, odometer, lights, wipers, heater, suspension ---------- */
const VEH={rpm:850,gear:'N',gi:1,fuel:.62,temp:34,odo:287413.2,lights:true,wip:false,wipPh:0,wipA:0,wipWas:0,heat:true,check:false,bz:0,bv:0,dashT:0};
const GR=[0,125,72,50,38,30];
function vehUpdate(dt){
 const fx=Math.cos(player.a),fy=Math.sin(player.a),vf=player.vx*fx+player.vy*fy,kmh=Math.abs(vf)*.3,gas=player.gas&&!player.dead;
 let rpm;if(vf<-4){VEH.gear='R';rpm=900+kmh*130}else if(kmh<1.5&&!gas){VEH.gear='N';VEH.gi=1;rpm=820+Math.sin(gtime*7)*25}
 else{let g=VEH.gi;const r=kmh*GR[g];if(r>(gas?4700:3100)&&g<5)g++;else if(r<1450&&g>1)g--;if(g!==VEH.gi){VEH.gi=g;VEH.shift=.18}VEH.gear=String(g);rpm=Math.max(gas?1300:900,kmh*GR[g])}
 if(VEH.shift>0){VEH.shift-=dt;rpm*=.82}if(player.dead)rpm=0;
 VEH.rpm=lerp(VEH.rpm,rpm,Math.min(1,dt*7));
 const dist=spd(player)*dt;VEH.odo+=dist*8.33e-5;VEH.fuel=Math.max(.06,VEH.fuel-dist*2.2e-6-(player.dead?0:dt*4e-6));
 VEH.temp=lerp(VEH.temp,player.dead?20:(86+(VEH.rpm>4500?7:0)-(VEH.heat?2:0)),dt/35);
 VEH.check=fear>.5||scare>.5||player.dead||(glitchT>0&&Math.random()<.5);
 if(VEH.wip||VEH.wipPh%TAU>.05){const p0=VEH.wipPh;VEH.wipPh+=dt*2.6;if(!VEH.wip&&Math.floor(VEH.wipPh/TAU)>Math.floor(p0/TAU))VEH.wipPh=0;if(Math.floor(VEH.wipPh/Math.PI)!==Math.floor(p0/Math.PI))A.wipe()}
 VEH.wipA=(1-Math.cos(VEH.wipPh))/2*1.5;
 // suspension: spring + kicks off-road and at speed
 const kick=(!player.road?.9:.12)*Math.min(1,spd(player)/250);VEH.bv+=(-70*VEH.bz-7*VEH.bv)*dt+(Math.random()-.5)*kick*60*dt;VEH.bz+=VEH.bv*dt;VEH.bz=clamp(VEH.bz,-.9,.9);
 if(A.on)A.loop2('fan','wind',mode=='car'&&VEH.heat&&!player.dead?.05:0,1.9,0);
}
const vehBump=k=>{VEH.bv+=k};
/* ---------- cameras: top (classic), chase, first person (cabin), inspect ---------- */
const CAMM={m:QS.cam|0,names:['Сверху','Сзади','Из салона','Осмотр'],yaw:0,pitch:0,ly:0,lp:0,h:0,orb:0,drag:null,idle:0,pos:new THREE.Vector3(),look:new THREE.Vector3(),init:false,fov:50,near:20};
function camCycle(){CAMM.m=(CAMM.m+1)%4;QS.cam=CAMM.m;saveQS();CAMM.init=false;CAMM.yaw=CAMM.pitch=0;toast('Камера: '+CAMM.names[CAMM.m]);A.click()}
const camMode=()=>state=='title'?-1:(cine.on||mode!='car')?0:CAMM.m;
cv.addEventListener('pointerdown',e=>{if(state!='play'||mode!='car'||CAMM.m<1)return;CAMM.drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{const d=CAMM.drag;if(!d||d.id!==e.pointerId)return;const k=.0035*QS.look/5,dx=(e.clientX-d.x)*k,dy=(e.clientY-d.y)*k;d.x=e.clientX;d.y=e.clientY;CAMM.idle=0;
 if(CAMM.m==3)CAMM.orb+=dx*1.6;else{CAMM.yaw=clamp(CAMM.yaw+dx,-2.5,2.5);CAMM.pitch=clamp(CAMM.pitch-dy,-.55,.45)}});
const camUp=e=>{if(CAMM.drag&&CAMM.drag.id===e.pointerId)CAMM.drag=null};cv.addEventListener('pointerup',camUp);cv.addEventListener('pointercancel',camUp);
const _cE=new THREE.Vector3(),_cT=new THREE.Vector3();
function camApply(dt,m){
 const a=player.a,fx=Math.cos(a),fy=Math.sin(a);
 if(!CAMM.init){CAMM.h=a;CAMM.init=true;CAMM.snap=1}
 CAMM.h+=wrapA(a-CAMM.h)*Math.min(1,dt*(m==2?11:3.2));
 if(!CAMM.drag){CAMM.idle+=dt;if(CAMM.idle>1.2&&m!=3){CAMM.yaw*=Math.max(0,1-dt*2);CAMM.pitch*=Math.max(0,1-dt*2)}}
 CAMM.ly=lerp(CAMM.ly,CAMM.yaw,Math.min(1,dt*10));CAMM.lp=lerp(CAMM.lp,CAMM.pitch,Math.min(1,dt*10));
 const sh=shake?(Math.random()-.5)*shake*(m==2?.05:.3):0;
 if(m==2){pM.g.updateMatrixWorld(true);_cE.set(-3.2,13.55,-4.5).applyMatrix4(pM.body.matrixWorld);
  const lean=clamp(latA*.00002,-.05,.05),yw=CAMM.h+CAMM.ly+lean,pt=-.07+CAMM.lp+pM.body.rotation.z*.5;
  camera.position.copy(_cE);camera.position.y+=sh;_cT.set(_cE.x+Math.cos(yw)*Math.cos(pt)*100,_cE.y+Math.sin(pt)*100,_cE.z+Math.sin(yw)*Math.cos(pt)*100);camera.lookAt(_cT);
  if(sh)camera.rotation.z+=sh*.02;return}
 if(m==1){const h=CAMM.h+CAMM.ly,d=78+spd(player)*.04;_cE.set(player.x-Math.cos(h)*d,30+CAMM.lp*-40,player.y-Math.sin(h)*d);
  if(CAMM.snap)CAMM.pos.copy(_cE);else CAMM.pos.lerp(_cE,Math.min(1,dt*5));_cT.set(player.x+fx*45,9,player.y+fy*45);if(CAMM.snap)CAMM.look.copy(_cT);else CAMM.look.lerp(_cT,Math.min(1,dt*8));
  camera.position.copy(CAMM.pos);camera.position.x+=sh;camera.lookAt(CAMM.look);CAMM.snap=0;return}
 if(m==3){if(!CAMM.drag)CAMM.orb+=dt*.18;const r=72;camera.position.set(player.x+Math.cos(CAMM.orb)*r,22+Math.sin(CAMM.orb*.7)*6,player.y+Math.sin(CAMM.orb)*r);camera.lookAt(player.x,8,player.y)}
}
/* ---------- radio ---------- */
const STATIONS=[{f:66.4,n:'РЕТРО-ВОЛНА',k:'synth'},{f:91.3,n:'НОЧНОЙ ЭФИР',k:'news'},{f:99.9,n:'КЛАССИКА 99.9',k:'track',tr:'m_piano'},{f:103.7,n:'ВОЛНА 103',k:'track',tr:'m_sad'},{f:107.0,n:'······',k:'numbers'}];
const RAD={on:false,f:91.3,vol:.65,sig:0,st:null,tune:null,rds:'',rdsI:0,rdsT:0,heard:{},heard7:0,built:false,next:0,chord:0,auto:0,ui:false,bul:null};
function radBuild(){if(RAD.built||!A.on)return;const C=A.c;RAD.built=true;
 RAD.out=C.createGain();RAD.out.gain.value=0;RAD.out.connect(A.mu);
 const hp=C.createBiquadFilter();hp.type='highpass';hp.frequency.value=260;const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3800;const pk=C.createBiquadFilter();pk.type='peaking';pk.frequency.value=1400;pk.gain.value=5;
 const ws=C.createWaveShaper(),cu=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cu[i]=Math.tanh(x*1.8)}ws.curve=cu;
 hp.connect(lp);lp.connect(pk);pk.connect(ws);ws.connect(RAD.out);RAD.inp=hp;
 RAD.sg=C.createGain();RAD.sg.gain.value=0;RAD.sg.connect(hp);
 const n=C.createBufferSource();n.buffer=A.nb;n.loop=true;const nf=C.createBiquadFilter();nf.type='bandpass';nf.frequency.value=2200;nf.Q.value=.5;RAD.ng=C.createGain();RAD.ng.gain.value=0;n.connect(nf);nf.connect(RAD.ng);RAD.ng.connect(hp);n.start()}
function radStation(){let best=null,bd=9;for(const s of STATIONS){const d=Math.abs(s.f-RAD.f);if(d<bd){bd=d;best=s}}return{s:bd<.45?best:null,sig:bd<.45?clamp(1-bd/.45,0,1):0}}
function radStop(){const st=RAD.st;if(!st)return;RAD.st=null;try{for(const n of st.nodes)n.stop&&n.stop()}catch(e){}try{st.g.disconnect()}catch(e){}}
function radStart(s){radStop();if(!s||!A.on)return;const C=A.c,g=C.createGain();g.connect(RAD.sg);const st={s,g,nodes:[],beat:0};RAD.st=st;RAD.next=C.currentTime+.1;RAD.rdsI=0;RAD.rdsT=0;
 if(s.k=='track'){A.mb=A.mb||{};const p=A.mb[s.tr]||(A.mb[s.tr]=fetch('snd/'+s.tr+'.mp3').then(r=>r.arrayBuffer()).then(b=>C.decodeAudioData(b)));p.then(bf=>{if(RAD.st!==st||!bf)return;const b=C.createBufferSource();b.buffer=bf;b.loop=true;b.connect(g);b.start(0,Math.random()*bf.duration);st.nodes.push(b)}).catch(()=>{})}
 if(s.k=='news'){const n=C.createBufferSource();n.buffer=A.nb;n.loop=true;const f1=C.createBiquadFilter();f1.type='bandpass';f1.frequency.value=600;f1.Q.value=6;const f2=C.createBiquadFilter();f2.type='bandpass';f2.frequency.value=1700;f2.Q.value=8;const vg=C.createGain();vg.gain.value=0;n.connect(f1);n.connect(f2);f1.connect(vg);f2.connect(vg);vg.connect(g);n.start();st.nodes.push(n);st.vg=vg;st.f1=f1;st.f2=f2}
 if(s.k=='numbers'&&A.buf.whisper){const w=C.createBufferSource();w.buffer=A.buf.whisper;w.loop=true;w.playbackRate.value=.7;const wg=C.createGain();wg.gain.value=.25;w.connect(wg);wg.connect(g);w.start();st.nodes.push(w)}}
const PENTA=[220,261.6,293.7,329.6,392,440,523.3,587.3];const CHORDS=[[110,220,261.6,329.6],[146.8,220,261.6,349.2],[98,196,246.9,293.7],[130.8,196,246.9,329.6]];
function radSchedule(){const st=RAD.st;if(!st)return;const C=A.c,now=C.currentTime;if(RAD.next<now-1)RAD.next=now;
 const note=(f,t,d,type,v,dest=st.g)=>{const o=C.createOscillator(),e=C.createGain();o.type=type;o.frequency.value=f;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.02);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(e);e.connect(dest);o.start(t);o.stop(t+d+.05)};
 while(RAD.next<now+.5){const t=RAD.next;
  if(st.s.k=='synth'){const ch=CHORDS[RAD.chord%4];if(st.beat%8==0)for(const f of ch)note(f,t,3.2,'triangle',.05);if(Math.random()<.55)note(PENTA[(Math.random()*PENTA.length)|0]*(Math.random()<.3?2:1),t,.9,'sine',.07);if(st.beat%2==0)note(55*(ch[0]/110),t,.5,'sine',.08);st.beat=(st.beat||0)+1;if(st.beat%8==0)RAD.chord++;RAD.next+=.43}
  else if(st.s.k=='news'){const on=Math.random()<.78,d=.12+Math.random()*.25;if(on){st.vg.gain.setValueAtTime(0,t);st.vg.gain.linearRampToValueAtTime(.9,t+.03);st.vg.gain.linearRampToValueAtTime(0,t+d);st.f1.frequency.setValueAtTime(400+Math.random()*500,t);st.f2.frequency.setValueAtTime(1200+Math.random()*1300,t)}RAD.next+=d+(on?.04:.25+Math.random()*.3)}
  else if(st.s.k=='numbers'){const seq=[7,3,1,2];const k=st.beat||0;if(k%5==4){note(880,t,.5,'sine',.06);note(660,t+.55,.5,'sine',.06);RAD.next+=2}else{const n=seq[k%5];for(let i=0;i<n;i++)note(1040,t+i*.16,.09,'square',.035);RAD.next+=n*.16+.9}st.beat=k+1}
  else RAD.next+=1}}
function radNews(){const L=['Метель: до минус двадцати семи. Порывы ветра до двадцати метров в секунду.','Дорожные службы: на Заводской гололёд. Будьте осторожны.','Синоптики: снегопад продлится до утра.','Точное время — '+clockStr()+'. Вы слушаете «Ночной эфир».'];
 if(F.dench)L.push('#p_dench#Разыскивается Денис Ш., 19 лет, блогер. Последняя трансляция — из больницы №3.');
 if(F.stage>=3)L.push('#p_volkov#Ровно десять лет назад в эту ночь пропал таксист Сергей Волков, позывной «Седьмой».');
 if(F.stage>=4)L.push('#p_lena#Лесной пруд: лёд опасен. В 2016 году здесь пропала Елена К., 24 года.');return L}
function radSetOn(on){radBuild();if(!RAD.built)return;RAD.on=on;A.click();if(on){A.play('static',.25,1.2,.3);const r=radStation();RAD.sig=r.sig;radStart(r.s)}else radStop();radUI()}
function radTune(dir){radBuild();if(!RAD.built)return;if(!RAD.on)radSetOn(true);const fs=STATIONS.map(s=>s.f);let to=dir>0?fs.find(f=>f>RAD.f+.05):[...fs].reverse().find(f=>f<RAD.f-.05);if(to==null)to=dir>0?fs[0]:fs[fs.length-1];RAD.tune={from:RAD.f,to,t:0};A.play('static',.3,1,.6)}
function radVol(d){RAD.vol=clamp(RAD.vol+d,0,1);radUI();A.click()}
function radUpdate(dt){if(!RAD.built)return;const C=A.c;
 if(RAD.tune){RAD.tune.t+=dt/.6;RAD.f=lerp(RAD.tune.from,RAD.tune.to,Math.min(1,RAD.tune.t));if(RAD.tune.t>=1){RAD.f=RAD.tune.to;RAD.tune=null}}
 const r=radStation();if(RAD.on&&(r.s?r.s:null)!==(RAD.st?RAD.st.s:null))radStart(r.s);
 const storm=typeof WX!='undefined'?WX.storm:0,crack=Math.random()<.02+storm*.03?.6:0,sig=clamp(r.sig-storm*.15-(mode=='foot'?.4:0),0,1)*(1-crack*.5);RAD.sig=sig;
 const duck=(cur||Q.length)?.28:1,t=C.currentTime;RAD.out.gain.setTargetAtTime(RAD.on?RAD.vol*duck*.9:0,t,.08);RAD.sg.gain.setTargetAtTime(sig,t,.05);RAD.ng.gain.setTargetAtTime(RAD.on?(1-sig)*.22+crack*.15+.015:0,t,.04);
 if(RAD.on)radSchedule();
 // RDS text + listening-based discoveries
 RAD.rdsT-=dt;const s=RAD.st&&RAD.st.s;
 if(RAD.on&&s&&RAD.rdsT<=0){RAD.rdsT=6;if(s.k=='news'){const L=radNews();RAD.bul=L[RAD.rdsI++%L.length]}else RAD.bul=s.k=='numbers'?'7 · 3 · 1 · 2 · 7 · 3 · 1 · 2':s.k=='synth'?'Ночная лирика · без рекламы':'Ночной концерт · '+s.n;radUI()}
 if(RAD.on&&s&&sig>.5){if(s.k=='numbers'){RAD.heard7+=dt;if(RAD.heard7>9)evidence('r_radio')}
  if(s.k=='news'&&RAD.bul&&RAD.bul[0]=='#'){const id=RAD.bul.split('#')[1];RAD.heard[id]=(RAD.heard[id]||0)+dt;if(RAD.heard[id]>3)evidence(id)}}
 if(RAD.auto>0){RAD.auto-=dt;if(RAD.auto<=0&&RAD.on)radSetOn(false)}
}
const radTxt=()=>{const b=RAD.bul||'';return b[0]=='#'?b.split('#')[2]:b};
function radUI(){const p=$('#radioP');if(!p)return;p.querySelector('.rf').textContent=RAD.on?RAD.f.toFixed(1):'--.-';const s=radStation().s;p.querySelector('.rn').textContent=RAD.on?(s?s.n:'шум эфира'):'выключено';p.querySelector('.rt').textContent=RAD.on?radTxt():'';p.querySelector('.rv').style.width=(RAD.vol*100)+'%';$('#tRad')&&$('#tRad').classList.toggle('on',RAD.on);p.querySelector('.rp').classList.toggle('on',RAD.on)}
/* ---------- phone: messages, orders, contacts, photos, notes, case, map, camera ---------- */
const PH={sms:[],orders:[],notes:[],photos:[],cur:null,app:'home',unread:0,calls:{},snap:false,from:'play'};
function phMsg(from,text,silent){PH.sms.unshift({from,text,t:clockStr(),read:!!silent});if(!silent){PH.unread++;A.don&&A.don();toast('✉ '+from+': '+text.slice(0,38)+(text.length>38?'…':''))}phBadge();if(state=='phone')phRender()}
function phNote(t){if(!PH.notes.includes(t)){PH.notes.unshift(t)}}
function phBadge(){const b=$('#phBadge');if(b){b.textContent=PH.unread||'';b.style.display=PH.unread?'grid':'none'}if(CK.phoneScr)CK.phoneScr.material.color.setHex(PH.unread?0x1d3a66:0x0c1a26)}
function phOpen(app='home'){if(state!='play'&&state!='pause')return;if(state=='pause')showOv('pause',0);PH.from=state;state='phone';PH.app=app;if(VO)VO.stop();A.set('engine',.15,.6);showOv('phone',1);phRender()}
function phClose(){showOv('phone',0);if(PH.from=='pause'){state='pause';showOv('pause',1)}else{state='play';last=performance.now()}}
const CONTACTS=[['zina','Диспетчер «Зина-Такси»','📻'],['home','Дом','🏠'],['lena','Лена ❄','♡'],['mih','Михалыч (депо)','🔧'],['mom','Мама','☎']];
function phCall(id){phClose();if(cine.on||talking()||chEl.style.display=='flex'){toast('Сейчас не до звонков');return}
 const n=(PH.calls[id]=(PH.calls[id]||0)+1);const beep=k=>{for(let i=0;i<k;i++)A.tone(425,.9,'sine',.05,0,i*1.6)};
 if(id=='zina'){A.radio();const L=['Седьмой, я на связи. Работай. Эфир не занимай.','Не звони на сотовый, Серёж. Рация есть. Рация надёжнее.','Седьмой... у тебя в трубке снег шуршит. Ты где стоишь?','Я тут, Серёжа. Я всегда тут.'];say([['Зина',L[(n-1)%L.length],'radio']])}
 else if(id=='home'){beep(3);setTimeout(()=>{if(state!='play')return;if(n==1){A.play('whisper',.6,.8,3);say([['Трубка','...Седьмой? Ты опять звонишь домой. Здесь никого нет уже десять лет.','bad']]);evidence('r_call')}else say([['','Длинные гудки. Потом щелчок — и тишина, в которой кто-то дышит.']])},4800)}
 else if(id=='lena'){beep(2);setTimeout(()=>{if(state!='play')return;if(F.lena||F.stage>=5)say([['Лена','Я жду у полыньи, Серёжа. Здесь тихо.','bad']]);else say([['','«Номер, который вы набрали, не существует». Но ты помнишь его наизусть.']])},3300)}
 else if(id=='mih'){beep(4);setTimeout(()=>{if(state=='play')say([['','Абонент недоступен. Будка сторожа в депо давно без света.']])},6400)}
 else{beep(5);setTimeout(()=>{if(state=='play')say([['Серёга','...Не берёт. Ночь же. Спит, наверное.']])},8000)}}
function phSnap(){phClose();PH.snap=true;A.play('tape',.35,2.2)}
function phCapture(){PH.snap=false;try{const c=document.createElement('canvas');const w=360,h=Math.round(w*innerHeight/innerWidth);c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(cv,0,0,w,h);
  const near=ghost.vis&&Math.hypot(ghost.x-(mode=='foot'?man:player).x,ghost.y-(mode=='foot'?man:player).y)<700,haunt=near||(F.stage>=2&&Math.random()<.22);
  if(haunt){const x=w*(.25+Math.random()*.5),y=h*.62,s=h*.28;g.save();g.globalAlpha=.42;g.filter='blur(1.4px)';g.fillStyle='#b9b6ad';g.beginPath();g.ellipse(x,y-s*.82,s*.09,s*.13,0,0,TAU);g.fill();g.fillStyle='#3a3b3e';g.fillRect(x-s*.13,y-s*.68,s*.26,s*.68);g.fillStyle='#000';g.beginPath();g.arc(x-s*.035,y-s*.84,s*.018,0,TAU);g.arc(x+s*.035,y-s*.84,s*.018,0,TAU);g.fill();g.restore()}
  const im=g.getImageData(0,0,w,h);for(let i=0;i<im.data.length;i+=4){const n=(Math.random()-.5)*26;im.data[i]+=n;im.data[i+1]+=n;im.data[i+2]+=n}g.putImageData(im,0,0);
  g.font="12px 'PT Mono',monospace";g.fillStyle='#ffb46a';g.fillText('13.12 '+clockStr(),8,h-8);
  PH.photos.unshift({src:c.toDataURL('image/jpeg',.72),t:clockStr(),haunt});if(PH.photos.length>12)PH.photos.pop();toast('Снимок сохранён');
  if(haunt){setTimeout(()=>{toast('На снимке кто-то есть');A.sting()},900);evidence('ph_ghost')}}catch(e){toast('Камера не отвечает')}}
const APPS=[['msgs','Сообщения','✉'],['orders','Заказы','🚕'],['contacts','Контакты','☎'],['photos','Фото','▣'],['notes','Заметки','✎'],['case','Дело №7','§'],['map','Навигатор','⌖'],['cam','Камера','◉']];
function phEl(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function phRender(){const S=$('#phS'),T=$('#phTitle');S.innerHTML='';$('#phTime').textContent=clockStr();$('#phBat').textContent=Math.round(battery)+'%';
 const ap=APPS.find(a=>a[0]==PH.app);T.textContent=ap?ap[1]:'';
 if(PH.app=='home'){T.textContent='';const g=phEl('div','phGrid');for(const a of APPS){const b=phEl('button','phApp');const i=phEl('i',null,a[2]);b.append(i,phEl('span',null,a[1]));if(a[0]=='msgs'&&PH.unread){const bd=phEl('b','phB',PH.unread);b.append(bd)}b.onclick=()=>{A.click();if(a[0]=='case'){phClose();openSub('case',state=='pause'?'pause':null)}else{PH.app=a[0];phRender()}};g.append(b)}S.append(g);
  const w=phEl('div','phWid');w.append(phEl('b',null,clockStr()),phEl('span',null,'13 декабря · Северный район · '+Math.round(-23-WX.storm*4)+'°'),phEl('span',null,'Баланс: '+money.toLocaleString('ru-RU')+' ₽'));S.prepend(w);return}
 if(PH.app=='msgs'){PH.unread=0;phBadge();if(!PH.sms.length)S.append(phEl('p','phE','Сообщений нет'));for(const m of PH.sms){const d=phEl('div','phMsg'+(m.from=='Неизвестный'?' bad':''));d.append(phEl('b',null,m.from),phEl('small',null,m.t),phEl('p',null,m.text));S.append(d)}}
 else if(PH.app=='orders'){if(PH.cur){const d=phEl('div','phMsg cur');d.append(phEl('b',null,'Сейчас: '+PH.cur.who),phEl('p',null,PH.cur.from+' → '+(PH.cur.to||'…')));S.append(d)}
  if(!PH.orders.length&&!PH.cur)S.append(phEl('p','phE','Заказов пока нет'));let sum=0;for(const o of PH.orders){sum+=o.fare;const d=phEl('div','phMsg');d.append(phEl('b',null,o.who+' · '+(o.fare?o.fare+' ₽':'без оплаты')),phEl('small',null,o.t+' · '+o.type),phEl('p',null,o.from+' → '+o.to));S.append(d)}
  if(PH.orders.length)S.append(phEl('p','phE','Итого за смену: '+sum.toLocaleString('ru-RU')+' ₽ · поездок: '+PH.orders.length))}
 else if(PH.app=='contacts'){for(const c of CONTACTS){const d=phEl('button','phRow');d.append(phEl('i',null,c[2]),phEl('span',null,c[1]),phEl('em',null,'вызов'));d.onclick=()=>phCall(c[0]);S.append(d)}}
 else if(PH.app=='photos'){const base=[];if(CASE.grave)base.push({c:$('#gravePh'),t:'Памятник · кладбище'});if(CASE.paper)base.push({c:$('#paperPh'),t:'Газета · 14.12.2016'});
  if(!PH.photos.length&&!base.length)S.append(phEl('p','phE','Нет фотографий. Открой «Камеру», чтобы сделать снимок.'));const g=phEl('div','phPics');
  for(const p of PH.photos){const f=phEl('figure');const im=new Image();im.src=p.src;f.append(im,phEl('figcaption',null,p.t+(p.haunt?' · ?':'')));g.append(f)}
  for(const p of base){const f=phEl('figure');const im=new Image();try{im.src=p.c.toDataURL()}catch(e){}f.append(im,phEl('figcaption',null,p.t));g.append(f)}S.append(g)}
 else if(PH.app=='notes'){const L=PH.notes.concat(DED.filter(d=>dedOk(d)).map(d=>'Связь: '+d.t+' — '+d.x));if(!L.length)S.append(phEl('p','phE','Пусто. Заметки появятся по ходу смены.'));for(const n of L)S.append(phEl('p','phNote',n))}
 else if(PH.app=='map'){const c=document.createElement('canvas');c.className='phMap';S.append(c);const w=c.width=S.clientWidth*dpr||600,h=c.height=Math.round(w*1.05);c.style.height=Math.round(h/dpr)+'px';mapDraw(c.getContext('2d'),w,h);
  const info=phEl('p','phE',NAV.route.length?'До цели: '+(NAV.len/10/1000).toFixed(1)+' км · ~'+NAV.eta+' мин':'Нет активного маршрута');S.append(info)}
 else if(PH.app=='cam'){const b=phEl('button','phBig','◉  Сделать снимок');b.onclick=phSnap;S.append(phEl('p','phE','Камера снимет то, что сейчас видно на экране. Иногда на снимках оказывается больше, чем видно глазом.'),b)}}
$('#phHome').onclick=()=>{A.click();PH.app='home';phRender()};$('#phBack').onclick=()=>{A.click();if(PH.app=='home')phClose();else{PH.app='home';phRender()}};$('#phX').onclick=phClose;
/* ---------- navigator: shortest route along the road grid ---------- */
const NAV={route:[],len:0,eta:0,t:0,ghost:null};
function roadProj(x,y){let b=null;for(const c of RC){const px=clamp(x,150,WS-150),d=Math.abs(y-c)+Math.abs(x-px);if(!b||d<b.d)b={x:px,y:c,d,hor:1,c,t:px};const py=clamp(y,150,WS-150),d2=Math.abs(x-c)+Math.abs(y-py);if(d2<b.d)b={x:c,y:py,d:d2,hor:0,c,t:py}}return b}
function navRoute(sx,sy,tx,ty){const s=roadProj(sx,sy),e=roadProj(tx,ty),N=RC.length,nodes=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)nodes.push({x:RC[i],y:RC[j]});
 const S=nodes.length,E=S+1;nodes.push({x:s.x,y:s.y},{x:e.x,y:e.y});const adj=nodes.map(()=>[]);const link=(a,b)=>{const d=Math.abs(nodes[a].x-nodes[b].x)+Math.abs(nodes[a].y-nodes[b].y);adj[a].push([b,d]);adj[b].push([a,d])};
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){const k=i*N+j;if(i<N-1)link(k,k+N);if(j<N-1)link(k,k+1)}
 const attach=(p,id)=>{const ci=RC.indexOf(p.c);for(let m=0;m<N;m++){const lo=m>0?RC[m-1]:-1e9;if(p.t>=lo&&p.t<=RC[m]){link(id,p.hor?m*N+ci:ci*N+m);if(m>0)link(id,p.hor?(m-1)*N+ci:ci*N+m-1)}}if(p.t>RC[N-1])link(id,p.hor?(N-1)*N+ci:ci*N+N-1)};
 attach(s,S);attach(e,E);if(s.hor==e.hor&&s.c==e.c)link(S,E);
 const dist=nodes.map(()=>1e12),prev=nodes.map(()=>-1),done=nodes.map(()=>false);dist[S]=0;
 for(;;){let u=-1;for(let i=0;i<nodes.length;i++)if(!done[i]&&(u<0||dist[i]<dist[u]))u=i;if(u<0||dist[u]>=1e12||u==E)break;done[u]=true;for(const[v,d]of adj[u])if(dist[u]+d<dist[v]){dist[v]=dist[u]+d;prev[v]=u}}
 const path=[];for(let u=E;u>=0;u=prev[u])path.unshift(nodes[u]);return[{x:sx,y:sy},...path,{x:tx,y:ty}]}
function navUpdate(dt){NAV.t-=dt;if(NAV.ghost){NAV.ghost.t-=dt;if(NAV.ghost.t<=0)NAV.ghost=null}if(NAV.t>0)return;NAV.t=.5;
 const t=tg[0];if(!t||mode!='car'||t.p===carP){NAV.route=[];return}const r=navRoute(player.x,player.y,t.p.x,t.p.y);let L=0;for(let i=1;i<r.length;i++)L+=Math.hypot(r[i].x-r[i-1].x,r[i].y-r[i-1].y);
 NAV.route=r;NAV.len=L;NAV.eta=Math.max(1,Math.round(L/170/3.2))}
const POIN={bar:1,dom5:1,dom2:1,vokzal:1,hospGate:1,cemGate:1,kiosk:1,depot:1,dachaRoad:1,z13:1,pondRoad:1,square:1};
function mapDraw(g,w,h){const S=Math.min(w,h)/WS*.98,ox=(w-WS*S)/2,oy=(h-WS*S)/2;g.fillStyle='#05080b';g.fillRect(0,0,w,h);
 g.strokeStyle='#26384a';g.lineWidth=Math.max(2,110*S);for(const r of roads){g.beginPath();if(r[2]>r[3]){g.moveTo(ox+r[0]*S,oy+(r[1]+60)*S);g.lineTo(ox+(r[0]+r[2])*S,oy+(r[1]+60)*S)}else{g.moveTo(ox+(r[0]+60)*S,oy+r[1]*S);g.lineTo(ox+(r[0]+60)*S,oy+(r[1]+r[3])*S)}g.stroke()}
 g.fillStyle='#152231';for(const b of B)g.fillRect(ox+b.x*S,oy+b.y*S,b.w*S,b.h*S);
 g.fillStyle='#8d929b';g.font=Math.round(10*dpr)+"px 'PT Mono',monospace";g.textAlign='center';for(const k in POIN){const p=P[k];g.fillText(p.n,ox+p.x*S,oy+p.y*S-6*dpr)}
 if(NAV.route.length){g.strokeStyle='rgba(63,169,255,.9)';g.lineWidth=3*dpr;g.beginPath();NAV.route.forEach((p,i)=>{const x=ox+p.x*S,y=oy+p.y*S;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
 for(const t of tg){g.fillStyle=`rgb(${t.c})`;g.beginPath();g.arc(ox+t.p.x*S,oy+t.p.y*S,5*dpr,0,TAU);g.fill()}
 const f=mode=='foot'?man:player;g.fillStyle='#57e6c0';g.beginPath();g.arc(ox+f.x*S,oy+f.y*S,5*dpr,0,TAU);g.fill()}
/* ---------- case file v2: categories, people, connections ---------- */
const ECAT={mirror:'obs',phone:'rec',steps:'item',log:'doc',cap:'item',ring:'item',tag:'doc',dent:'obs',grave:'ph',paper:'doc',tape:'rec'};
EVD.push(['t_vit','Показания: Виталя','«В пятом доме лифт по ночам сам ездит. Открылся на моём этаже — пустой. Снег на полу. Мокрые следы. Босые».','show'],
 ['t_san','Показания: санитар','«В ночь на 14-е к нам привезли таксиста. Без документов, иней на ресницах. Через час остыл, ещё через час пропал с каталки».','show'],
 ['t_gran','Показания: Баба Валя','Внук таксовал, седьмой номер. Уехал в такую же ночь и не вернулся. Гроб хоронили пустой.','show'],
 ['t_lena','Показания: Лена','Ждала на пруду в полночь 13-го. Он не приехал. Пошла навстречу по тонкому льду.','show'],
 ['t_nerv','Показания: нервный пассажир','«Десять лет назад он сел к таксисту на Заводской. Таксиста не нашли. Ему всегда нужен водитель».','show'],
 ['t_watch','Показания: сторож гаражей','Пётр Ильич: в ночь на 14.12.2016 жёлтое такси въехало в бокс 13. В салоне были двое. Утром — пустая машина.','show'],
 ['t_nurse','Показания: медсестра','Ольга: каждый год 13 декабря в седьмую палату областной ложится женщина по имени Зинаида. С рацией.','show'],
 ['t_cop','Показания: майор Кравцов','«Дело №7 так и висит. Таксист, девчонка с пруда, теперь блогеры. На Заводской в ту ночь был наезд. Тела не нашли».','show'],
 ['cash','Влажные купюры','Пассажирка в чёрном расплатилась деньгами образца 2016 года. Купюры мокрые, как из-подо льда.','item'],
 ['r_radio','Перехват: 107.0 FM','Каждую ночь женский голос читает числа: семь, три, один, два. Три двенадцать.','rec'],
 ['r_call','Звонок с домашнего','«Не возвращайся в машину, Серёжа. Он уже сидит в ней». — «Кто это?» — «Это ты. Только позже».','rec'],
 ['ph_ghost','Снимок с телефона','На фотографии, сделанной этой ночью, стоит высокий человек в сером. Глазами его не было видно.','ph'],
 ['p_volkov','Волков Сергей Андреевич','27 лет. Водитель «Зина-Такси», позывной «Седьмой». Пропал в ночь на 14.12.2016. Объявлен в розыск.','per'],
 ['p_lena','Елена К.','24 года. Пропала у Лесного пруда в ночь на 13.12.2016. Белое пальто. Тело не найдено.','per'],
 ['p_dench','Денис «Дэнчик» Ш.','19 лет, блогер. Последняя трансляция — из больницы №3. Зрителей в конце эфира: один.','per']);
for(const e of EVD)if(!e[3])e[3]=ECAT[e[0]]||'item';
const CATN={item:'Улика',obs:'Наблюдение',doc:'Документ',rec:'Запись',ph:'Фото',show:'Показания',per:'Пропавший'};
const DED=[{id:'c_312',need:['log','r_radio'],t:'03:12',x:'Числа в эфире 107.0 и время в журнале совпадают. Всё повторяется в 03:12.'},
 {id:'c_self',need:['cap','grave','p_volkov'],t:'Волков — это ты',x:'Шапка с вышивкой, фото на памятнике, ориентировка. Пропавший таксист и есть Седьмой.'},
 {id:'c_lena',need:['ring','t_lena'],t:'Кольцо',x:'Он ехал к Лене с кольцом. Лена пошла навстречу по льду. Кольцо осталось в полынье.'},
 {id:'c_body',need:['t_san','steps','tag'],t:'Тело ушло само',x:'Из морга пропал таксист. Босые следы ведут к гаражам. Бирка: палата 7.'},
 {id:'c_grey',need:['t_nerv','dent'],t:'Наезд на Заводской',x:'Пассажир в сером сказал «гони». На Заводской кого-то сбили. Тела не нашли — его не было.'},
 {id:'c_box',need:['t_watch','tape'],t:'Бокс 13',x:'В гараж въехали двое. Утром — пустая машина и поцарапанные изнутри двери.'},
 {id:'c_zina',need:['t_nurse','tape'],t:'Зина знала',x:'Зина держит рацию включённой десять лет и каждый год возвращается в палату 7.'}];
const dedOk=d=>d.need.every(k=>CASE[k]);
const caseScore=()=>DED.filter(dedOk).length;
let dedKnown=null;
function caseCheck(){const ok=DED.filter(dedOk).map(d=>d.id);if(!dedKnown){dedKnown=new Set(ok);return}for(const id of ok)if(!dedKnown.has(id)){dedKnown.add(id);const d=DED.find(x=>x.id==id);setTimeout(()=>{toast('Дело №7 · новая связь: '+d.t);A.play('tape',.4,.8)},3400)}}
caseCheck();
let caseTab='item';
function caseRender(){const L=$('#caseList');L.innerHTML='';const tabs=[['item','Улики'],['show','Показания'],['doc','Документы'],['per','Люди'],['ded','Связи']];
 const found=EVD.filter(e=>CASE[e[0]]).length;$('#caseCnt').textContent='Собрано: '+found+' / '+EVD.length+' · связей: '+caseScore()+' / '+DED.length;
 const tb=$('#caseTabs');tb.innerHTML='';for(const[k,n]of tabs){const b=phEl('button',caseTab==k?'on':'',n);b.onclick=()=>{caseTab=k;caseRender();A.click()};tb.append(b)}
 if(caseTab=='ded'){for(const d of DED){const ok=dedOk(d),have=d.need.filter(k=>CASE[k]).length;const c=phEl('div','card'+(ok?' ded':' lock'));c.append(phEl('b',null,ok?d.t:'Связь не найдена'),phEl('p',null,ok?d.x:'Нужно улик: '+have+' / '+d.need.length));L.append(c)}
  const s=caseScore();L.append(phEl('p','caseHint',s>=3?'Ты знаешь достаточно, чтобы сказать ему правду в гараже №13.':'Найди хотя бы три связи — тогда в финале появится новый ответ.'));return}
 const cats=caseTab=='item'?['item','obs','ph']:caseTab=='doc'?['doc','rec']:[caseTab];
 EVD.filter(e=>cats.includes(e[3])).forEach(e=>{const ok=CASE[e[0]];const c=phEl('div','card'+(ok?'':' lock'));const st=phEl('i','tag',CATN[e[3]]);c.append(st,phEl('b',null,ok?e[1]:'Не найдено'),phEl('p',null,ok?e[2]:'Материал ещё не собран.'));L.append(c)})}
/* ---------- endings: new «case closed» ending ---------- */
ENDS.case=['ДЕЛО ЗАКРЫТО','Ты разложил перед ним всё: журнал, бирку, кольцо, газету, числа из эфира. Он слушал молча. В 03:12 рация в гараже №13 замолчала сама. Утром следователь нашёл на капоте папку «Дело №7». На последней странице твоим почерком: «Раскрыто. Седьмой с линии ушёл».'];
async function endCase(){ghostOff();lock=1;setObj('');cineStart();shot(955,1790,2.2,70,30,955,1780,18,.8);
 await talk([['Серёга','Тринадцатое декабря шестнадцатого. Ты сел ко мне на Заводской и сказал: «гони».'],['Серёга','Я сбил человека. Вышел — а на дороге никого. Потому что на дороге был я.'],['Серёга','Лена ждала на льду. Зина ждёт в эфире. Бабушка ждёт у окна. А ты — это то, что я там оставил.'],['Человек в сером','...Ты всё понял, Седьмой.'],['','Он снимает шапку. Под ней — твоё лицо. Оно улыбается. Потом его просто нет.']]);
 snowStop=1;dawnOn=1;A.dawn();A.radio();await L('Зина','Седьмой... конец смены. Слышишь? Конец смены.','radio');await until(()=>dawn>=1);showEnd('case')}
/* ---------- side orders: ordinary fares between story calls ---------- */
const SIDE={pool:[
 {id:'watch',name:'Пётр Ильич',f:0,col:{Shirt:0x4a4038,Shirt2:0x2a2622},type:'Обычный',from:'s_apteka',to:'start',base:300,hello:'Здравствуй, сынок. До гаражей на Заводской. Я там сторожем.',
  talk:[['Пётр Ильич','Сорок лет сторожу. Ночью у нас тихо. Только тринадцатый бокс иногда сам открывается.',4],['me','Тринадцатый?',2],['Пётр Ильич','В шестнадцатом в эту ночь туда жёлтое такси заехало. В салоне двое сидели, я видел. Утром — машина пустая. Двери изнутри поцарапаны.',2.5]],ev:'t_watch',bye:'Спасибо, сынок. Ты к тринадцатому не подъезжай. Особенно в три часа.',hit:['Тише, тише!','Ох ты ж...']},
 {id:'nurse',name:'Ольга',f:1,col:{Dress:0x2f4a5a,Hair:0x6a3a1a},type:'Срочный',time:75,from:'s_dom9',to:'vokzal',base:420,hello:'Вокзал, пожалуйста, и быстрее! Электричка в областную через десять минут, у меня смена.',
  talk:[['Ольга','Я медсестра. Ночные смены — это моё. Привыкла.',4],['Ольга','У нас в седьмой палате каждый год одна и та же женщина. Зинаида. Ложится тринадцатого, четырнадцатого уходит.',3],['Ольга','С собой всегда рация. Говорит, ждёт, когда «Седьмой» выйдет на связь.',3]],ev:'t_nurse',bye:'Успела! Держите, без сдачи. Спасибо вам.',hit:['Ой!','Мне ещё живой на смену надо!']},
 {id:'courier',name:'Артём',f:0,col:{Shirt:0x2a5a3a,Shirt2:0x1a2a1a},type:'Обычный',from:'s_school',to:'s_prom',base:380,hello:'Здорово. На промзону, к складам. Ночная развозка, ага.',
  talk:[['Артём','Слышь, водила, ты сто семь эф-эм ловишь? Там каждую ночь тётка числа читает.',4],['Артём','Семь, три, один, два. И так по кругу. Я сначала думал — пранк. А потом заметил: ровно в три двенадцать замолкает.',2.5],['me','Может, и правда пранк.',2]],note:'Артём: на 107.0 FM каждую ночь читают числа 7-3-1-2. Замолкает в 03:12.',bye:'Ну, бывай. Радио послушай — сам поймёшь.',hit:['Э, полегче!','Я так посылку разобью!']},
 {id:'student',name:'Катя',f:1,col:{Dress:0x7a3a4a,Hair:0x2a1a12},type:'Обычный',from:'s_ovd',to:'dom5',base:320,hello:'Добрый вечер... то есть ночи. Ленина, пять. У меня там общага рядом.',
  talk:[['Катя','Сессия, я третью ночь не сплю. Простите, если засну.',4],['Катя','А можно радио погромче? Ой, у вас тут так тихо... Как в библиотеке.',3],['me','Тишина — это хорошо.',2],['Катя','Наверное. Только у вас в салоне почему-то пахнет снегом.',3]],bye:'Спасибо! Хорошей вам смены.',hit:['Ай!','Осторожнее!']},
 {id:'drunk',name:'Семёныч',f:0,col:{Shirt:0x6a5a3a,Shirt2:0x3a2a1a},type:'Обычный',from:'s_tire',to:'square',base:280,hello:'Командир! На площадь! Я там... это... живу. Почти.',
  talk:[['Семёныч','Ты знаешь, командир, в «Сугробе» сегодня опять про Седьмого рассказывали. Что он ездит до сих пор.',4],['Семёныч','Я говорю — враки. А Михалыч из депо говорит: сам видел, жёлтая, номер семь, а за рулём никого.',3],['Семёныч','...Командир. А у тебя какой номер борта?',3],['me','Приехали.',2]],bye:'Держи, командир. И это... ты в зеркало-то посматривай.',hit:['Ик! Тише!','Командир, расплескаешь!']},
 {id:'cop',name:'Майор Кравцов',f:0,col:{Shirt:0x2a3a5a,Shirt2:0x1a2230},type:'Загородный',from:'s_ovd',to:'dachaRoad',base:900,hello:'На дачи «Рассвет». Да, ночью. Не спрашивай.',
  talk:[['Майор Кравцов','Двадцать лет в розыске. Знаешь, какое дело у нас в ОВД так и висит? Номер семь.',4],['Майор Кравцов','Таксист пропал. Девчонка с пруда пропала. Теперь вот блогеры полезли. А в ту ночь на Заводской был наезд. Свидетели слышали удар. Тела не нашли.',3],['Майор Кравцов','Я тебе ничего не говорил, понял?',3]],ev:'t_cop',ev2:'p_volkov',bye:'Вот. И забудь, что меня возил.',hit:['Аккуратнее, водитель!','Права покажешь потом.']},
 {id:'black',name:'Женщина в чёрном',f:1,col:{Dress:0x101012,Hair:0x0a0a0a},type:'Загадочный',from:'s_dom9',to:'cemGate',base:777,hello:'...К кладбищу.',
  talk:[['Женщина в чёрном','...',5],['me','Холодно сегодня.',3],['Женщина в чёрном','Под водой теплее.',4]],mystery:1,ev:'cash',bye:'',hit:['...','...']},
 {id:'driver',name:'Игорь',f:0,col:{Shirt:0x3a3a3a,Shirt2:0x5a2020},type:'Обычный',from:'s_prom',to:'depot',base:450,hello:'В депо, брат. Автобус встал у промзоны, пешком не дойду.',
  talk:[['Игорь','Седьмой маршрут вожу. Ночью пустой езжу, свет в салоне горит, а людей нет.',4],['Игорь','Только у больницы на остановке иногда кто-то стоит. Высокий. Я торможу, двери открываю — а он не садится. Смотрит.',3],['me','И что потом?',2],['Игорь','А потом я его вижу в зеркале. В салоне. На последнем ряду.',3]],note:'Игорь (водитель автобуса №7): у больницы на остановке стоит высокий, не садится, потом виден в салоне.',bye:'Спасибо, брат. Не подбирай высоких.',hit:['Брат, ты чего!','Нормально водишь, ага.']}],
 used:[],done:0,cur:null};
Object.assign(P,{s_apteka:{x:1228,y:1392,n:'Аптека'},s_school:{x:1810,y:330,n:'Школа'},s_ovd:{x:2400,y:2128,n:'ОВД'},s_tire:{x:2360,y:3028,n:'Шиномонтаж'},s_prom:{x:3300,y:3028,n:'Промзона'},s_dom9:{x:1550,y:3028,n:'Девятиэтажка'}});
PAXN.sideM=()=>SIDE.cur?SIDE.cur.name:'';PAXN.sideF=()=>SIDE.cur?SIDE.cur.name:'';
function recolor(h,cols){if(!h.mats)return;for(const k in cols)if(h.mats[k])h.mats[k].color.setHex(cols[k])}
async function sideOffer(){if(SIDE.done>=3)return;const pool=SIDE.pool.filter(p=>!SIDE.used.includes(p.id));if(!pool.length)return;
 const o=pool[(Math.random()*pool.length)|0];await wait(2);
 await L('Зина',o.type=='Загадочный'?'Седьмой... тут заказ. Адрес есть, а номера нет. Женщина. Возьмёшь?':'Седьмой, пока тихо — есть заказ рядом. '+o.type+', '+P[o.from].n+'. Возьмёшь?','radio');
 const c=await choose(['Взять заказ · '+o.type.toLowerCase(),'Отказаться'],0,9);if(c==1){await L('Серёга','Не сейчас, Зин.');return}
 SIDE.used.push(o.id);SIDE.done++;SIDE.cur=o;const key=o.f?'sideF':'sideM';recolor(npc[key],o.col);
 await pickup(P[o.from],o.name,key);passenger=key;mirror=o.mystery?'lena':'pax';await L(o.name,o.hello);
 const timer=o.time?{t:o.time}:null;
 await driveTo(P[o.to],async()=>{for(const ln of o.talk){await wait(ln[2]||3);await L(ln[0]=='me'?'Серёга':ln[0],ln[1])}if(o.ev)evidence(o.ev);if(o.ev2)evidence(o.ev2);if(o.note)phNote(o.note)},{hit:o.hit,timer});
 let fare=o.base+Math.round((PH.curDist||0)/40)*5;if(timer){if(timer.t>0){fare+=150;toast('Успели! Чаевые +150 ₽')}else fare-=100}
 if(o.mystery){passenger=null;mirror='empty';A.sting();glitchT=.4;await L('','Ты оборачиваешься — сиденье пустое. На нём мокрые купюры. Старого образца.');}
 else{await L(o.name,o.bye);passenger=null;mirror='empty';if(o.f==0||o.f==1){const h=npc[key];place(h,player.x,player.y);walkNPC(h,[{x:player.x,y:player.y},{x:player.x+40,y:player.y+60}],45).then(()=>h.g.visible=false).catch(()=>{})}}
 pay(fare);SIDE.cur=null}
/* ---------- random events v2: weighted, never the same twice in a row, aware of story stage ---------- */
const EVH=[];const SMSU=['ты опять не посмотрел в зеркало','03:12','не вози его','он сидит сзади. не оборачивайся','почему ты не приехал за мной','Седьмой, ответь','ты уже приехал'];
function evPick(){const st=F.stage||0;const W={0:3,1:3,2:passenger?0:2,3:2,4:2,5:st>=2?2:0,7:2,8:3,9:3,10:st>=1?2:0,11:PEDS[0].h&&!SIDE.cur?2:0,12:2,13:st>=2?1.5:0,14:2,15:st>=1&&!passenger?2.5:0,16:camMode()==2&&!passenger?4:0,17:st>=2?2:0,18:2,19:2};
 for(const e of EVH.slice(-3))W[e]=0;let tot=0;for(const k in W)tot+=W[k];let r=Math.random()*tot;for(const k in W){r-=W[k];if(r<=0){EVH.push(+k);if(EVH.length>6)EVH.shift();return +k}}return 0}
function evRun(e){if(e>=15)return evRun3(e);const fx=Math.cos(player.a),fy=Math.sin(player.a);
 if(e==8){const was=RAD.on;radBuild();if(!RAD.built)return;RAD.f=107;radSetOn(true);RAD.auto=was?0:9;A.play('whisper',.5,.8,3);say([['','Радио включается само. На 107.0 женский голос считает: «семь... три... один... два...»']])}
 else if(e==9){phMsg('Неизвестный',SMSU[(Math.random()*SMSU.length)|0])}
 else if(e==10){NAV.ghost={x:P.z13.x,y:P.z13.y,t:9};A.play('notify',.5,.7);toast('Навигатор: новый маршрут — Заводская, 13')}
 else if(e==11){const p=PEDS[0];const x=player.x+fx*420,y=player.y+fy*420,sd=Math.random()<.5?-1:1,px=x-fy*sd*80,py=y+fx*sd*80;if(inBld(px,py,10))return;p.on=true;p.ev=1;p.x=px;p.y=py;p.a=Math.atan2(player.y-py,player.x-px);p.wait=14;p.stare=1;recolor(p.h,{Shirt:0x55585c,Pants:0x3a3b3e,Skin:0xbebcb2})}
 else if(e==12){VEH.wip=true;WSH.hand=1;A.play('scrape',.5,1.3);setTimeout(()=>{VEH.wip=false},6000);say([['','Дворники включаются сами. На стекле — отпечаток ладони. Изнутри.']])}
 else if(e==13){for(let i=0;i<3;i++)setTimeout(()=>A.play('notify',.9,.75),i*1200);setTimeout(()=>{if(state=='play'&&!talking())say([['Трубка','(дыхание) ...холодно... открой багажник...','bad']])},4000)}
 else if(e==14){const k=!CASE.p_volkov?'p_volkov':!CASE.p_lena?'p_lena':null;phMsg('Северный вестник',k=='p_volkov'?'10 лет назад: пропал таксист С. Волков. Дело №7 не раскрыто.':k=='p_lena'?'Архив: у Лесного пруда в 2016 году пропала Елена К., 24 года.':'Метель усилится к трём часам ночи. МЧС просит не выходить из дома.');if(k)evidence(k)}}
/* ---------- traffic AI (kinematic lanes, bezier turns), night bus, pedestrians ---------- */
const LANE=30;
function trfSpawn(t){for(let n=0;n<30;n++){const ri=(Math.random()*RC.length)|0,hor=Math.random()<.5,c=RC[ri],dir=Math.random()<.5?1:-1,along=300+Math.random()*(WS-600);
  const x=hor?along:c-dir*LANE,y=hor?c+dir*LANE:along,d=Math.hypot(x-player.x,y-player.y);
  if(d<750||d>1700||Math.hypot(x-SQ.x,y-SQ.y)<SQ.r+40||RC.some(r=>Math.abs(along-r)<90))continue;
  Object.assign(t,{on:true,hor,dir,sp:t.bus?110:150+Math.random()*80,v:0,turn:null,stun:0,decided:null,stopT:0,lastStop:null});t.c2=c;t.car.x=x;t.car.y=y;t.car.a=hor?(dir>0?0:Math.PI):(dir>0?Math.PI/2:-Math.PI/2);t.m.g.visible=true;return}}
function trfUpdate(dt){const want=state=='play'&&!cine.on&&!ghost.on&&!HUN.some(u=>u.on);const nMax=[2,3,4,6][QS.q];let k=0;
 let near=null,nd=1e9;
 for(const t of TRF){const c=t.car;
  if(!want||(!t.bus&&k>=nMax)||(t.bus&&QS.q<1)){if(t.on&&(!want||Math.hypot(c.x-player.x,c.y-player.y)>900||cine.on)){t.on=false;t.m.g.visible=false}if(!t.bus)k++;continue}
  if(!t.bus)k++;
  if(!t.on){if(Math.random()<dt*.5)trfSpawn(t);continue}
  const d=Math.hypot(c.x-player.x,c.y-player.y);if(d>2000){t.on=false;t.m.g.visible=false;continue}
  // look ahead for the player / other cars / man
  const fx=Math.cos(c.a),fy=Math.sin(c.a);let block=1e9;
  const chk=(ox,oy,w)=>{const dx=ox-c.x,dy=oy-c.y,ah=dx*fx+dy*fy,lt=Math.abs(-dx*fy+dy*fx);if(ah>0&&ah<(t.bus?150:120)&&lt<w)block=Math.min(block,ah)};
  chk(player.x,player.y,22);if(mode=='foot')chk(man.x,man.y,20);for(const o of TRF)if(o!==t&&o.on)chk(o.car.x,o.car.y,20);
  if(t.bus&&!t.stopT){for(const s of STOPS){if(s===t.lastStop)continue;const dx=s.x-c.x,dy=s.y-c.y,ah=dx*fx+dy*fy,lt=-dx*fy+dy*fx;if(ah>10&&ah<70&&Math.abs(lt)<70&&Math.abs(lt)>35&&Math.sign(lt)==1){t.stopT=5;t.lastStop=s}}}
  if(t.stopT>0){t.stopT-=dt;block=Math.min(block,1)}
  let tgt=t.sp*(block<1e9?clamp((block-(t.bus?72:38))/80,0,1):1);if(t.stun>0){t.stun-=dt;tgt=0}
  t.v=lerp(t.v||0,tgt,Math.min(1,dt*(tgt<t.v?3.5:1.2)));
  if(block<70&&player.x>-1e3&&t.v<10&&Math.hypot(player.x-c.x,player.y-c.y)<140){t.honk-=dt;if(t.honk<=0){t.honk=3+Math.random()*3;A.horn(clamp(.18-d/1500,.03,.16),0,.4+Math.random()*.4)}}
  const mv=t.v*dt;
  if(t.turn){const T=t.turn;T.u+=mv/T.len;const u=Math.min(1,T.u),iu=1-u;const x=iu*iu*T.p0.x+2*iu*u*T.p1.x+u*u*T.p2.x,y=iu*iu*T.p0.y+2*iu*u*T.p1.y+u*u*T.p2.y;
   c.a=Math.atan2(y-c.y,x-c.x)||c.a;c.x=x;c.y=y;if(u>=1){t.turn=null;t.hor=T.hor;t.c2=T.c;t.dir=T.dir;c.a=t.hor?(t.dir>0?0:Math.PI):(t.dir>0?Math.PI/2:-Math.PI/2)}}
  else{const al=t.hor?c.x:c.y,lane=t.hor?t.c2+t.dir*LANE:t.c2-t.dir*LANE;
   if(t.hor){c.x+=t.dir*mv;c.y=lerp(c.y,lane,Math.min(1,dt*1.5))}else{c.y+=t.dir*mv;c.x=lerp(c.x,lane,Math.min(1,dt*1.5))}
   const ta=t.hor?(t.dir>0?0:Math.PI):(t.dir>0?Math.PI/2:-Math.PI/2);c.a+=wrapA(ta-c.a)*Math.min(1,dt*6);
   const ahead=RC.filter(r=>(r-al)*t.dir>0).sort((a,b)=>(a-b)*t.dir)[0];
   if(ahead==null){t.on=false;t.m.g.visible=false;continue}
   const dist=(ahead-al)*t.dir;
   if(dist<110&&t.decided!==ahead){t.decided=ahead;const last=!RC.some(r=>(r-ahead)*t.dir>0);const sq=ahead==SQ.x&&t.c2==SQ.y;
    if(!sq&&(last||Math.random()<.4)){const nd2=Math.random()<.5?1:-1;const nhor=!t.hor;
     const p1=t.hor?{x:ahead-nd2*LANE,y:t.c2+t.dir*LANE}:{x:t.c2-t.dir*LANE,y:ahead+nd2*LANE};
     const back=t.hor?Math.abs(p1.x-c.x):Math.abs(p1.y-c.y);const p2=nhor?{x:p1.x+nd2*back,y:p1.y}:{x:p1.x,y:p1.y+nd2*back};
     t.turn={p0:{x:c.x,y:c.y},p1,p2,u:0,len:back*1.6,hor:nhor,c:ahead,dir:nd2}}}}
  c.vx=Math.cos(c.a)*t.v;c.vy=Math.sin(c.a)*t.v;
  if(mode=='car'){const[ii,ix,iy]=collideCars(player,c);if(ii>0){impact(ii,ix,iy,'p');t.stun=2.5;t.honk=0}}
  if(police){const[pi]=collideCars(police,c);if(pi>0)t.stun=2}
  for(const o of TRF)if(o!==t&&o.on&&o.car!==c){const[oi]=collideCars(c,o.car);if(oi>0){t.stun=Math.max(t.stun,1.2);o.stun=Math.max(o.stun,1.2)}}
  if(mode=='foot'&&t.v>60&&Math.hypot(man.x-c.x,man.y-c.y)<(t.bus?60:32)){const[hit]=collideCars({x:man.x,y:man.y,a:0,vx:0,vy:0,m:.3,co:[0],cr:6},c);if(hit>0){shake=Math.max(shake,8);A.crash(160);t.stun=3;toast('Тебя задела машина')}}
  t.m.g.position.set(c.x,0,c.y);t.m.g.rotation.y=-c.a;if(d<nd){nd=d;near=t}}
 if(A.on){if(near&&nd<600){const rel=Math.atan2(near.car.y-player.y,near.car.x-player.x)-(mode=='car'?player.a:0);A.loop2('trf','engine',clamp(1-nd/600,0,1)*(near.bus?.35:.22),.55+near.v/400,Math.sin(rel))}else A.loop2('trf','engine',0)}}
function pedUpdate(dt){const want=state=='play'&&mode=='car'&&!cine.on&&!ghost.on&&QS.q>=1;
 for(const p of PEDS){const h=p.h;if(!want){if(p.on){p.on=false;h.g.visible=false}continue}
  if(!p.on){if(Math.random()<dt*.06){const ri=(Math.random()*RC.length)|0,hor=Math.random()<.5,c=RC[ri],sd=Math.random()<.5?1:-1,al=300+Math.random()*(WS-600);const x=hor?al:c+sd*86,y=hor?c+sd*86:al,d=Math.hypot(x-player.x,y-player.y);
    if(d>600&&d<1300&&!inBld(x,y,10)&&!isRoad(x,y)){Object.assign(p,{on:true,x,y,hor,a:hor?(Math.random()<.5?0:Math.PI):(Math.random()<.5?Math.PI/2:-Math.PI/2),wait:Math.random()<.3?6+Math.random()*10:0,stare:0,ev:0});recolor(h,p===PEDS[0]?{Shirt:0x26282e,Pants:0x18191c,Skin:0xc9b4a0}:{Jacket:0x3b2a2a})}}continue}
  const d=Math.hypot(p.x-player.x,p.y-player.y);if(d>1500){p.on=false;h.g.visible=false;continue}
  let sp=0;if(p.stare){p.a=Math.atan2(player.y-p.y,player.x-p.x);p.wait-=dt;if(d<170||p.wait<=0){p.on=false;h.g.visible=false;A.play('whoosh',.4);glitchT=.25;continue}}
  else if(p.wait>0){p.wait-=dt;if(d<200)p.a=Math.atan2(player.y-p.y,player.x-p.x)}else{sp=26;p.x+=Math.cos(p.a)*sp*dt;p.y+=Math.sin(p.a)*sp*dt;if(inBld(p.x,p.y,6)||isRoad(p.x,p.y)){p.a+=Math.PI;p.x+=Math.cos(p.a)*4;p.y+=Math.sin(p.a)*4}}
  if(d<38&&spd(player)>40){const ax=p.x-player.x,ay=p.y-player.y,l=Math.hypot(ax,ay)||1;p.x+=ax/l*90*dt;p.y+=ay/l*90*dt;sp=90}
  h.g.visible=true;animH(h,p.x,p.y,p.a,sp,dt)}}
/* ---------- windshield: snow sticking, fog, frost, droplets, wipers (first person only) ---------- */
const WSH={fl:[],fog:.15,frost:.35,hand:0,quad:null,wipers:[],pa:[0,0]};
for(let i=0;i<110;i++)WSH.fl.push({on:false,u:0,v:0,r:0,life:0,melt:0});
function wshUpdate(dt){if(mode!='car'||player.dead)return;const s=spd(player),storm=WX.storm;
 const rate=(4+storm*16)*(1-Math.min(.7,s/600))*(VEH.heat?.85:1);let n=rate*dt;
 for(const f of WSH.fl){if(n<=0)break;if(!f.on&&Math.random()<n){n-=1;Object.assign(f,{on:true,u:Math.random(),v:Math.random(),r:.6+Math.random()*1.6,life:0,melt:0})}}
 for(const f of WSH.fl){if(!f.on)continue;f.life+=dt;if(VEH.heat)f.melt+=dt*(.05+Math.random()*.02);if(f.melt>1){f.v-=dt*.05}if(s>150)f.v+=dt*s/9000;if(f.v<-.05||f.v>1.05||f.life>60)f.on=false}
 WSH.fog=clamp(WSH.fog+dt*(VEH.heat?-.04:.008)+(passenger?.002*dt:0),.04,.62);WSH.frost=clamp(WSH.frost+dt*(VEH.heat?-.004:.003),.12,.5);if(WSH.hand>0)WSH.hand=Math.max(0,WSH.hand-dt/25)}
const _wp=new THREE.Vector3();
function wshProj(x,y,z){_wp.set(x,y,z).applyMatrix4(pM.body.matrixWorld).project(camera);if(_wp.z>1)WSH.bad=1;return[(_wp.x*.5+.5)*innerWidth,(-_wp.y*.5+.5)*innerHeight]}
function wshDraw(g,W,H){if(!WSH.quad)WSH.quad=1;WSH.bad=0;
 const q=[wshProj(9.2,11.6,-7.4),wshProj(9.2,11.6,7.4),wshProj(2.2,15.8,7.4),wshProj(2.2,15.8,-7.4)];if(WSH.bad)return;
 const bil=(u,v)=>{const a=q[0],b=q[1],c=q[2],d=q[3];const x0=lerp(a[0],b[0],u),y0=lerp(a[1],b[1],u),x1=lerp(d[0],c[0],u),y1=lerp(d[1],c[1],u);return[lerp(x0,x1,v),lerp(y0,y1,v)]};
 g.save();g.beginPath();g.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)g.lineTo(q[i][0],q[i][1]);g.closePath();g.clip();
 const cx=(q[0][0]+q[2][0])/2,cy=(q[0][1]+q[2][1])/2,rad=Math.hypot(q[2][0]-q[0][0],q[2][1]-q[0][1])*.6;
 let gr=g.createRadialGradient(cx,cy,rad*.35,cx,cy,rad*1.05);gr.addColorStop(0,'rgba(200,215,230,0)');gr.addColorStop(1,`rgba(210,225,240,${WSH.frost*.55})`);g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.fillStyle=`rgba(185,195,205,${WSH.fog*.2})`;g.fillRect(0,0,W,H);
 // wipers clear flakes in the swept sector
 for(let i=0;i<CK.wip.length;i++){const w=CK.wip[i];w.updateMatrixWorld(true);const pv=wshProj(9.35,11.85,i?.6:-6.6);_wp.set(0,-.3,7.2).applyMatrix4(w.matrixWorld).project(camera);const tp=[(_wp.x*.5+.5)*W,(-_wp.y*.5+.5)*H];
  const ang=Math.atan2(tp[1]-pv[1],tp[0]-pv[0]),len=Math.hypot(tp[0]-pv[0],tp[1]-pv[1]),a0=WSH.pa[i]||ang;
  if(VEH.wipPh>0)for(const f of WSH.fl){if(!f.on)continue;const p=bil(f.u,f.v),fa=Math.atan2(p[1]-pv[1],p[0]-pv[0]),fd=Math.hypot(p[0]-pv[0],p[1]-pv[1]);const lo=Math.min(a0,ang)-.05,hi=Math.max(a0,ang)+.05;if(fd<len*1.05&&fa>=lo&&fa<=hi)f.on=false}
  WSH.pa[i]=ang}
 for(const f of WSH.fl){if(!f.on)continue;const p=bil(f.u,f.v),r=f.r*(H/700)*(f.melt>1?.8:1);
  if(f.melt>1){g.fillStyle='rgba(200,220,240,.22)';g.beginPath();g.ellipse(p[0],p[1],r*.7,r*1.4,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(p[0]-r*.2,p[1]-r*.6,r*.35,r*.35)}
  else{g.fillStyle=`rgba(235,242,250,${.75-f.melt*.4})`;g.beginPath();g.arc(p[0],p[1],r*(1.2-f.melt*.4),0,TAU);g.fill()}}
 if(WSH.hand>0){const p=bil(.62,.45),s=H*.06;g.save();g.translate(p[0],p[1]);g.globalAlpha=WSH.hand*.55;g.fillStyle='rgba(225,235,245,1)';g.beginPath();g.ellipse(0,0,s*.55,s*.62,0,0,TAU);g.fill();for(let k=0;k<5;k++){const a=-2.4+k*.42+(k==0?-.35:0);g.save();g.rotate(a+Math.PI/2);g.beginPath();g.ellipse(0,-s*(k==0?.75:.95),s*.13,s*(k==0?.32:.42),0,0,TAU);g.fill();g.restore()}g.restore()}
 g.restore()}
/* ---------- toolbar, keys, pause additions ---------- */
function toolUpd(){const t=$('#tools');if(!t)return;const on=state=='play'||state=='phone';t.style.display=on&&!cine.on?'flex':'none';t.classList.toggle('foot',mode=='foot');
 $('#tLights').classList.toggle('on',VEH.lights);$('#tWip').classList.toggle('on',VEH.wip);$('#tHeat').classList.toggle('on',VEH.heat);$('#tRad').classList.toggle('on',RAD.on);$('#tCam').dataset.m=CAMM.m+1}
const tgl={lights(){VEH.lights=!VEH.lights;A.click();toast(VEH.lights?'Фары включены':'Фары выключены')},wip(){VEH.wip=!VEH.wip;A.click();toast(VEH.wip?'Дворники: вкл':'Дворники: выкл')},heat(){VEH.heat=!VEH.heat;A.click();toast(VEH.heat?'Печка: вкл':'Печка: выкл')},
 radio(){const p=$('#radioP');RAD.ui=!RAD.ui;p.style.display=RAD.ui?'block':'none';if(RAD.ui&&!RAD.on)radSetOn(true);radUI();A.click()}};
for(const[id,fn]of[['tCam',camCycle],['tLights',tgl.lights],['tWip',tgl.wip],['tHeat',tgl.heat],['tRad',tgl.radio],['tPhone',()=>phOpen()]])$('#'+id).addEventListener('click',e=>{e.stopPropagation();if(state!='play'&&!(id=='tPhone'&&state=='pause'))return;if(mode=='foot'&&!['tPhone'].includes(id))return;fn();toolUpd()});
$('#rPow').onclick=()=>radSetOn(!RAD.on);$('#rPrev').onclick=()=>radTune(-1);$('#rNext').onclick=()=>radTune(1);$('#rVm').onclick=()=>radVol(-.1);$('#rVp').onclick=()=>radVol(.1);$('#rX').onclick=()=>tgl.radio();
addEventListener('keydown',e=>{if(e.repeat)return;const c=e.code;
 if(state=='phone'&&(c=='Escape'||c=='KeyP'||c=='Tab')){e.preventDefault();phClose();return}
 if(state!='play')return;
 if(c=='KeyP'||c=='Tab'){e.preventDefault();phOpen();return}if(c=='KeyJ'){openSub('case',null);return}if(c=='Backquote'){QS.dev=QS.dev?0:1;saveQS();devShow();return}
 if(mode!='car')return;
 if(c=='KeyC')camCycle();else if(c=='KeyL')tgl.lights();else if(c=='KeyV')tgl.wip();else if(c=='KeyH')tgl.heat();else if(c=='KeyR')radSetOn(!RAD.on);
 else if(c=='BracketRight'||c=='Period')radTune(1);else if(c=='BracketLeft'||c=='Comma')radTune(-1);else if(c=='Equal'||c=='NumpadAdd')radVol(.1);else if(c=='Minus'||c=='NumpadSubtract')radVol(-.1);else return;toolUpd()});
$('#pPhone').onclick=()=>phOpen();
$('#pTitle').onclick=()=>{showOv('pause',0);if(A.on)A.c.resume();toTitle()};
/* ---------- quality: effective settings, auto-quality, dev panel ---------- */
const AQ={lvl:0,acc:0,n:0,t:0,bad:0,good:0,cool:4,fps:60,ms:16};
const EF={sn:()=>QS.sn,mr:()=>QS.mr&&AQ.lvl<2,bl:()=>QS.bl&&AQ.lvl<3,mb:()=>QS.mb&&AQ.lvl<3,rs:()=>AQ.lvl>=6?.65:AQ.lvl>=4?.8:1,snowK:()=>AQ.lvl>=1?.6:1};
function aqTick(rdt){AQ.acc+=rdt;AQ.n++;if(AQ.acc<1)return;AQ.fps=AQ.n/AQ.acc;AQ.ms=AQ.acc/AQ.n*1000;AQ.acc=0;AQ.n=0;AQ.cool-=1;
 if(!QS.aq||state!='play'||document.hidden){AQ.bad=AQ.good=0;return}
 if(AQ.fps<38)AQ.bad++,AQ.good=0;else if(AQ.fps>56)AQ.good++,AQ.bad=0;else AQ.bad=Math.max(0,AQ.bad-1);
 if(AQ.bad>=4&&AQ.cool<=0&&AQ.lvl<6){AQ.lvl++;AQ.bad=0;AQ.cool=8;aqApply(1)}else if(AQ.good>=25&&AQ.cool<=0&&AQ.lvl>0){AQ.lvl--;AQ.good=0;AQ.cool=30;aqApply(-1)}}
function aqApply(d){if(AQ.lvl==5&&d>0&&QS.sh>0)setShadows(0);else if(AQ.lvl==4&&d<0)setShadows(QS.sh);if((AQ.lvl==4||AQ.lvl==6||AQ.lvl==3||AQ.lvl==5))resize();if(QS.dev)toast('Авто-качество: уровень '+AQ.lvl)}
function setShadows(sh){const on=sh>0;const type=sh>=3?THREE.PCFSoftShadowMap:THREE.PCFShadowMap,ms=SHM[Math.max(sh,1)];let ch=renderer.shadowMap.enabled!==on||renderer.shadowMap.type!==type;
 renderer.shadowMap.enabled=on;renderer.shadowMap.type=type;hlL.castShadow=on;torch.castShadow=on;if(hlL.shadow.mapSize.x!==ms){hlL.shadow.mapSize.set(ms,ms);if(hlL.shadow.map){hlL.shadow.map.dispose();hlL.shadow.map=null}}
 if(ch)scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)})}
let devT=0;const devEl=$('#devP');
function devShow(){devEl.style.display=QS.dev?'block':'none'}
function devTick(rdt){if(!QS.dev)return;devT-=rdt;if(devT>0)return;devT=.5;const i=renderer.info,mem=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+' МБ':'н/д';
 const snow=Math.round(snowP.geometry.drawRange.count||0)+(driftP.visible?driftP.geometry.drawRange.count:0);
 devEl.textContent=`FPS ${AQ.fps.toFixed(0)} · ${AQ.ms.toFixed(1)} мс\nВызовов отрисовки ${i.render.calls}\nТреугольников ${(i.render.triangles/1000).toFixed(0)}k\nГеометрий ${i.memory.geometries} · текстур ${i.memory.textures}\nЧастиц: снег ${snow}, эффекты ${parts.length}\nТрафик ${TRF.filter(t=>t.on).length} · пешеходы ${PEDS.filter(p=>p.on).length}\nПамять JS ${mem}\nПрофиль ${['Низкое','Среднее','Высокое','Ультра'][QS.q]} · авто ${AQ.lvl}\nКамера ${CAMM.names[CAMM.m]} · метель ${(WX.storm*100|0)}%`}
devShow();
/* ---------- per-frame systems hook (called from update) ---------- */
function sysUpdate(dt){vehUpdate(dt);trfUpdate(dt);pedUpdate(dt);navUpdate(dt);radUpdate(dt);wshUpdate(dt);toolUpd();
 if(RAD.ui&&Math.random()<dt*2)radUI()}
function sysReset(){Object.assign(VEH,{rpm:850,gear:'N',gi:1,fuel:.55+Math.random()*.2,temp:34,lights:true,wip:false,wipPh:0,heat:true,bz:0,bv:0});Object.assign(PH,{sms:[],orders:[],notes:[],cur:null,unread:0,calls:{},app:'home'});PH.photos.length=0;
 Object.assign(SIDE,{used:[],done:0,cur:null});NAV.route=[];NAV.ghost=null;EVH.length=0;WSH.hand=0;for(const f of WSH.fl)f.on=false;
 for(const t of TRF){t.on=false;t.m.g.visible=false}for(const p of PEDS){p.on=false;p.h.g.visible=false}if(RAD.on)radSetOn(false);RAD.heard={};RAD.heard7=0;phBadge();
 phMsg('Зина-Такси','Смена открыта · 23:47 · борт 7. Ночной тариф. Не бери никого в сером.',true);PH.unread=1;phBadge()}
/* ---------- title screen: parked taxi under a dying lamp, someone standing in the headlights ---------- */
const TT={lamp:null,x:0,y:0,a:Math.PI,d:430,t:6,flick:0,step:0,cx:0};
function titleScene(){const ls=liveLamps.filter(l=>Math.abs(l.y-(2100+74))<2||Math.abs(l.y-(2100-74))<2).sort((a,b)=>Math.abs(a.x-900)-Math.abs(b.x-900));TT.lamp=ls[0]||liveLamps[0];
 TT.x=TT.lamp.x+30;TT.y=2100-LANE;TT.a=Math.PI;player=mkCar(TT.x,TT.y,TT.a,{taxi:1});player.brake=0;parts.length=0;TT.d=430;TT.step=0;TT.t=5;cam.x=TT.x;cam.y=TT.y;
 for(const t of TRF){t.on=false;t.m.g.visible=false}for(const p of PEDS){p.on=false;p.h.g.visible=false}WX.forced=.85}
function titleTick(dt,now){TT.t-=dt;if(TT.flick>0)TT.flick-=dt;
 if(TT.t<=0){TT.t=6+Math.random()*5;TT.flick=.9;TT.step++;const D=[430,330,250,180];if(TT.step>=D.length){TT.step=0;if(A.on)A.play('sting',.18,.8)}else if(A.on)A.play('whoosh',.12,.7);TT.d=D[TT.step]}
 const fx=Math.cos(TT.a),fy=Math.sin(TT.a),gx=TT.x+fx*TT.d+(Math.sin(now/3000)*2),gy=TT.y+fy*TT.d-6;
 const vis=!(TT.flick>0&&Math.random()<.6);ghostH.g.visible=vis;ghostH.spd=0;ghostH.frozen=false;ghostH.g.position.set(gx,0,gy);ghostH.g.rotation.y=-Math.atan2(TT.y-gy,TT.x-gx);
 const k=now/1000,ox=Math.sin(k*.07)*30,oz=Math.cos(k*.05)*14;camera.position.set(TT.x+62+ox,19+Math.sin(k*.11)*4,TT.y+58+oz);camera.lookAt(TT.x-150,15,TT.y-8);
 const W=innerWidth,H=innerHeight;if(W>H*1.1)camera.setViewOffset(W,H,-W*.16,-H*.02,W,H);else camera.setViewOffset(W,H,0,-H*.12,W,H)}
function toTitle(){gen++;W8.length=0;walkers.length=0;state='title';VO.stop();A.musStop(1);Q=[];cur=null;chEl.style.display='none';setAct('');stream(false);ghostOff();cineEnd();lock=0;
 for(const k in npc)npc[k].g.visible=false;for(const u of HUN){u.on=false;u.h.g.visible=false}if(RAD.on)radSetOn(false);RAD.ui=false;$('#radioP').style.display='none';
 for(const id of['ctl','jz','run','jhint','topR','keys'])$('#'+id).style.display='none';if(A.on){A.loop2('fan','wind',0);A.loop2('trf','engine',0)}setObj('');$('#black').style.opacity=0;$('#end').style.display='none';
 resetWorld();titleScene();showOv('title',1);titleAudio();toolUpd();foundUpd()}
/* ---------- title screen UI: clock, radio transcript, ghost words, hover static ---------- */
{const t0=performance.now(),tc=$('#tClock'),tr=$('#tRadio'),gw=$('#tGhost');const LINES=['Седьмой, ответь. Седьмой...','...Седьмой на линии. Заводская, тринадцать.','Не бери никого в сером, Серёжа.','...он сидит у тебя сзади...','Три двенадцать. Не опаздывай.','Зина, я ничего не помню.'];let li=0,ci=0,hold=0;
 const WORDS=['НЕ ОГЛЯДЫВАЙСЯ','ОН В МАШИНЕ','СЕДЬМОЙ, ОТВЕТЬ','03:12','ТЫ УЖЕ ПРИЕХАЛ','ПОСМОТРИ В ЗЕРКАЛО'];
 let tw=0;(function tick(){if(state=='title'){const s=Math.floor((performance.now()-t0)/1000),ss=47*60+s;tc.textContent='13.12.2026  '+String(23+Math.floor(ss/3600)).padStart(2,'0').replace('24','00')+':'+String(Math.floor(ss/60)%60).padStart(2,'0')+':'+String(ss%60).padStart(2,'0');
   if(hold>0)hold--;else{const L=LINES[li];if(ci<L.length){ci++;tr.textContent=L.slice(0,ci);if(A.on&&ci%3==0)A.blip('radio')}else{hold=28;ci=0;li=(li+1)%LINES.length}}
   tw--;if(tw<=0){tw=40+Math.random()*80|0;gw.textContent=WORDS[(Math.random()*WORDS.length)|0];gw.style.left=(10+Math.random()*70)+'%';gw.style.top=(15+Math.random()*65)+'%';gw.style.opacity=.35;setTimeout(()=>gw.style.opacity=0,110)}}
  setTimeout(tick,90)})();
 for(const b of document.querySelectorAll('#title .btn'))b.addEventListener('pointerenter',()=>{if(A.on){A.play('static',.06,1.6,.12)}});
 $('#tAbout').onclick=()=>openSub('about','title');$('#aboutBack').onclick=()=>closeSub('about');}
function foundUpd(){try{const f=JSON.parse(localStorage.getItem('ns_end3')||'{}');$('#found').textContent=Object.keys(f).filter(k=>ENDS[k]).length+' / '+Object.keys(ENDS).length}catch(e){}}
foundUpd();
