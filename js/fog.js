(function () {
  var V = 'fog10';
  if (window.__fxFog === V) return;
  window.__fxFog = V;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isLite() {
    return window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
  }

  function boot() {
    var old = document.getElementById('fx-fog');
    if (old) old.remove();
    var reactor = document.getElementById('reactor-bg');
    if (reactor) reactor.remove();

    var style = document.createElement('style');
    style.textContent = [
      '#fx-fog{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;isolation:isolate;}',
      '#fx-fog>div{position:absolute;inset:-20%;will-change:transform;background-repeat:no-repeat;background-size:180% 170%;transform:translate3d(var(--mx,0px),var(--py,0px),0);}',
      '.fg-base{background:linear-gradient(180deg,#fcfaf6 0%,#f7f4ee 43%,#eeeae2 100%);transform:none;}',
      '.fg-smoke{filter:blur(44px);mix-blend-mode:multiply;}',
      '.s1{background-image:radial-gradient(48% 25% at 24% 34%,rgba(135,137,142,.30),rgba(135,137,142,0) 73%),radial-gradient(36% 18% at 42% 48%,rgba(165,157,147,.25),rgba(165,157,147,0) 72%),radial-gradient(42% 20% at 70% 38%,rgba(151,158,173,.17),rgba(151,158,173,0) 74%);opacity:.78;animation:fgDriftA 68s ease-in-out infinite alternate;}',
      '.s2{background-image:radial-gradient(52% 27% at 78% 54%,rgba(139,145,157,.25),rgba(139,145,157,0) 73%),radial-gradient(38% 18% at 57% 42%,rgba(179,169,156,.27),rgba(179,169,156,0) 72%),radial-gradient(30% 16% at 32% 70%,rgba(128,139,168,.13),rgba(128,139,168,0) 75%);opacity:.68;animation:fgDriftB 82s ease-in-out infinite alternate;}',
      '.s3{background-image:radial-gradient(46% 23% at 46% 80%,rgba(158,151,143,.28),rgba(158,151,143,0) 73%),radial-gradient(34% 15% at 67% 72%,rgba(119,133,167,.16),rgba(119,133,167,0) 74%);opacity:.72;animation:fgDriftC 74s ease-in-out infinite alternate;}',
      '.s4{background-image:radial-gradient(34% 16% at 14% 66%,rgba(123,129,140,.23),rgba(123,129,140,0) 74%),radial-gradient(30% 13% at 35% 55%,rgba(190,181,168,.22),rgba(190,181,168,0) 75%);opacity:.65;animation:fgDriftB 96s ease-in-out infinite alternate;}',
      '.fg-high{filter:blur(34px);mix-blend-mode:screen;}',
      '.h1{background-image:radial-gradient(36% 17% at 36% 29%,rgba(255,255,255,.72),rgba(255,255,255,0) 72%),radial-gradient(28% 12% at 55% 38%,rgba(226,232,246,.42),rgba(226,232,246,0) 74%);opacity:.68;animation:fgDriftC 58s ease-in-out infinite alternate;}',
      '.h2{background-image:radial-gradient(40% 18% at 77% 48%,rgba(255,255,255,.66),rgba(255,255,255,0) 72%),radial-gradient(30% 13% at 58% 57%,rgba(222,229,244,.38),rgba(222,229,244,0) 74%);opacity:.62;animation:fgDriftA 76s ease-in-out infinite alternate;}',
      '.fg-ribbon{filter:blur(27px);mix-blend-mode:multiply;}',
      '.r1{background-image:radial-gradient(58% 10% at 50% 48%,rgba(126,134,151,.23),rgba(126,134,151,0) 72%),radial-gradient(38% 8% at 55% 45%,rgba(192,183,170,.24),rgba(192,183,170,0) 75%);opacity:.58;transform:translate3d(var(--mx,0px),var(--py,0px),0) rotate(-13deg);animation:fgDriftB 78s ease-in-out infinite alternate;}',
      '.r2{background-image:radial-gradient(54% 9% at 50% 53%,rgba(151,151,154,.20),rgba(151,151,154,0) 72%),radial-gradient(34% 8% at 45% 55%,rgba(132,148,190,.17),rgba(132,148,190,0) 75%);opacity:.52;transform:translate3d(var(--mx,0px),var(--py,0px),0) rotate(15deg);animation:fgDriftC 92s ease-in-out infinite alternate;}',
      '.g1{background-image:radial-gradient(44% 34% at 65% 24%,rgba(117,139,202,.10),rgba(117,139,202,0) 73%);opacity:.85;animation:fgDriftA 54s ease-in-out infinite alternate;}',
      '.g2{background-image:radial-gradient(48% 38% at 28% 82%,rgba(168,160,151,.10),rgba(168,160,151,0) 74%);opacity:.8;animation:fgDriftC 63s ease-in-out infinite alternate;}',
      '.fg-rays{background:linear-gradient(116deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.14) 49%,rgba(224,231,246,.10) 52%,rgba(255,255,255,0) 61%);mix-blend-mode:screen;opacity:.22;animation:none;transform:none;}',
      '.fg-grain{background-image:repeating-radial-gradient(circle at 20% 30%,rgba(100,105,118,.05) 0 1px,transparent 1px 4px);opacity:.12;mix-blend-mode:multiply;transform:none;}',
      '.fg-vig{background:radial-gradient(125% 95% at 50% 42%,rgba(0,0,0,0) 59%,rgba(77,83,99,.055) 100%);transform:none;}',
      '#fx-fog.lite .fg-smoke{filter:blur(36px);}',
      '#fx-fog.lite .fg-high{filter:blur(24px);}',
      '#fx-fog.lite .fg-ribbon{filter:blur(19px);}',
      '#fx-fog.lite .s4,#fx-fog.lite .h2,#fx-fog.lite .r2{display:none;}',
      '#fx-fog.paused *{animation-play-state:paused!important;}',
      '.bg-star{animation:none!important;opacity:.62!important;}',
      '@keyframes fgDriftA{from{background-position:8% 28%;}to{background-position:92% 64%;}}',
      '@keyframes fgDriftB{from{background-position:88% 38%;}to{background-position:12% 76%;}}',
      '@keyframes fgDriftC{from{background-position:38% 86%;}to{background-position:68% 16%;}}',
      '@keyframes fgBreath{from{opacity:.50;}to{opacity:.82;}}',
      '@keyframes fgRays{from{opacity:.18;}to{opacity:.42;}}',
      '@media(prefers-reduced-motion:reduce){#fx-fog *{animation:none!important;}}',
      'main,footer{position:relative;z-index:1;}',
      'header,.site-header{position:relative;z-index:50;}',
      'section{background:transparent!important;}',
      '.contact{isolation:isolate;}',
      '.contact{isolation:isolate;}.contact-fog{position:absolute;inset:-12%;z-index:0;pointer-events:none;opacity:1;background:radial-gradient(ellipse 18% 42% at 8% 55%,rgba(255,255,255,.72) 0%,rgba(220,231,250,.58) 28%,rgba(190,207,237,.28) 55%,transparent 76%),radial-gradient(ellipse 22% 46% at 25% 42%,rgba(255,255,255,.76) 0%,rgba(218,230,250,.55) 30%,rgba(177,197,231,.25) 58%,transparent 78%),radial-gradient(ellipse 17% 39% at 44% 61%,rgba(250,252,255,.68) 0%,rgba(211,224,248,.46) 35%,transparent 77%),radial-gradient(ellipse 24% 48% at 68% 43%,rgba(255,255,255,.74) 0%,rgba(218,231,252,.54) 31%,rgba(175,197,234,.24) 59%,transparent 80%),radial-gradient(ellipse 18% 40% at 88% 62%,rgba(255,255,255,.7) 0%,rgba(216,229,250,.48) 34%,transparent 78%),radial-gradient(ellipse 30% 22% at 52% 82%,rgba(242,247,255,.54) 0%,rgba(203,218,245,.3) 45%,transparent 80%);filter:blur(5px);mix-blend-mode:screen;animation:fgContact 34s ease-in-out infinite alternate;}.contact>*:not(.contact-fog){position:relative;z-index:1;}',
      '.contact::after{z-index:0;}',
      '@keyframes fgContact{from{transform:translate3d(-5%,2%,0) scale(.96);opacity:.78;}to{transform:translate3d(5%,-3%,0) scale(1.10);opacity:1;}}',
      '#fx-fog.lite .contact-fog{filter:blur(5px);animation-duration:42s;}',
    ].join('');
    document.head.appendChild(style);

    var fog = document.createElement('div');
    fog.id = 'fx-fog';
    fog.setAttribute('aria-hidden', 'true');
    fog.innerHTML =
      '<div class="fg-base"></div>' +
      '<div class="fg-smoke s1" data-depth="1"></div>' +
      '<div class="fg-smoke s2" data-depth="1.4"></div>' +
      '<div class="fg-smoke s3" data-depth=".8"></div>' +
      '<div class="fg-smoke s4" data-depth="1.8"></div>' +
      '<div class="fg-high h1" data-depth="1.2"></div>' +
      '<div class="fg-high h2" data-depth="1.6"></div>' +
      '<div class="fg-ribbon r1" data-depth=".6"></div>' +
      '<div class="fg-ribbon r2" data-depth="2"></div>' +
      '<div class="fg-glow g1" data-depth=".5"></div>' +
      '<div class="fg-glow g2" data-depth=".7"></div>' +
      '<div class="fg-rays"></div><div class="fg-grain"></div><div class="fg-vig"></div>';
    document.body.insertBefore(fog, document.body.firstChild);

    var contact = document.querySelector('.contact');
    if (contact) {
      var contactFog = contact.querySelector('.contact-fog');
      if (!contactFog) {
        contactFog = document.createElement('div');
        contactFog.className = 'contact-fog';
        contactFog.setAttribute('aria-hidden', 'true');
        contact.insertBefore(contactFog, contact.firstChild);
      }
    }

    var layers = Array.prototype.slice.call(fog.querySelectorAll('[data-depth]'));
    var lightLayers = Array.prototype.slice.call(fog.querySelectorAll('.s4,.h2,.r2'));
    var tick = false;
    var mx = 0;

    function update() {
      tick = false;
      var y = window.scrollY || 0;
      for (var i = 0; i < layers.length; i++) {
        var depth = +layers[i].getAttribute('data-depth');
        layers[i].style.setProperty('--py', (-y * .022 * depth).toFixed(1) + 'px');
        layers[i].style.setProperty('--mx', (mx * 9 * depth).toFixed(1) + 'px');
      }
    }
    function requestUpdate() {
      if (!tick) {
        tick = true;
        requestAnimationFrame(update);
      }
    }
    function applyLite() {
      var lite = isLite();
      fog.classList.toggle('lite', lite);
      for (var i = 0; i < lightLayers.length; i++) {
        lightLayers[i].style.display = lite ? 'none' : '';
      }
    }

    applyLite();
    if (!reduce) {
      window.addEventListener('scroll', requestUpdate, {passive:true});
      window.addEventListener('pointermove', function (e) {
        mx = (e.clientX / Math.max(1, window.innerWidth) - .5) * 2;
        requestUpdate();
      }, {passive:true});
      update();
    }
    window.addEventListener('resize', function () {
      applyLite();
      requestUpdate();
    });
    document.addEventListener('visibilitychange', function () {
      fog.classList.toggle('paused', document.hidden);
    });
    console.info('[fog] ' + V + ' layers=' + fog.children.length + ' lite=' + isLite());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
