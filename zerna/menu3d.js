(function(){
'use strict';
if(!window.THREE){console.error('menu3d: no THREE');return;}
var THREE=window.THREE;
var V='zerna-menu-K8-glb-fallback';
function srgb(t){ if(!t) return t; if('colorSpace' in t){t.colorSpace=THREE.SRGBColorSpace;} else if('encoding' in t){t.encoding=THREE.sRGBEncoding;} t.needsUpdate=true; return t; }
function ctex(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return srgb(new THREE.CanvasTexture(c));}
function lathe(pts,mat,seg){return new THREE.Mesh(new THREE.LatheGeometry(pts.map(function(p){return new THREE.Vector2(p[0],p[1]);}),seg||48),mat);}
function jit(g,a,f){var p=g.attributes.position,v=new THREE.Vector3();for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var n=Math.sin(v.x*f)*Math.cos(v.z*f)*a;p.setX(i,v.x+n);p.setZ(i,v.z+n);}g.computeVertexNormals();return g;}
function noise(w,h,base,spots,n){return ctex(w,h,function(g){g.fillStyle=base;g.fillRect(0,0,w,h);for(var i=0;i<n;i++){g.fillStyle=spots[i%spots.length];g.globalAlpha=.1+Math.random()*.25;g.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*6,2+Math.random()*6);}g.globalAlpha=1;});}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}

// DOM
var canvasD=document.getElementById('menu3d-canvas');
var canvasK=document.getElementById('drinks3d-canvas');
var canvasH=document.getElementById('hero3d');
var secD=document.getElementById('menu3d');
var secK=document.getElementById('drinks3d');
var slidesD=secD?Array.prototype.slice.call(secD.querySelectorAll('.menu3d-slide')):[];
var slidesK=secK?Array.prototype.slice.call(secK.querySelectorAll('.drinks3d-slide')):[];
var dotsD=secD?Array.prototype.slice.call(secD.querySelectorAll('.menu3d-dots button')):[];
var dotsK=secK?Array.prototype.slice.call(secK.querySelectorAll('.drinks3d-dots button')):[];
var trackK=secK?secK.querySelector('.drinks3d-track'):null;
var stepLabel=secD?secD.querySelector('.menu3d-step'):null;

function mkRenderer(cv){if(!cv) return null;var r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;if('outputColorSpace' in r) r.outputColorSpace=THREE.SRGBColorSpace; else if('outputEncoding' in r) r.outputEncoding=THREE.sRGBEncoding;if('toneMapping' in r&&THREE.ACESFilmicToneMapping)r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.06;r.setClearColor(0x000000,0);return r;}
var rD=mkRenderer(canvasD), rK=mkRenderer(canvasK), rH=mkRenderer(canvasH);
var sceneD=new THREE.Scene(), sceneK=new THREE.Scene(), sceneH=new THREE.Scene();
var camD=new THREE.PerspectiveCamera(30,1,0.1,60);
var camK=new THREE.PerspectiveCamera(32,1,0.1,60);
var camH=new THREE.PerspectiveCamera(34,1,0.1,40);
camD.position.set(0,1.75,4.1); camD.lookAt(0,.42,0);
camK.position.set(0,1.5,3.9); camK.lookAt(0,.55,0);
camH.position.set(0,1.2,3.2); camH.lookAt(0,.45,0);

function face(c1,c2,sx,sy){return ctex(64,64,function(g){var gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,64,64);var rg=g.createRadialGradient(64*sx,64*sy,2,64*sx,64*sy,30);rg.addColorStop(0,'rgba(255,214,160,.4)');rg.addColorStop(1,'rgba(255,214,160,0)');g.fillStyle=rg;g.fillRect(0,0,64,64);});}
var cube=new THREE.CubeTexture([face('#4a3a24','#140f0a',.3,.3),face('#5a4630','#100c08',.7,.3),face('#6b543a','#241c14',.5,.8),face('#140f0b','#050403',.5,.2),face('#35291c','#0a0908',.35,.35),face('#1a1510','#050403',.6,.35)]);
cube.needsUpdate=true; sceneD.environment=cube; sceneK.environment=cube; sceneH.environment=cube;

function lights(sc,px){sc.add(new THREE.AmbientLight(0x2a2018,.45));sc.add(new THREE.HemisphereLight(0xdfe8dc,0x140f0a,.38));
 var k=new THREE.DirectionalLight(0xffe2b8,1.65);k.position.set(px||4,6,5);k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.camera.left=-6;k.shadow.camera.right=6;k.shadow.camera.top=6;k.shadow.camera.bottom=-6;k.shadow.bias=-.0004;sc.add(k);
 var rim=new THREE.DirectionalLight(0x9fd0c0,.45);rim.position.set(-5,3,-4);sc.add(rim);
 var sp=new THREE.SpotLight(0xffd9a0,1.2,20,.6,.7,1.2);sp.position.set(0,7,3);sp.target.position.set(0,0,0);sp.castShadow=true;sp.shadow.mapSize.set(1024,1024);sc.add(sp);sc.add(sp.target);
 var fill=new THREE.PointLight(0xffb36a,.35,10);fill.position.set(-2,1.5,2);sc.add(fill);
}
lights(sceneD,4); lights(sceneK,3); lights(sceneH,2);

