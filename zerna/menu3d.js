(function(){'use strict';
if(!window.THREE){console.error('menu3d: no THREE');return;}
var T=window.THREE;
function srgb(t){if('colorSpace' in t)t.colorSpace=T.SRGBColorSpace;else if('encoding' in t)t.encoding=T.sRGBEncoding;t.needsUpdate=true;return t;}
function ctex(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return srgb(new T.CanvasTexture(c));}
function lathe(p,m,s){return new T.Mesh(new T.LatheGeometry(p.map(function(a){return new T.Vector2(a[0],a[1]);}),s||48),m);}
function jit(g,a,f){var p=g.attributes.position,v=new T.Vector3();for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var n=Math.sin(v.x*f)*Math.cos(v.z*f)*a;p.setX(i,v.x+n);p.setZ(i,v.z+n);}g.computeVertexNormals();return g;}
function noise(w,h,b,s,n){return ctex(w,h,function(g){g.fillStyle=b;g.fillRect(0,0,w,h);for(var i=0;i<n;i++){g.fillStyle=s[i%s.length];g.globalAlpha=.1+Math.random()*.25;g.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*6,2+Math.random()*6);}g.globalAlpha=1;});}
// текстуры
var bunT=noise(256,256,'#c98a3e',['#b0742c','#d99a4a','#a06824','#e0aa58'],700);
var crumbT=noise(256,256,'#6b3a1c',['#4a2610','#8a5028','#5a3016','#7a4420'],900);
var soupT=ctex(256,256,function(g){var gr=g.createRadialGradient(128,128,10,128,128,130);gr.addColorStop(0,'#7a1a12');gr.addColorStop(1,'#4d0f0a');g.fillStyle=gr;g.fillRect(0,0,256,256);g.strokeStyle='rgba(210,130,50,.3)';g.lineWidth=3;for(var i=0;i<7;i++){g.beginPath();g.arc(128+(Math.random()-.5)*60,128+(Math.random()-.5)*60,10+Math.random()*40,0,Math.PI*(1+Math.random()));g.stroke();}});
var fishT=ctex(256,128,function(g){g.fillStyle='#e8763c';g.fillRect(0,0,256,128);g.strokeStyle='rgba(255,240,230,.6)';g.lineWidth=4;for(var i=0;i<8;i++){g.beginPath();g.moveTo(0,i*16+8);g.bezierCurveTo(85,i*16,170,i*16+16,256,i*16+8);g.stroke();}});
var woodT=noise(512,512,'#241812',['#1a110c','#2e2016','#38281c','#150e09'],1400);woodT.wrapS=woodT.wrapT=T.RepeatWrapping;woodT.repeat.set(4,4);
var paperT=noise(256,256,'#e8e2d4',['#d8d2c4','#f0ece0'],500);
var sleeveT=noise(256,128,'#c9a06a',['#b08a54','#d8b078'],400);
// материалы
var porcelain=new T.MeshPhysicalMaterial({color:0xf6f2ea,roughness:.12,clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide});
var goldM=new T.MeshStandardMaterial({color:0xc9a24f,metalness:1,roughness:.22});
var woodM=new T.MeshStandardMaterial({map:woodT,roughness:.4,clearcoat:.35});
var glassM=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.06,transparent:true,opacity:.16,clearcoat:1,clearcoatRoughness:.05,side:T.DoubleSide,depthWrite:false,envMapIntensity:2});
var steamM=function(){return new T.PointsMaterial({color:0xffffff,size:.05,transparent:true,opacity:.13,depthWrite:false});};
function steam(n,y0,sp){var g=new T.BufferGeometry(),a=new Float32Array(n*3);for(var i=0;i<n;i++){a[i*3]=(Math.random()-.5)*sp;a[i*3+1]=y0+Math.random()*.4;a[i*3+2]=(Math.random()-.5)*sp;}g.setAttribute('position',new T.BufferAttribute(a,3));var m=new T.Points(g,steamM());m.userData.steam={y0:y0};return m;}
function bubbles(n,r,h){var g=new T.SphereGeometry(.012,8,6),m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:0,transparent:true,opacity:.5,clearcoat:1});var im=new T.InstancedMesh(g,m,n),d=new T.Object3D();for(var i=0;i<n;i++){d.position.set((Math.random()-.5)*r*1.5,.1+Math.random()*h,(Math.random()-.5)*r*1.5);d.updateMatrix();im.setMatrixAt(i,d.matrix);}im.userData.bub={h:h};return im;}
function leaf(w,h,c){var g=new T.PlaneGeometry(w,h,4,4);var p=g.attributes.position;for(var i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)/w*6)*.01);g.computeVertexNormals();return new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.7,side:T.DoubleSide}));}
// БЛЮДА
function burger(){var g=new T.Group();
 var bb=new T.Mesh(new T.CylinderGeometry(.42,.44,.1,32),new T.MeshStandardMaterial({map:bunT,roughness:.6}));bb.position.y=.05;bb.castShadow=true;g.add(bb);
 var pt=new T.Mesh(jit(new T.CylinderGeometry(.4,.42,.11,32),.015,14),new T.MeshStandardMaterial({map:crumbT,bumpMap:crumbT,bumpScale:.02,color:0x5a3018,roughness:.65}));pt.position.y=.15;pt.castShadow=true;g.add(pt);
 var ch=new T.Mesh(new T.BoxGeometry(.6,.02,.6),new T.MeshPhysicalMaterial({color:0xe8a020,roughness:.3,clearcoat:.7}));ch.position.y=.21;ch.rotation.y=Math.PI/4;g.add(ch);
 var lt=jit(new T.CylinderGeometry(.44,.46,.04,32),.02,18);var lm=new T.Mesh(lt,new T.MeshStandardMaterial({color:0x6f9c34,roughness:.7}));lm.position.y=.25;g.add(lm);
 var tm=new T.Mesh(new T.CylinderGeometry(.32,.34,.03,28),new T.MeshPhysicalMaterial({color:0xb0342a,roughness:.25,clearcoat:.8}));tm.position.y=.29;g.add(tm);
 var bt=new T.Mesh(new T.SphereGeometry(.44,32,20,0,6.283,0,Math.PI/2),new T.MeshStandardMaterial({map:bunT,roughness:.5,clearcoat:.25}));bt.scale.y=.55;bt.position.y=.32;bt.castShadow=true;g.add(bt);
 for(var i=0;i<18;i++){var s=new T.Mesh(new T.SphereGeometry(.012,6,5),new T.MeshStandardMaterial({color:0xf0e2c0,roughness:.6}));var a=Math.random()*6.28,r=Math.random()*.36;s.position.set(Math.cos(a)*r,.32+Math.sqrt(Math.max(0,.19-r*r))*.55,Math.sin(a)*r);s.scale.y=.5;g.add(s);}
 g.add(steam(14,.6,.35));return g;}
