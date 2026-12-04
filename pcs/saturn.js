(() => {
  const wrap = document.getElementById('saturnCanvasWrap');
  const canvas = document.getElementById('saturn-canvas');
  const stage = document.querySelector('.saturn-stage');
  if (!wrap || !canvas || !window.THREE) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 720px)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  } catch (_) {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05070c, 0.018);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 7.4);
  camera.lookAt(0, 0, 0);

  const group = new THREE.Group();
  group.rotation.z = 0.42;
  group.rotation.x = 0.18;
  scene.add(group);

  // Lighting
  scene.add(new THREE.AmbientLight(0xcfd8ff, 0.32));
  const key = new THREE.DirectionalLight(0xfff0d6, 1.35);
  key.position.set(6, 3.5, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x7ea8ff, 0.35);
  fill.position.set(-5, -1.5, -3);
  scene.add(fill);
  const rim = new THREE.PointLight(0xe4be7a, 0.7, 30);
  rim.position.set(-4, 2.5, -6);
  scene.add(rim);

  // Saturn texture
  function makeSaturnTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.00, '#d7c8aa');
    grad.addColorStop(0.10, '#efe2c8');
    grad.addColorStop(0.22, '#d0b487');
    grad.addColorStop(0.35, '#b99667');
    grad.addColorStop(0.45, '#e8d4ab');
    grad.addColorStop(0.55, '#c7a06c');
    grad.addColorStop(0.68, '#a98558');
    grad.addColorStop(0.80, '#ddc692');
    grad.addColorStop(0.92, '#c6aa78');
    grad.addColorStop(1.00, '#98805d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Bands
    for (let i = 0; i < 140; i++) {
      const y = Math.random() * 512;
      const h = 1 + Math.random() * 10;
      const alpha = 0.02 + Math.random() * 0.07;
      const dark = Math.random() > 0.45;
      ctx.fillStyle = dark ? `rgba(70,45,20,${alpha})` : `rgba(255,245,220,${alpha})`;
      ctx.fillRect(0, y, 1024, h);
    }
    // Soft turbulence streaks
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      const w = 8 + Math.random() * 55;
      const h = 0.5 + Math.random() * 2.2;
      const a = 0.008 + Math.random() * 0.025;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,244,214,${a})` : `rgba(92,64,35,${a})`;
      ctx.fillRect(x, y, w, h);
    }
    // Polar haze
    const top = ctx.createLinearGradient(0, 0, 0, 90);
    top.addColorStop(0, 'rgba(190,205,220,0.22)');
    top.addColorStop(1, 'rgba(190,205,220,0)');
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, 1024, 90);
    const bot = ctx.createLinearGradient(0, 422, 0, 512);
    bot.addColorStop(0, 'rgba(170,185,200,0)');
    bot.addColorStop(1, 'rgba(170,185,200,0.18)');
    ctx.fillStyle = bot;
    ctx.fillRect(0, 422, 1024, 90);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4;
    return tex;
  }

  function makeRingTexture() {
    const w = 1024;
    const h = 8;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    const bands = [
      [0.00, 0.05, 0.10],
      [0.05, 0.14, 0.45],
      [0.14, 0.23, 0.62],
      [0.23, 0.30, 0.22],
      [0.30, 0.31, 0.06],
      [0.31, 0.50, 0.76],
      [0.50, 0.54, 0.10],
      [0.54, 0.56, 0.55],
      [0.56, 0.68, 0.66],
      [0.68, 0.78, 0.38],
      [0.78, 0.88, 0.55],
      [0.88, 1.00, 0.20],
    ];

    for (let x = 0; x < w; x++) {
      const t = x / (w - 1);
      let alpha = 0.18;
      for (const [a, b, v] of bands) {
        if (t >= a && t < b) { alpha = v; break; }
      }
      const grain = 0.85 + Math.random() * 0.3;
      alpha = Math.max(0, Math.min(0.95, alpha * grain));
      const edge = Math.min(1, Math.min(t, 1 - t) / 0.035);
      alpha *= edge;
      const warm = 226 - Math.floor(34 * t);
      const g = 201 - Math.floor(30 * t);
      const b = 168 - Math.floor(28 * t);
      ctx.fillStyle = `rgba(${warm},${g},${b},${alpha.toFixed(3)})`;
      ctx.fillRect(x, 0, 1, h);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // Planet
  const planetGeo = new THREE.SphereGeometry(1.45, mobile ? 64 : 96, mobile ? 64 : 96);
  const planetMat = new THREE.MeshStandardMaterial({
    map: makeSaturnTexture(),
    roughness: 0.88,
    metalness: 0.02,
    emissive: new THREE.Color(0x2a1a0a),
    emissiveIntensity: 0.08,
  });
  const planet = new THREE.Mesh(planetGeo, planetMat);
  group.add(planet);

  // Atmosphere glow
  const atmoMat = new THREE.MeshBasicMaterial({
    color: 0xe8c98f,
    transparent: true,
    opacity: 0.08,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.56, 48, 48), atmoMat);
  group.add(atmo);

  // Rings
  const ringGeo = new THREE.RingGeometry(1.95, 3.45, mobile ? 128 : 180);
  // Fix UVs for ring texture
  const pos = ringGeo.attributes.position;
  const uv = ringGeo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const dist = Math.sqrt(v3.x * v3.x + v3.y * v3.y);
    const t = (dist - 1.95) / (3.45 - 1.95);
    uv.setXY(i, t, 0.5);
  }
  const ringMat = new THREE.MeshBasicMaterial({
    map: makeRingTexture(),
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  // Thin outer dust ring
  const dustRingGeo = new THREE.RingGeometry(3.48, 3.72, 160);
  const dustRingMat = new THREE.MeshBasicMaterial({
    color: 0xd8c3a0,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const dustRing = new THREE.Mesh(dustRingGeo, dustRingMat);
  dustRing.rotation.x = Math.PI / 2;
  group.add(dustRing);

  // Ring particles
  const particleCount = mobile ? 1400 : 2600;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);
  const pCol = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 1.95 + Math.random() * 1.75;
    // skip Cassini-like gap sometimes
    const y = (Math.random() - 0.5) * 0.035 * (1 - Math.abs(r - 2.75) / 1.8);
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = y;
    pPos[i * 3 + 2] = Math.sin(a) * r;
    const warm = 0.78 + Math.random() * 0.22;
    pCol[i * 3] = warm;
    pCol[i * 3 + 1] = warm * (0.86 + Math.random() * 0.08);
    pCol[i * 3 + 2] = warm * (0.66 + Math.random() * 0.08);
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const pMat = new THREE.PointsMaterial({
    size: mobile ? 0.018 : 0.015,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const ringParticles = new THREE.Points(pGeo, pMat);
  group.add(ringParticles);

  // Background stars
  const starCount = mobile ? 500 : 900;
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 18 + Math.random() * 25;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    sPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    sPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    sPos[i * 3 + 2] = r * Math.cos(phi);
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const stars = new THREE.Points(sGeo, new THREE.PointsMaterial({
    color: 0xdfe8ff,
    size: 0.045,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  }));
  scene.add(stars);

  // Interaction
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let rotY = 0;
  let rotX = 0.18;
  let velY = 0.0018;
  let velX = 0;
  let auto = !reduceMotion;

  const onDown = (e) => {
    dragging = true;
    auto = false;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velY = dx * 0.0035;
    velX = dy * 0.002;
    rotY += velY;
    rotX = Math.max(-0.5, Math.min(0.7, rotX + velX));
  };
  const onUp = () => { dragging = false; };

  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  function resize() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (w < 10 || h < 10) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect < 1.3 ? 8.6 : 7.4;
    camera.updateProjectionMatrix();
  }

  const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(wrap);
  window.addEventListener('resize', resize);
  resize();

  if (stage) stage.setAttribute('data-live', 'true');

  let visible = true;
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    }, { threshold: 0.05 });
    vio.observe(wrap);
  }

  let t = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    t += 0.01;

    if (!dragging) {
      if (auto) velY = 0.0018;
      velX *= 0.95;
      rotY += velY;
      rotX += velX;
      rotX += (0.18 - rotX) * 0.01;
    }

    group.rotation.y = rotY;
    group.rotation.x = rotX;
    planet.rotation.y += 0.0008;
    ringParticles.rotation.y -= 0.00035;
    stars.rotation.y += 0.00008;
    rim.intensity = 0.65 + Math.sin(t * 0.7) * 0.08;

    renderer.render(scene, camera);
  }

  frame();
})();