// textures
var woodTex=noise(512,512,'#241812',['#1a110c','#2e2016','#38281c','#150e09'],1400); woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping; woodTex.repeat.set(4,4);
var soupTex=ctex(256,256,function(g){var gr=g.createRadialGradient(128,128,10,128,128,130);gr.addColorStop(0,'#8a2016');gr.addColorStop(1,'#5d120c');g.fillStyle=gr;g.fillRect(0,0,256,256);g.strokeStyle='rgba(200,120,40,.35)';g.lineWidth=3;for(var i=0;i<7;i++){g.beginPath();g.arc(128+(Math.random()-.5)*60,128+(Math.random()-.5)*60,10+Math.random()*40,0,Math.PI*(1+Math.random()));g.stroke();}});
var fishTex=ctex(256,128,function(g){g.fillStyle='#e8763c';g.fillRect(0,0,256,128);g.strokeStyle='rgba(255,240,230,.65)';g.lineWidth=4;for(var i=0;i<8;i++){g.beginPath();g.moveTo(0,i*16+8);g.bezierCurveTo(85,i*16,170,i*16+16,256,i*16+8);g.stroke();}});
var crumbTex=noise(256,256,'#6b3a1c',['#4a2610','#8a5028','#5a3016','#7a4420'],900);
var bunTex=noise(256,256,'#c98a3e',['#b0742c','#d99a4a','#a06824','#e0aa58'],700);
var paperTex=noise(256,256,'#e8e2d4',['#d8d2c4','#f0ece0'],500);
var sleeveTex=noise(256,128,'#c9a06a',['#b08a54','#d8b078'],400);

// materials
var porcelain=new THREE.MeshPhysicalMaterial({color:0xf6f2ea,roughness:.12,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.2,side:THREE.DoubleSide});
var goldRing=new THREE.MeshStandardMaterial({color:0xc9a24f,metalness:1,roughness:.22});
var woodMat=new THREE.MeshStandardMaterial({map:woodTex,roughness:.42,metalness:.05,clearcoat:.25,clearcoatRoughness:.35});
var glassMat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.06,transparent:true,opacity:.16,clearcoat:1,clearcoatRoughness:.05,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:2});

function table(sc,y){var t=new THREE.Mesh(new THREE.CylinderGeometry(7,7,.12,64),woodMat);t.position.y=y;t.receiveShadow=true;sc.add(t);return t;}
table(sceneD,-.06); table(sceneK,-.06); table(sceneH,-.06);

// plate
var plate=new THREE.Group();
plate.add(lathe([[0,0],[.55,0],[.6,.015],[.56,.045],[.18,.055],[.17,.075],[.22,.085],[1.15,.085],[1.2,.11],[1.16,.135],[1.28,.135],[1.28,.155],[1.24,.17],[1.12,.145],[.18,.1]],porcelain,64));
var ring=new THREE.Mesh(new THREE.TorusGeometry(1.22,.006,8,96),goldRing);ring.rotation.x=Math.PI/2;ring.position.y=.15;plate.add(ring);
var pshadow=new THREE.Mesh(new THREE.CircleGeometry(1.5,32),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35}));pshadow.rotation.x=-Math.PI/2;pshadow.position.y=.005;plate.add(pshadow);
sceneD.add(plate);
var PLATE_TOP=.17;

function steam(n,y0,sp){var g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(var i=0;i<n;i++){a[i*3]=(Math.random()-.5)*sp;a[i*3+1]=y0+Math.random()*.4;a[i*3+2]=(Math.random()-.5)*sp;}g.setAttribute('position',new THREE.BufferAttribute(a,3));var m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.05,transparent:true,opacity:.13,depthWrite:false}));m.userData.steam={y0:y0};return m;}
function bubbles(n,r,h){var g=new THREE.SphereGeometry(.012,8,6),m=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0,transparent:true,opacity:.5,clearcoat:1});var im=new THREE.InstancedMesh(g,m,n),d=new THREE.Object3D();for(var i=0;i<n;i++){d.position.set((Math.random()-.5)*r*1.5,.1+Math.random()*h,(Math.random()-.5)*r*1.5);d.updateMatrix();im.setMatrixAt(i,d.matrix);}im.userData.bub={h:h};return im;}
function leaf(w,h,col){var g=new THREE.PlaneGeometry(w,h,4,4);var p=g.attributes.position;for(var i=0;i<p.count;i++){p.setZ(i,Math.sin(p.getX(i)/w*6)*.01+Math.cos(p.getY(i)/h*5)*.008);}g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:col,roughness:.7,side:THREE.DoubleSide}));}

