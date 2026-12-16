const $=s=>document.querySelector(s);
const cv=$('#c'),ov=$('#ov'),hx=ov.getContext('2d');
const WS=4500,TAU=Math.PI*2;
let dpr=1;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const wrapA=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
let seed=7;const R=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(a,b,c)=>{let h=a*374761393+b*668265263+c*2147483647;h=(h^h>>>13)*1274126177;return((h^h>>>16)>>>0)/4294967296};

/* ================= WORLD ================= */
const RC=[300,1200,2100,3000,3900];
const roads=[];for(const c of RC){roads.push([150,c-60,WS-300,120]);roads.push([c-60,150,120,WS-300])}
const SQ={x:1200,y:1200,r:170};
const B=[],S=[];// buildings, static rects
const bd=(x,y,w,h,ht,o={})=>{const b=Object.assign({x,y,w,h,ht,id:B.length,tex:'panel'},o);B.push(b);if(!b.hollow)S.push(b);return b};
const wall=(x,y,w,h,ht=26,o={})=>{const r=Object.assign({x,y,w,h,ht,fence:1},o);S.push(r);return r};
// TL
bd(400,400,640,90,150,{label:'ЛЕНИНА, 5'});bd(400,560,90,380,120,{tex:'panel2'});bd(600,690,240,80,90,{tex:'panel2'});
bd(900,960,150,110,55,{tex:'brick',sign:'СУГРОБ',sc:'255,61,139'});
// T-mid
bd(1300,400,90,560,150,{gran:1,label:'САДОВАЯ, 2'});bd(1620,420,380,200,80,{tex:'brick',label:'ШКОЛА'});bd(1520,760,480,90,130,{tex:'panel2'});
bd(2172,560,30,80,28,{shelter:1,tex:'metal'});
// hospital
bd(2380,420,480,120,160,{tex:'hosp',label:'БОЛЬНИЦА №3',sign:'БОЛЬНИЦА',sc:'255,40,40',dead:1});bd(2380,540,120,360,140,{tex:'hosp',dead:1});
const HF=[[2240,376,680,6],[2236,376,6,730],[2918,376,6,730],[2240,1100,320,6],[2660,1100,264,6]];
for(const f of HF)wall(...f,26,{kind:'fence'});
// garages & factory
bd(400,1320,600,140,110,{tex:'brick',label:'ЗАВОД',graf:'ОН ЕЗДИТ С ТОБОЙ'});
for(let i=0;i<8;i++){if(i<7)bd(420+i*72,1700,62,80,34,{gar:1,tex:'garage'});bd(420+i*72,1900,62,80,34,{gar:1,tex:'garage'})}
const G13=bd(924,1700,62,80,34,{gar:13,tex:'garage',hollow:1});
wall(924,1700,4,80,34,{kind:'g13'});wall(982,1700,4,80,34,{kind:'g13'});wall(924,1700,62,4,34,{kind:'g13'});
// centre
bd(1340,1340,150,100,50,{tex:'brick',sign:'+',sc:'43,255,136',label:'АПТЕКА'});bd(1600,1340,90,420,140);bd(1760,1400,240,90,120,{tex:'panel2'});
bd(1480,1880,520,130,100,{tex:'brick',sign:'ВОКЗАЛ',sc:'159,212,255'});
// right-mid
bd(2220,1320,90,600,150,{label:'МИРА, 7'});bd(2420,1320,480,90,150,{tex:'panel2'});bd(2420,1820,480,90,130);
bd(2780,1560,70,50,30,{tex:'metal',sign:'24 ЧАСА',sc:'110,255,120'});
// cemetery
const CF=[[1300,2196,300,6],[1700,2196,300,6],[1296,2196,6,710],[1998,2196,6,710],[1300,2902,704,6]];
for(const f of CF)wall(...f,22,{kind:'fence'});
bd(1880,2250,90,110,70,{tex:'brick',label:'ЧАСОВНЯ',chapel:1});
// right-bottom
bd(2250,2220,300,140,80,{tex:'brick',sign:'ПОЛИЦИЯ',sc:'90,140,255',label:'ОВД'});bd(2620,2250,90,600,150,{tex:'panel2'});bd(2250,2700,300,90,120,{graf:'СЕРЁЖА ВЕРНИСЬ'});
// ---- new districts ----
for(let i=0;i<4;i++)for(let j=0;j<3;j++){if(i==1&&j==2)continue;bd(3120+i*180,420+j*230,70,56,42,{tex:'wood',dacha:1})}
const D13=bd(3300,880,70,56,42,{tex:'wood',dacha:13,label:'13'});
for(let i=0;i<5;i++)bd(3120+(i%2)*360,2240+i*120,300,34,44,{tex:'metal',wagon:1});
bd(3690,2236,60,46,36,{tex:'wood',label:'СТОРОЖ',booth:1});
bd(3150,3150,300,160,70,{tex:'steel'});bd(3550,3200,240,240,90,{tex:'steel'});bd(3150,3500,260,200,60,{tex:'brick'});
bd(1300,3120,500,90,150);bd(1300,3300,90,420,130,{tex:'panel2'});bd(1600,3520,400,90,120,{graf:'НЕ САДИСЬ В ЖЁЛТОЕ'});
bd(2250,3150,220,120,50,{tex:'brick',sign:'ШИНОМОНТАЖ',sc:'255,170,40',graf:'ЗИНА-ТАКСИ'});bd(2550,3300,300,90,140,{tex:'panel2'});
bd(400,3150,90,500,150);bd(600,3600,480,90,130,{tex:'panel2'});
const P={
 start:{x:640,y:1840,n:'Гаражи'},bar:{x:975,y:1108,n:'Бар «Сугроб»'},dom5:{x:720,y:540,n:'Ленина, 5'},
 dom2:{x:1452,y:690,n:'Садовая, 2'},door2:{x:1405,y:690,n:'Садовая, 2'},vokzal:{x:1740,y:1846,n:'Вокзал'},
 hospGate:{x:2610,y:1160,n:'Больница №3'},hospDoor:{x:2690,y:575,n:'Вход в больницу'},phone:{x:2640,y:640,n:'Телефон'},
 cemGate:{x:1650,y:2150,n:'Кладбище'},grave:{x:1700,y:2580,n:'Могила'},kiosk:{x:2815,y:1640,n:'Ларёк «24 часа»'},
 hospSide:{x:3000,y:760,n:'Больница, задний двор'},depot:{x:3300,y:2112,n:'Депо'},booth:{x:3720,y:2302,n:'Будка сторожа'},dachaRoad:{x:3335,y:1192,n:'Дачи «Рассвет»'},dacha13:{x:3335,y:960,n:'Участок 13'},z13:{x:955,y:1840,n:'Заводская, 13'},pondRoad:{x:900,y:2112,n:'Лесной пруд'},pond:{x:720,y:2420,n:'Лесной пруд'},hole:{x:760,y:2545,n:'Полынья'},capP:{x:700,y:1835,n:'Следы'},hospYard:{x:2610,y:1040,n:'Двор больницы'},fz1:{x:2860,y:1000,n:'Предохранитель'},fz2:{x:2780,y:700,n:'Предохранитель'},fz3:{x:2300,y:980,n:'Предохранитель'},hospBox:{x:2560,y:1075,n:'Щиток у ворот'},chapel:{x:1650,y:2152,n:'Часовня'},g13:{x:955,y:1745,n:'Гараж 13'},rec:{x:938,y:1722,n:'Магнитофон'},square:{x:1200,y:1200,n:'Площадь'}
};
const inRect=(x,y,r,m=0)=>x>r[0]-m&&x<r[0]+r[2]+m&&y>r[1]-m&&y<r[1]+r[3]+m;
const DW=[[300,1807,400,56],[947,1108,56,92],[1424,300,56,390],[1740,1818,360,56],[2815,1612,185,56],[955,1812,245,56],[692,2100,56,320],[3307,960,56,240]];
const isRoad=(x,y)=>roads.some(r=>inRect(x,y,r))||DW.some(r=>inRect(x,y,r))||Math.hypot(x-SQ.x,y-SQ.y)<SQ.r;
const inBld=(x,y,m)=>S.some(b=>x>b.x-m&&x<b.x+b.w+m&&y>b.y-m&&y<b.y+b.h+m)||(x>G13.x-m&&x<G13.x+G13.w+m&&y>G13.y-m&&y<G13.y+G13.h+m);
const nearPOI=(x,y,m)=>Object.values(P).some(p=>Math.hypot(p.x-x,p.y-y)<m);
const inCem=(x,y,m=0)=>x>1300-m&&x<2000+m&&y>2200-m&&y<2900+m;
const inHosp=(x,y,m=0)=>x>2240-m&&x<2920+m&&y>380-m&&y<1100+m;
const trees=[],lamps=[],crosses=[],stones=[];
seed=11;
const FB=[[360,2160],[3060,1260],[360,3060],[3060,3060]];
for(let n=0;trees.length<620&&n<40000;n++){
 const x=170+R()*(WS-340),y=170+R()*(WS-340);
 const forest=FB.some(f=>x>f[0]&&x<f[0]+780&&y>f[1]&&y<f[1]+780)&&!(x>3060&&y>3060&&R()<.6);
 if(!forest&&R()<.45)continue;
 if(isRoad(x,y)||inBld(x,y,30)||nearPOI(x,y,90)||Math.hypot(x-750,y-2560)<170)continue;
 if(trees.some(t=>Math.hypot(t.x-x,t.y-y)<(forest?34:48)))continue;
 if(inCem(x,y,8)&&R()<.7)continue;
 trees.push({x,y,s:.8+R()*.55,k:R(),dead:inHosp(x,y)||inCem(x,y)||R()<.15});
}
for(const c of RC)for(const hor of[1,0])for(let s=220,q=0;s<WS-200;s+=420,q++){
 const side=q%2?-1:1,x=hor?s:c+side*74,y=hor?c+side*74:s;
 if(inBld(x,y,14)||nearPOI(x,y,40)||isRoad(x,y))continue;
 if(lamps.some(l=>Math.hypot(l.x-x,l.y-y)<140))continue;
 lamps.push({x,y,f:R(),dead:R()<.18});
}
for(let i=0;i<4;i++){const a=i/4*TAU+.8;lamps.push({x:SQ.x+Math.cos(a)*188,y:SQ.y+Math.sin(a)*188,f:R()})}
lamps.push({x:1590,y:2180,f:.5,cem:1});
seed=31;
for(let x=1345;x<1970;x+=44)for(let y=2270;y<2870;y+=56){
 if(Math.abs(x-1650)<38||(x>1860&&y<2390)||R()<.22)continue;
 if(Math.hypot(x-1700,y-2580)<30)continue;
 const jx=x+(R()-.5)*10,jy=y+(R()-.5)*8;
 if(R()<.55)crosses.push({x:jx,y:jy,a:(R()-.5)*.25,s:.8+R()*.4,tilt:(R()-.5)*.2});else stones.push({x:jx,y:jy,a:(R()-.5)*.2,s:.8+R()*.4});
}
const obst=trees.map(t=>({x:t.x,y:t.y,r:8})).concat(lamps.map(l=>({x:l.x,y:l.y,r:5})),crosses.map(c=>({x:c.x,y:c.y,r:3})),stones.map(c=>({x:c.x,y:c.y,r:7})),[{x:1700,y:2560,r:8}]);

