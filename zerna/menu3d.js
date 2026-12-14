(function(){'use strict';
if(!window.THREE){console.error('menu3d: no THREE');return;}
var T=window.THREE;
var V='zerna-menu-M10-milkshakes';
function srgb(t){if('colorSpace' in t)t.colorSpace=T.SRGBColorSpace;else if('encoding' in t)t.encoding=T.sRGBEncoding;t.needsUpdate=true;return t;}
function ctex(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return srgb(new T.CanvasTexture(c));}
function lathe(p,m,s){return new T.Mesh(new T.LatheGeometry(p.map(function(a){return new T.Vector2(a[0],a[1]);}),s||48),m);}
function jit(g,a,f){var p=g.attributes.position,v=new T.Vector3();for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var n=Math.sin(v.x*f)*Math.cos(v.z*f)*a;p.setX(i,v.x+n);p.setZ(i,v.z+n);}g.computeVertexNormals();return g;}
function noise(w,h,b,s,n){return ctex(w,h,function(g){g.fillStyle=b;g.fillRect(0,0,w,h);for(var i=0;i<n;i++){g.fillStyle=s[i%s.length];g.globalAlpha=.1+Math.random()*.25;g.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*6,2+Math.random()*6);}g.globalAlpha=1;});}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}

// textures
var bunT=noise(256,256,'#c98a3e',['#b0742c','#d99a4a','#a06824','#e0aa58'],700);
var crumbT=noise(256,256,'#6b3a1c',['#4a2610','#8a5028','#5a3016','#7a4420'],900);
var soupT=ctex(256,256,function(g){var gr=g.createRadialGradient(128,128,10,128,128,130);gr.addColorStop(0,'#7a1a12');gr.addColorStop(1,'#4d0f0a');g.fillStyle=gr;g.fillRect(0,0,256,256);g.strokeStyle='rgba(210,130,50,.3)';g.lineWidth=3;for(var i=0;i<7;i++){g.beginPath();g.arc(128+(Math.random()-.5)*60,128+(Math.random()-.5)*60,10+Math.random()*40,0,Math.PI*(1+Math.random()));g.stroke();}});
var fishT=ctex(256,128,function(g){g.fillStyle='#e8763c';g.fillRect(0,0,256,128);g.strokeStyle='rgba(255,240,230,.6)';g.lineWidth=4;for(var i=0;i<8;i++){g.beginPath();g.moveTo(0,i*16+8);g.bezierCurveTo(85,i*16,170,i*16+16,256,i*16+8);g.stroke();}});
var woodT=noise(512,512,'#241812',['#1a110c','#2e2016','#38281c','#150e09'],1400);woodT.wrapS=woodT.wrapT=T.RepeatWrapping;woodT.repeat.set(4,4);
var paperT=noise(256,256,'#e8e2d4',['#d8d2c4','#f0ece0'],500);
var sleeveT=noise(256,128,'#c9a06a',['#b08a54','#d8b078'],400);

// materials
var porcelain=new T.MeshPhysicalMaterial({color:0xf6f2ea,roughness:.12,clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide});
var goldM=new T.MeshStandardMaterial({color:0xc9a24f,metalness:1,roughness:.22});
var woodM=new T.MeshStandardMaterial({map:woodT,roughness:.4,clearcoat:.35});
var glassM=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.06,transparent:true,opacity:.16,clearcoat:1,clearcoatRoughness:.05,side:T.DoubleSide,depthWrite:false,envMapIntensity:2});

