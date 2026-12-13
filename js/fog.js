(function () {
  var V = 'fog1';
  if (window.__fxFog === V) return;
  window.__fxFog = V;
  function boot() {
    var old = document.getElementById('reactor-bg'); if (old) old.remove();
    var st = document.createElement('style');
    st.textContent = '' +
      '#fx-fog{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;}' +
      '#fx-fog>div{position:absolute;inset:-12%;}' +
      '.fg-base{background:linear-gradient(180deg,#fbf7ef 0%,#f4ecdd 48%,#eadfc8 100%);}' +
      '.fg-glow,.fg-mist{background-size:150% 150%;background-repeat:no-repeat;transform:translate3d(0,var(--py,0px),0);}' +
      '.g1{background-image:radial-gradient(46% 38% at 60% 30%, rgba(198,150,92,.34), rgba(198,150,92,0) 70%);animation:fgP1 46s ease-in-out infinite alternate;}' +
      '.g2{background-image:radial-gradient(40% 34% at 30% 50%, rgba(166,124,82,.22), rgba(166,124,82,0) 70%);animation:fgP2 58s ease-in-out infinite alternate;}' +
      '.g3{background-image:radial-gradient(52% 40% at 50% 80%, rgba(122,82,48,.20), rgba(122,82,48,0) 72%);animation:fgP3 52s ease-in-out infinite alternate;}' +
      '.fg-mist{filter:blur(64px);opacity:.55;}' +
      '.m1{background-image:radial-gradient(38% 22% at 40% 40%, rgba(255,255,255,.85), rgba(255,255,255,0) 70%);animation:fgP2 70s linear infinite alternate;}' +
      '.m2{background-image:radial-gradient(44% 24% at 70% 55%, rgba(255,252,246,.80), rgba(255,252,246,0) 70%);animation:fgP1 84s linear infinite alternate;}' +
      '.m3{background-image:radial-gradient(36% 20% at 50% 75%, rgba(255,255,255,.70), rgba(255,255,255,0) 70%);animation:fgP3 64s linear infinite alternate;}' +
      '.fg-rays{background:linear-gradient(115deg, rgba(255,246,230,0) 42%, rgba(255,246,230,.35) 50%, rgba(255,246,230,0) 58%);mix-blend-mode:screen;opacity:.5;animation:fgRays 30s ease-in-out infinite alternate;}' +
      '.fg-grain{background-image:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'180\' height=\'180\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'2\'/></filter><rect width=\'180\' height=\'180\' filter=\'url(%23n)\' opacity=\'0.55\'/></svg>");opacity:.05;mix-blend-mode:multiply;}' +
      '.fg-vig{background:radial-gradient(120% 90% at 50% 42%, rgba(0,0,0,0) 55%, rgba(120,90,50,.10) 100%);}' +
      '@keyframes fgP1{from{background-position:20% 20%;}to{background-position:80% 60%;}}' +
      '@keyframes fgP2{from{background-position:80% 40%;}to{background-position:20% 70%;}}' +
      '@keyframes fgP3{from{background-position:40% 80%;}to{background-position:60% 20%;}}' +
      '@keyframes fgRays{from{opacity:.30;}to{opacity:.60;}}' +
      '@media (prefers-reduced-motion: reduce){#fx-fog *{animation:none !important;}}' +
      'main,footer{position:relative;z-index:1;}header,.site-header{position:relative;z-index:50;}section{background:transparent !important;}';
    document.head.appendChild(st);
    var w = document.createElement('div');
    w.id = 'fx-fog'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<div class="fg-base"></div><div class="fg-glow g1"></div><div class="fg-glow g2"></div><div class="fg-glow g3"></div><div class="fg-mist m1"></div><div class="fg-mist m2"></div><div class="fg-mist m3"></div><div class="fg-rays"></div><div class="fg-grain"></div><div class="fg-vig"></div>';
    document.body.insertBefore(w, document.body.firstChild);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var layers = w.querySelectorAll('.fg-glow,.fg-mist'), tick = false;
      var upd = function () {
        tick = false; var y = window.scrollY || 0;
        for (var i = 0; i < layers.length; i++) layers[i].style.setProperty('--py', (-y * ((i % 3 + 1) * 0.02)).toFixed(1) + 'px');
      };
      window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
      upd();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();