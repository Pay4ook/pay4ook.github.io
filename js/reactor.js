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
      '#works .preview-window{position:absolute;width:340px;aspect-ratio:16/10;height:auto;max-height:none;overflow:hidden;border-radius:10px;pointer-events:none;box-shadow:0 14px 44px rgba(60,42,20,.16);border:1px solid rgba(166,124,82,.35);background:#fbf7ef;}' +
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
    var W = 0, H = 0, parts = [], mouse = { x: -9999, y: -9999 };
    function sizeCanvas() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function makeParts() {
      var n = W < 768 ? 35 : 70; parts = [];
      for (var i = 0; i < n; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6, r: 1.5 + Math.random() * 1.8 });
    }
    sizeCanvas(); makeParts();
    window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('pointerleave', function () { mouse.x = -9999; mouse.y = -9999; });
    var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { sizeCanvas(); makeParts(); }, 150); });
    function drawReactor() {
      ctx.clearRect(0, 0, W, H); var i, j, p, q, d;
      for (i = 0; i < parts.length; i++) { p = parts[i];
        if (!reduce) { p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
          var dx = p.x - mouse.x, dy = p.y - mouse.y; d = Math.hypot(dx, dy);
          if (d < 160 && d > 0.01) { p.x += (dx / d) * 1.2; p.y += (dy / d) * 1.2; } } }
      for (i = 0; i < parts.length; i++) for (j = i + 1; j < parts.length; j++) { p = parts[i]; q = parts[j]; d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 130) { ctx.strokeStyle = 'rgba(139,109,71,' + (0.25 * (1 - d / 130)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
      for (i = 0; i < parts.length; i++) { p = parts[i]; ctx.save(); ctx.shadowColor = 'rgba(166,124,82,.7)'; ctx.shadowBlur = 8; ctx.fillStyle = '#a67c52'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); ctx.restore(); }
    }
    var works = document.getElementById('works');
    var wins = works ? Array.prototype.slice.call(works.querySelectorAll('.preview-window')) : [];
    var cfg = [
      { top: '6%', right: '5%', left: 'auto', bottom: 'auto', center: false, rot: -4, ty: 60, rx: 5, dir: 1 },
      { top: '34%', left: '50%', right: 'auto', bottom: 'auto', center: true, rot: 2, ty: -50, rx: -4, dir: -1 },
      { bottom: '8%', left: '5%', right: 'auto', top: 'auto', center: false, rot: 5, ty: 45, rx: 4, dir: 1 },
      { top: '12%', left: '22%', right: 'auto', bottom: 'auto', center: false, rot: -6, ty: 35, rx: -3, dir: -1, far: true },
      { bottom: '14%', right: '24%', left: 'auto', top: 'auto', center: false, rot: 6, ty: -40, rx: 3, dir: 1, far: true }
    ];
    var state = [];
    wins.forEach(function (w, i) { var c = cfg[i] || cfg[0];
      w.style.top = c.top || 'auto'; w.style.bottom = c.bottom || 'auto'; w.style.left = c.left || 'auto'; w.style.right = c.right || 'auto';
      if (c.far) { w.style.opacity = '.4'; w.style.filter = 'blur(2px)'; w.style.width = '260px'; }
      if (W < 768 && i >= 3) w.style.display = 'none';
      state.push({ el: w, c: c, ty: 0, rx: 0 }); });
    var worksActive = false;
    if (works && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { worksActive = en[0].isIntersecting; }, { threshold: 0 }).observe(works); else worksActive = true;
    function updateWorks() {
      if (!works || !worksActive || reduce) return;
      var r = works.getBoundingClientRect();
      var prog = Math.min(1, Math.max(0, (window.innerHeight * .5 - r.top) / r.height));
      var amp = W < 768 ? .5 : 1;
      state.forEach(function (s) {
        var tTy = (prog - .5) * s.c.ty * amp * s.c.dir, tRx = s.c.rot + (prog - .5) * s.c.rx * amp;
        s.ty += (tTy - s.ty) * .08; s.rx += (tRx - s.rx) * .08;
        var base = s.c.center ? 'translate(-50%,0) ' : '';
        s.el.style.transform = base + 'translate3d(0,' + s.ty.toFixed(2) + 'px,0) rotate(' + s.rx.toFixed(2) + 'deg)'; });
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