function steam(n,y0,sp){var g=new T.BufferGeometry(),a=new Float32Array(n*3);for(var i=0;i<n;i++){a[i*3]=(Math.random()-.5)*sp;a[i*3+1]=y0+Math.random()*.4;a[i*3+2]=(Math.random()-.5)*sp;}g.setAttribute('position',new T.BufferAttribute(a,3));var m=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:.05,transparent:true,opacity:.13,depthWrite:false}));m.userData.steam={y0:y0};return m;}
function bubbles(n,r,h){var g=new T.SphereGeometry(.012,8,6),m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:0,transparent:true,opacity:.5,clearcoat:1});var im=new T.InstancedMesh(g,m,n),d=new T.Object3D();for(var i=0;i<n;i++){d.position.set((Math.random()-.5)*r*1.5,.1+Math.random()*h,(Math.random()-.5)*r*1.5);d.updateMatrix();im.setMatrixAt(i,d.matrix);}im.userData.bub={h:h};return im;}
function leaf(w,h,c){var g=new T.PlaneGeometry(w,h,4,4);var p=g.attributes.position;for(var i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)/w*6)*.01);g.computeVertexNormals();return new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.7,side:T.DoubleSide}));}

// PROCEDURAL DISH FALLBACKS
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
 for(var i2=0;i2<8;i2++){var h2=new T.Mesh(new T.CylinderGeometry(.004,.004,.06,4),new T.MeshStandardMaterial({color:0x4a7c2e,roughness:.8}));var a2=Math.random()*6.28,rr=.12+Math.random()*.28;h2.position.set(Math.cos(a2)*rr,.2,Math.sin(a2)*rr);h2.rotation.set((Math.random()-.5)*.9,Math.random()*3,(Math.random()-.5)*.9);g.add(h2);} 
 g.add(steam(24,.24,.5));return g;}
function mash(){var g=new T.Group();
 var pg=new T.SphereGeometry(.4,40,28);var p=pg.attributes.position,v=new T.Vector3();
 for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var ang=Math.atan2(v.z,v.x);var rg=Math.sin(ang*9)*.02;var L=Math.sqrt(v.x*v.x+v.z*v.z)||1;v.setX(i,v.x+v.x/L*rg);v.setZ(i,v.z+v.z/L*rg);v.setY(i,v.y*.55);} pg.computeVertexNormals();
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
 for(var i2=0;i2<5;i2++){var lf=leaf(.09,.12,0x5a7c3e);lf.position.set((Math.random()-.5)*.5,.05,(Math.random()-.5)*.4);lf.rotation.set(-Math.PI/2+(Math.random()-.5)*.6,Math.random()*3,0);g.add(lf);} 
 return g;}
function cheese(){var g=new T.Group();
 var cr=new T.Mesh(new T.CylinderGeometry(.5,.5,.05,32,1,false,0,1.25),new T.MeshStandardMaterial({map:crumbT,color:0xb98a52,roughness:.85}));cr.position.y=.03;cr.castShadow=true;g.add(cr);
 var fi=new T.Mesh(new T.CylinderGeometry(.5,.5,.16,32,1,false,0,1.25),new T.MeshPhysicalMaterial({color:0xf6efdd,roughness:.4,clearcoat:.35}));fi.position.y=.13;fi.castShadow=true;g.add(fi);
 var cm=new T.MeshPhysicalMaterial({color:0x8e1f3a,roughness:.12,clearcoat:1});
 for(var i=0;i<3;i++){var d=new T.Mesh(new T.SphereGeometry(.035,12,8),cm);d.scale.set(1,.35,1.2);d.position.set(Math.cos(i)*.2,.22,Math.sin(i)*.2);g.add(d);} 
 var bm=new T.MeshPhysicalMaterial({color:0x2a2440,roughness:.5,clearcoat:.5});
 for(var i2=0;i2<4;i2++){var b2=new T.Mesh(new T.SphereGeometry(.028,12,8),bm);b2.position.set((Math.random()-.5)*.5,.23,(Math.random()-.5)*.4);b2.castShadow=true;g.add(b2);} 
 return g;}

