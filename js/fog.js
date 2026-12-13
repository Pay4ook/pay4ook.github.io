(function () {
  var VERSION = 'fog14';
  if (window.__fxFog === VERSION) return;
  window.__fxFog = VERSION;

  function applySmoke() {
    var old = document.getElementById('fx-fog');
    if (old) old.remove();
    var oldStyle = document.getElementById('fx-fog-style');
    if (oldStyle) oldStyle.remove();

    var style = document.createElement('style');
    style.id = 'fx-fog-style';
    style.textContent = [
      'html{background-color:#f4f2ec!important;}',
      'body{background-color:#f4f2ec!important;background-image:' +
        'radial-gradient(ellipse 72% 18% at 12% 18%,rgba(112,122,143,.24) 0%,rgba(135,143,159,.16) 34%,transparent 76%),' +
        'radial-gradient(ellipse 64% 15% at 78% 28%,rgba(151,157,169,.22) 0%,rgba(151,157,169,.12) 38%,transparent 78%),' +
        'radial-gradient(ellipse 82% 20% at 38% 56%,rgba(124,135,158,.2) 0%,rgba(150,157,171,.12) 42%,transparent 78%),' +
        'radial-gradient(ellipse 70% 16% at 86% 76%,rgba(123,133,153,.2) 0%,rgba(151,157,169,.1) 40%,transparent 78%),' +
        'radial-gradient(ellipse 75% 17% at 10% 91%,rgba(135,143,159,.18) 0%,rgba(151,157,169,.1) 40%,transparent 78%)!important;' +
        'background-repeat:no-repeat!important;background-attachment:fixed!important;background-size:100% 100%!important;}',
      '@media(prefers-reduced-motion:reduce){body{background-attachment:scroll!important;}}'
    ].join('');
    document.head.appendChild(style);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applySmoke, { once: true });
  } else {
    applySmoke();
  }
})();