/* ================= AUDIO ================= */
const SN=['wind','steps','engine','door','heart','scream','static','whisper','tape','crash','skid','siren','sting','buzz','dog','train','notify','breath','knock','body','dogbark','dogs','ghost','gliss','growl','hit','horror4','howl','ice','laugh','run','scrape','whoosh'];
const AMBN=new Set(['wind','dog','dogbark','dogs','howl','train']);
const A={on:false,buf:{},L:{},amb:8,
init(){if(this.on)return;
 try{this.c=new(window.AudioContext||window.webkitAudioContext)();this.on=true}catch(e){return}
 const C=this.c;this.m=C.createGain();this.m.gain.value=.95;const comp=C.createDynamicsCompressor();this.m.connect(comp);comp.connect(C.destination);
 this.fx=C.createGain();this.fx.connect(this.m);this.vo=C.createGain();this.vo.gain.value=1.25;this.vo.connect(this.m);
 this.mu=C.createGain();this.mu.connect(this.m);this.ambG=C.createGain();this.ambG.connect(this.m);this.sfxG=this.fx;this.vols&&this.vols();
 const nb=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=nb;
 const nl=(type,f,q,gv)=>{const s=C.createBufferSource();s.buffer=nb;s.loop=true;const fl=C.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=C.createGain();g.gain.value=gv;s.connect(fl);fl.connect(g);g.connect(this.fx);s.start();return{g,fl}};
 this.crunch=nl('highpass',2600,.7,0);this.roll=nl('lowpass',240,.7,0);
 for(const n of SN)fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>C.decodeAudioData(b)).then(bf=>this.buf[n]=bf).catch(()=>{});
},
dst(n){return AMBN.has(n)?this.ambG:this.fx},
loop(n){if(this.L[n])return this.L[n];const b=this.buf[n];if(!b)return null;const C=this.c,s=C.createBufferSource();s.buffer=b;s.loop=true;const g=C.createGain();g.gain.value=0;s.connect(g);g.connect(this.dst(n));s.start(0,Math.random()*b.duration);return this.L[n]={s,g}},
loop2(key,n,gain,rate,pan=0){if(!this.on)return;let l=this.L[key];if(!l){const b=this.buf[n];if(!b)return;const C=this.c,s=C.createBufferSource();s.buffer=b;s.loop=true;const g=C.createGain();g.gain.value=0;const p=C.createStereoPanner?C.createStereoPanner():null;s.connect(g);if(p){g.connect(p);p.connect(this.fx)}else g.connect(this.fx);s.start(0,Math.random()*b.duration);l=this.L[key]={s,g,p}}
 const t=this.c.currentTime;l.g.gain.setTargetAtTime(gain,t,.12);if(rate)l.s.playbackRate.setTargetAtTime(rate,t,.12);if(l.p)l.p.pan.setTargetAtTime(clamp(pan,-1,1),t,.1)},