// MILKSHAKES
var FL=[
 {word:'MANGO',ru:'Манго Глоу',desc:'Манговый шейк, сливочная спираль, соус манго и кубики плода.',price:'290 ₽',bg:0xE8920A,shake:0xFFB43C,cream:0xFFF4E0,sauce:0xFF8C1A,top:'mango'},
 {word:'SILK',ru:'Фисташка Шёлк',desc:'Фисташковый крем, воздушные сливки, дроблёная фисташка.',price:'310 ₽',bg:0x6E8A12,shake:0xB9CC5A,cream:0xF2F7D8,sauce:0x8FA832,top:'pistachio'},
 {word:'CRUSH',ru:'Клубника Краш',desc:'Клубничный шейк, печенье, соус и свежая ягода.',price:'320 ₽',bg:0xC2417E,shake:0xF2A0B4,cream:0xFFF0F2,sauce:0xE0244A,top:'berry'}
];

function milkshake(f){
 var g=new T.Group();
 // стекло-флюте с ребрами
 var gp=[[0,0],[.16,0],[.17,.02],[.15,.04],[.12,.10],[.11,.18],[.13,.30],[.17,.45],[.20,.60],[.21,.75],[.215,.88],[.22,1.0],[.21,1.02]];
 g.add(lathe(gp,glassM,48));
 // коктейль ЗАПОЛНЯЕТ бокал до 92%
 var lt=ctex(128,256,function(c){var gr=c.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#'+f.shake.toString(16).padStart(6,'0'));gr.addColorStop(1,'#'+new T.Color(f.shake).multiplyScalar(.8).getHexString());c.fillStyle=gr;c.fillRect(0,0,128,256);c.strokeStyle='rgba(255,250,240,.35)';c.lineWidth=10;for(var i=0;i<5;i++){c.beginPath();c.moveTo(-20,i*60);c.bezierCurveTo(40,i*60+20,80,i*60-20,140,i*60+10);c.stroke();}for(i=0;i<8;i++){c.fillStyle='rgba(0,0,0,.06)';c.fillRect(i*16,0,4,256);}});
 var lp=[[0,.06],[.10,.08],[.09,.16],[.11,.30],[.15,.45],[.18,.60],[.19,.75],[.195,.88],[.19,.92]];
 var liq=new T.Mesh(new T.LatheGeometry(lp.map(function(a){return new T.Vector2(a[0],a[1]);}),48),new T.MeshPhysicalMaterial({map:lt,roughness:.22,clearcoat:.7,envMapIntensity:1.3}));
 g.add(liq);
 var men=new T.Mesh(new T.CircleGeometry(.19,40),new T.MeshPhysicalMaterial({color:f.cream,roughness:.35,clearcoat:.5}));men.rotation.x=-Math.PI/2;men.position.y=.92;g.add(men);
 // сливки: 4 убывающих кольца + пик
 var cr=new T.MeshStandardMaterial({color:f.cream,roughness:.38,clearcoat:.2});
 [[.17,1.00],[.135,1.11],[.10,1.21],[.06,1.30]].forEach(function(r,i){var m=new T.Mesh(new T.SphereGeometry(r[0],24,16),cr);m.scale.y=.55;m.position.y=r[1];m.rotation.y=i*.7;m.castShadow=true;g.add(m);});
 var pk=new T.Mesh(new T.ConeGeometry(.05,.16,16),cr);pk.position.y=1.42;pk.castShadow=true;g.add(pk);
 // соус по сливкам + 2 подтёка по стеклу
 var sp=[];for(var i=0;i<=40;i++){var t=i/40,a=t*Math.PI*4,rr=.16*(1-t*.8);sp.push(new T.Vector3(Math.cos(a)*rr,1.0+t*.4,Math.sin(a)*rr));}
 g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(sp),60,.014,6),new T.MeshPhysicalMaterial({color:f.sauce,roughness:.12,clearcoat:1})));
 for(var i=0;i<2;i++){var drc=new T.CatmullRomCurve3([new T.Vector3(.16-i*.08,.98,.12),new T.Vector3(.18-i*.08,.86,.14),new T.Vector3(.19-i*.08,.72,.15)]);g.add(new T.Mesh(new T.TubeGeometry(drc,20,.012,6),new T.MeshPhysicalMaterial({color:f.sauce,roughness:.12,clearcoat:1})));}
 // топпинги
 if(f.top==='mango')for(var i=0;i<6;i++){var c=new T.Mesh(new T.BoxGeometry(.055,.055,.055),new T.MeshStandardMaterial({color:0xFFB43C,roughness:.35,clearcoat:.4}));c.position.set((Math.random()-.5)*.16,1.12+Math.random()*.22,(Math.random()-.5)*.16);c.rotation.set(Math.random(),Math.random(),Math.random());g.add(c);}
 if(f.top==='pistachio')for(var i=0;i<12;i++){var pp2=new T.Mesh(new T.SphereGeometry(.018,8,6),new T.MeshStandardMaterial({color:0x8FA832,roughness:.6}));pp2.position.set((Math.random()-.5)*.2,1.08+Math.random()*.3,(Math.random()-.5)*.2);g.add(pp2);}
 if(f.top==='berry'){var bb=new T.Mesh(new T.SphereGeometry(.07,16,12),new T.MeshPhysicalMaterial({color:0xD92637,roughness:.25,clearcoat:.9}));bb.scale.set(1,.9,1);bb.position.set(.05,1.4,0);g.add(bb);var lf=leaf(.06,.05,0x3E7A2A);lf.position.set(.05,1.48,0);g.add(lf);for(var i=0;i<6;i++){var cb=new T.Mesh(new T.BoxGeometry(.03,.02,.03),new T.MeshStandardMaterial({color:0x8a5a2a,roughness:.85}));cb.position.set((Math.random()-.5)*.2,1.1+Math.random()*.25,(Math.random()-.5)*.2);g.add(cb);}}
 // всплеск-корона
 var cg=new T.CylinderGeometry(.24,.26,.14,64,3,true);var cp=cg.attributes.position;
 for(var i=0;i<cp.count;i++){var x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i);var th=Math.atan2(z,x);var w=Math.abs(Math.sin(th*6));var top=y>.04;cp.setX(i,x*(1+.10*w*(top?1:.3)));cp.setZ(i,z*(1+.10*w*(top?1:.3)));cp.setY(i,y+(top?.10*w:0));}
 cg.computeVertexNormals();
 var splash=new T.Mesh(cg,new T.MeshPhysicalMaterial({color:f.shake,roughness:.28,clearcoat:.6,side:T.DoubleSide}));splash.position.y=.05;splash.castShadow=true;g.add(splash);
 for(var i=0;i<5;i++){var d=new T.Mesh(new T.SphereGeometry(.02+Math.random()*.02,10,8),new T.MeshPhysicalMaterial({color:f.shake,roughness:.25,clearcoat:.7}));var a2=Math.random()*6.28;d.position.set(Math.cos(a2)*.3,.2+Math.random()*.15,Math.sin(a2)*.3);g.add(d);}
 // плавающие кусочки
 for(var i=0;i<4;i++){var fb=new T.Mesh(new T.BoxGeometry(.05,.05,.05),new T.MeshStandardMaterial({color:f.top==='berry'?0xD9263C:(f.top==='mango'?0xFFB43C:0x8FA832),roughness:.4}));fb.position.set((Math.random()-.5)*1.3,.6+Math.random()*.7,(Math.random()-.5)*.5);fb.rotation.set(Math.random(),Math.random(),Math.random());fb.userData.floatY=fb.position.y;fb.userData.floatPh=Math.random()*6.28;g.add(fb);}
 // купол-постамент
 var dome=new T.Mesh(new T.SphereGeometry(.2,24,16,0,6.283,0,Math.PI/2),glassM);dome.position.y=-.01;g.add(dome);
 g.traverse(function(o){if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 return g;
}
// SCENE HELPERS
function mkRenderer(cv){if(!cv) return null; var r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true}); r.setPixelRatio(Math.min(devicePixelRatio||1,2)); r.shadowMap.enabled=true; r.shadowMap.type=T.PCFSoftShadowMap; if('outputColorSpace' in r) r.outputColorSpace=T.SRGBColorSpace; else if('outputEncoding' in r) r.outputEncoding=T.sRGBEncoding; if('toneMapping' in r&&T.ACESFilmicToneMapping) r.toneMapping=T.ACESFilmicToneMapping; r.toneMappingExposure=1.06; r.setClearColor(0x000000,0); return r;}
function makeEnv(scene){ function fc(c1,c2,sx,sy){return ctex(64,64,function(g){var gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,64,64);var rg=g.createRadialGradient(64*sx,64*sy,2,64*sx,64*sy,30);rg.addColorStop(0,'rgba(255,214,160,.4)');rg.addColorStop(1,'rgba(255,214,160,0)');g.fillStyle=rg;g.fillRect(0,0,64,64);});}
 var cube=new T.CubeTexture([fc('#4a3a24','#140f0a',.3,.3),fc('#5a4630','#100c08',.7,.3),fc('#6b543a','#241c14',.5,.8),fc('#140f0b','#050403',.5,.2),fc('#35291c','#0a0908',.35,.35),fc('#1a1510','#050403',.6,.35)]); cube.needsUpdate=true; scene.environment=cube; return cube; }