function borscht(){var g=new T.Group();
 g.add(lathe([[0,0],[.5,0],[.55,.02],[.52,.05],[.2,.06],[.18,.08],[.22,.09],[.58,.09],[.62,.12],[.58,.15],[.7,.15],[.72,.18],[.68,.2],[.55,.17],[.15,.1]],new T.MeshPhysicalMaterial({color:0x241a14,roughness:.35,clearcoat:.5}),48));
 var sp=new T.Mesh(new T.CircleGeometry(.52,48),new T.MeshPhysicalMaterial({map:soupT,roughness:.12,clearcoat:1,envMapIntensity:1.4}));sp.rotation.x=-Math.PI/2;sp.position.y=.155;g.add(sp);
 var vc=[0x8b1a1a,0xd4a574,0xe8763c];for(var i=0;i<12;i++){var s=.026+Math.random()*.03;var m=new T.Mesh(Math.random()>.5?new T.BoxGeometry(s,s*.6,s*.8):new T.SphereGeometry(s,8,6),new T.MeshStandardMaterial({color:vc[i%3],roughness:.55}));var a=Math.random()*6.28,r=Math.random()*.4;m.position.set(Math.cos(a)*r,.165,Math.sin(a)*r);m.castShadow=true;g.add(m);}
 var sm=new T.Mesh(new T.SphereGeometry(.09,16,12),new T.MeshPhysicalMaterial({color:0xf4efe4,roughness:.45,clearcoat:.5}));sm.scale.set(1,.4,1);sm.position.y=.185;g.add(sm);
 for(i=0;i<8;i++){var h=new T.Mesh(new T.CylinderGeometry(.004,.004,.06,4),new T.MeshStandardMaterial({color:0x4a7c2e,roughness:.8}));a=Math.random()*6.28;r=.12+Math.random()*.28;h.position.set(Math.cos(a)*r,.2,Math.sin(a)*r);h.rotation.set((Math.random()-.5)*.9,Math.random()*3,(Math.random()-.5)*.9);g.add(h);}
 g.add(steam(24,.24,.5));return g;}