// HELPERS
function steam(n,y0,sp){var g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(var i=0;i<n;i++){a[i*3]=(Math.random()-.5)*sp;a[i*3+1]=y0+Math.random()*.4;a[i*3+2]=(Math.random()-.5)*sp;}g.setAttribute('position',new THREE.BufferAttribute(a,3));var m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.05,transparent:true,opacity:.13,depthWrite:false}));m.userData.steam={y0:y0};return m;}
function makeContactShadow(r,op){var m=new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.ShadowMaterial({opacity:op||0.28}));m.rotation.x=-Math.PI/2;m.position.y=.005;m.receiveShadow=true;return m;}
function normalizeModel(root, targetH, baseY){
  var box=new THREE.Box3().setFromObject(root);
  var size=new THREE.Vector3(); box.getSize(size);
  var center=new THREE.Vector3(); box.getCenter(center);
  var h=size.y||1; var s=targetH/h;
  root.scale.setScalar(s);
  // recenter
  box.setFromObject(root); box.getSize(size); box.getCenter(center);
  root.position.x += -center.x;
  root.position.z += -center.z;
  root.position.y += (baseY - box.min.y);
  return root;
}
function prepModel(root){ root.traverse(function(o){ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; if(o.material){ var mats=Array.isArray(o.material)?o.material:[o.material]; mats.forEach(function(m){ if('envMapIntensity' in m && !m.envMap){} m.needsUpdate=true; }); } } }); return root; }

