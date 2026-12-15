(function(){'use strict';
var $=function(s){return document.querySelector(s);},$$=function(s){return[].slice.call(document.querySelectorAll(s));};
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
// reveal
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting)x.target.classList.add('in');});},{threshold:.15});
$$('.rv').forEach(function(el){io.observe(el);});
// dots
var dSlides=$$('.d-slide'),dots=$('#dDots');
dSlides.forEach(function(){dots.appendChild(document.createElement('i'));});
var dDots=$$('#dDots i');
// dish stage scroll-swap
var stageSec=$('#popular');
function dishUpdate(){var r=stageSec.getBoundingClientRect();var tot=r.height-innerHeight;var p=Math.max(0,Math.min(1,-r.top/tot));var i=Math.min(dSlides.length-1,Math.floor(p*dSlides.length));var loc=p*dSlides.length-i;
 dSlides.forEach(function(s,k){s.classList.toggle('on',k===i);var img=s.querySelector('.d-media img');if(img)img.style.setProperty('--tilt',((loc-.5)*10-5).toFixed(2)+'deg');});
 dDots.forEach(function(d,k){d.classList.toggle('on',k===i);});}
// shakes scroll-swap + bg + word
var shSec=$('#shakes'),sSlides=$$('.s-slide'),word=$('#shakeWord');
var BG=['#E8920A','#6E8A12','#C2417E'],WD=['MANGO','SILK','CRUSH'];
function shakeUpdate(){var r=shSec.getBoundingClientRect();var tot=r.height-innerHeight;var p=Math.max(0,Math.min(1,-r.top/tot));var i=Math.min(2,Math.floor(p*3));
 sSlides.forEach(function(s,k){s.classList.toggle('on',k===i);});shSec.style.setProperty('--shake-bg', BG[i]);word.textContent=WD[i];}
// hero parallax
var hs=$('#heroShake');
function heroUpdate(){var y=scrollY;if(hs&&!reduced)hs.style.transform='translateY('+(y*-.06)+'px)';}
function onScroll(){dishUpdate();shakeUpdate();heroUpdate();}
addEventListener('scroll',function(){requestAnimationFrame(onScroll);},{passive:true});onScroll();
})();