function mash(){var g=new T.Group();
 var pg=new T.SphereGeometry(.4,40,28);var p=pg.attributes.position,v=new T.Vector3();
 for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var ang=Math.atan2(v.z,v.x);var rg=Math.sin(ang*9)*.02;var L=Math.sqrt(v.x*v.x+v.z*v.z)||1;v.setX(i,v.x+v.x/L*rg);v.setZ(i,v.z+v.z/L*rg);v.setY(i,v.y*.55);}
 pg.computeVertexNormals();
 var ms=new T.Mesh(pg,new T.MeshPhysicalMaterial({color:0xf0e2c0,roughness:.55,clearcoat:.3}));ms.position.set(-.2,.1,0);ms.castShadow=true;g.add(ms);
 var bt=new T.Mesh(new T.CircleGeometry(.1,24),new T.MeshPhysicalMaterial({color:0xf2cf5e,roughness:.25,clearcoat:.8,emissive:0xf2cf5e,emissiveIntensity:.08}));bt.rotation.x=-Math.PI/2;bt.position.set(-.2,.23,0);g.add(bt);
 var ct=new T.Mesh(jit(new T.CylinderGeometry(.3,.32,.12,32),.02,12),new T.MeshStandardMaterial({map:crumbT,bumpMap:crumbT,bumpScale:.02,roughness:.6}));ct.position.set(.26,.09,.08);ct.rotation.y=.4;ct.castShadow=true;g.add(ct);
 var gr=new T.Mesh(new T.TorusGeometry(.48,.018,8,40),new T.MeshPhysicalMaterial({color:0x6b3a1c,roughness:.2,clearcoat:1,transparent:true,opacity:.9}));gr.rotation.x=Math.PI/2;gr.scale.y=.6;gr.position.y=.02;g.add(gr);
 g.add(steam(18,.26,.4));return g;}
function salmon(){var g=new T.Group();
 var fm=new T.MeshPhysicalMaterial({map:fishT,roughness:.18,clearcoat:.8,envMapIntensity:1.5});
 for(var i=0;i<3;i++){var sl=new T.Mesh(jit(new T.BoxGeometry(.46,.05,.16),.008,20),fm);var a=(i-1)*.3;sl.position.set(Math.sin(a)*.14,.05+i*.05,Math.cos(a)*.1-.12);sl.rotation.y=a;sl.castShadow=true;g.add(sl);
  var sk=new T.Mesh(new T.BoxGeometry(.46,.012,.16),new T.MeshStandardMaterial({color:0x5a6a72,roughness:.4,metalness:.3}));sk.position.copy(sl.position);sk.position.y-=.03;sk.rotation.copy(sl.rotation);g.add(sk);}
 var lm=new T.Mesh(new T.CylinderGeometry(.12,.12,.02,20,1,false,0,Math.PI),new T.MeshPhysicalMaterial({color:0xf2e07a,roughness:.3,transparent:true,opacity:.92,clearcoat:.6}));lm.position.set(.34,.1,.22);lm.rotation.set(Math.PI/2,0,.6);g.add(lm);
 for(i=0;i<5;i++){var lf=leaf(.09,.12,0x5a7c3e);lf.position.set((Math.random()-.5)*.5,.05,(Math.random()-.5)*.4);lf.rotation.set(-Math.PI/2+(Math.random()-.5)*.6,Math.random()*3,0);g.add(lf);}
 return g;}
