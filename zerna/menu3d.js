(function(){
'use strict';
if(!window.THREE){console.error('menu3d: no THREE');return;}
var THREE=window.THREE;
var V='zerna-menu-L9-photorelief';
function srgb(t){ if(!t) return t; if('colorSpace' in t){t.colorSpace=THREE.SRGBColorSpace;} else if('encoding' in t){t.encoding=THREE.sRGBEncoding;} t.needsUpdate=true; return t; }
function ctex(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return srgb(new THREE.CanvasTexture(c));}
function lathe(pts,mat,seg){return new THREE.Mesh(new THREE.LatheGeometry(pts.map(function(p){return new THREE.Vector2(p[0],p[1]);}),seg||48),mat);}
function noise(w,h,base,spots,n){return ctex(w,h,function(g){g.fillStyle=base;g.fillRect(0,0,w,h);for(var i=0;i<n;i++){g.fillStyle=spots[i%spots.length];g.globalAlpha=.1+Math.random()*.25;g.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*6,2+Math.random()*6);}g.globalAlpha=1;});}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function ptex(url){var t=new THREE.TextureLoader().load(url,function(){console.info('menu3d tex ok',url);},undefined,function(e){console.error('menu3d tex err',url,e);}); if('colorSpace' in t){t.colorSpace=THREE.SRGBColorSpace;}else if('encoding' in t){t.encoding=THREE.sRGBEncoding;} t.anisotropy=8; return t;}
function steam(n,y0,sp){var g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(var i=0;i<n;i++){a[i*3]=(Math.random()-.5)*sp;a[i*3+1]=y0+Math.random()*.4;a[i*3+2]=(Math.random()-.5)*sp;}g.setAttribute('position',new THREE.BufferAttribute(a,3));var m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.05,transparent:true,opacity:.13,depthWrite:false}));m.userData.steam={y0:y0};return m;}
function bubbles(n,r,h){var g=new THREE.SphereGeometry(.012,8,6),m=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0,transparent:true,opacity:.5,clearcoat:1});var im=new THREE.InstancedMesh(g,m,n),d=new THREE.Object3D();for(var i=0;i<n;i++){d.position.set((Math.random()-.5)*r*1.5,.1+Math.random()*h,(Math.random()-.5)*r*1.5);d.updateMatrix();im.setMatrixAt(i,d.matrix);}im.userData.bub={h:h};return im;}
function leaf(w,h,col){var g=new THREE.PlaneGeometry(w,h,4,4);var p=g.attributes.position;for(var i=0;i<p.count;i++){p.setZ(i,Math.sin(p.getX(i)/w*6)*.01+Math.cos(p.getY(i)/h*5)*.008);}g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:col,roughness:.7,side:THREE.DoubleSide}));}
function makeContactShadow(r,op){var m=new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.ShadowMaterial({opacity:op||0.28}));m.rotation.x=-Math.PI/2;m.position.y=.005;m.receiveShadow=true;return m;}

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
camK.position.set(0,1.6,4.2); camK.lookAt(0,.5,0);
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

var woodTex=noise(512,512,'#241812',['#1a110c','#2e2016','#38281c','#150e09'],1400); woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping; woodTex.repeat.set(4,4);
var paperTex=noise(256,256,'#e8e2d4',['#d8d2c4','#f0ece0'],500);
var porcelain=new THREE.MeshPhysicalMaterial({color:0xf6f2ea,roughness:.12,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.2,side:THREE.DoubleSide});
var goldRing=new THREE.MeshStandardMaterial({color:0xc9a24f,metalness:1,roughness:.22});
var woodMat=new THREE.MeshStandardMaterial({map:woodTex,roughness:.42,metalness:.05,clearcoat:.25,clearcoatRoughness:.35});
var glassMat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.06,transparent:true,opacity:.16,clearcoat:1,clearcoatRoughness:.05,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:2});

function table(sc,y){var t=new THREE.Mesh(new THREE.CylinderGeometry(7,7,.12,64),woodMat);t.position.y=y;t.receiveShadow=true;sc.add(t);return t;}
table(sceneD,-.06); table(sceneK,-.06); table(sceneH,-.06);

