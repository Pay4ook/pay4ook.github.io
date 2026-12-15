(function(){'use strict';
var sec=document.getElementById('shakes');if(!sec)return;
var stage=sec.querySelector('.shake-stage');
var FL=[
 {name:'Манго Глоу',desc:'Манговый шейк, сливочная спираль, соус манго и кубики свежего плода.',price:'290 ₽',bg:[232,146,10],img:'assets/gen/mango.png?v=s4',bits:['#FFB43C','#FFD37A','#FFF4E0'],shape:'cube'},
 {name:'Фисташка Шёлк',desc:'Фисташковый крем, воздушные сливки, дроблёная фисташка и соус.',price:'310 ₽',bg:[110,138,18],img:'assets/gen/silk.png?v=s4',bits:['#8FA832','#C9D96A','#F2F7D8'],shape:'nut'},
 {name:'Клубника Краш',desc:'Клубничный шейк с печеньем, соусом и свежей ягодой.',price:'320 ₽',bg:[194,65,126],img:'assets/gen/crush.png?v=s4',bits:['#D92637','#F2A0B4','#8a5a2a'],shape:'berry'}];
var N=FL.length;
stage.innerHTML='<div class="shake-track">'+FL.map(function(f){return '<div class="shake-panel" style="--pc:rgb('+f.bg[0]+','+f.bg[1]+','+f.bg[2]+')"><img class="shake-img" src="'+f.img+'" alt="'+f.name+'"></div>';}).join('')+'</div>'
 +FL.map(function(f){return '<div class="shake-copy"><h2>'+f.name+'</h2><p>'+f.desc+'</p><span class="price">'+f.price+'</span></div>';}).join('')
 +'<canvas id="shakeFx"></canvas><div class="shake-rail"><span class="fill"></span>'+FL.map(function(){return '<i></i>';}).join('')+'</div><p class="shake-hint">Листайте вниз — вкусы сменяют друг друга →</p>';
var track=stage.querySelector('.shake-track'),imgs=[].slice.call(stage.querySelectorAll('.shake-img')),copies=[].slice.call(stage.querySelectorAll('.shake-copy')),rail=stage.querySelector('.shake-rail'),fill=rail.querySelector('.fill'),dots=[].slice.call(rail.querySelectorAll('i')),cv=stage.querySelector('#shakeFx'),ctx=cv.getContext('2d');
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var mobile=innerWidth<900;
var W=0,H=0,DPR=Math.min(devicePixelRatio||1,2);
function resize(){W=stage.clientWidth;H=stage.clientHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);}
addEventListener('resize',resize);resize();
var p=0,f=0,fd=0,vel=0,lastY=scrollY,lastT=performance.now(),lastInt=0,pointer={x:-999,y:-999};
stage.addEventListener('pointermove',function(e){var r=stage.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;});
stage.addEventListener('pointerleave',function(){pointer.x=-999;pointer.y=-999;});
function readScroll(){var r=sec.getBoundingClientRect();var tot=Math.max(1,sec.offsetHeight-innerHeight);p=Math.max(0,Math.min(1,-r.top/tot));f=p*(N-1);var now=performance.now();var dt=Math.max(8,now-lastT);vel=vel*.8+((scrollY-lastY)/dt)*.2;lastY=scrollY;lastT=now;}
addEventListener('scroll',readScroll,{passive:true});readScroll();
// частицы
var P=[],MAX=mobile?28:64;
function spawn(n,burst){for(var i=0;i<n;i++){var fi=Math.round(fd);var fl=FL[Math.max(0,Math.min(N-1,fi))];P.push({x:burst?W*.5+(Math.random()-.5)*W*.2:Math.random()*W,y:burst?H*.92:Math.random()*H,vx:(Math.random()-.5)*.5,vy:burst?-(2+Math.random()*3):-(.15+Math.random()*.4),s:(mobile?5:7)+Math.random()*(mobile?8:12),r:Math.random()*6.28,vr:(Math.random()-.5)*.04,c:fl.bits[(Math.random()*fl.bits.length)|0],sh:fl.shape,ph:Math.random()*6.28,life:burst?1:0});}}
spawn(MAX, false);
function lerp(a,b,t){return a+(b-a)*t;}
function drawParticle(q){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.r);ctx.globalAlpha=q.life?Math.max(0,q.life):.9;
 if(q.sh==='cube'){ctx.fillStyle=q.c;ctx.fillRect(-q.s/2,-q.s/2,q.s,q.s);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-q.s/2,-q.s/2,q.s,q.s*.32);}
 else if(q.sh==='nut'){ctx.fillStyle=q.c;ctx.beginPath();ctx.ellipse(0,0,q.s*.6,q.s*.4,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-q.s*.1,-q.s*.4,q.s*.2,q.s*.8);}
 else if(q.sh==='berry'){ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(0,0,q.s*.5,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(-q.s*.15,-q.s*.15,q.s*.12,0,6.283);ctx.fill();ctx.fillStyle='#3E7A2A';ctx.fillRect(-q.s*.1,-q.s*.62,q.s*.2,q.s*.18);}
 else {ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(0,0,q.s*.4,0,6.283);ctx.fill();}
 ctx.restore();}
