(function(){
"use strict";

var section=document.getElementById("notebook");
console.log("[notebook] section:", section);
if(!section) return;

var notebook=section.querySelector(".notebook");
console.log("[notebook] notebook:", notebook);
if(!notebook) return;

var pen=notebook.querySelector(".notebook__pen");
console.log("[notebook] pen:", pen);

var raw=notebook.querySelectorAll(".notebook__item");
console.log("[notebook] raw items:", raw.length);
if(!raw.length) return;

var lines=[];
[].slice.call(raw).forEach(function(li){
  var el=li.querySelector(".notebook__item-text");
  var rule=li.querySelector(".notebook__item-line");
  if(!el){ console.log("[notebook] no el, skipping"); return; }
  var txt=el.textContent||"";
  console.log("[notebook] txt:", txt);
  el.setAttribute("aria-label",txt);
  el.textContent="";
  var chars=[];
  for(var i=0;i<txt.length;i++){
    if(txt[i]===" "){el.appendChild(document.createTextNode(" "));continue;}
    var sp=document.createElement("span");
    sp.textContent=txt[i];
    sp.style.color="#2e363f";
    sp.style.opacity="0";
    sp.setAttribute("aria-hidden","true");
    el.appendChild(sp);
    chars.push(sp);
  }
  console.log("[notebook] chars:", chars.length);
  lines.push({el:el,rule:rule,chars:chars,shown:-1});
});
console.log("[notebook] lines:", lines.length);
if(!lines.length) return;

var PAUSE=0.06,slot=1/lines.length,wp=slot*(1-PAUSE);
var rects=null;
var nbRect=null;

function measure(){
  nbRect=notebook.getBoundingClientRect();
  console.log("[notebook] measure nbRect:", nbRect);
  rects=lines.map(function(l){
    return l.chars.map(function(s){
      var r=s.getBoundingClientRect();
      if(r.width>0&&r.height>0){
        return{
          right:r.right-nbRect.left,
          midY:r.top-nbRect.top+r.height*0.5
        };
      }
      return null;
    }).filter(Boolean);
  });
  console.log("[notebook] rects ready:", rects.length);
}

function prog(){
  var r=section.getBoundingClientRect();
  var h=r.height;
  var v=window.innerHeight;
  if(h<=v){ console.log("[notebook] h<=v, return 1"); return 1; }
  var s=r.top;
  var e=h-v;
  if(e<=0){ console.log("[notebook] e<=0, return 0-1 based on top/v"); return Math.max(0,Math.min(1,-s/v)); }
  var result=Math.max(0,Math.min(1,-s/e));
  console.log("[notebook] progress:", result, "h:", h, "v:", v, "s:", s, "e:", e);
  return result;
}

var tickCount=0;
function tick(){
  tickCount++;
  if(tickCount<=3||tickCount%10===0) console.log("[notebook] tick #"+tickCount);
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
      if(tickCount<=3) console.log("[notebook] line "+idx+": loc="+loc+" cnt="+cnt);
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

setTimeout(function(){
  console.log("[notebook] init called");
  measure();
  tick();
},50);
})();