// IMPROVED PROCEDURAL FALLBACKS (used when GLB missing)
function fbBurger(){
  var g=new THREE.Group();
  var bunMat=new THREE.MeshStandardMaterial({map:bunTex,roughness:.58,metalness:.02});
  var bunB=new THREE.Mesh(new THREE.CylinderGeometry(.42,.44,.09,32),bunMat); bunB.position.y=.045; bunB.castShadow=true; bunB.receiveShadow=true; g.add(bunB);
  var patty=new THREE.Mesh(jit(new THREE.CylinderGeometry(.40,.42,.09,32),.015,14),new THREE.MeshStandardMaterial({map:crumbTex,color:0x4a2a12,roughness:.68,bumpMap:crumbTex,bumpScale:.02})); patty.position.y=.13; patty.castShadow=true; g.add(patty);
  var cheese=new THREE.Mesh(new THREE.BoxGeometry(.62,.02,.62),new THREE.MeshPhysicalMaterial({color:0xe8a020,roughness:.28,clearcoat:.7,clearcoatRoughness:.2})); cheese.position.y=.185; cheese.rotation.y=Math.PI/4; cheese.castShadow=true; g.add(cheese);
  var letGeo=new THREE.CylinderGeometry(.44,.44,.03,28,1,false); jit(letGeo,.03,10);
  var let_=new THREE.Mesh(letGeo,new THREE.MeshStandardMaterial({color:0x6f9c34,roughness:.75})); let_.position.y=.215; let_.castShadow=true; g.add(let_);
  var tom=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.03,28),new THREE.MeshPhysicalMaterial({color:0xb0342a,roughness:.28,clearcoat:.8})); tom.position.y=.25; tom.castShadow=true; g.add(tom);
  var onion=new THREE.Mesh(new THREE.TorusGeometry(.24,.025,10,30),new THREE.MeshStandardMaterial({color:0xd8bfd0,roughness:.6})); onion.rotation.x=Math.PI/2; onion.position.y=.275; g.add(onion);
  var bunT=new THREE.Mesh(new THREE.SphereGeometry(.44,32,20,0,6.283,0,Math.PI/2),bunMat); bunT.scale.y=.55; bunT.position.y=.29; bunT.castShadow=true; g.add(bunT);
  for(var i=0;i<20;i++){var ss=new THREE.Mesh(new THREE.SphereGeometry(.012,6,5),new THREE.MeshStandardMaterial({color:0xf0e2c0,roughness:.6}));var a=Math.random()*6.28,rr2=Math.random()*.36;ss.position.set(Math.cos(a)*rr2,.29+Math.sqrt(Math.max(0,.44*.44-rr2*rr2))*.55,Math.sin(a)*rr2);ss.scale.y=.5;g.add(ss);} 
  var st=steam(18,.5,.35); st.userData.kind='steam'; g.add(st); g.userData.steams=[st];
  g.add(makeContactShadow(.7,.35));
  g.position.y=PLATE_TOP; return g;
}
function fbBorscht(){
  var g=new THREE.Group();
  g.add(lathe([[0,0],[.5,0],[.55,.02],[.52,.05],[.2,.06],[.18,.08],[.22,.09],[.58,.09],[.62,.12],[.58,.15],[.7,.15],[.72,.18],[.68,.2],[.55,.17],[.15,.1]],new THREE.MeshPhysicalMaterial({color:0x241a14,roughness:.35,clearcoat:.5}),48));
  var soup=new THREE.Mesh(new THREE.CircleGeometry(.52,48),new THREE.MeshPhysicalMaterial({color:0x5d120c,roughness:.12,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.4})); soup.rotation.x=-Math.PI/2; soup.position.y=.155; g.add(soup);
  // semi-submerged veggies (dark beet/potato/carrot)
  var vc=[0x6b1a1a,0x8a5a3a,0xd4a05a,0x5a3a22]; for(var i=0;i<10;i++){var s=.03+Math.random()*.03; var m=new THREE.Mesh(Math.random()>.5?new THREE.BoxGeometry(s,s*.6,s*.8):new THREE.SphereGeometry(s,8,6),new THREE.MeshStandardMaterial({color:vc[i%4],roughness:.6})); var a=Math.random()*6.28,r=Math.random()*.38; m.position.set(Math.cos(a)*r,.145,Math.sin(a)*r); m.rotation.set(Math.random(),Math.random(),Math.random()); m.castShadow=true; g.add(m);} 
  // ONE smetana dollop in center
  var smet=new THREE.Mesh(new THREE.SphereGeometry(.16,24,16),new THREE.MeshPhysicalMaterial({color:0xf4efe4,roughness:.45,clearcoat:.5})); smet.scale.set(1,.35,1); smet.position.set(0,.17,0); smet.castShadow=true; g.add(smet);
  // dill crumbs
  for(var i=0;i<12;i++){var h=new THREE.Mesh(new THREE.BoxGeometry(.01,.002,.03),new THREE.MeshStandardMaterial({color:0x4a7c2e,roughness:.9})); var a=Math.random()*6.28,r=Math.random()*.34; h.position.set(Math.cos(a)*r,.175,Math.sin(a)*r); h.rotation.y=Math.random()*3; g.add(h);} 
  var st=steam(26,.22,.5); st.userData.kind='steam'; g.add(st); g.userData.steams=[st];
  g.add(makeContactShadow(.9,.3));
  g.position.y=PLATE_TOP; return g;
}
function fbMash(){
  var g=new THREE.Group();
  var pg=new THREE.SphereGeometry(.42,40,28); var p=pg.attributes.position,v=new THREE.Vector3();
  for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var ang=Math.atan2(v.z,v.x);var ridge=Math.sin(ang*9)*.022+Math.sin(v.y*14)*.012;var len=Math.sqrt(v.x*v.x+v.z*v.z)||1;v.setX(i,v.x+v.x/len*ridge);v.setZ(i,v.z+v.z/len*ridge);v.setY(i,v.y*.55);} pg.computeVertexNormals();
  var mash=new THREE.Mesh(pg,new THREE.MeshPhysicalMaterial({color:0xf0e2c0,roughness:.58,clearcoat:.25})); mash.position.set(-.22,.1,0); mash.castShadow=true; g.add(mash);
  var but=new THREE.Mesh(new THREE.CircleGeometry(.11,24),new THREE.MeshPhysicalMaterial({color:0xf2cf5e,roughness:.25,clearcoat:.8,emissive:0xf2cf5e,emissiveIntensity:.08})); but.rotation.x=-Math.PI/2; but.position.set(-.22,.235,0); g.add(but);
  var cut=new THREE.Mesh(jit(new THREE.CylinderGeometry(.3,.33,.13,32),.02,12),new THREE.MeshStandardMaterial({map:crumbTex,color:0x6b3a1c,roughness:.65,bumpMap:crumbTex,bumpScale:.02})); cut.position.set(.26,.09,.08); cut.rotation.y=.4; cut.castShadow=true; g.add(cut);
  var gr=new THREE.Mesh(new THREE.TorusGeometry(.5,.018,8,40),new THREE.MeshPhysicalMaterial({color:0x6b3a1c,roughness:.2,clearcoat:1,transparent:true,opacity:.85})); gr.rotation.x=Math.PI/2; gr.scale.y=.6; gr.position.y=.02; g.add(gr);
  var st=steam(20,.24,.4); st.userData.kind='steam'; g.add(st); g.userData.steams=[st];
  g.add(makeContactShadow(.75,.3)); g.position.y=PLATE_TOP; return g;
}
function fbSalmon(){
  var g=new THREE.Group();
  var fm=new THREE.MeshPhysicalMaterial({map:fishTex,roughness:.2,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:1.4});
  for(var i=0;i<3;i++){var sg=jit(new THREE.BoxGeometry(.46,.06,.18),.008,20); var sl=new THREE.Mesh(sg,fm); var a=(i-1)*.3; sl.position.set(Math.sin(a)*.12,.07+i*.058,Math.cos(a)*.1-.1); sl.rotation.y=a; sl.rotation.z=(Math.random()-.5)*.08; sl.castShadow=true; g.add(sl);
    var skin=new THREE.Mesh(new THREE.BoxGeometry(.46,.012,.18),new THREE.MeshStandardMaterial({color:0x5a6a72,roughness:.4,metalness:.3})); skin.position.copy(sl.position); skin.position.y-=.034; skin.rotation.copy(sl.rotation); g.add(skin);} 
  var lm=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.02,24,1,false,0,Math.PI),new THREE.MeshPhysicalMaterial({color:0xf2e07a,roughness:.3,transparent:true,opacity:.92,clearcoat:.6})); lm.position.set(.34,.11,.22); lm.rotation.set(Math.PI/2,0,.6); g.add(lm);
  for(var i=0;i<6;i++){var lf=leaf(.09,.12,i%2?0x5a7c3e:0x73944c); lf.position.set((Math.random()-.5)*.5,.05,(Math.random()-.5)*.4); lf.rotation.set(-Math.PI/2+(Math.random()-.5)*.6,Math.random()*3,0); g.add(lf);} 
  g.add(makeContactShadow(.7,.28)); g.position.y=PLATE_TOP; return g;
}
function fbCheesecake(){
  var g=new THREE.Group();
  var sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(.52,0); sh.absarc(0,0,.52,0,1.22,false); sh.closePath();
  var crust=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}),new THREE.MeshStandardMaterial({map:crumbTex,color:0xb98a52,roughness:.85})); crust.rotation.x=-Math.PI/2; crust.position.y=.02; crust.castShadow=true; g.add(crust);
  var fill=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3}),new THREE.MeshPhysicalMaterial({color:0xf6efdd,roughness:.42,clearcoat:.35})); fill.rotation.x=-Math.PI/2; fill.position.y=.07; fill.castShadow=true; g.add(fill);
  var cm=new THREE.MeshPhysicalMaterial({color:0x8e1f3a,roughness:.12,clearcoat:1});
  for(var i=0;i<4;i++){var b=new THREE.Mesh(new THREE.SphereGeometry(.032,12,8),cm); b.scale.set(1,.35,1.2); b.position.set(.16+(Math.random()-.5)*.12,.235,-.08+i*.06); g.add(b);} 
  var bm=new THREE.MeshPhysicalMaterial({color:0x2a2440,roughness:.5,clearcoat:.5});
  for(var i=0;i<4;i++){var bb=new THREE.Mesh(new THREE.SphereGeometry(.03,12,8),bm); bb.position.set(.2+(Math.random()-.5)*.18,.25,-.12+(Math.random()-.5)*.22); bb.castShadow=true; g.add(bb);} 
  g.add(makeContactShadow(.6,.25)); g.position.y=PLATE_TOP; return g;
}
function fbCola(){
  var g=new THREE.Group();
  g.add(lathe([[0,0],[.3,0],[.32,.02],[.3,.04],[.28,.6],[.3,.62],[.3,.65],[.28,.67],[.26,.7]],glassMat,40));
  var liq=new THREE.Mesh(new THREE.CylinderGeometry(.255,.275,.5,32),new THREE.MeshPhysicalMaterial({color:0x24100a,roughness:.08,clearcoat:1,envMapIntensity:1.3})); liq.position.y=.29; g.add(liq);
  var men=new THREE.Mesh(new THREE.CircleGeometry(.255,32),new THREE.MeshPhysicalMaterial({color:0x3a1c10,roughness:.15,clearcoat:1})); men.rotation.x=-Math.PI/2; men.position.y=.545; g.add(men);
  for(var i=0;i<3;i++){var ice=new THREE.Mesh(new THREE.BoxGeometry(.11,.11,.11),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.05,transparent:true,opacity:.35,clearcoat:1})); ice.position.set((Math.random()-.5)*.2,.5+Math.random()*.06,(Math.random()-.5)*.2); ice.rotation.set(Math.random(),Math.random(),Math.random()); g.add(ice);} 
  var bub=bubbles(36,.25,.45); g.add(bub); g.userData.bubbles=[bub];
  var lime=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.02,20,1,false,0,Math.PI),new THREE.MeshPhysicalMaterial({color:0x6f9c34,roughness:.35,clearcoat:.6})); lime.position.set(.27,.62,0); lime.rotation.set(Math.PI/2,0,1.2); g.add(lime);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(.285,.006,8,40),new THREE.MeshBasicMaterial({color:0xfff0d8,transparent:true,opacity:.5,blending:THREE.AdditiveBlending})); rim.rotation.x=Math.PI/2; rim.position.y=.66; g.add(rim);
  g.add(makeContactShadow(.45,.28)); g.position.y=.02; return g;
}
function fbBeer(){
  var g=new THREE.Group();
  g.add(lathe([[0,0],[.3,0],[.32,.02],[.3,.04],[.29,.66],[.31,.68],[.31,.72],[.29,.74]],glassMat,40));
  var hd=new THREE.Mesh(new THREE.TorusGeometry(.14,.028,8,20,Math.PI),glassMat); hd.position.set(.31,.38,0); hd.rotation.y=Math.PI/2; hd.rotation.z=-Math.PI/2; g.add(hd);
  var beer=new THREE.Mesh(new THREE.CylinderGeometry(.27,.285,.56,32),new THREE.MeshPhysicalMaterial({color:0xc97a15,roughness:.1,clearcoat:.9,envMapIntensity:1.4})); beer.position.y=.32; g.add(beer);
  var foam=new THREE.Mesh(new THREE.CylinderGeometry(.28,.29,.07,32),new THREE.MeshStandardMaterial({color:0xf6f0e0,roughness:.95})); foam.position.y=.63; g.add(foam);
  for(var i=0;i<16;i++){var b=new THREE.Mesh(new THREE.SphereGeometry(.03+Math.random()*.03,10,8),foam.material); var a=Math.random()*6.28,r=Math.random()*.26; b.position.set(Math.cos(a)*r,.66+Math.random()*.04,Math.sin(a)*r); g.add(b);} 
  var bub=bubbles(30,.26,.5); g.add(bub); g.userData.bubbles=[bub];
  var rim2=new THREE.Mesh(new THREE.TorusGeometry(.3,.006,8,40),new THREE.MeshBasicMaterial({color:0xfff0d8,transparent:true,opacity:.5,blending:THREE.AdditiveBlending})); rim2.rotation.x=Math.PI/2; rim2.position.y=.72; g.add(rim2);
  g.add(makeContactShadow(.45,.28)); g.position.y=.02; return g;
}
function fbCoffee(){
  var g=new THREE.Group();
  g.add(lathe([[0,0],[.34,0],[.36,.02],[.34,.04],[.32,.82],[.34,.84],[.34,.88],[.32,.9]],new THREE.MeshStandardMaterial({map:paperTex,roughness:.7}),40));
  var sl=new THREE.Mesh(new THREE.CylinderGeometry(.345,.36,.24,32,1,true),new THREE.MeshStandardMaterial({map:sleeveTex,roughness:.85,side:THREE.DoubleSide})); sl.position.y=.42; g.add(sl);
  var lid=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.05,32),new THREE.MeshPhysicalMaterial({color:0x1a1a1a,roughness:.3,clearcoat:.8})); lid.position.y=.9; g.add(lid);
  var sip=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,8,16),new THREE.MeshPhysicalMaterial({color:0x1a1a1a,roughness:.3,clearcoat:.8})); sip.rotation.x=Math.PI/2; sip.position.set(.14,.93,0); g.add(sip);
  var st=steam(22,.95,.3); st.userData.kind='steam'; g.add(st); g.userData.steams=[st];
  g.add(makeContactShadow(.45,.24)); g.position.y=.02; return g;
}