function addLights(scene,px){ scene.add(new T.AmbientLight(0x2a2018,.45)); scene.add(new T.HemisphereLight(0xdfe8dc,0x140f0a,.38)); var k=new T.DirectionalLight(0xffe2b8,1.65); k.position.set(px||4,6,5); k.castShadow=true; k.shadow.mapSize.set(2048,2048); k.shadow.camera.left=-6; k.shadow.camera.right=6; k.shadow.camera.top=6; k.shadow.camera.bottom=-6; k.shadow.bias=-.0004; scene.add(k); var rim=new T.DirectionalLight(0x9fd0c0,.45); rim.position.set(-5,3,-4); scene.add(rim); var fill=new T.PointLight(0xffb36a,.35,10); fill.position.set(-2,1.5,2); scene.add(fill); }
function addTable(scene,y){ var tb=new T.Mesh(new T.CylinderGeometry(7,7,.12,64),woodM); tb.position.y=y; tb.receiveShadow=true; scene.add(tb); return tb; }
function fitObj(o,h,baseY){ var b=new T.Box3().setFromObject(o); var s=new T.Vector3(); b.getSize(s); var k=h/(s.y||1); o.scale.setScalar(k); b.setFromObject(o); var c=new T.Vector3(); b.getCenter(c); o.position.x += -c.x; o.position.z += -c.z; b.setFromObject(o); o.position.y += (baseY - b.min.y); return o; }