var plate=new THREE.Group();
plate.add(lathe([[0,0],[.55,0],[.6,.015],[.56,.045],[.18,.055],[.17,.075],[.22,.085],[1.15,.085],[1.2,.11],[1.16,.135],[1.28,.135],[1.28,.155],[1.24,.17],[1.12,.145],[.18,.1]],porcelain,64));
var ring=new THREE.Mesh(new THREE.TorusGeometry(1.22,.006,8,96),goldRing);ring.rotation.x=Math.PI/2;ring.position.y=.15;plate.add(ring);
plate.add(makeContactShadow(1.5,.35)); sceneD.add(plate);
var PLATE_TOP=.17;

function fitToPlate(obj,targetH,baseY){
  obj.position.set(0,0,0); obj.scale.set(1,1,1); obj.updateMatrixWorld(true);
  var box=new THREE.Box3().setFromObject(obj);
  var size=new THREE.Vector3(); box.getSize(size);
  var h=size.y||0.001; var sc=targetH/h; obj.scale.setScalar(sc);
  obj.updateMatrixWorld(true);
  box.setFromObject(obj); var center=new THREE.Vector3(); box.getCenter(center);
  obj.position.x += -center.x; obj.position.z += -center.z;
  obj.updateMatrixWorld(true);
  box.setFromObject(obj);
  obj.position.y += (baseY - box.min.y);
  obj.updateMatrixWorld(true);
  return obj;
}
function wrapAndFit(obj,targetH,baseY){
  fitToPlate(obj,targetH,baseY);
  var w=new THREE.Group(); w.add(obj); w.userData.baseScale=1; w.userData.key=obj.userData.key; return w;
}

// DISH: photo-relief on plate
function platedDish(url, foodColor, garnish){
  var g=new THREE.Group(), tex=ptex(url);
  var R=.55, H=.16;
  var top=new THREE.CircleGeometry(R,56); var p=top.attributes.position;
  for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i);var r=Math.min(1,Math.sqrt(x*x+y*y)/R);p.setZ(i,Math.cos(r*Math.PI*.5)*.07);}
  top.computeVertexNormals();
  var cap=new THREE.Mesh(top,new THREE.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.04,roughness:.45}));
  cap.rotation.x=-Math.PI/2; cap.position.y=H; cap.castShadow=true; cap.receiveShadow=true; g.add(cap);
  var side=new THREE.Mesh(new THREE.CylinderGeometry(R,R*.9,H,48,1,true),new THREE.MeshStandardMaterial({color:foodColor,roughness:.7,side:THREE.DoubleSide}));
  side.position.y=H/2; side.castShadow=true; g.add(side);
  var bot=new THREE.Mesh(new THREE.CircleGeometry(R*.9,48),new THREE.MeshStandardMaterial({color:0x1a1410,roughness:.9}));
  bot.rotation.x=Math.PI/2; bot.position.y=.002; g.add(bot);
  if(garnish)garnish(g,H);
  var st=steam(20,H+.06,.45); st.userData.kind='steam'; g.add(st); g.userData.steams=[st];
  // GUARD: plate must never be empty
  if(g.children.length<3){var ph=new THREE.Mesh(new THREE.SphereGeometry(.3,16,12),new THREE.MeshStandardMaterial({color:foodColor,roughness:.6}));ph.position.y=H+.2;g.add(ph);}
  g.position.y=PLATE_TOP;
  return g;
}