var running=true;
new IntersectionObserver(function(e){running=e[0].isIntersecting;},{threshold:0}).observe(sec);
document.addEventListener('visibilitychange',function(){running=!document.hidden&&running;});
function frame(now){requestAnimationFrame(frame);if(!running)return;
 var dt=Math.min(.05,(now-lastT)/1000||.016);
 fd=reduced?f:fd+(f-fd)*.14;
 var i0=Math.max(0,Math.min(N-1,Math.floor(fd))),i1=Math.min(N-1,i0+1),t=fd-i0;
 track.style.transform='translate3d('+(-fd*100)+'vw,0,0)';
 for(var i=0;i<N;i++){var d=fd-i;var sc=1+Math.min(.14,Math.abs(d)*.1);
  imgs[i].style.transform='translate(-50%,0) translate('+(d*-10)+'vw,'+(Math.max(-18,Math.min(18,vel*6)))+'px) scale('+sc+') rotate('+(d*-1.6)+'deg)';
  var op=Math.max(0,Math.min(1,1-Math.abs(d)*2.4));
  copies[i].style.opacity=op;copies[i].style.transform='translate3d('+(d*-6)+'vw,-50%,0)';copies[i].style.pointerEvents=op>.5?'auto':'none';}
 var c0=FL[i0].bg,c1=FL[i1].bg;
 stage.style.backgroundColor='rgb('+Math.round(lerp(c0[0],c1[0],t))+','+Math.round(lerp(c0[1],c1[1],t))+','+Math.round(lerp(c0[2],c1[2],t))+')';
 fill.style.height=(p*100)+'%';
 var act=Math.round(fd);dots.forEach(function(d,k){d.classList.toggle('on',k===act);});
 if(act!==lastInt){lastInt=act;if(!reduced)spawn(14,true);}
 // частицы
 ctx.clearRect(0,0,W,H);
 if(P.length<MAX&&!reduced)spawn(2,false);
 for(var k=P.length-1;k>=0;k--){var q=P[k];
  q.ph+=dt*2;q.x+=q.vx+Math.sin(q.ph)*.3+vel*2.2;q.y+=q.vy-vel*3.4;q.r+=q.vr;
  var dx=q.x-pointer.x,dy=q.y-pointer.y,dd=Math.sqrt(dx*dx+dy*dy);
  if(dd<120&&dd>0){q.x+=dx/dd*2.4;q.y+=dy/dd*2.4;}
  if(q.life){q.life-=dt*.9;q.vy+=dt*6;if(q.life<=0){P.splice(k,1);continue;}}
  if(q.y<-40)q.y=H+30;if(q.y>H+40)q.y=-30;if(q.x<-40)q.x=W+30;if(q.x>W+40)q.x=-30;
  drawParticle(q);}
}
requestAnimationFrame(frame);
})();
