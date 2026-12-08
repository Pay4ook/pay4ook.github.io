﻿﻿/* NOCTURNE вЂ” 3D perfume bottle presentation */
(() => {
  'use strict';

  const canvas = document.getElementById('scene-canvas');
  const fallback = document.getElementById('bottleFallback');
  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');
  const btnSpray = document.getElementById('btnSpray');
  const btnSpray2 = document.getElementById('btnSpray2');
  const callouts = Array.from(document.querySelectorAll('.callout[data-part]'));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prefersReduced = () => reduceMotion;
  const mobile = window.matchMedia('(max-width: 860px)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* -------------------- NAV / UI -------------------- */
  function syncHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      siteNav.classList.toggle('is-open', !open);
      document.body.classList.toggle('nav-open', !open);
    });
    siteNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('is-open');
        document.body.classList.remove('nav-open');
      });
    });
  }

  // Smooth anchor scroll (respect reduced motion)
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
      history.pushState(null, '', id);
    });
  });

  // Reveal on scroll
  const revealEls = Array.from(document.querySelectorAll('.hero__copy, .anatomy__copy, .spray__copy, .notes__copy, .details__copy, .order__copy, .order__form, .note-group, .detail'));
  revealEls.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = ((i % 6) * 0.08) + 's';
  });
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Active nav link
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link[href^="#"]'));
  function syncActiveLink() {
    let current = '';
    const offset = window.innerHeight * 0.35;
    sections.forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.top <= offset && r.bottom > offset) current = s.id;
    });
    navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + current));
  }
  window.addEventListener('scroll', syncActiveLink, { passive: true });
  syncActiveLink();

  // Ingredient background parallax + notes highlight
  const ingWrap = document.getElementById('ingredientsBg');
  const ingEls = Array.from(document.querySelectorAll('.ing[data-note]'));
  function syncIngredients() {
    if (!ingWrap) return;
    const y = window.scrollY || 0;
    if (!reduceMotion) {
      ingWrap.style.setProperty('--scrollY', (-y).toFixed(1) + 'px');
      // very slow rotation per element
      ingEls.forEach((el, i) => {
        const base = parseFloat((el.style.getPropertyValue('--r') || '0').replace('deg','')) || 0;
        const drift = Math.sin((y * 0.001) + i) * 3;
        el.style.transform = `translate3d(0, calc(var(--scrollY, 0px) * var(--s)), 0) rotate(${(base + drift).toFixed(2)}deg)`;
      });
    } else {
      ingWrap.style.setProperty('--scrollY', '0px');
    }
  }
  window.addEventListener('scroll', syncIngredients, { passive: true });
  syncIngredients();

  const noteGroups = Array.from(document.querySelectorAll('.note-group'));
  const notesSection = document.getElementById('notes');
  function setIngredientActive() {
    if (!ingEls.length) return;
    const notesRect = notesSection ? notesSection.getBoundingClientRect() : null;
    const notesInView = notesRect && notesRect.top < window.innerHeight * 0.75 && notesRect.bottom > window.innerHeight * 0.25;
    document.body.classList.toggle('notes-active', !!notesInView);
    ingEls.forEach(el => el.classList.remove('is-active'));
    if (!notesInView) return;
    // highlight groups currently in viewport
    const activeKinds = new Set();
    noteGroups.forEach((group, idx) => {
      const r = group.getBoundingClientRect();
      const inView = r.top < window.innerHeight * 0.8 && r.bottom > window.innerHeight * 0.2;
      if (inView) {
        if (idx === 0) activeKinds.add('top');
        if (idx === 1) activeKinds.add('heart');
        if (idx === 2) activeKinds.add('base');
      }
    });
    // if none specific, softly highlight all when section is visible
    if (activeKinds.size === 0) ['top','heart','base'].forEach(k=>activeKinds.add(k));
    ingEls.forEach(el => { if (activeKinds.has(el.dataset.note)) el.classList.add('is-active'); });
  }
  window.addEventListener('scroll', setIngredientActive, { passive: true });
  setIngredientActive();

  // Form (demo)
  const form = document.getElementById('orderForm');
  const formStatus = document.getElementById('formStatus');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const phone = form.elements.phone.value.trim();
      const consent = form.elements.consent.checked;
      formStatus.className = 'form-status';
      if (!name || !phone) {
        formStatus.textContent = 'РџРѕР¶Р°Р»СѓР№СЃС‚Р°, СѓРєР°Р¶РёС‚Рµ РёРјСЏ Рё С‚РµР»РµС„РѕРЅ.';
        formStatus.classList.add('is-error');
        return;
      }
      if (!consent) {
        formStatus.textContent = 'РќСѓР¶РЅРѕ РїРѕРґС‚РІРµСЂРґРёС‚СЊ СЃРѕРіР»Р°СЃРёРµ, С‡С‚РѕР±С‹ РјС‹ РјРѕРіР»Рё СЃРІСЏР·Р°С‚СЊСЃСЏ СЃ РІР°РјРё.';
        formStatus.classList.add('is-error');
        return;
      }
      formStatus.textContent = 'Р—Р°СЏРІРєР° РїСЂРёРЅСЏС‚Р° (РґРµРјРѕ). Р’ СЂРµР°Р»СЊРЅРѕРј РїСЂРѕРµРєС‚Рµ Р·РґРµСЃСЊ Р±СѓРґРµС‚ РѕС‚РїСЂР°РІРєР° РІ CRM РёР»Рё РјРµСЃСЃРµРЅРґР¶РµСЂ.';
      form.reset();
    });
  }
  /* -------------------- WEBGL / THREE -------------------- */
  const hasWebGL = (() => {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) { return false; }
  })();

  if (!canvas || !window.THREE || !hasWebGL) {
    document.documentElement.classList.add('no-webgl');
    if (canvas) canvas.style.display = 'none';
    if (fallback) fallback.style.display = 'flex';
    return;
  }

  const isMobile = () => mobile.matches;
  const DPR = () => Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, t) => { t = clamp((t - a) / (b - a || 1), 0, 1); return t * t * (3 - 2 * t); };

  let renderer, scene, camera, bottle, spraySystem, sprayDrops, sprayLight, envRT = null;
  let parts = {};
  let raf = 0;
  let running = false;
  let tPrev = 0;
  let scrollP = 0;
  let smoothP = 0;
  let dragging = false;
  let dragMoved = false;
  let dragPointerId = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragLastX = 0;
  let dragLastY = 0;
  let dragMode = null; // 'rotate' | 'scroll'
  let velY = 0;
  let velX = 0;
  let rotY = 0.45;
  let rotX = 0.08;
  let autoRot = 0;
  let sprayCooldown = 0;
  let lastSprayPhase = false;
  let sprayBurst = 0;
  let sprayFlash = 0;
  let shakeT = 0;
  let exposureBoost = 0;
  let atomizerPress = 0;
  let atomizerPressVel = 0;

  function getScrollP() {
    const h = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return clamp(window.scrollY / h, 0, 1);
  }

  /* -------------------- SCENE SETUP -------------------- */
  function init() {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(DPR());
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0x000000, 0);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 0.15, 7.6);
    camera.lookAt(0, 0, 0);

    setupEnvironment();
    addLights();
    buildBottle();
    buildSpray();
    bindDrag();

    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);

    scrollP = getScrollP();
    smoothP = scrollP;
    onResize();
    applyLayout(true);
    running = true;
    requestAnimationFrame(loop);
  }

  function makeGradientEnv() {
    // simple cube env from canvases (warm top / dark bottom / softbox left)
    const faces = [];
    const configs = [
      { name: 'px', c1: '#2a2118', c2: '#0a0908', spot: [0.25,0.35] },
      { name: 'nx', c1: '#4a3a24', c2: '#0b0908', spot: [0.7,0.35] }, // softbox side
      { name: 'py', c1: '#5a4630', c2: '#2a1f16', spot: [0.5,0.8] },
      { name: 'ny', c1: '#140f0b', c2: '#050403', spot: [0.5,0.2] },
      { name: 'pz', c1: '#35291c', c2: '#0a0908', spot: [0.35,0.35] },
      { name: 'nz', c1: '#1a1510', c2: '#050403', spot: [0.6,0.35] }
    ];
    configs.forEach((cfg) => {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const g = c.getContext('2d');
      const grad = g.createLinearGradient(0,0,0,128);
      grad.addColorStop(0, cfg.c1);
      grad.addColorStop(1, cfg.c2);
      g.fillStyle = grad;
      g.fillRect(0,0,128,128);
      const rg = g.createRadialGradient(c.width*cfg.spot[0], c.height*cfg.spot[1], 2, c.width*cfg.spot[0], c.height*cfg.spot[1], 70);
      rg.addColorStop(0, 'rgba(255,236,205,0.55)');
      rg.addColorStop(1, 'rgba(255,236,205,0)');
      g.fillStyle = rg;
      g.fillRect(0,0,128,128);
      faces.push(c);
    });
    const tex = new THREE.CubeTexture(faces);
    tex.needsUpdate = true;
    if ('encoding' in tex) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function setupEnvironment() {
    try {
      if (THREE.PMREMGenerator && THREE.RoomEnvironment) {
        const pmrem = new THREE.PMREMGenerator(renderer);
        envRT = pmrem.fromScene(new THREE.RoomEnvironment(renderer), 0.04).texture;
        scene.environment = envRT;
        pmrem.dispose();
      } else {
        scene.environment = null;
        scene.userData.fallbackEnv = makeGradientEnv();
      }
    } catch (e) {
      scene.environment = null;
      scene.userData.fallbackEnv = makeGradientEnv();
    }
  }

  function addLights() {
    const amb = new THREE.AmbientLight(0xe6d7bd, 0.42);
    scene.add(amb);

    const key = new THREE.DirectionalLight(0xfff2d8, 1.65);
    key.position.set(4.5, 5.5, 5.5);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xb8c8ff, 0.45);
    fill.position.set(-5, 1.5, 3.5);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xe8cf8a, 1.35);
    rim.position.set(-4, 3.5, -4.5);
    scene.add(rim);

    const back = new THREE.PointLight(0xc9a227, 0.9, 20);
    back.position.set(0.5, 1.0, -3.5);
    scene.add(back);

    sprayLight = new THREE.PointLight(0xffe9c4, 0, 7);
    sprayLight.position.set(0.25, 2.2, 0.6);
    scene.add(sprayLight);
  }

  /* -------------------- BOTTLE BUILD -------------------- */
  function roundedRectShape(w, h, r) {
    const x = -w/2, y = -h/2;
    const s = new THREE.Shape();
    s.moveTo(x+r, y);
    s.lineTo(x+w-r, y);
    s.quadraticCurveTo(x+w, y, x+w, y+r);
    s.lineTo(x+w, y+h-r);
    s.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
    s.lineTo(x+r, y+h);
    s.quadraticCurveTo(x, y+h, x, y+h-r);
    s.lineTo(x, y+r);
    s.quadraticCurveTo(x, y, x+r, y);
    return s;
  }

  function makeRoundedBoxGeo(w, h, d, r, bevelSeg) {
    const shape = roundedRectShape(w, h, r);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: r,
      bevelSegments: bevelSeg || 5,
      curveSegments: 4,
      steps: 1
    });
    // center on Z and keep Y centered
    geo.translate(0, 0, -d/2);
    geo.computeVertexNormals();
    return geo;
  }

  function makeLabelTexture() {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 1640;
    const tex = new THREE.CanvasTexture(c);
    if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    else tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;

    function draw() {
      const g = c.getContext('2d');
      // paper
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = '#f4eee2';
      g.fillRect(0, 0, c.width, c.height);

      // subtle paper noise
      for (let i = 0; i < 5000; i++) {
        const a = Math.random() * 0.025;
        g.fillStyle = `rgba(70,55,35,${a})`;
        g.fillRect(Math.random() * c.width, Math.random() * c.height, 2, 2);
      }

      // border
      g.strokeStyle = '#c9a227';
      g.lineWidth = 4;
      g.strokeRect(72, 72, c.width - 144, c.height - 144);
      g.strokeStyle = 'rgba(201,162,39,0.35)';
      g.lineWidth = 2;
      g.strokeRect(104, 104, c.width - 208, c.height - 208);

      g.fillStyle = '#1a1612';
      g.textBaseline = 'middle';

      // top: MAISON
      g.font = '400 70px "Cormorant Garamond", Georgia, "Times New Roman", serif';
      const top = 'MAISON';
      const tls = 12;
      let tw = 0; for (const ch of top) tw += g.measureText(ch).width + tls; tw -= tls;
      let tx = (c.width - tw) / 2;
      g.textAlign = 'left';
      for (const ch of top) { g.fillText(ch, tx, 300); tx += g.measureText(ch).width + tls; }

      // center: NOCTURNE
      g.font = '700 200px "Cormorant Garamond", Georgia, "Times New Roman", serif';
      const word = 'NOCTURNE';
      const ls = 10;
      let ww = 0; for (const ch of word) ww += g.measureText(ch).width + ls; ww -= ls;
      let wx = (c.width - ww) / 2;
      for (const ch of word) { g.fillText(ch, wx, 800); wx += g.measureText(ch).width + ls; }

      // divider
      g.strokeStyle = 'rgba(201,162,39,0.75)';
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(c.width / 2 - 360, 980); g.lineTo(c.width / 2 + 360, 980); g.stroke();

      // bottom
      g.font = '400 60px "Cormorant Garamond", Georgia, "Times New Roman", serif';
      const sub = 'EXTRAIT DE PARFUM ? 50 ML';
      const sls = 6;
      let sw = 0; for (const ch of sub) sw += g.measureText(ch).width + sls; sw -= sls;
      let sx = (c.width - sw) / 2;
      for (const ch of sub) { g.fillText(ch, sx, 1120); sx += g.measureText(ch).width + sls; }

      tex.needsUpdate = true;
    }

    // draw after fonts are ready to avoid blank label
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { draw(); }).catch(() => { draw(); });
    } else {
      draw();
    }
    // immediate fallback draw (will be replaced once fonts are ready)
    draw();
    return tex;
  }

  function makeParticleTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32,32,1,32,32,30);
    grad.addColorStop(0,'rgba(255,250,242,1)');
    grad.addColorStop(0.35,'rgba(255,246,232,0.85)');
    grad.addColorStop(1,'rgba(255,246,232,0)');
    g.fillStyle = grad;
    g.fillRect(0,0,64,64);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function buildBottle() {
    bottle = new THREE.Group();
    bottle.name = 'bottle';
    scene.add(bottle);

    const envMap = scene.environment || scene.userData.fallbackEnv || null;

    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9a227,
      metalness: 1.0,
      roughness: 0.18,
      envMap: envMap,
      envMapIntensity: 2.0,
      clearcoat: 0.25,
      clearcoatRoughness: 0.2,
      emissive: 0x2a1c04,
      emissiveIntensity: 0.18
    });
    const goldMat2 = new THREE.MeshPhysicalMaterial({
      color: 0xb8921f,
      metalness: 1.0,
      roughness: 0.3,
      envMap: envMap,
      envMapIntensity: 1.8,
      emissive: 0x1f1503,
      emissiveIntensity: 0.12
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.02,
      transmission: 1.0,
      thickness: 2.2,
      ior: 1.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMap: envMap,
      envMapIntensity: 1.6,
      transparent: true,
      opacity: 1,
      specularIntensity: 1,
      specularColor: 0xffffff
    });
    const glassBottomMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.03,
      transmission: 0.95,
      thickness: 4.0,
      ior: 1.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMap: envMap,
      envMapIntensity: 1.4,
      transparent: true
    });
    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8913f,
      metalness: 0.0,
      roughness: 0.1,
      transmission: 0.9,
      thickness: 1.5,
      ior: 1.36,
      transparent: true,
      opacity: 1,
      attenuationColor: new THREE.Color(0x8a5a1a),
      attenuationDistance: 0.6,
      envMap: envMap,
      envMapIntensity: 0.8
    });
    const tubeMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8dcc8,
      metalness: 0.0,
      roughness: 0.08,
      transmission: 0.6,
      thickness: 0.05,
      transparent: true,
      opacity: 0.45,
      ior: 1.4
    });

    const BW = 1.0, BH = 1.5, BD = 0.42;
    const bodyY = -0.2;

    // Outer glass shell
    const glassGeo = makeRoundedBoxGeo(BW, BH, BD, 0.04, 6);
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.name = 'glass';
    glass.position.y = bodyY;
    bottle.add(glass);
    parts.glass = glass;

    // Thick bottom
    const bottomGeo = makeRoundedBoxGeo(BW*0.96, 0.18, BD*0.92, 0.03, 4);
    const glassBottom = new THREE.Mesh(bottomGeo, glassBottomMat);
    glassBottom.position.y = bodyY - BH/2 + 0.09;
    bottle.add(glassBottom);
    parts.glassBottom = glassBottom;

    // Liquid (78% fill)
    const liquidH = BH * 0.78;
    const liquidGeo = makeRoundedBoxGeo(BW * 0.9, liquidH, BD * 0.86, 0.03, 4);
    const liquid = new THREE.Mesh(liquidGeo, liquidMat);
    liquid.name = 'liquid';
    liquid.position.y = bodyY - (BH - liquidH) / 2 + 0.04;
    bottle.add(liquid);
    parts.liquid = liquid;

    // Neck / collar base
    const collarGeo = new THREE.CylinderGeometry(0.17, 0.19, 0.1, 48);
    const collar = new THREE.Mesh(collarGeo, goldMat2);
    collar.name = 'collar';
    collar.position.y = bodyY + BH/2 + 0.05;
    bottle.add(collar);
    parts.collar = collar;

    // Shoulder ring
    const shoulderGeo = new THREE.CylinderGeometry(0.24, 0.30, 0.08, 48);
    const shoulder = new THREE.Mesh(shoulderGeo, goldMat2);
    shoulder.position.y = bodyY + BH/2 + 0.0;
    bottle.add(shoulder);
    parts.shoulder = shoulder;

    // Atomizer body
    const atomizerGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.16, 48);
    const atomizer = new THREE.Mesh(atomizerGeo, goldMat);
    atomizer.name = 'atomizer';
    atomizer.position.y = collar.position.y + 0.13;
    bottle.add(atomizer);
    parts.atomizer = atomizer;

    // Atomizer button
    const buttonGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.08, 48);
    const atomizerBtn = new THREE.Mesh(buttonGeo, goldMat);
    atomizerBtn.name = 'atomizerBtn';
    atomizerBtn.position.y = atomizer.position.y + 0.12;
    bottle.add(atomizerBtn);
    parts.atomizerBtn = atomizerBtn;

    // Nozzle (sticks out to the side/front-right)
    const nozzleGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.12, 24);
    const nozzle = new THREE.Mesh(nozzleGeo, goldMat);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.set(0.16, atomizerBtn.position.y + 0.0, 0);
    bottle.add(nozzle);
    parts.nozzle = nozzle;

    const nozzleTipGeo = new THREE.CylinderGeometry(0.018, 0.025, 0.03, 24);
    const nozzleTip = new THREE.Mesh(nozzleTipGeo, new THREE.MeshPhysicalMaterial({color:0xd8c07a, metalness:1, roughness:0.15, envMap, envMapIntensity:1.8}));
    nozzleTip.rotation.z = Math.PI / 2;
    nozzleTip.position.set(0.225, nozzle.position.y, 0);
    bottle.add(nozzleTip);
    parts.nozzleTip = nozzleTip;

    // Cap (cylinder with vertical flutes)
    const capGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.42, 64, 1, false);
    const cap = new THREE.Mesh(capGeo, goldMat);
    cap.name = 'cap';
    cap.position.y = atomizerBtn.position.y + 0.29;
    bottle.add(cap);
    parts.cap = cap;

    // Cap top
    const capTopGeo = new THREE.CylinderGeometry(0.255, 0.255, 0.02, 64);
    const capTop = new THREE.Mesh(capTopGeo, new THREE.MeshPhysicalMaterial({ color: 0xe4c96a, metalness: 1, roughness: 0.14, envMap, envMapIntensity: 2.2, emissive: 0x4a360a, emissiveIntensity: 0.2 }));
    capTop.position.y = cap.position.y + 0.22;
    bottle.add(capTop);
    parts.capTop = capTop;

    // Cap inner rim
    const capRimGeo = new THREE.TorusGeometry(0.255, 0.008, 12, 64);
    const capRim = new THREE.Mesh(capRimGeo, goldMat2);
    capRim.rotation.x = Math.PI/2;
    capRim.position.y = cap.position.y - 0.21;
    bottle.add(capRim);
    parts.capRim = capRim;

    // Tube
    const tubeGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.15, 16);
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tube.name = 'tube';
    tube.position.set(0.04, bodyY - 0.05, 0.06);
    bottle.add(tube);
    parts.tube = tube;

    // Spring around tube (visible in exploded view)
    const springPts = [];
    const turns = 4;
    const springH = 0.28;
    const springR = 0.038;
    const segs = 140;
    for (let i=0;i<=segs;i++){
      const t = i/segs;
      const ang = t * Math.PI * 2 * turns;
      springPts.push(new THREE.Vector3(Math.cos(ang)*springR, t*springH - springH/2, Math.sin(ang)*springR));
    }
    const springCurve = new THREE.CatmullRomCurve3(springPts);
    const springGeo = new THREE.TubeGeometry(springCurve, 180, 0.006, 8, false);
    const springMat = new THREE.MeshPhysicalMaterial({ color: 0xd8d2c8, metalness: 1, roughness: 0.25, envMap, envMapIntensity: 1.6 });
    const spring = new THREE.Mesh(springGeo, springMat);
    spring.name = 'spring';
    spring.position.set(0.04, bodyY + 0.52, 0.06);
    bottle.add(spring);
    parts.spring = spring;

    // Front label (paper)
    const labelTex = makeLabelTexture();
    const labelGeo = new THREE.PlaneGeometry(0.62, 0.5);
    const labelMat = new THREE.MeshStandardMaterial({ map: labelTex, transparent: false, roughness: 0.9, metalness: 0.0, color: 0xffffff });
    const label = new THREE.Mesh(labelGeo, labelMat);
    label.name = 'label';
    label.position.set(0, bodyY - 0.02, BD/2 + 0.012);
    bottle.add(label);
    parts.label = label;

    // Back label subtle (paper tone only, no readable text mirror)
    const labelBackMat = new THREE.MeshStandardMaterial({ color: 0xefe7d8, transparent: false, roughness: 0.92, metalness: 0.0 });
    const labelBack = new THREE.Mesh(labelGeo.clone(), labelBackMat);
    labelBack.position.set(0, bodyY - 0.02, -BD/2 - 0.012);
    labelBack.rotation.y = Math.PI;
    bottle.add(labelBack);
    parts.labelBack = labelBack;

    // Store base transforms
    Object.keys(parts).forEach((k) => {
      const o = parts[k];
      o.userData.basePos = o.position.clone();
      o.userData.baseRot = o.rotation.clone();
      o.userData.baseScale = o.scale.clone();
      if (o.material && o.material.opacity !== undefined && o.userData.baseOpacity === undefined) {
        o.userData.baseOpacity = o.material.opacity;
      }
    });

    // keep atomizer group reference for click/raycast
    bottle.userData.atomizerParts = [parts.atomizer, parts.atomizerBtn, parts.nozzle, parts.nozzleTip];
  }

  /* -------------------- SPRAY PARTICLES -------------------- */
  function makeSpraySystem(count, opts) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const life = new Float32Array(count);
    const maxLife = new Float32Array(count);
    const size = new Float32Array(count);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i*3] = pos[i*3+1] = pos[i*3+2] = 9999;
      life[i] = -1; maxLife[i] = 1; size[i] = 1; seed[i] = Math.random()*Math.PI*2;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aLife', new THREE.BufferAttribute(life, 1));
    geo.setAttribute('aMaxLife', new THREE.BufferAttribute(maxLife, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const mat = new THREE.PointsMaterial({
      color: opts.color || 0xefe4d2,
      size: opts.size || 0.012,
      map: makeParticleTexture(),
      transparent: true,
      opacity: opts.opacity || 0.5,
      depthWrite: false,
      blending: THREE.NormalBlending,
      sizeAttenuation: true
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.visible = false;
    points.userData = {
      vel, count, active: false, age: 0,
      gravity: opts.gravity ?? 0.45,
      drag: opts.drag ?? 0.945,
      turb: opts.turb ?? 0.05,
      sizeStart: opts.sizeStart ?? 0.005,
      sizeEnd: opts.sizeEnd ?? 0.018,
      fadeIn: opts.fadeIn ?? 0.08,
      lifeMin: opts.lifeMin ?? 0.7,
      lifeMax: opts.lifeMax ?? 1.6,
      speedMin: opts.speedMin ?? 1.8,
      speedMax: opts.speedMax ?? 4.6,
      cone: opts.cone ?? 0.49,
      opacityMax: opts.opacityMax ?? 0.5
    };
    scene.add(points);
    return points;
  }

  function buildSpray() {
    const mistCount = isMobile() ? 2500 : 6000;
    const dropCount = isMobile() ? 220 : 500;
    // mist: soft haze, sideways-up
    spraySystem = makeSpraySystem(mistCount, {
      color: 0xefe4d2, size: 0.012, opacity: 0.5, opacityMax: 0.5,
      gravity: 0.45, drag: 0.945, turb: 0.05,
      sizeStart: 0.005, sizeEnd: 0.018,
      fadeIn: 0.08, lifeMin: 0.8, lifeMax: 1.6,
      speedMin: 1.8, speedMax: 4.6, cone: 0.49
    });
    // droplets: heavier, shorter
    sprayDrops = makeSpraySystem(dropCount, {
      color: 0xefe4d2, size: 0.028, opacity: 0.35, opacityMax: 0.35,
      gravity: 0.85, drag: 0.955, turb: 0.02,
      sizeStart: 0.02, sizeEnd: 0.045,
      fadeIn: 0.03, lifeMin: 0.35, lifeMax: 0.8,
      speedMin: 2.0, speedMax: 4.0, cone: 0.32
    });
  }

  function getNozzleWorldPos() {
    const v = new THREE.Vector3(0.24, 0, 0);
    if (parts.nozzleTip) parts.nozzleTip.getWorldPosition(v);
    else if (parts.nozzle) parts.nozzle.getWorldPosition(v);
    return v;
  }
  function getNozzleWorldDir() {
    // side-up spray (~53deg up, lateral) per spec
    const q = new THREE.Quaternion();
    const dir = new THREE.Vector3(0.55, 0.75, 0.3).normalize();
    if (parts.nozzleTip) {
      parts.nozzleTip.getWorldQuaternion(q);
      dir.set(0.55, 0.75, 0.3).applyQuaternion(q).normalize();
    } else if (bottle) {
      bottle.getWorldQuaternion(q);
      dir.applyQuaternion(q).normalize();
    }
    return dir;
  }

  function emitSystem(system, origin, dir, countMul) {
    if (!system) return;
    const u = system.userData;
    const pos = system.geometry.attributes.position.array;
    const vel = u.vel;
    const life = system.geometry.attributes.aLife.array;
    const maxLife = system.geometry.attributes.aMaxLife.array;
    const size = system.geometry.attributes.aSize.array;
    const n = Math.floor(u.count * (countMul || 1));
    // build orthonormal basis around dir
    const up = Math.abs(dir.y) < 0.95 ? new THREE.Vector3(0,1,0) : new THREE.Vector3(1,0,0);
    const right = new THREE.Vector3().crossVectors(dir, up).normalize();
    const up2 = new THREE.Vector3().crossVectors(right, dir).normalize();
    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      pos[i3] = origin.x + (Math.random() - 0.5) * 0.02;
      pos[i3+1] = origin.y + (Math.random() - 0.5) * 0.02;
      pos[i3+2] = origin.z + (Math.random() - 0.5) * 0.02;
      // cone
      const a = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.7) * u.cone;
      const vr = Math.cos(a) * r;
      const vu = Math.sin(a) * r;
      const speed = u.speedMin + Math.random() * (u.speedMax - u.speedMin);
      const vx = dir.x + right.x * vr + up2.x * vu;
      const vy = dir.y + right.y * vr + up2.y * vu;
      const vz = dir.z + right.z * vr + up2.z * vu;
      const inv = 1 / Math.max(0.0001, Math.sqrt(vx*vx+vy*vy+vz*vz));
      vel[i3] = vx * inv * speed;
      vel[i3+1] = vy * inv * speed;
      vel[i3+2] = vz * inv * speed;
      const ml = u.lifeMin + Math.random() * (u.lifeMax - u.lifeMin);
      life[i] = ml; maxLife[i] = ml;
      size[i] = u.sizeStart + Math.random() * (u.sizeEnd - u.sizeStart);
    }
    // hide rest
    for (let i = n; i < u.count; i++) { life[i] = -1; pos[i*3] = 9999; }
    system.geometry.attributes.position.needsUpdate = true;
    system.geometry.attributes.aLife.needsUpdate = true;
    system.geometry.attributes.aMaxLife.needsUpdate = true;
    system.geometry.attributes.aSize.needsUpdate = true;
    system.visible = true;
    u.active = true;
    u.age = 0;
  }

  function triggerSpray() {
    if (!spraySystem || prefersReduced()) return;
    if (sprayCooldown > 0) return;
    const origin = getNozzleWorldPos();
    const dir = getNozzleWorldDir();
    emitSystem(spraySystem, origin, dir, 1);
    emitSystem(sprayDrops, origin, dir, 1);
    sprayCooldown = 1.2;
    sprayBurst = 1;
    atomizerPress = 1;
    atomizerPressVel = 0;
    // button feedback
    if (btnSpray) {
      btnSpray.classList.add('is-pressed');
      btnSpray.disabled = true;
      setTimeout(() => { btnSpray.classList.remove('is-pressed'); }, 140);
      setTimeout(() => { btnSpray.disabled = false; }, 1200);
    }
  }

  function updateOneSpray(system, dt, now) {
    if (!system) return;
    const u = system.userData;
    if (!u.active) return;
    u.age += dt;
    const pos = system.geometry.attributes.position.array;
    const vel = u.vel;
    const life = system.geometry.attributes.aLife.array;
    const maxLife = system.geometry.attributes.aMaxLife.array;
    const size = system.geometry.attributes.aSize.array;
    const seed = system.geometry.attributes.aSeed.array;
    let alive = 0;
    // normalize per-frame drag so it feels stable across frame rates
    const dragFactor = Math.pow(u.drag, dt * 60);
    for (let i = 0; i < u.count; i++) {
      if (life[i] <= 0) continue;
      alive++;
      life[i] -= dt;
      const i3 = i * 3;
      // turbulence
      const t = now * 0.0025 + seed[i];
      vel[i3] += Math.sin(t * 3.0) * u.turb * dt;
      vel[i3+2] += Math.cos(t * 2.7) * u.turb * dt;
      // gravity (downward)
      vel[i3+1] -= u.gravity * dt;
      // integrate
      pos[i3] += vel[i3] * dt;
      pos[i3+1] += vel[i3+1] * dt;
      pos[i3+2] += vel[i3+2] * dt;
      // drag per frame
      vel[i3] *= dragFactor;
      vel[i3+1] *= dragFactor;
      vel[i3+2] *= dragFactor;
      // size growth as mist expands
      const ageNorm = 1 - clamp(life[i] / Math.max(0.0001, maxLife[i]), 0, 1);
      size[i] = lerp(u.sizeStart, u.sizeEnd, easeOutCubic(ageNorm));
      if (life[i] <= 0) { pos[i3] = 9999; pos[i3+1] = 9999; pos[i3+2] = 9999; }
    }
    system.geometry.attributes.position.needsUpdate = true;
    system.geometry.attributes.aLife.needsUpdate = true;
    system.geometry.attributes.aSize.needsUpdate = true;
    // opacity envelope: 0 -> max in 80ms -> 0 at end (easeOut)
    // use system age as a proxy for global envelope; per-particle fade handled by life ratio
    const globalT = clamp(u.age / (u.lifeMax + 0.25), 0, 1);
    const fadeIn = clamp(u.age / 0.08, 0, 1);
    const fadeOut = 1 - easeOutCubic(globalT);
    const maxOp = (u.opacityMax != null) ? u.opacityMax : 0.5;
    system.material.opacity = maxOp * fadeIn * fadeOut;
    system.material.size = u.sizeEnd;
    if (alive === 0 || u.age > u.lifeMax + 0.35) {
      u.active = false;
      system.visible = false;
    }
  }

  function updateSpray(dt, now) {
    if (!spraySystem && !sprayDrops) return;
    sprayCooldown = Math.max(0, sprayCooldown - dt);
    updateOneSpray(spraySystem, dt, now);
    updateOneSpray(sprayDrops, dt, now);

    // atomizer press animation (down 90ms, return)
    if (atomizerPress > 0) {
      atomizerPress -= dt * 6.5;
      if (atomizerPress < 0) atomizerPress = 0;
    }
    const press = atomizerPress > 0 ? Math.sin(clamp(1 - atomizerPress, 0, 1) * Math.PI) : 0;
    const pressAmt = press * 0.05;
    if (parts.atomizerBtn) parts.atomizerBtn.position.y = parts.atomizerBtn.userData.basePos.y - pressAmt;
    if (parts.nozzle) parts.nozzle.position.y = parts.nozzle.userData.basePos.y - pressAmt;
    if (parts.nozzleTip) parts.nozzleTip.position.y = parts.nozzleTip.userData.basePos.y - pressAmt;

    // no flash/exposure pulse (keeps spray from overexposing)
    if (shakeT > 0) { shakeT -= dt; if (shakeT < 0) shakeT = 0; }
  }

  /* -------------------- DRAG / ROTATION -------------------- */
  function getBottleScreenRect() {
    // approximate bottle area for pointer capture decision
    if (!camera || !bottle) return null;
    const center = new THREE.Vector3();
    bottle.getWorldPosition(center);
    const p = center.clone().project(camera);
    const w = window.innerWidth, h = window.innerHeight;
    const cx = (p.x * 0.5 + 0.5) * w;
    const cy = (-p.y * 0.5 + 0.5) * h;
    const m = isMobile();
    const bw = m ? w * 0.42 : w * 0.22;
    const bh = m ? h * 0.42 : h * 0.62;
    return { x: cx - bw/2, y: cy - bh/2, w: bw, h: bh, cx, cy };
  }
  function isOverBottle(clientX, clientY) {
    const r = getBottleScreenRect();
    if (!r) return false;
    return clientX >= r.x && clientX <= r.x + r.w && clientY >= r.y && clientY <= r.y + r.h;
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pickAtomizer(clientX, clientY) {
    if (!camera || !bottle) return false;
    const w = window.innerWidth, h = window.innerHeight;
    ndc.x = (clientX / w) * 2 - 1;
    ndc.y = -(clientY / h) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const targets = [parts.cap, parts.capTop, parts.atomizer, parts.atomizerBtn, parts.nozzle, parts.nozzleTip, parts.collar, parts.glass].filter(Boolean);
    const hits = raycaster.intersectObjects(targets, false);
    return hits.length > 0;
  }

  function bindDrag() {
    if (!canvas) return;
    // Canvas stays pointer-events:none so content is clickable; we listen on window.
    canvas.style.pointerEvents = 'none';

    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest && e.target.closest('a,button,input,textarea,select,label,.site-nav,.nav-toggle')) return;
      // only engage if pointer is near bottle area so page remains scrollable elsewhere
      if (!isOverBottle(e.clientX, e.clientY)) return;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      dragging = true;
      dragMoved = false;
      dragMode = null;
      dragPointerId = e.pointerId;
      velX = 0; velY = 0;
    };

    const onMove = (e) => {
      if (!dragging || e.pointerId !== dragPointerId) return;
      const dx = e.clientX - dragLastX;
      const dy = e.clientY - dragLastY;
      const totalDx = e.clientX - dragStartX;
      const totalDy = e.clientY - dragStartY;

      if (!dragMode) {
        if (Math.abs(totalDx) < 4 && Math.abs(totalDy) < 4) return;
        // On touch: mostly vertical movement => let page scroll
        if (e.pointerType === 'touch' && Math.abs(totalDy) > Math.abs(totalDx) * 1.15) {
          dragMode = 'scroll';
          dragging = false;
          return;
        }
        dragMode = 'rotate';
        dragMoved = true;
      }

      if (dragMode === 'rotate') {
        rotY += dx * 0.008;
        rotX = clamp(rotX + dy * 0.005, -0.55, 0.55);
        velY = dx * 0.008;
        velX = dy * 0.005;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
      }
    };

    const onUp = (e) => {
      if (e.pointerId !== dragPointerId) return;
      const wasDrag = dragMoved;
      const sx = dragStartX, sy = dragStartY;
      dragging = false;
      dragMode = null;
      dragPointerId = null;
      // click/tap on bottle (not dragged) => spray
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (!wasDrag && Math.sqrt(dx*dx+dy*dy) < 8) {
        if (pickAtomizer(e.clientX, e.clientY)) triggerSpray();
      }
    };

    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    // Double click resets rotation
    window.addEventListener('dblclick', (e) => {
      if (isOverBottle(e.clientX, e.clientY)) { rotY = 0.45; rotX = 0.08; velX = 0; velY = 0; }
    });
  }

  /* -------------------- LAYOUT / SCROLL ANIMATION -------------------- */
  function getLayout() {
    const w = window.innerWidth;
    const m = w < 768;
    const t = w >= 768 && w < 1024;
    if (m) return { x: 0, y: 1.05, scale: 0.55, camZ: 8.6, camY: 0.55, mode: 'mobile' };
    if (t) return { x: 1.15, y: -0.05, scale: 0.82, camZ: 7.8, camY: 0.2, mode: 'tablet' };
    // desktop: bottle centered around +28% screen => world x ~1.65, max ~34% width
    return { x: 1.65, y: -0.12, scale: 1.0, camZ: 7.4, camY: 0.18, mode: 'desktop' };
  }

  function setBasePose() {
    // reset parts
    Object.keys(parts).forEach((k) => {
      const o = parts[k];
      if (!o.userData.basePos) return;
      o.position.copy(o.userData.basePos);
      o.rotation.copy(o.userData.baseRot);
      o.scale.copy(o.userData.baseScale);
      if (o.material && o.material.opacity !== undefined && o.userData.baseOpacity === undefined) {
        o.userData.baseOpacity = o.material.opacity;
      }
    });
  }

  function easeInOutCubic(t) { t = clamp(t,0,1); return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2; }
  function easeOutCubic(t) { t = clamp(t,0,1); return 1 - Math.pow(1-t,3); }

  // Store last applied explode progress per part for callout reveal timing
  const explodePartT = { cap:0, collar:0, atomizer:0, nozzle:0, spring:0, tube:0, glass:0, liquid:0, label:0 };

  function getAnatomyProgress() {
    const section = document.getElementById('anatomy');
    if (!section) return { ap: 0, inView: false, active: false };
    const r = section.getBoundingClientRect();
    const total = Math.max(1, r.height - window.innerHeight);
    const ap = clamp(-r.top / total, 0, 1);
    const inView = r.bottom > 0 && r.top < window.innerHeight;
    // Active disassembly zone: only while the pinned section is actually engaged.
    const active = inView && ap > 0.001 && ap < 0.999;
    return { ap, inView, active };
  }

  function applyExplode(ap) {
    // Сброс, если за пределами секции anatomy
    if (ap <= 0.01) {
      setBasePose();
      Object.keys(explodePartT).forEach(k => explodePartT[k] = 0);
      return;
    }

    Object.keys(explodePartT).forEach(k => explodePartT[k] = 0);
    if (prefersReduced()) return;

    // ap 0..0.15 собран, 0.15..0.75 летит, 0.75..1 разложено
    const phaseStart = 0.15;
    const phaseEnd = 0.75;
    const span = phaseEnd - phaseStart;

    // Финальные позиции (смещения от базовых, как в ТЗ)
    const finalPos = {
      cap:      new THREE.Vector3(0.55, 1.05, 0.0),
      collar:   new THREE.Vector3(-0.45, 0.78, 0.2),
      atomizer: new THREE.Vector3(0.62, 0.52, 0.15),
      nozzle:   new THREE.Vector3(0.85, 0.30, 0.3),
      spring:   new THREE.Vector3(-0.55, 0.30, 0.1),
      tube:     new THREE.Vector3(-0.70, -0.15, 0.0),
      glass:    new THREE.Vector3(0.0, -0.75, 0.0),
      liquid:   new THREE.Vector3(0.0, -0.75, 0.0),
      label:    new THREE.Vector3(0.55, -0.45, 0.5)
    };

    const partsDef = [
      { key: 'cap',      obj: () => parts.cap,       offset: 0 },
      { key: 'collar',   obj: () => parts.collar,    offset: 0.05 },
      { key: 'atomizer', obj: () => parts.atomizerBtn, offset: 0.10 },
      { key: 'nozzle',   obj: () => parts.nozzleTip, offset: 0.15 },
      { key: 'spring',   obj: () => parts.spring,    offset: 0.20 },
      { key: 'tube',     obj: () => parts.tube,      offset: 0.25 },
      { key: 'glass',    obj: () => parts.glass,     offset: 0.30 },
      { key: 'liquid',   obj: () => parts.liquid,    offset: 0.35 },
    ];

    partsDef.forEach((d) => {
      const o = d.obj();
      if (!o || !o.userData.basePos) return;
      const t = clamp((ap - phaseStart - d.offset) / (span - 0.10), 0, 1);
      const e = easeInOutCubic(t);
      explodePartT[d.key] = Math.max(explodePartT[d.key] || 0, e);

      const start = o.userData.basePos.clone();
      const end = start.clone().add(finalPos[d.key]);
      // Дуга через контрольную точку
      const ctrl = start.clone().lerp(end, 0.45);
      ctrl.x += (Math.random() - 0.5) * 0.15; // легкая случайная боковая дуга
      ctrl.y += 0.25;
      ctrl.z += 0.10;
      const curve = new THREE.QuadraticBezierCurve3(start, ctrl, end);
      o.position.copy(curve.getPoint(e));

      // Вращение во время полета
      if (d.key === 'cap') {
        o.rotation.y = o.userData.baseRot.y + e * 2.4;
        o.rotation.z = o.userData.baseRot.z + e * 0.20;
      } else if (d.key === 'collar') {
        o.rotation.y = o.userData.baseRot.y + e * -1.8;
        o.rotation.z = o.userData.baseRot.z + e * -0.12;
      } else if (d.key === 'atomizer') {
        o.rotation.z = o.userData.baseRot.z + e * 0.14;
      } else if (d.key === 'nozzle') {
        o.rotation.z = o.userData.baseRot.z + e * -0.16;
      } else if (d.key === 'spring') {
        o.rotation.y = o.userData.baseRot.y + e * -2.4;
        o.rotation.z = o.userData.baseRot.z + e * 0.22;
      } else if (d.key === 'tube') {
        o.rotation.z = o.userData.baseRot.z + e * -0.18;
      } else if (d.key === 'glass' || d.key === 'liquid') {
        o.rotation.z = o.userData.baseRot.z + e * 0.02;
      }
    });

    // Кап-top и cap-rim следуют за cap
    if (parts.cap && (parts.capTop || parts.capRim)) {
      const capE = explodePartT.cap;
      ['capTop', 'capRim'].forEach((k) => {
        const o = parts[k];
        if (!o || !o.userData.basePos) return;
        const delta = parts.cap.position.clone().sub(parts.cap.userData.basePos);
        o.position.copy(o.userData.basePos).add(delta);
        o.rotation.y = o.userData.baseRot.y + capE * 2.0;
      });
    }

    // Этикетка лицевая к камере
    if (parts.label && parts.label.userData.basePos) {
      const t = clamp((ap - phaseStart - 0.55) / (span - 0.10), 0, 1);
      const e = easeInOutCubic(t);
      explodePartT.label = e;
      const start = parts.label.userData.basePos.clone();
      const end = start.clone().add(finalPos.label);
      const ctrl = start.clone().lerp(end, 0.42);
      ctrl.x += 0.35; ctrl.y += 0.35; ctrl.z += 0.35;
      parts.label.position.copy(new THREE.QuadraticBezierCurve3(start, ctrl, end).getPoint(e));
      // Поворачиваем лицевой стороной к камере
      parts.label.rotation.y = parts.label.userData.baseRot.y + e * (-1.05);
    }

    // Стекло+дно следуют за стеклом
    if (parts.glassBottom && parts.glass) {
      const delta = parts.glass.position.clone().sub(parts.glass.userData.basePos);
      parts.glassBottom.position.copy(parts.glassBottom.userData.basePos).add(delta);
    }
    if (parts.labelBack && parts.glass) {
      const delta = parts.glass.position.clone().sub(parts.glass.userData.basePos);
      parts.labelBack.position.copy(parts.labelBack.userData.basePos).add(delta);
      parts.labelBack.position.z += -explodePartT.glass * 0.20;
    }
  }

  function fitBottleToBounds(notesPhase, explode) {
    if (!bottle || !camera) return;
    const w = window.innerWidth, h = window.innerHeight;
    const mobile = w < 768;
    let minX = 0.52, maxX = 0.96;
    if (notesPhase > 0.25) { minX = 0.04; maxX = 0.46; } // notes: text on right
    if (mobile) { minX = 0.18; maxX = 0.82; }
    const minY = 0.08, maxY = 0.92;

    bottle.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(bottle);
    if (box.isEmpty()) return;
    const corners = [
      new THREE.Vector3(box.min.x, box.min.y, box.min.z),
      new THREE.Vector3(box.min.x, box.min.y, box.max.z),
      new THREE.Vector3(box.min.x, box.max.y, box.min.z),
      new THREE.Vector3(box.min.x, box.max.y, box.max.z),
      new THREE.Vector3(box.max.x, box.min.y, box.min.z),
      new THREE.Vector3(box.max.x, box.min.y, box.max.z),
      new THREE.Vector3(box.max.x, box.max.y, box.min.z),
      new THREE.Vector3(box.max.x, box.max.y, box.max.z),
    ];
    const project = (v) => {
      const p = v.clone().project(camera);
      return { x: (p.x * 0.5 + 0.5), y: (-p.y * 0.5 + 0.5) };
    };
    const getBounds = (cs) => {
      let b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
      cs.forEach(c => { const s = project(c); b.minX = Math.min(b.minX, s.x); b.maxX = Math.max(b.maxX, s.x); b.minY = Math.min(b.minY, s.y); b.maxY = Math.max(b.maxY, s.y); });
      b.w = b.maxX - b.minX; b.h = b.maxY - b.minY;
      return b;
    };

    let b = getBounds(corners);
    // scale down if too big for zone
    const zoneW = (maxX - minX) * 0.96;
    const zoneH = (maxY - minY) * 0.94;
    let scaleFix = 1;
    if (b.w > zoneW) scaleFix = Math.min(scaleFix, zoneW / b.w);
    if (b.h > zoneH) scaleFix = Math.min(scaleFix, zoneH / b.h);
    // also limit absolute size to avoid giant bottle
    const maxW = mobile ? 0.62 : 0.42;
    const maxH = mobile ? 0.72 : 0.82;
    if (b.w > maxW) scaleFix = Math.min(scaleFix, maxW / b.w);
    if (b.h > maxH) scaleFix = Math.min(scaleFix, maxH / b.h);

    if (scaleFix < 0.999) {
      bottle.scale.multiplyScalar(scaleFix);
      bottle.updateMatrixWorld(true);
      const box2 = new THREE.Box3().setFromObject(bottle);
      const c2 = [
        new THREE.Vector3(box2.min.x, box2.min.y, box2.min.z),
        new THREE.Vector3(box2.min.x, box2.min.y, box2.max.z),
        new THREE.Vector3(box2.min.x, box2.max.y, box2.min.z),
        new THREE.Vector3(box2.min.x, box2.max.y, box2.max.z),
        new THREE.Vector3(box2.max.x, box2.min.y, box2.min.z),
        new THREE.Vector3(box2.max.x, box2.min.y, box2.max.z),
        new THREE.Vector3(box2.max.x, box2.max.y, box2.min.z),
        new THREE.Vector3(box2.max.x, box2.max.y, box2.max.z),
      ];
      corners.length = 0; c2.forEach(x=>corners.push(x));
      b = getBounds(corners);
    }

    // shift into zone
    let shiftX = 0, shiftY = 0;
    if (b.minX < minX) shiftX += (minX - b.minX);
    if (b.maxX + shiftX > maxX) shiftX += (maxX - (b.maxX + shiftX));
    if (b.minY < minY) shiftY += (minY - b.minY);
    if (b.maxY + shiftY > maxY) shiftY += (maxY - (b.maxY + shiftY));

    if (Math.abs(shiftX) > 0.0005 || Math.abs(shiftY) > 0.0005) {
      // convert normalized screen shift to world approx at bottle depth
      const center = new THREE.Vector3(); bottle.getWorldPosition(center);
      const pC = center.clone().project(camera);
      const p2 = new THREE.Vector3(pC.x + shiftX * 2, pC.y - shiftY * 2, pC.z).unproject(camera);
      bottle.position.x += (p2.x - center.x);
      bottle.position.y += (p2.y - center.y);
      bottle.updateMatrixWorld(true);
    }
  }

  function applyLayout() {
    const p = smoothP;
    const layout = getLayout();
    const reduce = prefersReduced();

    setBasePose();

    // Camera base
    const camZ = layout.camZ;
    const camY = layout.camY;
    camera.position.set(0, camY, camZ);
    camera.fov = 45;
    camera.updateProjectionMatrix();

    // Local anatomy progress (only this section controls disassembly)
    const apInfo = getAnatomyProgress();
    const apRaw = apInfo.ap;
    const inAnatomy = apInfo.active; // pinned/engaged only
    const ap = inAnatomy ? apRaw : 0; // outside anatomy => always assembled
    // explode used for visuals/camera: 0 at start, 1 when fully disassembled
    const explodeVisual = clamp((ap - 0.15) / 0.60, 0, 1);
    const explodeEase = easeInOutCubic(explodeVisual);

    // Global phases by page scroll (for positioning outside anatomy)
    const notesPhase = smoothstep(0.52, 0.68, p) * (1 - smoothstep(0.74, 0.82, p));
    const detailsPhase = smoothstep(0.72, 0.84, p) * (1 - smoothstep(0.90, 0.96, p));
    const finalPhase = smoothstep(0.88, 0.98, p);

    // Global bottle placement
    let bx = layout.x;
    let by = layout.y;
    let bs = layout.scale;
    let bottleRotX = rotX;
    let bottleRotY = rotY + autoRot;
    let bottleRotZ = 0;
    const worldFromScreenX = (fx) => {
      const ndc = fx * 2 - 1;
      const v = new THREE.Vector3(ndc, 0, 0.5);
      v.unproject(camera);
      const dir = v.sub(camera.position).normalize();
      const dist = -camera.position.z / dir.z;
      return camera.position.x + dir.x * dist;
    };

    const rightX = layout.mode === 'mobile' ? 0 : worldFromScreenX(0.74);
    const leftX = layout.mode === 'mobile' ? 0 : worldFromScreenX(0.25);
    const centerX = 0;

    // Default: hero assembled on right
    bx = layout.mode === 'mobile' ? 0 : rightX;
    by = layout.mode === 'mobile' ? 0.95 : 0.0;
    bs = layout.scale;

    // Anatomy section: keep bottle assembled outside but disassemble inside this section only
    if (inAnatomy) {
      bx = layout.mode === 'mobile' ? 0 : worldFromScreenX(0.69);
      by = layout.mode === 'mobile' ? 0.8 : -0.08;
      bs = layout.scale * (layout.mode === 'mobile' ? 0.64 : 0.84);
      bottleRotX = lerp(bottleRotX, 0.06, 0.6);
      // camera pullback for full exploded view (whole group fits)
      const zTarget = 4.2;
      camera.position.z = lerp(camZ, zTarget, easeInOutCubic(clamp((ap - 0.05) / 0.35, 0, 1)));
      camera.position.y = lerp(camY, 0.0, easeInOutCubic(clamp((ap - 0.05) / 0.35, 0, 1)));
      camera.position.x = lerp(camera.position.x, 0, 0.2);
      camera.fov = lerp(45, 40, easeInOutCubic(clamp((ap - 0.05) / 0.35, 0, 1)));
      camera.updateProjectionMatrix();
      camera.lookAt(layout.mode === 'mobile' ? 0 : 0.05, -0.10, 0);
    } else {
      // Notes (outside anatomy) - assembled left
      if (notesPhase > 0) {
        bx = lerp(bx, leftX, notesPhase);
        by = lerp(by, layout.mode === 'mobile' ? 0.95 : -0.08, notesPhase);
        bs = lerp(bs, layout.scale * (layout.mode === 'mobile' ? 0.55 : 0.75), notesPhase);
        bottleRotX = lerp(bottleRotX, 0.10, notesPhase);
      }
      // Details - assembled right
      if (detailsPhase > 0) {
        bx = lerp(bx, layout.mode === 'mobile' ? 0 : rightX * 0.9, detailsPhase);
        by = lerp(by, layout.mode === 'mobile' ? 0.95 : -0.06, detailsPhase);
        bs = lerp(bs, layout.scale * (layout.mode === 'mobile' ? 0.62 : 0.9), detailsPhase);
        bottleRotX = lerp(bottleRotX, 0.10, detailsPhase);
        if (!reduce) bottleRotY += detailsPhase * Math.sin(perfNow() * 0.00025) * 0.15; // slow turn
      }
      // Final - assembled center
      if (finalPhase > 0) {
        bx = lerp(bx, centerX, finalPhase);
        by = lerp(by, layout.mode === 'mobile' ? 0.95 : -0.05, finalPhase);
        bs = lerp(bs, layout.scale * (layout.mode === 'mobile' ? 0.72 : 1.05), finalPhase);
        bottleRotX = lerp(bottleRotX, 0.05, finalPhase);
        camera.position.x = lerp(camera.position.x, 0, finalPhase);
        camera.position.z = lerp(camera.position.z, camZ - 0.2 * finalPhase, finalPhase);
        camera.lookAt(0, 0, 0);
      }
      if (!(finalPhase > 0)) camera.lookAt(0, 0, 0);
    }

    // Gentle float (non-reduced)
    if (!reduce) {
      by += Math.sin(perfNow() * 0.0006) * 0.015;
      bottleRotZ += Math.sin(perfNow() * 0.00035) * 0.004;
    }

    bottle.position.set(bx, by, 0);
    bottle.scale.setScalar(bs);
    bottle.rotation.set(bottleRotX, bottleRotY, bottleRotZ);

    // Label facing camera when assembled
    if (parts.label && explodeEase < 0.05) {
      parts.label.rotation.y = lerp(parts.label.rotation.y, -bottleRotY * 0.35, 0.25);
    }

    // Disassembly ONLY inside anatomy section
    applyExplode(ap);

    // Hard bounds: keep bottle inside allowed screen zone
    fitBottleToBounds(notesPhase, explodeEase);

    // Counter
    const countEl = document.getElementById('anatomyCount');
    if (countEl) {
      let shown = 0;
      if (ap > 0.15) {
        const keys = ['cap','collar','atomizer','nozzle','spring','tube','glass','liquid'];
        shown = keys.filter(k => (explodePartT[k] || 0) > 0.12).length;
        // when settled at end, show 8
        if (ap >= 0.75) shown = 8;
      }
      countEl.textContent = String(shown).padStart(2, '0');
    }

    // Callouts visibility/position
    updateCallouts(ap);
  }

  function perfNow() { return performance.now(); }

  function updateCallouts(ap) {
    if (!callouts.length) return;
    const inAnatomy = ap > 0.12 && ap < 0.995;
    const show = inAnatomy && !prefersReduced();
    const v = new THREE.Vector3();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const mobileList = w < 768;

    const map = {
      cap:      { obj: () => parts.cap,       ox: 0.14, oy: 0.04 },
      collar:   { obj: () => parts.collar,    ox: 0.16, oy: 0.02 },
      atomizer: { obj: () => parts.atomizerBtn, ox: 0.18, oy: 0.00 },
      nozzle:   { obj: () => parts.nozzleTip, ox: 0.20, oy: -0.02 },
      spring:   { obj: () => parts.spring,    ox: 0.16, oy: -0.06 },
      tube:     { obj: () => parts.tube,      ox: 0.20, oy: -0.16 },
      glass:    { obj: () => parts.glass,     ox: 0.34, oy: -0.05 },
      liquid:   { obj: () => parts.liquid,    ox: 0.34, oy: -0.28 }
    };

    const order = ['cap','collar','atomizer','nozzle','spring','tube','glass','liquid'];
    callouts.forEach((el) => {
      const key = el.getAttribute('data-part');
      const m = map[key];
      const obj = m && m.obj ? m.obj() : null;
      // Подписи появляются когда деталь долетела (t > 0.85), stagger 0.05
      const partT = explodePartT[key] || 0;
      const local = clamp((partT - 0.85) / 0.15, 0, 1);
      
      if (!obj || !show || local <= 0) {
        el.classList.remove('is-visible');
        el.style.opacity = '0';
        const line = el.querySelector('.callout__line');
        if (line) line.style.transform = 'scaleX(0)';
        return;
      }

      if (mobileList) {
        // На мобилке подписи просто поверх
        el.style.transform = '';
        el.style.left = '';
        el.style.top = '';
        el.style.opacity = String(local);
        const line = el.querySelector('.callout__line');
        if (line) line.style.transform = 'scaleX(' + local.toFixed(3) + ')';
        el.classList.toggle('is-visible', local > 0.02);
        return;
      }

      // Десктоп: два столбца, чтобы не наезжать на бутылку
      const idx = Math.max(0, order.indexOf(key));
      const col = (idx < 4) ? 0 : 1; // 0 = левый столбец, 1 = правый
      const row = (idx < 4) ? idx : (idx - 4);
      const maxW = 220;
      // Координаты для подписей (правее бутылки, в зоне справа)
      let x = col === 0 ? Math.round(w * 0.50) : Math.round(w * 0.74);
      const minX = Math.round(w * 0.48);
      if (x < minX) x = minX;
      if (x + maxW > w - 16) x = w - 16 - maxW;
      // Минимум 64px между строками
      let y = 140 + row * 86; 
      const maxY = h - 100;
      if (y > maxY) y = maxY;

      obj.getWorldPosition(v);
      v.x += m.ox; v.y += m.oy;
      v.project(camera);
      const onScreen = v.z < 1 && v.z > -1;

      el.style.left = '0px';
      el.style.top = '0px';
      // Плавное появление
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      el.style.opacity = String(local);
      const line = el.querySelector('.callout__line');
      if (line) {
        line.style.transformOrigin = 'left center';
        // Золотая линия к детали
        line.style.background = 'linear-gradient(90deg, rgba(201,162,39,0.85), rgba(201,162,39,0.15))';
        line.style.transform = 'scaleX(' + (0.2 + local * 0.8).toFixed(3) + ')';
      }
      el.classList.toggle('is-visible', onScreen && local > 0.02);
    });
  }

  function onResize() {
    if (!renderer || !camera) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(DPR());
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function onVis() {
    if (document.hidden) {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else if (!running) {
      running = true;
      tPrev = performance.now();
      raf = requestAnimationFrame(loop);
    }
  }

  function loop(t) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    const now = t || performance.now();
    const dt = Math.min(0.05, (now - (tPrev || now)) / 1000);
    tPrev = now;

    scrollP = getScrollP();
    smoothP += (scrollP - smoothP) * 0.07;

    // auto rotation + inertia
    if (!prefersReduced()) {
      if (!dragging) {
        rotY += velY;
        rotX = clamp(rotX + velX, -0.55, 0.55);
        velY *= 0.92;
        velX *= 0.92;
        if (Math.abs(velY) < 0.0002) velY = 0;
        if (Math.abs(velX) < 0.0002) velX = 0;
        autoRot += 0.0026; // ~0.15deg/frame
      }
    } else {
      // reduced motion: no auto rotation, allow only small damping from drag
      if (!dragging) {
        rotY += velY;
        rotX = clamp(rotX + velX, -0.45, 0.45);
        velY *= 0.85;
        velX *= 0.85;
      }
    }

    updateSpray(dt, now);
    applyLayout();
    renderer.render(scene, camera);
  }

  // Buttons
  if (btnSpray) btnSpray.addEventListener('click', () => { triggerSpray(); });
  if (btnSpray2) btnSpray2.addEventListener('click', () => { triggerSpray(); });

  // Expose for quick manual checks
  window.NOCTURNE = { triggerSpray, getScrollP: () => smoothP };

  // Init
  init();
})();


