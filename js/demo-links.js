(function () {
  var V = '1212';
  if (window.__demoLinks === V) return;
  window.__demoLinks = V;
  var MAP = {
    'PCMASTER': 'https://pay4ook.github.io/pcs/',
    'IRONFORGE': 'https://pay4ook.github.io/fitness/',
    'NOCTURNE': 'https://pay4ook.github.io/fitness/',
    'ЗЁРНА': 'https://pay4ook.github.io/zerna/',
    'ZERNA': 'https://pay4ook.github.io/zerna/',
    'STORE': 'https://t.me/Store12p_bot',
    'HEALT': 'https://t.me/healt12p_bot'
  };
  function key(t) { t = (t || '').toUpperCase(); for (var k in MAP) { if (t.indexOf(k) !== -1) return k; } return null; }
  function boot() {
    var css = '' +
      '.works-row a.demo-card-link{display:block;position:relative;pointer-events:auto !important;text-decoration:none;color:inherit;flex:0 1 auto;width:calc(33.333% - 16px);min-width:240px;max-width:380px;transition:transform .35s cubic-bezier(.2,.8,.2,1);}' +
      '.works-row a.demo-card-link:hover{transform:translateY(-6px);}' +
      '.works-row a.demo-card-link .preview-window{pointer-events:auto !important;width:100% !important;max-width:none;cursor:pointer;}' +
      '.works-row a.demo-card-link:hover .preview-window{box-shadow:0 26px 60px rgba(60,42,20,.26);}' +
      '.demo-card-cta{position:absolute;right:10px;bottom:10px;z-index:3;background:#241c12;color:#f5f0e8;font:600 11px/1 system-ui;padding:7px 10px;border-radius:999px;opacity:0;transform:translateY(6px);transition:.3s;pointer-events:none;}' +
      '.works-row a.demo-card-link:hover .demo-card-cta{opacity:1;transform:none;}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var works = document.getElementById('works'); if (!works) return;
    Array.prototype.forEach.call(works.querySelectorAll('.works-row .preview-window'), function (card) {
      if (card.parentNode && card.parentNode.classList && card.parentNode.classList.contains('demo-card-link')) return;
      var img = card.querySelector('img');
      var k = key(card.textContent) || key(img && img.alt);
      var url = k ? MAP[k] : null; if (!url) return;
      var a = document.createElement('a');
      a.className = 'demo-card-link'; a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.title = k;
      card.parentNode.insertBefore(a, card); a.appendChild(card);
      var cta = document.createElement('span'); cta.className = 'demo-card-cta'; cta.textContent = 'открыть ↗'; a.appendChild(cta);
    });
    Array.prototype.forEach.call(works.querySelectorAll('.projects-list a'), function (a) {
      var row = a.closest('li,tr,[class*="row"],[class*="project"]') || a.parentNode;
      var k = key(row.textContent); if (!k) return;
      var url = MAP[k];
      var href = a.getAttribute('href') || '';
      var bad = !href || href === '#' || href === '/' || /pay4ook\.github\.io\/?(index\.html)?(#.*)?$/.test(href);
      if ((k === 'ЗЁРНА' || k === 'ZERNA') && !bad && href.indexOf('t.me') === -1) url = href;
      if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(); setTimeout(boot, 700); });
  else { boot(); setTimeout(boot, 700); }
})();