function cheese(){var g=new T.Group();
 var cr=new T.Mesh(new T.CylinderGeometry(.5,.5,.05,32,1,false,0,1.25),new T.MeshStandardMaterial({map:crumbT,color:0xb98a52,roughness:.85}));cr.position.y=.03;cr.castShadow=true;g.add(cr);
 var fi=new T.Mesh(new T.CylinderGeometry(.5,.5,.16,32,1,false,0,1.25),new T.MeshPhysicalMaterial({color:0xf6efdd,roughness:.4,clearcoat:.35}));fi.position.y=.13;fi.castShadow=true;g.add(fi);
 var cm=new T.MeshPhysicalMaterial({color:0x8e1f3a,roughness:.12,clearcoat:1});
 for(var i=0;i<3;i++){var d=new T.Mesh(new T.SphereGeometry(.035,12,8),cm);d.scale.set(1,.35,1.2);d.position.set(Math.cos(i)*.2,.22,Math.sin(i)*.2);g.add(d);}
 var bm=new T.MeshPhysicalMaterial({color:0x2a2440,roughness:.5,clearcoat:.5});
 for(i=0;i<4;i++){var b=new T.Mesh(new T.SphereGeometry(.028,12,8),bm);b.position.set((Math.random()-.5)*.5,.23,(Math.random()-.5)*.4);b.castShadow=true;g.add(b);}
 return g;}
// НАПИТКИ
function cola(){var g=new T.Group();
 g.add(lathe([[0,0],[.3,0],[.32,.02],[.3,.04],[.28,.6],[.3,.62],[.3,.66],[.28,.68],[.26,.7]],glassM,40));
 var l=new T.Mesh(new T.CylinderGeometry(.255,.275,.48,32),new T.MeshPhysicalMaterial({color:0x24100a,roughness:.08,clearcoat:1,envMapIntensity:1.3}));l.position.y=.3;g.add(l);
 var mn=new T.Mesh(new T.CircleGeometry(.255,32),new T.MeshPhysicalMaterial({color:0x3a1c10,roughness:.15,clearcoat:1}));mn.rotation.x=-Math.PI/2;mn.position.y=.54;g.add(mn);
 for(var i=0;i<3;i++){var ic=new T.Mesh(new T.BoxGeometry(.1,.1,.1),new T.MeshPhysicalMaterial({color:0xffffff,roughness:.05,transparent:true,opacity:.35,clearcoat:1}));ic.position.set((Math.random()-.5)*.2,.52+Math.random()*.05,(Math.random()-.5)*.2);ic.rotation.set(Math.random(),Math.random(),Math.random());g.add(ic);}
 g.add(bubbles(30,.24,.4));
 var lm=new T.Mesh(new T.CylinderGeometry(.1,.1,.02,18,1,false,0,Math.PI),new T.MeshPhysicalMaterial({color:0x6f9c34,roughness:.35,clearcoat:.6}));lm.position.set(.26,.6,0);lm.rotation.set(Math.PI/2,0,1.2);g.add(lm);
 return g;}
function beer(){var g=new T.Group();
 g.add(lathe([[0,0],[.3,0],[.32,.02],[.3,.04],[.29,.66],[.31,.68],[.31,.72],[.29,.74]],glassM,40));
 var hd=new T.Mesh(new T.TorusGeometry(.14,.028,8,20,Math.PI),glassM);hd.position.set(.31,.38,0);hd.rotation.y=Math.PI/2;hd.rotation.z=-Math.PI/2;g.add(hd);
 var b=new T.Mesh(new T.CylinderGeometry(.27,.285,.54,32),new T.MeshPhysicalMaterial({color:0xc97a15,roughness:.1,clearcoat:.9,envMapIntensity:1.4}));b.position.y=.31;g.add(b);
 var fm=new T.MeshStandardMaterial({color:0xf6f0e0,roughness:.95});
 var f=new T.Mesh(new T.CylinderGeometry(.28,.29,.06,32),fm);f.position.y=.62;g.add(f);
 for(var i=0;i<14;i++){var s=new T.Mesh(new T.SphereGeometry(.03+Math.random()*.025,10,8),fm);var a=Math.random()*6.28,r=Math.random()*.25;s.position.set(Math.cos(a)*r,.65+Math.random()*.03,Math.sin(a)*r);g.add(s);}
 g.add(bubbles(26,.26,.45));return g;}
function coffee(){var g=new T.Group();
 g.add(lathe([[0,0],[.34,0],[.36,.02],[.34,.04],[.32,.8],[.34,.82],[.34,.86],[.32,.88]],new T.MeshStandardMaterial({map:paperT,roughness:.7}),40));
 var sl=new T.Mesh(new T.CylinderGeometry(.345,.36,.24,32,1,true),new T.MeshStandardMaterial({map:sleeveT,roughness:.85,side:T.DoubleSide}));sl.position.y=.42;g.add(sl);
 var ld=new T.Mesh(new T.CylinderGeometry(.35,.35,.05,32),new T.MeshPhysicalMaterial({color:0x1a1a1a,roughness:.3,clearcoat:.8}));ld.position.y=.88;g.add(ld);
 g.add(steam(20,.95,.3));return g;}
