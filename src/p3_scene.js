/* ================= SCENE ================= */
await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]);
// graphics profiles: shadows, bloom, snow, draw distance, real mirror, motion blur
const PROF=[{sh:0,bl:0,sn:0,dd:0,mr:0,mb:0},{sh:1,bl:1,sn:1,dd:1,mr:1,mb:0},{sh:2,bl:1,sn:2,dd:2,mr:1,mb:0},{sh:3,bl:1,sn:3,dd:3,mr:1,mb:1}];
const IS_MOB=matchMedia('(pointer:coarse)').matches;
const QS=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('ns_q')||'{}')}catch(e){}const mob=IS_MOB;const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
 const o=Object.assign({q:mob?1:2,v:1,vol:90,g:1,f:(ios||mob)?0:1,mu:80,sfx:100,amb:85,vox:100,aq:1,dev:0,cam:0,btn:1,look:5,vib:1,fs:1},s);if((ios||mob)&&!s.fx9){o.f=0;o.fx9=1}
 o.q=clamp(o.q|0,0,3);if(s.sh===undefined){Object.assign(o,PROF[o.q]);if(o.f!=1)o.sh=0;if(mob&&o.q<2)o.mr=0}return o})();
const saveQS=()=>{try{localStorage.setItem('ns_q',JSON.stringify(QS))}catch(e){}};
{const lb=document.getElementById('loadBar'),lt=document.getElementById('loadTxt');THREE.DefaultLoadingManager.onProgress=(u,a,b)=>{lb.style.width=(a/b*100|0)+'%';lt.textContent='текстуры '+a+' / '+b}}
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',precision:'highp'});
renderer.shadowMap.enabled=QS.sh>0;renderer.shadowMap.type=QS.sh>=3?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;renderer.info.autoReset=false;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
const scene=new THREE.Scene();
const NIGHT=new THREE.Color(0x04060b),DAWNC=new THREE.Color(0x857383),STORMC=new THREE.Color(0x141c2a);
scene.background=NIGHT.clone();scene.fog=new THREE.FogExp2(0x04060b,.00055);
// distance culling of instanced details (vertex stage, no extra draw calls) + facade grime/tint variation
const LODU={value:new THREE.Vector4(0,0,1e9,1)},LODT={value:new THREE.Vector4(0,0,1e9,1)};
function lodMat(m,u=LODU){m.onBeforeCompile=sh=>{sh.uniforms.uLod=u;sh.vertexShader='uniform vec4 uLod;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\n{vec4 lw=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);if(distance(lw.xz,uLod.xy)>uLod.z)gl_Position=vec4(2.,2.,2.,1.);}\n#endif')};m.customProgramCacheKey=()=>u===LODU?'lodD':'lodT';return m}
function grime(m){m.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 vGW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvGW=(modelMatrix*vec4(transformed,1.)).xyz;');
 sh.fragmentShader='varying vec3 vGW;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float gb=smoothstep(0.,24.,vGW.y);vec2 pc=floor(vec2(vGW.x+vGW.z,vGW.y)/vec2(34.,32.));float n=fract(sin(dot(pc,vec2(12.9898,78.233)))*43758.5453);float st=fract(sin(floor((vGW.x+vGW.z)/9.)*91.7)*1531.3);diffuseColor.rgb*=mix(.5,1.,gb)*(.9+.12*n)*(1.-.08*smoothstep(.7,1.,st)*smoothstep(10.,60.,vGW.y));}')};m.customProgramCacheKey=()=>'grime';return m}
const camera=new THREE.PerspectiveCamera(50,1,20,6000);
const hemi=new THREE.HemisphereLight(0x3a4c78,0x10131a,.8);scene.add(hemi);
const moon=new THREE.DirectionalLight(0x6a80c0,.55);moon.position.set(-300,700,700);scene.add(moon);
const HS=new THREE.Color(0x34446a),HD=new THREE.Color(0xffd2c0);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const lam=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:c},o));
const phong=(c,o={})=>new THREE.MeshPhongMaterial(Object.assign({color:c,shininess:70,specular:0x444444},o));
const basic=(c,o={})=>new THREE.MeshBasicMaterial(Object.assign({color:c},o));
const ADD=THREE.AdditiveBlending;
function cTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const TL=new THREE.TextureLoader();
const T={};
await Promise.all(['snow','snow_n','road','road_n','roof','roof_n','panel','panel_e','panel_n','panel2','panel2_e','panel2_n','hosp','hosp_n','blank','blank_n','brick','brick_n','garage','garage_n','metal','metal_n','steel','steel_n','stone','stone_n','leaf','wood','wood_n'].map(n=>new Promise(res=>TL.load('tex/'+n+'.jpg',t=>{if(!n.endsWith('_n'))t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;T[n]=t;res()},undefined,()=>{T[n]=null;res()}))));
const radTex=cTex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const glowG=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
function glow(x,z,r,col,op,y=.8,blend=ADD){const m=new THREE.Mesh(glowG,basic(col,{map:radTex,transparent:true,opacity:op,blending:blend,depthWrite:false}));m.scale.set(r,1,r);m.position.set(x,y,z);scene.add(m);return m}
function uvScale(g,su,sv,ou=0,ov=0){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*su+ou,uv.getY(i)*sv+ov);uv.needsUpdate=true;return g}

/* --- post --- */
const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType});
const bA=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),bB=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType});
const FSV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const brightM=new THREE.ShaderMaterial({uniforms:{tD:{value:rt.texture}},vertexShader:FSV,fragmentShader:'uniform sampler2D tD;varying vec2 vUv;void main(){vec3 c=clamp(texture2D(tD,vUv).rgb,0.,30.);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.9,2.2,l),1.);}',toneMapped:false});
const blurM=new THREE.ShaderMaterial({uniforms:{tD:{value:null},dir:{value:new THREE.Vector2(1,0)}},vertexShader:FSV,fragmentShader:'uniform sampler2D tD;uniform vec2 dir;varying vec2 vUv;void main(){vec3 c=texture2D(tD,vUv).rgb*.227;c+=(texture2D(tD,vUv+dir*1.38).rgb+texture2D(tD,vUv-dir*1.38).rgb)*.316;c+=(texture2D(tD,vUv+dir*3.23).rgb+texture2D(tD,vUv-dir*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}',toneMapped:false});
const postM=new THREE.ShaderMaterial({uniforms:{tD:{value:rt.texture},tB:{value:bA.texture},uT:{value:0},uG:{value:.05},uS:{value:0},uV:{value:0},uR:{value:new THREE.Vector2(1,1)},uB:{value:.55},uM:{value:0},uC:{value:new THREE.Vector2(.5,.5)}},vertexShader:FSV,
 fragmentShader:`uniform sampler2D tD,tB;uniform float uT,uG,uS,uV,uB,uM;uniform vec2 uR,uC;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 uv=vUv;float ln=floor(uv.y*uR.y/2.);
  uv.x+=(h(vec2(ln,floor(uT*24.)))-.5)*.003*(uV*.6+uS*5.);
  float bp=fract(uT*.06);float band=(1.-smoothstep(0.,.025,abs(uv.y-bp)))*uV;uv.x+=band*.01;
  if(uS>.4&&h(vec2(floor(uT*12.),ln*.1))>.985)uv.x+=.05*(h(vec2(ln,uT))-.5);
  vec2 dc=uv-.5;float ca=uS*.007;
  vec3 c=vec3(texture2D(tD,uv+dc*ca).r,texture2D(tD,uv).g,texture2D(tD,uv-dc*ca).b);
  if(uM>.001){vec2 md=(uv-uC)*uM;vec3 acc=c;for(int i=1;i<6;i++)acc+=texture2D(tD,uv-md*float(i)/5.).rgb;c=acc/6.;}
  c=clamp(c,0.,30.);c+=clamp(texture2D(tB,uv).rgb,0.,30.)*uB;
  c=toneMapping(c);
  float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,.62);
  c=c*vec3(.93,.99,1.07);c=mix(c*vec3(.86,.96,1.12),c*vec3(1.07,1.,.9),smoothstep(.15,.7,l));c=mix(c,vec3(l*1.3,l*.35,l*.35),uS*.45);
  c=pow(c,vec3(1.1));
  float g=h(vUv*uR+fract(uT*7.3)*91.)-.5;c+=g*uG*(.5+l);
  c*=1.-uV*.07*(.5+.5*sin(vUv.y*uR.y*3.1416));
  float v=smoothstep(.95,.25,length(dc*vec2(1.,1.15)));c*=mix(.3,1.,v);
  c+=band*.04;
  gl_FragColor=linearToOutputTexel(vec4(clamp(c,0.,1.),1.));}`});
const fsQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),postM),postS=new THREE.Scene(),postC=new THREE.Camera();postS.add(fsQ);fsQ.frustumCulled=false;
function fsPass(mat,target){fsQ.material=mat;renderer.setRenderTarget(target);renderer.render(postS,postC)}
/* --- ground --- */
{const g=new THREE.PlaneGeometry(WS+3000,WS+3000).rotateX(-Math.PI/2);uvScale(g,(WS+3000)/220,(WS+3000)/220);
 const m=new THREE.Mesh(g,lam(0xffffff,{map:T.snow,normalMap:T.snow_n,normalScale:new THREE.Vector2(.45,.45)}));m.position.set(WS/2,0,WS/2);m.receiveShadow=true;scene.add(m);
 const rm=phong(0xffffff,{map:T.road,normalMap:T.road_n,normalScale:new THREE.Vector2(.5,.5),shininess:40,specular:0x3a4250,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 for(const c of RC)for(const hor of[1,0]){const len=WS-300,pg=new THREE.PlaneGeometry(len,120).rotateX(-Math.PI/2);uvScale(pg,len/130,1);
  const r=new THREE.Mesh(pg,rm);r.position.set(hor?WS/2:c,hor?.25:.35,hor?c:WS/2);if(!hor)r.rotation.y=Math.PI/2;r.receiveShadow=true;scene.add(r)}
 for(const d of DW){const v=d[3]>d[2],len=v?d[3]:d[2],wd=v?d[2]:d[3],pg=new THREE.PlaneGeometry(len,wd).rotateX(-Math.PI/2);uvScale(pg,len/130,wd/120);const r=new THREE.Mesh(pg,rm);r.position.set(d[0]+d[2]/2,.3,d[1]+d[3]/2);if(v)r.rotation.y=Math.PI/2;r.receiveShadow=true;scene.add(r)}
 const sg=new THREE.CircleGeometry(SQ.r,48).rotateX(-Math.PI/2);uvScale(sg,2.6,2.6);const sq=new THREE.Mesh(sg,rm);sq.position.set(SQ.x,.45,SQ.y);sq.receiveShadow=true;scene.add(sq);
 for(const b of S){if(b.fence)continue;const d=glow(b.x+b.w/2,b.y+b.h/2,1,0x000000,.55,.5,THREE.NormalBlending);d.scale.set(b.w*.85+50,1,b.h*.85+50)}
 const ice=new THREE.Mesh(new THREE.CircleGeometry(160,40).rotateX(-Math.PI/2),phong(0x223340,{shininess:120,specular:0x8899aa}));ice.position.set(750,.5,2560);ice.receiveShadow=true;scene.add(ice);
 const hole=new THREE.Mesh(new THREE.CircleGeometry(13,16).rotateX(-Math.PI/2),basic(0x000000));hole.position.set(790,.7,2600);scene.add(hole);
}
/* --- snow mounds (dynamic) --- */
const mounds=[],MG=new Map();let moundIM;
{seed=55;
 for(const r of roads){const hor=r[2]>r[3];
  for(let s=170;s<WS-170;s+=26+R()*30)for(const e of[0,1]){if(R()<.3)continue;
   const off=(e?1:-1)*(8+R()*6),x=hor?s:r[0]+(e?r[2]:0)+off,y=hor?r[1]+(e?r[3]:0)+off:s;
   if(isRoad(x,y)||inBld(x,y,4)||nearPOI(x,y,45)||Math.hypot(x-SQ.x,y-SQ.y)<SQ.r+20)continue;
   mounds.push({x,y,sx:12+R()*14,sy:2.5+R()*5,sz:10+R()*12,ry:R()*TAU})}}
 for(const b of B)for(let i=0;i<(b.w+b.h)/18;i++){const s=R();const x=R()<.5?b.x+s*b.w:(R()<.5?b.x-8:b.x+b.w+8),y=x>b.x&&x<b.x+b.w?(R()<.5?b.y-8:b.y+b.h+8):b.y+R()*b.h;if(!isRoad(x,y)&&!nearPOI(x,y,40))mounds.push({x,y,sx:7+R()*9,sy:2+R()*5,sz:7+R()*9,ry:R()*TAU,wall:1})}
 const geo=new THREE.IcosahedronGeometry(1,2);{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<0)p.setY(i,y*.15);p.setX(i,p.getX(i)*(1+.12*Math.sin(i*1.7)));p.setZ(i,p.getZ(i)*(1+.12*Math.cos(i*2.3)))}geo.computeVertexNormals()}
 moundIM=new THREE.InstancedMesh(geo,lam(0xf2f5f8,{map:T.snow,normalMap:T.snow_n,normalScale:new THREE.Vector2(.4,.4)}),mounds.length);
 mounds.forEach((m,i)=>{m.i=i;m.r=Math.max(m.sx,m.sz)*.75;m.h=1;setMound(m);const k=((m.x/60)|0)+','+((m.y/60)|0);if(!MG.has(k))MG.set(k,[]);MG.get(k).push(m)});
 moundIM.receiveShadow=true;scene.add(moundIM);}
function setMound(m){const q=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),m.ry);const mt=new THREE.Matrix4().compose(V(m.x,0,m.y),q,V(m.sx*(1+(1-m.h)*.5),Math.max(.05,m.sy*m.h),m.sz*(1+(1-m.h)*.5)));moundIM.setMatrixAt(m.i,mt);moundIM.instanceMatrix.needsUpdate=true}
function moundsNear(x,y){const r=[],cx=(x/60)|0,cy=(y/60)|0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=MG.get((cx+i)+','+(cy+j));if(a)r.push(...a)}return r}

