(function(){
"use strict";

var section=document.getElementById("notebook");
if(!section)return;
var notebook=section.querySelector(".notebook");
if(!notebook)return;
var pen=notebook.querySelector(".notebook__pen");
var items=[].slice.call(notebook.querySelectorAll(".notebook__item"));
if(!items.length)return;

var reduce=false;
try{reduce=window.matchMedia("(prefers-reduced-motion:reduce)").matches;}catch(e){}

var lines=[];
items.forEach(function(li){
  var el=li.querySelector(".notebook__item-text");
  var rule=li.querySelector(".notebook__item-line");
  if(!el)return;
  var txt=(el.textContent||"").trim();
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
  lines.push({el:el,rule:rule,chars:chars,shown:-1});
});
if(!lines.length)return;

if(reduce){
  lines.forEach(function(l){
    l.chars.forEach(function(s){s.style.opacity="1";s.style.color="#1c1e21";});
    if(l.rule)l.rule.style.transform="scaleX(1)";
  });
  if(pen)pen.style.display="none";
  return;
}

var nbRect=null;
function getPenPos(charEl){
  if(!nbRect)nbRect=notebook.getBoundingClientRect();
  var r=charEl.getBoundingClientRect();
  return{x:r.right-nbRect.left+2,y:r.top-nbRect.top+r.height*0.5};
}

var PAUSE=0.06;
var slot=1/lines.length;
var writePart=slot*(1-PAUSE);
var rects=null;

function measure(){
  nbRect=notebook.getBoundingClientRect();
  rects=lines.map(function(l){
    return l.chars.map(function(s){
      var r=s.getBoundingClientRect();
      if(!r.width&&!r.height){
        r={left:s.offsetLeft,top:s.offsetTop,right:s.offsetLeft+1,bottom:s.offsetTop+1};
      }
      if(r.width>0||r.height>0){
        return{x:r.left-nbRect.left,y:r.top-nbRect.top+r.height*0.5,
               right:r.right-nbRect.left,midY:r.top-nbRect.top+r.height*0.5};
      }
      return{x:r.left-nbRect.left,y:r.top-nbRect.top+8,
             right:r.right-nbRect.left||r.left-nbRect.left+10,midY:r.top-nbRect.top+4};
    });
  });
}

function prog(){
  var r=section.getBoundingClientRect();
  var h=r.height;
  var v=window.innerHeight;
  if(h<=v)return 1;
  var s=r.top;
  var e=h-v;
  if(e<=0)return 0;
  return Math.max(0,Math.min(1,-s/e));
}

function tick(){
  if(!rects||!nbRect){measure();}
  var p=prog();
  if(tick.call._lastP!==p){
    if(typeof console!=="undefined")console.log("[notebook] p="+p.toFixed(3)+" s.top="+section.getBoundingClientRect().top.toFixed(0));
    tick.call._lastP=p;
  }
  var px=0,py=0,on=false;

  for(var idx=0;idx<lines.length;idx++){
    var ln=lines[idx];
    var loc=Math.max(0,Math.min(1,(p-idx*slot)/writePart));
    var cnt=Math.round(loc*ln.chars.length);
    cnt=Math.max(0,Math.min(ln.chars.length,cnt));

    if(cnt!==ln.shown){
      for(var i=0;i<ln.chars.length;i++){
        ln.chars[i].style.opacity=i<cnt?"1":"0";
        if(i<cnt){ln.chars[i].style.color="#1c1e21";}
        else{ln.chars[i].style.color="transparent";}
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

    // Покачивание блокнота при скролле
    var sway=Math.sin(p*Math.PI*2)*8;
    var tilt=-2+Math.sin(p*Math.PI*3)*1.8;
    var lift=Math.cos(p*Math.PI*2)*5;
    if(notebook&&!reduce){
      notebook.style.transform='translate('+sway+'px,'+lift+'px) rotate('+tilt+'deg)';
    }

    if(pen){
    pen.style.opacity=on?"1":"0";
    if(on){
      var tilt=-14+Math.sin(p*90)*1.5;
      pen.style.transform="translate("+px+"px,"+py+"px) rotate("+tilt+"deg)";
    }
  }

  // Покачивание блокнота при скролле
  var sway=Math.sin(p*Math.PI*3)*6;
  var tiltSway=-2+Math.sin(p*Math.PI*2)*1.5;
  var lift=Math.cos(p*Math.PI*2)*4;
  if(p<1||p>0){
    notebook.style.transform="translate("+sway+"px,"+lift+"px) rotate("+tiltSway+"deg)";
  }else{
    notebook.style.transform="";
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

setTimeout(function(){
  measure();
  tick();
},50);
})();