var modelSources = {}; // key -> {source,size,kind}
function tryLoadModel(key, targetH, baseY, onReady, fallbackFn){
  var glb='assets/models/'+key+'.glb';
  var gltf='assets/models/'+key+'.gltf';
  function useFallback(reason){
    console.warn('menu3d model FALLBACK', key, reason);
    var obj=fallbackFn();
    modelSources[key]={source:'FALLBACK ('+reason+')', kind:'procedural'};
    onReady(obj);
  }
  if(typeof THREE.GLTFLoader==='undefined'){ useFallback('no GLTFLoader'); return; }
  var loader=new THREE.GLTFLoader();
  loader.load(glb, function(g){
    var root=g.scene||g.scenes[0];
    prepModel(root);
    normalizeModel(root, targetH, baseY);
    modelSources[key]={source:glb, kind:'glb'};
    console.info('menu3d model ok', key, glb);
    onReady(root);
  }, undefined, function(){
    loader.load(gltf, function(g){
      var root=g.scene||g.scenes[0];
      prepModel(root);
      normalizeModel(root, targetH, baseY);
      modelSources[key]={source:gltf, kind:'gltf'};
      console.info('menu3d model ok', key, gltf);
      onReady(root);
    }, undefined, function(err2){
      useFallback('not found/error');
    });
  });
}

