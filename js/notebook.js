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
  lines.push({chars:chars,rule:rule,done:false});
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

function writeLine(idx,callback){
  if(idx>=lines.length){if(pen)pen.style.opacity="0";if(callback)callback();return;}
  var ln=lines[idx];
  if(ln.done){writeLine(idx+1,callback);return;}
  var ci=0;
  var total=ln.chars.length;
  var iv=setInterval(function(){
    if(ci<total){
      ln.chars[ci].style.opacity="1";
      ln.chars[ci].style.color="#1c1e21";
      var pos=getPenPos(ln.chars[ci]);
      if(pen){
        pen.style.opacity="1";
        var tilt=-14+Math.sin(ci*0.3)*1.5;
        pen.style.transform="translate("+pos.x+"px,"+pos.y+"px) rotate("+tilt+"deg)";
      }
      if(ln.rule)ln.rule.style.transform="scaleX("+((ci+1)/total).toFixed(4)+")";
      ci++;
    }else{
      clearInterval(iv);
      ln.done=true;
      setTimeout(function(){writeLine(idx+1,callback);},200);
    }
  },45);
}

var started=false;
function start(){
  if(started)return;
  started=true;
  nbRect=notebook.getBoundingClientRect();
  writeLine(0);
}

if("IntersectionObserver"in window){
  var obs=new IntersectionObserver(function(entries){
    if(entries[0].isIntersecting){obs.disconnect();start();}
  },{threshold:0.3});
  obs.observe(notebook);
}else{
  start();
}

if(document.fonts&&document.fonts.ready){
  document.fonts.ready.then(function(){nbRect=null;});
}
})();
