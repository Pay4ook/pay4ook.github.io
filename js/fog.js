(function () {
  var V = 'fog4';
  if (window.__fxFog === V) return;
  window.__fxFog = V;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function isLite() { return window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4; }
  function boot() {
    var old = document.getElementById('fx-fog'); if (old) old.remove();
    var rc = document.getElementById('reactor-bg'); if (rc) rc.remove();
    var st = document.createElement('style');
    st.textContent = '' +
      '#fx-fog{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;}' +
      '#fx-fog>div{position:absolute;inset:-20%;transform:translate3d(var(--mx,0px),var(--py,0px),0);}' +
      '.fg-base{background:linear-gradient(180deg,#ffffff 0%,#fbf8f2 42%,#f3eee5 100%);transform:none;}' +
      '.fg-smoke,.fg-hi,.fg-plume,.fg-glow{background-size:170% 170%;background-repeat:no-repeat;}' +
      '.fg-smoke{filter:blur(54px);}' +
      '.s1{background-image:radial-gradient(46% 26% at 34% 30%, rgba(186,174,156,.52), rgba(186,174,156,0) 72%);opacity:.78;animation:fgA 64s ease-in-out infinite alternate;}' +
      '.s2{background-image:radial-gradient(52% 30% at 74% 48%, rgba(172,160,142,.46), rgba(172,160,142,0) 72%);opacity:.72;animation:fgB 82s ease-in-out infinite alternate,fgBreath 26s ease-in-out infinite alternate;}' +
      '.s3{background-image:radial-gradient(44% 24% at 48% 76%, rgba(196,184,166,.48), rgba(196,184,166,0) 72%);opacity:.74;animation:fgC 70s ease-in-out infinite alternate;}' +
      '.s4{background-image:radial-gradient(30% 16% at 18% 62%, rgba(160,148,130,.40), rgba(160,148,130,0) 72%);opacity:.66;animation:fgB 96s ease-in-out infinite alternate;}' +
      '.s5{background-image:radial-gradient(28% 15% at 62% 22%, rgba(150,138,120,.34), rgba(150,138,120,0) 72%);opacity:.60;animation:fgA 88s ease-in-out infinite alternate,fgBreath 34s ease-in-out infinite alternate;}' +
      '.fg-hi{filter:blur(38px);}' +
      '.h1{background-image:radial-gradient(34% 18% at 36% 26%, rgba(255,255,255,.95), rgba(255,255,255,0) 70%);opacity:.9;animation:fgC 58s ease-in-out infinite alternate;}' +
      '.h2{background-image:radial-gradient(38% 20% at 76% 44%, rgba(255,255,255,.90), rgba(255,255,255,0) 70%);opacity:.85;animation:fgA 76s ease-in-out infinite alternate;}' +
      '.fg-plume{filter:blur(30px);}' +
      '.p1{background-image:radial-gradient(56% 11% at 50% 50%, rgba(178,166,148,.42), rgba(178,166,148,0) 72%);opacity:.55;transform:translate3d(var(--mx,0px),var(--py,0px),0) rotate(-16deg);animation:fgB 74s ease-in-out infinite alternate;}' +
      '.p2{background-image:radial-gradient(50% 10% at 50% 50%, rgba(196,184,166,.38), rgba(196,184,166,0) 72%);opacity:.5;transform:translate3d(var(--mx,0px),var(--py,0px),0) rotate(12deg);animation:fgC 92s ease-in-out infinite alternate;}' +
      '.g1{background-image:radial-gradient(46% 38% at 62% 26%, rgba(198,150,92,.10), rgba(198,150,92,0) 70%);animation:fgB 52s ease-in-out infinite alternate;}' +
      '.g2{background-image:radial-gradient(52% 40% at 50% 84%, rgba(122,82,48,.08), rgba(122,82,48,0) 72%);animation:fgC 58s ease-in-out infinite alternate;}' +
      '.fg-rays{background:linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.35) 50%, rgba(255,255,255,0) 58%);mix-blend-mode:screen;opacity:.4;animation:fgRays 34s ease-in-out infinite alternate;}' +
      '.fg-grain{background-image:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'180\' height=\'180\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'2\'/></filter><rect width=\'180\' height=\'180\' filter=\'url(%23n)\' opacity=\'0.55\'/></svg>");opacity:.05;mix-blend-mode:multiply;transform:none;}' +
      '.fg-vig{background:radial-gradient(120% 90% at 50% 42%, rgba(0,0,0,0) 58%, rgba(120,90,50,.08) 100%);transform:none;}' +
      '#fx-fog.lite .fg-smoke{filter:blur(34px);}' +
      '#fx-fog.lite .fg-hi{filter:blur(26px);}' +
      '#fx-fog.lite .fg-plume{filter:blur(20px);}' +
      '#fx-fog.paused *{animation-play-state:paused;}' +
      '@keyframes fgA{from{background-position:12% 24%;}to{background-position:88% 62%;}}' +
      '@keyframes fgB{from{background-position:86% 40%;}to{background-position:14% 72%;}}' +
      '@keyframes fgC{from{background-position:40% 82%;}to{background-position:64% 18%;}}' +
      '@keyframes fgBreath{from{opacity:.55;}to{opacity:.85;}}' +
      '@keyframes fgRays{from{opacity:.22;}to{opacity:.5;}}' +
      '@media (prefers-reduced-motion: reduce){#fx-fog *{animation:none !important;}}' +
      'main,footer{position:relative;z-index:1;}header,.site-header{position:relative;z-index:50;}section{background:transparent !important;}' +
      'html{scrollbar-color:#a67c52 #efe7d8;scrollbar-width:thin;}' +
      '::-webkit-scrollbar{width:10px;}' +
      '::-webkit-scrollbar-track{background:#efe7d8;}' +
      '::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #efe7d8;}' +
      '::-webkit-scrollbar-thumb:hover{background:#8b6d47;}';
    document.head.appendChild(st);
    var w = document.createElement('div');
    w.id = 'fx-fog'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML =
      '<div class="fg-base"></div>' +
      '<div class="fg-smoke s1" data-d="1"></div>' +
      '<div class="fg-smoke s2" data-d="1.4"></div>' +
      '<div class="fg-smoke s3" data-d="0.8"></div>' +
      '<div class="fg-smoke s4" data-d="1.8"></div>' +
      '<div class="fg-smoke s5" data-d="2.2"></div>' +
      '<div class="fg-hi h1" data-d="1.2"></div>' +
      '<div class="fg-hi h2" data-d="1.6"></div>' +
      '<div class="fg-plume p1" data-d="0.6"></div>' +
      '<div class="fg-plume p2" data-d="2"></div>' +
      '<div class="fg-glow g1" data-d="0.5"></div>' +
      '<div class="fg-glow g2" data-d="0.7"></div>' +
      '<div class="fg-rays"></div><div class="fg-grain"></div><div class="fg-vig"></div>';
    document.body.insertBefore(w, document.body.firstChild);
    var layers = [].slice.call(w.querySelectorAll('[data-d]'));
    var extra = [].slice.call(w.querySelectorAll('.s4,.s5,.p2,.h2'));
    var tick = false, mx = 0;
    function upd() {
      tick = false;
      var y = window.scrollY || 0;
      for (var i = 0; i < layers.length; i++) {
        var d = +layers[i].getAttribute('data-d');
        layers[i].style.setProperty('--py', (-y * 0.03 * d).toFixed(1) + 'px');
        layers[i].style.setProperty('--mx', (mx * 10 * d).toFixed(1) + 'px');
      }
    }
    function req() { if (!tick) { tick = true; requestAnimationFrame(upd); } }
    function applyLite() {
      var L = isLite();
      w.classList.toggle('lite', L);
      for (var i = 0; i < extra.length; i++) extra[i].style.display = L ? 'none' : '';
    }
    applyLite();
    if (!reduce) {
      window.addEventListener('scroll', req, { passive: true });
      window.addEventListener('pointermove', function (e) { mx = (e.clientX / window.innerWidth - 0.5) * 2; req(); }, { passive: true });
      upd();
    }
    window.addEventListener('resize', function () { applyLite(); req(); });
    document.addEventListener('visibilitychange', function () { w.classList.toggle('paused', document.hidden); });
    console.info('[fog] ' + V + ' layers=' + w.children.length + ' lite=' + isLite());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
