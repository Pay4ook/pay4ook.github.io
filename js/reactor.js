(function () {
  if (window.__reactorLoaded) return;
  window.__reactorLoaded = true;
  function boot() {
    document.querySelectorAll('#reactor-bg').forEach(function (n) { n.remove(); });
    var css = '' +
      'html,body{background:#f5f0e8;}' +
      'main,footer{position:relative;z-index:1;}' +
      'header,.site-header{position:relative;z-index:50;}' +
      'section{background:transparent !important;}' +
      '#reactor-bg{position:fixed;inset:0;z-index:0;pointer-events:none;}' +
      '#works{position:relative;overflow:hidden;}' +
      '.works-row{display:flex;gap:24px;justify-content:center;align-items:stretch;flex-wrap:wrap;margin:36px auto 12px;max-width:1200px;padding:0 24px;position:relative;z-index:2;}' +
      '.works-row .preview-window{position:static !important;left:auto !important;right:auto !important;top:auto !important;bottom:auto !important;transform:none !important;width:calc(33.333% - 16px);min-width:240px;max-width:380px;aspect-ratio:16/10;height:auto;max-height:none;overflow:hidden;border-radius:12px;pointer-events:none;box-shadow:0 18px 50px rgba(60,42,20,.18);border:1px solid rgba(160,150,135,.4);background:#fbf7ef;flex:0 1 auto;}' +
      '.works-row .preview-window img{width:100%;height:100%;object-fit:cover;display:block;}' +
      '#works .wrap,#works .section-head,#works .projects-list{position:relative;z-index:2;}' +
      '::-webkit-scrollbar{width:10px;}' +
      '::-webkit-scrollbar-track{background:#efe7d8;}' +
      '::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #efe7d8;}' +
      'html{scrollbar-color:#a67c52 #efe7d8;scrollbar-width:thin;}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // чиним невидимый белый текст на прозрачных секциях
    function fixContrast() {
      var els = document.querySelectorAll('section h1,section h2,section h3,section h4,section p,section li,section span,section a');
      els.forEach(function (el) {
        var cs = getComputedStyle(el); var m = cs.color.match(/\d+/g); if (!m) return;
        if (!(+m[0] > 200 && +m[1] > 200 && +m[2] > 200)) return;
        var p = el, keep = false;
        while (p && p.tagName !== 'SECTION') {
          var bg = getComputedStyle(p).backgroundColor;
          if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') { keep = true; break; }
          p = p.parentElement;
        }
        if (keep) return;
        el.style.color = /H[1-3]/.test(el.tagName) ? '#2a2118' : '#4a3b28';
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
      var n = W < 768 ? 35 : 70; parts = [];
      for (var i = 0; i < n; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: 1.5 + Math.random() * 1.8 });
    }
    sizeCanvas(); makeParts();
    window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('pointerleave', function () { mouse.x = -9999; mouse.y = -9999; });
    window.addEventListener('scroll', function () { scrollShift = window.scrollY * 0.18; }, { passive: true });
    var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { sizeCanvas(); makeParts(); }, 150); });

    function drawInfra() {
      var s = (window.scrollY * 0.05) % H;
      ctx.save(); ctx.strokeStyle = 'rgba(160,150,135,0.12)'; ctx.lineWidth = 1;
      // Эйфелева башня (слева)
      var ex = W * .12, ey = (H * .8 + s) % H;
      ctx.beginPath();
      ctx.moveTo(ex - 40, ey); ctx.lineTo(ex - 12, ey - 90); ctx.lineTo(ex - 4, ey - 150); ctx.lineTo(ex, ey - 172);
      ctx.lineTo(ex + 4, ey - 150); ctx.lineTo(ex + 12, ey - 90); ctx.lineTo(ex + 40, ey);
      ctx.moveTo(ex - 28, ey - 30); ctx.lineTo(ex + 28, ey - 30);
      ctx.moveTo(ex - 17, ey - 80); ctx.lineTo(ex + 17, ey - 80);
      ctx.moveTo(ex - 8, ey - 120); ctx.lineTo(ex + 8, ey - 120);
      ctx.stroke();
      // офисное здание (справа)
      var ox = W * .86, oy = (H * .78 + s) % H;
      ctx.strokeRect(ox - 45, oy - 140, 90, 140);
      for (var r = 0; r < 6; r++) for (var c = 0; c < 4; c++) ctx.strokeRect(ox - 38 + c * 20, oy - 130 + r * 22, 12, 14);
      // мост-дуга (центр)
      ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(W * .5, (H * .9 + s) % H, 130, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]);
      // схемы-кольца
      ctx.beginPath(); ctx.arc(W * .3, (H * .3 + s) % H, 70, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.arc(W * .7, (H * .4 + s) % H, 90, 0, 6.2832); ctx.stroke();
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
        if (d < 130) { ctx.strokeStyle = 'rgba(150,140,125,' + (0.3 * (1 - d / 130)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, (p.y + scrollShift) % H); ctx.lineTo(q.x, (q.y + scrollShift) % H); ctx.stroke(); } }
      for (i = 0; i < parts.length; i++) { p = parts[i]; py = (p.y + scrollShift) % H;
        ctx.save(); ctx.shadowColor = 'rgba(150,140,125,.55)'; ctx.shadowBlur = 5;
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(150,140,125,.45)'; ctx.lineWidth = .5;
        ctx.beginPath(); ctx.arc(p.x, py, p.r, 0, 6.2832); ctx.fill(); ctx.stroke(); ctx.restore(); }
    }

    // окна: одинаковые, в ряд, в потоке (не перекрывают текст), спускаются со скроллом
    var works = document.getElementById('works');
    var wins = works ? Array.prototype.slice.call(works.querySelectorAll('.preview-window')) : [];
    var worksRow = null, rowTy = 0;
    function buildRow() {
      if (!works || worksRow) return;
      works.style.position = 'relative'; works.style.overflow = 'hidden';
      var row = document.createElement('div'); row.className = 'works-row';
      var shown = 0;
      wins.forEach(function (w, i) {
        if (i >= 3) { w.style.display = 'none'; return; }
        w.style.display = 'block';
        var img = w.querySelector('img'); if (img) { img.style.width = '100%'; img.style.height = '100%'; img.style.objectFit = 'cover'; }
        row.appendChild(w); shown++;
      });
      if (!shown) return;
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
    fixContrast();
    if (reduce) { drawReactor(); updateWorks(); } else start();
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