// BUILD SCENES
var dishKeys=['borscht','mash','salmon','cheesecake','burger']; // matches slides order
var dishFallbacks={borscht:fbBorscht,mash:fbMash,salmon:fbSalmon,cheesecake:fbCheesecake,burger:fbBurger};
var drinkKeys=['coffee','cola','beer']; // matches slides order
var drinkFallbacks={coffee:fbCoffee,cola:fbCola,beer:fbBeer};

var dishes=[null,null,null,null,null];
var drinks=[null,null,null];
var drinksGroup=new THREE.Group(); sceneK.add(drinksGroup);

dishKeys.forEach(function(key, i){
  tryLoadModel(key, 0.55, PLATE_TOP, function(obj){
    obj.visible=true; obj.scale.multiplyScalar(0.001); // will be animated; but normalizeModel set scale - so wrap
    // wrap to preserve normalization
    var wrap=new THREE.Group(); wrap.add(obj);
    // obj already positioned at baseY; but we want wrap at 0
    wrap.position.y=0;
    wrap.visible=true; wrap.scale.setScalar(0.001);
    wrap.userData.key=key;
    // shadow
    var sh=makeContactShadow(0.75,0.30); sh.position.y=PLATE_TOP+0.005; wrap.add(sh);
    dishes[i]=wrap;
    sceneD.add(wrap);
  }, dishFallbacks[key]);
});

