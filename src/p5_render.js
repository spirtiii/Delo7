/* ================= RENDER ================= */
const fxo=document.getElementById('fxo'),fxG=fxo.querySelector('.gr'),fxR=fxo.querySelector('.rd');
{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),d=g.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);fxG.style.backgroundImage=`url(${c.toDataURL()})`}
function resize(){dpr=Math.min(devicePixelRatio||1,[1,1.5,2,2][QS.q]);renderer.setPixelRatio(dpr);renderer.setSize(innerWidth,innerHeight,false);
 const k=Math.min([.6,.85,1,1][QS.q]*dpr*EF.rs(),[900,1400,1900,2600][QS.q]/Math.max(innerWidth,innerHeight));if(typeof setCtl=='function'&&state!='title')setCtl();const w=Math.round(innerWidth*k),h=Math.round(innerHeight*k);
 rt.setSize(w,h);bA.setSize(w>>2,h>>2);bB.setSize(w>>2,h>>2);postM.uniforms.uR.value.set(w,h);
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();ov.width=innerWidth*dpr;ov.height=innerHeight*dpr}
addEventListener('resize',resize);resize();
const syncCar=(c,m)=>{m.g.position.set(c.x,0,c.y);m.g.rotation.y=-c.a};
const front=(c,side,d)=>{const fx=Math.cos(c.a),fy=Math.sin(c.a);return[c.x+fx*d-fy*side,c.y+fy*d+fx*side]};
const _v=new THREE.Vector3();
let lampSortT=0,lampNear=[];
const TALK={'Дэнчик':()=>npc.dench,'Баба Валя':()=>npc.gran,'Санитар':()=>npc.san,'Зина':()=>npc.zina,'Человек в сером':()=>ghostH,'Виталя':()=>npc.pax,'Нервный':()=>npc.pax,'Серёга':()=>manH};
let ckT=0,mirN=0;
function render3D(now,dt){
 renderer.info.reset();syncCar(player,pM);if(pM.by===undefined)pM.by=pM.body.position.y;pM.body.position.y=pM.by+VEH.bz*.6;for(const h of CHARS)tickChar(h,dt);
 {const ps=spd(player);pM.body.rotation.x=lerp(pM.body.rotation.x,clamp(latA*.00008,-.08,.08),Math.min(1,dt*6));pM.body.rotation.z=lerp(pM.body.rotation.z,clamp((player.acc0||0)*.00009,-.05,.05),Math.min(1,dt*5));
  const fwd=(player.vx*Math.cos(player.a)+player.vy*Math.sin(player.a));for(const w of pM.wheels){w.w.rotation.z-=fwd*dt/4.6;if(w.front)w.piv.rotation.y=-steerV*.45}}
 const title=state=='title',night=1-dawn,foot=mode=='foot',cm=camMode();
 const lightsOn=title?!(TT.flick>0&&Math.random()<.5):(!player.dead&&VEH.lights),flick=fear>.6&&Math.random()<.1;
 [[hlL,7],[hlR,-7]].forEach(([l,s],i)=>{const[a,b]=front(player,s,24),[tx,tz]=front(player,s*1.6,230);l.position.set(a,10,b);l.target.position.set(tx,0,tz);l.intensity=lightsOn?(flick?1:9):0;hlGlow[i].position.set(a,10,b);hlGlow[i].material.opacity=lightsOn&&cm!=2?.5:0});
 for(const b of pM.beams)b.visible=lightsOn&&!flick&&!cine.on;
 const[rx,rz]=front(player,0,-30);tail.position.set(rx,8,rz);tail.intensity=lightsOn?(player.brake?3:1):0;pM.tl.color.setHex(lightsOn?(player.brake?0xff2020:0x8a0a0a):0x200404);pM.hl.color.setHex(lightsOn?0xfff6dc:0x333028);
 fill.position.set(foot?man.x:player.x,60,(foot?man.y:player.y)+20);fill.intensity=foot?1.1:(camMode()==2?.12:1.2);
 if(police){cM.g.visible=true;syncCar(police,cM);const[a,b]=front(police,0,23),[tx,tz]=front(police,0,230);pSpot.position.set(a,10,b);pSpot.target.position.set(tx,0,tz);pSpot.intensity=7;
  const f=Math.floor(now/140)%2;cM.red.color.setHex(f?0xff2020:0x300000);cM.blue.color.setHex(f?0x000030:0x3060ff);cM.tl.color.setHex(police.brake?0xff2020:0x8a0a0a);copGlow.position.set(police.x,2,police.y);copGlow.material.color.setHex(f?0xff2030:0x2050ff);copGlow.material.opacity=.6}
 else{cM.g.visible=false;pSpot.intensity=0;copGlow.material.opacity=0}
 if(foot){const fx=Math.cos(man.a),fy=Math.sin(man.a);torch.position.set(man.x+fx*3,14,man.y+fy*3);torch.target.position.set(man.x+fx*160,0,man.y+fy*160);torch.intensity=torchOn?7:0;
  torchBeam.visible=torchOn&&!cine.on;torchBeam.position.set(man.x+fx*4,14,man.y+fy*4);torchBeam.rotation.set(0,-man.a,-.07)}else{torch.intensity=0;torchBeam.visible=false}
 manH.g.visible=foot;if(foot)animH(manH,man.x,man.y,man.a,man.spd,dt);
 const gv=ghost.vis||!!app;if(!cine.on||ghost.vis)ghostH.g.visible=gv||(cine.on&&ghostH.g.visible);
 if(ghost.vis){animH(ghostH,ghost.x,ghost.y,ghost.a,ghost.frozen||!ghost.hunt?0:ghost.spd*1.1,dt);if(!ghost.frozen&&ghost.hunt)ghostH.g.position.x+=(Math.random()-.5)*1.2}
 else if(app){ghostH.g.visible=true;ghostH.spd=0;ghostH.g.position.set(app.x,0,app.y);ghostH.g.rotation.y=-Math.atan2(player.y-app.y,player.x-app.x)}
 if(ghostH.g.visible)ghostH.eyes.color.setScalar(.6+.4*Math.random());
 // talking heads
 if(cur&&TALK[cur.who]){const h=TALK[cur.who]();if(h&&h.head){if(h.mixer){h.head.rotation.x+=Math.sin(now/110)*.12;h.head.rotation.y+=Math.sin(now/420)*.15}}}
 ghostH.frozen=!!(ghost.vis&&ghost.frozen);
 evTick3(dt,now);
 shaftIM.visible=camera.position.y>70;
 lampSortT-=dt;if(lampSortT<=0){lampSortT=.3;const fc=foot?man:player.x<-1000?cam:player;lampNear=liveLamps.slice().sort((a,b)=>(a.x-fc.x)**2+(a.y-fc.y)**2-((b.x-fc.x)**2+(b.y-fc.y)**2)).slice(0,5)}
 lampL.forEach((s,i)=>{const l=lampNear[i];if(!l||l.off||i>=[3,4,5,5][QS.q]){s.intensity=0;return}s.position.set(l.lx,LT-3,l.lz);s.target.position.set(l.lx,0,l.lz);
  const fl=title&&l===TT.lamp&&TT.flick>0?(Math.random()<.45?1:.03):(l.f<.12||(fear>.5&&Math.hypot(l.x-man.x,l.y-man.y)<300))?(Math.random()<.8?1:.1):1;s.intensity=1.8*night*fl;if(l.g)l.g.material.opacity=.1*night*fl});
 const marks=title||cine.on?[]:tg.map(t=>[t.p,t.c]);
 MK.forEach((m,i)=>{if(marks[i])m.set(marks[i][0],marks[i][1],now);else m.g.visible=false});
 for(const b of B)if(b.signM){const f=(b.sign=='СУГРОБ'||b.dead)&&Math.random()<(b.dead?.15:.04)?.1:1;b.signM.material.opacity=f;b.signG.material.opacity=(b.dead?.25:.45)*f}
 {const a=spP.geometry.attributes.position.array,c=puP.geometry.attributes.position.array;let i=0,j=0;
  for(const q of parts){if(q.t=='s'&&i<400){a[i*3]=q.x;a[i*3+1]=6+q.l*20;a[i*3+2]=q.y;i++}else if(q.t!='s'&&j<700){c[j*3]=q.x;c[j*3+1]=q.z??3;c[j*3+2]=q.y;j++}}
  spP.geometry.setDrawRange(0,i);puP.geometry.setDrawRange(0,j);spP.geometry.attributes.position.needsUpdate=true;puP.geometry.attributes.position.needsUpdate=true}
 {const bf=Math.floor(now/650)%2;blinkM.color.setHex(bf?0xffb020:0x2a1a04);blinkP.material.opacity=bf?.85:0}
 // camera
 const H=innerHeight,Wd=innerWidth,asp=Wd/H,land=asp>1,carUI=!title&&!foot&&state!='end'&&!cine.on;
 const topB=carUI?56:0,dashB=title||cine.on?0:carUI?(land?110:190):(land?96:130);
 const wantF=cm==2?62:cm==1?56:cm==3?50:cm==-1?40:50,wantN=cm==2?1:cm>=1||cm==-1?2:20,ddL=[700,1000,1400,1900][QS.dd|0],wantFar=cm==0||cine.on?6000:ddL*1.35+300;
 if(!cine.on&&(camera.fov!==wantF||camera.near!==wantN||camera.far!==wantFar)){camera.fov=wantF;camera.near=wantN;camera.far=wantFar;camera.updateProjectionMatrix()}else if(cine.on&&(camera.fov!==50||camera.far!==6000)){camera.fov=50;camera.far=6000;camera.updateProjectionMatrix()}
 if(cm==-1)titleTick(dt,now);
 else if(cine.on){camera.clearViewOffset();const k=Math.min(1,dt*cine.k);cine.cp.lerp(cine.pos,k);cine.cl.lerp(cine.look,k);
  camera.position.copy(cine.cp);if(shake)camera.position.x+=(Math.random()-.5)*shake*.5;camera.lookAt(cine.cl)}
 else if(cm>=1){camera.clearViewOffset();camApply(dt,cm);cine.cp.copy(camera.position);cine.cl.set(player.x,8,player.y)}
 else{const vh=asp<1?(foot?150:250)/asp:(foot?260:380),dist=vh/2/Math.tan(25*Math.PI/180),cy=(topB+(H-dashB))/2;
  camera.setViewOffset(Wd,H,0,H/2-cy,Wd,H);
  const sx=shake?(Math.random()-.5)*shake:0,sz=shake?(Math.random()-.5)*shake:0,tilt=foot?.42:.6;
  camera.position.set(cam.x+sx,dist*.8,cam.y+dist*tilt+sz);camera.lookAt(cam.x+sx,0,cam.y-30+sz);cine.cp.copy(camera.position);cine.cl.set(cam.x,0,cam.y-30)}
 const fo=foot?man:player,chH=camera.position.y;
 for(const b of B){let hide=false;if(!title&&!cine.on&&cm!=2){if(cm<=0){for(let k=1;k<=5&&!hide;k++){const t=k/5*b.ht/chH,px=lerp(fo.x,camera.position.x,t),pz=lerp(fo.y,camera.position.z,t);if(px>b.x-12&&px<b.x+b.w+12&&pz>b.y-12&&pz<b.y+b.h+12)hide=true}}
   else for(let k=1;k<=6&&!hide;k++){const t=k/6,px=lerp(fo.x,camera.position.x,t),pz=lerp(fo.y,camera.position.z,t),py=lerp(8,camera.position.y,t);if(py<b.ht&&px>b.x-4&&px<b.x+b.w+4&&pz>b.y-4&&pz<b.y+b.h+4)hide=true}}
  if(b.hollow&&(foot||cine.on)&&((man.x>b.x&&man.x<b.x+b.w&&man.y>b.y-6&&man.y<b.y+b.h+30)||cine.on&&Math.hypot(cine.cl.x-955,cine.cl.z-1790)<80))hide=true;
  const o=lerp(b.op??1,hide?.22:1,Math.min(1,dt*8));if(o!==b.op){b.op=o;for(const m of b.mats){m.transparent=o<.99;m.opacity=o;m.depthWrite=o>=.99}if(b.lab)b.lab.material.opacity=o;if(b.roof)b.roof.visible=o>.5}}
 scene.background.copy(NIGHT).lerp(STORMC,WX.storm*.55).lerp(DAWNC,dawn);scene.fog.color.copy(scene.background);
 {const st=WX.storm,top=cm==0||cine.on;scene.fog.density=top?.00055*(1+st*.6):[.0042,.003,.0022,.0017][QS.dd|0]*(.8+st*.7)*(cm==-1?.75:1);
  const lx=top?cam.x:camera.position.x,lz=top?cam.y:camera.position.z;LODU.value.set(lx,lz,top?1500:ddL,1);LODT.value.set(lx,lz,top?1300:ddL*.85,1);
  const tH=QS.f?rt.height:renderer.domElement.height,px=tH/(2*Math.tan(camera.fov*Math.PI/360)),su=snowP.material.uniforms,du=driftP.material.uniforms;
  const near=cm>=1||cm==-1,fcx=near?camera.position.x:cine.on?cine.cl.x:cam.x,fcz=near?camera.position.z:cine.on?cine.cl.z:cam.y,fcy=near?camera.position.y:200;
  const nS=Math.min(SNOW_N,Math.round([900,1800,3200,5200][QS.sn|0]*EF.snowK()*(.45+.8*st)*(near?1:1.2)));snowP.geometry.setDrawRange(0,nS);
  su.uC.value.set(fcx,fcy,fcz);su.uBox.value.set(near?640:1300,near?260:760,near?640:1300);su.uOff.value.set(WX.offX,WX.offZ);su.uFall.value=WX.fall;su.uT.value=now/1000;su.uPx.value=px;su.uSize.value=near?.9:2.4;su.uMax.value=(near?7:12)*dpr;
  su.uOp.value=(.5+.25*st)*(1-snowStop*Math.min(1,dawn*2))*(.55+.45*night);
  const hx=Math.cos(player.a),hz=Math.sin(player.a);su.uHP.value.set(player.x+hx*24,10,player.y+hz*24);su.uHD.value.set(hx,-.03,hz).normalize();su.uHOn.value=lightsOn&&(mode=='car'||title)?1:0;
  driftP.visible=st>.3&&!snowStop;if(driftP.visible){driftP.geometry.setDrawRange(0,Math.round(900*EF.snowK()));du.uC.value.set(fcx,4.5,fcz);du.uOff.value.set(WX.offX,WX.offZ);du.uFall.value=WX.fall;du.uT.value=now/1000;du.uPx.value=px;du.uMax.value=8*dpr;du.uOp.value=Math.min(.7,(st-.3)*1.4);du.uHP.value.copy(su.uHP.value);du.uHD.value.copy(su.uHD.value);du.uHOn.value=su.uHOn.value}
  const tu=steamP.material.uniforms;tu.uT.value=now/1000;tu.uW.value.set(WX.wx*.4,WX.wz*.4);tu.uPx.value=px}
 CK.g.visible=cm==2&&!cine.on&&!foot;for(const m of CK.hide)m.visible=!CK.g.visible;
 if(!foot){CK.wheel.rotation.x=-steerV*1.7;for(const w of CK.wip)w.rotation.y=VEH.wipA;CK.lev.rotation.x=VEH.gear=='R'?.3:VEH.gear=='N'?0:(+VEH.gear%2?-.25:.25);
  if(CK.g.visible){ckT-=dt;if(ckT<=0){ckT=1/12;ckDraw(spd(player)*.3,VEH.rpm,VEH.gear,VEH.fuel,VEH.temp,VEH.odo,{lights:VEH.lights,wip:VEH.wip,heat:VEH.heat,check:VEH.check});const st=radStation().s;ckRadio(RAD.on,RAD.f,st?st.n:'',radTxt(),RAD.sig)}}}hemi.intensity=.8+1.6*dawn;hemi.color.copy(HS).lerp(HD,dawn);renderer.toneMappingExposure=1.25+.2*dawn;
 const sc=Math.max(scare,glitchT>0?.6:0,fear*.5,mirrorScareT>0?.5:0);
 const useMir=carUI&&state=='play'&&EF.mr();if(useMir){const mw=Math.min(150,Wd*.34);MIR.w=Math.round(mw);MIR.h=38;MIR.x=Math.round(Wd/2-mw/2);MIR.y=8;if((mirN++)%(QS.q>=3?2:3)==0)mirRender()}else MIR.ok=false;
 const rcam=EVX.back&&mode=='car'&&state=='play'?backCamSet():(EVX.back=false,camera);
 if(!QS.f){fxo.style.display='block';renderer.setRenderTarget(null);renderer.render(scene,rcam);if(EVX.back)backCapture();if(useMir)mirBlit();if(PH.snap)phCapture();
  const gv=[0,.09,.17][QS.g]*(foot?1.4:1)+sc*.15;fxG.style.opacity=gv;fxG.style.transform=`translate(${(Math.random()*64|0)-32}px,${(Math.random()*64|0)-32}px)`;fxR.style.opacity=Math.min(1,sc*1.3);
  hud(now,marks,carUI,topB,dashB,cm);return}
 fxo.style.display='none';
 // render + bloom + post
 renderer.setRenderTarget(rt);renderer.render(scene,rcam);
 const blo=EF.bl();if(blo){brightM.uniforms.tD.value=rt.texture;fsPass(brightM,bA);
 blurM.uniforms.tD.value=bA.texture;blurM.uniforms.dir.value.set(1/bA.width,0);fsPass(blurM,bB);
 blurM.uniforms.tD.value=bB.texture;blurM.uniforms.dir.value.set(0,1/bA.height);fsPass(blurM,bA)}else{renderer.setRenderTarget(bA);renderer.clear()}
 postM.uniforms.uT.value=now/1000;postM.uniforms.uS.value=sc;postM.uniforms.uV.value=foot&&!cine.on?1:0;postM.uniforms.uG.value=[0,.03,.065][QS.g]*(foot?1.5:1)+sc*.08;postM.uniforms.uB.value=blo?.55:0;
 postM.uniforms.uM.value=EF.mb()&&!title&&!cine.on&&!foot?clamp((spd(player)-120)/900,0,1)*(cm==0?.012:.03):0;postM.uniforms.uC.value.set(.5,cm==0?.5:.58);
 fsPass(postM,null);if(EVX.back)backCapture();if(useMir)mirBlit();if(PH.snap)phCapture();
 hud(now,marks,carUI,topB,dashB,cm);
}
/* ================= HUD ================= */
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)}
let hudCm=0;
function hud(now,marks,carUI,topB,dashB,cm){hudCm=cm;
 const g=hx,W=innerWidth,H=innerHeight;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 if(state=='title'||cine.on)return;
 const fc=mode=='foot'?man:player;
 if(cm==2&&carUI){wshDraw(g,W,H);g.setTransform(dpr,0,0,dpr,0,0)}
 // arrows: direction from world delta (camera is fixed north-up), visibility from projection
 if(state=='play')for(const[p,c]of marks){_v.set(p.x,0,p.y).project(camera);const sx=(_v.x*.5+.5)*W,sy=(-_v.y*.5+.5)*H;
  const cx=W/2,cy=(topB+H-dashB)/2,mx=W/2-40,my=(H-dashB-topB)/2-40;
  if(_v.z<1&&Math.abs(sx-cx)<mx&&Math.abs(sy-cy)<my)continue;
  let a;if(cm>=1){const rel=wrapA(Math.atan2(p.y-fc.y,p.x-fc.x)-(cm==3?Math.atan2(fc.y-camera.position.z,fc.x-camera.position.x):CAMM.h+CAMM.ly));a=rel-Math.PI/2}else a=Math.atan2((p.y-fc.y)*.85,p.x-fc.x);
  const s=Math.min(mx/Math.abs(Math.cos(a)||1e-3),my/Math.abs(Math.sin(a)||1e-3)),x=cx+Math.cos(a)*s,y=cy+Math.sin(a)*s;
  g.save();g.translate(x,y);g.rotate(a);g.fillStyle=`rgba(${c},.92)`;g.beginPath();g.moveTo(18,0);g.lineTo(-10,-11);g.lineTo(-4,0);g.lineTo(-10,11);g.fill();g.restore();
  g.fillStyle=`rgba(${c},.92)`;g.font="12px 'PT Mono',monospace";g.textAlign='center';g.fillText(Math.round(Math.hypot(p.x-fc.x,p.y-fc.y)/10)+' м',x-Math.cos(a)*30,y-Math.sin(a)*30+4)}
 const hh=String(Math.floor(gmin/60)%24).padStart(2,'0'),mm=String(Math.floor(gmin)%60).padStart(2,'0');
 if(carUI)cockpit(g,W,H,now,hh,mm,marks,dashB);else if(mode=='foot')vhs(g,W,H,now,hh,mm,marks);
}
function gps(g,x,y,w,h,marks,fc,sc,rot){
 g.save();rr(g,x,y,w,h,6);g.fillStyle='#04070a';g.fill();g.clip();
 const cx=x+w/2,cy=y+h/2,S=sc;if(rot!=null){g.translate(cx,cy);g.rotate(rot);g.translate(-cx,-cy)}g.strokeStyle='#2b3b4a';g.lineWidth=Math.max(2,120*S);
 for(const r of roads){g.beginPath();if(r[2]>r[3]){g.moveTo(cx+(r[0]-fc.x)*S,cy+(r[1]+60-fc.y)*S);g.lineTo(cx+(r[0]+r[2]-fc.x)*S,cy+(r[1]+60-fc.y)*S)}else{g.moveTo(cx+(r[0]+60-fc.x)*S,cy+(r[1]-fc.y)*S);g.lineTo(cx+(r[0]+60-fc.x)*S,cy+(r[1]+r[3]-fc.y)*S)}g.stroke()}
 g.fillStyle='#16212b';for(const b of B)g.fillRect(cx+(b.x-fc.x)*S,cy+(b.y-fc.y)*S,b.w*S,b.h*S);
 if(NAV.route.length&&mode=='car'){g.strokeStyle='rgba(63,169,255,.85)';g.lineWidth=2.5;g.beginPath();NAV.route.forEach((p,i)=>{const X=cx+(p.x-fc.x)*S,Y=cy+(p.y-fc.y)*S;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.stroke()}
 if(NAV.ghost&&Math.floor(performance.now()/250)%2){g.fillStyle='#ff2a2a';g.beginPath();g.arc(clamp(cx+(NAV.ghost.x-fc.x)*S,x+6,x+w-6),clamp(cy+(NAV.ghost.y-fc.y)*S,y+6,y+h-6),4,0,TAU);g.fill()}
 for(const[p,c]of marks){let px=cx+(p.x-fc.x)*S,py=cy+(p.y-fc.y)*S;const out=px<x+6||px>x+w-6||py<y+6||py>y+h-6;px=clamp(px,x+6,x+w-6);py=clamp(py,y+6,y+h-6);g.fillStyle=`rgb(${c})`;g.beginPath();g.arc(px,py,out?3:5,0,TAU);g.fill()}
 const a=mode=='foot'?man.a:player.a;g.save();g.translate(cx,cy);g.rotate(a);g.fillStyle='#57e6c0';g.beginPath();g.moveTo(7,0);g.lineTo(-5,-5);g.lineTo(-2,0);g.lineTo(-5,5);g.fill();g.restore();
 g.restore();g.strokeStyle='#2c2d31';rr(g,x,y,w,h,6);g.stroke();
}
function gauge(g,x,y,R0,sp,warn){
 g.fillStyle='rgba(6,7,10,.72)';g.beginPath();g.arc(x,y,R0+6,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=1;g.stroke();
 const a0=Math.PI*.75,a1=Math.PI*2.25,k=clamp(sp/240,0,1);
 g.lineCap='round';g.lineWidth=5;g.strokeStyle='rgba(255,255,255,.08)';g.beginPath();g.arc(x,y,R0-3,a0,a1);g.stroke();
 const gr=g.createLinearGradient(x-R0,y,x+R0,y);gr.addColorStop(0,'#f0b35a');gr.addColorStop(1,'#e0242f');g.strokeStyle=gr;g.shadowColor='#e0242f';g.shadowBlur=warn?14:6;
 g.beginPath();g.arc(x,y,R0-3,a0,a0+(a1-a0)*k+(warn?(Math.random()-.5)*.06:0));g.stroke();g.shadowBlur=0;g.lineCap='butt';
 g.strokeStyle='rgba(236,231,220,.55)';g.lineWidth=1;for(let v=0;v<=240;v+=20){const a=lerp(a0,a1,v/240);g.beginPath();g.moveTo(x+Math.cos(a)*(R0-10),y+Math.sin(a)*(R0-10));g.lineTo(x+Math.cos(a)*(R0-14),y+Math.sin(a)*(R0-14));g.stroke()}
 g.fillStyle='#ece7dc';g.font="800 "+Math.round(R0*.5)+"px Inter,sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText(Math.round(sp),x,y-2);
 g.fillStyle='#8d929b';g.font="600 9px Inter,sans-serif";g.fillText('КМ/Ч',x,y+R0*.42);
}
function cockpit(g,W,H,now,hh,mm,marks,D){
 const land=W>H;
 let gr=g.createLinearGradient(0,0,0,56);gr.addColorStop(0,'rgba(4,4,6,.95)');gr.addColorStop(1,'rgba(4,4,6,0)');g.fillStyle=gr;g.fillRect(0,0,W,56);
 const mw=Math.min(150,W*.34),mh=38,mx=W/2-mw/2,my=8;
 g.fillStyle='#09090b';rr(g,mx-4,my-4,mw+8,mh+8,12);g.fill();g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;g.stroke();
 g.save();rr(g,mx,my,mw,mh,9);g.clip();if(MIR.ok)g.clearRect(mx,my,mw,mh);mirrorView(g,mx,my,mw,mh,now,MIR.ok);g.restore();
 g.fillStyle='#09090b';g.fillRect(W/2-3,0,6,my);
 const ax=W/2,ay=my+mh+3,ang=clamp(pend,-.9,.9);
 const pt=(L,o,dx=0)=>[ax+dx+Math.sin(ang*o)*L,ay+Math.cos(ang*o)*L];
 const[cx,cy]=pt(58,1,-7),[tx,ty]=pt(32,.8,9);
 g.strokeStyle='#8a7a5a';g.beginPath();g.moveTo(ax-7,ay);g.lineTo(cx,cy);g.stroke();
 for(let i=1;i<10;i++){const[bx,by]=pt(i*6,1,-7);g.fillStyle=i%3?'#5a3a22':'#c9a65a';g.beginPath();g.arc(bx,by,1.5,0,TAU);g.fill()}
 g.save();g.translate(cx,cy);g.rotate(-ang);g.fillStyle='#d8b460';g.shadowColor='#ffd27a';g.shadowBlur=5;g.fillRect(-1.5,0,3,18);g.fillRect(-5.5,4.5,11,2.8);g.fillRect(-3.6,12,7.2,2.2);g.shadowBlur=0;g.restore();
 g.strokeStyle='#ccc';g.beginPath();g.moveTo(ax+9,ay);g.lineTo(tx,ty);g.stroke();
 g.save();g.translate(tx,ty);g.rotate(-ang*.8);g.fillStyle='#1f6b2c';g.beginPath();g.moveTo(0,0);g.lineTo(7,8);g.lineTo(3.5,8);g.lineTo(9,15);g.lineTo(4.5,15);g.lineTo(10,22);g.lineTo(-10,22);g.lineTo(-4.5,15);g.lineTo(-9,15);g.lineTo(-3.5,8);g.lineTo(-7,8);g.closePath();g.fill();g.restore();
 // bottom fade instead of a heavy dashboard
 gr=g.createLinearGradient(0,H-D-60,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,.8)');g.fillStyle=gr;g.fillRect(0,H-D-60,W,D+60);
 const warn=fear>.5||scare>.5||player.dead,sp=spd(player)*.3,ctrlH=land?0:104;
 let gx,gyy,R0,px,py,pw,ph;
 if(land){R0=38;gx=W/2-120;gyy=H-56;pw=150;ph=82;px=W/2-40;py=H-ph-14}
 else{R0=38;gx=20+R0;gyy=H-ctrlH-R0-18;pw=Math.min(132,W*.34);ph=78;px=W-16-pw;py=H-ctrlH-ph-12}
 gauge(g,gx,gyy,R0,sp,warn);
 {const a0=Math.PI*.75,a1=Math.PI*2.25,k=clamp(VEH.rpm/7000,0,1);g.lineWidth=3;g.lineCap='round';g.strokeStyle='rgba(255,255,255,.07)';g.beginPath();g.arc(gx,gyy,R0+11,a0,a1);g.stroke();
  g.strokeStyle=VEH.rpm>5500?'#ff4a3a':'#7fb8ff';g.beginPath();g.arc(gx,gyy,R0+11,a0,a0+(a1-a0)*k);g.stroke();g.lineCap='butt';
  g.font="800 12px 'PT Mono',monospace";g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f0b35a';g.fillText(VEH.gear,gx,gyy+R0*.72);
  const bx=land?gx-R0-68:gx+R0+18,by=land?gyy-26:gyy-30;g.fillStyle='rgba(6,7,10,.72)';rr(g,bx,by,52,58,9);g.fill();g.textBaseline='alphabetic';
  const bar=(yy,lbl,v,col)=>{g.fillStyle='#8d929b';g.font="700 8px Inter";g.textAlign='left';g.fillText(lbl,bx+6,yy);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(bx+6,yy+3,40,4);g.fillStyle=col;g.fillRect(bx+6,yy+3,40*clamp(v,0,1),4)};
  bar(by+11,'ТОПЛ',VEH.fuel,VEH.fuel<.2?'#ff4a3a':'#ece7dc');bar(by+27,'ТЕМП '+Math.round(VEH.temp)+'°',(VEH.temp-40)/80,VEH.temp>105?'#ff4a3a':'#f0b35a');
  g.fillStyle='#8d929b';g.font="700 8px 'PT Mono',monospace";g.fillText(String(Math.floor(VEH.odo)).padStart(6,'0'),bx+6,by+44);
  const ic=[['≡D',VEH.lights,'#5ad06a'],['⛆',VEH.wip,'#5ac0ff'],['♨',VEH.heat,'#ffa040'],['⛽',VEH.fuel<.2,'#ffb020']];g.font="700 9px Inter";ic.forEach(([t,on,c],i)=>{g.fillStyle=on?c:'rgba(255,255,255,.15)';g.fillText(t,bx+5+i*11,by+55)})}
 g.fillStyle='rgba(6,7,10,.72)';rr(g,px,py,pw,ph,12);g.fill();g.strokeStyle='rgba(255,255,255,.1)';g.stroke();
 gps(g,px+6,py+20,pw-12,ph-26,marks,player,.04,hudCm>=1?-player.a-Math.PI/2:null);
 if(NAV.route.length){g.font="700 9px 'PT Mono',monospace";g.textAlign='center';g.fillStyle='#7fb8ff';g.fillText((NAV.len/10000).toFixed(1)+' км · '+NAV.eta+' мин',px+pw/2,py+ph-3)}
 g.font="700 11px 'PT Mono',monospace";g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle='#ff4a3a';g.fillText(money.toLocaleString('ru-RU')+' ₽',px+8,py+14);
 g.textAlign='right';g.fillStyle='#7fe0c4';g.fillText(hh+(Math.floor(now/500)%2?':':' ')+mm,px+pw-8,py+14);
 const tx2=land?W/2+170:W/2,ty2=land?H-30:H-ctrlH-28,lbl=passenger?'ЗАНЯТ':'СВОБОДЕН';
 g.font="700 10px Inter,sans-serif";const tw=g.measureText(lbl).width+28;g.fillStyle='rgba(6,7,10,.72)';rr(g,tx2-tw/2,ty2-11,tw,22,11);g.fill();
 g.fillStyle=passenger?'#f0b35a':'#5fe08a';g.beginPath();g.arc(tx2-tw/2+11,ty2,3.5,0,TAU);g.fill();g.fillStyle='#ece7dc';g.textAlign='left';g.textBaseline='middle';g.fillText(lbl,tx2-tw/2+19,ty2+.5);
 if(warn&&Math.floor(now/300)%2){g.fillStyle='#ff9a1a';g.font="800 10px Inter";g.textAlign='center';g.fillText('⚠ CHECK',gx,gyy+R0+16)}
 if(talking()&&kindOf(cur?.who,cur?.k)=='radio'){g.fillStyle='#7fc0ff';for(let i=0;i<9;i++){const h=2+Math.random()*9;g.fillRect(px+pw-44+i*4,py+ph+6-h+12,2.5,h)}}
}
function mirrorView(g,x,y,w,h,now,real){
 let gr;if(!real){gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#14171c');gr.addColorStop(1,'#07080a');g.fillStyle=gr;g.fillRect(x,y,w,h);
 g.fillStyle='#1d2229';g.fillRect(x+w*.18,y+4,w*.64,h*.42)}
 if(police){const f=Math.floor(now/140)%2;g.fillStyle=f?'rgba(255,40,40,.55)':'rgba(60,90,255,.55)';g.fillRect(x+w*.18,y+4,w*.64,h*.42)}
 if(!real){for(let i=0;i<3;i++){const lx=x+w*.25+((now/40+i*60)%(w*.5));g.fillStyle='rgba(255,230,190,.06)';g.fillRect(lx,y+4,6,h*.42)}
 g.fillStyle='#101215';rr(g,x+4,y+h*.62,w-8,h*.5,6);g.fill();
 g.fillStyle='#16181c';rr(g,x+w*.2,y+h*.42,w*.16,h*.3,4);g.fill();rr(g,x+w*.64,y+h*.42,w*.16,h*.3,4);g.fill()}
 const st=mirrorScareT>0?'grey':mirror,cx=x+w*.5,j=st=='grey'?(Math.random()-.5)*3:0;
 if(st=='pax'||st=='dench'||st=='gran'){g.fillStyle=st=='gran'?'#2a2430':'#0b0b0d';g.beginPath();g.ellipse(cx-10,y+h*.5,8,9,0,0,TAU);g.fill();g.fillRect(cx-24,y+h*.62,28,h*.4);
  if(st=='dench'){gr=g.createRadialGradient(cx-6,y+h*.75,1,cx-6,y+h*.75,18);gr.addColorStop(0,'rgba(150,200,255,.7)');gr.addColorStop(1,'rgba(150,200,255,0)');g.fillStyle=gr;g.fillRect(x,y,w,h)}}
 if(st=='lena'||st=='wet'){if(st=='lena'){g.fillStyle='#0a0809';g.beginPath();g.ellipse(cx-12,y+h*.52,11,16,0,0,TAU);g.fill();g.fillStyle='#9fa8a8';g.beginPath();g.ellipse(cx-12,y+h*.5,6,8,0,0,TAU);g.fill();g.fillStyle='#000';g.fillRect(cx-15,y+h*.47,2,2);g.fillRect(cx-10,y+h*.47,2,2);g.fillStyle='#c8ccca';g.fillRect(cx-24,y+h*.7,24,h*.3)}
  g.fillStyle='rgba(160,190,210,.35)';for(let k=0;k<9;k++){const px=cx-26+((k*37+(now/40|0)*(k%3))%40),py=y+h*.6+((k*53+now/9)%(h*.4));g.fillRect(px,py,1.2,3)}}
 if(st=='grey'){g.fillStyle='#bdbab0';g.beginPath();g.ellipse(cx+12+j,y+h*.48,9,13,0,0,TAU);g.fill();g.fillStyle='#000';g.beginPath();g.ellipse(cx+8+j,y+h*.44,2.6,3.6,0,0,TAU);g.ellipse(cx+16+j,y+h*.44,2.6,3.6,0,0,TAU);g.fill();
  g.fillStyle='#fff';g.fillRect(cx+8+j,y+h*.45,.8,.8);g.fillRect(cx+16+j,y+h*.45,.8,.8);g.fillStyle='#2a2a2c';g.fillRect(cx-2+j,y+h*.68,28,h*.4)}
 g.fillStyle='rgba(255,255,255,.05)';g.beginPath();g.moveTo(x,y+h);g.lineTo(x+w*.35,y);g.lineTo(x+w*.45,y);g.lineTo(x+w*.1,y+h);g.fill();
}
function vhs(g,W,H,now,hh,mm,marks){
 const t=22,m=10;g.strokeStyle='rgba(236,231,220,.55)';g.lineWidth=2;
 for(const[x,y,sx,sy]of[[m,m+4,1,1],[W-m,m+4,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]]){g.beginPath();g.moveTo(x,y+sy*t);g.lineTo(x,y);g.lineTo(x+sx*t,y);g.stroke()}
 const s=String(Math.floor(gtime)%60).padStart(2,'0');
 g.font="700 12px 'PT Mono',monospace";g.textAlign='center';g.textBaseline='middle';
 const txt='REC  '+hh+':'+mm+':'+s,tw=g.measureText(txt).width+30;g.fillStyle='rgba(0,0,0,.45)';rr(g,W/2-tw/2,14,tw,24,12);g.fill();
 if(Math.floor(now/600)%2){g.fillStyle='#e0242f';g.beginPath();g.arc(W/2-tw/2+12,26,4.5,0,TAU);g.fill()}
 g.fillStyle='#ece7dc';g.fillText(txt,W/2+6,26.5);
 const bx=W-14-104,by=66;g.fillStyle='rgba(6,7,10,.6)';rr(g,bx,by,104,52,12);g.fill();
 const bar=(y,lbl,v,col)=>{g.fillStyle='#8d929b';g.font="700 9px Inter";g.textAlign='left';g.fillText(lbl,bx+10,y);g.fillStyle='rgba(255,255,255,.1)';rr(g,bx+48,y-3,46,6,3);g.fill();g.fillStyle=col;rr(g,bx+48,y-3,46*clamp(v,0,1),6,3);g.fill()};
 bar(by+15,'ФОНАРЬ',battery/100,battery<20?'#e0242f':'#ece7dc');bar(by+29,'БЕГ',stamina,'#c9c4b0');
 const bpm=Math.round(70+fear*90+scare*20);g.fillStyle=fear>.4?'#e0242f':'#ece7dc';g.font="700 10px Inter";g.fillText('♥ '+bpm,bx+10,by+43);
 const mz=Math.min(104,W*.26);g.save();g.beginPath();g.arc(W-14-mz/2,by+60+mz/2,mz/2,0,TAU);g.clip();gps(g,W-14-mz,by+60,mz,mz,marks,man,.06);g.restore();
 g.strokeStyle='rgba(255,255,255,.15)';g.beginPath();g.arc(W-14-mz/2,by+60+mz/2,mz/2,0,TAU);g.stroke();
}
/* ================= LOOP ================= */
let dbgK=1,lastRaw=performance.now();function frame(now){const rdt=Math.max(0,(now-lastRaw)/1000);lastRaw=now;const dt=Math.min(.05,Math.max(0,(now-last)/1000))*dbgK;last=now;
 if(state=='play'||state=='title')wxUpdate(dt);
 if(state=='play')update(dt);
 try{render3D(now,dt)}catch(e){console.error(e)}aqTick(rdt);devTick(rdt);requestAnimationFrame(frame)}
resetWorld();titleScene();
$('#load').remove();requestAnimationFrame(frame);
window.__g={get k(){return{CK,pM,camera,CAMM,VEH,QS,RAD,PH,WX,AQ,MIR,TRF,scene,renderer,EVX,SC,evRun3,stream,denchInside,FS,man,ghost,scDraw}},get s(){return{state,mode,gtime,player,man,cam,money,tg:tg.map(t=>[t.p.x,t.p.y,t.p.n]),ghost,act:act.label,cur:cur&&cur.text,qn:Q.length,choice:chEl.style.display=='flex',F,cine:cine.on}},
 tp(x,y){if(mode=='car'){player.x=x;player.y=y;player.vx=player.vy=0}else{man.x=x;man.y=y}},press(){act.pressed=true},skip(){VO.stop();cur=null},pick(i){chEl.children[i]?.dispatchEvent(new Event('pointerdown'))},P,speed(k){dbgK=k},voice(v){VO.on=v},cam(x,y,a,d,h,lh){cineStart();shot(x,y,a,d,h,x,y,lh||10,1,true)},dbg(){exitCar();setGhost(player.x+110,player.y,{hunt:false});ghost.a=Math.PI;place(npc.gran,player.x+75,player.y-18,Math.PI);place(npc.dench,player.x+75,player.y+18,Math.PI);place(npc.san,player.x+95,player.y-35,Math.PI)}};