// DRINK: photo-liquid in real glass
function glassDrink(url, liquidColor, topFn, isCup){
  var g=new THREE.Group(), tex=ptex(url);
  var RH=.55;
  if(!isCup){
    g.add(lathe([[0,0],[.3,0],[.32,.02],[.3,.04],[.28,.62],[.3,.64],[.3,.68],[.28,.7]],glassMat,40));
    var liq=new THREE.Mesh(new THREE.CylinderGeometry(.255,.275,RH,40,1,true),new THREE.MeshStandardMaterial({map:tex,roughness:.22,clearcoat:.7,side:THREE.DoubleSide}));
    liq.position.y=.06+RH/2; g.add(liq);
    var men=new THREE.Mesh(new THREE.CircleGeometry(.255,40),new THREE.MeshPhysicalMaterial({color:liquidColor,roughness:.12,clearcoat:1}));
    men.rotation.x=-Math.PI/2; men.position.y=.06+RH; g.add(men);
  } else {
    g.add(lathe([[0,0],[.34,0],[.36,.02],[.34,.04],[.32,.8],[.34,.82],[.34,.86],[.32,.88]],new THREE.MeshStandardMaterial({map:tex,roughness:.7}),40));
    var lid=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.05,32),new THREE.MeshPhysicalMaterial({color:0x1a1a1a,roughness:.3,clearcoat:.8})); lid.position.y=.88; g.add(lid);
    var st=steam(18,.95,.3); st.userData.kind='steam'; g.add(st); g.userData.steams=[st];
  }
  if(topFn) topFn(g,RH);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(isCup?0.34:0.285,.006,8,40),new THREE.MeshBasicMaterial({color:0xfff0d8,transparent:true,opacity:.45,blending:THREE.AdditiveBlending}));
  rim.rotation.x=Math.PI/2; rim.position.y=isCup?0.88:0.68; g.add(rim);
  
  // GUARD
  if(g.children.length<3){var ph=new THREE.Mesh(new THREE.CylinderGeometry(.25,.27,.5,24),new THREE.MeshStandardMaterial({color:liquidColor,roughness:.4}));ph.position.y=.3;g.add(ph);}
  g.position.y=.02;
  return g;
}

// garnishes
function gBorscht(g,H){ var sm=new THREE.Mesh(new THREE.SphereGeometry(.12,18,14),new THREE.MeshPhysicalMaterial({color:0xf4efe4,roughness:.45,clearcoat:.5})); sm.scale.set(1,.35,1); sm.position.set(0,H+.02,0); sm.castShadow=true; g.add(sm);
  for(var i=0;i<10;i++){var h=new THREE.Mesh(new THREE.BoxGeometry(.01,.002,.035),new THREE.MeshStandardMaterial({color:0x4a7c2e,roughness:.9})); var a=Math.random()*6.28,r=Math.random()*.28; h.position.set(Math.cos(a)*r,H+.03,Math.sin(a)*r); h.rotation.y=Math.random()*3; g.add(h);} }
function gMash(g,H){ var b=new THREE.Mesh(new THREE.CircleGeometry(.09,24),new THREE.MeshPhysicalMaterial({color:0xf2cf5e,roughness:.25,clearcoat:.8,emissive:0xf2cf5e,emissiveIntensity:.08})); b.rotation.x=-Math.PI/2; b.position.set(-.12,H+.02,.02); g.add(b);
  var ro=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.18,5),new THREE.MeshStandardMaterial({color:0x3a5a24,roughness:.8})); ro.position.set(.18,H+.06,-.06); ro.rotation.z=.6; g.add(ro); }
function gSalmon(g,H){ var lm=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.018,20,1,false,0,Math.PI),new THREE.MeshPhysicalMaterial({color:0xf2e07a,roughness:.3,transparent:true,opacity:.92,clearcoat:.6})); lm.position.set(.28,H+.03,.18); lm.rotation.set(Math.PI/2,0,.6); g.add(lm);
  for(var i=0;i<3;i++){var lf=leaf(.09,.12,i%2?0x5a7c3e:0x73944c); lf.position.set((Math.random()-.5)*.35,H+.03,(Math.random()-.5)*.3); lf.rotation.set(-Math.PI/2+(Math.random()-.5)*.6,Math.random()*3,0); g.add(lf);} }
