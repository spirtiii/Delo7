/* ================= WORLD v10: weather, GPU snow, steam, roads, street furniture, cockpit, mirror, traffic ================= */
/* --- weather: storm level, gusts, wind direction (shared by snow, fog, audio, physics) --- */
const WX={t:0,storm:.45,tgt:.45,wind:30,dir:.6,gust:0,wx:0,wz:0,offX:0,offZ:0,fall:0,next:30,forced:-1};
function wxUpdate(dt){
 WX.t+=dt;WX.next-=dt;
 if(WX.next<=0){WX.next=40+Math.random()*70;WX.tgt=Math.random()<.35?.75+Math.random()*.25:.15+Math.random()*.45}
 const tgt=WX.forced>=0?WX.forced:WX.tgt;WX.storm+=(tgt-WX.storm)*Math.min(1,dt*.06);
 WX.gust=Math.max(0,Math.sin(WX.t*.37)*Math.sin(WX.t*.13+1))*(.4+WX.storm);
 WX.dir+=Math.sin(WX.t*.05)*dt*.06;
 const w=(14+80*WX.storm)*(1+WX.gust*.9);WX.wind=w;WX.wx=Math.cos(WX.dir)*w;WX.wz=Math.sin(WX.dir)*w;
 WX.offX+=WX.wx*dt;WX.offZ+=WX.wz*dt;WX.fall+=dt*(48+26*WX.storm);
}
/* --- GPU snow: positions are computed in the vertex shader from time + wind offsets, nothing is allocated per frame --- */
const SNOW_N=6400;
const snowU={uC:{value:new THREE.Vector3()},uBox:{value:new THREE.Vector3(1200,700,1200)},uOff:{value:new THREE.Vector2()},uFall:{value:0},uT:{value:0},uSize:{value:2.4},uPx:{value:400},uMax:{value:12},
 uCol:{value:new THREE.Color(0xdfe8f4)},uOp:{value:.55},uK:{value:new THREE.Vector2(1,1)},uHP:{value:new THREE.Vector3()},uHD:{value:new THREE.Vector3(1,0,0)},uHOn:{value:0}};
function snowLayer(n,o){
 const g=new THREE.BufferGeometry(),a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=Math.random();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aR',new THREE.BufferAttribute(a,4));
 const u=THREE.UniformsUtils.clone(snowU);
 const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
  vertexShader:`attribute vec4 aR;uniform vec3 uC,uBox,uHP,uHD;uniform vec2 uOff,uK;uniform float uFall,uT,uSize,uPx,uMax,uHOn;varying float vA,vB;
  void main(){float spd=.55+aR.w*.9;vec3 p=aR.xyz*uBox;
   p.x+=uOff.x*spd*uK.x+sin(uT*1.3+aR.x*40.)*4.*spd;p.z+=uOff.y*spd*uK.x+cos(uT*1.1+aR.z*40.)*4.*spd;p.y-=uFall*spd*uK.y;
   p=mod(p-uC+uBox*.5,uBox)-uBox*.5+uC;
   vec4 mv=modelViewMatrix*vec4(p,1.);float d=-mv.z;
   gl_PointSize=min(uMax,uSize*(.45+aR.w*1.2)*uPx/max(d,1.));
   vA=smoothstep(1.5,9.,d)*(1.-smoothstep(uBox.x*.32,uBox.x*.5,length(p.xz-uC.xz)));
   vec3 hv=p-uHP;float hd=length(hv);vB=1.+uHOn*2.4*smoothstep(.86,.97,dot(hv/max(hd,1.),uHD))*(1.-smoothstep(60.,460.,hd));
   gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 uCol;uniform float uOp;varying float vA,vB;void main(){vec2 c=gl_PointCoord-.5;float r=dot(c,c);if(r>.25)discard;float a=1.-r*4.;a*=a;gl_FragColor=vec4(uCol*vB,min(1.,a*uOp*vA*(.7+.3*vB)));}`});
 const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=2;scene.add(p);return p}
const snowP=snowLayer(SNOW_N,{}),driftP=snowLayer(900,{});
driftP.material.uniforms.uK.value.set(3.2,.04);driftP.material.uniforms.uBox.value.set(700,9,700);driftP.material.uniforms.uSize.value=1.6;
/* --- steam from manholes, roof vents, kiosk: GPU particles --- */
const STEAM_SRC=[];
function steamSys(){
 const per=22,n=STEAM_SRC.length*per,g=new THREE.BufferGeometry(),a=new Float32Array(n*4),b=new Float32Array(n);
 STEAM_SRC.forEach((s,i)=>{for(let k=0;k<per;k++){const j=i*per+k;a[j*4]=s[0];a[j*4+1]=s[1];a[j*4+2]=s[2];a[j*4+3]=s[3];b[j]=Math.random()}});
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aS',new THREE.BufferAttribute(a,4));g.setAttribute('aP',new THREE.BufferAttribute(b,1));
 const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uW:{value:new THREE.Vector2()},uPx:{value:400},uOp:{value:.22}},transparent:true,depthWrite:false,
  vertexShader:`attribute vec4 aS;attribute float aP;uniform float uT,uPx;uniform vec2 uW;varying float vA;
  void main(){float ph=fract(uT*(.16+aP*.1)+aP*7.13);vec3 p=aS.xyz;float s=aS.w;
   p.y+=ph*55.*s;p.x+=uW.x*ph*2.6+sin(aP*31.+uT)*5.*ph;p.z+=uW.y*ph*2.6+cos(aP*17.+uT*.8)*5.*ph;
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(160.,(10.+ph*34.)*s*uPx/max(-mv.z,1.));vA=sin(ph*3.1416)*(1.-ph*.4);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float uOp;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float r=dot(c,c);if(r>.25)discard;float a=(1.-r*4.);gl_FragColor=vec4(vec3(.72,.76,.82),a*a*vA*uOp);}`});
 const p=new THREE.Points(g,m);p.frustumCulled=false;scene.add(p);return p}