vols(){if(!this.on||typeof QS=='undefined')return;const t=this.c.currentTime;this.m.gain.setTargetAtTime(QS.vol/100,t,.05);this.mu.gain.setTargetAtTime(QS.mu/100,t,.05);this.fx.gain.setTargetAtTime(QS.sfx/100,t,.05);this.ambG.gain.setTargetAtTime(QS.amb/100,t,.05);this.vo.gain.setTargetAtTime(1.25*QS.vox/100,t,.05)},
horn(v=.12,pan=0,dur=.5){if(!this.on)return;const C=this.c,t=C.currentTime,g=C.createGain(),f=C.createBiquadFilter(),p=C.createStereoPanner?C.createStereoPanner():null;f.type='lowpass';f.frequency.value=1400;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+.08);
 for(const fr of[392,494]){const o=C.createOscillator();o.type='square';o.frequency.value=fr;o.connect(f);o.start(t);o.stop(t+dur+.1)}f.connect(g);if(p){p.pan.value=clamp(pan,-1,1);g.connect(p);p.connect(this.ambG)}else g.connect(this.ambG)},
click(){if(!this.on)return;this.tone(2200,.02,'square',.03);this.tone(900,.03,'square',.02,0,.02)},
wipe(){if(!this.on)return;const C=this.c,t=C.currentTime,s=C.createBufferSource();s.buffer=this.nb;const f=C.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(1500,t+.5);f.Q.value=3;const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.1);g.gain.linearRampToValueAtTime(0,t+.55);s.connect(f);f.connect(g);g.connect(this.fx);s.start(t,Math.random());s.stop(t+.6)},
set(n,gain,rate,tc=.15){const l=this.loop(n);if(!l)return;const t=this.c.currentTime;l.g.gain.setTargetAtTime(gain,t,tc);if(rate)l.s.playbackRate.setTargetAtTime(rate,t,.1)},
play(n,gain=1,rate=1,dur){const b=this.buf[n];if(!this.on||!b)return null;const C=this.c,s=C.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const g=C.createGain();g.gain.value=gain;s.connect(g);g.connect(this.dst(n));s.start();if(dur){g.gain.setTargetAtTime(0,C.currentTime+dur,.05);s.stop(C.currentTime+dur+.3)}return s},
voice(url){if(!this.on)return Promise.reject();const C=this.c;this.vb=this.vb||{};const p=this.vb[url]||(this.vb[url]=fetch(url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>C.decodeAudioData(b)));
 return p.then(bf=>{this.vstop();const s=C.createBufferSource();s.buffer=bf;s.connect(this.vo);s.start();this.vs=s;return s})},