function gCheese(g,H){ var bm=new THREE.MeshPhysicalMaterial({color:0x2a2440,roughness:.5,clearcoat:.5}); for(var i=0;i<3;i++){var b=new THREE.Mesh(new THREE.SphereGeometry(.03,12,8),bm); b.position.set((Math.random()-.5)*.4,H+.04,(Math.random()-.5)*.3); b.castShadow=true; g.add(b);} var mf=leaf(.06,.08,0x4a7c3e); mf.position.set(.1,H+.05,.08); mf.rotation.set(-.6,Math.random()*3,.3); g.add(mf); }
function gBurger(g,H){ for(var i=0;i<2;i++){var L=leaf(.16,.18,0x6f9c34); L.position.set((i?-.18:.18), H-.02, (i?.1:-.1)); L.rotation.set(-Math.PI/2 + (i?-.3:.3), Math.random()*2, 0); g.add(L);} }

function topCola(g,RH){ for(var i=0;i<3;i++){var ice=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.1),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.05,transparent:true,opacity:.35,clearcoat:1})); ice.position.set((Math.random()-.5)*.2,.06+RH-0.06+Math.random()*.05,(Math.random()-.5)*.2); ice.rotation.set(Math.random(),Math.random(),Math.random()); g.add(ice);} var lm=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.02,18,1,false,0,Math.PI),new THREE.MeshPhysicalMaterial({color:0x6f9c34,roughness:.35,clearcoat:.6})); lm.position.set(.26,.06+RH+0.04,0); lm.rotation.set(Math.PI/2,0,1.2); g.add(lm); var bub=bubbles(30,.24,.45); g.add(bub); g.userData.bubbles=g.userData.bubbles||[]; g.userData.bubbles.push(bub); }
function topBeer(g,RH){ var fm=new THREE.MeshStandardMaterial({color:0xf6f0e0,roughness:.95}); var f=new THREE.Mesh(new THREE.CylinderGeometry(.27,.28,.06,32),fm); f.position.y=.06+RH+0.02; g.add(f); for(var i=0;i<12;i++){var b=new THREE.Mesh(new THREE.SphereGeometry(.03+Math.random()*.025,10,8),fm); var a=Math.random()*6.28,r=Math.random()*.24; b.position.set(Math.cos(a)*r,.06+RH+0.05+Math.random()*.03,Math.sin(a)*r); g.add(b);} var bub=bubbles(26,.25,.45); g.add(bub); g.userData.bubbles=g.userData.bubbles||[]; g.userData.bubbles.push(bub); }

// BUILD
var P='assets/food/';
var dishKeys=['borscht','mash','salmon','cheesecake','burger'];
var dishesRaw=[
  platedDish(P+'borscht.jpg',0x5d120c,gBorscht),
  platedDish(P+'mash.jpg',0x8a6a3a,gMash),
  platedDish(P+'salmon.jpg',0x8a4a2a,gSalmon),
  platedDish(P+'cheesecake.jpg',0xb98a52,gCheese),
  platedDish(P+'burger.jpg',0x7a4a20,gBurger)
];
var dishes = dishesRaw.map(function(d,i){ d.userData.key=dishKeys[i]; var w=wrapAndFit(d,0.5,PLATE_TOP); var sh=makeContactShadow(.85,.30); sh.position.y=PLATE_TOP+.005; w.add(sh); w.visible=true; w.scale.setScalar(.001); sceneD.add(w); return w; });

var drinkKeys=['coffee','cola','beer']; // matches slides 0 coffee,1 cola,2 beer
var drinksRaw=[
  glassDrink(P+'coffee.jpg',0x3a2313,null,true),
  glassDrink(P+'cola.jpg',0x24100a,topCola,false),
  glassDrink(P+'beer.jpg',0xc97a15,topBeer,false)
];
var drinksGroup=new THREE.Group(); sceneK.add(drinksGroup);
var drinks = drinksRaw.map(function(d,i){ d.userData.key=drinkKeys[i]; var w=wrapAndFit(d,0.85,0.02); var sh=makeContactShadow(.45,.28); sh.position.y=.02+.005; w.add(sh); w.position.x=(i-1)*2.6; drinksGroup.add(w); return w; });

