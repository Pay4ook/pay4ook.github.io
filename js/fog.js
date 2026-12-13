(function () {
  var VERSION = 'fog12';
  if (window.__fxFog === VERSION) return;
  window.__fxFog = VERSION;

  function boot() {
    var previous = document.getElementById('fx-fog');
    if (previous) previous.remove();

    var style = document.getElementById('fx-fog-style');
    if (style) style.remove();

    style = document.createElement('style');
    style.id = 'fx-fog-style';
    style.textContent = [
      '#fx-fog{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;isolation:isolate;background:transparent;}',
      '#fx-fog svg{position:absolute;width:125%;height:125%;left:-12.5%;top:-12.5%;overflow:visible;}',
      '#fx-fog .smoke-flow{transform-box:fill-box;transform-origin:center;animation:smokeFloat 72s ease-in-out infinite alternate;will-change:transform;}',
      '#fx-fog .smoke-flow.flow-b{animation-duration:94s;animation-direction:alternate-reverse;}',
      '#fx-fog .smoke-flow.flow-c{animation-duration:116s;animation-delay:-31s;}',
      '#fx-fog .smoke-core{fill:none;stroke:url(#fogBody);stroke-linecap:round;stroke-linejoin:round;filter:url(#fogSoft);}',
      '#fx-fog .smoke-edge{fill:none;stroke:url(#fogEdge);stroke-linecap:round;stroke-linejoin:round;filter:url(#fogFine);}',
      '@keyframes smokeFloat{0%{transform:translate3d(-2.5%,1.5%,0) scale(1.02) rotate(-1deg)}50%{transform:translate3d(1.5%,-1%,0) scale(1.06) rotate(1deg)}100%{transform:translate3d(3%,1%,0) scale(1.02) rotate(-.5deg)}}',
      '@media(prefers-reduced-motion:reduce){#fx-fog .smoke-flow{animation:none!important;}}',
      'main,footer{position:relative;z-index:1;}',
      'header,.site-header{position:relative;z-index:50;}',
      'section{background:transparent!important;}'
    ].join('');
    document.head.appendChild(style);

    var fog = document.createElement('div');
    fog.id = 'fx-fog';
    fog.setAttribute('aria-hidden', 'true');
    fog.innerHTML =
      '<svg viewBox="0 0 1600 1000" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<linearGradient id="fogBody" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#aeb6c7" stop-opacity="0"/>' +
            '<stop offset=".22" stop-color="#aab1bf" stop-opacity=".22"/>' +
            '<stop offset=".48" stop-color="#d0d3d9" stop-opacity=".34"/>' +
            '<stop offset=".72" stop-color="#9ca8bd" stop-opacity=".19"/>' +
            '<stop offset="1" stop-color="#aeb6c7" stop-opacity="0"/>' +
          '</linearGradient>' +
          '<linearGradient id="fogEdge" x1="0" y1="1" x2="1" y2="0">' +
            '<stop offset="0" stop-color="#fff" stop-opacity="0"/>' +
            '<stop offset=".45" stop-color="#fff" stop-opacity=".36"/>' +
            '<stop offset=".7" stop-color="#cbd4e5" stop-opacity=".2"/>' +
            '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
          '</linearGradient>' +
          '<filter id="fogSoft" x="-30%" y="-60%" width="160%" height="220%" color-interpolation-filters="sRGB">' +
            '<feTurbulence type="fractalNoise" baseFrequency=".003 .012" numOctaves="2" seed="8" result="noise"/>' +
            '<feDisplacementMap in="SourceGraphic" in2="noise" scale="58" xChannelSelector="R" yChannelSelector="G" result="warp"/>' +
            '<feGaussianBlur in="warp" stdDeviation="19"/>' +
          '</filter>' +
          '<filter id="fogFine" x="-30%" y="-60%" width="160%" height="220%">' +
            '<feTurbulence type="fractalNoise" baseFrequency=".004 .018" numOctaves="2" seed="17" result="noise"/>' +
            '<feDisplacementMap in="SourceGraphic" in2="noise" scale="34"/>' +
            '<feGaussianBlur stdDeviation="5"/>' +
          '</filter>' +
        '</defs>' +
        '<g class="smoke-flow flow-a">' +
          '<path class="smoke-core" stroke-width="210" opacity=".76" d="M-180 760 C80 610 120 420 360 470 S650 760 850 560 S1110 220 1320 360 S1540 640 1800 390"/>' +
          '<path class="smoke-core" stroke-width="145" opacity=".68" d="M-140 420 C120 300 230 180 430 270 S700 510 900 340 S1180 100 1390 220 S1610 410 1810 210"/>' +
          '<path class="smoke-edge" stroke-width="22" opacity=".55" d="M-160 690 C100 540 180 390 390 440 S660 680 870 500 S1130 190 1350 320 S1580 570 1800 340"/>' +
          '<path class="smoke-edge" stroke-width="13" opacity=".48" d="M-130 370 C130 250 250 140 450 230 S710 460 920 300 S1190 70 1410 180 S1620 350 1810 170"/>' +
        '</g>' +
        '<g class="smoke-flow flow-b">' +
          '<path class="smoke-core" stroke-width="180" opacity=".56" d="M-200 940 C120 760 280 650 480 710 S760 900 980 700 S1240 430 1450 560 S1660 760 1830 590"/>' +
          '<path class="smoke-core" stroke-width="120" opacity=".54" d="M-160 120 C100 240 240 360 440 300 S730 80 930 210 S1210 460 1410 340 S1630 120 1810 280"/>' +
          '<path class="smoke-edge" stroke-width="17" opacity=".42" d="M-180 900 C140 720 300 610 500 670 S780 850 1000 660 S1260 390 1470 520 S1680 710 1830 550"/>' +
        '</g>' +
        '<g class="smoke-flow flow-c">' +
          '<path class="smoke-core" stroke-width="115" opacity=".42" d="M-150 560 C100 440 270 500 450 570 S760 680 940 500 S1190 260 1400 390 S1620 570 1810 430"/>' +
          '<path class="smoke-edge" stroke-width="12" opacity=".38" d="M-140 530 C120 410 290 470 470 540 S780 640 960 470 S1210 230 1420 360 S1640 540 1810 400"/>' +
        '</g>' +
      '</svg>';

    document.body.insertBefore(fog, document.body.firstChild);
    console.info('[fog] ' + VERSION + ' background smoke active');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();