prefetch(url){if(!this.on)return;this.vb=this.vb||{};if(!this.vb[url])this.vb[url]=fetch(url).then(r=>r.arrayBuffer()).then(b=>this.c.decodeAudioData(b)).catch(()=>null)},
mus(n,vol=.42,fade=2){if(!this.on)return;const C=this.c;if(this.curM&&this.curM.n==n){if(this.curM.g)this.curM.g.gain.setTargetAtTime(vol,C.currentTime,fade/3);return}this.musStop(fade);const me={n};this.curM=me;this.mb=this.mb||{};
 const p=this.mb[n]||(this.mb[n]=fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>C.decodeAudioData(b)));
 p.then(bf=>{if(this.curM!==me)return;const s=C.createBufferSource();s.buffer=bf;s.loop=true;const g=C.createGain();g.gain.value=0;s.connect(g);g.connect(this.mu);s.start();g.gain.setTargetAtTime(vol,C.currentTime,fade/3);me.s=s;me.g=g}).catch(()=>{})},
musStop(fade=2){const m=this.curM;if(!m)return;this.curM=null;if(m.g){const t=this.c.currentTime;m.g.gain.cancelScheduledValues(t);m.g.gain.setTargetAtTime(0,t,fade/3);try{m.s.stop(t+fade*2+.1)}catch(e){}}},
musPre(n){if(!this.on)return;this.mb=this.mb||{};if(!this.mb[n])this.mb[n]=fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>this.c.decodeAudioData(b)).catch(()=>null)},
vstop(){if(this.vs){try{this.vs.stop()}catch(e){}this.vs=null}},
hush(d=1.5){if(!this.on)return;const t=this.c.currentTime;this.fx.gain.cancelScheduledValues(t);this.fx.gain.setTargetAtTime(.04,t,.25);this.fx.gain.setTargetAtTime(1,t+d,.08)},
upd(o,dt){if(!this.on)return;const C=this.c,t=C.currentTime,{car,foot,sir,fear,night,talk}=o,sp=car?Math.hypot(car.vx,car.vy):0,on=car&&!car.dead;
 const duck=talk?.55:1;
 const rpm=o.rpm||(800+sp*14);this.set('engine',on?(foot?.12:(.26+(car.gas?.2:0)+rpm/26000))*duck:0,.5+rpm/5600);
 this.set('skid',car&&!foot?clamp((car.slip-80)/450,0,.5)*duck:0,1);
 this.set('wind',(.3+.22*Math.sin(t*.13)+(o.storm||0)*.35)*night*duck,.9+(o.storm||0)*.25);
 this.set('whisper',fear>.35?(fear-.35)*1.1:0,.9+fear*.2);
 this.set('heart',fear>.2?Math.min(1,(fear-.1)*1.3):0,.75+fear*.8);this.set('breath',foot&&fear>.3?(fear-.3)*1.2:0);
 this.set('run',o.gr?clamp(1-o.gr/260,0,1)*.55:0,1.1);this.set('dogs',0);
 this.set('siren',sir?clamp(1-sir/900,0,1)*.6:0);
 this.crunch.g.gain.setTargetAtTime(car&&!foot&&!car.road?clamp(sp/2500,0,.07):0,t,.1);this.roll.g.gain.setTargetAtTime(foot?0:clamp(sp/2000,0,.15),t,.1);
 this.amb-=dt;if(this.amb<=0){this.amb=16+Math.random()*24;const k=Math.random();if(k<.2)this.play('dog',.25+Math.random()*.2,.9+Math.random()*.2,8);else if(k<.4)this.play(Math.random()<.5?'howl':'dogbark',.22,.95,10);else if(k<.55)this.play('train',.2,.95,7);else if(k<.7)this.play('knock',.15,.8);else if(k<.85)this.horn(.03+Math.random()*.03,Math.random()*2-1,.25+Math.random()*.6)}
},
tone(f,dur,type,gv,f2,delay=0){const C=this.c,o=C.createOscillator(),g=C.createGain(),t=C.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gv,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(this.fx);o.start(t);o.stop(t+dur+.05)},
crash(p){if(!this.on)return;const v=clamp(p/400,.15,1);if(!this.play('crash',v*1.1,.9+Math.random()*.25))this.tone(110,.35,'sine',.6*v,35)},
blip(k){if(!this.on)return;this.tone(k=='radio'?900+Math.random()*200:k=='bad'?140+Math.random()*60:k=='nar'?260:480+Math.random()*120,.03,'square',.015)},
radio(){if(!this.on)return;this.play('static',.45,1,.45)||this.tone(1400,.08,'square',.04)},
tape(){if(!this.on)return;this.play('tape',.9)},
ding(){if(!this.on)return;this.tone(1318,.5,'sine',.1);this.tone(1760,.7,'sine',.08,0,.12)},
don(){if(!this.on)return;this.play('notify',.8)||this.tone(1318,.3,'triangle',.08)},
step(run){if(!this.on)return;this.play('steps',run?.7:.5,.85+Math.random()*.3,.45)},
door(){if(!this.on)return;this.play('door',.8)||this.tone(90,.25,'sine',.5,40)},
knock(){if(!this.on)return;this.play('knock',.9);setTimeout(()=>this.play('knock',.8,.95),350);setTimeout(()=>this.play('knock',1,1.05),700)},
beat(){},
sting(){if(!this.on)return;this.play('sting',.75,.9+Math.random()*.2)||this.tone(180,1.6,'sawtooth',.11,170)},
scream(){if(!this.on)return;const k=Math.random();this.play(k<.4?'scream':k<.7?'ghost':'growl',1.4,.95+Math.random()*.1);this.play('hit',1.1,1,3);this.play('sting',.7,.7)},
thud(){if(!this.on)return;this.tone(70,.5,'sine',.7,30)},
die(){if(!this.on)return;this.set('engine',0,.4,.4);this.tone(60,1.2,'sawtooth',.15,20)},
dawn(){if(!this.on)return;this.set('wind',.05,0,3)},
reset(){}
};