// hero
var heroBurger=null;
if(canvasH&&rH){ var hb=platedDish(P+'burger.jpg',0x7a4a20,gBurger); hb.userData.key='burger'; heroBurger=wrapAndFit(hb,0.55,0.05); sceneH.add(heroBurger); var hs=makeContactShadow(.8,.25); hs.position.y=.01; sceneH.add(hs); }

// atmosphere
function beans(sc,n,spread){var bm=new THREE.MeshPhysicalMaterial({color:0x3a2415,roughness:.35,clearcoat:.7});var bg=new THREE.SphereGeometry(.06,14,10);var arr=[];for(var i=0;i<n;i++){var m=new THREE.Mesh(bg,bm);m.scale.set(.62,1,.5);m.position.set((Math.random()-.5)*(spread||8),.8+Math.random()*2.8,-1.5-Math.random()*4);m.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);m.userData.ph=Math.random()*6.28;sc.add(m);arr.push(m);}return arr;}
var beansD=beans(sceneD,12,8); var beansK=beans(sceneK,10,8); var beansH=canvasH?beans(sceneH,8,6):[];

// STATE
var curStep=0, curDrink=0;
function prog(el){var r=el.getBoundingClientRect();var tot=Math.max(1,r.height-window.innerHeight);return Math.max(0,Math.min(1,-r.top/tot));}
function activateSlides(slides,dots,idx){slides.forEach(function(s,i){s.classList.toggle('is-active',i===idx);}); dots.forEach(function(d,i){d.classList.toggle('is-active',i===idx); d.setAttribute('aria-selected', i===idx?'true':'false');});}

function setDishState(p){
  var n=dishes.length; var raw=p*n; var step=Math.min(n-1,Math.floor(raw)); var local=raw-step; curStep=step;
  if(stepLabel) stepLabel.textContent='0'+(step+1)+'/0'+n;
  for(var i=0;i<n;i++){ var d=dishes[i]; if(!d) continue;
    var on=i===step; d.visible = on || (i===step-1 && local < 0.15);
    var s2=on?Math.min(1,local/0.28):0;
    var sc=on? (s2<1? (1+1.7*Math.pow(s2-1,3)+0.7*Math.pow(s2-1,2)) : 1) : 0;
    d.scale.setScalar(Math.max(.001,sc));
    d.rotation.y = on ? (local-0.5)*0.35 : 0;
  }
  plate.rotation.y = (p-0.5)*0.4;
  camD.position.set(0,1.75,4.1); camD.lookAt(0,.42,0);
  activateSlides(slidesD,dotsD,step);
}

var camKTarget = new THREE.Vector3(0,1.6,4.2);
var camKLook = new THREE.Vector3(0,.5,0);
function frameDrink(){
  var d = drinks[curDrink]; if(!d) return;
  d.updateMatrixWorld(true);
  var box=new THREE.Box3().setFromObject(d);
  var sphere=new THREE.Sphere(); box.getBoundingSphere(sphere);
  if(!isFinite(sphere.radius) || sphere.radius<=0.001) return;
  var fov = camK.fov * Math.PI/180;
  var dist = (sphere.radius/Math.sin(fov/2)) * 1.25;
  camKTarget.set(sphere.center.x*0.25, sphere.center.y + sphere.radius*0.25, sphere.center.z + dist);
  camKLook.set(sphere.center.x, sphere.center.y, sphere.center.z);
}

function setDrinkState(p){
  var n=drinks.length; var idx=Math.max(0,Math.min(n-1,Math.round(p*(n-1)))); curDrink=idx;
  drinksGroup.position.x = -(p*(n-1))*2.6;
  for(var i=0;i<n;i++){ var d=drinks[i]; if(!d) continue; var on=i===idx; var ts=on?1.0:.92; d.scale.x+=(ts-d.scale.x)*.12; d.scale.y=d.scale.z=d.scale.x; d.rotation.y=(p*(n-1)-i)*0.18; }
  if(trackK){ var shift = p * Math.max(0, trackK.scrollWidth - window.innerWidth*0.6); trackK.style.transform = 'translateX(' + (-shift) + 'px)'; }
  frameDrink();
  camK.position.lerp(camKTarget,0.12);
  camK.lookAt(camKLook);
  activateSlides(slidesK,dotsK,idx);
}

