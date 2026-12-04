(() => {
  const canvas = document.getElementById('cosmosCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const palette = ['255,255,255', '232,214,178', '190,210,255', '215,178,116'];

  let w = 0;
  let h = 0;
  let stars = [];
  let comets = [];
  let last = performance.now();
  let nextComet = 1600;

  function seedStars() {
    const count = Math.max(70, Math.min(190, Math.round((w * h) / 12500)));
    stars = [];
    for (let i = 0; i < count; i++) {
      const depth = Math.random();
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.35 + depth * 1.45,
        base: 0.16 + depth * 0.52,
        amp: 0.1 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 1.1,
        drift: 0.4 + depth * 1.6,
        color: palette[(Math.random() * palette.length) | 0],
      });
    }
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedStars();
    comets = [];
    if (reduce) drawStatic();
  }

  function spawnComet() {
    const fromLeft = Math.random() > 0.45;
    const angle = fromLeft
      ? 0.24 + Math.random() * 0.26
      : Math.PI - 0.24 - Math.random() * 0.26;
    const speed = 300 + Math.random() * 280;
    comets.push({
      x: fromLeft ? -90 : w + 90,
      y: Math.random() * h * 0.62 - 40,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      max: 2.6 + Math.random() * 1.6,
      size: 0.9 + Math.random() * 1.5,
      color: Math.random() > 0.4 ? '232,214,178' : '190,210,255',
    });
    nextComet = 3200 + Math.random() * 5600;
  }

  function drawStatic() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const s of stars) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(${s.color},${s.base.toFixed(3)})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function draw(now) {
    requestAnimationFrame(draw);
    if (document.hidden) {
      last = now;
      return;
    }

    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    for (const s of stars) {
      s.phase += s.speed * dt;
      s.y += s.drift * dt;
      if (s.y > h + 2) {
        s.y = -2;
        s.x = Math.random() * w;
      }
      const alpha = Math.max(0, Math.min(1, s.base + Math.sin(s.phase) * s.amp));
      ctx.beginPath();
      ctx.fillStyle = `rgba(${s.color},${alpha.toFixed(3)})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.25) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${s.color},${(alpha * 0.08).toFixed(3)})`;
        ctx.arc(s.x, s.y, s.r * 4.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    nextComet -= dt * 1000;
    if (nextComet <= 0) spawnComet();

    for (let i = comets.length - 1; i >= 0; i--) {
      const c = comets[i];
      c.life += dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      const fade = Math.max(0, 1 - c.life / c.max);
      const tail = 0.22 + c.size * 0.08;
      const tx = c.x - c.vx * tail;
      const ty = c.y - c.vy * tail;

      const grad = ctx.createLinearGradient(c.x, c.y, tx, ty);
      grad.addColorStop(0, `rgba(${c.color},${(0.85 * fade).toFixed(3)})`);
      grad.addColorStop(0.28, `rgba(${c.color},${(0.3 * fade).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${c.color},0)`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = c.size * (0.7 + fade * 0.5);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      const head = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 6 + c.size * 3);
      head.addColorStop(0, `rgba(255,255,255,${(0.9 * fade).toFixed(3)})`);
      head.addColorStop(0.3, `rgba(${c.color},${(0.5 * fade).toFixed(3)})`);
      head.addColorStop(1, `rgba(${c.color},0)`);
      ctx.fillStyle = head;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 6 + c.size * 3, 0, Math.PI * 2);
      ctx.fill();

      if (c.life > c.max || c.x < -240 || c.x > w + 240 || c.y > h + 240) {
        comets.splice(i, 1);
      }
    }

    ctx.globalCompositeOperation = 'source-over';
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  if (!reduce) requestAnimationFrame(draw);
})();
