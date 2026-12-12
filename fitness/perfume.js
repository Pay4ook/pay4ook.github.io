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
  const revealEls = Array.from(document.querySelectorAll('.hero__copy, .anatomy__copy, .spray__copy, .notes__copy, .details__copy, .note-group, .detail, .order__copy .section-number'));
  // order copy/form are revealed after stump landing (see updateOrderScene)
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
    const orderEl = document.getElementById('order');
    if (orderEl) orderEl.classList.add('order-revealed');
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

  // Multi-layer liquid system (volume + surface waves + meniscus + bubbles + caustics)
  let waterSurface = null;
  let liquidMeniscus = null;
  let liquidBubbles = null;
  let liquidCaustic = null;
  let liquidLight = null;
  const liquidFX = {
    tiltX: 0, tiltZ: 0, vX: 0, vZ: 0,
    amp: 0, phase: 0, px: null, py: null, pry: null, pscroll: null,
    bubbles: [], bubblesReady: false
  };

  // --- Order stump/drop scene (section 07) ---
  let stumpGroup = null, stumpTopY = 0;
  let beansGroup = null, leavesGroup = null;
  let dustPuffs = [];
  let orderDrop = { inited:false, startY:0, contact:false, vy:0, y:0, landed:false, settled:0, shake:0, camShake:0, reveal:false, prevP:0, baseOffset:0.95, baseReady:false, BH:1, BW:0.7 };
  // Guard functions for safe position/scale assignments
  function isFin(n){ return typeof n==='number' && isFinite(n); }
  function setFin(o,x,y,z){ if(o && isFin(x)&&isFin(y)&&isFin(z)) o.position.set(x,y,z); }
  function scaleFin(o,s){ if(o && isFin(s) && s>0){ if(o.isGroup||o.isObject3D) o.scale.setScalar(s); } }
  function safeWorldXForScreenFrac(frac, fallback){
    try{
      if (typeof worldXForScreenFrac === 'function') {
        const v = worldXForScreenFrac(frac);
        if (isFin(v)) return v;
      }
    }catch(e){}
    return isFin(fallback) ? fallback : 0.55;
  }
  function stumpX(){ return safeWorldXForScreenFrac(0.76, 0.55); }
  function orderProgress(){
    const el = document.getElementById('order');
    if(!el) return {p:0, vis:0};
    const r = el.getBoundingClientRect();
    const vh = Math.max(1, window.innerHeight||1);
    const total = r.height + vh;
    const passed = vh - r.top;
    const raw = clamp(passed/Math.max(1,total), 0, 1);
    const local = clamp((-r.top) / Math.max(1, r.height - vh*0.6), 0, 1);
    const vis = clamp((vh - r.top) / Math.max(1, vh*0.5), 0, 1) * clamp((r.bottom) / Math.max(1, vh*0.5), 0, 1);
    return {p:clamp(local,0,1), vis:clamp(vis,0,1), raw};
  }
  function isFin(n){ return typeof n==='number' && isFinite(n); }
  function setFin(o,x,y,z){ if(o && isFin(x)&&isFin(y)&&isFin(z)) o.position.set(x,y,z); }
  function scaleFin(o,s){ if(o && isFin(s) && s>0){ if(o.isGroup||o.isObject3D) o.scale.setScalar(s); } }
  function safeWorldXForScreenFrac(frac, fallback){
    try{
      if (typeof worldXForScreenFrac === 'function') {
        const v = worldXForScreenFrac(frac);
        if (isFin(v)) return v;
      }
    }catch(e){}
    return isFin(fallback) ? fallback : 0.55;
  }
  function bottleMetrics(){
    try{
      if (bottle) bottle.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(bottle || {});
      let BH = bb.max.y - bb.min.y;
      let BW = bb.max.x - bb.min.x;
      if (!isFin(BH) || BH <= 0) { BH = 1.1; BW = 0.45; }
      if (!isFin(BW) || BW <= 0) { BW = 0.45; }
      return {bb, BH, BW};
    }catch(e){
      return {bb:new THREE.Box3(), BH:1.1, BW:0.45};
    }
  }
  function ensureOrderBase(){
    if(orderDrop.baseReady) return;
    try{
      const m = bottleMetrics();
      orderDrop.BH = m.BH; orderDrop.BW = m.BW;
      orderDrop.baseOffset = Math.max(0.2, isFin(bottle.position.y) ? bottle.position.y - m.bb.min.y : 0.95);
      if(!isFin(orderDrop.baseOffset) || orderDrop.baseOffset<=0) orderDrop.baseOffset = 0.95;
      orderDrop.baseReady = true;
      console.info('[order-metrics]', { BH: orderDrop.BH, BW: orderDrop.BW, baseOffset: orderDrop.baseOffset });
    }catch(e){
      orderDrop.baseOffset = 0.95; orderDrop.BH=1.1; orderDrop.BW=0.45; orderDrop.baseReady=true;
      console.info('[order-metrics]', { BH: orderDrop.BH, BW: orderDrop.BW, baseOffset: orderDrop.baseOffset, fallback:true });
    }
  }
  function placeOnStump(){
    if(!stumpGroup || !bottle) return;
    if(!isFin(stumpTopY)) return;
    try{
      if (bottle) bottle.updateMatrixWorld(true);
      const b2 = new THREE.Box3().setFromObject(bottle);
      if(!isFin(b2.min.y)) return;
      const dy = (stumpTopY - b2.min.y);
      if(!isFin(dy)) return;
      bottle.position.y += dy;
    }catch(e){}
  }
  function makeStump(){
    if (stumpGroup) return;
    ensureOrderBase();
    const BH = orderDrop.BH, BW = orderDrop.BW;
    stumpGroup = new THREE.Group(); stumpGroup.name='stumpGroup';
    const floorY = -0.975;
    const stumpH = BH*0.30;
    const stumpTopLocal = floorY + stumpH;
    const barkMat = new THREE.MeshStandardMaterial({color:0x6b4a2f, roughness:0.95, metalness:0.02});
    try{
      const bc=document.createElement('canvas'); bc.width=128; bc.height=128; const bx=bc.getContext('2d');
      bx.fillStyle='#7a5a3a'; bx.fillRect(0,0,128,128);
      for(let i=0;i<260;i++){bx.strokeStyle='rgba(35,20,8,'+(0.18+Math.random()*0.28)+')'; bx.lineWidth=1+Math.random()*0.8; const x=Math.random()*128; bx.beginPath(); bx.moveTo(x,0); bx.lineTo(x+(Math.random()-0.5)*20,128); bx.stroke();}
      const btex=new THREE.CanvasTexture(bc); btex.wrapS=btex.wrapT=THREE.RepeatWrapping; btex.repeat.set(2,1);
      barkMat.map=btex; barkMat.bumpMap=btex; barkMat.bumpScale=0.06; barkMat.needsUpdate=true;
    }catch(e){}
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(BW*0.75, BW*0.95, stumpH, 24), barkMat);
    trunk.position.y = stumpTopLocal - stumpH/2;
    stumpGroup.add(trunk);
    const tc=document.createElement('canvas'); tc.width=256; tc.height=256; const tx=tc.getContext('2d');
    tx.fillStyle='#8a6a45'; tx.fillRect(0,0,256,256);
    for(let r=10;r<120;r+=8){tx.strokeStyle= (r%16===0)?'#5d3f28':'#7a5a3a'; tx.lineWidth= (r%16===0)?2.2:1.2; tx.beginPath(); tx.arc(128+(Math.random()-0.5)*4,128+(Math.random()-0.5)*4,r+(Math.random()-0.5)*2,0,Math.PI*2); tx.stroke();}
    tx.strokeStyle='#4a321f'; tx.lineWidth=1.8;
    for(let k=0;k<3;k++){const a=Math.random()*Math.PI*2; tx.beginPath(); tx.moveTo(128,128); tx.lineTo(128+Math.cos(a)*118,128+Math.sin(a)*118); tx.stroke();}
    const ttex=new THREE.CanvasTexture(tc);
    const topMat = new THREE.MeshStandardMaterial({map:ttex, color:0xd2b48c, roughness:0.8, metalness:0.02});
    const topMesh = new THREE.Mesh(new THREE.CircleGeometry(BW*0.75, 32), topMat);
    topMesh.rotation.x = -Math.PI/2;
    topMesh.position.y = stumpTopLocal + 0.001;
    stumpGroup.add(topMesh);
    for(let i=0;i<4;i++){
      const a = (i/4)*Math.PI*2 + Math.PI/4;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(BW*0.10, BW*0.05, BW*0.5, 10), barkMat.clone());
      root.position.set(Math.cos(a)*(BW*0.78), floorY+0.03, Math.sin(a)*(BW*0.78));
      root.rotation.z = Math.cos(a)*1.05;
      root.rotation.x = Math.sin(a)*1.05;
      stumpGroup.add(root);
    }
    const sc=document.createElement('canvas'); sc.width=128; sc.height=128; const sx=sc.getContext('2d');
    const g=sx.createRadialGradient(64,64,8,64,64,64); g.addColorStop(0,'rgba(60,42,20,0.28)'); g.addColorStop(1,'rgba(60,42,20,0)');
    sx.fillStyle=g; sx.fillRect(0,0,128,128);
    const stex=new THREE.CanvasTexture(sc);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(BW*3, BW*3), new THREE.MeshBasicMaterial({map:stex,transparent:true,depthWrite:false}));
    shadow.rotation.x = -Math.PI/2;
    shadow.position.y = floorY + 0.002;
    stumpGroup.add(shadow);

    stumpGroup.position.x = safeWorldXForScreenFrac(0.76, 0.55);
    stumpGroup.position.y = 0;
    stumpGroup.visible = false;
    scene.add(stumpGroup);
    stumpGroup.updateMatrixWorld(true);
    // stumpTopY = trunk top in world y (group y is 0, trunk sits at stumpTopLocal - stumpH/2, top at stumpTopLocal)
    stumpTopY = stumpTopLocal;
    if (!isFin(stumpTopY)) stumpTopY = -0.6;

    beansGroup = new THREE.Group(); beansGroup.name='beansGroup';
    const beanMat = new THREE.MeshStandardMaterial({color:0x5a3a22, roughness:0.45, metalness:0.05});
    const grooveMat = new THREE.MeshStandardMaterial({color:0x3d2715, roughness:0.8, metalness:0.02});
    function xForFrac(frac){ return (frac - 0.5) * (BW * 5.2); }
    const S = BH * 0.09;
    const beanSlots = [
      [xForFrac(0.08), stumpTopY + BH*0.90, -BW*0.20], [xForFrac(0.20), stumpTopY + BH*0.72, BW*0.12], [xForFrac(0.35), stumpTopY + BH*0.95, -BW*0.10],
      [xForFrac(0.50), stumpTopY + BH*0.78, BW*0.16], [xForFrac(0.62), stumpTopY + BH*0.92, -BW*0.18], [xForFrac(0.75), stumpTopY + BH*0.74, BW*0.08], [xForFrac(0.88), stumpTopY + BH*0.88, -BW*0.12],
      [xForFrac(0.15), stumpTopY + BH*0.42, BW*0.14], [xForFrac(0.85), stumpTopY + BH*0.38, -BW*0.14]
    ];
    for(let i=0;i<beanSlots.length;i++){
      const g = new THREE.Group();
      const b = new THREE.Mesh(new THREE.SphereGeometry(1,16,12), beanMat);
      b.scale.set(S, S*0.65, S*0.8);
      g.add(b);
      const groove = new THREE.Mesh(new THREE.BoxGeometry(S*0.15, S*0.7, S*1.6), grooveMat);
      groove.position.y = 0;
      g.add(groove);
      g.position.set(beanSlots[i][0], beanSlots[i][1], beanSlots[i][2]);
      g.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
      g.userData = { base:g.position.clone(), rot:new THREE.Vector3((Math.random()-.5)*0.35,(Math.random()-.5)*0.35,(Math.random()-.5)*0.25), phase:Math.random()*Math.PI*2 };
      beansGroup.add(g);
    }
    beansGroup.visible = false;
    scene.add(beansGroup);

    leavesGroup = new THREE.Group(); leavesGroup.name='leavesGroup';
    const leafMat = new THREE.MeshStandardMaterial({color:0xf7f3ea, roughness:0.85, metalness:0.0, transparent:true, opacity:0.9, side:THREE.DoubleSide});
    const leafGeo = new THREE.PlaneGeometry(BH*0.22, BH*0.30, 1, 1);
    const leafSlots = [
      [xForFrac(0.12) - stumpGroup.position.x, stumpTopY + BH*0.55, BW*0.15], [xForFrac(0.30) - stumpGroup.position.x, stumpTopY + BH*0.30, -BW*0.10],
      [-BW*0.55, stumpTopY + BH*0.28, BW*0.20], [BW*0.10, stumpTopY + BH*0.55, -BW*0.18], [BW*0.70, stumpTopY + BH*0.22, BW*0.10]
    ];
    for(let i=0;i<leafSlots.length;i++){
      const m = new THREE.Mesh(leafGeo, leafMat.clone());
      m.position.set(leafSlots[i][0], leafSlots[i][1], leafSlots[i][2]);
      m.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
      m.userData = { base:m.position.clone(), rot:new THREE.Vector3((Math.random()-.5)*0.6,(Math.random()-.5)*0.6,(Math.random()-.5)*0.4), phase:Math.random()*Math.PI*2 };
      leavesGroup.add(m);
    }
    leavesGroup.visible = false;
    scene.add(leavesGroup);
  }
  function spawnDust(){
    if(!stumpGroup) return;
    if(orderDrop.dustSpawned) return;
    orderDrop.dustSpawned = true;
    ensureOrderBase();
    const BH = orderDrop.BH || 1.1;
    const origin = new THREE.Vector3(stumpGroup.position.x, (isFin(stumpTopY)?stumpTopY:-0.6)+0.01, 0.05);
    for(let i=0;i<8;i++){
      const geo = new THREE.SphereGeometry(BH*0.015, 8, 8);
      const mat = new THREE.MeshBasicMaterial({color:0xf7f3ea, transparent:true, opacity:0.55, depthWrite:false});
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(origin);
      m.userData = { v:new THREE.Vector3((Math.random()-0.5)*0.6, 0.35+Math.random()*0.45, (Math.random()-0.5)*0.35), life:0.8, max:0.8 };
      scene.add(m); dustPuffs.push(m);
    }
  }
  function updateOrderScene(dt){
    if(!bottle) return;
    makeStump();
    ensureOrderBase();
    const info = orderProgress();
    const p = info.p; const vis = info.vis;
    const mobile = (window.innerWidth||1200) < 768;
    const sx = safeWorldXForScreenFrac(0.76, 0.55);
    if(stumpGroup){ stumpGroup.visible = vis>0.02; if(isFin(sx)) stumpGroup.position.x = sx; stumpGroup.position.y = 0; }
    if(beansGroup){ beansGroup.visible = vis>0.02; beansGroup.position.x = 0; beansGroup.position.y = 0; }
    if(leavesGroup){ leavesGroup.visible = vis>0.02; if(isFin(sx)) leavesGroup.position.x = sx; leavesGroup.position.y = 0; }
    const fade = clamp((vis-0.05)/0.2,0,1);
    if(stumpGroup){
      stumpGroup.traverse(o=>{ if(o.isMesh && o.material){ o.material.transparent=true; if(o.userData.baseOpacity==null) o.userData.baseOpacity = (o.material.opacity!=null?o.material.opacity:1); o.material.opacity = o.userData.baseOpacity * fade; }});
    }
    [beansGroup,leavesGroup].forEach(g=>{ if(!g) return; g.traverse(o=>{ if(o.material && 'opacity' in o.material){ o.material.transparent=true; if(o.userData.baseOpacity==null) o.userData.baseOpacity = (o.material.opacity!=null?o.material.opacity:1); o.material.opacity = o.userData.baseOpacity * fade; } }); });
    const t = perfNow()*0.001;
    const amp = mobile ? 0.6 : 1;
    if(beansGroup && beansGroup.visible){
      beansGroup.children.forEach((g,i)=>{ g.rotation.x += g.userData.rot.x*dt; g.rotation.y += g.userData.rot.y*dt; g.rotation.z += g.userData.rot.z*dt; g.position.y = g.userData.base.y + Math.sin(t*0.6 + g.userData.phase)*0.02; g.position.x = g.userData.base.x + Math.sin(t*0.4 + g.userData.phase)*0.02*amp; });
    }
    if(leavesGroup && leavesGroup.visible){
      leavesGroup.children.forEach((m)=>{ m.rotation.x += m.userData.rot.x*dt; m.rotation.y += m.userData.rot.y*dt; m.rotation.z += m.userData.rot.z*dt; m.position.y = m.userData.base.y + Math.sin(t*0.8 + m.userData.phase)*0.03; m.position.x = m.userData.base.x + Math.cos(t*0.5 + m.userData.phase)*0.02*amp; });
    }
    for(let i=dustPuffs.length-1;i>=0;i--){
      const m=dustPuffs[i]; const d=m.userData; d.life-=dt; d.v.y -= 0.6*dt; d.v.x*=0.96; d.v.z*=0.96; m.position.addScaledVector(d.v, dt); m.material.opacity = 0.55*clamp(d.life/d.max,0,1); if(d.life<=0){ m.visible=false; scene.remove(m); if(m.geometry) m.geometry.dispose(); if(m.material) m.material.dispose(); dustPuffs.splice(i,1);} }

    const phaseInfo = getSectionPhaseInfo();
    const orderWeight = (phaseInfo.weights && phaseInfo.weights.order) || 0;
    const orderActive = orderWeight > 0.25 && vis>0.1;
    const orderEl = document.getElementById('order');

    // ---- Order scene objects visibility: stump, beans, leaves, dust ----
    // Force show when entering section 07 viewport
    if(vis > 0.05){
      if(stumpGroup) stumpGroup.visible = true;
      if(beansGroup) beansGroup.visible = true;
      if(leavesGroup) leavesGroup.visible = true;
    }
    // If order active, always show all (covers drop/land/reveal)
    if(orderActive || vis>0.2){
      if(stumpGroup) stumpGroup.visible = true;
      if(beansGroup) beansGroup.visible = true;
      if(leavesGroup) leavesGroup.visible = true;
    }
    if(orderActive){
      if(!isFin(stumpTopY)) stumpTopY = -0.6;
      const endY = stumpTopY + (isFin(orderDrop.baseOffset)?orderDrop.baseOffset:0.95);
      if(!orderDrop.inited){ orderDrop.inited=true; orderDrop.startY = endY + Math.max(orderDrop.BH*0.9, 1.0); orderDrop.y = orderDrop.startY; orderDrop.vy=0; orderDrop.contact=false; orderDrop.landed=false; orderDrop.settled=0; orderDrop.reveal=false; orderDrop.prevY = orderDrop.startY; orderDrop.dustSpawned=false; console.info('[order-drop-init]', {stumpTopY, endY, startY:orderDrop.startY, BH:orderDrop.BH, BW:orderDrop.BW, baseOffset:orderDrop.baseOffset}); }
      const startY = Math.max(orderDrop.startY, endY + 0.8);
      const tDrop = clamp(p / 0.55, 0, 1);
      if(tDrop < 1 && !orderDrop.contact){
        const eased = tDrop*tDrop;
        orderDrop.y = lerp(startY, endY, eased);
        orderDrop.vy = (orderDrop.y - (isFin(orderDrop.prevY)?orderDrop.prevY:orderDrop.y)) / Math.max(dt,0.016);
        orderDrop.prevY = orderDrop.y;
        bottle.rotation.z = lerp(bottle.rotation.z || 0, 0.04, 0.08);
        if(tDrop >= 0.999){ orderDrop.contact=true; orderDrop.landed=true; orderDrop.vy = 0.15; orderDrop.y = endY - 0.015; spawnDust(); orderDrop.camShake=1.0; scaleFin(bottle, cur.scale*0.96); setTimeout(()=>{ if(bottle && isFin(cur.scale) && cur.scale>0) scaleFin(bottle, cur.scale); }, 120); }
      } else {
        const k=60, d=7;
        const disp = orderDrop.y - endY;
        const acc = -k*disp - d*orderDrop.vy;
        orderDrop.vy += acc*dt;
        orderDrop.y += orderDrop.vy*dt;
        if(Math.abs(disp) < 0.002 && Math.abs(orderDrop.vy) < 0.01) orderDrop.settled = Math.min(1, orderDrop.settled + dt*1.5);
        else orderDrop.settled = Math.max(0, orderDrop.settled - dt*0.5);
        bottle.rotation.z = lerp(bottle.rotation.z || 0, 0, 0.12);
      }
      target.x = sx; cur.x += (sx - cur.x)*0.12; setFin(bottle, cur.x, bottle.position.y, 0);
      target.y = orderDrop.y; cur.y = orderDrop.y; setFin(bottle, bottle.position.x, orderDrop.y, 0);
      if(orderDrop.contact || tDrop >= 1){ placeOnStump(); cur.y = bottle.position.y; orderDrop.y = bottle.position.y; }
      if(orderDrop.settled > 0.8 && isFin(bottle.position.y)){ bottle.position.y += Math.sin(t*1.6)*0.002; placeOnStump(); }
      if(orderDrop.camShake>0){ orderDrop.camShake = Math.max(0, orderDrop.camShake - dt*2.5); const sh=(Math.random()-0.5)*0.004*orderDrop.camShake; if(isFin(sh)&&isFin(cur.camY)) { camera.position.x = sh; camera.position.y = cur.camY + sh; } else { camera.position.x += (0-camera.position.x)*0.1; } }
      else { camera.position.x += (0-camera.position.x)*0.1; }
      if((orderDrop.settled >= 0.6 || (orderDrop.landed && Math.abs(orderDrop.vy) < 0.02)) && !orderDrop.reveal){ placeOnStump(); orderDrop.reveal=true; if(orderEl){ orderEl.classList.add('order-revealed'); var oc=orderEl.querySelector('.order__copy'); if(oc) oc.classList.add('revealed'); } }
    } else {
      if(vis < 0.02 && orderDrop.inited && p < 0.1){ orderDrop.inited=false; orderDrop.landed=false; orderDrop.contact=false; orderDrop.settled=0; orderDrop.reveal=false; orderDrop.dustSpawned=false; if(orderEl){ orderEl.classList.remove('order-revealed'); var oc=orderEl.querySelector('.order__copy'); if(oc) oc.classList.remove('revealed'); } }
      if(stumpGroup) stumpGroup.visible = vis>0.02;
      if(beansGroup) beansGroup.visible = vis>0.02;
      if(leavesGroup) leavesGroup.visible = vis>0.02;
      camera.position.x += (0-camera.position.x)*0.1;
    }
    orderDrop.prevP = p;
  }

  function initSectionNav() {
    const nav = document.getElementById('sectionNav');
    if (!nav) return;
    const sections = ['hero','anatomy','spray','helix','notes','details','order']
      .map(id => document.getElementById(id)).filter(Boolean);
    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    if (!sections.length || !links.length) return;

    function scrollYNow() { return window.scrollY || document.documentElement.scrollTop || 0; }

    function update() {
      const viewport = window.innerHeight || 1;
      const scrollTop = scrollYNow();
      const marker = scrollTop + viewport * .38;
      let currentId = sections[0].id;
      sections.forEach(section => {
        const sectionTop = section.getBoundingClientRect().top + scrollTop;
        if (sectionTop <= marker) currentId = section.id;
      });
      links.forEach(link => {
        const active = link.getAttribute('href') === '#' + currentId;
        link.classList.toggle('is-current', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function initHelixParallax() {
    const section = document.getElementById('helix');
    if (!section) return;
    const shots = Array.from(section.querySelectorAll('.helix-shot[data-parallax]'));
    if (!shots.length) return;
    const reduce = prefersReduced();

    let raf = 0;
    function apply() {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      const progress = (vh * 0.5 - (rect.top + rect.height * 0.5)) / (vh * 0.5 + rect.height * 0.5);
      shots.forEach((shot) => {
        const speed = parseFloat(shot.dataset.parallax || '0.05') || 0.05;
        const y = reduce ? 0 : clamp(progress * speed * 220, -26, 26);
        const x = reduce ? 0 : clamp(progress * speed * 42, -6, 6);
        shot.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
      });
    }
    function requestApply() {
      if (raf) return;
      raf = requestAnimationFrame(apply);
    }

    window.addEventListener('scroll', requestApply, { passive: true });
    window.addEventListener('resize', requestApply, { passive: true });
    requestApply();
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
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4a574,       // light amber / perfumed water
      transparent: true,
      opacity: 0.65,
      roughness: 0.02,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 1.33,             // water-like refraction when supported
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
    const innerHeight = Math.max(0.01, ceilY - floorY);
    const waterHeight = innerHeight * 0.80;     // simple liquid fills 80%
    const surfY = floorY + waterHeight;         // resting water top level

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

    // 1) Main liquid volume (80% of inner cavity, 90% inner width/depth)
    const waterWidth = BW * 0.90;   // 90% inner width
    const waterDepth = BD * 0.90;   // 90% inner depth
    const waterGeo = new THREE.BoxGeometry(waterWidth, waterHeight, waterDepth);
    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: 0xb8860b,          // dark amber
      transparent: true,
      opacity: 0.72,
      roughness: 0.02,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 1.33,
      attenuationColor: new THREE.Color(0x8b6914),
      attenuationDistance: 0.8,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const water = new THREE.Mesh(waterGeo, liquidMat);
    water.name = 'liquid';
    water.position.set(0, floorY + waterHeight / 2, 0); // floorY + 0.05..surfY volume
    water.renderOrder = 3;
    liquidGroup.add(water);
    parts.liquid = water;
    parts.water = water;

    // 2) Water surface (waves by vertex displacement)
    const segX = 32;
    const segZ = 32;
    const surfaceGeo = new THREE.PlaneGeometry(waterWidth, waterDepth, segX, segZ);
    {
      const sp = surfaceGeo.attributes.position;
      const baseZ = new Float32Array(sp.count);
      for (let i = 0; i < sp.count; i++) baseZ[i] = sp.getZ(i);
      surfaceGeo.userData.baseZ = baseZ;
    }
    const waterSurfaceMat = new THREE.MeshPhysicalMaterial({
      color: 0xc4943a,
      transparent: true,
      opacity: 0.85,
      roughness: 0.05,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const surface = new THREE.Mesh(surfaceGeo, waterSurfaceMat);
    surface.name = 'waterSurface';
    surface.rotation.x = -Math.PI / 2;
    surface.rotation.z = 0;
    surface.position.set(0, surfY, 0);
    surface.userData.surfY = surfY;
    surface.renderOrder = 4;
    liquidGroup.add(surface);
    waterSurface = surface;
    parts.waterSurface = surface;

    // 3) Meniscus near walls (thin perimeter ring)
    const meniscusOuterX = waterWidth / 2;
    const meniscusOuterZ = waterDepth / 2;
    const meniscusInnerX = Math.max(0.01, meniscusOuterX - 0.018);
    const meniscusInnerZ = Math.max(0.01, meniscusOuterZ - 0.018);
    const meniscusShape = new THREE.Shape();
    meniscusShape.moveTo(-meniscusOuterX, -meniscusOuterZ);
    meniscusShape.lineTo(meniscusOuterX, -meniscusOuterZ);
    meniscusShape.lineTo(meniscusOuterX, meniscusOuterZ);
    meniscusShape.lineTo(-meniscusOuterX, meniscusOuterZ);
    meniscusShape.lineTo(-meniscusOuterX, -meniscusOuterZ);
    const meniscusHole = new THREE.Path();
    meniscusHole.moveTo(-meniscusInnerX, -meniscusInnerZ);
    meniscusHole.lineTo(-meniscusInnerX, meniscusInnerZ);
    meniscusHole.lineTo(meniscusInnerX, meniscusInnerZ);
    meniscusHole.lineTo(meniscusInnerX, -meniscusInnerZ);
    meniscusHole.lineTo(-meniscusInnerX, -meniscusInnerZ);
    meniscusShape.holes.push(meniscusHole);
    const meniscusGeo = new THREE.ShapeGeometry(meniscusShape);
    const meniscusMat = new THREE.MeshPhysicalMaterial({
      color: 0x8b6914,
      transparent: true,
      opacity: 0.6,
      roughness: 0.08,
      metalness: 0.0,
      clearcoat: 0.8,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const meniscus = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscus.name = 'liquidMeniscus';
    meniscus.rotation.x = -Math.PI / 2;
    meniscus.position.set(0, surfY - 0.005, 0);
    meniscus.renderOrder = 5;
    liquidGroup.add(meniscus);
    liquidMeniscus = meniscus;
    parts.liquidMeniscus = meniscus;

    // 4) Bubbles (InstancedMesh)
    const bubbleCount = 20;
    const bubbleGeo = new THREE.SphereGeometry(1, 10, 10);
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.3,
      roughness: 0.0,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.0,
      depthWrite: false
    });
    const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
    bubbles.name = 'liquidBubbles';
    bubbles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    bubbles.renderOrder = 4;
    liquidGroup.add(bubbles);
    liquidBubbles = bubbles;
    parts.liquidBubbles = bubbles;
    liquidFX.bubbles = Array.from({ length: bubbleCount }, () => {
      const r = 0.004 + Math.random() * 0.008;
      return {
        x: (Math.random() * 2 - 1) * (waterWidth * 0.42),
        y: floorY + 0.03 + Math.random() * (waterHeight * 0.85),
        z: (Math.random() * 2 - 1) * (waterDepth * 0.42),
        r,
        vy: 0.0005 + Math.random() * 0.0015,
        vx: 0,
        vz: 0,
        phase: Math.random() * Math.PI * 2,
        wobble: 0.003 + Math.random() * 0.006
      };
    });
    liquidFX.bubblesReady = true;

    // 5) Caustic on bottom
    const causticGeo = new THREE.PlaneGeometry(waterWidth * 0.7, waterDepth * 0.7, 1, 1);
    const causticMat = new THREE.MeshBasicMaterial({
      color: 0xf5c06a,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const caustic = new THREE.Mesh(causticGeo, causticMat);
    caustic.name = 'liquidCaustic';
    caustic.rotation.x = -Math.PI / 2;
    caustic.position.set(0, floorY + 0.01, 0);
    caustic.renderOrder = 2;
    liquidGroup.add(caustic);
    liquidCaustic = caustic;
    parts.liquidCaustic = caustic;

    // 7) Inner glow light
    const innerLight = new THREE.PointLight(0xffe4b5, 0.3, 0.5);
    innerLight.position.set(0, floorY + waterHeight * 0.5, 0);
    innerLight.name = 'liquidLight';
    liquidGroup.add(innerLight);
    liquidLight = innerLight;
    parts.liquidLight = innerLight;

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

  /* -------------------- HERO WORDMARK + SCROLL INTRO -------------------- */
  function getHeroIntroProgress() {
    const hero = document.getElementById('hero');
    if (!hero) return { progress: 0, active: false, released: false, rect: null, total: 1 };
    const rect = hero.getBoundingClientRect();
    const total = Math.max(1, rect.height - (window.innerHeight || 1));
    const progress = clamp(-rect.top / total, 0, 1);
    const active = rect.top <= 0 && rect.bottom > 0;
    const released = rect.top < -total;
    return { progress, active, released, rect, total };
  }

  function introEase(t) { return easeInOutCubic(clamp(t, 0, 1)); }

  function revealIntroBlock(selector, start, end, progress, shift) {
    const el = document.querySelector(selector);
    if (!el) return;
    shift = shift == null ? 40 : shift;
    let opacity = 0, translateY = shift;
    if (progress >= end) { opacity = 1; translateY = 0; }
    else if (progress > start) {
      const local = clamp((progress - start) / (end - start || 1), 0, 1);
      const e = introEase(local);
      opacity = e;
      translateY = shift * (1 - e); // translateY shift -> 0, no hidden removal after arrival
    }
    el.style.opacity = String(clamp(opacity, 0, 1));
    el.style.transform = 'translateY(' + translateY.toFixed(3) + 'px)';
    el.classList.toggle('is-active', opacity > 0.02);
  }

  function applyHeroIntroPose(progress, mobile) {
    const p = clamp(progress, 0, 1);
    const transition = smoothstep(.1, .3, p); // scroll-driven centered -> final hero
    const scaleBase = 1.25; // perfume +15%; screen1 scale = 1.25 (was 1.1)
    const scaleFinal = .90;
    const scale = lerp(scaleBase, scaleFinal, transition);
    const rightX = worldXForScreenFrac(.74);
    const centerX = 0;

    if (mobile) {
      // 360px: perfume top + text bottom; starts centered, then settles above copy.
      target.x = 0;
      target.y = lerp(0, .42, transition); // perfume rises toward top
      target.scale = scale;
      target.camZ = 7.2;
      target.camY = lerp(.55, .35, transition);
    } else {
      // Desktop final: copy left (.hero-step), perfume right; initial perfume centered + large.
      target.x = lerp(centerX, rightX, transition); // target.x = lerp(0,worldXForScreenFrac(.74),smoothstep(.1,.3,p))
      target.y = 0;
      target.scale = scale;
      target.camZ = 5.5;
      target.camY = .12;
    }
    target.fov = 45;
    target.rotX = rotX; // user drag / touch + inertia, available immediately on load
    target.rotY = rotY; // no scroll/progress gate or forced reset for dragging
    targetExplode = 0;

    cur.x += (target.x - cur.x) * .055;
    cur.y += (target.y - cur.y) * .055;
    cur.scale += (target.scale - cur.scale) * .055;
    cur.camZ += (target.camZ - cur.camZ) * .04;
    cur.camY += (target.camY - cur.camY) * .04;
    cur.fov += (target.fov - cur.fov) * .05;
    cur.rotX += (target.rotX - cur.rotX) * .06;
    cur.rotY += (target.rotY - cur.rotY) * .06;
    for (const k in cur) { if (!isFinite(cur[k])) cur[k] = target[k]; }

    bottle.position.set(cur.x, cur.y, 0);
    bottle.scale.setScalar(cur.scale);
    bottle.rotation.set(cur.rotX, cur.rotY, 0);
    camera.position.set(0, cur.camY, cur.camZ);
    camera.fov = cur.fov; camera.lookAt(0,0,0); camera.updateProjectionMatrix();
  }

  function updateHeroIntro() {
    const info = getHeroIntroProgress();
    const progress = info.active ? info.progress : (info.released ? 1 : 0);
    const hero = document.getElementById('hero');
    const wordmark = document.getElementById('heroWordmark');

    // Hero reveal ranges are strictly scroll-driven; no timers.
    revealIntroBlock('.hero-step--tagline', .15, .25, progress, 40);
    revealIntroBlock('.hero-step--description', .25, .35, progress, 40);
    revealIntroBlock('.hero-step--actions', .35, .45, progress, 40);
    revealIntroBlock('.hero-step--meta', .45, .55, progress, 40);

    // Giant wordmark: very pale watermark behind bottle, fades further on scroll.
    let wordmarkOpacity = lerp(.15, .05, smoothstep(.1, .3, progress));
    if (!info.active && info.released) wordmarkOpacity = .05;
    if (!info.active && !info.released) wordmarkOpacity = .15;
    if (wordmark) wordmark.style.opacity = String(clamp(wordmarkOpacity, .05, .15));

    const scrollCue = document.querySelector('.scroll-cue--intro');
    if (scrollCue) {
      const cueOpacity = progress < .05 ? 1 - progress * 12 : progress < .18 ? clamp(1 - (progress - .05) / .13,0,1) : 0;
      scrollCue.style.opacity = String(clamp(cueOpacity,0,1));
    }

    if (hero) hero.classList.toggle('hero-intro-active', info.active);
  }

  function initHeroWordmark() {
    const canvas = document.getElementById('heroWordmark');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const text = 'NOCTURNE';
    const letters = text.split('');
    const reduce = prefersReduced();
    let width = 0, height = 0, dpr = 1;
    let points = [];
    let mouse = { x: -9999, y: -9999 };
    let revealRadius = 120;
    let fontSize = 96;

    function ease(t) { return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2,3)/2; }

    function buildPoints() {
      width = Math.max(320, window.innerWidth || 320);
      height = Math.max(480, window.innerHeight || 480);
      dpr = Math.min(window.devicePixelRatio || 1, reduce ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);

      let size = Math.max(42, Math.min(width / 5.4, height * .34));
      const fontFamily = '"Cormorant Garamond", Georgia, serif';
      const measure = document.createElement('canvas').getContext('2d');
      if (!measure) return;
      measure.font = size + 'px ' + fontFamily;
      const measured = measure.measureText(text).width || width * .8;
      if (measured > width * .94) size *= (width * .94) / measured;
      fontSize = size;
      revealRadius = Math.max(72, size * .45);

      const font = size + 'px ' + fontFamily;
      measure.font = font;
      const letterWidths = letters.map(l => measure.measureText(l).width || size * .5);
      const letterSpacing = size * .025;
      let totalWidth = letterWidths.reduce((a,b)=>a+b,0) + letterSpacing * (letters.length - 1);
      // Centered wordmark; full-screen sizing adjusts on mobile + desktop.
      const startX = Math.max(24, (width - totalWidth) / 2);
      const centerY = height * .48;
      const sampleStep = Math.max(3, Math.round(size * .035));
      const pad = Math.ceil(size * .12);
      const scratch = document.createElement('canvas');
      const sctx = scratch.getContext('2d', { willReadFrequently: true });
      if (!sctx) return;

      let letterOrigin = 0;
      points = [];

      for (let letterIndex = 0; letterIndex < letters.length; letterIndex++) {
        const letter = letters[letterIndex];
        const letterW = letterWidths[letterIndex] || size * .5;
        const scratchW = Math.ceil(letterW + pad * 2);
        const scratchH = Math.ceil(size * 1.35);
        scratch.width = scratchW; scratch.height = scratchH;
        sctx.clearRect(0,0,scratchW,scratchH);
        sctx.font = font; sctx.textAlign = 'left'; sctx.textBaseline = 'middle';
        sctx.fillStyle = '#000'; sctx.fillText(letter, pad, scratchH / 2);
        const img = sctx.getImageData(0,0,scratchW,scratchH).data;

        for (let sy = 0; sy < scratchH; sy += sampleStep) {
          for (let sx = 0; sx < scratchW; sx += sampleStep) {
            if (img[(sy * scratchW + sx) * 4 + 3] > 72) {
              points.push({
                x: startX + letterOrigin + sx - pad,
                y: centerY - scratchH / 2 + sy,
                letter: letterIndex,
                letterIndex,
                phase: Math.random() * Math.PI * 2
              });
            }
          }
        }
        letterOrigin += letterW + letterSpacing;
      }
    }

    function drawPoint(pt, letterIndex, scrollProgress, letterSlide) {
      const inside = Math.hypot(pt.x - mouse.x, pt.y - mouse.y) < revealRadius;
      const dotColor = inside ? '#5c4a32' : '#c4b5a0';
      const fillColor = '#5c4a32';
      const radius = inside ? 2.4 : 1.5;
      letterSlide = letterSlide || 0;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y + letterSlide, radius, 0, Math.PI * 2);
      ctx.fillStyle = inside ? fillColor : dotColor;
      ctx.fill();
    }

    function letterGroupsRender(renderedLetters, scrollProgress) {
      const letterCount = renderedLetters.length || letters.length;
      for (let letterIndex = 0; letterIndex < renderedLetters.length; letterIndex++) {
        const group = renderedLetters[letterIndex];
        // per-letter stagger + slide; screen1 remains readable at scroll0.
        const reveal = reduce ? 1 : clamp(1 - scrollProgress * 4, 0, 1);
        const letterSlide = reduce ? 0 : reveal * ((letterIndex + 1) / letterCount) * 12;
        const letterReveal = 1; // opacity remains full; scroll `reveal` controls letterSlide
        group.forEach(pt => drawPoint(pt, letterIndex, scrollProgress, letterSlide));
      }
    }

    function renderStaticOnce() {
      if (!points.length) buildPoints();
      ctx.clearRect(0,0,width,height);
      points.forEach(pt => drawPoint(pt, pt.letter || pt.letterIndex || 0, 1, 0));
    }

    function render() {
      if (!points.length) buildPoints();
      ctx.clearRect(0,0,width,height);
      const heroInfo = getHeroIntroProgress();
      const renderedLetters = letters.map(()=>[]);
      points.forEach(pt => renderedLetters[pt.letter].push(pt));
      letterGroupsRender(renderedLetters, heroInfo.progress || 0);

      if (mouse.x > -9000) {
        ctx.save(); ctx.globalCompositeOperation = 'source-over';
        const rg = ctx.createRadialGradient(mouse.x,mouse.y,0,mouse.x,mouse.y,revealRadius);
        rg.addColorStop(0,'rgba(92,74,50,.045)'); rg.addColorStop(1,'rgba(92,74,50,0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(mouse.x,mouse.y,revealRadius,0,Math.PI*2); ctx.fill(); ctx.restore();
      }
      requestAnimationFrame(render);
    }

    window.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      if (reduce) renderStaticOnce();
    });
    window.addEventListener('pointerleave', () => { mouse.x=-9999;mouse.y=-9999; if(reduce) renderStaticOnce(); });
    window.addEventListener('resize', () => { buildPoints(); if(reduce) renderStaticOnce(); });

    buildPoints();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(()=>buildPoints()).catch(()=>{});
    if (reduce) renderStaticOnce(); else requestAnimationFrame(render);
  }

  /* -------------------- Molecule scroll helix -------------------- */
  function initScrollHelix() {
    const canvas = document.getElementById('helixCanvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const section = document.getElementById('helix');
    if (!section) return;

    const reduce = prefersReduced();
    const POINT_COLOR = '#a67c52';
    const GLOW_COLOR = 'rgba(166,124,82,.10)';
    let width=0,height=0,dpr=1;
    let mouse={x:-9999,y:-9999};
    let idleSpin=0;

    function resize(){
      const rect=section.getBoundingClientRect();
      width=Math.max(1, rect.width || window.innerWidth || 320);
      height=Math.max(1, rect.height || (window.innerHeight||1)*.6 || 480);
      dpr=Math.min(window.devicePixelRatio || 1, reduce ?1.5:2);
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }

    const scatterState = new Map(); // key -> damped outward offset + velocity; returns home when influence leaves
    let activeInfluences = [];      // cursor + perfume `scroll-driven` influences for this frame
    let frameDt = .016;
    let lastRender = 0;
    const PERFUME_REACTION_RADIUS = 150; // px threshold around perfume center
    const PERFUME_MAX_PUSH = 28;         // outward impulse; closer perfume scatters harder
    const SPRING_STIFFNESS = 70;         // spring back when influence disappears
    const SPRING_DAMPING = 8;

    function scatteredPoint(rawX,rawY,key){
      key = key || 'point';
      let state = scatterState.get(key);
      if(!state){ state = { ox:0,oy:0,vx:0,vy:0 }; scatterState.set(key,state); }

      let targetOx=0, targetOy=0;
      activeInfluences.forEach(influence => {
        const homeDx=rawX-influence.x, homeDy=rawY-influence.y;
        const dist=Math.hypot(homeDx,homeDy)||1;
        if(dist < influence.radius){
          // outward unit vector; `push` scales with proximity: closer perfume scatters harder
          const push=(1-dist/influence.radius) * influence.push;
          targetOx += homeDx/dist * push;
          targetOy += homeDy/dist * push;
        }
      });

      const dt=clamp(frameDt,.001,.05);
      state.vx += ((targetOx-state.ox)*SPRING_STIFFNESS - state.vx*SPRING_DAMPING) * dt;
      state.vy += ((targetOy-state.oy)*SPRING_STIFFNESS - state.vy*SPRING_DAMPING) * dt;
      state.ox += state.vx * dt;
      state.oy += state.vy * dt;
      return { x:rawX + state.ox, y:rawY + state.oy };
    }

    function drawRawPoint(x,y,size,glow){
      ctx.save(); ctx.globalCompositeOperation='lighter';
      if(glow){
        ctx.beginPath();ctx.arc(x,y,size*3,0,Math.PI*2);ctx.fillStyle=GLOW_COLOR;ctx.fill();
      }
      // one accent color, 3-5px point threads; no white blowout.
      const pointSize=clamp(size,3,5);
      ctx.beginPath();ctx.arc(x,y,pointSize,0,Math.PI*2);ctx.fillStyle=POINT_COLOR;ctx.fill();ctx.restore();
    }

    function drawPoint(rawX,rawY,size,glow,key){
      const scattered=scatteredPoint(rawX,rawY,key);
      drawRawPoint(scattered.x,scattered.y,size,glow);
    }

    function render(){
      if(!width || !height) resize();
      ctx.clearRect(0,0,width,height);
      const rect=section.getBoundingClientRect(); const vh=window.innerHeight||1;
      const progress=clamp((vh - rect.top) / (rect.height + vh || 1),0,1);
      const canvasRect=canvas.getBoundingClientRect();
      const renderTime=performance.now();
      frameDt=lastRender ? clamp((renderTime-lastRender)/1000,.001,.05):.016;
      lastRender=renderTime;

      activeInfluences=[];
      if(mouse.x > -9000 && mouse.y > -9000){
        activeInfluences.push({ x:mouse.x, y:mouse.y, radius:90, push:18, source:'cursor' });
      }
      // Perfume proximity: perfume center relative to this canvas; scroll moves it past points.
      let perfumeRect=null;
      try { perfumeRect=getBottleScreenRect(); } catch (e) {}
      if(perfumeRect && isFinite(perfumeRect.cx) && isFinite(perfumeRect.cy)){
        activeInfluences.push({
          x: perfumeRect.cx - canvasRect.left,
          y: perfumeRect.cy - canvasRect.top,
          radius: PERFUME_REACTION_RADIUS,
          push: PERFUME_MAX_PUSH,
          source:'perfume'
        });
      }

      if(!reduce) idleSpin += .00045; // slower idle spin; rotation remains scroll-driven
      const phase=progress * Math.PI * 1.5 + idleSpin; // slower scroll-driven rotation

      // ~150 rendered points: 40% strand1 + 40% strand2 + 20% crossbars.
      const pointCount=reduce ? 75 : 150;
      const strandN=Math.round(pointCount * .4); // two point threads
      const rungN=Math.round(pointCount * .2);   // crossbars
      const top=height*.12; const bottom=height*.88; const span=bottom-top;
      const startX=width*.74; const endX=width*.18; // begin at perfume; curve left toward next text
      const curveLeft=startX-endX;
      const amp=Math.min(width*.055, 64); // local helix radius; axis curve supplies the leftward bend
      const turns=4; // two helical turns across the shorter 60vh section

      function axisX(t){ return startX - curveLeft * smoothstep(0,1,t); }
      function axisY(t){ return top + span * t; }

      function strandPoint(t,side){
        const angle=t * Math.PI * turns + phase;
        const sign=side===0 ? 1 : -1;
        const x=axisX(t) + sign * Math.sin(angle) * amp;
        const y=axisY(t);
        const depth=Math.cos(angle); const size=3 + (depth + 1); // clamped to 3-5px in drawPoint
        return {x,y,size};
      }

      // two point DNA strands + crossbars, curved left; cursor scatter + warm additive glow.
      for(let i=0;i<strandN;i++){
        const t=i/(strandN-1||1);
        const a=strandPoint(t,0); drawPoint(a.x,a.y,a.size,true,'strand0:'+i);
      }
      for(let i=0;i<strandN;i++){
        const t=i/(strandN-1||1);
        const b=strandPoint(t,1); drawPoint(b.x,b.y,b.size,true,'strand1:'+i);
      }
      for(let i=0;i<rungN;i++){
        const t=i/(rungN-1||1); const angle=t * Math.PI * turns + phase;
        const x1=axisX(t) + Math.sin(angle)*amp; const x2=axisX(t) - Math.sin(angle)*amp; const y=axisY(t);
        const x1s=scatteredPoint(x1,y,'rung'+i+':a'); const x2s=scatteredPoint(x2,y,'rung'+i+':b'); const y1s=x1s.y; const y2s=x2s.y;
        ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=GLOW_COLOR; ctx.lineWidth=.5;
        ctx.beginPath(); ctx.moveTo(x1s.x,y1s); ctx.lineTo(x2s.x,y2s); ctx.stroke(); ctx.restore();
        drawPoint((x1+x2)/2,y,4,true,'rung'+i+':mid');
      }
      if(!reduce) requestAnimationFrame(render);
    }

    function renderStaticOnce(){ render(); }

    window.addEventListener('pointermove',(e)=>{ const r=canvas.getBoundingClientRect(); mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top; if(reduce) renderStaticOnce(); });
    window.addEventListener('pointerleave',()=>{mouse.x=-9999;mouse.y=-9999;if(reduce)renderStaticOnce();});
    window.addEventListener('resize',()=>{resize();if(reduce)renderStaticOnce();});
    window.addEventListener('scroll',()=>{if(reduce)renderStaticOnce();},{passive:true});
    resize();
    if(reduce) renderStaticOnce(); else requestAnimationFrame(render);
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
    if (!liquid || !bottle) return;

    const sdt = Math.max(1 / 120, Math.min(dt || 0.016, 1 / 30));

    if (prefersReduced()) {
      liquid.rotation.x = 0; liquid.rotation.z = 0;
      liquidFX.tiltX = 0; liquidFX.tiltZ = 0; liquidFX.vX = 0; liquidFX.vZ = 0; liquidFX.amp = 0;
      if (waterSurface) {
        waterSurface.rotation.x = -Math.PI / 2; waterSurface.rotation.z = 0;
        const g = waterSurface.geometry; const pos = g.attributes.position; const baseZ = g.userData.baseZ;
        if (baseZ) { for (let i=0;i<pos.count;i++) pos.setZ(i, baseZ[i]); pos.needsUpdate = true; g.computeVertexNormals(); }
      }
      if (liquidMeniscus) { liquidMeniscus.rotation.x = -Math.PI / 2; liquidMeniscus.rotation.z = 0; liquidMeniscus.position.y = (waterSurface && waterSurface.userData.surfY || 0) - 0.005; }
      if (liquidCaustic && liquidCaustic.material) liquidCaustic.material.opacity = 0.12;
      if (liquidBubbles && liquidFX.bubbles) {
        const dummy = updateLiquid._dummy || (updateLiquid._dummy = new THREE.Object3D());
        liquidFX.bubbles.forEach((b, i) => { dummy.position.set(b.x, b.y, b.z); dummy.scale.setScalar(b.r); dummy.updateMatrix(); liquidBubbles.setMatrixAt(i, dummy.matrix); });
        liquidBubbles.instanceMatrix.needsUpdate = true;
      }
      return;
    }

    if (liquidFX.px === null) { liquidFX.px = cur.x; liquidFX.py = cur.y; liquidFX.pry = cur.rotY; }
    const vx = (cur.x - liquidFX.px) / sdt;
    const vy = (cur.y - liquidFX.py) / sdt;
    const vz = 0;
    const wz = (cur.rotY - liquidFX.pry) / sdt;
    liquidFX.px = cur.x; liquidFX.py = cur.y; liquidFX.pry = cur.rotY;

    const prevScrollP = typeof liquidFX.pscroll === 'number' ? liquidFX.pscroll : scrollP;
    const scrollDelta = Math.abs(scrollP - prevScrollP); liquidFX.pscroll = scrollP;
    const userShake = dragging || Math.abs(velX) > 0.0004 || Math.abs(velY) > 0.0004 || scrollDelta > 0.001;
    const motion = Math.abs(vx) + Math.abs(vy) + Math.abs(vz) + Math.abs(wz) * 0.15;
    const activeShake = (motion > 0.05 && userShake) || (scrollDelta > 0.0015);

    // Spring/damper tilt (more visible slosh)
    const maxTiltZ = 0.06;
    const maxTiltX = 0.04;
    const tTiltZ = clamp(vx * 0.012 + wz * 0.03, -maxTiltZ, maxTiltZ);
    const tTiltX = clamp(-vy * 0.0035 + (Math.abs(velX) * 0.6), -maxTiltX, maxTiltX);
    const stiff = 50;
    const damp = 6.0;
    liquidFX.vX += (tTiltZ - liquidFX.tiltZ) * stiff * sdt - liquidFX.vX * damp * sdt;
    liquidFX.vZ += (tTiltX - liquidFX.tiltX) * stiff * sdt - liquidFX.vZ * damp * sdt;
    liquidFX.tiltZ = clamp(liquidFX.tiltZ + liquidFX.vX * sdt, -maxTiltZ, maxTiltZ);
    liquidFX.tiltX = clamp(liquidFX.tiltX + liquidFX.vZ * sdt, -maxTiltX, maxTiltX);

    liquid.rotation.z = liquidFX.tiltZ;
    liquid.rotation.x = liquidFX.tiltX;

    const surfYLocal = (waterSurface && typeof waterSurface.userData.surfY === 'number') ? waterSurface.userData.surfY : (liquid.position.y + (liquid.geometry.parameters.height / 2));

    // Surface follows tilt; waves are vertex displacement
    if (waterSurface) {
      const baseSurfaceX = -Math.PI / 2;
      waterSurface.rotation.x = baseSurfaceX + liquidFX.tiltX;
      waterSurface.rotation.z = liquidFX.tiltZ;
      waterSurface.position.y = surfYLocal;
    }
    if (liquidMeniscus) {
      liquidMeniscus.rotation.x = -Math.PI / 2 + liquidFX.tiltX;
      liquidMeniscus.rotation.z = liquidFX.tiltZ;
      liquidMeniscus.position.y = surfYLocal - 0.005;
    }

    // Wave amplitude: gentle idle waves, stronger on shake
    const baseAmp = 0.0045;
    const excite = activeShake ? clamp(baseAmp + motion * 0.0012 + scrollDelta * 0.8, 0.006, 0.015) : baseAmp;
    liquidFX.amp += (excite - liquidFX.amp) * (activeShake ? 0.16 : 0.04);
    liquidFX.phase += sdt * (activeShake ? 2.8 : 2.0);
    if (!activeShake && liquidFX.amp < 0.0032) liquidFX.amp += (baseAmp - liquidFX.amp) * 0.02;
    liquidFX.amp = clamp(liquidFX.amp, 0.003, 0.015);

    if (waterSurface) {
      const g = waterSurface.geometry;
      const pos = g.attributes.position;
      const baseZ = g.userData.baseZ;
      if (baseZ) {
        const a = liquidFX.amp;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i);
          // Requested wave pattern (sin/cos) with subtle layered detail
          const w = a * (Math.sin(x * 12 + liquidFX.phase * 2.0) * 0.65 + Math.cos(y * 10 - liquidFX.phase * 1.5) * 0.55)
                  + a * 0.18 * Math.sin((x + y) * 8.0 + liquidFX.phase * 1.2);
          pos.setZ(i, baseZ[i] + w);
        }
        pos.needsUpdate = true;
        g.computeVertexNormals();
      }
    }

    // Keep bubble/caustic layers aligned with slosh tilt
    if (liquidBubbles) { liquidBubbles.rotation.x = liquidFX.tiltX; liquidBubbles.rotation.z = liquidFX.tiltZ; }
    if (liquidCaustic) { liquidCaustic.rotation.x = -Math.PI / 2 + liquidFX.tiltX; liquidCaustic.rotation.z = liquidFX.tiltZ; }

    // Bubbles rise + wobble; shake adds horizontal impulse
    if (liquidBubbles && liquidFX.bubbles && liquidFX.bubbles.length) {
      const dummy = updateLiquid._dummy || (updateLiquid._dummy = new THREE.Object3D());
      const minX = - (liquid.geometry.parameters.width / 2) + 0.03;
      const maxX =   (liquid.geometry.parameters.width / 2) - 0.03;
      const minZ = - (liquid.geometry.parameters.depth / 2) + 0.03;
      const maxZ =   (liquid.geometry.parameters.depth / 2) - 0.03;
      const minY = liquid.position.y - (liquid.geometry.parameters.height / 2) + 0.03;
      const maxY = surfYLocal - 0.02;
      const impulse = activeShake ? clamp(motion * 0.0012, 0, 0.012) : 0;

      for (let i = 0; i < liquidFX.bubbles.length; i++) {
        const b = liquidFX.bubbles[i];
        // gentle wobble
        b.x += Math.sin(liquidFX.phase * 1.3 + b.phase) * b.wobble * sdt * 8;
        b.z += Math.cos(liquidFX.phase * 1.1 + b.phase) * b.wobble * sdt * 8;
        // rise
        b.y += b.vy * (60 * sdt);

        // shake impulse opposite to motion/tilt
        if (impulse > 0) {
          b.vx += (-Math.sign(vx || liquidFX.tiltZ || 0.0001) * impulse + (Math.random() - 0.5) * impulse * 0.3);
          b.vz += ((Math.random() - 0.5) * impulse * 0.5);
        }
        b.vx *= 0.92;
        b.vz *= 0.92;
        b.x += b.vx;
        b.z += b.vz;
        b.x = clamp(b.x, minX, maxX);
        b.z = clamp(b.z, minZ, maxZ);

        let scale = b.r;
        if (b.y >= maxY) {
          // disappear and respawn at bottom
          scale = 0;
          b.y = minY + Math.random() * 0.05;
          b.x = (Math.random() * 2 - 1) * ((liquid.geometry.parameters.width * 0.42));
          b.z = (Math.random() * 2 - 1) * ((liquid.geometry.parameters.depth * 0.42));
          b.vx = 0; b.vz = 0;
          b.vy = 0.0005 + Math.random() * 0.0015;
          b.phase = Math.random() * Math.PI * 2;
        }

        dummy.position.set(b.x, b.y, b.z);
        dummy.scale.setScalar(scale);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        liquidBubbles.setMatrixAt(i, dummy.matrix);
      }
      liquidBubbles.instanceMatrix.needsUpdate = true;
      if (liquidBubbles.material) liquidBubbles.material.opacity = 0.28 + Math.min(0.08, liquidFX.amp * 3.0);
    }

    // Caustic shimmer on bottom
    if (liquidCaustic && liquidCaustic.material) {
      const pulse = 0.15 + Math.sin(liquidFX.phase * 1.8) * 0.04 + liquidFX.amp * 1.2;
      liquidCaustic.material.opacity = clamp(pulse, 0.1, 0.2);
      liquidCaustic.position.x = Math.sin(liquidFX.phase * 0.6) * 0.01;
      liquidCaustic.position.z = Math.cos(liquidFX.phase * 0.5) * 0.008;
    }

    // Inner liquid glow subtle response
    if (liquidLight) {
      liquidLight.intensity = 0.26 + clamp(liquidFX.amp * 6, 0, 0.12);
    }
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
    const xOrder = mobile ? safeWorldXForScreenFrac(0.76, 0.55) : safeWorldXForScreenFrac(0.76, 0.55);  // order: stump on the right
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

    updateHeroIntro();
    const heroIntro = getHeroIntroProgress();
    if (heroIntro.active) { applyHeroIntroPose(heroIntro.progress, mobile); return; }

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

    // Apply (single place) - use guard functions for safe assignment
    const _orderW = (phaseInfo.weights && phaseInfo.weights.order) || 0;
    const _orderActive = _orderW > 0.25;
    if(!_orderActive){
      setFin(bottle, cur.x, cur.y, 0);
      scaleFin(bottle, cur.scale);
      bottle.rotation.set( isFin(cur.rotX) ? cur.rotX : 0, isFin(cur.rotY) ? cur.rotY : 0, 0 );
    } else {
      // let updateOrderScene control x/y/z-tilt; still apply scale/rotation base smoothly
      scaleFin(bottle, cur.scale);
      bottle.rotation.x = isFin(cur.rotX) ? cur.rotX : 0;
      bottle.rotation.y = isFin(cur.rotY) ? cur.rotY : 0;
      // z handled by drop
      if(isFin(cur.x)&&isFin(bottle.position.x)) bottle.position.x += (cur.x - bottle.position.x)*0.08;
      // y handled by drop
    }

    camera.position.set(0, cur.camY, cur.camZ);
    camera.fov = cur.fov;
    camera.lookAt(mobile ? 0 : 0, 0, 0);
    camera.updateProjectionMatrix();

    // Disassembly visual (local only)
    applyExplode(explodeVisual);

    // XY-only clamp (does NOT touch scale/camZ/target) + sync cur so no fight
    if(!_orderActive){
      clampBottleXYOnly(zone);
      cur.x = bottle.position.x;
      cur.y = bottle.position.y;
    }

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

  // Get current smooth scroll position (used by init and order scene)
  function getScrollP(){ return smoothP; }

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
    updateOrderScene(dt);
    renderer.render(scene, camera);
  }

  // Buttons
  if (btnSpray) btnSpray.addEventListener('click', () => { triggerSpray(); });
  if (btnSpray2) btnSpray2.addEventListener('click', () => { triggerSpray(); });

  // Expose for quick manual checks / capture tooling
  window.NOCTURNE = {
    triggerSpray,
    getScrollP: () => smoothP,
    setPose(pose = {}) {
      if (typeof pose.rotY === 'number') { rotY = pose.rotY; velY = 0; }
      if (typeof pose.rotX === 'number') { rotX = pose.rotX; velX = 0; }
      if (typeof pose.scrollP === 'number') { scrollP = clamp(pose.scrollP, 0, 1); smoothP = scrollP; targetExplode = 0; currentExplode = 0; }
      applyLayout();
      if (bottle && camera) {
        if (typeof pose.x === 'number') { bottle.position.x = pose.x; target.x = pose.x; cur.x = pose.x; }
        if (typeof pose.y === 'number') { bottle.position.y = pose.y; target.y = pose.y; cur.y = pose.y; }
        if (typeof pose.scale === 'number') { bottle.scale.setScalar(pose.scale); target.scale = pose.scale; cur.scale = pose.scale; }
        if (typeof pose.camZ === 'number') { camera.position.z = pose.camZ; target.camZ = pose.camZ; cur.camZ = pose.camZ; }
        if (typeof pose.camY === 'number') { camera.position.y = pose.camY; target.camY = pose.camY; cur.camY = pose.camY; }
        if (typeof pose.fov === 'number') { camera.fov = pose.fov; target.fov = pose.fov; cur.fov = pose.fov; camera.updateProjectionMatrix(); }
      }
      if (renderer && scene && camera) renderer.render(scene, camera);
    },
    setScene(mode = 'default') {
      const presets = {
        default: { rotY: 0.45, rotX: 0.08, scrollP: 0 },
        macro: { rotY: 0.85, rotX: 0.18, scrollP: 0 },    // close hero angle for liquid/glass crop
        angle: { rotY: 1.05, rotX: 0.06, scrollP: 0 },    // 3/4 bottle with warm side light
        texture: { rotY: 0.25, rotX: 0.30, scrollP: 0 },  // angled view emphasizing amber liquid
        silhouette: { rotY: -0.65, rotX: -0.02, scrollP: 0 }
      };
      this.setPose(presets[mode] || presets.default);
      return mode;
    },
    snapshot() {
      if (!renderer) return null;
      applyLayout();
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    }
  };

  // Init
  initHeroWordmark();
  init();
  initScrollHelix();
  initSectionNav();
  initHelixParallax();
})();