// DOM
var cvD=document.getElementById('menu3d-canvas');
var cvK=document.getElementById('drinks3d-canvas');
var cvH=document.getElementById('hero3d');
var secD=document.getElementById('menu3d');
var secK=document.getElementById('drinks3d');
var slidesD=secD?Array.prototype.slice.call(secD.querySelectorAll('.menu3d-slide')):[];
var slidesK=secK?Array.prototype.slice.call(secK.querySelectorAll('.drinks3d-slide')):[];
var dotsD=secD?Array.prototype.slice.call(secD.querySelectorAll('.menu3d-dots button')):[];
var dotsK=secK?Array.prototype.slice.call(secK.querySelectorAll('.drinks3d-dots button')):[];
var trackK=secK?secK.querySelector('.drinks3d-track'):null;
var wordEl=document.getElementById('d3-word');

// RENDERERS / SCENES
var rD=mkRenderer(cvD), rK=mkRenderer(cvK), rH=mkRenderer(cvH);
var sD=new T.Scene(), sK=new T.Scene(), sH=new T.Scene();
var cD=new T.PerspectiveCamera(30,1,.1,60); cD.position.set(0,1.75,4.1); cD.lookAt(0,.42,0);
var cK=new T.PerspectiveCamera(34,1,.1,60); cK.position.set(0,1.2,4.6); cK.lookAt(0,.8,0);
var cH=new T.PerspectiveCamera(32,1,.1,40); cH.position.set(0,1.1,3.0); cH.lookAt(0,.45,0);
makeEnv(sD); makeEnv(sK); makeEnv(sH);
addLights(sD,4); addLights(sK,3); addLights(sH,2);
addTable(sD,-.06); addTable(sK,-.06); addTable(sH,-.06);

