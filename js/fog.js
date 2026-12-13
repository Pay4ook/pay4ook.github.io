(function () {
  var VERSION = 'fog13';
  if (window.__fxFog === VERSION) return;
  window.__fxFog = VERSION;

  function boot() {
    var old = document.getElementById('fx-fog');
    if (old) old.remove();
    var oldStyle = document.getElementById('fx-fog-style');
    if (oldStyle) oldStyle.remove();

    var style = document.createElement('style');
    style.id = 'fx-fog-style';
    style.textContent = [
      '#fx-fog{position:fixed;inset:0;z-index:1;pointer-events:none;overflow:hidden;background:transparent;opacity:1;}',
      '#fx-fog svg{position:absolute;inset:-12%;width:124%;height:124%;overflow:visible;}',
      '#fx-fog .smoke-flow{transform-box:fill-box;transform-origin:center;animation:smokeFloat 90s ease-in-out infinite alternate;}',
      '#fx-fog .flow-b{animation-duration:118s;animation-direction:alternate-reverse;}',
      '#fx-fog .flow-c{animation-duration:145s;animation-delay:-48s;}',
      '#fx-fog path{fill:none;stroke-linecap:round;stroke-linejoin:round;}',
      '#fx-fog .body{stroke:url(#fogBody);}',
      '#fx-fog .edge{stroke:url(#fogEdge);}',
      '@keyframes smokeFloat{from{transform:translate(-2.2%,1.2%) scale(1.02)}to{transform:translate(2.2%,-1.2%) scale(1.07)}}',
      'main,footer{position:relative;z-index:2;}',
      'header,.site-header{position:relative;z-index:50;}',
      'section{background:transparent!important;}',
      '@media(prefers-reduced-motion:reduce){#fx-fog .smoke-flow{animation:none!important;}}'
    ].join('');
    document.head.appendChild(style);

    var fog = document.createElement('div');
    fog.id = 'fx-fog';
    fog.setAttribute('aria-hidden', 'true');
    fog.innerHTML =
      '<svg viewBox="0 0 1600 1000" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<linearGradient id="fogBody" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#aab4c8" stop-opacity="0"/>' +
      '<stop offset=".2" stop-color="#aab4c8" stop-opacity=".42"/>' +
      '<stop offset=".48" stop-color="#c3cbd9" stop-opacity=".62"/>' +
      '<stop offset=".72" stop-color="#9aa9c4" stop-opacity=".4"/>' +
      '<stop offset="1" stop-color="#aab4c8" stop-opacity="0"/>' +
      '</linearGradient>' +
      '<linearGradient id="fogEdge" x1="0" y1="1" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset=".42" stop-color="#fff" stop-opacity=".62"/>' +
      '<stop offset=".68" stop-color="#cbd5e8" stop-opacity=".42"/>' +
      '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<g class="smoke-flow flow-a">' +
      '<path class="body" stroke-width="190" opacity=".8" d="M-180 760 C80 610 120 420 360 470 S650 760 850 560 S1110 220 1320 360 S1540 640 1800 390"/>' +
      '<path class="body" stroke-width="130" opacity=".72" d="M-140 420 C120 300 230 180 430 270 S700 510 900 340 S1180 100 1390 220 S1610 410 1810 210"/>' +
      '<path class="edge" stroke-width="20" opacity=".75" d="M-160 690 C100 540 180 390 390 440 S660 680 870 500 S1130 190 1350 320 S1580 570 1800 340"/>' +
      '<path class="edge" stroke-width="12" opacity=".7" d="M-130 370 C130 250 250 140 450 230 S710 460 920 300 S1190 70 1410 180 S1620 350 1810 170"/>' +
      '</g>' +
      '<g class="smoke-flow flow-b">' +
      '<path class="body" stroke-width="170" opacity=".66" d="M-200 940 C120 760 280 650 480 710 S760 900 980 700 S1240 430 1450 560 S1660 760 1830 590"/>' +
      '<path class="body" stroke-width="115" opacity=".62" d="M-160 120 C100 240 240 360 440 300 S730 80 930 210 S1210 460 1410 340 S1630 120 1810 280"/>' +
      '<path class="edge" stroke-width="16" opacity=".62" d="M-180 900 C140 720 300 610 500 670 S780 850 1000 660 S1260 390 1470 520 S1680 710 1830 550"/>' +
      '</g>' +
      '<g class="smoke-flow flow-c">' +
      '<path class="body" stroke-width="105" opacity=".54" d="M-150 560 C100 440 270 500 450 570 S760 680 940 500 S1190 260 1400 390 S1620 570 1810 430"/>' +
      '<path class="edge" stroke-width="11" opacity=".58" d="M-140 530 C120 410 290 470 470 540 S780 640 960 470 S1210 230 1420 360 S1640 540 1810 400"/>' +
      '</g></svg>';

    document.body.insertBefore(fog, document.body.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();