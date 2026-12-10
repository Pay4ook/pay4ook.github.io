/* NOCTURNE вЂ" 3D perfume bottle presentation */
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
        formStatus.textContent = 'Пожалуйста, укажите имя и телефон.';
        formStatus.classList.add('is-error');
        return;
      }
      if (!consent) {
        formStatus.textContent = 'Нужно подтвердить согласие, чтобы мы могли связаться с вами.';
        formStatus.classList.add('is-error');
        return;
      }
      formStatus.textContent = 'Заявка принята — мы свяжемся с вами в ближайшее время.';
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

  // Liquid volume spring/damper state + refs (filled by buildBottle)
  let liquidParticles = [];
  let liquidDummy = null;
  let liquidColorScratch = null;
  let liquidColorBottom = null;
  let liquidColorTop = null;
  const liquidFX = {
    phase: 0, px: null, py: null, pry: null, pscroll: null
  };

  // Smooth transform pipeline: phases set targets only; clamp touches x/y only.
  const target = { x: 1.0, y: 0.0, scale: 1.0, camZ: 5.8, camY: 0.12, fov: 45, rotX: 0.08, rotY: 0.45 };
  const cur    = { x: 1.0, y: 0.0, scale: 1.0, camZ: 5.8, camY: 0.12, fov: 45, rotX: 0.08, rotY: 0.45 };
  let targetExplode = 0;
  let currentExplode = 0;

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
    renderer.toneMappingExposure = 1.08; // luxury dark glass sweet spot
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
    const amb = new THREE.AmbientLight(0xffffff, 0.35); // soft ambient
    scene.add(amb);

    const key = new THREE.DirectionalLight(0xfff4e6, 1.4); // warm key
    key.position.set(4.5, 5.5, 5.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xc8d4ff, 0.3); // cool rim
    rim.position.set(-4, 3.5, -4.5);
    scene.add(rim);

    sprayLight = new THREE.PointLight(0xffe9c4, 0, 7); // manual spray only; no permanent glow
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
      g.strokeStyle = '#a67c52';
      g.lineWidth = 4;
      g.strokeRect(72, 72, c.width - 144, c.height - 144);
      g.strokeStyle = 'rgba(166,124,82,0.35)';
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
      g.strokeStyle = 'rgba(166,124,82,0.75)';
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

  function makeContactShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64,64,4,64,64,58);
    grad.addColorStop(0, 'rgba(0,0,0,0.55)');
    grad.addColorStop(0.45, 'rgba(0,0,0,0.24)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0,0,128,128);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeFloorReflectionTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64,32,2,64,32,48);
    grad.addColorStop(0, 'rgba(255,244,230,0.55)');
    grad.addColorStop(0.35, 'rgba(166,124,82,0.12)');
    grad.addColorStop(1, 'rgba(255,244,230,0)');
    g.fillStyle = grad;
    g.fillRect(0,0,128,64);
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
      color: 0xa67c52,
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
      color: 0xa67c52,
      metalness: 1.0,
      roughness: 0.3,
      envMap: envMap,
      envMapIntensity: 1.8,
      emissive: 0x1a0f02,
      emissiveIntensity: 0.12
    });
    // NOTE: the local three.min.js renders `transmission` against a transparent
    // canvas, which turns glass and liquid invisible. We approximate real glass
    // with layered alpha + strong specular/clearcoat reflections instead, and
    // give the extract its own amber absorbing body so the two read differently.
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe9f1ea,
      metalness: 0.0,
      roughness: 0.02,
      transparent: true,
      opacity: 0.30, // crystal, not plastic; readable walls + reflections
      ior: 1.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      specularIntensity: 1.0,
      specularColor: 0xffffff,
      envMap: envMap,
      envMapIntensity: 2.8,
      depthWrite: false
    });
    const glassBottomMat = new THREE.MeshPhysicalMaterial({
      color: 0xf3eee2,
      metalness: 0.0,
      roughness: 0.05,
      transparent: true,
      opacity: 0.3,
      ior: 1.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMap: envMap,
      envMapIntensity: 1.8,
      depthWrite: false
    });
    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,       // per-instance amber gradient supplies rendered color
      transparent: true,
      opacity: 0.30,         // soft overlap; additive blending merges droplets
      roughness: 0.05,       // smooth liquid-like droplets
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      emissive: 0x2a1a05,
      emissiveIntensity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const highlightMat = new THREE.MeshBasicMaterial({
      color: 0xfff4e6,
      transparent: true,
      opacity: 0.08, // subtle only; no permanent white/gold panel
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const tubeMat = new THREE.MeshPhysicalMaterial({
      color: 0xcabda4,
      metalness: 0.0,
      roughness: 0.3,
      transparent: true,
      opacity: 0.85,
      ior: 1.4
    });

    const BW = 1.0, BH = 1.5, BD = 0.42;
    const bodyY = -0.2;

    // Visible glass wall thickness / cavity
    const floorThick = 0.16;
    const floorY = bodyY - BH/2 + floorThick;  // inner bottom
    const ceilY  = bodyY + BH/2 - 0.06;        // inner top
    const surfY  = bodyY + 0.40;               // fill level (~77% of cavity)

    // Outer glass shell
    const glassGeo = makeRoundedBoxGeo(BW, BH, BD, 0.04, 6);
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.name = 'glass';
    glass.position.y = bodyY;
    glass.renderOrder = 8;
    bottle.add(glass);
    parts.glass = glass;

    // Crisp silhouette: real glass reads by its edges, not by fill.
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x8d7c5e, transparent: true, opacity: 0.32, depthWrite: false
    });
    const glassEdges = new THREE.LineSegments(new THREE.EdgesGeometry(glassGeo, 26), edgeMat);
    glassEdges.renderOrder = 9;
    glass.add(glassEdges);
    parts.glassEdges = glassEdges;

    // Thick glass base (reads as real glass thickness)
    const bottomGeo = makeRoundedBoxGeo(BW*0.96, floorThick + 0.02, BD*0.92, 0.03, 4);
    const glassBottom = new THREE.Mesh(bottomGeo, glassBottomMat);
    glassBottom.position.y = bodyY - BH/2 + (floorThick + 0.02)/2;
    glassBottom.renderOrder = 7;
    bottle.add(glassBottom);
    parts.glassBottom = glassBottom;

    // Lightweight contact shadow + fake floor reflection (no second render pass).
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.55, 0.72),
      new THREE.MeshBasicMaterial({
        map: makeContactShadowTexture(), transparent: true, opacity: 0.55,
        depthWrite: false, color: 0x000000
      })
    );
    contactShadow.name = 'contactShadow';
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = bodyY - BH/2 - 0.025;
    contactShadow.renderOrder = -1;
    bottle.add(contactShadow);
    parts.contactShadow = contactShadow;

    const floorReflection = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 0.55),
      new THREE.MeshBasicMaterial({
        map: makeFloorReflectionTexture(), transparent: true, opacity: 0.12,
        depthWrite: false
      })
    );
    floorReflection.name = 'floorReflection';
    floorReflection.rotation.x = -Math.PI / 2;
    floorReflection.position.y = bodyY - BH/2 - 0.04;
    floorReflection.renderOrder = -2;
    bottle.add(floorReflection);
    parts.floorReflection = floorReflection;

    // ---- Extract: parented to the glass so it can never leave its part ----
    const liquidGroup = new THREE.Group();
    liquidGroup.name = 'liquidGroup';
    liquidGroup.position.y = -bodyY; // group origin == bottle origin
    glass.add(liquidGroup);

    const weak = prefersReduced() || (navigator.hardwareConcurrency || 4) <= 4 || window.innerWidth < 900;

    // Particle liquid physics + render: independent droplets inside actual glass.
    // Render size is intentionally larger than collision size; physics remains unchanged.
    const liquidW = 0.84, liquidD = 0.285; // safe inset inside glass walls
    const liquidBounds = {
      minX: -liquidW / 2,
      maxX:  liquidW / 2,
      minZ: -liquidD / 2,
      maxZ:  liquidD / 2,
      minY: floorY,
      maxY: ceilY,
      surfY
    };
    liquidGroup.userData.bounds = liquidBounds;

    const mobile = window.innerWidth < 900;
    const dropletCount = mobile ? 100 : (weak ? 200 : 300); // mobile 100; desktop 200–300
    const particleGeo = new THREE.SphereGeometry(1, 8, 8); // per-instance rendered scale .025–.040
    liquidParticles = [];

    const dummy = new THREE.Object3D();
    const colorScratch = new THREE.Color();
    const colorBottom = new THREE.Color(0x8b6914); // amber
    const colorTop = new THREE.Color(0xc4943a);    // lighter amber-gold
    const liquid = new THREE.InstancedMesh(particleGeo, liquidMat, dropletCount);
    liquid.name = 'liquid';
    liquid.renderOrder = 3;
    liquid.frustumCulled = false;
    liquid.position.set(0, 0, 0);
    liquid.rotation.set(0, 0, 0);
    liquid.scale.setScalar(1);
    liquidGroup.add(liquid);
    parts.liquid = liquid;

    for (let i = 0; i < dropletCount; i++) {
      const radius = 0.006 + Math.random() * 0.006; // physics collision radius 0.006–0.012
      const renderRadius = 0.025 + Math.random() * 0.015; // rendered droplet scale 0.025–0.040
      const xMin = liquidBounds.minX + radius;
      const xMax = liquidBounds.maxX - radius;
      const zMin = liquidBounds.minZ + radius;
      const zMax = liquidBounds.maxZ - radius;
      const yMin = liquidBounds.minY + radius;
      const restingTop = Math.max(yMin, Math.min(liquidBounds.surfY, liquidBounds.maxY) - radius);
      const position = new THREE.Vector3(
        xMin + Math.random() * Math.max(0, xMax - xMin),
        yMin + Math.random() * Math.max(0, restingTop - yMin),
        zMin + Math.random() * Math.max(0, zMax - zMin)
      );
      const velocity = new THREE.Vector3(0, 0, 0);

      dummy.position.copy(position);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      dummy.scale.setScalar(renderRadius);
      dummy.updateMatrix();
      liquid.setMatrixAt(i, dummy.matrix);

      const colorT = clamp((position.y - (liquidBounds.minY + radius)) / Math.max(0.001, liquidBounds.surfY - liquidBounds.minY), 0, 1);
      colorScratch.copy(colorBottom).lerp(colorTop, colorT);
      liquid.setColorAt(i, colorScratch);

      liquidParticles.push({ position, velocity, radius, renderRadius });
    }
    liquid.instanceMatrix.needsUpdate = true;
    if (liquid.instanceColor) liquid.instanceColor.needsUpdate = true;

    // Additional large transparent volume overlay (no separate solid plaque).
    const volumeHeight = Math.max(0.05, liquidBounds.surfY - liquidBounds.minY);
    const volumeOverlay = new THREE.Mesh(
      new THREE.BoxGeometry(liquidW * 0.92, volumeHeight * 0.90, liquidD * 0.92),
      new THREE.MeshPhysicalMaterial({
        color: 0xc4943a,
        transparent: true,
        opacity: 0.15,
        roughness: 0.1,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        emissive: 0x2a1a05,
        emissiveIntensity: 0.08,
        depthWrite: false
      })
    );
    volumeOverlay.name = 'liquidVolumeOverlay';
    volumeOverlay.position.set(0, liquidBounds.minY + volumeHeight * 0.45, 0);
    volumeOverlay.renderOrder = 4;
    liquidGroup.add(volumeOverlay);
    parts.volumeOverlay = volumeOverlay;

    // Glass specular strips (sell thickness/refraction without transmission cost)
    const hl1 = new THREE.Mesh(new THREE.PlaneGeometry(0.028, 1.18), highlightMat);
    hl1.position.set(-0.385, 0, BD/2 + 0.004);
    hl1.renderOrder = 9;
    glass.add(hl1);
    const hl2 = new THREE.Mesh(new THREE.PlaneGeometry(0.016, 0.72), highlightMat);
    hl2.position.set(0.402, -0.05, BD/2 + 0.004);
    hl2.renderOrder = 9;
    glass.add(hl2);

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
    const nozzleTip = new THREE.Mesh(nozzleTipGeo, new THREE.MeshPhysicalMaterial({color:0xa67c52, metalness:1, roughness:0.15, envMap, envMapIntensity:1.8}));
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
    const capTop = new THREE.Mesh(capTopGeo, new THREE.MeshPhysicalMaterial({ color: 0xa67c52, metalness: 1, roughness: 0.14, envMap, envMapIntensity: 2.2, emissive: 0x1a0f02, emissiveIntensity: 0.2 }));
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
    const tubeGeo = new THREE.CylinderGeometry(0.017, 0.017, 1.15, 16);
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
    // Independent per-system BufferGeometry + velocity buffers
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const life = new Float32Array(count);
    const size = new Float32Array(count);
    const age = new Float32Array(count);
    const vel = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      pos[i*3+0] = pos[i*3+1] = pos[i*3+2] = 9999; // hidden initially
      life[i] = -1;   // inactive
      size[i] = 0;
      age[i] = 0;
      vel[i*3+0] = vel[i*3+1] = vel[i*3+2] = 0;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aLife', new THREE.BufferAttribute(life, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aAge', new THREE.BufferAttribute(age, 1));

    // Three size tiers: ~55% tiny + ~35% medium + remainder glints
    const nTiny = Math.max(1, Math.floor(count * 0.55));
    const nMedium = Math.max(1, Math.floor(count * 0.35));
    const tierStart = [nTiny, nTiny + nMedium];

    const mat = new THREE.PointsMaterial({
      color: opts.color || 0xffe8d5,
      size: opts.size || 0.02,
      map: makeParticleTexture(),
      transparent: true,
      opacity: opts.opacity || 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending, // more realistic for spray/caustics
      sizeAttenuation: true,
      vertexColors: false
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.visible = false;
    points.userData = {
      type: 'spray',
      active: false, age: 0,
      tierStart,
      cone: opts.cone ?? 0.45,
      spreads: false, // flag for continuous spray mode
      vel,            // per-system velocity array (was window.__sprayVel)
      count,          // per-system particle count
      opts            // per-system spray options (was window.__sprayOpts)
    };
    scene.add(points);
    return points;
  }

  function buildSpray() {
    // Reduced counts for performance; the new tiered system sells the effect with fewer particles
    const mistCount = isMobile() ? 1200 : 2000;
    const dropCount = isMobile() ? 100 : 200;
    // mist: very fine haze, upward-back angle
    spraySystem = makeSpraySystem(mistCount, {
      color: 0xfff0e0, opacity: 0.45,
      gravity: 0.35, drag: 0.95, turb: 0.07,
      sizeStart: 0.003, sizeEnd: 0.008,
      fadeIn: 0.05, lifeMin: 0.5, lifeMax: 1.1,
      speedMin: 1.2, speedMax: 3.5, cone: 0.55
    });
    // droplets: heavier, short-cone main body
    sprayDrops = makeSpraySystem(dropCount, {
      color: 0xffe8d0, opacity: 0.6,
      gravity: 0.65, drag: 0.96, turb: 0.03,
      sizeStart: 0.015, sizeEnd: 0.035,
      fadeIn: 0.04, lifeMin: 0.4, lifeMax: 0.9,
      speedMin: 1.8, speedMax: 3.2, cone: 0.35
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

    // Press atomizer; updateSpray() emits cone particles from the nozzle.
    atomizerPress = 1.0;
    atomizerPressVel = 0;
    sprayBurst = 1;
    sprayCooldown = 1.2;

    spraySystem.visible = true;
    spraySystem.userData.active = true;

    if (sprayDrops) {
      sprayDrops.visible = true;
      sprayDrops.userData.active = true;
    }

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
    // advance cooldown so button‑hold doesn’t refill instantly
    sprayCooldown = Math.max(0, sprayCooldown - dt);

    // --- update existing particles ---
    [spraySystem, sprayDrops].forEach((spray) => {
      if (!spray) return;
      const opts = spray.userData.opts;
      if (!opts) return;

      // spreads flag from points userData (prevents ReferenceError)
      let spreads = spray.userData.spreads || false;

      const tierStart = spray.userData.tierStart || [0, 0]; // [nTiny, nMedium]
      const count = spray.userData.count || spray.geometry.getAttribute('position').count || 0;
      const pos = spray.geometry.getAttribute('position').array;
      const life = spray.geometry.getAttribute('aLife').array;
      const size = spray.geometry.getAttribute('aSize').array;
      const age = spray.geometry.getAttribute('aAge').array;
      const vel = spray.userData.vel;

      // compute nozzle position/rotation (follows bottle)
      const nozzlePos = getNozzleWorldPos();
      const nozzleQ = new THREE.Quaternion();
      if (parts.nozzleTip) parts.nozzleTip.getWorldQuaternion(nozzleQ);
      else if (parts.nozzle) parts.nozzle.getWorldQuaternion(nozzleQ);

      // spray cone basis: forward = -Z of nozzle, right = X of nozzle
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(nozzleQ);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(nozzleQ);

      // how many particles are currently active + emitted this frame
      let active = 0;
      let emittedThisFrame = 0;

      // --- re-emit when button pressed AND cooldown expired ---
      const canEmit = atomizerPress > 0 || (spreads && now % 120 < dt);
      // spawn at most a few particles per frame to avoid spam
      const maxNewPerFrame = 2;

      for (let i = 0; i < count; i++) {
        if (life[i] > 0) {
          // particle is alive – update it
          active++;

          // delta time step
          const dt2 = Math.min(dt, 1/30);

          // gravity & drag
          vel[i*3+1] -= opts.gravity * dt2; // Y component
          // horizontal drag from turbulence
          const turbX = (Math.random() - 0.5) * opts.turb * dt2;
          const turbZ = (Math.random() - 0.5) * opts.turb * dt2;
          vel[i*3+0] += turbX; // X
          vel[i*3+2] += turbZ; // Z

          vel[i*3+0] *= opts.drag; // horizontal drag
          vel[i*3+2] *= opts.drag;

          // integrate position – accumulate velocity (was resetting to nozzle each frame)
          pos[i*3+0] += vel[i*3+0] * dt2;
          pos[i*3+1] += vel[i*3+1] * dt2;
          pos[i*3+2] += vel[i*3+2] * dt2;

          // life decreases
          life[i] -= dt2;
          age[i] += dt2;

          // size based on tier and life progress
          const tier = (i < tierStart[1]) ? 'tiny' : 'medium';
          const lifeF = Math.max(0, life[i] / (opts.lifeMax || 1));
          // tiny particles fade quickly
          if (tier === 'tiny') {
            size[i] = opts.sizeStart * (1 - lifeF * 0.9); // shrink then vanish
          } else {
            // medium: start full, spread a little, then fade
            const spreadFactor = 0.5 + 0.5 * Math.sin(age[i] * 3); // gentle wobble
            size[i] = (opts.sizeStart * (1 - lifeF * 0.8) * spreadFactor);
          }

          // if life expired, hide particle (reset to 9999)
          if (life[i] <= 0) {
            pos[i*3+0] = pos[i*3+1] = pos[i*3+2] = 9999;
            life[i] = -1;
          }
        } else {
          // particle dead – try to re-emit if allowed
          if (canEmit && i >= tierStart[0] && i < tierStart[1] && emittedThisFrame < maxNewPerFrame) {
            emittedThisFrame++;
            // tiny core particles emit first
            pos[i*3+0] = nozzlePos.x;
            pos[i*3+1] = nozzlePos.y;
            pos[i*3+2] = nozzlePos.z;
            life[i] = Math.random() * (opts.lifeMax - opts.lifeMin) + opts.lifeMin;
            size[i] = Math.random() * (opts.sizeEnd - opts.sizeStart) + opts.sizeStart;
            // initial velocity cone: spread around forward direction
            const spreadAngle = Math.random() * opts.cone; // cone half-angle in radians
            const spin = Math.random() * Math.PI * 2;
            const cosA = Math.cos(spreadAngle);
            const sinA = Math.sin(spreadAngle);
            // direction in local cone, then rotated by spin
            const dirX = forward.x * cosA + (forward.z * sinA * Math.cos(spin) - forward.y * Math.sin(spin)) * 0.5;
            const dirZ = forward.z * cosA - (forward.x * sinA + forward.z * Math.cos(spin)) * 0.5;
            const dirY = -forward.y; // slightly upward
            vel[i*3+0] = dirX * (Math.random() * (opts.speedMax - opts.speedMin) + opts.speedMin);
            vel[i*3+1] = dirY * (Math.random() * 0.5 + 0.3); // small upward boost
            vel[i*3+2] = dirZ * (Math.random() * (opts.speedMax - opts.speedMin) + opts.speedMin);
            age[i] = 0;
          } else if (canEmit && i >= tierStart[1] && emittedThisFrame < maxNewPerFrame) {
            emittedThisFrame++;
            // glint particles emit later, larger, longer-lived
            pos[i*3+0] = nozzlePos.x;
            pos[i*3+1] = nozzlePos.y;
            pos[i*3+2] = nozzlePos.z;
            life[i] = Math.random() * (opts.lifeMax * 1.2 - opts.lifeMin) + opts.lifeMin;
            size[i] = Math.random() * (opts.sizeEnd * 1.3 - opts.sizeStart * 0.7) + opts.sizeStart * 0.7;
            // glints shot further out at wider angle
            const spreadAngle = opts.cone * 1.5; // wider spread
            const spin = Math.random() * Math.PI * 2;
            const cosA = Math.cos(spreadAngle);
            const sinA = Math.sin(spreadAngle);
            const dirX = forward.x * cosA + (forward.z * sinA * Math.cos(spin) - forward.y * Math.sin(spin)) * 0.5;
            const dirZ = forward.z * cosA - (forward.x * sinA + forward.z * Math.cos(spin)) * 0.5;
            const dirY = -forward.y * 0.7; // more horizontal
            vel[i*3+0] = dirX * (Math.random() * (opts.speedMax - opts.speedMin) + opts.speedMin);
            vel[i*3+1] = dirY * (Math.random() * 0.4 + 0.2);
            vel[i*3+2] = dirZ * (Math.random() * (opts.speedMax - opts.speedMin) + opts.speedMin);
            age[i] = 0;
          }
        }
      }

      // upload updated attribute buffers
      spray.geometry.attributes.position.needsUpdate = true;
      spray.geometry.attributes.aLife.needsUpdate = true;
      spray.geometry.attributes.aSize.needsUpdate = true;
      spray.geometry.attributes.aAge.needsUpdate = true;

      // after loop – if nothing active and not pressing, hide this system
      if (active === 0 && emittedThisFrame === 0 && atomizerPress <= 0 && !spreads) {
        spray.visible = false;
      }
    });

    // --- atomizer press animation (down 90ms, return)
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
      // prevent text selection starting on nearby content
      try { window.getSelection && window.getSelection().removeAllRanges(); } catch (err) {}
      if (e.pointerType === 'mouse') { try { e.preventDefault(); } catch (err) {} }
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
          document.body.classList.remove('is-dragging-bottle');
          return;
        }
        dragMode = 'rotate';
        dragMoved = true;
      }

      if (dragMode === 'rotate') {
        try { e.preventDefault(); } catch (err) {}
        try { window.getSelection && window.getSelection().removeAllRanges(); } catch (err) {}
        document.body.classList.add('is-dragging-bottle');
        rotY += dx * 0.0035;
        rotX = clamp(rotX + dy * 0.0030, -0.45, 0.45);
        velY = dx * 0.0035;
        velX = dy * 0.0030;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
      }
    };

    const onUp = (e) => {
      if (e.pointerId !== dragPointerId) return;
      const wasDrag = dragMoved;
      document.body.classList.remove('is-dragging-bottle');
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
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    // Double click resets rotation
    window.addEventListener('dblclick', (e) => {
      if (isOverBottle(e.clientX, e.clientY)) { rotY = 0.45; rotX = 0.08; velX = 0; velY = 0; }
    });
  }

  /* -------------------- LAYOUT / SCROLL ANIMATION -------------------- */
  function getBottleBoundsNDC() {
    bottle.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(bottle);
    if (box.isEmpty()) return null;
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
    const pts = corners.map(v => v.project(camera)).map(v => ({ x: (v.x * 0.5 + 0.5), y: (-v.y * 0.5 + 0.5) }));
    return { minX: Math.min(...pts.map(p=>p.x)), maxX: Math.max(...pts.map(p=>p.x)), minY: Math.min(...pts.map(p=>p.y)), maxY: Math.max(...pts.map(p=>p.y)) };
  }

  function clampBottleXYOnly(zone) {
    // ONLY x/y correction. 2% dead zone. Lerp 0.05. Never touches scale/camZ/target.
    if (!bottle || !camera) return;
    const b = getBottleBoundsNDC();
    if (!b) return;
    const dead = 0.02;
    let shiftX = 0, shiftY = 0;
    if (b.minX < zone.minX - dead) shiftX += (zone.minX - b.minX);
    if (b.maxX > zone.maxX + dead) shiftX += (zone.maxX - b.maxX);
    if (b.minY < zone.minY - dead) shiftY += (zone.minY - b.minY);
    if (b.maxY > zone.maxY + dead) shiftY += (zone.maxY - b.maxY);
    if (Math.abs(shiftX) < dead) shiftX = 0;
    if (Math.abs(shiftY) < dead) shiftY = 0;
    if (Math.abs(shiftX) < 0.0005 && Math.abs(shiftY) < 0.0005) return;
    const center = new THREE.Vector3(); bottle.getWorldPosition(center);
    const pC = center.clone().project(camera);
    const p2 = new THREE.Vector3(pC.x + shiftX * 2, pC.y - shiftY * 2, pC.z).unproject(camera);
    const dx = (p2.x - center.x);
    const dy = (p2.y - center.y);
    bottle.position.x += dx * 0.05;
    bottle.position.y += dy * 0.05;
    bottle.updateMatrixWorld(true);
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

  function easeInOutQuint(t) { return t < 0.5 ? 16*t*t*t*t*t : 1 - Math.pow(-2*t+2, 5)/2; }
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

    // Финальные позиции: ровная вертикальная разборка строго по оси Y.
    const finalPos = {
      cap:      new THREE.Vector3(0, 1.2, 0),
      collar:   new THREE.Vector3(0, 0.9, 0),
      atomizer: new THREE.Vector3(0, 0.6, 0),
      nozzle:   new THREE.Vector3(0, 0.4, 0),
      spring:   new THREE.Vector3(0, 0.2, 0),
      tube:     new THREE.Vector3(0, 0.0, 0),   // на месте
      glass:    new THREE.Vector3(0, -0.3, 0),
      liquid:   new THREE.Vector3(0, -0.3, 0)   // следует за glass
    };

    const partsDef = [
      { key: 'cap',      obj: () => parts.cap,       offset: 0 },
      { key: 'collar',   obj: () => parts.collar,    offset: 0.05 },
      { key: 'atomizer', obj: () => parts.atomizerBtn, offset: 0.10 },
      { key: 'nozzle',   obj: () => parts.nozzleTip, offset: 0.15 },
      { key: 'spring',   obj: () => parts.spring,    offset: 0.20 },
      { key: 'tube',     obj: () => parts.tube,      offset: 0.25 },
      { key: 'glass',    obj: () => parts.glass,     offset: 0.30 },
    ];

    partsDef.forEach((d) => {
      const o = d.obj();
      if (!o || !o.userData.basePos) return;
      const t = clamp((ap - phaseStart - d.offset) / (span - 0.10), 0, 1);
      const e = easeInOutCubic(t);
      explodePartT[d.key] = Math.max(explodePartT[d.key] || 0, e);

      const start = o.userData.basePos.clone();
      const end = start.clone().add(finalPos[d.key]);
      // Плавная QuadraticBezierCurve3, но контрольная точка только над деталью:
      // ctrl.x == start.x и ctrl.z == start.z, поэтому разброса по X/Z нет.
      const ctrl = start.clone();
      ctrl.y += 0.25; // контрольная точка точно над деталью
      ctrl.x = start.x;
      ctrl.z = start.z;
      const curve = new THREE.QuadraticBezierCurve3(start, ctrl, end);
      o.position.copy(curve.getPoint(e));

      // Перемещение вертикальное; поперечных смещений X/Z нет.
    });

    // The extract is a child of the glass, so it stays inside its part.
    explodePartT.liquid = explodePartT.glass;

    // Кап-top и cap-rim следуют за cap по вертикали
    if (parts.cap && (parts.capTop || parts.capRim)) {
      ['capTop', 'capRim'].forEach((k) => {
        const o = parts[k];
        if (!o || !o.userData.basePos) return;
        const delta = parts.cap.position.clone().sub(parts.cap.userData.basePos);
        o.position.copy(o.userData.basePos).add(delta);
      });
    }

    // Этикетка следует за glass строго по вертикали
    if (parts.label && parts.label.userData.basePos) {
      explodePartT.label = explodePartT.glass;
      const glassDelta = parts.glass
        ? parts.glass.position.clone().sub(parts.glass.userData.basePos)
        : new THREE.Vector3(0, 0, 0);
      parts.label.position.copy(parts.label.userData.basePos).add(glassDelta);
      parts.label.rotation.copy(parts.label.userData.baseRot);
    }

    // Стекло+дно следуют за стеклом
    if (parts.glassBottom && parts.glass) {
      const delta = parts.glass.position.clone().sub(parts.glass.userData.basePos);
      parts.glassBottom.position.copy(parts.glassBottom.userData.basePos).add(delta);
    }
    if (parts.labelBack && parts.glass) {
      const delta = parts.glass.position.clone().sub(parts.glass.userData.basePos);
      parts.labelBack.position.copy(parts.labelBack.userData.basePos).add(delta);
    }
  }


  function updateLiquid(dt) {
    const liquid = parts.liquid;
    if (!liquid || !bottle || !liquid.isInstancedMesh) return;

    if (prefersReduced()) return; // static droplets; no physics when reduced motion is requested

    if (liquidFX.px === null) {
      liquidFX.px = cur.x; liquidFX.py = cur.y; liquidFX.pry = cur.rotY;
    }
    const sdt = Math.max(1 / 120, Math.min(dt || 0.016, 1 / 30));
    const vx = (cur.x - liquidFX.px) / sdt;
    const vy = (cur.y - liquidFX.py) / sdt;
    const vz = 0; // repo moves bottle X/Y + rotation; keep Z velocity explicitly supported
    const wz = (cur.rotY - liquidFX.pry) / sdt;
    liquidFX.px = cur.x; liquidFX.py = cur.y; liquidFX.pry = cur.rotY;
    liquidFX.phase += sdt * 4.2;

    const liquidGroup = liquid.parent;
    const bounds = liquidGroup && liquidGroup.userData.bounds ? liquidGroup.userData.bounds : null;
    if (!bounds) return;

    const restitution = 0.4; // wall collision dampening
    const gravity = 0.0008;  // per-frame downward velocity
    const motion = Math.abs(vx) + Math.abs(vy) + Math.abs(vz) + Math.abs(wz) * 0.15;
    const prevScrollP = typeof liquidFX.pscroll === 'number' ? liquidFX.pscroll : scrollP;
    const scrollDelta = Math.abs(scrollP - prevScrollP);
    liquidFX.pscroll = scrollP;
    const userShake = dragging || Math.abs(velX) > 0.0004 || Math.abs(velY) > 0.0004 || scrollDelta > 0.001;
    const activeShake = motion > 0.05 && userShake;
    // liquidFX stores only persistent motion state; per-frame diagnostics removed.

    // Bottle acceleration creates impulses opposite to bottle motion. Apply to every droplet only on sharp movement.
    const impulseX = activeShake ? clamp(-vx * 0.0015, -0.03, 0.03) : 0;
    const impulseY = activeShake ? clamp(-vy * 0.0008, -0.020, 0.020) : 0;
    const impulseZ = activeShake ? clamp(-(vz || 0) * 0.0015, -0.03, 0.03) : 0;
    const angularImpulseX = activeShake ? clamp(wz * 0.00035, -0.01, 0.01) : 0; // rotation splash
    const angularImpulseZ = activeShake ? clamp(-wz * 0.00035, -0.01, 0.01) : 0;
    const splashKick = activeShake ? clamp(motion * 0.0004, 0, 0.008) : 0; // horizontal shaking can lift droplets
    // impulses are applied directly to particle velocities.

    if (!liquidDummy) liquidDummy = new THREE.Object3D(); // reusable scratch; not rendered
    const dummy = liquidDummy;

    for (let i = 0; i < liquidParticles.length; i++) {
      const p = liquidParticles[i];
      const r = p.radius || 0.008;
      const pos = p.position;
      const vel = p.velocity;

      // external inertia + gravity
      vel.x += impulseX + angularImpulseX;
      vel.y += impulseY + splashKick;
      vel.z += impulseZ + angularImpulseZ;
      vel.y -= gravity; // applies everywhere; particles above surfY fall down

      // Light pan / sharp shake sends a small damped wave across particles near surfY.
      const nearSurface = Math.abs(pos.y - bounds.surfY) < r * 4;
      if (nearSurface && activeShake) {
        const wave = clamp(motion * 0.00045, 0, 0.003);
        vel.x += Math.sin(liquidFX.phase + i * 0.73) * wave;
        vel.z += Math.cos(liquidFX.phase * 0.93 + i * 0.61) * wave;
      }

      // mild frame damping; wall collisions use restitution=.4
      vel.x *= 0.992;
      vel.y *= 0.998;
      vel.z *= 0.992;
      if (vel.length() > 0.09) vel.clampLength(0, 0.09);

      // integrate one particle step
      pos.x += vel.x;
      pos.y += vel.y;
      pos.z += vel.z;

      // Contain inside real liquidGroup bounds. Clamp + bounce on every wall.
      const minX = bounds.minX + r, maxX = bounds.maxX - r;
      const minZ = bounds.minZ + r, maxZ = bounds.maxZ - r;
      const minY = bounds.minY + r, maxY = bounds.maxY - r;

      if (pos.x < minX) { pos.x = minX; if (vel.x < 0) vel.x = -vel.x * restitution; }
      else if (pos.x > maxX) { pos.x = maxX; if (vel.x > 0) vel.x = -vel.x * restitution; }

      if (pos.z < minZ) { pos.z = minZ; if (vel.z < 0) vel.z = -vel.z * restitution; }
      else if (pos.z > maxZ) { pos.z = maxZ; if (vel.z > 0) vel.z = -vel.z * restitution; }

      if (pos.y < minY) {
        pos.y = minY; // bottom: never falls through
        if (vel.y < 0) vel.y = -vel.y * restitution;
        if (Math.abs(vel.y) < 0.0012) vel.y = 0;
        vel.x *= 0.90; // settle + pool at bottom when idle
        vel.z *= 0.90;
      } else if (pos.y > maxY) {
        pos.y = maxY; // top inside glass
        if (vel.y > 0) vel.y = -vel.y * restitution;
      }

      // Defensive clamp after bounce; no wall/bottom penetration.
      pos.x = clamp(pos.x, minX, Math.max(minX, maxX));
      pos.z = clamp(pos.z, minZ, Math.max(minZ, maxZ));
      pos.y = clamp(pos.y, minY, Math.max(minY, maxY));

      // Instanced render update; rendered scale remains .025–.040; physics radius remains .006–.012.
      dummy.position.copy(pos);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(p.renderRadius || r);
      dummy.updateMatrix();
      liquid.setMatrixAt(i, dummy.matrix);

      if (liquid.instanceColor) {
        if (!liquidColorScratch) liquidColorScratch = new THREE.Color();
        if (!liquidColorBottom) liquidColorBottom = new THREE.Color(0x8b6914);
        if (!liquidColorTop) liquidColorTop = new THREE.Color(0xc4943a);
        const colorT = clamp((pos.y - minY) / Math.max(0.001, (bounds.surfY || maxY) - minY), 0, 1);
        // Rendered gradient: bottom=#8b6914, top=#c4943a.
        liquidColorScratch.copy(liquidColorBottom).lerp(liquidColorTop, colorT);
        liquid.setColorAt(i, liquidColorScratch);
      }
    }

    liquid.instanceMatrix.needsUpdate = true;
    if (liquid.instanceColor) liquid.instanceColor.needsUpdate = true;
  }

  function getLayoutBase() {
    const w = window.innerWidth;
    const m = w < 768;
    const t = w >= 768 && w < 1100;
    if (m) return { mode:'mobile', camZ:7.2, camY:0.55, heroScale:0.62 };
    if (t) return { mode:'tablet', camZ:6.4, camY:0.2, heroScale:0.88 };
    return { mode:'desktop', camZ:5.8, camY:0.12, heroScale:1.0 };
  }

  function worldXForScreenFrac(frac) {
    const ndc = frac * 2 - 1;
    const v = new THREE.Vector3(ndc, 0, 0.5);
    v.unproject(camera);
    const dir = v.sub(camera.position).normalize();
    const dist = -camera.position.z / dir.z;
    return camera.position.x + dir.x * dist;
  }

  function getPhaseTargets() {
    const L = getLayoutBase();
    const mobile = L.mode === 'mobile';
    const desk = L.mode === 'desktop';
    // Fixed per phase (no clamp-driven scale/camZ). Desktop values tuned for composition.
    const xHero = mobile ? 0 : worldXForScreenFrac(0.74);
    const xAnat = mobile ? 0 : worldXForScreenFrac(0.64);
    const xSpray = mobile ? 0 : worldXForScreenFrac(0.70);
    const xNotes = mobile ? 0 : worldXForScreenFrac(0.30);
    const xDetails = mobile ? 0 : worldXForScreenFrac(0.56, mobile?7.2:6.0, mobile?0.55:0.12); // details: gap between cards and art
    const xOrder = mobile ? 0 : worldXForScreenFrac(0.515, mobile?7.0:5.8, mobile?0.50:0.05);  // order: gap between copy and form
    return {
      hero:    { x:xHero,    y: mobile?0.85:0.0,   scale: mobile?0.62:1.0,  camZ: mobile?7.2:5.8, camY: mobile?0.55:L.camY, zone:{minX:0.56,maxX:0.92,minY:0.14,maxY:0.86} },
      anatomy: { x:xAnat,    y: mobile?0.75:-0.05, scale: mobile?0.56:0.80, camZ: mobile?7.6:6.0, camY: mobile?0.55:0.0,   zone:{minX:0.52,maxX:0.94,minY:0.10,maxY:0.90} },
      spray:   { x:xSpray,   y: mobile?0.85:0.0,   scale: mobile?0.60:0.95, camZ: mobile?7.2:5.9, camY: mobile?0.55:L.camY, zone:{minX:0.56,maxX:0.92,minY:0.14,maxY:0.86} },
      notes:   { x:xNotes,   y: mobile?0.85:-0.05, scale: mobile?0.56:0.82, camZ: mobile?7.4:6.0, camY: mobile?0.55:L.camY, zone:{minX:0.06,maxX:0.40,minY:0.14,maxY:0.86} },
      details: { x:xDetails, y: mobile?0.80:0.0,   scale: mobile?0.56:0.85, camZ: mobile?7.2:6.0, camY: mobile?0.55:L.camY, zone:{minX:0.46,maxX:0.66,minY:0.14,maxY:0.86} },
      order:   { x:xOrder,   y: mobile?-0.55:0.0,  scale: mobile?0.60:0.92, camZ: mobile?7.0:5.9, camY: mobile?0.55:0.0,   zone:{minX:0.44,maxX:0.64,minY:0.12,maxY:0.86} },
    };
  }

  function getSectionPhaseInfo() {
    // Weight every section by how much of the viewport it covers. The bottle
    // glides between anchors as sections enter/leave, so there is no hard switch
    // and no "late" phase (the old centre-based logic kept the bottle on the
    // illustration for most of the notes section).
    const ids = ['hero','anatomy','spray','notes','details','order'];
    const vh = Math.max(1, window.innerHeight || 1);
    const weights = {};
    let total = 0;
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const overlap = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (overlap <= 0) continue;
      const w = Math.min(1, overlap / vh);
      weights[id] = w;
      total += w;
    }
    if (total <= 0) return { weights: { order: 1 } };
    for (const k in weights) weights[k] /= total;
    return { weights };
  }

  function applyLayout() {
    if (!bottle || !camera) return;
    const L = getLayoutBase();
    const mobile = L.mode === 'mobile';
    const phaseTargets = getPhaseTargets();
    const phaseInfo = getSectionPhaseInfo();

    // Anatomy local progress (drives disassembly only)
    const apObj = getAnatomyProgress();
    const ap = (apObj && typeof apObj === 'object') ? clamp(apObj.ap || 0, 0, 1) : clamp(+apObj || 0, 0, 1);
    const inAnatomy = ap > 0.001 && ap < 0.999;
    targetExplode = inAnatomy ? ap : 0;
    const explodeVisual = clamp(currentExplode, 0, 1);
    const explodeEase = easeInOutQuint(explodeVisual);

    // Weighted blend of all visible sections (smooth, never a hard switch)
    const W = phaseInfo.weights || { hero: 1 };
    let tx = 0, ty = 0, tScale = 0, tCamZ = 0, tCamY = 0;
    let zone = { minX: 0.5, maxX: 0.95, minY: 0.12, maxY: 0.88 };
    let zoneSet = false;
    for (const id in W) {
      const p = phaseTargets[id];
      if (!p) continue;
      const wgt = W[id];
      tx += p.x * wgt; ty += p.y * wgt;
      tScale += p.scale * wgt; tCamZ += p.camZ * wgt; tCamY += p.camY * wgt;
      if (!zoneSet) {
        zone = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
        zoneSet = true;
      }
      zone.minX += p.zone.minX * wgt; zone.maxX += p.zone.maxX * wgt;
      zone.minY += p.zone.minY * wgt; zone.maxY += p.zone.maxY * wgt;
    }
    if (!zoneSet) { tx = phaseTargets.hero.x; ty = phaseTargets.hero.y; }

    // Soft anatomy influence (only blends targets; no hard switch)
    if (inAnatomy) {
      const anat = phaseTargets.anatomy;
      tx = lerp(tx, anat.x, explodeEase * 0.5);
      ty = lerp(ty, anat.y, explodeEase * 0.6);
      tScale = lerp(tScale, anat.scale, explodeEase * 0.35);
      tCamZ = lerp(tCamZ, anat.camZ, explodeEase * 0.8);
      tCamY = lerp(tCamY, anat.camY, explodeEase * 0.8);
      zone = mobile ? {minX:0.10,maxX:0.90,minY:0.10,maxY:0.90} : {minX:0.56,maxX:0.94,minY:0.12,maxY:0.90};
    } else if (mobile) {
      zone = {minX:0.16,maxX:0.84,minY:0.18,maxY:0.86};
    }

    // Targets only
    target.x = tx; target.y = ty; target.scale = tScale; target.camZ = tCamZ; target.camY = tCamY; target.fov = 45;
    // Rotation: drag + slow autorot only (scroll never rotates)
    target.rotY = (rotY + autoRot) + explodeEase * 0.25;
    target.rotX = rotX + explodeEase * 0.10;
    if (!prefersReduced()) {
      target.rotX += Math.sin(perfNow() * 0.00035) * 0.008;
      target.y += Math.sin(perfNow() * 0.00045) * 0.008; // subtle float (target-level, smooth)
    }

    // Lerp to current (scale/camZ slower to avoid pumping; pos/rot smooth)
    cur.x += (target.x - cur.x) * 0.055;
    cur.y += (target.y - cur.y) * 0.055;
    cur.scale += (target.scale - cur.scale) * 0.04;
    cur.camZ += (target.camZ - cur.camZ) * 0.04;
    cur.camY += (target.camY - cur.camY) * 0.04;
    cur.fov += (target.fov - cur.fov) * 0.05;
    cur.rotY += (target.rotY - cur.rotY) * 0.06;
    cur.rotX += (target.rotX - cur.rotX) * 0.06;
    for (const k in cur) { if (!isFinite(cur[k])) cur[k] = target[k]; }

    // Apply (single place)
    bottle.position.set(cur.x, cur.y, 0);
    bottle.scale.setScalar(cur.scale);
    bottle.rotation.set(cur.rotX, cur.rotY, 0);

    camera.position.set(0, cur.camY, cur.camZ);
    camera.fov = cur.fov;
    camera.lookAt(mobile ? 0 : 0, 0, 0);
    camera.updateProjectionMatrix();

    // Disassembly visual (local only)
    applyExplode(explodeVisual);

    // XY-only clamp (does NOT touch scale/camZ/target) + sync cur so no fight
    clampBottleXYOnly(zone);
    cur.x = bottle.position.x;
    cur.y = bottle.position.y;

    // Gold glow follows bottle
    try {
      const v = new THREE.Vector3(); bottle.getWorldPosition(v); v.project(camera);
      const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
      document.documentElement.style.setProperty('--bottle-x', sx.toFixed(1) + 'px');
    } catch (e) {}

    // Counter
    const countEl = document.getElementById('anatomyCount');
    if (countEl) {
      let shown = 0;
      const inAna = !!(apObj && apObj.inView) || !!(apObj && apObj.active) || inAnatomy;
      if (inAna && ap > 0.15) {
        const keys = ['cap','collar','atomizer','nozzle','spring','tube','glass','liquid'];
        shown = keys.filter(k => (explodePartT[k] || 0) > 0.12).length;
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
      let local = clamp((partT - 0.85) / 0.15, 0, 1);
      if (ap >= 0.75) local = 1; // fully disassembled: all labels visible
      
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
        el.style.right = '';
        el.style.opacity = String(local);
        const line = el.querySelector('.callout__line');
        if (line) line.style.transform = 'scaleX(' + local.toFixed(3) + ')';
        el.classList.toggle('is-visible', local > 0.02);
        return;
      }

      // Десктоп: одна правая колонка, одинаковый отступ справа
      const idx = Math.max(0, order.indexOf(key));
      const rightPad = 24; // единый отступ справа
      const topPad = 120;
      const maxY = h - 100;
      const gap = Math.max(48, (maxY - topPad) / Math.max(1, order.length - 1));
      let y = topPad + idx * gap;
      if (y > maxY) y = maxY;

      obj.getWorldPosition(v);
      v.x += m.ox; v.y += m.oy;
      v.project(camera);
      const onScreen = v.z < 1 && v.z > -1;

      el.style.left = 'auto';
      el.style.top = y.toFixed(1) + 'px';
      el.style.right = rightPad + 'px';
      el.style.transform = '';
      // Плавное появление
      el.style.opacity = String(local);
      const line = el.querySelector('.callout__line');
      if (line) {
        line.style.transformOrigin = 'left center';
        // Золотая линия к детали
        line.style.background = 'linear-gradient(90deg, rgba(139,109,71,0.85), rgba(139,109,71,0.15))';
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
    smoothP += (scrollP - smoothP) * 0.06;

    // auto rotation + inertia
    if (!prefersReduced()) {
      if (!dragging) {
        rotY += velY;
        rotX = clamp(rotX + velX, -0.55, 0.55);
        velY *= 0.90;
        velX *= 0.90;
        if (Math.abs(velY) < 0.0002) velY = 0;
        if (Math.abs(velX) < 0.0002) velX = 0;
        autoRot += 0.0015; // slow smooth autorotation (tuned)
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

    // smooth explode progress (no snap)
    currentExplode += (targetExplode - currentExplode) * 0.055;

    updateSpray(dt, now);
    applyLayout();
    updateLiquid(dt);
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