/* --- helpers for placement --- */
const freeSpot=(x,y,r)=>!isRoad(x,y)&&!inBld(x,y,r)&&!nearPOI(x,y,60)&&!trees.some(t=>Math.abs(t.x-x)<r+10&&Math.abs(t.y-y)<r+10)&&!lamps.some(l=>Math.abs(l.x-x)<r+6&&Math.abs(l.y-y)<r+6)&&!inCem(x,y,20)&&!inHosp(x,y,10);
const ROADS=[];for(const c of RC){ROADS.push({hor:1,c});ROADS.push({hor:0,c})}
/* --- road surface: packed snow with wheel ruts, curb drifts, half-buried markings --- */
let roadSnowM;
{seed=505;
 const W=1024,H=256,cv2=document.createElement('canvas');cv2.width=W;cv2.height=H;const g=cv2.getContext('2d'),img=g.createImageData(W,H),d=img.data;
 const GX=32,GY=8,grid=new Float32Array(GX*GY).map(()=>R()),grid2=new Float32Array(128*32).map(()=>R());
 const vn=(u,v,gr,gx,gy)=>{const x=u*gx,y=v*gy,x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);const G=(i,j)=>gr[((i%gx+gx)%gx)+((Math.min(gy-1,Math.max(0,j))))*gx];return lerp(lerp(G(x0,y0),G(x0+1,y0),sx),lerp(G(x0,y0+1),G(x0+1,y0+1),sx),sy)};
 const ruts=[];for(const lc of[-45,-15,15,45])for(const o of[-8.5,8.5])ruts.push((60+lc+o)/120);
 for(let y=0;y<H;y++){const v=y/H;for(let x=0;x<W;x++){const u=x/W,i=(y*W+x)*4;
  const big=vn(u,v,grid,GX,GY),fine=vn(u,v,grid2,128,32),edge=Math.min(v,1-v);
  let a=.5+(big-.5)*.9;let r=226,gg=232,b=240;
  if(edge<.08)a=.92+fine*.08;else if(edge<.15)a=Math.max(a,.75*(1-(edge-.08)/.07)+.35);
  let rut=0;for(const rc of ruts){const dd=Math.abs(v-rc+(big-.5)*.012);if(dd<.035)rut=Math.max(rut,1-dd/.035)}
  a=lerp(a,.08+fine*.18,rut*.92);
  if(rut>.2){r=lerp(r,52,rut);gg=lerp(gg,56,rut);b=lerp(b,62,rut)}else{const dirt=(1-fine)*.25*(1-edge*3);r-=dirt*60;gg-=dirt*58;b-=dirt*50}
  const dash=(x%128)<46,center=Math.abs(v-.5)<.007||Math.abs(v-.5)>.011&&Math.abs(v-.5)<.018,lane=dash&&(Math.abs(v-.25)<.007||Math.abs(v-.75)<.007);
  if((center||lane)&&a<.62&&fine>.35){r=224;gg=226;b=222;a=.85}
  d[i]=r;d[i+1]=gg;d[i+2]=b;d[i+3]=clamp(a,0,1)*255}}
 g.putImageData(img,0,0);const tx=new THREE.CanvasTexture(cv2);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=THREE.RepeatWrapping;tx.anisotropy=8;
 roadSnowM=lam(0xffffff,{map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const parts={h:[],v:[]};
 for(const rd of ROADS){const xs=[150,...RC,WS-150];
  for(let k=0;k<xs.length-1;k++){let a=xs[k],b=xs[k+1];
   if(rd.c==SQ.y){if(a<SQ.x&&b>SQ.x-SQ.r){b=Math.min(b,SQ.x-SQ.r+4)}if(a>=SQ.x-1)a=Math.max(a,SQ.x+SQ.r-4)}
   if(b-a<10)continue;const len=b-a,pg=new THREE.PlaneGeometry(len,120).rotateX(-Math.PI/2);uvScale(pg,len/520,1,R()*7,0);
   if(rd.hor)pg.translate(a+len/2,.5,rd.c);else{pg.rotateY(Math.PI/2);pg.translate(rd.c,.58,a+len/2)}
   (rd.hor?parts.h:parts.v).push(pg)}}
 for(const k of['h','v']){const m=new THREE.Mesh(mergeGeometries(parts[k]),roadSnowM);m.receiveShadow=true;m.renderOrder=1;scene.add(m)}
}
/* --- crosswalks, curbs, manholes --- */
{seed=606;const cw=cTex(256,64,(g,W,H)=>{for(let i=0;i<7;i++){for(let y=0;y<H;y+=2){const a=.55+R()*.4;g.fillStyle=`rgba(236,238,236,${a*(R()<.12?.2:1)})`;g.fillRect(8+i*36+R()*2,y,22,2)}}});
 const gs=[];
 for(const cx of RC)for(const cy of RC){if(cx==SQ.x&&cy==SQ.y)continue;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(R()<.55)continue;const px=cx+dx*78,py=cy+dy*78;if(px<300||py<300||px>WS-300||py>WS-300)continue;
   const p=new THREE.PlaneGeometry(120,15).rotateX(-Math.PI/2);if(dx)p.rotateY(Math.PI/2);p.translate(px,.66,py);gs.push(p)}}
 const m=new THREE.Mesh(mergeGeometries(gs),lam(0xffffff,{map:cw,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.receiveShadow=true;m.renderOrder=1;scene.add(m);
 // curbs: segments between intersections, gaps at driveways and the square
 const cb=[];const blocked=(x,y)=>DW.some(r=>inRect(x,y,r,6))||Math.hypot(x-SQ.x,y-SQ.y)<SQ.r+12;
 for(const rd of ROADS)for(const sd of[-1,1]){const xs=[150,...RC,WS-150];
  for(let k=0;k<xs.length-1;k++){const a=xs[k]+(k?72:0),b=xs[k+1]-(k<xs.length-2?72:0);let s=a;
   for(let t=a;;t=Math.min(b,t+10)){const x=rd.hor?t:rd.c+sd*61.5,y=rd.hor?rd.c+sd*61.5:t,bl=blocked(x,y)||t>=b;
    if(bl){if(t-s>14){const L=t-s,mx=rd.hor?s+L/2:x,my=rd.hor?y:s+L/2;cb.push([mx,my,rd.hor?L:3,rd.hor?3:L])}s=t+10}if(t>=b)break}}}
 const cm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),lodMat(lam(0x9a9c9e,{map:T.stone})),cb.length),cs=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),lodMat(lam(0xe8edf2)),cb.length);
 const M4=new THREE.Matrix4();cb.forEach((c,i)=>{M4.makeScale(c[2],1.6,c[3]).setPosition(c[0],0,c[1]);cm.setMatrixAt(i,M4);M4.makeScale(c[2]*.98,.7,c[3]*1.6).setPosition(c[0],1.5,c[1]);cs.setMatrixAt(i,M4)});
 cm.receiveShadow=cs.receiveShadow=true;scene.add(cm,cs);
 // manholes (some steaming)
 const mh=[];for(let i=0;i<70;i++){const rd=ROADS[(R()*ROADS.length)|0],t=320+R()*(WS-640),off=(R()<.5?-1:1)*(15+R()*30);const x=rd.hor?t:rd.c+off,y=rd.hor?rd.c+off:t;
  if(RC.some(c=>Math.abs((rd.hor?x:y)-c)<70)||Math.hypot(x-SQ.x,y-SQ.y)<SQ.r+10)continue;mh.push([x,y]);if(R()<.28)STEAM_SRC.push([x,1,y,1])}
 const hm=new THREE.InstancedMesh(new THREE.CylinderGeometry(4.2,4.2,.3,14),lodMat(phong(0x2a2b2e,{shininess:60,map:T.metal})),mh.length);
 mh.forEach((p,i)=>{M4.makeTranslation(p[0],.82,p[1]);hm.setMatrixAt(i,M4)});hm.receiveShadow=true;scene.add(hm);
}
/* --- traffic lights (blinking amber at night), road signs --- */
let blinkM,blinkP;
{seed=707;const poles=[],heads=[],sg=[[],[]],lamps2=[];
 for(const cx of RC)for(const cy of RC){if(cx==SQ.x&&cy==SQ.y||R()<.55)continue;
  for(const[dx,dy]of[[1,1],[-1,-1]]){const x=cx+dx*72,y=cy+dy*72;if(inBld(x,y,6)||trees.some(t=>Math.hypot(t.x-x,t.y-y)<14)||lamps.some(l=>Math.hypot(l.x-x,l.y-y)<14))continue;
   poles.push([x,y,44]);heads.push([x-dx*6,y,40,dx]);lamps2.push([x-dx*6-dx*2.4,38,y],[x-dx*6+dx*0,38,y-dy*2.4]);obst.push({x,y,r:3})}
  for(const[dx,dy,ty]of[[1,-1,0],[-1,1,1]]){if(R()<.5)continue;const x=cx+dx*76,y=cy+dy*76;if(inBld(x,y,6)||trees.some(t=>Math.hypot(t.x-x,t.y-y)<12))continue;poles.push([x,y,30]);sg[ty].push([x,y,dx]);obst.push({x,y,r:2.5})}}
 const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),Yv=V(0,1,0);
 const pm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.9,1.1,1,6).translate(0,.5,0),lodMat(lam(0x3a3f45)),poles.length);
 poles.forEach((p,i)=>{M4.makeScale(1,p[2],1).setPosition(p[0],0,p[1]);pm.setMatrixAt(i,M4)});pm.castShadow=true;scene.add(pm);
 const hm=new THREE.InstancedMesh(new THREE.BoxGeometry(4,13,4),lodMat(lam(0x1c1e21)),heads.length);heads.forEach((h,i)=>{M4.makeTranslation(h[0],h[2],h[1]);hm.setMatrixAt(i,M4)});scene.add(hm);
 blinkM=basic(0xffb020);const bl=new THREE.InstancedMesh(new THREE.SphereGeometry(1.3,8,6),blinkM,lamps2.length);lamps2.forEach((p,i)=>{M4.makeTranslation(p[0],p[1],p[2]);bl.setMatrixAt(i,M4)});scene.add(bl);
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(lamps2.flat()),3));blinkP=new THREE.Points(g,new THREE.PointsMaterial({color:0xffa020,size:26,map:radTex,transparent:true,opacity:.8,blending:ADD,depthWrite:false}));scene.add(blinkP)}
 const tex=[cTex(128,128,g=>{g.translate(64,64);g.rotate(Math.PI/4);g.fillStyle='#f4f4f0';g.fillRect(-42,-42,84,84);g.fillStyle='#f0c020';g.fillRect(-30,-30,60,60);g.strokeStyle='#222';g.lineWidth=3;g.strokeRect(-41,-41,82,82)}),
  cTex(128,128,g=>{g.fillStyle='#1f4ea8';g.fillRect(4,4,120,120);g.fillStyle='#fff';g.beginPath();g.moveTo(64,14);g.lineTo(116,110);g.lineTo(12,110);g.closePath();g.fill();g.fillStyle='#111';g.beginPath();g.arc(66,46,7,0,TAU);g.fill();g.fillRect(58,56,12,26);g.fillRect(52,82,8,18);g.fillRect(70,82,8,18);for(let i=0;i<4;i++)g.fillRect(30+i*18,102,10,4)})];
 sg.forEach((arr,k)=>{if(!arr.length)return;const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(9,9),lodMat(lam(0xffffff,{map:tex[k],side:THREE.DoubleSide})),arr.length);
  arr.forEach((s,i)=>{Q4.setFromAxisAngle(Yv,s[2]>0?Math.PI/2:-Math.PI/2);M4.compose(V(s[0],26,s[1]),Q4,V(1,1,1));m.setMatrixAt(i,M4)});scene.add(m)});
}
/* --- bus stops with posters (missing persons, storm warning, taxi ad) --- */
const STOPS=[];
{seed=808;
 const atlas=cTex(1024,384,g=>{
  const P4=[['ПРОПАЛ ЧЕЛОВЕК','ВОЛКОВ СЕРГЕЙ','27 лет. Ушёл в ночную смену 13.12 и не вернулся. Жёлтое такси.',1],['ПРОПАЛА','ЕЛЕНА К., 24 г.','Видели у Лесного пруда в ночь на 13 декабря. Белое пальто.',1],['ВНИМАНИЕ','МЕТЕЛЬ','МЧС: не выходите из дома после 03:00. Не садитесь в незнакомые машины.',0],['ТАКСИ «ЗИНА»','24 ЧАСА','☎ 13-12-03 · Седьмой на линии · Мы всегда приедем',0]];
  P4.forEach((p,i)=>{const x=i*256;g.fillStyle=i==3?'#e8c43a':'#e6e1d3';g.fillRect(x+6,6,244,372);g.fillStyle='#1b1a17';g.textAlign='center';
   g.font="700 26px 'PT Mono',monospace";g.fillStyle=i<2?'#9a1010':'#1b1a17';g.fillText(p[0],x+128,46);g.fillStyle='#1b1a17';g.font="700 24px 'PT Serif',serif";g.fillText(p[1],x+128,84);
   if(p[3]){g.fillStyle='#5a554a';g.fillRect(x+58,100,140,150);g.fillStyle='#2b261e';g.beginPath();g.ellipse(x+128,160,34,44,0,0,TAU);g.fill();g.fillRect(x+80,205,96,45)}
   else{g.fillStyle=i==2?'#9a1010':'#1b1a17';g.font="900 90px 'PT Mono',monospace";g.fillText(i==2?'!':'7',x+128,210)}
   g.font="15px 'PT Serif',serif";g.fillStyle='#1b1a17';const w=p[2].split(' ');let ln='',y=282;for(const s of w){if(g.measureText(ln+s).width>210){g.fillText(ln,x+128,y);ln='';y+=20}ln+=s+' '}g.fillText(ln,x+128,y);
   const im=g.getImageData(x+6,6,244,372);for(let k=0;k<im.data.length;k+=4){const n=(R()-.5)*30;im.data[k]+=n;im.data[k+1]+=n;im.data[k+2]+=n*.8}g.putImageData(im,x+6,6)})});
 const fr=[],rf=[],gl=[],bn=[],pg=[],sp=[];
 const cand=[];for(const rd of ROADS)for(let t=420;t<WS-420;t+=150)for(const sd of[-1,1])cand.push([rd,t,sd]);
 for(let n=0;n<cand.length&&STOPS.length<7;n++){const[rd,t,sd]=cand[(R()*cand.length)|0];const x=rd.hor?t:rd.c+sd*84,y=rd.hor?rd.c+sd*84:t;
  if(RC.some(c=>Math.abs(t-c)<110)||STOPS.some(s=>Math.hypot(s.x-x,s.y-y)<700))continue;
  let ok=true;for(let k=-28;k<=28;k+=14){const xx=rd.hor?x+k:x,yy=rd.hor?y:y+k;if(!freeSpot(xx,yy,10))ok=false}if(!ok)continue;
  STOPS.push({x,y,hor:rd.hor,sd,ri:STOPS.length%4})}
 for(const s of STOPS){const ax=s.hor?1:0,az=s.hor?0:1,nx=s.hor?0:s.sd,nz=s.hor?s.sd:0;
  for(const k of[-26,26])fr.push([s.x+ax*k+nx*6,13,s.y+az*k+nz*6,.8,26,.8]),fr.push([s.x+ax*k-nx*4,13,s.y+az*k-nz*4,.8,26,.8]);
  rf.push([s.x+nx,26.5,s.y+nz,s.hor?56:12,1,s.hor?12:56]);gl.push([s.x+nx*6,13,s.y+nz*6,s.hor?52:.4,22,s.hor?.4:52]);bn.push([s.x+nx*2,5,s.y+nz*2,s.hor?30:4,1.2,s.hor?4:30]);
  const ppl=new THREE.PlaneGeometry(12,18);const u0=s.ri/4;const uv=ppl.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,u0+uv.getX(i)/4);
  if(s.hor){if(s.sd>0)ppl.rotateY(Math.PI)}else ppl.rotateY(s.sd>0?-Math.PI/2:Math.PI/2);
  ppl.translate(s.x+nx*5.4-ax*18,14,s.y+nz*5.4-az*18);pg.push(ppl);
  sp.push([s.x+ax*31,s.y+az*31]);for(const k of[-26,26])obst.push({x:s.x+ax*k,y:s.y+az*k,r:3});
  glow(s.x-nx*12,s.y-nz*12,46,0xffd9a8,.28,.9)}
 const M4=new THREE.Matrix4(),box=new THREE.BoxGeometry(1,1,1);
 const im=(arr,mat,sh)=>{if(!arr.length)return;const m=new THREE.InstancedMesh(box,mat,arr.length);arr.forEach((a,i)=>{M4.makeScale(a[3],a[4],a[5]).setPosition(a[0],a[1],a[2]);m.setMatrixAt(i,M4)});m.castShadow=!!sh;m.receiveShadow=true;scene.add(m)};
 im(fr,lam(0x4a5058),1);im(rf,lam(0xdfe6ee,{map:T.snow}),1);im(gl,phong(0x9fb4c8,{transparent:true,opacity:.22,shininess:120,depthWrite:false}));im(bn,lam(0x5a4a3a,{map:T.wood}));
 if(pg.length){const m=new THREE.Mesh(mergeGeometries(pg),lam(0xffffff,{map:atlas,emissive:0x2a2620,emissiveMap:atlas}));m.receiveShadow=true;scene.add(m)}
 for(const s of sp){const p=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,32,6).translate(0,16,0),lam(0x3a3f45));p.position.set(s[0],0,s[1]);scene.add(p);const b=new THREE.Mesh(new THREE.BoxGeometry(6,6,1.2),lam(0xffd23a,{emissive:0x332200}));b.position.set(s[0],30,s[1]);scene.add(b)}
}
/* --- drainpipes, roof vent steam --- */
{seed=909;const dp=[];
 for(const b of B){if(b.hollow||b.shelter||b.gar||b.wagon||b.ht<60)continue;for(const[x,y]of[[b.x-1.2,b.y-1.2],[b.x+b.w+1.2,b.y-1.2],[b.x-1.2,b.y+b.h+1.2],[b.x+b.w+1.2,b.y+b.h+1.2]])if(R()<.75)dp.push([x,y,b.ht]);
  if(PANEL(b.tex)&&R()<.5)STEAM_SRC.push([b.x+20+R()*(b.w-40),b.ht+6,b.y+20+R()*(b.h-40),1.3])}
 const m=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,6).translate(0,.5,0),lodMat(lam(0x55595e,{map:T.metal})),dp.length),M4=new THREE.Matrix4();
 dp.forEach((p,i)=>{M4.makeScale(1,p[2],1).setPosition(p[0],0,p[1]);m.setMatrixAt(i,M4)});m.castShadow=true;scene.add(m);
 STEAM_SRC.push([2815,32,1580,.8]);}