/* --- buildings --- */
const roofM=lam(0xdde4ec,{map:T.snow,normalMap:T.snow_n,normalScale:new THREE.Vector2(.5,.5)});
const PANEL=t=>t=='panel'||t=='panel2'||t=='hosp';
const TINT={panel:[0xffffff,0xe9e6df,0xdfe3e8,0xf2e9dc,0xd9d6cf],brick:[0xb0aaa4,0xa89283,0xbcae9c,0x9c8f88,0xb7a08f],x:[0xffffff,0xe6e2dc,0xd6d9de]};
function wallMat(b,blank){
 const t=b.tex,k=hash(b.id,7,3),pick=a=>a[(k*a.length)|0];
 if(blank)return grime(lam(t=='hosp'?0x9a9a98:pick(TINT.panel),{map:T.blank,normalMap:T.blank_n}));
 if(t=='panel'||t=='panel2')return grime(lam(pick(TINT.panel),{map:T[t],normalMap:T[t+'_n'],emissiveMap:T[t+'_e'],emissive:0xffffff,emissiveIntensity:1.2+k*.8}));
 if(t=='wood')return grime(lam(b.dacha==13?0x8a7466:0x6a6058,{map:T.wood,normalMap:T.wood_n}));
 return grime(lam(t=='brick'?pick(TINT.brick):pick(TINT.x),{map:T[t],normalMap:T[t+'_n']}));
}
function boxUV(g,b){
 const t=b.tex,panel=PANEL(t);
 const fl=Math.max(1,Math.round(b.ht/32));
 const uv=g.attributes.uv;
 for(let f=0;f<6;f++){
  const wd=f<2?b.h:b.w;let su,sv,ou=0,ovv=0;
  if(f==2||f==3){su=b.w/260;sv=b.h/260}
  else if(panel){su=Math.max(1,Math.round(wd/34))/4;sv=fl/4;ou=Math.floor(hash(b.id,f,1)*4)/4;ovv=Math.floor(hash(b.id,f,2)*4)/4}
  else if(t=='brick'){su=wd/110;sv=b.ht/110}else if(t=='wood'){su=wd/70;sv=b.ht/70}else if(t=='garage'){su=wd/60;sv=b.ht/60}else{su=wd/48;sv=b.ht/40}
  for(let i=f*4;i<f*4+4;i++)uv.setXY(i,uv.getX(i)*su+ou,uv.getY(i)*sv+ovv);
 }
 uv.needsUpdate=true;return g;
}
for(const b of B){
 const wm=b.shelter?lam(0x3b4656):wallMat(b),rf=roofM.clone(),longX=b.h>b.w,bm=PANEL(b.tex)?wallMat(b,1):wm;
 b.mats=[wm,rf,bm];b.longX=longX;
 if(b.hollow){
  const mk=(x,z,w,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,b.ht,d),wm);m.position.set(x,b.ht/2,z);m.castShadow=m.receiveShadow=true;scene.add(m)};
  mk(b.x+2,b.y+b.h/2,4,b.h);mk(b.x+b.w-2,b.y+b.h/2,4,b.h);mk(b.x+b.w/2,b.y+2,b.w,4);
  const r=new THREE.Mesh(new THREE.BoxGeometry(b.w+2,3,b.h+2),[wm,wm,rf,rf,wm,wm]);r.position.set(b.x+b.w/2,b.ht+1.5,b.y+b.h/2);r.castShadow=true;scene.add(r);b.roof=r;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(b.w-6,b.h-6).rotateX(-Math.PI/2),lam(0x2a2c30));fl.position.set(b.x+b.w/2,.6,b.y+b.h/2);fl.receiveShadow=true;scene.add(fl);
  continue;
 }
 const g=boxUV(new THREE.BoxGeometry(b.w,b.ht,b.h),b);
 const m=new THREE.Mesh(g,longX?[wm,wm,rf,rf,bm,bm]:[bm,bm,rf,rf,wm,wm]);
 m.position.set(b.x+b.w/2,b.ht/2,b.y+b.h/2);m.castShadow=true;m.receiveShadow=true;scene.add(m);b.mesh=m;
 if(b.label){const vert=b.h>b.w,tw=vert?b.h:b.w,th=vert?b.w:b.h;
  const t=cTex(Math.min(1024,tw*2)|0,Math.min(512,th*2)|0,(g,W,H)=>{g.fillStyle='rgba(60,64,74,.65)';g.font=`700 ${Math.min(H*.42,36)|0}px 'PT Mono',monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText(b.label,W/2,H/2)});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(tw,th).rotateX(-Math.PI/2),basic(0xffffff,{map:t,transparent:true,depthWrite:false}));
  if(vert)p.rotation.y=Math.PI/2;p.position.set(b.x+b.w/2,b.ht+.6,b.y+b.h/2);scene.add(p);b.lab=p}
 if(b.sign){const sc=new THREE.Color(`rgb(${b.sc})`);
  const t=cTex(512,128,g=>{g.font=b.sign=='+'?"700 110px 'PT Mono',monospace":"700 64px 'PT Mono',monospace";g.textAlign='center';g.textBaseline='middle';g.shadowColor=`rgb(${b.sc})`;g.shadowBlur=22;g.fillStyle=`rgb(${b.sc})`;
   if(b.dead){const s=b.sign;let x=256-s.length*19;for(let i=0;i<s.length;i++){g.globalAlpha=(i==2||i==6)?.15:1;g.fillText(s[i],x+19,68);x+=38}}else{g.fillText(b.sign,256,68);g.shadowBlur=6;g.fillStyle='#fff';g.globalAlpha=.55;g.fillText(b.sign,256,68)}});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(130,32.5),basic(0xffffff,{map:t,transparent:true,blending:ADD,depthWrite:false,side:THREE.DoubleSide}));
  s.position.set(b.x+b.w/2,b.ht+18,b.y+b.h-6);s.rotation.x=-.5;scene.add(s);b.signM=s;
  b.signG=glow(b.x+b.w/2,b.y+b.h+34,140,sc,b.dead?.25:.45)}
 if(b.graf){const t=cTex(1024,160,g=>{g.font="400 92px 'Rubik Wet Paint',serif";g.textAlign='center';g.textBaseline='middle';g.fillStyle='#9c0d14';g.fillText(b.graf,512,80)});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(b.w*.9,260),Math.min(b.w*.9,260)*.156),basic(0xffffff,{map:t,transparent:true,depthWrite:false}));p.position.set(b.x+b.w/2,Math.min(30,b.ht*.35),b.y+b.h+.8);scene.add(p)}
 if(b.gar&&b.gar!=13){const d=new THREE.Mesh(new THREE.PlaneGeometry(50,28),lam(0x4a4e55,{map:T.metal}));d.position.set(b.x+b.w/2,14,b.y+(b.y<1800?b.h+.6:-.6));if(b.y>1800)d.rotation.y=Math.PI;scene.add(d)}
 if(b.shelter)glow(b.x-14,b.y+40,70,0x9cc4ff,.3);
 if(b.gran){const w=new THREE.Mesh(new THREE.PlaneGeometry(14,16),basic(0xffc278));w.position.set(b.x+b.w+.7,45,b.y+b.h*.45);w.rotation.y=Math.PI/2;scene.add(w);b.granW=w;b.granG=glow(b.x+b.w+40,b.y+b.h*.45,70,0xffb060,.5)}
}
const d13W=new THREE.Mesh(new THREE.PlaneGeometry(16,12),basic(0xffb36a));d13W.position.set(D13.x+D13.w*.3,22,D13.y+D13.h+.7);scene.add(d13W);const d13G=glow(D13.x+D13.w*.3,D13.y+D13.h+40,70,0xffa050,.5);
for(let i=0;i<5;i++)for(const dz of[-8,8]){const r=new THREE.Mesh(new THREE.BoxGeometry(760,1.5,2),phong(0x5a5550,{shininess:90}));r.position.set(3450,.8,2257+i*120+dz+ (i%2?0:0));scene.add(r)}
/* --- building details: balconies, laundry, AC, entrances, roofs --- */
{seed=77;const L={slab:[],rail:[],side:[],snow:[],glz:[],cloth:[],ac:[],dish:[],door:[],canopy:[],lampE:[],pRoom:[],vent:[],ant:[],par:[]};
 const Mx=new THREE.Matrix4(),Qx=new THREE.Quaternion(),Yx=V(0,1,0);
 const put=(arr,x,y,z,ry,sx,sy,sz,col)=>arr.push([x,y,z,ry,sx,sy,sz,col]);
 for(const b of B){if(!PANEL(b.tex))continue;const dead=b.tex=='hosp';
  // faces: [originX, originZ, tangentX, tangentZ, normalX, normalZ]
  const faces=b.longX?[[b.x+b.w,b.y,0,1,1,0],[b.x,b.y+b.h,0,-1,-1,0]]:[[b.x,b.y+b.h,1,0,0,1],[b.x+b.w,b.y,-1,0,0,-1]];
  const fl=Math.max(1,Math.round(b.ht/32)),cH=b.ht/fl,len=b.longX?b.h:b.w,n=Math.max(1,Math.round(len/34)),cW=len/n;
  for(const[ox,oz,tx,tz,nx,nz]of faces){const ry=Math.atan2(nx,nz);
   for(let i=0;i<n;i++)for(let f=1;f<fl;f++){const u=(i+.5)*cW,px=ox+tx*u,pz=oz+tz*u,base=f*cH+.18*cH,k=R();
    if(k<(dead?.22:.36)){const bx=px+nx*4.6,bz=pz+nz*4.6;
     put(L.slab,bx,base,bz,ry,cW*.82,1.6,9.2);put(L.snow,bx,base+1.2,bz,ry,cW*.8,.9,8.8);
     if(!dead&&R()<.33)put(L.glz,bx,base+.8+cH*.32,bz,ry,cW*.82,cH*.62,9.2);
     else{put(L.rail,px+nx*9,base+4.4,pz+nz*9,ry,cW*.82,7.4,.9);for(const sd of[-1,1])put(L.side,bx+tx*sd*cW*.4,base+4.4,bz+tz*sd*cW*.4,ry,.8,7.4,9.2);
      if(!dead&&R()<.38){const cs=[0xd8d0c0,0x9a2a2a,0x2a4a8a,0xe0e0e0,0x6a8a4a,0xd0a030,0x5a3a6a,0xc87890];const nc=3+(R()*3|0);for(let c=0;c<nc;c++){const cx=(c-(nc-1)/2)*cW*.15;put(L.cloth,px+nx*7.6+tx*cx,base+cH*.6-1.8,pz+nz*7.6+tz*cx,ry,2.2+R()*2.2,3+R()*3.5,1,cs[(R()*cs.length)|0])}}}}
    else if(k<.43)put(L.ac,px+nx*2+tx*cW*.3,base+cH*.25,pz+nz*2+tz*cW*.3,ry,5.5,4,3);
    else if(k<.46&&!dead)put(L.dish,px+nx*2.5-tx*cW*.32,base+cH*.5,pz+nz*2.5-tz*cW*.32,ry,4,4,1)}
   if(nz>0||nx>0){const ne=Math.max(1,Math.round(len/130));for(let e=0;e<ne;e++){const u=(e+.5)*len/ne,px=ox+tx*u,pz=oz+tz*u;
    put(L.door,px+nx*.6,8.5,pz+nz*.6,ry,10,17,.5);put(L.canopy,px+nx*6,19,pz+nz*6,ry,22,1.4,12);
    if(!dead){put(L.lampE,px+nx*1.2,17.4,pz+nz*1.2,ry,3,1.5,1.5);glow(px+nx*16,pz+nz*16,32,0xffd9a0,.35,.7)}
    put(L.pRoom,px-nx*(b.longX?b.w:b.h)/2,b.ht+6,pz-nz*(b.longX?b.w:b.h)/2,ry,24,12,14)}}}
  for(const[px,pz,sx,sz]of[[b.x+b.w/2,b.y+1,b.w,2],[b.x+b.w/2,b.y+b.h-1,b.w,2],[b.x+1,b.y+b.h/2,2,b.h],[b.x+b.w-1,b.y+b.h/2,2,b.h]])put(L.par,px,b.ht+1.5,pz,0,sx,3,sz);
  for(let v=0;v<(b.w*b.h)/5000;v++)put(L.vent,b.x+14+R()*(b.w-28),b.ht+3,b.y+14+R()*(b.h-28),R()*3,5,6,5);
  for(let a=0;a<1+(R()*3|0);a++){const x=b.x+12+R()*(b.w-24),z=b.y+12+R()*(b.h-24),r=R()*3;put(L.ant,x,b.ht+12,z,r,.5,24,.5);put(L.ant,x,b.ht+20,z,r,12,.5,.5);put(L.ant,x,b.ht+16,z,r,8,.5,.5)}}
 const glzT=cTex(128,64,g=>{g.fillStyle='#d9d6cc';g.fillRect(0,0,128,64);for(let i=0;i<4;i++){g.fillStyle=R()<.3?'#3a2a1a':'#0c1016';g.fillRect(4+i*31,4,27,56)}});
 const doorT=cTex(32,64,g=>{g.fillStyle='#3a2a22';g.fillRect(0,0,32,64);g.fillStyle='#2a1c16';g.fillRect(3,3,26,58);g.fillStyle='#c0b080';g.fillRect(24,30,3,6);g.fillStyle='#e8e0d0';g.fillRect(8,8,16,6)});
 const mk=(arr,geo,mat,sh=1)=>{if(!arr.length)return;lodMat(mat);const im=new THREE.InstancedMesh(geo,mat,arr.length);const c=new THREE.Color();
  arr.forEach((p,i)=>{Qx.setFromAxisAngle(Yx,p[3]);Mx.compose(V(p[0],p[1],p[2]),Qx,V(p[4],p[5],p[6]));im.setMatrixAt(i,Mx);if(p[7]!=null)im.setColorAt(i,c.setHex(p[7]))});
  im.castShadow=!!sh;im.receiveShadow=true;scene.add(im);return im};
 const box=new THREE.BoxGeometry(1,1,1);
 mk(L.slab,box,lam(0x8a8c8e,{map:T.blank}));mk(L.snow,box,lam(0xe8edf2),0);mk(L.rail,box,lam(0x6a6e70,{map:T.blank}));mk(L.side,box,lam(0x6a6e70));
 mk(L.glz,box,lam(0xffffff,{map:glzT}));mk(L.cloth,new THREE.PlaneGeometry(1,1),lam(0xffffff,{side:THREE.DoubleSide}));
 mk(L.ac,box,lam(0xc8c8c4));mk(L.dish,new THREE.CylinderGeometry(.5,.5,1,12).rotateX(Math.PI/2),lam(0xcfd0d0));
 mk(L.door,box,lam(0xffffff,{map:doorT}),0);mk(L.canopy,box,lam(0x7c7e80));mk(L.lampE,box,basic(0xffe2b0),0);
 mk(L.pRoom,box,lam(0xffffff,{map:T.blank,normalMap:T.blank_n}));mk(L.vent,box,lam(0x77797c));mk(L.ant,box,lam(0x2a2c30));mk(L.par,box,lam(0x8d9094,{map:T.blank}));
}

/* garage 13 interior */
const g13light=glow(955,1790,70,0xffc070,0);
/* fences */
{const posts=[],rails=[];
 for(const f of S)if(f.kind=='fence'){const hor=f.w>f.h,len=hor?f.w:f.h;for(let s=0;s<=len;s+=22)posts.push(hor?[f.x+s,f.y+f.h/2]:[f.x+f.w/2,f.y+s]);rails.push(f)}
 const pm=new THREE.InstancedMesh(new THREE.BoxGeometry(2,24,2).translate(0,12,0),lam(0x24272c),posts.length),m=new THREE.Matrix4();
 posts.forEach((p,i)=>{m.makeTranslation(p[0],0,p[1]);pm.setMatrixAt(i,m)});pm.castShadow=true;scene.add(pm);
 for(const f of rails)for(const h of[8,20]){const r=new THREE.Mesh(new THREE.BoxGeometry(Math.max(f.w,1.2),1.2,Math.max(f.h,1.2)),lam(0x2c3036));r.position.set(f.x+f.w/2,h,f.y+f.h/2);r.castShadow=true;scene.add(r)}}
/* cemetery */
{const cm=new THREE.InstancedMesh(new THREE.BoxGeometry(1.8,20,1.8).translate(0,10,0),lam(0x2a2d33),crosses.length),cb=new THREE.InstancedMesh(new THREE.BoxGeometry(1.6,1.6,10).translate(0,15,0),lam(0x2a2d33),crosses.length*2);
 const sm=new THREE.InstancedMesh(new THREE.BoxGeometry(4,1,1).translate(0,.5,0),lam(0x9a9a96,{map:T.stone}),stones.length+crosses.length);
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();let k=0;
 crosses.forEach((c,i)=>{e.set(c.tilt,c.a,0);q.setFromEuler(e);m.compose(V(c.x,0,c.y),q,V(c.s,c.s,c.s));cm.setMatrixAt(i,m);
  cb.setMatrixAt(i*2,m);const m2=new THREE.Matrix4().compose(V(c.x,-5*c.s,c.y),q,V(c.s,c.s,c.s*.7));cb.setMatrixAt(i*2+1,m2);
  m.compose(V(c.x,0,c.y+6),q,V(5,2.5,9));sm.setMatrixAt(k++,m)});
 stones.forEach(s=>{q.setFromAxisAngle(V(0,1,0),s.a);m.compose(V(s.x,0,s.y),q,V(4*s.s,16*s.s,10*s.s));sm.setMatrixAt(k++,m)});
 for(const x of[cm,cb,sm]){x.castShadow=true;x.receiveShadow=true;scene.add(x)}
 const gs=new THREE.Mesh(new THREE.BoxGeometry(14,18,4),lam(0x8c8c88,{map:T.stone}));gs.position.set(1700,9,2558);gs.castShadow=true;scene.add(gs);
 const ph=cTex(64,80,g=>{g.fillStyle='#6b6455';g.fillRect(0,0,64,80);g.fillStyle='#2b261e';g.beginPath();g.ellipse(32,34,14,17,0,0,TAU);g.fill();g.fillRect(14,52,36,28)});
 const pp=new THREE.Mesh(new THREE.PlaneGeometry(6,7.5),basic(0xffffff,{map:ph}));pp.position.set(1700,12,2560.2);scene.add(pp);
 for(let i=0;i<6;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(1.4,6,4),lam(0x8a0610));f.position.set(1695+i*2,1,2566+(i%2)*2);scene.add(f)}
 glow(1700,2566,26,0xff3020,.5,1);}
/* trees */
{const live=trees.filter(t=>!t.dead),dead=trees.filter(t=>t.dead),ico=new THREE.IcosahedronGeometry(1,1),m=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=V(0,1,0);
 const tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(2.2,3.4,1,5).translate(0,.5,0),lodMat(lam(0x1a1512),LODT),trees.length);
 const c1=new THREE.InstancedMesh(ico,lodMat(lam(0x8a9aa0,{flatShading:true,map:T.leaf}),LODT),live.length*2),sn=new THREE.InstancedMesh(ico,lodMat(lam(0xc4ccd6,{flatShading:true}),LODT),live.length);
 const br=new THREE.InstancedMesh(new THREE.CylinderGeometry(.5,1.2,1,4).translate(0,.5,0),lodMat(lam(0x1a1512),LODT),dead.length*5);
 trees.forEach((t,i)=>{q.setFromAxisAngle(Y,t.k*6);m.compose(V(t.x,0,t.y),q,V(1,(t.dead?55:32)*t.s,1));tr.setMatrixAt(i,m)});
 live.forEach((t,i)=>{const s=t.s;q.setFromAxisAngle(Y,t.k*6);
  m.compose(V(t.x,40*s,t.y),q,V(27*s,22*s,25*s));c1.setMatrixAt(i*2,m);m.compose(V(t.x+3,60*s,t.y-2),q,V(18*s,16*s,18*s));c1.setMatrixAt(i*2+1,m);
  m.compose(V(t.x+2,71*s,t.y-3),q,V(13*s,5*s,12*s));sn.setMatrixAt(i,m)});
 const e=new THREE.Euler();dead.forEach((t,i)=>{for(let j=0;j<5;j++){const a=t.k*9+j*1.3;e.set(Math.cos(a)*.8,0,Math.sin(a)*.8);q.setFromEuler(e);m.compose(V(t.x,(25+j*6)*t.s,t.y),q,V(1,(16+j%3*5)*t.s,1));br.setMatrixAt(i*5+j,m)}});
 for(const x of[tr,c1,sn,br]){x.castShadow=true;x.receiveShadow=true;scene.add(x)}}
/* lamps */
const LT=92;
{const n=lamps.length;
 const po=new THREE.InstancedMesh(new THREE.CylinderGeometry(1.5,2.4,LT,6).translate(0,LT/2,0),lam(0x2d3239),n);
 const hd=new THREE.InstancedMesh(new THREE.BoxGeometry(15,4,7).translate(5,LT,0),lam(0x3a4049),n);
 const bu=new THREE.InstancedMesh(new THREE.BoxGeometry(9,1.5,5).translate(6,LT-2.5,0),basic(0xffffff),n);
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=V(0,1,0),c=new THREE.Color();
 lamps.forEach((l,i)=>{q.setFromAxisAngle(Y,l.f*TAU);m.compose(V(l.x,0,l.y),q,V(1,1,1));po.setMatrixAt(i,m);hd.setMatrixAt(i,m);bu.setMatrixAt(i,m);bu.setColorAt(i,c.setHex(l.dead?0x1a1a1a:0xf0f4ff));
  l.lx=l.x+Math.cos(-l.f*TAU)*6;l.lz=l.y+Math.sin(-l.f*TAU)*6;if(!l.dead)l.g=glow(l.lx,l.lz,110,0xc8d4ff,.1)});
 po.castShadow=true;hd.castShadow=true;scene.add(po,hd,bu);}
const shaftM=new THREE.MeshBasicMaterial({color:0xc8d4ff,transparent:true,opacity:.03,blending:ADD,depthWrite:false,side:THREE.DoubleSide,fog:true});
const shaftG=new THREE.ConeGeometry(52,LT-6,20,1,true).translate(0,-(LT-6)/2,0);
const shaftIM=new THREE.InstancedMesh(shaftG,shaftM,lamps.length);{const m4=new THREE.Matrix4();lamps.forEach((l,i)=>{m4.makeTranslation(l.lx,LT-4,l.lz);if(l.dead)m4.makeScale(0,0,0);shaftIM.setMatrixAt(i,m4)});shaftIM.frustumCulled=false;scene.add(shaftIM)}
function lampOff(l,off=true){if(l.dead)return;l.off=off;if(l.g)l.g.material.opacity=off?0:.1;const i=lamps.indexOf(l),m4=new THREE.Matrix4();if(off)m4.makeScale(0,0,0);else m4.makeTranslation(l.lx,LT-4,l.lz);shaftIM.setMatrixAt(i,m4);shaftIM.instanceMatrix.needsUpdate=true}
const hole=new THREE.Mesh(new THREE.CircleGeometry(16,24).rotateX(-Math.PI/2),basic(0x010203));hole.position.set(760,.7,2545);scene.add(hole);
const lampL=[];for(let i=0;i<5;i++){const s=new THREE.SpotLight(0xe0e8ff,1.7,230,.9,.8,0);scene.add(s,s.target);lampL.push(s)}
const liveLamps=lamps.filter(l=>!l.dead);

/* --- cars --- */
function extr(pts,depth,bev=.6){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))s.lineTo(p[0],p[1]);const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:1,steps:1});g.translate(0,0,-depth/2);return g}
const GEO={
 sBody:extr([[-23.5,3.2],[23.5,3.2],[24.1,6.4],[23.4,9.4],[19,10.9],[9,11.7],[-17,11.9],[-23,11.4],[-24.1,8]],18.5,1.2),
 sCab:extr([[9.2,11.5],[2,15.9],[-10,16],[-17.6,11.7]],15.6,1),
 lBody:extr([[-22.5,2.8],[22.5,2.8],[22.9,7],[21.6,9.6],[8,10.6],[-15,10.6],[-21.8,10],[-22.9,7]],19),
 lGlass:extr([[8.2,10.4],[2.6,15.3],[-11,15.3],[-15.4,10.4]],16.4,.3),
 vBody:extr([[-19.5,3],[19.5,3],[20.5,7],[20,15.5],[17.5,20.5],[-18.5,20.5],[-20.3,18],[-20.3,6]],19),
 wheel:new THREE.CylinderGeometry(4.4,4.4,3.2,12).rotateX(Math.PI/2),hub:new THREE.CylinderGeometry(2.1,2.1,.5,8).rotateX(Math.PI/2),
 hl:new THREE.CylinderGeometry(1.8,1.8,.6,10).rotateZ(Math.PI/2),box:new THREE.BoxGeometry(1,1,1)
};
const MAT={phl:basic(0x5a5850),ptl:basic(0x3a0606),paint:phong(0xffffff,{shininess:60,specular:0x555555}),glass:phong(0x0a0e14,{shininess:110,specular:0x8090a0}),tire:lam(0x111214),chrome:phong(0xb8bec6,{shininess:120,specular:0xffffff}),hub:lam(0x8a8f96),snow:lam(0xe6ebf0),grille:lam(0x16181b),plate:lam(0xdcdcd0)};
const checker=cTex(64,16,g=>{g.fillStyle='#f5c518';g.fillRect(0,0,64,16);g.fillStyle='#111';for(let i=0;i<8;i++)for(let j=0;j<2;j++)if((i+j)%2)g.fillRect(i*8,j*8,8,8)});checker.wrapS=THREE.RepeatWrapping;checker.repeat.set(4,1);
const taxiSign=cTex(128,48,g=>{g.fillStyle='#f5c518';g.fillRect(0,0,128,48);g.fillStyle='#111';g.font="700 30px 'PT Mono',monospace";g.textAlign='center';g.textBaseline='middle';g.fillText('ТАКСИ',64,26)});
const plateT=cTex(128,28,g=>{g.fillStyle='#eee';g.fillRect(0,0,128,28);g.fillStyle='#1d3d9a';g.fillRect(0,0,12,28);g.fillStyle='#111';g.font="700 20px 'PT Mono',monospace";g.textAlign='center';g.textBaseline='middle';g.fillText('B TX 4721',70,15)});
const taxiT=cTex(160,48,g=>{g.fillStyle='#f5c518';g.fillRect(0,0,160,48);g.fillStyle='#111';g.font="900 34px Arial,sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText('TAXI',66,26);for(let i=0;i<3;i++)for(let j=0;j<3;j++)if((i+j)%2)g.fillRect(128+i*10,10+j*10,10,10)});
const hubT=cTex(64,64,g=>{g.fillStyle='#16181b';g.fillRect(0,0,64,64);g.fillStyle='#3a3e44';g.beginPath();g.arc(32,32,30,0,TAU);g.fill();g.fillStyle='#16181b';for(let i=0;i<5;i++){g.beginPath();g.moveTo(32,32);g.arc(32,32,26,i*TAU/5+.25,i*TAU/5+.95);g.fill()}g.fillStyle='#55595f';g.beginPath();g.arc(32,32,6,0,TAU);g.fill()});
function sedanMesh(col){
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);
 const add=(geo,mat,x,y,z,sx=1,sy=1,sz=1,sh,par=body)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);if(sh)m.castShadow=true;m.receiveShadow=true;par.add(m);return m};
 const paint=phong(col,{shininess:110,specular:0x888888}),blk=lam(0x0e0f11),chr=MAT.chrome;
 add(GEO.sBody,paint,0,0,0,1,1,1,1);add(GEO.sCab,MAT.glass,0,0,0,1,1,1,1);add(GEO.box,paint,-4,16.4,0,11.4,.7,15.4,1);
 for(const z of[8.2,-8.2]){add(GEO.box,paint,-4.4,13.8,z,1.3,4.6,.8);add(GEO.box,paint,5.6,13.6,z,.9,5.2,.8)}
 for(const z of[10.45,-10.45]){for(const x of[-5,6.5])add(GEO.box,blk,x,7.2,z,.25,7,.15);add(GEO.box,chr,1.8,9.6,z,2.2,.5,.3);add(GEO.box,chr,-8.8,9.6,z,2.2,.5,.3);
  add(GEO.box,blk,0,3.6,z,30,1.8,.4)}
 add(GEO.box,blk,8.6,12.2,3,.3,.3,8);add(GEO.box,blk,8.6,12.2,-4,.3,.3,8);add(GEO.box,blk,-11,16.9,0,.4,4,.4);
 const hubM=lam(0xffffff,{map:hubT}),wheels=[];
 for(const[x,z]of[[14.6,9.2],[14.6,-9.2],[-14.2,9.2],[-14.2,-9.2]]){const piv=new THREE.Group();piv.position.set(x,4.5,z);g.add(piv);const w=new THREE.Group();piv.add(w);
  add(GEO.wheel,MAT.tire,0,0,0,1.05,1.05,1,0,w);const h=add(new THREE.CircleGeometry(3.6,16),hubM,0,0,Math.sign(z)*1.75,1,1,1,0,w);h.rotation.y=z>0?0:Math.PI;wheels.push({piv,w,front:x>0})}
 const hl=basic(0xfff6dc),tl=basic(0x6a0808),drl=basic(0xe8f4ff),fogL=basic(0xfff0c0);
 for(const z of[7,-7]){add(GEO.box,MAT.glass,23.5,9.1,z,.8,2.2,6.2);add(GEO.box,drl,24,8.3,z,.4,.5,5.6);add(GEO.box,hl,23.9,9.4,z+Math.sign(z)*1.5,.4,1.3,1.8);add(GEO.box,fogL,24.2,4.4,z*1.05,.3,.9,1.8)}
 add(GEO.box,MAT.grille,24.1,6.6,0,.6,2.6,9);add(GEO.box,MAT.grille,24.2,4.6,0,.5,1.6,15);add(GEO.box,chr,24.25,7.9,0,.3,.4,9);
 add(GEO.box,tl,-24.1,9.6,7.2,.6,1.8,5.6);add(GEO.box,tl,-24.1,9.6,-7.2,.6,1.8,5.6);add(GEO.box,tl,-24.2,10.3,0,.4,.5,9);add(GEO.box,blk,-24.2,4.2,5,.8,1,2.2);
 add(GEO.box,basic(0xffffff,{map:plateT}),24.5,5.4,0,.2,2,8.4);add(GEO.box,basic(0xffffff,{map:plateT}),-24.5,7.2,0,.2,2,8.4);
 for(const z of[10.9,-10.9])add(GEO.box,paint,9.5,12,z,2,1.6,1.4);
 add(GEO.box,lam(0xffffff,{map:checker}),-1,8.8,0,28,1.8,21.3);
 add(GEO.box,[basic(0xf5c518),basic(0xf5c518),basic(0xf5c518),basic(0xf5c518),basic(0xffffff,{map:taxiT}),basic(0xffffff,{map:taxiT})],-4,18.6,0,4.5,3.4,12);
 const beams=[];for(const z of[7,-7]){const b=new THREE.Mesh(beamG,beamM);b.position.set(24,9,z);b.rotation.z=-.06;b.rotation.y=z>0?-.05:.05;body.add(b);beams.push(b)}
 scene.add(g);return{g,body,wheels,tl,hl,beams};
}
function carMesh(col,o={}){
 const g=new THREE.Group(),C=o.collect,add=(geo,mat,x,y,z,sx=1,sy=1,sz=1,sh)=>{if(C){C.push({geo,mat,x,y,z,sx,sy,sz,sh});return}const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);if(sh)m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 const paint=C?'PAINT':phong(col,{shininess:o.matte?8:60,specular:o.matte?0x111111:0x555555});
 const hl=C?MAT.phl:basic(o.hl||0x777268),tl=C?MAT.ptl:basic(0x4a0707);
 if(o.van){add(GEO.vBody,paint,0,0,0,1,1,1,1);add(GEO.box,MAT.glass,-1,16,0,32,4.6,20.6);add(GEO.box,MAT.glass,20,15.5,0,1.2,5,16);
  for(const[x,z]of[[12.5,9.6],[12.5,-9.6],[-12.5,9.6],[-12.5,-9.6]]){add(GEO.wheel,MAT.tire,x,4.4,z);add(GEO.hub,MAT.hub,x,4.4,z+Math.sign(z)*1.7)}
  add(GEO.hl,hl,20.6,9,6.5);add(GEO.hl,hl,20.6,9,-6.5);add(GEO.box,tl,-20.6,9,7,.6,3,3);add(GEO.box,tl,-20.6,9,-7,.6,3,3);
  if(o.snow)add(GEO.box,MAT.snow,-1,21.8,0,34,2.4,17);
 }else{
  add(GEO.lBody,paint,0,0,0,1,1,1,1);add(GEO.lGlass,MAT.glass,0,0,0,1,1,1,1);add(GEO.box,paint,-4.2,15.9,0,13.6,.9,17.4,1);add(GEO.box,paint,-4.4,13,0,1.4,5,17.2);
  for(const[x,z]of[[13.6,9.4],[13.6,-9.4],[-13.6,9.4],[-13.6,-9.4]]){add(GEO.wheel,MAT.tire,x,4.4,z);add(GEO.hub,MAT.hub,x,4.4,z+Math.sign(z)*1.7)}
  add(GEO.box,MAT.chrome,23.3,6,0,1.4,1.8,20.6);add(GEO.box,MAT.chrome,-23.3,6,0,1.4,1.8,20.6);add(GEO.box,MAT.grille,23.1,8.4,0,.6,3.2,7);
  for(const z of[6.8,-6.8,3.9,-3.9])add(GEO.hl,hl,23.1,8.4,z,1,z*z>20?1:.8,z*z>20?1:.8);
  add(GEO.box,tl,-23.2,8.6,6.6,.6,2.6,5);add(GEO.box,tl,-23.2,8.6,-6.6,.6,2.6,5);add(GEO.box,MAT.plate,23.6,4.6,0,.3,2.2,8);
  if(o.snow){add(GEO.box,MAT.snow,-4.2,17.4,0,13,2.2,16.4);add(GEO.box,MAT.snow,15,11.2,0,12,1.2,17.5);add(GEO.box,MAT.snow,-18.5,10.9,0,6,1,17)}
  if(o.taxi){add(GEO.box,basic(0xffffff,{map:taxiSign}),-4,18.6,0,4.5,3.6,11);add(GEO.box,lam(0xffffff,{map:checker}),0,8.2,0,30,2.2,20.5)}
 }
 let red,blue;if(o.cop){add(GEO.box,lam(0x1b3e8a),0,8.2,0,46.5,2.2,20.5);red=basic(0x400000);blue=basic(0x000040);add(GEO.box,red,-3,17.8,-4,4,2.6,7.5);add(GEO.box,blue,-3,17.8,4,4,2.6,7.5)}
 if(C)return;scene.add(g);return{g,tl,hl,red,blue};
}
const beamT=cTex(16,128,g=>{const r=g.createLinearGradient(0,0,0,128);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,16,128)});
const beamG=new THREE.ConeGeometry(70,320,20,1,true).translate(0,-160,0).rotateZ(Math.PI/2),beamM=basic(0xfff1d8,{map:beamT,transparent:true,opacity:.07,blending:ADD,depthWrite:false,side:THREE.DoubleSide,fog:false});
const pM=sedanMesh(0xe7b416),cM=carMesh(0xe8ecef,{cop:1,hl:0xffffff});cM.g.visible=false;
const copGlow=glow(0,0,90,0xff2030,0,2);
const wreck=carMesh(0xb08a20,{matte:1});wreck.g.position.set(959,-1.5,1738);obst.push({x:960,y:1722,r:8},{x:960,y:1740,r:8},{x:960,y:1756,r:8});wreck.g.rotation.set(.06,Math.PI/2,.04);wreck.g.scale.set(1,.78,1);
{const tarp=new THREE.Mesh(new THREE.BoxGeometry(30,15,25),lam(0x4a4c46,{map:T.stone}));tarp.position.set(955,8,1724);tarp.rotation.set(.1,.05,-.08);tarp.castShadow=true;scene.add(tarp);
 const rec=new THREE.Mesh(new THREE.BoxGeometry(8,5,4),lam(0x1d1e20));rec.position.set(935,6,1712);scene.add(rec);
 const led=new THREE.Mesh(new THREE.BoxGeometry(1,1,.5),basic(0xff2020));led.position.set(935,7,1714.3);scene.add(led);}
let parkedI=null;
function buildParked(){const groups=new Map();
 parked.forEach((c,ci)=>{const parts=[];seed=1000+ci;carMesh(c.col,{snow:1,van:c.van,collect:parts});c.parts=[];
  for(const p of parts){const mat=p.mat==='PAINT'?MAT.paint:p.mat,key=p.geo.uuid+'|'+mat.uuid;if(!groups.has(key))groups.set(key,{geo:p.geo,mat,list:[],sh:p.sh});const gr=groups.get(key);c.parts.push({gr,k:gr.list.length,p});gr.list.push({c,p})}});
 parkedI=[];for(const gr of groups.values()){const im=new THREE.InstancedMesh(gr.geo,gr.mat,gr.list.length);im.castShadow=!!gr.sh;im.receiveShadow=true;gr.im=im;scene.add(im);parkedI.push(im);
  if(gr.mat===MAT.paint){const col=new THREE.Color();gr.list.forEach((e,i)=>im.setColorAt(i,col.setHex(e.c.col)))}}
 PARTS=parked.map(c=>c.parts);parked.forEach(updParked)}
let PARTS=[];const _pm=new THREE.Matrix4(),_pl=new THREE.Matrix4(),_pq=new THREE.Quaternion();
function updParked(c){_pq.setFromAxisAngle(_Yp,-c.a);_pm.compose(V(c.x,0,c.y),_pq,V(1,1,1));for(const e of c.parts){const p=e.p;_pl.compose(V(p.x,p.y,p.z),new THREE.Quaternion(),V(p.sx,p.sy,p.sz));_pl.premultiply(_pm);e.gr.im.setMatrixAt(e.k,_pl);e.gr.im.instanceMatrix.needsUpdate=true}}
const _Yp=V(0,1,0);
const hlL=new THREE.SpotLight(0xfff0d2,8,480,.34,.45,0),hlR=new THREE.SpotLight(0xfff0d2,8,480,.34,.45,0);
const SHM=[512,512,1024,2048];hlL.castShadow=QS.sh>0;hlL.shadow.mapSize.set(SHM[QS.sh],SHM[QS.sh]);hlL.shadow.camera.near=4;hlL.shadow.camera.far=480;hlL.shadow.bias=-.0008;hlL.shadow.normalBias=.6;
const tail=new THREE.PointLight(0xff1a1a,1,60,0),fill=new THREE.PointLight(0x9fb4e0,1.3,110,0);
const pSpot=new THREE.SpotLight(0xffffff,0,440,.4,.5,0);
const torch=new THREE.SpotLight(0xfff2dc,0,340,.36,.5,0);torch.castShadow=QS.sh>0;torch.shadow.mapSize.set(512,512);torch.shadow.camera.near=2;torch.shadow.camera.far=340;torch.shadow.bias=-.001;torch.shadow.normalBias=.6;
const torchBeam=new THREE.Mesh(new THREE.ConeGeometry(48,220,16,1,true).translate(0,-110,0).rotateZ(Math.PI/2),basic(0xfff4e0,{map:beamT,transparent:true,opacity:.03,blending:ADD,depthWrite:false,side:THREE.DoubleSide,fog:false}));scene.add(torchBeam);
scene.add(hlL,hlL.target,hlR,hlR.target,tail,fill,pSpot,pSpot.target,torch,torch.target);
const hlGlow=[glow(0,0,26,0xfff0d0,.5,10),glow(0,0,26,0xfff0d0,.5,10)];

/* --- people --- */
function human(o={}){
 const g=new THREE.Group(),coat=lam(o.coat??0x3a3026,o.glow?{emissive:0x2a2018}:{}),skin=lam(o.skin??0xd8b898),pants=lam(o.pants??0x1e2024),hs=o.h||1;
 const leg=new THREE.CapsuleGeometry(1.25,6.2*hs,3,8).translate(0,-4*hs,0),arm=new THREE.CapsuleGeometry(.95,(o.longArm?10:5.6)*hs,3,8).translate(0,-(o.longArm?6:3.5)*hs,0);
 const mk=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
 const lL=mk(leg,pants,0,8*hs,1.5),lR=mk(leg,pants,0,8*hs,-1.5);
 if(o.ghost)mk(new THREE.CylinderGeometry(2.6,5.2,16*hs,7),coat,0,11*hs,0);
 const tor=mk(new THREE.CapsuleGeometry(2.9,4.4*hs,4,10),coat,0,12*hs,0);tor.scale.set(.75,1,1.12);mk(new THREE.CylinderGeometry(1,1.2,1.6,8),skin,0,16.4*hs,0);
 const aL=mk(arm,coat,0,15.2*hs,4.1),aR=mk(arm,coat,0,15.2*hs,-4.1);
 const head=mk(new THREE.SphereGeometry(2.4,10,8),skin,0,18*hs,0);if(o.ghost)head.scale.set(.9,1.35,.85);
 if(o.cap)mk(new THREE.BoxGeometry(5,1.4,5),lam(o.cap),.4,20.4*hs,0);
 if(o.hair)mk(new THREE.SphereGeometry(2.6,10,6,0,TAU,0,1.5),lam(o.hair),-.2,18.4*hs,0);
 let eyes;g.userData.head=head;if(o.ghost){eyes=basic(0xffffff);mk(new THREE.SphereGeometry(.45,6,4),eyes,2.1,18.8*hs,.9);mk(new THREE.SphereGeometry(.45,6,4),eyes,2.1,18.8*hs,-.9)}
 if(o.phone){const p=mk(new THREE.BoxGeometry(.6,2.6,1.6),basic(0xbfe0ff),3.6,15,2.5);glowAt(g,8)}
 g.visible=false;scene.add(g);return{g,lL,lR,aL,aR,eyes,head,t:0};
}
function glowAt(g,r){const m=new THREE.Mesh(glowG,basic(0x9cc8ff,{map:radTex,transparent:true,opacity:.35,blending:ADD,depthWrite:false}));m.scale.set(r*3,1,r*3);m.position.set(6,.6,0);g.add(m)}
function animH(h,x,y,a,spd,dt){h.g.position.set(x,0,y);h.g.rotation.y=-a;if(h.mixer){h.spd=spd;return}h.t+=dt*spd*.12;const s=Math.sin(h.t)*Math.min(1,spd/30)*.7;h.lL.rotation.z=s;h.lR.rotation.z=-s;h.aL.rotation.z=-s*.8;h.aR.rotation.z=s*.8}
/* --- GLB characters (Quaternius, CC0) --- */
const GL=new GLTFLoader(),MD={};
function toGLB(j){const b64=j.buffers[0].uri.split(',')[1],bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));delete j.buffers[0].uri;j.buffers[0].byteLength=bin.length;
 let js=new TextEncoder().encode(JSON.stringify(j));const jp=(4-js.length%4)%4,bp=(4-bin.length%4)%4;const jl=js.length+jp,bl=bin.length+bp,tot=12+8+jl+8+bl;
 const out=new Uint8Array(tot),dv=new DataView(out.buffer);dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,tot,true);
 dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);out.set(js,20);for(let i=0;i<jp;i++)out[20+js.length+i]=32;
 const o2=20+jl;dv.setUint32(o2,bl,true);dv.setUint32(o2+4,0x004E4942,true);out.set(bin,o2+8);return out.buffer}
const loadM=n=>fetch('mdl/'+n+'.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>new Promise((res,rej)=>GL.parse(toGLB(j),'',res,rej)));
await Promise.all(['Male_Casual','Male_LongSleeve','Male_Shirt','Male_Suit','Female_Dress','Female_Alternative'].map(n=>loadM(n).then(g=>{MD[n]=g}).catch(e=>loadM(n).then(g=>{MD[n]=g}).catch(e2=>console.warn('model',n,e2)))));
const CHARS=[];
function char(model,o={}){
 const src=MD[model];if(!src){const h=human(o.fb||{});return h}
 const inner=SkeletonUtils.clone(src.scene),mats={};
 inner.traverse(m=>{if(m.isMesh){const arr=Array.isArray(m.material),ms=arr?m.material:[m.material];
  const nm=ms.map(mt=>{if(mats[mt.name])return mats[mt.name];const c=(o.colors&&o.colors[mt.name]!=null)?o.colors[mt.name]:mt.color.getHex();const L=(mt.name=='Eyes'&&o.glowEyes)?basic(0xffffff):lam(c);mats[mt.name]=L;return L});
  m.material=arr?nm:nm[0];m.castShadow=true;m.frustumCulled=false}});
 inner.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(inner),hg=Math.max(1e-3,box.max.y-box.min.y),s=(o.h||18)/hg,sy=o.sy||1;
 inner.scale.set(s,s*sy,s);inner.position.y=-box.min.y*s*sy;inner.rotation.y=Math.PI/2;
 const g=new THREE.Group();g.add(inner);g.visible=false;scene.add(g);
 const mixer=new THREE.AnimationMixer(inner),act={};for(const cl of src.animations)act[cl.name]=mixer.clipAction(cl);
 for(const k in act){if(k=='Death'){act[k].setLoop(THREE.LoopOnce);act[k].clampWhenFinished=true;continue}act[k].play();act[k].setEffectiveWeight(k=='Idle'?1:0)}
 let head=null;inner.traverse(b=>{if(!head&&b.isBone&&/head/i.test(b.name))head=b});
 const h={g,inner,mixer,act,head,mats,spd:0,ts:o.ts||1,w:{Idle:1,Walk:0,Run:0},frozen:false,eyes:mats.Eyes||basic(0xffffff)};
 CHARS.push(h);return h;
}
function tickChar(h,dt){if(!h.mixer||!h.g.visible)return;if(h.dead){h.mixer.update(dt);return}const sp=h.spd||0,tg={Idle:sp<4?1:0,Walk:sp>=4&&sp<100?1:0,Run:sp>=100?1:0};
 for(const k of['Idle','Walk','Run']){if(!h.act[k])continue;h.w[k]=lerp(h.w[k],tg[k],Math.min(1,dt*8));h.act[k].setEffectiveWeight(h.w[k])}
 if(h.act.Walk)h.act.Walk.timeScale=clamp(sp/50,.5,1.7)*h.ts;if(h.act.Run)h.act.Run.timeScale=clamp(sp/130,.7,1.4)*h.ts;
 if(!h.frozen)h.mixer.update(dt)}
const manH=char('Male_Casual',{colors:{Shirt:0x4a3a2c,Pants:0x23262b,Hair:0x2a2018,Socks:0x1a1a1a},fb:{glow:1,coat:0x7a5c40}});
const ghostH=char('Male_Suit',{h:25,sy:1.1,ts:.55,glowEyes:1,colors:{Shirt:0x45474b,Pants:0x35373a,Skin:0xbebcb2,Hair:0x101010,Details:0x202022,TieTexture:0x202022},fb:{ghost:1,h:1.45,coat:0x55585c,skin:0xc9cbc6,longArm:1}});
const npc={san:char('Male_LongSleeve',{colors:{Shirt:0xe2e6e2,Pants:0xd4d8d4},fb:{coat:0xcfd4d0}}),
 zina:char('Female_Alternative',{h:16.5,colors:{Jacket:0x5a2f30,LightJacket:0x4a3438,Hair:0x9a9a9a,HairBase:0x8a8a8a,Pants:0x2a2a2e,Shirt:0x3a3a40},fb:{coat:0x4a3438}}),
 pax:char('Male_Casual',{colors:{Shirt:0x6b4a30,Pants:0x2c3038},fb:{coat:0x6b4a30}}),
 dench:char('Male_Shirt',{colors:{Shirt:0x1a1a1a,Shirt2:0x9a1c1c,Hair:0x3a2414,Hair2:0x3a2414},fb:{coat:0x1a1a1a}}),
 lena:char('Female_Dress',{h:16,ts:.6,colors:{Dress:0xcfd3d0,Hair:0x141012,Skin:0xb9c2c2},fb:{coat:0xcfd3d0}}),
 gran:char('Female_Dress',{h:15.5,ts:.7,colors:{Dress:0x3a2f3c,Hair:0xc8c8c8,Skin:0xd4b49c},fb:{coat:0x5b4766}})};
glowAt(npc.dench.g,8);
const HUN=[0,1].map(i=>({h:char('Male_LongSleeve',{h:23,sy:1.08,ts:.7,glowEyes:1,colors:{Shirt:0xc4c8c2,Pants:0xb6bab4,Skin:0x9ea39c,Hair:0x151515},fb:{ghost:1,coat:0xc4c8c2,skin:0xa8aca4}}),on:false,x:0,y:0,sx:0,sy:0,a:0,spd:46,st:0,k:i*2.1}));
function dieH(h,on=true){if(!h.mixer)return;h.dead=on;for(const k of['Idle','Walk','Run'])if(h.act[k]){h.w[k]=on?0:(k=='Idle'?1:0);h.act[k].setEffectiveWeight(h.w[k])}
 if(h.act.Death){if(on){h.act.Death.reset();h.act.Death.setEffectiveWeight(1);h.act.Death.play()}else{h.act.Death.stop();h.act.Death.setEffectiveWeight(0)}}}


/* --- markers --- */
const pilT=cTex(16,128,g=>{const r=g.createLinearGradient(0,0,0,128);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(1,'rgba(255,255,255,1)');g.fillStyle=r;g.fillRect(0,0,16,128)});
const labC={};const labT=t=>labC[t]||(labC[t]=cTex(512,96,g=>{g.font="700 40px 'PT Mono',monospace";g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(t,256,48);g.fillStyle='#fff';g.fillText(t,256,48)}));
function marker(){const g=new THREE.Group();
 const ring=new THREE.Mesh(new THREE.RingGeometry(22,27,40).rotateX(-Math.PI/2),basic(0xffffff,{transparent:true,blending:ADD,depthWrite:false}));ring.position.y=1.2;
 const pil=new THREE.Mesh(new THREE.CylinderGeometry(18,18,200,20,1,true).translate(0,100,0),basic(0xffffff,{map:pilT,transparent:true,opacity:.22,blending:ADD,depthWrite:false,side:THREE.DoubleSide}));
 const gl=new THREE.Mesh(glowG,basic(0xffffff,{map:radTex,transparent:true,opacity:.4,blending:ADD,depthWrite:false}));gl.scale.set(55,1,55);gl.position.y=1;
 const lab=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false}));lab.scale.set(110,20,1);lab.position.y=55;lab.renderOrder=9;
 g.add(ring,pil,gl,lab);g.visible=false;scene.add(g);
 return{g,set(p,c,now){g.visible=true;g.position.set(p.x,0,p.y);const col=new THREE.Color(`rgb(${c})`);ring.material.color.copy(col);pil.material.color.copy(col);gl.material.color.copy(col);
  const s=1+.12*Math.sin(now/260);ring.scale.set(s,1,s);const lt=labT(p.n);if(lab.material.map!==lt){lab.material.map=lt;lab.material.needsUpdate=true}lab.material.color.copy(col).lerp(new THREE.Color(1,1,1),.5)}};}
const MK=[marker(),marker()];

/* --- particles, snow, tracks --- */
function pts(n,col,size,blend,op){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const p=new THREE.Points(g,new THREE.PointsMaterial({color:col,size,map:radTex,transparent:true,opacity:op,blending:blend,depthWrite:false}));p.frustumCulled=false;scene.add(p);return p}
const spP=pts(400,0xffa040,4.5,ADD,1),puP=pts(700,0xc8d2de,11,THREE.NormalBlending,.5);
const TRN=3000,trM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),lam(0x2a3038,{transparent:true,opacity:.55,depthWrite:false}),TRN);
const brM=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),lam(0xe8edf2,{map:T.snow}),TRN*2);brM.count=0;brM.frustumCulled=false;brM.receiveShadow=true;scene.add(brM);let brI=0,brTot=0;
trM.count=0;trM.frustumCulled=false;scene.add(trM);let trI=0,trTot=0;
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_Y=V(0,1,0);
function addTrack(x0,y0,x1,y1,w=4.5,deep=0){const len=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0);_p.set((x0+x1)/2,.74,(y0+y1)/2);_q.setFromAxisAngle(_Y,-a);_s.set(len+.6,1,w);_m.compose(_p,_q,_s);trM.setMatrixAt(trI,_m);trI=(trI+1)%TRN;trTot++;trM.count=Math.min(trTot,TRN);trM.instanceMatrix.needsUpdate=true;
 if(deep>0){const nx=-Math.sin(a),ny=Math.cos(a);for(const sd of[-1,1]){_p.set((x0+x1)/2+nx*sd*(w*.5+1.2),.6*deep,(y0+y1)/2+ny*sd*(w*.5+1.2));_s.set(len+.8,1.3*deep,2.2);_m.compose(_p,_q,_s);brM.setMatrixAt(brI,_m);brI=(brI+1)%(TRN*2);brTot++}brM.count=Math.min(brTot,TRN*2);brM.instanceMatrix.needsUpdate=true}}
const FPN=700,fpTex={bare:TL.load('tex/foot_bare.png'),boot:TL.load('tex/foot_boot.png')};
const fpM={};for(const k of['bare','boot']){const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),basic(0xffffff,{map:fpTex[k],transparent:true,opacity:k=='bare'?.85:.6,depthWrite:false,color:k=='bare'?0x6a5a5a:0xffffff}),FPN);m.count=0;m.frustumCulled=false;m.userData={i:0,t:0};scene.add(m);fpM[k]=m}
function addFoot(x,y,a,side,k='boot'){const m=fpM[k],u=m.userData,nx=-Math.sin(a),ny=Math.cos(a);_p.set(x+nx*side*2.2,.8,y+ny*side*2.2);_q.setFromAxisAngle(_Y,-a-Math.PI/2);_s.set(k=='bare'?3.6:3.4,1,k=='bare'?7:7.4);_m.compose(_p,_q,_s);m.setMatrixAt(u.i,_m);u.i=(u.i+1)%FPN;u.t++;m.count=Math.min(u.t,FPN);m.instanceMatrix.needsUpdate=true}
function trail(pts,step=9,k='bare'){let side=1;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],d=Math.hypot(b.x-a.x,b.y-a.y),an=Math.atan2(b.y-a.y,b.x-a.x);for(let t=0;t<d;t+=step){addFoot(a.x+(b.x-a.x)*t/d,a.y+(b.y-a.y)*t/d,an,side,k);side=-side}}}
function ringTrail(x,y,r){const pts=[];for(let i=0;i<=24;i++){const a=i/24*TAU;pts.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r})}trail(pts,9)}
function reset3D(){if(!parkedI)buildParked();else parked.forEach((c,i)=>{c.parts=PARTS[i]||[];updParked(c)});trTot=0;trI=0;trM.count=0;brTot=0;brI=0;brM.count=0;for(const k in fpM){fpM[k].count=0;fpM[k].userData={i:0,t:0}}for(const m of mounds)if(m.h<1){m.h=1;setMound(m)}}

/* --- safe surfaces: no normal maps / no specular glints (mobile speckle fix) --- */
function safeSurf(on){scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){
 if(m.userData.nm===undefined)m.userData.nm=m.normalMap||null;if(m.userData.sp===undefined&&m.specular)m.userData.sp=m.specular.clone();
 if(m.normalMap!==m.userData.nm){m.normalMap=m.userData.nm;m.needsUpdate=true}}})}