/* ================= PHYSICS ================= */
const CC=[0xd8d2c4,0x7d2b2b,0x2f4a6b,0xc4ac76,0x3d5a3a,0x9aa0a8,0x4e3657,0xe9e9e4,0x1d2a3d];
let player,police,parked,parts;
const mkCar=(x,y,a,o={})=>Object.assign({x,y,a,vx:0,vy:0,av:0,m:1,max:390,acc:270,rev:130,slip:0,gas:0,brake:0,road:1,rw:null},o);
const CO3=[-13,0,13];const circs=c=>{const fx=Math.cos(c.a),fy=Math.sin(c.a);return(c.co||CO3).map(o=>[c.x+fx*o,c.y+fy*o,o])};
function stepCar(c,inp,dt){
 const fx=Math.cos(c.a),fy=Math.sin(c.a);
 let vf=c.vx*fx+c.vy*fy,vl=-c.vx*fy+c.vy*fx;
 c.road=isRoad(c.x,c.y);
 let grip=c.road?(c.cop?4.5:3.1):2.3,drag=c.road?.3:1.05;if(inp.hb){grip*=.22;drag+=.5}
 if(c.taxi&&typeof WX!='undefined'){grip*=c.road?1-.16*WX.storm:.92;vl+=(-WX.wx*fy+WX.wz*fx)*.05*dt*WX.gust*Math.min(1,Math.abs(vf)/120)}
 c.gas=inp.gas;c.brake=inp.brake;
 if(inp.gas&&vf<c.max)vf+=c.acc*dt*(1-Math.max(0,vf)/c.max*.55);
 if(inp.brake){if(vf>8)vf-=(c.road?540:400)*dt;else if(vf>-c.rev)vf-=170*dt}
 if(!inp.gas&&!inp.brake)vf-=Math.sign(vf)*Math.min(Math.abs(vf),55*dt);
 vf*=1-drag*dt;vl*=Math.max(0,1-grip*dt);c.slip=Math.abs(vl);
 const sf=clamp(vf/110,-1,1),tgt=inp.steer*sf*(inp.hb?3.4:2.6)*(1-.42*Math.min(1,Math.abs(vf)/c.max));
 c.av+=(tgt-c.av)*Math.min(1,9*dt);
 c.acc0=(vf-(c.vf0||0))/Math.max(dt,1e-3);c.vf0=vf;c.vx=fx*vf-fy*vl;c.vy=fy*vf+fx*vl;c.a+=c.av*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;
}
function rectPush(x,y,Rr,res){
 for(const b of S){
  if(x<b.x-Rr||x>b.x+b.w+Rr||y<b.y-Rr||y>b.y+b.h+Rr)continue;
  const qx=clamp(x,b.x,b.x+b.w),qy=clamp(y,b.y,b.y+b.h);let dx=x-qx,dy=y-qy,d=Math.hypot(dx,dy);
  if(d<1e-4){const l=x-b.x,r=b.x+b.w-x,t=y-b.y,bt=b.y+b.h-y,m=Math.min(l,r,t,bt);
   if(m==l)res(-1,0,l+Rr,b.x,y);else if(m==r)res(1,0,r+Rr,b.x+b.w,y);else if(m==t)res(0,-1,t+Rr,x,b.y);else res(0,1,bt+Rr,x,b.y+b.h)}
  else if(d<Rr)res(dx/d,dy/d,Rr-d,qx,qy);
 }
 for(const o of obst){const dx=x-o.x,dy=y-o.y;if(Math.abs(dx)>Rr+o.r||Math.abs(dy)>Rr+o.r)continue;const d=Math.hypot(dx,dy),rr=Rr+o.r;if(d<rr&&d>1e-4)res(dx/d,dy/d,rr-d,o.x+dx/d*o.r,o.y+dy/d*o.r)}
 const lo=150+Rr,hi=WS-150-Rr;if(x<lo)res(1,0,lo-x,150,y);if(x>hi)res(-1,0,x-hi,WS-150,y);if(y<lo)res(0,1,lo-y,x,150);if(y>hi)res(0,-1,y-hi,x,WS-150);
}
function collideStatic(c){
 let imp=0,px=0,py=0;const fx=Math.cos(c.a),fy=Math.sin(c.a);
 for(const[ox,oy,off]of circs(c)){let x=ox,y=oy;
  rectPush(x,y,11,(nx,ny,pen,qx,qy)=>{c.x+=nx*pen;c.y+=ny*pen;x+=nx*pen;y+=ny*pen;const vn=c.vx*nx+c.vy*ny;if(vn<0){c.vx-=1.3*vn*nx;c.vy-=1.3*vn*ny;c.av+=off*(-nx*fy+ny*fx)*(-vn)*.0005;if(-vn>imp){imp=-vn;px=qx;py=qy}}});
 }
 return[imp,px,py];
}
function collideCars(a,b){
 const lim=60+Math.max(a.co?a.co[a.co.length-1]:0,b.co?b.co[b.co.length-1]:0);if(Math.abs(a.x-b.x)>lim||Math.abs(a.y-b.y)>lim)return[0];
 let imp=0,px=0,py=0;
 for(const[ax,ay]of circs(a))for(const[bx,by]of circs(b)){
  const rr=(a.cr||11)+(b.cr||11),dx=ax-bx,dy=ay-by,d=Math.hypot(dx,dy);if(d>=rr||d<1e-4)continue;
  const nx=dx/d,ny=dy/d,pen=rr-d,s=a.m+b.m;
  a.x+=nx*pen*b.m/s;a.y+=ny*pen*b.m/s;b.x-=nx*pen*a.m/s;b.y-=ny*pen*a.m/s;
  const rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
  if(rel<0){const j=-1.35*rel/(1/a.m+1/b.m);a.vx+=nx*j/a.m;a.vy+=ny*j/a.m;b.vx-=nx*j/b.m;b.vy-=ny*j/b.m;
   const cx=(ax+bx)/2,cy=(ay+by)/2;
   b.av+=((cx-b.x)*(-ny*j)-(cy-b.y)*(-nx*j))/(b.m*260);a.av+=((cx-a.x)*(ny*j)-(cy-a.y)*(nx*j))/(a.m*420);
   if(-rel>imp){imp=-rel;px=cx;py=cy}}
 }
 return[imp,px,py];
}
function manPush(m){
 rectPush(m.x,m.y,6,(nx,ny,pen)=>{m.x+=nx*pen;m.y+=ny*pen});
 const cs=parked.concat(police?[player,police]:[player]);if(typeof TRF!='undefined')for(const t of TRF)if(t.on)cs.push(t.car);
 for(const c of cs){if(Math.abs(m.x-c.x)>80||Math.abs(m.y-c.y)>80)continue;const rr=6+(c.cr||11);for(const[cx,cy]of circs(c)){const dx=m.x-cx,dy=m.y-cy,d=Math.hypot(dx,dy);if(d<rr&&d>1e-4){m.x+=dx/d*(rr-d);m.y+=dy/d*(rr-d)}}}
}