const steamP=steamSys();

/* --- taxi interior (first-person view): dashboard, live gauges, wheel, wipers, seats --- */
const CK={g:new THREE.Group(),dashC:document.createElement('canvas'),radC:document.createElement('canvas'),wip:[],t:0};
{const g=CK.g;pM.body.add(g);g.visible=false;
 const add=(geo,mat,x,y,z,rx=0,ry=0,rz=0,par=g)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);par.add(m);return m};
 const bx=(sx,sy,sz)=>new THREE.BoxGeometry(sx,sy,sz);
 const plast=lam(0x18191c),plast2=lam(0x2a2b2f),cloth=lam(0x3a3631),head=lam(0x5a564e),trim=lam(0x222326);
 add(bx(4,2.4,17.2),plast,8.8,10.3,0);add(bx(1.8,1.1,5.8),plast,7.7,12.1,-4.5);add(bx(1.4,.5,16.4),plast2,9.6,11.45,0);
 CK.dashC.width=512;CK.dashC.height=176;CK.dashT=new THREE.CanvasTexture(CK.dashC);CK.dashT.colorSpace=THREE.SRGBColorSpace;
 add(new THREE.PlaneGeometry(5.4,1.85).rotateY(-Math.PI/2),basic(0xffffff,{map:CK.dashT,toneMapped:false}),6.62,11.55,-4.5);
 CK.radC.width=256;CK.radC.height=96;CK.radT=new THREE.CanvasTexture(CK.radC);CK.radT.colorSpace=THREE.SRGBColorSpace;
 add(new THREE.PlaneGeometry(2.8,1.05).rotateY(-Math.PI/2),basic(0xffffff,{map:CK.radT,toneMapped:false}),6.7,10.25,.3);
 add(bx(2.2,1.7,6.2),plast2,8.4,9.6,4.6);add(bx(.1,.08,2.4),lam(0x666666),7.3,9.9,4.6);
 add(bx(5.5,1.6,2.6),plast,4.4,8.1,-.2);
 const lev=new THREE.Group();lev.position.set(3.2,8.9,-.2);g.add(lev);add(new THREE.CylinderGeometry(.16,.16,2.6,6),lam(0x555555),0,1.2,0,0,0,.25,lev);add(new THREE.SphereGeometry(.55,10,8),lam(0x111111),-.3,2.5,0,0,0,0,lev);CK.lev=lev;
 // steering wheel
 const wp=new THREE.Group();wp.position.set(5.2,11.25,-4.5);wp.rotation.z=-.42;g.add(wp);const ws=new THREE.Group();wp.add(ws);CK.wheel=ws;
 add(new THREE.TorusGeometry(2.25,.27,8,28).rotateY(Math.PI/2),lam(0x141414),0,0,0,0,0,0,ws);add(bx(.3,.4,4.3),lam(0x202020),0,0,0,0,0,0,ws);add(bx(.3,2.2,.5),lam(0x202020),0,-1.1,0,0,0,0,ws);
 add(new THREE.CylinderGeometry(.7,.7,.4,12).rotateZ(Math.PI/2),lam(0x2a2a2a),0,0,0,0,0,0,ws);add(new THREE.CylinderGeometry(.32,.4,3,8).rotateZ(Math.PI/2),plast,1.6,0,0,0,0,0,wp);
 // seats, headliner, pillars, doors
 add(bx(1.6,7.4,6.6),cloth,-4.4,9.6,4.6);add(bx(1.2,2,4),cloth,-4.6,14.2,4.6);add(bx(5.4,1.6,6.6),cloth,-1.8,7.3,4.6);
 add(bx(5,4.6,16.6),cloth,-11.3,8.4,0);add(bx(1.6,6.4,16.6),cloth,-14.2,11.3,0,0,0,.12);
 add(bx(13,.3,15.4),head,-3.6,15.85,0);
 for(const z of[-7.7,7.7]){add(bx(7.6,.7,.7),trim,5.65,13.75,z,0,0,2.13);add(bx(.8,4.4,.7),trim,-4.4,13.8,z);add(bx(20,5.4,.6),plast2,-2,8.7,z*1.12);add(bx(6,.6,1.2),cloth,-0.5,10.6,z*1.06)}
 // phone holder
 add(bx(.3,2.3,1.3),lam(0x101010),7.6,12.9,2.2,0,0,-.2);CK.phoneScr=add(new THREE.PlaneGeometry(1.1,2).rotateY(-Math.PI/2),basic(0x0c1a26,{toneMapped:false}),7.42,12.92,2.2,0,0,-.2);
 // wipers (rotate in the windscreen plane)
 for(const z of[-6.6,.6]){const pv=new THREE.Group();pv.position.set(9.35,11.85,z);pv.rotation.z=2.594;pM.body.add(pv);const sw=new THREE.Group();pv.add(sw);
  add(bx(.22,.22,7.4),lam(0x0c0c0c),0,-.3,3.7,0,0,0,sw);CK.wip.push(sw)}
 // exterior shell parts that would occlude the cabin view are swapped for an inner hood while in first person
 CK.hide=pM.body.children.filter(m=>m.isMesh&&(m.geometry===GEO.sBody||m.geometry===GEO.sCab||(m.material&&m.material.map===checker)||(m.geometry===GEO.box&&(Math.abs(m.position.x-5.6)<.01||Math.abs(m.position.x-9.5)<.01))));
 const paint=pM.body.children[0].material;add(bx(14.4,.5,17.6),paint,16.5,11.05,0);add(bx(2,.9,18),plast,9.8,11.4,0);add(bx(.5,6,17.2),plast,6.9,6.2,0);add(bx(19,.4,17.2),lam(0x141414),-2.6,5.2,0);add(bx(3.2,3.6,17.2),plast,8.6,7.4,0);
 // cabin is roofed: keep scene lights from washing it out, give it a faint dash-lit look instead
 const cm=new Map();g.traverse(o=>{if(!o.isMesh||!o.material.isMeshLambertMaterial)return;let m=cm.get(o.material);if(!m){m=o.material.clone();const k=o.material===paint?.45:.22;m.emissive.copy(o.material.color).multiplyScalar(o.material===paint?.12:1.3).add(new THREE.Color(.010,.008,.006));m.color.multiplyScalar(k);cm.set(o.material,m)}o.material=m});
}
function ckDraw(sp,rpm,gear,fuel,temp,odo,flags){
 const g=CK.dashC.getContext('2d'),W=512,H=176;g.fillStyle='#050608';g.fillRect(0,0,W,H);
 const dial=(cx,cy,r,v,max,step,lbl,red)=>{g.strokeStyle='rgba(255,170,90,.12)';g.lineWidth=2;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();
  const a0=Math.PI*.8,a1=Math.PI*2.2;g.lineWidth=2;for(let s=0;s<=max;s+=step){const a=lerp(a0,a1,s/max),big=s%(step*2)==0;g.strokeStyle=red&&s>=red?'#ff4a3a':'#ffb46a';g.beginPath();g.moveTo(cx+Math.cos(a)*(r-4),cy+Math.sin(a)*(r-4));g.lineTo(cx+Math.cos(a)*(r-(big?14:9)),cy+Math.sin(a)*(r-(big?14:9)));g.stroke();
   if(big){g.fillStyle='#ffc890';g.font='700 13px Inter,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(red?s/1000:s),cx+Math.cos(a)*(r-25),cy+Math.sin(a)*(r-25))}}
  const a=lerp(a0,a1,clamp(v/max,0,1));g.strokeStyle='#ff5030';g.lineWidth=4;g.shadowColor='#ff5030';g.shadowBlur=8;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*(r-10),cy+Math.sin(a)*(r-10));g.stroke();g.shadowBlur=0;
  g.fillStyle='#111';g.beginPath();g.arc(cx,cy,7,0,TAU);g.fill();g.fillStyle='#9a8a70';g.font='600 10px Inter';g.fillText(lbl,cx,cy+r*.45)};
 dial(96,92,78,sp,200,10,'КМ/Ч');dial(416,92,78,rpm,7000,500,'×1000 ОБ',5500);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffb46a';g.font="700 34px 'PT Mono',monospace";g.fillText(gear,256,70);
 g.font="700 15px 'PT Mono',monospace";g.fillText(String(Math.floor(odo)).padStart(6,'0')+' км',256,112);
 const bar=(x,y,v,lbl,warn)=>{g.fillStyle='#9a8a70';g.font='600 10px Inter';g.textAlign='left';g.fillText(lbl,x,y-9);g.fillStyle='#1a1412';g.fillRect(x,y-4,70,7);g.fillStyle=warn?'#ff4a3a':'#ffb46a';g.fillRect(x,y-4,70*clamp(v,0,1),7)};
 bar(186,142,fuel,'ТОПЛИВО',fuel<.2);bar(262,142,(temp-40)/80,'ТЕМП '+Math.round(temp)+'°',temp>105);
 const ic=(x,lbl,on,col)=>{g.fillStyle=on?col:'#2a221c';g.font='700 11px Inter';g.textAlign='center';g.fillText(lbl,x,24)};
 ic(196,'≡D',flags.lights,'#5ad06a');ic(226,'⛆',flags.wip,'#5ac0ff');ic(256,'♨',flags.heat,'#ffa040');ic(286,'⚠',flags.check,'#ff4a3a');ic(316,'⛽',fuel<.2,'#ffb020');
 CK.dashT.needsUpdate=true}
function ckRadio(on,freq,name,txt,sig){const g=CK.radC.getContext('2d');g.fillStyle='#0b0d0c';g.fillRect(0,0,256,96);
 if(on){g.fillStyle='#7dffb0';g.shadowColor='#7dffb0';g.shadowBlur=6;g.font="700 30px 'PT Mono',monospace";g.textAlign='left';g.textBaseline='middle';g.fillText(freq.toFixed(1),12,32);g.font="700 13px 'PT Mono',monospace";g.fillText('FM',112,24);
  g.fillText(name.slice(0,16),12,62);g.shadowBlur=0;g.fillStyle='rgba(125,255,176,.6)';g.font="12px 'PT Mono',monospace";g.fillText(txt.slice(0,30),12,84);for(let i=0;i<5;i++){g.fillStyle=i<sig*5?'#7dffb0':'#1d2a22';g.fillRect(200+i*9,40-i*4,6,8+i*4)}}
 else{g.fillStyle='#1d2a22';g.font="700 30px 'PT Mono',monospace";g.textAlign='left';g.textBaseline='middle';g.fillText('--.-',12,32)}
 CK.radT.needsUpdate=true}

/* --- real rear-view mirror: low-res render target, updated every few frames --- */
const MIR={rt:new THREE.WebGLRenderTarget(8,8,{type:THREE.HalfFloatType}),cam:new THREE.PerspectiveCamera(22,4,3,1500),n:0,x:0,y:0,w:0,h:0,ok:false};
const mirM=new THREE.ShaderMaterial({uniforms:{tD:{value:MIR.rt.texture}},vertexShader:FSV,fragmentShader:`uniform sampler2D tD;varying vec2 vUv;void main(){vec3 c=texture2D(tD,vec2(1.-vUv.x,vUv.y)).rgb;c=toneMapping(clamp(c,0.,30.));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,.65)*vec3(.9,.97,1.08);c*=.85;gl_FragColor=linearToOutputTexel(vec4(clamp(c,0.,1.),1.));}`});
function mirRender(){const a=player.a,fx=Math.cos(a),fy=Math.sin(a);MIR.cam.position.set(player.x+fx*6,13.9,player.y+fy*6);MIR.cam.lookAt(player.x-fx*220,9,player.y-fy*220);
 const w=Math.max(16,Math.round(MIR.w*dpr*.7)),h=Math.max(8,Math.round(MIR.h*dpr*.7));if(MIR.rt.width!==w||MIR.rt.height!==h)MIR.rt.setSize(w,h);if(Math.abs(MIR.cam.aspect-MIR.w/MIR.h)>.01){MIR.cam.aspect=MIR.w/MIR.h;MIR.cam.updateProjectionMatrix()}
 const au=renderer.shadowMap.autoUpdate,ck=CK.g.visible,fg=scene.fog.density;renderer.shadowMap.autoUpdate=false;CK.g.visible=true;snowP.visible=driftP.visible=false;
 renderer.setRenderTarget(MIR.rt);renderer.render(scene,MIR.cam);renderer.shadowMap.autoUpdate=au;CK.g.visible=ck;snowP.visible=driftP.visible=true;MIR.ok=true}
function mirBlit(){if(!MIR.ok)return;renderer.setRenderTarget(null);const y=innerHeight-MIR.y-MIR.h;renderer.setViewport(MIR.x,y,MIR.w,MIR.h);renderer.setScissor(MIR.x,y,MIR.w,MIR.h);renderer.setScissorTest(true);
 fsQ.material=mirM;renderer.render(postS,postC);renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)}