// plate
var plate=new T.Group();
plate.add(lathe([[0,0],[.55,0],[.6,.015],[.56,.045],[.18,.055],[.17,.075],[.22,.085],[1.15,.085],[1.2,.11],[1.16,.135],[1.28,.135],[1.28,.155],[1.24,.17],[1.12,.145],[.18,.1]],porcelain,64));
var ring=new T.Mesh(new T.TorusGeometry(1.22,.006,8,96),goldM); ring.rotation.x=Math.PI/2; ring.position.y=.15; plate.add(ring);
var pshadow=new T.Mesh(new T.CircleGeometry(1.5,32),new T.ShadowMaterial({opacity:.28})); pshadow.rotation.x=-Math.PI/2; pshadow.position.y=.005; pshadow.receiveShadow=true; plate.add(pshadow);
sD.add(plate);
var PLATE_TOP=.17;

// HERO BURGER
var heroBurger = burger();
fitObj(heroBurger, 0.6, 0.08);
sH.add(heroBurger);
var hShadow=new T.Mesh(new T.CircleGeometry(.9,32),new T.ShadowMaterial({opacity:.22})); hShadow.rotation.x=-Math.PI/2; hShadow.position.y=.01; hShadow.receiveShadow=true; sH.add(hShadow);

// DISHES (GLB attempt + procedural fallback)
var dishKeys=['borscht','mash','salmon','cheesecake','burger'];
var dishFallback={burger:burger,borscht:borscht,mash:mash,salmon:salmon,cheesecake:cheese};
var dishTargets=[
  'assets/models/borscht.glb',
  'assets/models/mash.glb',
  'assets/models/salmon.glb',
  'assets/models/cheesecake.glb',
  'assets/models/burger.glb'
];
var dishes=[null,null,null,null,null];
var modelSources={};

function placeDish(obj, i, sourceLabel){
  obj.traverse(function(o){ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });
  fitObj(obj, 0.5, PLATE_TOP);
  obj.visible = (i===0); obj.userData.isDish=true;
  obj.userData.fullScale = obj.scale.x;
  if(i!==0) obj.scale.setScalar(obj.scale.x*0.001);
  dishes[i]=obj; sD.add(obj);
  modelSources[dishKeys[i]]=sourceLabel;
  console.info('menu3d dish', dishKeys[i], sourceLabel);
}

function loadDish(i){
  var key=dishKeys[i];
  var fallback = function(reason){ var o=dishFallback[key](); placeDish(o,i,'FALLBACK ('+reason+')'); };
  if(typeof T.GLTFLoader==='undefined'){ fallback('no GLTFLoader'); return; }
  var loader=new T.GLTFLoader();
  loader.load(dishTargets[i], function(g){
    try{ var root=g.scene||g.scenes[0]; placeDish(root,i,'GLB: '+dishTargets[i]); }
    catch(e){ fallback('glb parse'); }
  }, undefined, function(){ fallback('not found'); });
}
for(var di=0; di<dishKeys.length; di++) loadDish(di);

// MILKSHAKES
var drinksGroup=new T.Group(); sK.add(drinksGroup);
var shakes = FL.map(function(f,i){ var m=milkshake(f); m.position.x=(i-1)*2.6; drinksGroup.add(m); return m; });
sK._bgColor = new T.Color(FL[0].bg); // canvas stays transparent; bg via DOM
if(wordEl) wordEl.textContent = FL[0].word;
var _pin0 = secK ? secK.querySelector('.drinks3d-pin') : null; if(_pin0) _pin0.style.backgroundColor = '#'+(new T.Color(FL[0].bg)).getHexString();