drinkKeys.forEach(function(key, i){
  tryLoadModel(key, 0.85, 0.02, function(obj){
    var wrap=new THREE.Group(); wrap.add(obj);
    wrap.position.x=(i-1)*2.6; wrap.position.y=0; wrap.scale.setScalar(1);
    wrap.userData.key=key;
    drinks[i]=wrap; drinksGroup.add(wrap);
  }, drinkFallbacks[key]);
});

// hero burger
var heroBurger=null;
tryLoadModel('burger', 0.55, 0.05, function(obj){
  var wrap=new THREE.Group(); wrap.add(obj); wrap.scale.setScalar(1.05); wrap.userData.key='burger';
  var hps=makeContactShadow(.8,.26); hps.position.y=0.02; wrap.add(hps);
  heroBurger=wrap; if(canvasH&&rH) sceneH.add(wrap);
}, function(){ var w=new THREE.Group(); w.add(fbBurger()); w.position.y=-PLATE_TOP+0.05; return w; });

// beans atmosphere
function beans(sc,n,spread){var bm=new THREE.MeshPhysicalMaterial({color:0x3a2415,roughness:.35,clearcoat:.7});var bg=new THREE.SphereGeometry(.06,14,10);var arr=[];for(var i=0;i<n;i++){var m=new THREE.Mesh(bg,bm);m.scale.set(.62,1,.5);m.position.set((Math.random()-.5)*(spread||8),.8+Math.random()*2.8,-1.5-Math.random()*4);m.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);m.userData.ph=Math.random()*6.28;sc.add(m);arr.push(m);}return arr;}
var beansD=beans(sceneD,12,8); var beansK=beans(sceneK,10,8); var beansH=canvasH?beans(sceneH,8,6):[];

// STATE
var curStep=0, curDrink=0;
function prog(el){var r=el.getBoundingClientRect();var tot=Math.max(1,r.height-window.innerHeight);return Math.max(0,Math.min(1,-r.top/tot));}
function activateSlides(slides,dots,idx){slides.forEach(function(s,i){s.classList.toggle('is-active',i===idx);}); dots.forEach(function(d,i){d.classList.toggle('is-active',i===idx); d.setAttribute('aria-selected', i===idx?'true':'false');});}

function setDishState(p){
  var n=dishKeys.length;
  var raw=p*n;
  var step=Math.min(n-1,Math.floor(raw));
  var local=raw-step;
  curStep=step;
  if(stepLabel) stepLabel.textContent='0'+(step+1)+'/0'+n;
  for(var i=0;i<n;i++){ var d=dishes[i]; if(!d) continue;
    var on=i===step;
    d.visible = on || (i===step-1 && local < 0.15);
    var s2=on?Math.min(1,local/0.28):0;
    var sc=on? (s2<1? (1+1.7*Math.pow(s2-1,3)+0.7*Math.pow(s2-1,2)) : 1) : 0;
    d.scale.setScalar(Math.max(.001,sc));
    d.rotation.y = on ? (local-0.5)*0.5 : 0;
  }
  plate.rotation.y = (p-0.5)*0.6;
  camD.position.set(Math.sin((p-.5)*.8)*1.2,1.75,4.1);
  camD.lookAt(0,.42,0);
  activateSlides(slidesD,dotsD,step);
}

function setDrinkState(p){
  var n=drinkKeys.length;
  var idx=Math.max(0,Math.min(n-1,Math.round(p*(n-1))));
  curDrink=idx;
  drinksGroup.position.x = -(p*(n-1))*2.6;
  for(var i=0;i<n;i++){ var d=drinks[i]; if(!d) continue; var on=i===idx; var ts=on?1.08:.9; d.scale.x+=(ts-d.scale.x)*.12; d.scale.y=d.scale.z=d.scale.x; d.rotation.y=(p*(n-1)-i)*0.25; }
  if(trackK){
    var shift = p * Math.max(0, trackK.scrollWidth - window.innerWidth*0.6);
    trackK.style.transform = 'translateX(' + (-shift) + 'px)';
  }
  camK.position.set(0,1.5,3.9); camK.lookAt(0,.55,0);
  activateSlides(slidesK,dotsK,idx);
}

