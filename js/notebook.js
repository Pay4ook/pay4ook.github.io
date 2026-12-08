(function(){
"use strict";
var section=document.getElementById("notebook");
if(!section)return;
var notebook=section.querySelector(".notebook");
if(!notebook)return;
var pen=notebook.querySelector(".notebook__pen");
var raw=notebook.querySelectorAll(".notebook__item");
if(!raw.length)return;

var reduce=false;
try{reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion:reduce)").matches;}catch(e){}

var lines=[];
[].slice.call(raw).forEach(function(li){
  var el=li.querySelector(".notebook__item-text");
  var rule=li.querySelector(".notebook__item-line");
  if(!el)return;
  var txt=(el.textContent||"").replace(/\s+/g," ").trim();
  el.setAttribute("aria-label",txt);
  el.textContent="";
  var chars=[];
  for(var i=0;i<txt.length;i++){
    if(txt[i]===" "){el.appendChild(document.createTextNode(" "));continue;}
    var sp=document.createElement("span");
    sp.textContent=txt[i];
    sp.style.opacity="0";
    sp.style.color="transparent";
    el.appendChild(sp);
    chars.push(sp);
  }
  lines.push({chars:chars,rule:rule,shown:-1});
});
if(!lines.length)return;

var PAUSE=0.06,slot=1/lines.length,wp=slot*(1-PAUSE);
var rects=null,nbRect=null;

function measure(){
  nbRect=notebook.getBoundingClientRect();
  rects=lines.map(function(l){
    return l.chars.map(function(s){
      var r=s.getBoundingClientRect();
      if(r.width>0&&r.height>0){
        return{right:r.right-nbRect.left,midY:r.top-nbRect.top+r.height*0.5};
      }
      return null;
    }).filter(Boolean);
  });
}

function prog(){
  var secTop=section.offsetTop;
  var scrollable=section.offsetHeight-window.innerHeight;
  if(scrollable<=0)return 1;
  var scrolled=window.scrollY-secTop;
  return Math.max(0,Math.min(1,scrolled/scrollable));
}

function tick(){
  if(!rects||!nbRect)measure();
  var p=prog();
  var px=0,py=0,on=false;

  for(var idx=0;idx<lines.length;idx++){
    var ln=lines[idx];
    var loc=Math.max(0,Math.min(1,(p-idx*slot)/wp));
    var cnt=Math.round(loc*ln.chars.length);

    if(cnt!==ln.shown){
      for(var j=0;j<ln.chars.length;j++){
        if(j<cnt){
          ln.chars[j].style.opacity="1";
          ln.chars[j].style.color="#1c1e21";
        }else{
          ln.chars[j].style.opacity="0";
          ln.chars[j].style.color="transparent";
        }
      }
      ln.shown=cnt;
    }

    if(ln.rule)ln.rule.style.transform="scaleX("+loc.toFixed(4)+")";

    if(loc>0&&loc<1&&cnt>0&&rects[idx]&&rects[idx][cnt-1]){
      var pt=rects[idx][cnt-1];
      px=pt.right+2;
      py=pt.midY;
      on=true;
    }
  }

  if(notebook&&!reduce){
    // Убрал покачивание блокнота — оно ломает координаты ручки (position:absolute внутри sticky+transform)
    // Текст и ручка теперь работают стабильно внутри неподвижного .notebook
  }

  if(pen){
    pen.style.opacity=on?"1":"0";
    if(on){
      var tiltPen=-14+Math.sin(p*90)*1.5;
      pen.style.transform="translate("+px+"px,"+py+"px) rotate("+tiltPen+"deg)";
    }
  }

  if(notebook&&!reduce){
    var vw=window.innerWidth;
    var x=Math.sin(p*Math.PI*2)*(vw*0.18);
    var y=Math.cos(p*Math.PI*1.5)*60;
    var rz=-4+Math.sin(p*Math.PI*2)*14;
    var ry=Math.sin(p*Math.PI*2)*35;
    var rx=Math.cos(p*Math.PI*1.5)*18;
    var sc=1+Math.sin(p*Math.PI)*0.12;
    notebook.style.transform="perspective(900px) translate3d("+x+"px,"+y+"px,0) rotateX("+rx+"deg) rotateY("+ry+"deg) rotateZ("+rz+"deg) scale("+sc+")";
  }
}

var q=false;
function onScroll(){
  if(q)return;
  q=true;
  requestAnimationFrame(function(){q=false;tick();});
}

function init(){
  measure();
  tick();
  if(document.fonts&&document.fonts.ready){
    document.fonts.ready.then(function(){rects=null;nbRect=null;tick();}).catch(function(){});
  }
  setTimeout(function(){rects=null;nbRect=null;tick();},250);
}

window.addEventListener("scroll",onScroll,{passive:true});
window.addEventListener("resize",function(){rects=null;nbRect=null;tick();});
window.addEventListener("load",function(){rects=null;nbRect=null;tick();});

if(reduce){
  lines.forEach(function(l){
    l.chars.forEach(function(s){s.style.opacity="1";s.style.color="#1c1e21";});
    if(l.rule)l.rule.style.transform="scaleX(1)";
  });
  if(pen)pen.style.display="none";
  return;
}

function start(){
  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",function(){setTimeout(init,50);});
  }else{
    setTimeout(init,50);
  }
}
start();
})();