// СЦЕНЫ
function mkScene(cv){var r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;if('outputEncoding' in r&&T.sRGBEncoding)r.outputEncoding=T.sRGBEncoding;if('toneMapping' in r&&T.ACESFilmicToneMapping)r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.06;
 var s=new T.Scene(),c=new T.PerspectiveCamera(30,1,.1,60);
 function fc(c1,c2,sx,sy){return ctex(64,64,function(g){var gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,64,64);var rg=g.createRadialGradient(64*sx,64*sy,2,64*sx,64*sy,30);rg.addColorStop(0,'rgba(255,214,160,.4)');rg.addColorStop(1,'rgba(255,214,160,0)');g.fillStyle=rg;g.fillRect(0,0,64,64);});}
 var cube=new T.CubeTexture([fc('#4a3a24','#140f0a',.3,.3),fc('#5a4630','#100c08',.7,.3),fc('#6b543a','#241c14',.5,.8),fc('#140f0b','#050403',.5,.2),fc('#35291c','#0a0908',.35,.35),fc('#1a1510','#050403',.6,.35)]);cube.needsUpdate=true;s.environment=cube;
 s.add(new T.AmbientLight(0x2a2018,.4));s.add(new T.HemisphereLight(0xdfe8dc,0x140f0a,.35));
 var k=new T.DirectionalLight(0xffe2b8,1.6);k.position.set(4,6,5);k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.camera.left=-6;k.shadow.camera.right=6;k.shadow.camera.top=6;k.shadow.camera.bottom=-6;k.shadow.bias=-.0004;s.add(k);
 var rm=new T.DirectionalLight(0x9fd0c0,.4);rm.position.set(-5,3,-4);s.add(rm);
 var tb=new T.Mesh(new T.CylinderGeometry(7,7,.12,64),woodM);tb.position.y=-.06;tb.receiveShadow=true;s.add(tb);
 return {r:r,s:s,c:c};}