function gotoDish(p){ if(!secD) return; var r=secD.getBoundingClientRect(); var top=window.scrollY + r.top; var tot=Math.max(1,secD.offsetHeight-window.innerHeight); window.scrollTo({top: top + clamp(p,0,1)*tot, behavior:'auto'}); setDishState(clamp(p,0,1)); }
function gotoDrink(p){ if(!secK) return; var r=secK.getBoundingClientRect(); var top=window.scrollY + r.top; var tot=Math.max(1,secK.offsetHeight-window.innerHeight); window.scrollTo({top: top + clamp(p,0,1)*tot, behavior:'auto'}); setDrinkState(clamp(p,0,1)); }

// dots click
dotsD.forEach(function(btn,i){ btn.addEventListener('click', function(){ gotoDish((i+0.05)/(dishKeys.length)); }); });
dotsK.forEach(function(btn,i){ btn.addEventListener('click', function(){ gotoDrink(i/(drinkKeys.length-1||1)); }); });

window.__zerna3d = {
  version: V,
  gotoDish: gotoDish,
  gotoDrink: gotoDrink,
  debug: function(){ return {version:V, step:curStep, drink:curDrink, dishes:dishKeys.length, drinks:drinkKeys.length, dishVisible:dishes.map(function(d){return !!(d&&d.visible);}), dishScale:dishes.map(function(d){return d?+d.scale.x.toFixed(3):0;}), sources:modelSources}; }
};

// RENDER
var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){
  [{r:rD,cv:canvasD,c:camD},{r:rK,cv:canvasK,c:camK},{r:rH,cv:canvasH,c:camH}].forEach(function(a){
    if(!a.r||!a.cv) return; var w=a.cv.clientWidth||a.cv.parentElement.clientWidth||300; var h=a.cv.clientHeight||a.cv.parentElement.clientHeight||300;
    a.r.setSize(w,h,false); a.c.aspect=w/Math.max(1,h); a.c.updateProjectionMatrix();
  });
}
window.addEventListener('resize', resize);
resize();
// force initial state
setDishState(0); setDrinkState(0); activateSlides(slidesD,dotsD,0); activateSlides(slidesK,dotsK,0);

var t0=performance.now();
function animateSteam(o,t){
  var pts=o.geometry.attributes.position; var y0=o.userData.steam.y0;
  for(var i=0;i<pts.count;i++){ var y=pts.getY(i)+0.004; if(y>y0+.55) y=y0+Math.random()*.05; pts.setY(i,y); pts.setX(i, pts.getX(i) + Math.sin(t*2+i)*0.0015); }
  pts.needsUpdate=true; o.material.opacity=.10+Math.sin(t*1.3)*.04;
}
function animateBubbles(mesh,t){
  var d=mesh, m=new THREE.Matrix4(),pp=new THREE.Vector3(),q=new THREE.Quaternion(),ss=new THREE.Vector3();
  for(var i=0;i<d.count;i++){ d.getMatrixAt(i,m); m.decompose(pp,q,ss); pp.y += 0.006 + (i%3)*0.001; pp.x += Math.sin(t*2+i)*0.0008; if(pp.y> (d.userData.bub.h+.15)){ pp.y=.08+Math.random()*.05; } m.compose(pp,q,ss); d.setMatrixAt(i,m);} d.instanceMatrix.needsUpdate=true;
}
function tick(now){
  var t=(now-t0)*0.001;
  if(secD){ setDishState(prog(secD)); }
  if(secK){ setDrinkState(prog(secK)); }
  if(!reduced){
    [sceneD,sceneK,sceneH].forEach(function(sc){ sc.traverse(function(o){
      if(o.userData && o.userData.steam && o.geometry && o.geometry.attributes && o.geometry.attributes.position) animateSteam(o,t);
      if(o.userData && o.userData.bub && o.isInstancedMesh) animateBubbles(o,t);
      if(o.userData && o.userData.ph!==undefined){ o.position.y += Math.sin(t*.6+o.userData.ph)*0.0012; o.rotation.y += 0.003; }
    }); });
    if(heroBurger){ heroBurger.rotation.y += 0.006; heroBurger.position.y = 0.05 + Math.sin(t*0.9)*0.015; }
  }
  if(rD && canvasD) rD.render(sceneD,camD);
  if(rK && canvasK) rK.render(sceneK,camK);
  if(rH && canvasH) rH.render(sceneH,camH);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
console.info('menu3d ready', V, {dishes:dishes.length, drinks:drinks.length});
})();

