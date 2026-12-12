(function () {
  if (window.__reactorLoaded) return;
  window.__reactorLoaded = true;
  function boot() {
    document.querySelectorAll('#reactor-bg').forEach(function (n) { n.remove(); });
    var css = '' +
      'html,body{background:#f5f0e8;}' +
      'main,footer{position:relative;z-index:1;}' +
      'header,.site-header{position:relative;z-index:50;}' +
      'section,#works,#works .wrap,#works .section-head{background:transparent !important;}' +
      '#reactor-bg{position:fixed;inset:0;z-index:0;pointer-events:none;}' +
      '#works{position:relative;overflow:hidden;}' +
      '.works-row{display:flex;gap:24px;justify-content:center;align-items:stretch;flex-wrap:wrap;margin:36px auto 12px;max-width:1200px;padding:0 24px;position:relative;z-index:2;}' +
      '.works-row .preview-window{position:static !important;left:auto !important;right:auto !important;top:auto !important;bottom:auto !important;transform:none !important;width:calc(33.333% - 16px) !important;min-width:240px;max-width:380px;aspect-ratio:16/10;height:auto !important;max-height:none !important;overflow:hidden;border-radius:12px;pointer-events:none;box-shadow:0 18px 50px rgba(60,42,20,.18);border:1px solid rgba(160,150,135,.4);background:#fbf7ef;flex:0 1 auto;}' +
      '.works-row .preview-window img{width:100% !important;height:100% !important;object-fit:cover;display:block;}' +
      '#works .projects-list{position:relative;z-index:2;}' +
      '::-webkit-scrollbar{width:10px;}' +
      '::-webkit-scrollbar-track{background:#efe7d8;}' +
      '::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #efe7d8;}' +
      'html{scrollbar-color:#a67c52 #efe7d8;scrollbar-width:thin;}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function lum(c) { var m = c.match(/\d+/g); if (!m) return 1; return (0.2126 * +m[0] + 0.7152 * +m[1] + 0.0722 * +m[2]) / 255; }
    function isSolid(c) { return c && c !== 'transparent' && c !== 'rgba(0, 0, 0, 0)'; }
    function fixContrast() {
      var els = document.querySelectorAll('section h1,section h2,section h3,section h4,section h5,section p,section li,section span,section a,section strong,section em,section .lead');
      els.forEach(function (el) {
        var m = getComputedStyle(el).color.match(/\d+/g); if (!m) return;
        if (!(+m[0] > 190 && +m[1] > 190 && +m[2] > 190)) return;
        var p = el, dark = false;
        while (p && p.tagName !== 'SECTION' && p.tagName !== 'BODY') {
          var bg = getComputedStyle(p).backgroundColor;
          if (isSolid(bg)) { dark = lum(bg) < 0.5; break; }
          p = p.parentElement;
        }
        if (dark) return;
        el.style.setProperty('color', /H[1-5]/.test(el.tagName) ? '#241c12' : '#4a3b28', 'important');
      });
    }

    var canvas = document.createElement('canvas'); canvas.id = 'reactor-bg';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = 0, H = 0, parts = [], mouse = { x: -9999, y: -9999 }, scrollShift = 0;
    function sizeCanvas() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function makeParts() {
      var n = W < 768 ? 40 : 80; parts = [];
      for (var i = 0; i < n; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: 1.6 + Math.random() * 2 });
    }
    sizeCanvas(); makeParts();
    window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('pointerleave', function () { mouse.x = -9999; mouse.y = -9999; });
    window.addEventListener('scroll', function () { scrollShift = window.scrollY * 0.18; }, { passive: true });
    var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { sizeCanvas(); makeParts(); }, 150); });

    function drawInfra() {
      var s = (window.scrollY * 0.05) % H;
      ctx.save(); ctx.strokeStyle = 'rgba(150,140,125,0.32)'; ctx.lineWidth = 1.3;
      var ex = W * .16, ey = (H * .88 + s) % H, k = 1.3;
      ctx.beginPath();
      ctx.moveTo(ex - 40 * k, ey); ctx.lineTo(ex - 12 * k, ey - 90 * k); ctx.lineTo(ex - 4 * k, ey - 150 * k); ctx.lineTo(ex, ey - 172 * k);
      ctx.lineTo(ex + 4 * k, ey - 150 * k); ctx.lineTo(ex + 12 * k, ey - 90 * k); ctx.lineTo(ex + 40 * k, ey);
      ctx.moveTo(ex - 28 * k, ey - 30 * k); ctx.lineTo(ex + 28 * k, ey - 30 * k);
      ctx.moveTo(ex - 17 * k, ey - 80 * k); ctx.lineTo(ex + 17 * k, ey - 80 * k);
      ctx.moveTo(ex - 8 * k, ey - 120 * k); ctx.lineTo(ex + 8 * k, ey - 120 * k);
      ctx.moveTo(ex - 20 * k, ey - 55 * k); ctx.lineTo(ex + 20 * k, ey - 55 * k);
      ctx.stroke();
      var ox = W * .84, oy = (H * .88 + s) % H;
      ctx.strokeRect(ox - 50, oy - 160, 100, 160);
      for (var r = 0; r < 7; r++) for (var c = 0; c < 4; c++) ctx.strokeRect(ox - 42 + c * 22, oy - 150 + r * 22, 13, 15);
      ctx.setLineDash([5, 7]); ctx.beginPath(); ctx.arc(W * .5, (H * .95 + s) % H, 150, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(150,140,125,0.2)';
      ctx.beginPath(); ctx.arc(W * .3, (H * .3 + s) % H, 70, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.arc(W * .72, (H * .4 + s) % H, 90, 0, 6.2832); ctx.stroke();
      ctx.restore();
    }

    function drawReactor() {
      ctx.clearRect(0, 0, W, H);
      drawInfra();
      var i, j, p, q, d, py;
      for (i = 0; i < parts.length; i++) { p = parts[i];
        if (!reduce) { p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
          var dx = p.x - mouse.x, dy = p.y - mouse.y; d = Math.hypot(dx, dy);
          if (d < 160 && d > 0.01) { p.x += (dx / d) * 1.0; p.y += (dy / d) * 1.0; } } }
      for (i = 0; i < parts.length; i++) for (j = i + 1; j < parts.length; j++) { p = parts[i]; q = parts[j]; d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 140) { ctx.strokeStyle = 'rgba(150,140,125,' + (0.45 * (1 - d / 140)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, (p.y + scrollShift) % H); ctx.lineTo(q.x, (q.y + scrollShift) % H); ctx.stroke(); } }
      for (i = 0; i < parts.length; i++) { p = parts[i]; py = (p.y + scrollShift) % H;
        ctx.save(); ctx.shadowColor = 'rgba(150,140,125,.7)'; ctx.shadowBlur = 6;
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(150,140,125,.5)'; ctx.lineWidth = .5;
        ctx.beginPath(); ctx.arc(p.x, py, p.r, 0, 6.2832); ctx.fill(); ctx.stroke(); ctx.restore(); }
    }

    // собираем ВСЕ скрин-контейнеры (включая широкий PCMASTER) в ряд из 3 одинаковых
    var works = document.getElementById('works');
    var worksRow = null, rowTy = 0;
    function buildRow() {
      if (!works || worksRow) return;
      works.style.position = 'relative'; works.style.overflow = 'hidden';
      var nodes = Array.prototype.slice.call(works.querySelectorAll('[class*="preview"],[class*="window"],[class*="work-shot"]'));
      var seen = [];
      nodes.forEach(function (n) { if (seen.indexOf(n) === -1 && n.querySelector('img')) seen.push(n); });
      var row = document.createElement('div'); row.className = 'works-row';
      seen.slice(0, 3).forEach(function (w) {
        w.classList.add('preview-window');
        w.style.display = 'block';
        var img = w.querySelector('img'); if (img) { img.style.width = '100%'; img.style.height = '100%'; img.style.objectFit = 'cover'; }
        row.appendChild(w);
      });
      seen.slice(3).forEach(function (w) { w.style.display = 'none'; });
      if (!row.children.length) return;
      var head = works.querySelector('.section-head');
      if (head && head.parentNode) head.parentNode.insertBefore(row, head.nextSibling);
      else works.insertBefore(row, works.firstChild);
      worksRow = row;
    }
    buildRow();
    var worksActive = false;
    if (works && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { worksActive = en[0].isIntersecting; }, { threshold: 0 }).observe(works); else worksActive = true;
    function updateWorks() {
      if (!worksRow || !worksActive || reduce) return;
      var r = works.getBoundingClientRect();
      var prog = Math.min(1, Math.max(0, (window.innerHeight * .5 - r.top) / r.height));
      rowTy += (prog * 60 - rowTy) * .15;
      worksRow.style.transform = 'translate3d(0,' + rowTy.toFixed(2) + 'px,0)';
    }

    var raf = null;
    function loop() { drawReactor(); updateWorks(); raf = requestAnimationFrame(loop); }
    function start() { if (raf == null && !reduce) raf = requestAnimationFrame(loop); }
    function stop() { if (raf != null) { cancelAnimationFrame(raf); raf = null; } }
    fixContrast(); setTimeout(fixContrast, 400);
    if (reduce) { drawReactor(); updateWorks(); } else start();
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
