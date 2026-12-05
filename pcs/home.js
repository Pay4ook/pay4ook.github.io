(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // Mobile menu
  const menuBtn = $('#menuBtn');
  const mobileNav = $('#mobileNav');
  if (menuBtn && mobileNav) {
    const closeMenu = () => {
      menuBtn.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('open');
      document.body.classList.remove('menu-open');
    };
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      mobileNav.classList.toggle('open', !open);
      document.body.classList.toggle('menu-open', !open);
    });
    $$('#mobileNav a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    document.addEventListener('click', (e) => {
      if (!mobileNav.classList.contains('open')) return;
      if (mobileNav.contains(e.target) || menuBtn.contains(e.target)) return;
      closeMenu();
    });
  }

  // Reveal on scroll
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Draggable 3D components — each part rotates on its own
  const stage = $('#partsStage');
  const scene = $('#parts3d');
  if (stage && scene) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const narrow = window.matchMedia('(max-width: 680px)').matches;
    const parts = $$('.hero-part', scene).map((el) => ({
      el,
      tilt: $('.part-tilt', el),
      rx: 0, ry: 0, vx: 0, vy: 0, lift: 0,
      dragging: false, pointerId: null,
      lastX: 0, lastY: 0, lastMove: 0,
    }));
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    const render = (now) => {
      const sway = reduce || narrow ? 0 : Math.sin(now * 0.00035) * 3.2;
      const tilt = reduce || narrow ? 0 : Math.sin(now * 0.00027) * 1.1;
      scene.style.transform = `rotateX(${(6 + tilt).toFixed(2)}deg) rotateY(${((narrow ? 0 : -8) + sway).toFixed(2)}deg)`;
      for (const p of parts) {
        p.tilt.style.transform = `rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) translateZ(${p.lift.toFixed(1)}px)`;
      }
    };

    const frame = (now) => {
      for (const p of parts) {
        p.lift += ((p.dragging ? 26 : 0) - p.lift) * 0.18;
        if (p.dragging) continue;
        p.ry += p.vy;
        p.rx += p.vx;
        p.vy *= 0.92;
        p.vx *= 0.92;
        if (Math.abs(p.vy) < 0.01) p.vy = 0;
        if (Math.abs(p.vx) < 0.01) p.vx = 0;
        if (now - p.lastMove > 2600) {
          const k = reduce ? 1 : 0.028;
          p.rx += (0 - p.rx) * k;
          p.ry += (0 - p.ry) * k;
        }
        p.rx = clamp(p.rx, -46, 46);
        p.ry = clamp(p.ry, -72, 72);
      }
      render(now);
      requestAnimationFrame(frame);
    };

    const down = (p, e) => {
      if (e.button !== undefined && e.button !== 0) return;
      p.dragging = true;
      p.pointerId = e.pointerId;
      p.lastX = e.clientX;
      p.lastY = e.clientY;
      p.vx = 0;
      p.vy = 0;
      p.lastMove = performance.now();
      p.el.classList.add('is-active');
      try {
        if (p.el.setPointerCapture) p.el.setPointerCapture(e.pointerId);
      } catch (_) { /* synthetic or stale pointer */ }
      e.stopPropagation();
    };
    const move = (p, e) => {
      if (!p.dragging || e.pointerId !== p.pointerId) return;
      const dx = e.clientX - p.lastX;
      const dy = e.clientY - p.lastY;
      p.lastX = e.clientX;
      p.lastY = e.clientY;
      p.ry = clamp(p.ry + dx * 0.55, -72, 72);
      p.rx = clamp(p.rx - dy * 0.45, -46, 46);
      p.vy = clamp(dx * 0.35, -6, 6);
      p.vx = clamp(-dy * 0.3, -4.5, 4.5);
      p.lastMove = performance.now();
      e.stopPropagation();
    };
    const up = (p, e) => {
      if (!p.dragging) return;
      p.dragging = false;
      p.pointerId = null;
      p.lastMove = performance.now();
      p.el.classList.remove('is-active');
      e.stopPropagation();
    };

    parts.forEach((p) => {
      p.el.addEventListener('pointerdown', (e) => down(p, e));
      p.el.addEventListener('pointermove', (e) => move(p, e));
      p.el.addEventListener('pointerup', (e) => up(p, e));
      p.el.addEventListener('pointercancel', (e) => up(p, e));
      p.el.addEventListener('lostpointercapture', (e) => up(p, e));
      p.el.addEventListener('dragstart', (e) => e.preventDefault());
      p.el.addEventListener('dblclick', () => {
        p.rx = 0;
        p.ry = 0;
        p.vx = 0;
        p.vy = 0;
        p.lastMove = 0;
      });
    });

    requestAnimationFrame(frame);
  }

  // Configurator
  const basePrice = 25000;
  const groups = ['gpu', 'cpu', 'ram', 'ssd', 'cool'];
  const labels = { gpu: 'Видеокарта', cpu: 'Процессор', ram: 'Память', ssd: 'Накопитель', cool: 'Охлаждение' };
  const totalEl = $('#configTotal');
  const listEl = $('#summaryList');
  const countEl = $('#summaryCount');
  const inputs = $$('.configurator input[type="radio"]');
  const copyBtn = $('#copyConfig');
  const statusEl = $('#copyStatus');
  const fallbackEl = $('#copyFallback');
  const copyTextEl = $('#copyText');
  const copyLabel = copyBtn ? copyBtn.textContent : '';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fmt = (n) => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
  let currentItems = [{ label: 'База: корпус, плата, БП, сборка', price: basePrice }];
  let currentTotal = basePrice;
  let lastTotal = null;
  let statusTimer = 0;
  let copyBtnTimer = 0;

  const plural = (n) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'позиция';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'позиции';
    return 'позиций';
  };

  function updateConfig(animate) {
    let total = basePrice;
    const items = [{ label: 'База: корпус, плата, БП, сборка', price: basePrice }];
    groups.forEach((name) => {
      const checked = $(`input[name="${name}"]:checked`);
      if (!checked) return;
      const price = Number(checked.dataset.price || 0);
      const label = checked.dataset.label || labels[name] || name;
      total += price;
      items.push({ label, price });
    });
    currentItems = items;
    currentTotal = total;

    if (totalEl) totalEl.textContent = fmt(total);
    if (countEl) countEl.textContent = `${items.length} ${plural(items.length)}`;
    if (listEl) {
      listEl.innerHTML = items.map((item) => (
        `<li><span>${item.label}</span><strong>${fmt(item.price)}</strong></li>`
      )).join('');
    }

    if (animate && lastTotal !== null && lastTotal !== total && totalEl && !reduceMotion) {
      totalEl.classList.remove('is-updated');
      void totalEl.offsetWidth;
      totalEl.classList.add('is-updated');
      totalEl.addEventListener('animationend', () => totalEl.classList.remove('is-updated'), { once: true });
    }
    lastTotal = total;

    if (statusEl) statusEl.textContent = '';
    if (fallbackEl && !fallbackEl.hidden && copyTextEl) copyTextEl.value = buildConfigText();
    if (copyBtn && copyBtn.textContent !== copyLabel) {
      window.clearTimeout(copyBtnTimer);
      copyBtn.textContent = copyLabel;
    }
  }

  function buildConfigText() {
    const lines = [
      'PCMASTER — конфигурация',
      '',
      ...currentItems.map((item) => `${item.label} — ${fmt(item.price)}`),
      '',
      `Итого: ${fmt(currentTotal)}`,
      '',
      'Цена ориентировочная. Финальную смету подтвердим после проверки наличия комплектующих.',
      'Telegram: https://t.me/Pay4o0k333',
    ];
    return lines.join('\n');
  }

  function showStatus(text) {
    if (!statusEl) return;
    window.clearTimeout(statusTimer);
    statusEl.textContent = text;
    statusTimer = window.setTimeout(() => {
      statusEl.textContent = '';
    }, 6000);
  }

  function showFallback(text) {
    if (!fallbackEl || !copyTextEl) {
      showStatus('Автокопирование недоступно. Выделите текст в сводке и скопируйте вручную.');
      return;
    }
    fallbackEl.hidden = false;
    copyTextEl.value = text;
    copyTextEl.focus();
    copyTextEl.select();
    showStatus('Автокопирование недоступно. Текст выделен — скопируйте вручную.');
  }

  async function copyConfig() {
    const text = buildConfigText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        showStatus('Конфигурация скопирована.');
        if (fallbackEl) fallbackEl.hidden = true;
        if (copyBtn) {
          copyBtn.textContent = 'Скопировано';
          window.clearTimeout(copyBtnTimer);
          copyBtnTimer = window.setTimeout(() => { copyBtn.textContent = copyLabel; }, 2200);
        }
        return;
      } catch (_) { /* fall back to manual copy */ }
    }
    showFallback(text);
  }

  if (inputs.length) {
    inputs.forEach((input) => input.addEventListener('change', () => updateConfig(true)));
    updateConfig(false);
  }

  if (copyBtn) copyBtn.addEventListener('click', copyConfig);

  // Active section in the navigation
  const navLinks = $$('.main-nav a[href^="#"], .mobile-nav a[href^="#"]');
  const sectionIds = Array.from(new Set(navLinks.map((a) => a.getAttribute('href')).filter((href) => href && href.length > 1)));
  const sections = sectionIds.map((href) => $(href)).filter(Boolean);
  let spyTick = false;

  function setActiveSection(id) {
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function updateActiveSection() {
    spyTick = false;
    if (!sections.length) return;
    const marker = window.scrollY + 140;
    let activeId = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top + window.scrollY <= marker) activeId = section.id;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      activeId = sections[sections.length - 1].id;
    }
    setActiveSection(activeId);
  }

  function onScroll() {
    if (spyTick) return;
    spyTick = true;
    requestAnimationFrame(updateActiveSection);
  }

  if (sections.length) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateActiveSection();
  }

  // Smooth anchor offset for sticky header
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
      history.pushState(null, '', id);
    });
  });
})();