// SCROLL / ANIMATION
var curDish=0, curDrink=0;
function prog(el){ if(!el) return 0; var r=el.getBoundingClientRect(); var tot=Math.max(1,r.height-window.innerHeight); return Math.max(0,Math.min(1,-r.top/tot)); }
function activateSlides(slides,dots,idx){ slides.forEach(function(s,i){s.classList.toggle('is-active',i===idx);}); dots.forEach(function(d,i){d.classList.toggle('is-active',i===idx); d.setAttribute('aria-selected', i===idx?'true':'false');}); }

function setDishState(p){
  var n=dishKeys.length; var raw=p*n; var step=Math.min(n-1,Math.floor(raw)); var local=raw-step; curDish=step;
  for(var i=0;i<n;i++){ var d=dishes[i]; if(!d) continue; var on=i===step; d.visible = on || (i===step-1 && local < 0.15);
    var s2=on?Math.min(1,local/0.28):0; var sc=on? (s2<1? (1+1.7*Math.pow(s2-1,3)+0.7*Math.pow(s2-1,2)) : 1) : 0;
    var full=d.userData.fullScale||d.scale.x||1; d.scale.setScalar(Math.max(.001,full*sc)); d.rotation.y = on ? (local-0.5)*0.35 : 0;
  }
  plate.rotation.y = (p-0.5)*0.4;
  cD.position.set(0,1.75,4.1); cD.lookAt(0,.42,0);
  activateSlides(slidesD,dotsD,step);
}

var bgColor = new T.Color(FL[0].bg);
function setDrinkState(p){
  var n=FL.length; var idx=Math.max(0,Math.min(n-1,Math.round(p*(n-1)))); curDrink=idx;
  drinksGroup.position.x = -(p*(n-1))*2.6;
  for(var i=0;i<n;i++){ var m=shakes[i]; var on=i===idx; var ts=on?1.0:.82; m.scale.setScalar(ts); m.visible=true; m.rotation.y += 0.003; }
  var target=new T.Color(FL[idx].bg); bgColor.lerp(target,0.1);
  var pin = secK ? secK.querySelector('.drinks3d-pin') : null;
  if(pin) pin.style.backgroundColor = '#'+bgColor.getHexString();
  if(wordEl) wordEl.textContent = FL[idx].word;
  if(trackK){ var shift = p * Math.max(0, trackK.scrollWidth - window.innerWidth*0.6); trackK.style.transform = 'translateX(' + (-shift) + 'px)'; }
  // autoframe active shake (ensures mango fully visible)
  var active = shakes[idx];
  if(active){
    active.updateMatrixWorld(true);
    var b=new T.Box3().setFromObject(active);
    var sp=b.getBoundingSphere(new T.Sphere());
    if(isFinite(sp.radius) && sp.radius>0.001){
      var dist = sp.radius/Math.sin(T.MathUtils.degToRad(cK.fov/2))*1.25;
      var tgt=new T.Vector3(sp.center.x*0.3, sp.center.y + sp.radius*0.25, sp.center.z + dist);
      cK.position.lerp(tgt,0.12);
      cK.lookAt(new T.Vector3(sp.center.x, sp.center.y, sp.center.z));
    }
  }
  activateSlides(slidesK,dotsK,idx);
}

function gotoDish(p){ if(!secD) return; var r=secD.getBoundingClientRect(); var top=window.scrollY + r.top; var tot=Math.max(1,secD.offsetHeight-window.innerHeight); window.scrollTo({top: top + clamp(p,0,1)*tot, behavior:'auto'}); setDishState(clamp(p,0,1)); }
function gotoDrink(p){ if(!secK) return; var r=secK.getBoundingClientRect(); var top=window.scrollY + r.top; var tot=Math.max(1,secK.offsetHeight-window.innerHeight); window.scrollTo({top: top + clamp(p,0,1)*tot, behavior:'auto'}); setDrinkState(clamp(p,0,1)); }
dotsD.forEach(function(btn,i){ btn.addEventListener('click', function(){ gotoDish((i+0.05)/(dishKeys.length)); }); });
dotsK.forEach(function(btn,i){ btn.addEventListener('click', function(){ gotoDrink(i/(FL.length-1||1)); }); });

