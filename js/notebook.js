(function(){
"use strict";

var section=document.getElementById("notebook");
if(!section) return;

var notebook=section.querySelector(".notebook");
if(!notebook) return;

var pen=notebook.querySelector(".notebook__pen");
var raw=notebook.querySelectorAll(".notebook__item");
if(!raw.length) return;

var reduceMotion=false;
try{ reduceMotion=window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}

var lines=[];
[].slice.call(raw).forEach(function(li){
  var el=li.querySelector(".notebook__item-text");
  var rule=li.querySelector(".notebook__item-line");
  if(!el) return;
  var txt=(el.textContent||"").replace(/\s+/g," ").trim();
  el.setAttribute("aria-label",txt);
  el.textContent="";
  var chars=[];
  for(var i=0;i<txt.length;i++){
    if(txt[i]===" "){ el.appendChild(document.createTextNode(" ")); continue; }
    var sp=document.createElement("span");
    sp.textContent=txt[i];
    sp.setAttribute("aria-hidden","true");
    if(reduceMotion){
      sp.style.opacity="1";
      sp.style.color="#1c1e21";
    }else{
      sp.style.opacity="0";
      sp.style.color="transparent";
    }
    el.appendChild(sp);
    chars.push(sp);
  }
  lines.push({el:el,rule:rule,chars:chars,shown:reduceMotion?chars.length:-1});
});
if(!lines.length) return;

if(reduceMotion){
  lines.forEach(function(ln){ if(ln.rule) ln.rule.style.transform="scaleX(1)"; });
  if(pen) pen.style.opacity="0";
  return;
}

var PAUSE=0.06;
var slot=1/lines.length;
var wp=slot*(1-PAUSE);
var rects=null;
var nbRect=null;

function measure(){
  nbRect=notebook.getBoundingClientRect();
  rects=lines.map(function(l){
    return l.chars.map(function(s){
      var r=s.getBoundingClientRect();
      if(r.width>0&&r.height>0){
        return { right:r.right-nbRect.left, midY:r.top-nbRect.top+r.height*0.5 };
      }
      return null;
    }).filter(Boolean);
  });
}

function prog(){
  var r=section.getBoundingClientRect();
  var h=r.height;
  var v=window.innerHeight||1;
  var total=h-v;
  if(total<=0) return 1;
  // Start a bit early so text begins appearing once the notebook is in view.
  var lead=Math.min(v*0.2, 180);
  var p=(-r.top + lead) / (total + lead);
  return Math.max(0,Math.min(1,p));
}

function tick(){
  if(!rects||!nbRect) measure();
  var p=prog();
  var px=0,py=0,on=false;

  for(var idx=0;idx<lines.length;idx++){
    var ln=lines[idx];
    var loc=Math.max(0,Math.min(1,(p-idx*slot)/wp));
    var cnt=Math.round(loc*ln.chars.length);
    cnt=Math.max(0,Math.min(ln.chars.length,cnt));

    if(cnt!==ln.shown){
      for(var i=0;i<ln.chars.length;i++){
        if(i<cnt){
          ln.chars[i].style.opacity="1";
          ln.chars[i].style.color="#1c1e21";
        }else{
          ln.chars[i].style.opacity="0";
          ln.chars[i].style.color="transparent";
        }
      }
      ln.shown=cnt;
    }
    if(ln.rule) ln.rule.style.transform="scaleX("+loc+")";

    if(loc>0&&cnt>0&&rects[idx]&&rects[idx][cnt-1]){
      var pt=rects[idx][cnt-1];
      px=pt.right+2;
      py=pt.midY;
      on=true;
    }
  }

  if(pen){
    pen.style.opacity=on?"1":"0";
    if(on){
      var tilt=-14+Math.sin(p*90)*1.5;
      pen.style.transform="translate("+px+"px,"+py+"px) rotate("+tilt+"deg)";
    }
  }
}

var q=false;
function onScroll(){
  if(q) return;
  q=true;
  requestAnimationFrame(function(){ q=false; tick(); });
}

function init(){
  measure();
  tick();
  // Remeasure after web font loads (Caveat) so pen/char positions are accurate.
  if(document.fonts && document.fonts.ready && document.fonts.ready.then){
    document.fonts.ready.then(function(){ rects=null; nbRect=null; tick(); }).catch(function(){});
  }
  // Extra passes for late layout/font shifts.
  requestAnimationFrame(function(){ rects=null; nbRect=null; tick(); });
  setTimeout(function(){ rects=null; nbRect=null; tick(); }, 250);
}

window.addEventListener("scroll",onScroll,{passive:true});
window.addEventListener("resize",function(){ rects=null; nbRect=null; tick(); });
window.addEventListener("load",function(){ rects=null; nbRect=null; tick(); });

function start(){
  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",function(){ setTimeout(init,50); });
  } else {
    setTimeout(init,50);
  }
}
start();
})();