/* --- traffic, night bus, pedestrians (pooled; respawned near the player, never more than a handful) --- */
const TRF=[];
{const cols=[0x8a8f96,0x2f3a4a,0x6b2020,0xd8d2c4,0x3d4a3a,0x1d1d20];
 for(let i=0;i<6;i++){const m=carMesh(cols[i],{hl:0xfff2d8,snow:i%2});m.g.visible=false;
  const pool=new THREE.Mesh(glowG,basic(0xffe6c0,{map:radTex,transparent:true,opacity:.32,blending:ADD,depthWrite:false}));pool.scale.set(62,1,40);pool.position.set(78,.9,0);m.g.add(pool);
  const tg=new THREE.Mesh(glowG,basic(0xff2010,{map:radTex,transparent:true,opacity:.35,blending:ADD,depthWrite:false}));tg.scale.set(16,1,22);tg.position.set(-30,.9,0);m.g.add(tg);
  m.hl.color.setHex(0xfff2d8);m.tl.color.setHex(0xa01010);
  TRF.push({car:mkCar(-9999,-9999,0,{m:1.6,max:300}),m,on:false,bus:false,sp:0,lane:0,hor:1,dir:1,turnT:0,stun:0,honk:0})}
 // bus: long body with lit, empty windows
 const bg=new THREE.Group(),win=cTex(512,64,g=>{g.fillStyle='#1a1a1a';g.fillRect(0,0,512,64);for(let i=0;i<8;i++){const lit=i!=5;g.fillStyle=lit?'#d9c38a':'#20242a';g.fillRect(8+i*63,8,54,48);if(i==3){g.fillStyle='#2a241a';g.beginPath();g.ellipse(8+i*63+30,30,7,9,0,0,TAU);g.fill();g.fillRect(8+i*63+20,38,20,18)}}});
 const body=new THREE.Mesh(new THREE.BoxGeometry(110,24,25).translate(0,17,0),[lam(0xd8c890),lam(0xd8c890),lam(0xdfe6ee),lam(0xd8c890),lam(0xffffff,{map:win,emissive:0xffffff,emissiveMap:win,emissiveIntensity:.9}),lam(0xffffff,{map:win,emissive:0xffffff,emissiveMap:win,emissiveIntensity:.9})]);
 body.castShadow=true;bg.add(body);
 const sign=cTex(256,48,g=>{g.fillStyle='#111';g.fillRect(0,0,256,48);g.fillStyle='#ffa030';g.font="700 30px 'PT Mono',monospace";g.textAlign='center';g.textBaseline='middle';g.fillText('7 ЗАВОДСКАЯ',128,26)});
 const sm=new THREE.Mesh(new THREE.PlaneGeometry(20,4).rotateY(Math.PI/2),basic(0xffffff,{map:sign,toneMapped:false}));sm.position.set(55.2,26,0);bg.add(sm);
 for(const[x,z]of[[38,12],[38,-12],[-30,12],[-30,-12]]){const w=new THREE.Mesh(GEO.wheel,MAT.tire);w.position.set(x,5,z);w.scale.set(1.25,1.25,1);bg.add(w)}
 const hlb=basic(0xfff2d8),tlb=basic(0xa01010);for(const z of[9,-9]){const h=new THREE.Mesh(GEO.box,hlb);h.position.set(55.3,8,z);h.scale.set(.4,2,4);bg.add(h);const t=new THREE.Mesh(GEO.box,tlb);t.position.set(-55.3,9,z);t.scale.set(.4,3,3);bg.add(t)}
 const pool=new THREE.Mesh(glowG,basic(0xffe6c0,{map:radTex,transparent:true,opacity:.3,blending:ADD,depthWrite:false}));pool.scale.set(70,1,44);pool.position.set(110,.9,0);bg.add(pool);
 const inner=new THREE.Mesh(glowG,basic(0xffd890,{map:radTex,transparent:true,opacity:.22,blending:ADD,depthWrite:false}));inner.scale.set(80,1,30);inner.position.set(0,.9,0);bg.add(inner);
 bg.visible=false;scene.add(bg);
 TRF.push({car:mkCar(-9999,-9999,0,{m:3,max:220,co:[-44,-29,-14.5,0,14.5,29,44],cr:13}),m:{g:bg},on:false,bus:true,sp:0,lane:0,hor:1,dir:1,turnT:0,stun:0,honk:0,stopT:0});
}
const PEDS=[{h:char('Male_LongSleeve',{colors:{Shirt:0x26282e,Pants:0x18191c,Hair:0x1a1a1a,Skin:0xc9b4a0},fb:{coat:0x26282e}}),on:false,x:0,y:0,a:0,t:0,wait:0},
 {h:char('Female_Alternative',{h:16.5,colors:{Jacket:0x3b2a2a,LightJacket:0x4a3a36,Hair:0x2a1c14,HairBase:0x2a1c14,Pants:0x1e1e24,Shirt:0x40404a},fb:{coat:0x3b2a2a}}),on:false,x:0,y:0,a:0,t:0,wait:0}];
npc.sideM=char('Male_Shirt',{colors:{Shirt:0x45505a,Shirt2:0x2a2e33,Hair:0x3a3a3a,Hair2:0x3a3a3a},fb:{coat:0x45505a}});
npc.sideF=char('Female_Dress',{h:16,colors:{Dress:0x3a3d48,Hair:0x5a3a22},fb:{coat:0x3a3d48}});
