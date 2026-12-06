(function(){
"use strict";
if(window.matchMedia("(prefers-reduced-motion:reduce)").matches)return;

var section=document.getElementById("notebook");
var notebook=section&&section.querySelector(".notebook");
var pen=notebook&&notebook.querySelector(".notebook__pen");
var raw=notebook?[].slice.call(notebook.querySelectorAll(".notebook__item")):[];
if(!raw.length)return;

var lines=[];
raw.forEach(function(li){
  var el=li.querySelector(".notebook__item-text");
  var rule=li.querySelector(".notebook__item-line");
  if(!el)return;
  var txt=el.textContent||"";
  el.setAttribute("aria-label",txt);
  el.textContent="";
  var chars=[];
  for(var i=0;i<txt.length;i++){
    if(txt[i]===" "){el.appendChild(document.createTextNode(" "));continue;}
    var sp=document.createElement("span");
    sp.textContent=txt[i];
    sp.style.opacity="0";
    sp.setAttribute("aria-hidden","true");
    el.appendChild(sp);
    chars.push(sp);
  }
  lines.push({el:el,rule:rule,chars:chars,shown:-1});
});
if(!lines.length)return;

var PAUSE=0.06,slot=1/lines.length,wp=slot*(1-PAUSE);
var rects=null;
var nbRect=null;

function measure(){
  nbRect=notebook.getBoundingClientRect();
  rects=lines.map(function(l){
    return l.chars.map(function(s){
      var r=s.getBoundingClientRect();
      if(r.width>0&&r.height>0){
        return{
          left:r.left-nbRect.left,
          right:r.right-nbRect.left,
          top:r.top-nbRect.top,
          midY:r.top-nbRect.top+r.height*0.5
        };
      }
      return null;
    }).filter(Boolean);
  });
}

function prog(){
  var r=section.getBoundingClientRect();
  var h=r.height;
  var v=window.innerHeight;
  if(h<=v)return 1;
  var s=r.top;
  var e=h-v;
  if(e<=0)return Math.max(0,Math.min(1,-s/v));
  return Math.max(0,Math.min(1,-s/e));
}

var active=true;
if("IntersectionObserver"in window){
  new IntersectionObserver(function(e){active=e[0].isIntersecting;tick();},{rootMargin:"500px"}).observe(section);
}

function tick(){
  if(!rects||!nbRect){measure();}
  var p=prog();
  var px=0,py=0,on=false;

  for(var idx=0;idx<lines.length;idx++){
    var ln=lines[idx];
    var loc=Math.max(0,Math.min(1,(p-idx*slot)/wp));
    var cnt=Math.round(loc*ln.chars.length);
    cnt=Math.max(0,Math.min(ln.chars.length,cnt));

    if(cnt!==ln.shown){
      for(var i=0;i<ln.chars.length;i++){
        ln.chars[i].style.opacity=i<cnt?"1":"0";
      }
      ln.shown=cnt;
    }
    if(ln.rule)ln.rule.style.transform="scaleX("+loc+")";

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
  if(q)return;
  q=true;
  requestAnimationFrame(function(){q=false;tick();});
}

window.addEventListener("scroll",onScroll,{passive:true});
window.addEventListener("resize",function(){rects=null;nbRect=null;tick();});

function start(){
  measure();
  tick();
}

if(document.fonts&&document.fonts.ready){
  document.fonts.ready.then(start);
}
setTimeout(start,100);
})();