function gotoDish(p){ if(!secD) return; var r=secD.getBoundingClientRect(); var top=window.scrollY + r.top; var tot=Math.max(1,secD.offsetHeight-window.innerHeight); window.scrollTo({top: top + clamp(p,0,1)*tot, behavior:'auto'}); setDishState(clamp(p,0,1)); }
function gotoDrink(p){ if(!secK) return; var r=secK.getBoundingClientRect(); var top=window.scrollY + r.top; var tot=Math.max(1,secK.offsetHeight-window.innerHeight); window.scrollTo({top: top + clamp(p,0,1)*tot, behavior:'auto'}); setDrinkState(clamp(p,0,1)); }
dotsD.forEach(function(btn,i){ btn.addEventListener('click', function(){ gotoDish((i+0.05)/(dishes.length)); }); });
dotsK.forEach(function(btn,i){ btn.addEventListener('click', function(){ gotoDrink(i/(drinks.length-1||1)); }); });

window.__zerna3d = {
  version: V,
  gotoDish: gotoDish,
  gotoDrink: gotoDrink,
  debug: function(){ return {version:V, step:curStep, drink:curDrink, dishes:dishes.length, drinks:drinks.length, dishVisible:dishes.map(function(d){return !!(d&&d.visible);}), dishScale:dishes.map(function(d){return d?+d.scale.x.toFixed(3):0;}), camK:{x:+camK.position.x.toFixed(3),y:+camK.position.y.toFixed(3),z:+camK.position.z.toFixed(3)}}; }
};

var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){
  [{r:rD,cv:canvasD,c:camD},{r:rK,cv:canvasK,c:camK},{r:rH,cv:canvasH,c:camH}].forEach(function(a){
    if(!a.r||!a.cv) return; var w=a.cv.clientWidth||a.cv.parentElement.clientWidth||300; var h=a.cv.clientHeight||a.cv.parentElement.clientHeight||300;
    a.r.setSize(w,h,false); a.c.aspect=w/Math.max(1,h); a.c.updateProjectionMatrix();
  });
}
window.addEventListener('resize', resize);
resize();
setDishState(0); setDrinkState(0); activateSlides(slidesD,dotsD,0); activateSlides(slidesK,dotsK,0);

var t0=performance.now();
function animateSteam(o,t){ var pts=o.geometry.attributes.position; var y0=o.userData.steam.y0; for(var i=0;i<pts.count;i++){ var y=pts.getY(i)+0.004; if(y>y0+.55) y=y0+Math.random()*.05; pts.setY(i,y); pts.setX(i, pts.getX(i) + Math.sin(t*2+i)*0.0015); } pts.needsUpdate=true; o.material.opacity=.10+Math.sin(t*1.3)*.04; }
function animateBubbles(mesh,t){ var d=mesh, m=new THREE.Matrix4(),pp=new THREE.Vector3(),q=new THREE.Quaternion(),ss=new THREE.Vector3(); for(var i=0;i<d.count;i++){ d.getMatrixAt(i,m); m.decompose(pp,q,ss); pp.y += 0.006 + (i%3)*0.001; pp.x += Math.sin(t*2+i)*0.0008; if(pp.y> (d.userData.bub.h+.15)){ pp.y=.08+Math.random()*.05; } m.compose(pp,q,ss); d.setMatrixAt(i,m);} d.instanceMatrix.needsUpdate=true; }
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
  // guard: ensure active dish visible
  if(dishes[curStep] && !dishes[curStep].visible){ dishes[curStep].visible=true; dishes[curStep].scale.setScalar(1); }
  if(rD && canvasD) rD.render(sceneD,camD);
  if(rK && canvasK) rK.render(sceneK,camK);
  if(rH && canvasH) rH.render(sceneH,camH);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
console.info('menu3d ready', V);
})();