window.__zerna3d = {
  version: V,
  gotoDish: gotoDish,
  gotoDrink: gotoDrink,
  debug: function(){ return {version:V, dish:curDish, drink:curDrink, dishReady:dishes.map(function(d){return !!d;}), dishVisible:dishes.map(function(d){return !!(d&&d.visible);}), sources:modelSources, bg:'#'+bgColor.getHexString(), word:wordEl?wordEl.textContent:null}; }
};

function resize(){
  [{r:rD,cv:cvD,c:cD},{r:rK,cv:cvK,c:cK},{r:rH,cv:cvH,c:cH}].forEach(function(a){ if(!a.r||!a.cv) return; var w=a.cv.clientWidth||a.cv.parentElement.clientWidth||300; var h=a.cv.clientHeight||a.cv.parentElement.clientHeight||300; a.r.setSize(w,h,false); a.c.aspect=w/Math.max(1,h); a.c.updateProjectionMatrix(); });
}
window.addEventListener('resize', resize);
resize();
setDishState(0); setDrinkState(0); activateSlides(slidesD,dotsD,0); activateSlides(slidesK,dotsK,0);

var t0=performance.now();
function animateSteam(o,t){ var pts=o.geometry.attributes.position; var y0=o.userData.steam.y0; for(var i=0;i<pts.count;i++){ var y=pts.getY(i)+0.004; if(y>y0+.55) y=y0+Math.random()*.05; pts.setY(i,y); pts.setX(i, pts.getX(i) + Math.sin(t*2+i)*0.0015); } pts.needsUpdate=true; o.material.opacity=.10+Math.sin(t*1.3)*.04; }
function animateBubbles(mesh,t){ var d=mesh, m=new T.Matrix4(),pp=new T.Vector3(),q=new T.Quaternion(),ss=new T.Vector3(); for(var i=0;i<d.count;i++){ d.getMatrixAt(i,m); m.decompose(pp,q,ss); pp.y += 0.006 + (i%3)*0.001; pp.x += Math.sin(t*2+i)*0.0008; if(pp.y> (d.userData.bub.h+.15)){ pp.y=.08+Math.random()*.05; } m.compose(pp,q,ss); d.setMatrixAt(i,m);} d.instanceMatrix.needsUpdate=true; }

function tick(now){
  var t=(now-t0)*0.001;
  if(secD) setDishState(prog(secD));
  if(secK) setDrinkState(prog(secK));
  // hero rotate
  if(heroBurger){ heroBurger.rotation.y += 0.15 * 0.016; } // ~0.15 rad/s approx per frame
  // floats
  shakes.forEach(function(g){ g.traverse(function(o){ if(o.userData && o.userData.floatY!==undefined){ o.position.y = o.userData.floatY + Math.sin(t*1.6 + o.userData.floatPh)*0.05; o.rotation.y += 0.01; o.rotation.x += 0.005; } }); });
  [sD,sK,sH].forEach(function(sc){ sc.traverse(function(o){
    if(o.userData && o.userData.steam && o.geometry && o.geometry.attributes && o.geometry.attributes.position) animateSteam(o,t);
    if(o.userData && o.userData.bub && o.isInstancedMesh) animateBubbles(o,t);
  }); });
  // ensure active dish visible if loaded
  if(dishes[curDish] && !dishes[curDish].visible){ dishes[curDish].visible=true; var full=dishes[curDish].userData.fullScale||1; dishes[curDish].scale.setScalar(full); }
  if(rD&&cvD) rD.render(sD,cD);
  if(rK&&cvK) rK.render(sK,cK);
  if(rH&&cvH) rH.render(sH,cH);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
console.info('menu3d ready', V);
})();
