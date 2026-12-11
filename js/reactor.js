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
      '#works .preview-window{position:absolute;overflow:hidden;border-radius:12px;pointer-events:none;box-shadow:0 18px 50px rgba(60,42,20,.18);border:1px solid rgba(160,150,135,.4);background:#fbf7ef;}' +
      '#works .preview-window img{width:100%;height:100%;object-fit:cover;display:block;}' +
      '#works .wrap,#works .section-head,#works .projects-list{position:relative;z-index:2;}' +
      '::-webkit-scrollbar{width:10px;}' +
      '::-webkit-scrollbar-track{background:#efe7d8;}' +
      '::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #efe7d8;}' +
      'html{scrollbar-color:#a67c52 #efe7d8;scrollbar-width:thin;}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { sizeCanvas(); makeParts(); layoutWins(); }, 150); });

    // бело-серые инфраструктурные схемы (как на сайте духов), еле видные
    function drawInfra() {
      var s = (window.scrollY * 0.06) % H;
      ctx.save();
      ctx.strokeStyle = 'rgba(160,150,135,0.13)'; ctx.lineWidth = 1;
      function ring(x, y, r) { ctx.beginPath(); ctx.arc(x, (y + s) % H, r, 0, 6.2832); ctx.stroke(); ctx.beginPath(); ctx.arc(x, (y + s) % H, r * .6, 0, 6.2832); ctx.stroke(); }
      ring(W * .14, H * .3, 90); ring(W * .86, H * .62, 120);
      // сетка-чертёж
      var gx = W * .7, gy = (H * .18 + s) % H;
      for (var i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(gx + i * 22, gy); ctx.lineTo(gx + i * 22, gy + 88); ctx.stroke(); ctx.beginPath(); ctx.moveTo(gx, gy + i * 22); ctx.lineTo(gx + 88, gy + i * 22); ctx.stroke(); }
      // перекрестье
      var cx = W * .3, cy = (H * .8 + s) % H;
      ctx.beginPath(); ctx.moveTo(cx - 26, cy); ctx.lineTo(cx + 26, cy); ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy + 26); ctx.stroke();
      // дуга пунктиром
      ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(W * .5, (H * .5 + s) % H, 150, .3, 2.6); ctx.stroke(); ctx.setLineDash([]);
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

    // окна: ОДИНАКОВЫЕ, В РЯД, побольше, спускаются вместе со скроллом, не выходят за секцию
    var works = document.getElementById('works');
    var wins = works ? Array.prototype.slice.call(works.querySelectorAll('.preview-window')) : [];
    var state = [];
    function layoutWins() {
      if (!works) return;
      works.style.position = 'relative'; works.style.overflow = 'hidden';
      var row = W >= 900;
      state = [];
      wins.forEach(function (w, i) {
        if (i >= 3) { w.style.display = 'none'; return; }
        w.style.display = 'block';
        w.style.width = row ? Math.min(400, W * 0.28) + 'px' : '82%';
        w.style.aspectRatio = '16/10'; w.style.height = 'auto'; w.style.maxHeight = 'none';
        var img = w.querySelector('img'); if (img) { img.style.width = '100%'; img.style.height = '100%'; img.style.objectFit = 'cover'; }
        if (row) { w.style.left = [6, 36, 66][i] + '%'; w.style.top = '12%'; w.style.right = 'auto'; w.style.bottom = 'auto'; w.style.transform = ''; state.push({ el: w, base: '', ty: 0 }); }
        else { w.style.left = '50%'; w.style.top = (10 + i * 26) + '%'; w.style.right = 'auto'; w.style.bottom = 'auto'; state.push({ el: w, base: 'translateX(-50%) ', ty: 0 }); }
      });
    }
    layoutWins();
    var worksActive = false;
    if (works && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { worksActive = en[0].isIntersecting; }, { threshold: 0 }).observe(works); else worksActive = true;
    function updateWorks() {
      if (!works || !worksActive || reduce) return;
      var r = works.getBoundingClientRect();
      var prog = Math.min(1, Math.max(0, (window.innerHeight * .5 - r.top) / r.height));
      var target = prog * 140; // спускаются вместе со скроллом
      state.forEach(function (s) { s.ty += (target - s.ty) * .15; s.el.style.transform = s.base + 'translate3d(0,' + s.ty.toFixed(2) + 'px,0)'; });
    }

    var raf = null;
    function loop() { drawReactor(); updateWorks(); raf = requestAnimationFrame(loop); }
    function start() { if (raf == null && !reduce) raf = requestAnimationFrame(loop); }
    function stop() { if (raf != null) { cancelAnimationFrame(raf); raf = null; } }
    if (reduce) { drawReactor(); updateWorks(); } else start();
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
