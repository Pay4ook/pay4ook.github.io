(function () {
  var V = '1220';
  if (window.__siteFx === V) return; window.__siteFx = V;
  function showErr(m){var b=document.getElementById('fx-badge')||(function(){var d=document.createElement('div');d.id='fx-badge';document.body.appendChild(d);return d})();b.style.cssText='position:fixed;right:12px;bottom:12px;z-index:99999;background:#8a1f1f;color:#fff;font:12px/1.3 monospace;padding:8px 10px;border-radius:6px;max-width:70vw;white-space:pre-wrap;';b.textContent='FX ERR: '+m;}
  function boot(){
    document.querySelectorAll('#reactor-bg,.works-bg,[class*="glow-blob"],[class*="constellation"]').forEach(function(n){n.remove();});
    var css='html,body{background:#f5f0e8;}main,footer{position:relative;z-index:1;}header,.site-header{position:relative;z-index:50;}section,#works,#works .wrap,#works .section-head{background:transparent!important;}#reactor-bg{position:fixed;inset:0;z-index:0;pointer-events:none;}#works{position:relative;overflow:hidden;}.works-row{display:flex;gap:24px;justify-content:center;align-items:stretch;flex-wrap:wrap;margin:36px auto 56px;max-width:1200px;padding:0 24px;position:relative;z-index:2;}.works-row .preview-window{position:static!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;transform:none!important;width:100%!important;min-width:0;max-width:none;aspect-ratio:16/10;height:auto!important;max-height:none!important;overflow:hidden;border-radius:12px;box-shadow:0 18px 50px rgba(60,42,20,.18);border:1px solid rgba(160,150,135,.4);background:#fbf7ef;}.works-row .preview-window img{width:100%!important;height:100%!important;object-fit:cover;display:block;}.works-row a.demo-card-link{display:block;position:relative;pointer-events:auto!important;text-decoration:none;color:inherit;flex:0 1 calc(33.333% - 16px);min-width:240px;max-width:380px;transition:transform .35s cubic-bezier(.2,.8,.2,1);}.works-row a.demo-card-link:hover{transform:translateY(-6px);}.works-row a.demo-card-link .preview-window{pointer-events:auto!important;cursor:pointer;}.works-row a.demo-card-link:hover .preview-window{box-shadow:0 26px 60px rgba(60,42,20,.26);}.demo-card-cta{position:absolute;right:10px;bottom:10px;z-index:3;background:#241c12;color:#f5f0e8;font:600 11px/1 system-ui;padding:7px 10px;border-radius:999px;opacity:0;transform:translateY(6px);transition:.3s;pointer-events:none;}.works-row a.demo-card-link:hover .demo-card-cta{opacity:1;transform:none;}#works [data-fx-hidden]{display:none!important;}::-webkit-scrollbar{width:10px;}::-webkit-scrollbar-track{background:#efe7d8;}::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #efe7d8;}html{scrollbar-color:#a67c52 #efe7d8;scrollbar-width:thin;}.pw-bar{display:flex;align-items:center;gap:6px;padding:9px 12px;background:#fbf7ef;border-bottom:1px solid rgba(160,150,135,.35);font:600 11px/1 system-ui;color:#5c4a32;letter-spacing:.06em;}.pw-bar .d{width:8px;height:8px;border-radius:50%;}.pw-bar .r{background:#e0574f;}.pw-bar .y{background:#e8b64c;}.pw-bar .g{background:#5fb75f;}.pw-bar em{font-style:normal;margin-left:6px;}#fx-badge{position:fixed;right:12px;bottom:12px;z-index:9999;background:#241c12;color:#f5f0e8;font:11px/1 monospace;padding:6px 9px;border-radius:6px;cursor:pointer;opacity:.85;}';
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    var badge=document.createElement('div');badge.id='fx-badge';badge.textContent='fx '+V;badge.onclick=function(){badge.remove();};document.body.appendChild(badge);
    var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function lum(c){var m=c.match(/\d+/g);if(!m)return 1;return (0.2126*+m[0]+0.7152*+m[1]+0.0722*+m[2])/255;}
    function isSolid(c){return c&&c!=='transparent'&&c!=='rgba(0, 0, 0, 0)';}
    function fixContrast(){document.querySelectorAll('section h1,section h2,section h3,section h4,section h5,section p,section li,section span,section a,section strong,section em,section .lead').forEach(function(el){var m=getComputedStyle(el).color.match(/\d+/g);if(!m)return;if(!(+m[0]>190&&+m[1]>190&&+m[2]>190))return;var p=el,dark=false;while(p&&p.tagName!=='SECTION'&&p.tagName!=='BODY'){var bg=getComputedStyle(p).backgroundColor;if(isSolid(bg)){dark=lum(bg)<0.5;break;}p=p.parentElement;}if(dark)return;el.style.setProperty('color',/H[1-5]/.test(el.tagName)?'#241c12':'#4a3b28','important');});}
    var canvas=document.createElement('canvas');canvas.id='reactor-bg';document.body.appendChild(canvas);
    var ctx=canvas.getContext('2d'),dpr=Math.min(window.devicePixelRatio||1,1.5),W=0,H=0,parts=[],mouse={x:-9999,y:-9999},scrollTarget=0,lastScroll=0;
    function size(){W=window.innerWidth;H=window.innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);}
    function make(){var n=W<768?34:64;parts=[];for(var i=0;i<n;i++)parts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,r:1.6+Math.random()*1.8});}
    size();make();
    window.addEventListener('pointermove',function(e){mouse.x=e.clientX;mouse.y=e.clientY;});
    window.addEventListener('pointerleave',function(){mouse.x=-9999;mouse.y=-9999;});
    window.addEventListener('scroll',function(){scrollTarget=window.scrollY*.15;},{passive:true});
    var rT;window.addEventListener('resize',function(){clearTimeout(rT);rT=setTimeout(function(){size();make();},150);});
    function drawInfra(){var s=(window.scrollY*.04)%H;ctx.save();ctx.strokeStyle='rgba(150,140,125,0.22)';ctx.lineWidth=1.2;var ex=W*.16,ey=(H*.88+s)%H,k=1.3;ctx.beginPath();ctx.moveTo(ex-40*k,ey);ctx.lineTo(ex-12*k,ey-90*k);ctx.lineTo(ex-4*k,ey-150*k);ctx.lineTo(ex,ey-172*k);ctx.lineTo(ex+4*k,ey-150*k);ctx.lineTo(ex+12*k,ey-90*k);ctx.lineTo(ex+40*k,ey);ctx.moveTo(ex-28*k,ey-30*k);ctx.lineTo(ex+28*k,ey-30*k);ctx.moveTo(ex-17*k,ey-80*k);ctx.lineTo(ex+17*k,ey-80*k);ctx.moveTo(ex-8*k,ey-120*k);ctx.lineTo(ex+8*k,ey-120*k);ctx.stroke();var ox=W*.84,oy=(H*.88+s)%H;ctx.strokeRect(ox-50,oy-160,100,160);for(var r=0;r<7;r++)for(var c=0;c<4;c++)ctx.strokeRect(ox-42+c*22,oy-150+r*22,13,15);ctx.setLineDash([5,7]);ctx.beginPath();ctx.arc(W*.5,(H*.95+s)%H,150,Math.PI,0);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='rgba(150,140,125,0.14)';ctx.beginPath();ctx.arc(W*.3,(H*.3+s)%H,70,0,6.2832);ctx.stroke();ctx.beginPath();ctx.arc(W*.72,(H*.4+s)%H,90,0,6.2832);ctx.stroke();ctx.restore();}
    function drawReactor(){ctx.clearRect(0,0,W,H);drawInfra();
      var glows=[[0.2,0.3],[0.7,0.55],[0.45,0.8],[0.85,0.2]];
      glows.forEach(function(g,i){var pulse=0.08+0.04*Math.sin(performance.now()/900+i*1.7);var grd=ctx.createRadialGradient(W*g[0],H*g[1],0,W*g[0],H*g[1],260);grd.addColorStop(0,'rgba(166,124,82,'+pulse.toFixed(3)+')');grd.addColorStop(1,'rgba(166,124,82,0)');ctx.fillStyle=grd;ctx.fillRect(W*g[0]-260,H*g[1]-260,520,520);});
      var sd=scrollTarget-lastScroll;lastScroll=scrollTarget;var i,j,p,q,d;for(i=0;i<parts.length;i++){p=parts[i];if(!reduce){p.y=(p.y+sd+H)%H;p.x+=p.vx;p.y+=p.vy;if(p.y<0)p.y+=H;if(p.y>H)p.y-=H;if(p.x<0||p.x>W)p.vx*=-1;var dx=p.x-mouse.x,dy=p.y-mouse.y;d=Math.hypot(dx,dy);if(d<150&&d>0.01){p.x+=(dx/d)*.8;p.y+=(dy/d)*.8;}}}for(i=0;i<parts.length;i++)for(j=i+1;j<parts.length;j++){p=parts[i];q=parts[j];d=Math.hypot(p.x-q.x,p.y-q.y);if(d<120){ctx.strokeStyle='rgba(150,140,125,'+(0.42*(1-d/120)).toFixed(3)+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}}for(i=0;i<parts.length;i++){p=parts[i];ctx.save();ctx.shadowColor='rgba(150,140,125,.6)';ctx.shadowBlur=5;ctx.fillStyle='#ffffff';ctx.strokeStyle='rgba(150,140,125,.4)';ctx.lineWidth=.5;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.2832);ctx.fill();ctx.stroke();ctx.restore();}}
    var MAP={'PCMASTER':'https://pay4ook.github.io/pcs/','IRONFORGE':'https://pay4ook.github.io/fitness/','NOCTURNE':'https://pay4ook.github.io/fitness/','ЗЁРНА':'https://pay4ook.github.io/zerna/','ZERNA':'https://pay4ook.github.io/zerna/','STORE':'https://t.me/Store12p_bot','HEALT':'https://t.me/healt12p_bot'};
    var NAMES={'PCMASTER':'PCMASTER','IRONFORGE':'IRONFORGE','NOCTURNE':'NOCTURNE','ЗЁРНА':'Зёрна','ZERNA':'Zerna','STORE':'Store','HEALT':'Healt'};
    function key(t){t=(t||'').toUpperCase();for(var k in MAP)if(t.indexOf(k)!==-1)return k;return null;}
    var works=document.getElementById('works')||document.querySelector('section[id*="work"],section[id*="project"]')||(function(){var s=document.querySelectorAll('section');for(var i=0;i<s.length;i++)if(/Демонстрационные|Learning demos|Demonstration/i.test(s[i].textContent))return s[i];return null;})();
    if(works)works.id=works.id||'works';
    var worksRow=null,rowTy=0;
    var SLOTS=[{k:'PCMASTER',n:'PCMASTER'},{k:'IRONFORGE',n:'IRONFORGE'},{k:'ZERNA',n:'Zerna'}];
    var CFG={ PCMASTER:'assets/screenshots/pcs-preview.jpg', IRONFORGE:'assets/screenshots/fitness-preview.jpg', ZERNA:'assets/screenshots/zerna-preview.jpg' };
    var PFX=location.pathname.indexOf('/en/')===0?'../':'';
    var CAND={
PCMASTER:['assets/screens/pcmaster.png','assets/screens/pcmaster.jpg','assets/screenshots/pcmaster.png','assets/screenshots/pcmaster.jpg','assets/screens/pcs.png','assets/screens/pcs.jpg','assets/screenshots/pcs.png','assets/screenshots/pcs.jpg','assets/screenshots/pcs-preview.jpg'],
IRONFORGE:['assets/screens/fitness.png','assets/screens/fitness.jpg','assets/screens/nocturne.png','assets/screens/nocturne.jpg','assets/screenshots/fitness.png','assets/screenshots/fitness.jpg','assets/screens/ironforge.png','assets/screens/ironforge.jpg','assets/screenshots/fitness-preview.jpg'],
ZERNA:['assets/screens/zerna.png','assets/screens/zerna.jpg','assets/screenshots/zerna.png','assets/screenshots/zerna.jpg','assets/screens/coffee.png','assets/screens/coffee.jpg','assets/screenshots/zerna-preview.png','assets/screenshots/zerna-preview.jpg']};
    function ph(n){var c=document.createElement('canvas');c.width=640;c.height=400;var x=c.getContext('2d');x.fillStyle='#f5f0e8';x.fillRect(0,0,640,400);x.strokeStyle='rgba(166,124,82,.4)';x.lineWidth=2;x.strokeRect(24,24,592,352);x.fillStyle='#a67c52';x.font='600 44px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(n,320,200);return c.toDataURL();}
    function pick(k,cb){var list=(CFG[k]?[CFG[k]]:[]).concat(CAND[k]||[]);var i=0;(function nx(){if(i>=list.length){cb(null);return;}var im=new Image();im.onload=function(){cb(PFX+list[i]);};im.onerror=function(){i++;nx();};im.src=PFX+list[i];})();}
    function buildRow(){
      if(!works||worksRow)return;
      works.style.position='relative';works.style.overflow='hidden';
      var row=document.createElement('div');row.className='works-row';
      SLOTS.forEach(function(s){
        var a=document.createElement('a');a.className='demo-card-link';a.href=MAP[s.k];a.target='_blank';a.rel='noopener noreferrer';a.title=s.n;
        var w=document.createElement('div');w.className='preview-window';
        var bar=document.createElement('div');bar.className='pw-bar';bar.innerHTML='<span class="d r"></span><span class="d y"></span><span class="d g"></span><em>'+s.n+'</em>';
        var img=document.createElement('img');img.alt=s.n;img.src=ph(s.n);
        pick(s.k,function(src){if(src)img.src=src;});
        w.appendChild(bar);w.appendChild(img);a.appendChild(w);
        var cta=document.createElement('span');cta.className='demo-card-cta';cta.textContent=s.n+' \u2197';a.appendChild(cta);
        row.appendChild(a);
      });
      var head=works.querySelector('.section-head');
      if(head&&head.parentNode)head.parentNode.insertBefore(row,head.nextSibling);else works.insertBefore(row,works.firstChild);
      worksRow=row;
      Array.prototype.forEach.call(works.querySelectorAll('[class*="preview"],[class*="window"],[class*="work-shot"],[class*="media"],[class*="shot"],[class*="banner"]'),function(n){if(worksRow.contains(n))return;if(n.closest&&n.closest('.projects-list'))return;n.setAttribute('data-fx-hidden','1');n.style.display='none';});
    }
    function fixLinks(){if(!works)return;Array.prototype.forEach.call(works.querySelectorAll('a,button'),function(el){if(el.closest('.demo-card-link'))return;if(el.dataset.fx===V)return;var node=el,k=null,depth=0;while(node&&node!==works&&depth<5){k=key(node.textContent);if(k)break;node=node.parentElement;depth++;}if(!k)return;var url=MAP[k];var href=el.getAttribute?el.getAttribute('href'):null;var bad=!href||href==='#'||href==='/'||/pay4ook\.github\.io\/?(index\.html)?(#.*)?$/.test(href||'');if((k==='ЗЁРНА'||k==='ZERNA')&&href&&!bad&&href.indexOf('t.me')===-1)url=href;if(!url)return;if(el.tagName==='A'){el.href=url;el.target='_blank';el.rel='noopener noreferrer';}else{el.removeAttribute('onclick');el.onclick=function(ev){ev.preventDefault();window.open(url,'_blank','noopener');};}var t=(el.textContent||'').trim();if(t.length<=18&&/демо|demo|открыть|open|↗/i.test(t))el.textContent=NAMES[k]+' ↗';el.dataset.fx=V;});}
    buildRow();fixLinks();fixContrast();
    if(works&&'MutationObserver' in window){new MutationObserver(function(){if(worksRow)Array.prototype.forEach.call(worksRow.querySelectorAll('.preview-window'),normalize);}).observe(works,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}
    var worksActive=false;if(works&&'IntersectionObserver' in window)new IntersectionObserver(function(en){worksActive=en[0].isIntersecting;},{threshold:0}).observe(works);else worksActive=true;
    function updateWorks(){if(!worksRow||!worksActive||reduce)return;var r=works.getBoundingClientRect();var prog=Math.min(1,Math.max(0,(window.innerHeight*.5-r.top)/r.height));rowTy += ((prog - 0.5) * 56 - rowTy) * .15;worksRow.style.transform='translate3d(0,'+rowTy.toFixed(2)+'px,0)';}
    var raf=null;function loop(){drawReactor();updateWorks();raf=requestAnimationFrame(loop);}function start(){if(raf==null&&!reduce)raf=requestAnimationFrame(loop);}function stop(){if(raf!=null){cancelAnimationFrame(raf);raf=null;}}
    if(reduce){drawReactor();updateWorks();}else start();
    document.addEventListener('visibilitychange',function(){document.hidden?stop():start();});
    var ticks=0;var iv=setInterval(function(){fixLinks();fixContrast();if(++ticks>10)clearInterval(iv);},600);
  }
  function run(){try{boot();}catch(e){showErr(e&&e.message?e.message:String(e));}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