var cvD=document.getElementById('menu3d-canvas'),cvK=document.getElementById('drinks3d-canvas');
var D=mkScene(cvD),K=mkScene(cvK);
// тарелка
var plate=new T.Group();
plate.add(lathe([[0,0],[.55,0],[.6,.015],[.56,.045],[.18,.055],[.17,.075],[.22,.085],[1.15,.085],[1.2,.11],[1.16,.135],[1.28,.135],[1.28,.155],[1.24,.17],[1.12,.145],[.18,.1]],porcelain,64));
var ring=new T.Mesh(new T.TorusGeometry(1.22,.006,8,96),goldM);ring.rotation.x=Math.PI/2;ring.position.y=.15;plate.add(ring);
D.s.add(plate);
var PT=.17;
function fit(o,h){var b=new T.Box3().setFromObject(o);var s=b.getSize(new T.Vector3());var k=h/(s.y||1);o.scale.setScalar(k);return o;}
var dishes=[burger(),borscht(),mash(),salmon(),cheese()].map(function(d,i){fit(d,.5);d.traverse(function(o){if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});if(d.children.length<2)d.add(new T.Mesh(new T.SphereGeometry(.25,16,12),new T.MeshStandardMaterial({color:0x8a5028,roughness:.6})));d.position.y=PT;d.visible=false;d.scale.setScalar(d.scale.x*.001);D.s.add(d);return d;});
var drinksG=new T.Group();
var drinks=[cola(),beer(),coffee()].map(function(d,i){fit(d,.8);d.traverse(function(o){if(o.isMesh){o.castShadow=true;}});if(d.children.length<2)d.add(new T.Mesh(new T.CylinderGeometry(.25,.27,.5,24),new T.MeshStandardMaterial({color:0x6b3a1c,roughness:.5})));d.position.set((i-1)*2.4,.02,0);drinksG.add(d);return d;});
K.s.add(drinksG);
function beans(sc,n){var bm=new T.MeshPhysicalMaterial({color:0x3a2415,roughness:.35,clearcoat:.7});for(var i=0;i<n;i++){var m=new T.Mesh(new T.SphereGeometry(.06,14,10),bm);m.scale.set(.62,1,.5);m.position.set((Math.random()-.5)*8,1+Math.random()*2.5,-2-Math.random()*4);m.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);m.userData.ph=Math.random()*6.28;sc.add(m);}}
beans(D.s,10);beans(K.s,8);
// скролл
var secD=document.getElementById('menu3d'),secK=document.getElementById('drinks3d');
var slidesD=[].slice.call(document.querySelectorAll('.m3-slide')),dotsD=[].slice.call(document.querySelectorAll('.m3-dots i')),slidesK=[].slice.call(document.querySelectorAll('.d3-slide'));
var STEPS=5,cur=-1;
function prog(el){if(!el)return 0;var r=el.getBoundingClientRect();return Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-innerHeight)));}
function resize(){[[D,cvD],[K,cvK]].forEach(function(a){var w=a[1].clientWidth||1,h=a[1].clientHeight||1;a[0].r.setSize(w,h,false);a[0].c.aspect=w/h;a[0].c.updateProjectionMatrix();});}
addEventListener('resize',resize);resize();
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now();
function frameActive(){var i=Math.max(0,Math.min(2,Math.round(prog(secK)*2)));var o=drinks[i];var b=new T.Box3().setFromObject(o);var sp=b.getBoundingSphere(new T.Sphere());var dist=sp.radius/Math.sin(T.MathUtils.degToRad(K.c.fov/2))*1.3;var tgt=new T.Vector3(sp.center.x*.4,sp.center.y+sp.radius*.4,sp.center.z+dist);K.c.position.lerp(tgt,.08);K.c.lookAt(sp.center);}
function tick(now){var t=(now-t0)*.001;
 if(secD){var p=prog(secD),f=p*STEPS,st=Math.min(STEPS-1,Math.floor(f)),loc=f-st;
  if(st!==cur){cur=st;slidesD.forEach(function(s,i){s.classList.toggle('is-active',i===st);});dotsD.forEach(function(d,i){d.classList.toggle('on',i===st);});}
  dishes.forEach(function(d,i){var on=i===st;var target=on?d.userData.full||d.scale.x:0;if(!d.userData.full)d.userData.full=d.scale.x/.001>1?d.scale.x:1;
   var s=on?Math.min(1,loc/.3):0;var sc=on?(s<1?(1+1.7*Math.pow(s-1,3)+.7*Math.pow(s-1,2)):1):0;
   d.visible=sc>.01;d.scale.setScalar(Math.max(.001,(d.userData.full||1)*sc));d.rotation.y=on?(loc-.5)*.5:0;});
  plate.rotation.y=(p-.5)*.6;D.c.position.set(Math.sin((p-.5)*.8)*1.1,1.7,3.8);D.c.lookAt(0,.42,0);}
 if(secK){drinksG.position.x=-prog(secK)*4.8;var act=Math.round(prog(secK)*2);slidesK.forEach(function(s,i){s.classList.toggle('is-active',i===act);});frameActive();}
 [D,K].forEach(function(S){S.s.traverse(function(o){
  if(o.userData&&o.userData.steam&&!reduced){var p2=o.geometry.attributes.position;for(var i=0;i<p2.count;i++){var y=p2.getY(i)+.004;if(y>o.userData.steam.y0+.5)y=o.userData.steam.y0;p2.setY(i,y);}p2.needsUpdate=true;o.material.opacity=.1+Math.sin(t*1.3)*.04;}
  if(o.userData&&o.userData.bub&&!reduced){var m=new T.Matrix4(),pp=new T.Vector3(),q=new T.Quaternion(),ss=new T.Vector3();for(var i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(pp,q,ss);pp.y+=.006;if(pp.y>o.userData.bub.h+.15)pp.y=.1;m.compose(pp,q,ss);o.setMatrixAt(i,m);}o.instanceMatrix.needsUpdate=true;}
  if(o.userData&&o.userData.ph!==undefined&&!reduced){o.position.y+=Math.sin(t*.6+o.userData.ph)*.0012;o.rotation.y+=.003;}});});
 D.r.render(D.s,D.c);K.r.render(K.s,K.c);requestAnimationFrame(tick);}
requestAnimationFrame(tick);
console.info('menu3d v9 procedural: dishes='+dishes.length+' drinks='+drinks.length);
})();
