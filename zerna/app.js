(function(){'use strict';
var $=function(s){return document.querySelector(s);},$$=function(s){return[].slice.call(document.querySelectorAll(s));};
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
// reveal
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in'); io.unobserve(x.target);}});},{threshold:.15});
$$('.rv').forEach(function(el,i){el.style.transitionDelay=((i%6)*0.06)+'s'; io.observe(el);});
// dots
var dSlides=$$('.d-slide'),dots=$('#dDots');
dSlides.forEach(function(){dots.appendChild(document.createElement('i'));});
var dDots=$$('#dDots i');
// dish stage scroll-swap
var stageSec=$('#popular');
function dishUpdate(){var r=stageSec.getBoundingClientRect();var tot=r.height-innerHeight;var p=Math.max(0,Math.min(1,-r.top/tot));var i=Math.min(dSlides.length-1,Math.floor(p*dSlides.length));var loc=p*dSlides.length-i;
 dSlides.forEach(function(s,k){s.classList.toggle('on',k===i);var img=s.querySelector('.d-media img');if(img)img.style.setProperty('--tilt',((loc-.5)*10-5).toFixed(2)+'deg');});
 dDots.forEach(function(d,k){d.classList.toggle('on',k===i);});}
// hero parallax
var hs=$('#heroShake');
function heroUpdate(){var y=scrollY;if(hs&&!reduced)hs.style.transform='translateY('+(y*-.06)+'px)';}
// scroll progress
var bar=$('#scrollbar');
function barUpdate(){if(!bar) return; var h=document.documentElement.scrollHeight-innerHeight; var p=h>0?scrollY/h:0; bar.style.width=(p*100)+'%';}
function onScroll(){dishUpdate();heroUpdate();barUpdate();}
addEventListener('scroll',function(){requestAnimationFrame(onScroll);},{passive:true});onScroll();
// magnetic buttons
if(!reduced){$$('.btn').forEach(function(btn){
  btn.addEventListener('pointermove',function(e){var r=btn.getBoundingClientRect();var x=e.clientX-r.left-r.width/2;var y=e.clientY-r.top-r.height/2;btn.style.transform='translate('+(x*0.18).toFixed(1)+'px,'+(y*0.18).toFixed(1)+'px)';});
  btn.addEventListener('pointerleave',function(){btn.style.transform='';});
});}
})();
