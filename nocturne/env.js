(function () {
  var V = 'env2';
  if (window.__noctEnv === V) return;
  window.__noctEnv = V;
  function boot() {
    var N = window.NOCTURNE;
    if (!N || !N.scene || !N.camera || !N.bottle) { setTimeout(boot, 120); return; }
    var THREE = N.THREE, scene = N.scene, camera = N.camera, bottle = N.bottle, renderer = N.renderer;
    var reduce = N.prefersReduced();
    var lite = window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
    N.envActive = true;
    // ВЫЧИСТИТЬ чужую сцену: оставить только флакон и spray-частицы
    scene.children.slice().forEach(function (o) {
      if (o === bottle) return;
      if (o.isPoints && o.userData && o.userData.type === 'spray') return;
      scene.remove(o);
    });
    var BG = 0x120e0b, FG = 0x15100c;
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.FogExp2(FG, 0.06);
    renderer.toneMappingExposure = 0.95;
    function face(c1, c2, sx, sy) { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); var rg = g.createRadialGradient(64 * sx, 64 * sy, 2, 64 * sx, 64 * sy, 30); rg.addColorStop(0, 'rgba(255,214,160,.45)'); rg.addColorStop(1, 'rgba(255,214,160,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return c; }
    var cube = new THREE.CubeTexture([face('#3a2c1c', '#0d0a08', .3, .3), face('#4a3a24', '#0b0908', .7, .3), face('#5a4630', '#241c14', .5, .8), face('#140f0b', '#050403', .5, .2), face('#35291c', '#0a0908', .35, .35), face('#1a1510', '#050403', .6, .35)]);
    cube.needsUpdate = true; scene.environment = cube;
    scene.add(new THREE.AmbientLight(0x2a2118, 0.5));
    var key = new THREE.DirectionalLight(0xffd9a0, 1.5); key.position.set(4, 6, 5);
    if (!lite) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -7; key.shadow.camera.right = 7; key.shadow.camera.top = 7; key.shadow.camera.bottom = -7; key.shadow.bias = -0.0005; }
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xff9d3c, 0.85); rim.position.set(-5, 3, -4); scene.add(rim);
    var fill = new THREE.DirectionalLight(0x6a7a8a, 0.22); fill.position.set(-3, 1, 5); scene.add(fill);
    var berryLight = new THREE.PointLight(0xe0a43c, 0.8, 8); berryLight.position.set(2.4, 1.2, -3.0); scene.add(berryLight);
    function noiseTex(base, spots, n) { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (var i = 0; i < n; i++) { g.fillStyle = spots[i % spots.length]; g.globalAlpha = .1 + Math.random() * .2; g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 6, 2 + Math.random() * 6); } g.globalAlpha = 1; var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; }
    var groundTex = noiseTex('#1c1610', ['#141008', '#241c12', '#2e2416'], 1100); groundTex.repeat.set(7, 7);
    var barkTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#4a3220'; g.fillRect(0, 0, 256, 256); for (var i = 0; i < 190; i++) { g.strokeStyle = Math.random() < .55 ? 'rgba(24,14,6,.6)' : 'rgba(122,90,58,.4)'; g.lineWidth = 1 + Math.random() * 3; var x = Math.random() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() - .5) * 26, 256); g.stroke(); } var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; return t; })();
    var cutTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#8a6a45'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c9a878'; g.beginPath(); g.arc(128, 128, 124, 0, 6.283); g.fill(); g.fillStyle = '#8a6a45'; g.beginPath(); g.arc(128, 128, 112, 0, 6.283); g.fill(); for (var r = 8; r < 110; r += 7) { g.strokeStyle = (r % 14 < 7) ? '#5d3f28' : '#7a5a3a'; g.lineWidth = 1.6; g.beginPath(); g.arc(128 + (Math.random() - .5) * 3, 128 + (Math.random() - .5) * 3, r + (Math.random() - .5) * 2, 0, 6.283); g.stroke(); } g.strokeStyle = '#4a321f'; g.lineWidth = 2; for (var k = 0; k < 4; k++) { var a = Math.random() * 6.283; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } var t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t; })();
    var ground = new THREE.Mesh(new THREE.CircleGeometry(20, 48), new THREE.MeshStandardMaterial({ map: groundTex, color: 0xffffff, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.975; ground.receiveShadow = true; scene.add(ground);
    var bgTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); var gr = g.createRadialGradient(150, 80, 10, 128, 128, 190); gr.addColorStop(0, '#33261a'); gr.addColorStop(.5, '#1e1710'); gr.addColorStop(1, '#120e0b'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
    var backdrop = new THREE.Mesh(new THREE.PlaneGeometry(46, 22), new THREE.MeshBasicMaterial({ map: bgTex, fog: false }));
    backdrop.position.set(0, 4, -12); scene.add(backdrop);
    // ПЕНЬ как прежде: коричневая кора + кольца + корни
    var stump = new THREE.Group(); stump.name = 'envStump';
    var barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: .07, color: 0x8a6a45, roughness: .95 });
    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(.62, .82, .62, 32, 4), barkMat);
    trunk.position.y = .31; trunk.castShadow = true; trunk.receiveShadow = true; stump.add(trunk);
    var top = new THREE.Mesh(new THREE.CircleGeometry(.62, 32), new THREE.MeshStandardMaterial({ map: cutTex, color: 0xffffff, roughness: .85 }));
    top.rotation.x = -Math.PI / 2; top.position.y = .621; top.receiveShadow = true; stump.add(top);
    for (var i = 0; i < 5; i++) { var a = i / 5 * 6.283; var root = new THREE.Mesh(new THREE.CylinderGeometry(.11, .05, .55, 8), barkMat); root.position.set(Math.cos(a) * .74, .05, Math.sin(a) * .74); root.rotation.z = Math.cos(a) * 1.15; root.rotation.x = Math.sin(a) * 1.15; root.castShadow = true; stump.add(root); }
    stump.position.set(1.9, -0.975, -2.6); scene.add(stump);
    var stumpTopY = -0.975 + .62;
    // ЛЕС: тёмные стволы + ветки с ЯНТАРНЫМИ колосками
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x241c14, roughness: 1 });
    var branchMat = new THREE.MeshStandardMaterial({ color: 0x3a2c1c, roughness: .9 });
    var berryMat = new THREE.MeshStandardMaterial({ color: 0xc98a2e, roughness: .35, emissive: 0x5a3608, emissiveIntensity: .55 });
    var berryMat2 = new THREE.MeshStandardMaterial({ color: 0xe0a43c, roughness: .3, emissive: 0x6a4008, emissiveIntensity: .6 });
    var sway = [];
    function berryCluster(parent, p, n) { var cl = new THREE.Group(); for (var k = 0; k < n; k++) { var b = new THREE.Mesh(new THREE.SphereGeometry(.04 + Math.random() * .035, 10, 8), Math.random() < .5 ? berryMat : berryMat2); b.position.set((Math.random() - .5) * .2, (Math.random() - .5) * .22, (Math.random() - .5) * .2); b.castShadow = true; cl.add(b); } cl.position.copy(p); parent.add(cl); }
    function tree(px, pz, h, lean) {
      var g = new THREE.Group();
      var pts = []; for (var i = 0; i <= 6; i++) { var t = i / 6; pts.push(new THREE.Vector3(Math.sin(t * 1.8) * lean, t * h, Math.cos(t * 1.3) * lean * .6)); }
      var curve = new THREE.CatmullRomCurve3(pts);
      var trunkM = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, .07 + Math.random() * .05, 7), woodMat); trunkM.castShadow = true; g.add(trunkM);
      for (var b = 0; b < 3; b++) { var tt = .45 + Math.random() * .5; var p = curve.getPoint(tt); var dir = new THREE.Vector3((Math.random() - .5) * 1.6, .5 + Math.random() * .6, (Math.random() - .5) * 1.2); var bp = [p.clone(), p.clone().add(dir.clone().multiplyScalar(.5)), p.clone().add(dir)]; var bc = new THREE.CatmullRomCurve3(bp); var bm = new THREE.Mesh(new THREE.TubeGeometry(bc, 12, .022, 6), branchMat); bm.castShadow = true; g.add(bm); berryCluster(g, bp[2], 5 + Math.floor(Math.random() * 5)); berryCluster(g, bp[1], 3 + Math.floor(Math.random() * 3)); }
      g.position.set(px, -0.975, pz); g.rotation.y = Math.random() * 6.28;
      scene.add(g); sway.push({ g: g, base: g.rotation.z, ph: Math.random() * 6.28 });
    }
    tree(-3.4, -4.6, 4.4, .3); tree(-1.6, -6.2, 5.2, .2); tree(0.6, -7.0, 5.6, .25); tree(2.9, -5.0, 4.8, .3); tree(4.4, -6.6, 5.4, .2); tree(-5.2, -6.0, 5.0, .25);
    // передние колоски-ветки (как прежде, янтарные)
    function spike(px, py, pz, ry, len) {
      var g = new THREE.Group(); var pts = [];
      for (var i = 0; i <= 6; i++) { var t = i / 6; pts.push(new THREE.Vector3(Math.sin(t * 2.2) * .3 * t, t * len, Math.cos(t * 1.7) * .18 * t)); }
      var curve = new THREE.CatmullRomCurve3(pts);
      var tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .02, 6), branchMat); tube.castShadow = true; g.add(tube);
      for (var b = 0; b < 6; b++) { var tt = .3 + b * .12; berryCluster(g, curve.getPoint(tt), 4 + Math.floor(Math.random() * 4)); }
      g.position.set(px, py, pz); g.rotation.y = ry; g.rotation.z = (Math.random() - .5) * .4;
      scene.add(g); sway.push({ g: g, base: g.rotation.z, ph: Math.random() * 6.28 });
    }
    spike(2.5, -0.1, -3.2, -.6, 2.4); spike(3.2, -0.3, -3.9, .4, 2.8); spike(-2.3, 0.4, -3.6, .9, 2.2); spike(-1.2, 0.9, -4.4, -.3, 2.0);
    // ящики тёплые деревянные
    var crateTex = noiseTex('#4a3826', ['#3a2c1c', '#5a4630', '#2e2416'], 600);
    var crateMat = new THREE.MeshStandardMaterial({ map: crateTex, color: 0x9a7a52, roughness: .9 });
    var crate = new THREE.Mesh(new THREE.BoxGeometry(1.5, .9, 1.0), crateMat);
    crate.position.set(-2.6, -0.975 + .45, -3.6); crate.rotation.y = .4; crate.castShadow = true; crate.receiveShadow = true; scene.add(crate);
    var crate2 = crate.clone(); crate2.scale.setScalar(.7); crate2.position.set(-1.7, -0.975 + .32, -4.2); crate2.rotation.y = -.3; scene.add(crate2);
    // дым
    var smokeTex = (function () { var c = document.createElement('canvas'); c.width = 256; c.height = 512; var g = c.getContext('2d'); g.clearRect(0, 0, 256, 512); for (var i = 0; i < 26; i++) { g.strokeStyle = 'rgba(232,214,186,' + (0.05 + Math.random() * 0.10) + ')'; g.lineWidth = 6 + Math.random() * 22; g.beginPath(); var x = 128 + (Math.random() - .5) * 60, y = 500; g.moveTo(x, y); for (var s = 0; s < 5; s++) { y -= 90; x += (Math.random() - .5) * 90; g.quadraticCurveTo(x + (Math.random() - .5) * 60, y + 45, x, y); } g.stroke(); } return new THREE.CanvasTexture(c); })();
    var smokeGroup = new THREE.Group(); scene.add(smokeGroup);
    var ribbons = []; var nR = lite ? 2 : 4;
    for (var r = 0; r < nR; r++) { var m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide })); m.position.set((Math.random() - .5) * .8, (Math.random() - .5) * .4, (Math.random() - .5) * .6); m.rotation.y = Math.random() * 6.28; m.renderOrder = 5; smokeGroup.add(m); ribbons.push({ m: m, sp: .12 + Math.random() * .2, ph: Math.random() * 6.28, base: m.rotation.y }); }
    var dustN = lite ? 24 : 70;
    var dGeo = new THREE.BufferGeometry(); var dPos = new Float32Array(dustN * 3); var dSeed = [];
    for (var d = 0; d < dustN; d++) { dPos[d * 3] = (Math.random() - .5) * 10; dPos[d * 3 + 1] = Math.random() * 4 - 0.8; dPos[d * 3 + 2] = (Math.random() - .5) * 8 - 1; dSeed.push(Math.random() * 6.28); }
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    var dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: 0xe8d6ba, size: .02, transparent: true, opacity: .3, depthWrite: false }));
    scene.add(dust);
    var rayTex = (function () { var c = document.createElement('canvas'); c.width = 64; c.height = 256; var g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,214,160,.35)'); gr.addColorStop(1, 'rgba(255,214,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c); })();
    var rays = [];
    for (var q = 0; q < (lite ? 1 : 2); q++) { var ray = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 7), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); ray.position.set(2.5 + q * 1.2, 2.6, -3.0 - q); ray.rotation.z = -.5; ray.rotation.y = .3; scene.add(ray); rays.push(ray); }
    bottle.traverse(function (o) { if (o.isMesh) o.castShadow = !lite && o.name !== 'glass' && o.name !== 'label'; });
    // КАМЕРА/ФЛАКОН: хиро ПО ЦЕНТРУ
    var A = {
      hero: { cam: [0, 0.15, 7.6], look: [0, 0, 0], bot: [0, 0.05, 0.2], s: 1.0 },
      anatomy: { cam: [3.4, 0.9, 6.2], look: [0.2, 0.1, -0.6], bot: [0.75, 0.15, 0], s: 0.85 },
      spray: { cam: [-2.6, 0.5, 6.6], look: [0, 0.1, -0.4], bot: [0.95, 0.05, 0.1], s: 0.95 },
      notes: { cam: [-3.6, 1.2, 5.6], look: [-0.4, 0, -1.2], bot: [-0.95, 0, 0.1], s: 0.85 },
      details: { cam: [2.2, 1.6, 5.8], look: [0.4, 0.2, -1.4], bot: [0.6, 0.15, 0], s: 0.85 },
      order: { cam: [2.8, 0.55, 0.9], look: [1.9, stumpTopY + 0.45, -2.6], bot: [1.9, stumpTopY + 0.05, -2.6], s: 0.9 }
    };
    var ids = ['hero', 'anatomy', 'spray', 'notes', 'details', 'order'];
    function weights() { var vh = Math.max(1, innerHeight); var w = {}, tot = 0; ids.forEach(function (id) { var el = document.getElementById(id); if (!el) return; var r = el.getBoundingClientRect(); var ov = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (ov <= 0) return; var v = Math.min(1, ov / vh); w[id] = v; tot += v; }); if (tot <= 0) return { hero: 1 }; for (var k in w) w[k] /= tot; return w; }
    var camP = new THREE.Vector3(0, 0.15, 7.6), camL = new THREE.Vector3(0, 0, 0), botP = new THREE.Vector3(0, 0.05, 0.2), botS = 1;
    var land = { y: stumpTopY + 1.2, vy: 0, contact: false, revealed: false };
    var mx = 0;
    window.addEventListener('pointermove', function (e) { mx = (e.clientX / innerWidth - .5) * 2; }, { passive: true });
    var orderEl = document.getElementById('order');
    N.envPose = function () {
      scene.background.setHex(BG); scene.fog.color.setHex(FG); scene.fog.density = 0.06; renderer.toneMappingExposure = 0.95;
      var w = weights(), t = performance.now();
      var tc = [0, 0, 0], tl = [0, 0, 0], tb = [0, 0, 0], ts = 0;
      for (var id in w) { var a = A[id]; var g = w[id]; tc[0] += a.cam[0] * g; tc[1] += a.cam[1] * g; tc[2] += a.cam[2] * g; tl[0] += a.look[0] * g; tl[1] += a.look[1] * g; tl[2] += a.look[2] * g; tb[0] += a.bot[0] * g; tb[1] += a.bot[1] * g; tb[2] += a.bot[2] * g; ts += a.s * g; }
      var mob = innerWidth < 768;
      if (mob) { tb[0] *= 0.35; tb[1] += 0.5; ts *= 0.62; tc[2] += 1.4; }
      var drift = reduce ? 0 : Math.sin(t * 0.0003) * 0.06;
      camP.lerp(new THREE.Vector3(tc[0] + mx * 0.18 + drift, tc[1] + drift * 0.5, tc[2]), 0.06);
      camL.lerp(new THREE.Vector3(tl[0], tl[1], tl[2]), 0.06);
      camera.position.copy(camP); camera.lookAt(camL); camera.fov = 45; camera.updateProjectionMatrix();
      var ow = w.order || 0;
      var bob = reduce ? 0 : Math.sin(t * 0.0016) * (ow > 0.35 ? 0.008 : 0.02);
      if (ow > 0.35) {
        var target = stumpTopY + 0.05;
        var disp = land.y - target, acc = -60 * disp - 7 * land.vy;
        land.vy += acc * (1 / 60); land.y += land.vy * (1 / 60);
        if (!land.contact && Math.abs(disp) < 0.02) land.contact = true;
        if (land.contact && !land.revealed && Math.abs(land.vy) < 0.05) { land.revealed = true; if (orderEl) orderEl.classList.add('order-revealed'); }
        tb[0] = 1.9; tb[1] = land.y; tb[2] = -2.6;
      } else { land.contact = false; land.revealed = false; land.y = tb[1] + 0.6; if (orderEl) orderEl.classList.remove('order-revealed'); }
      botP.lerp(new THREE.Vector3(tb[0], tb[1] + bob, tb[2]), 0.08);
      botS += (ts - botS) * 0.06;
      bottle.position.copy(botP); bottle.scale.setScalar(botS);
      var rot = N.getRot();
      bottle.rotation.set(rot.x, rot.y, ow > 0.35 && !land.contact ? 0.04 : 0);
      N.cur.x = botP.x; N.cur.y = botP.y; N.cur.rotY = rot.y;
      var an = document.getElementById('anatomy'); var ap = 0, inA = false;
      if (an) { var r = an.getBoundingClientRect(); var tot = Math.max(1, r.height - innerHeight); ap = Math.max(0, Math.min(1, -r.top / tot)); inA = r.bottom > 0 && r.top < innerHeight && ap > 0.001 && ap < 0.999; }
      N.setExplode(inA ? ap : 0);
      N.applyExplode(N.getExplode());
      N.updateCallouts(ap);
      var cnt = document.getElementById('anatomyCount'); if (cnt) cnt.textContent = ap > 0.75 ? '08' : String(Math.floor(ap * 8)).padStart(2, '0');
      smokeGroup.position.lerp(bottle.position, 0.08);
      var v = new THREE.Vector3(); bottle.getWorldPosition(v); v.project(camera);
      document.documentElement.style.setProperty('--bottle-x', ((v.x * .5 + .5) * innerWidth).toFixed(1) + 'px');
    };
    N.envTick = function (dt) {
      var t = performance.now() * 0.001;
      ribbons.forEach(function (r) { r.m.rotation.y = r.base + t * r.sp; r.m.material.opacity = .38 + Math.sin(t * .7 + r.ph) * .14; r.m.position.y = Math.sin(t * .5 + r.ph) * .12; });
      sway.forEach(function (s) { s.g.rotation.z = s.base + (reduce ? 0 : Math.sin(t * .4 + s.ph) * .03); });
      if (!reduce) { var p = dust.geometry.attributes.position; for (var i = 0; i < dustN; i++) { p.array[i * 3 + 1] += Math.sin(t * .3 + dSeed[i]) * .0006; p.array[i * 3] += Math.cos(t * .2 + dSeed[i]) * .0008; } p.needsUpdate = true; }
      rays.forEach(function (r, i) { r.material.opacity = .12 + Math.sin(t * .5 + i) * .05; });
      berryLight.intensity = .7 + Math.sin(t * .8) * .15;
    };
    var st = document.createElement('style');
    st.textContent = 'body{background:#120e0b !important;color:#e8dcc4 !important;}'
      + 'h1,h2,h3,h4,h5,p,li,span,em,strong,label,.section-number,.callout,.note-group,.detail{color:#e8dcc4 !important;}'
      + 'a,.btn,button{color:#d9a441 !important;}'
      + '.site-header,header{background:rgba(18,14,11,.8) !important;backdrop-filter:blur(10px);border-bottom:1px solid rgba(217,164,65,.18) !important;}'
      + 'section{background:transparent !important;}'
      + '.note-group,.detail,#orderForm{background:rgba(28,22,16,.72) !important;border:1px solid rgba(217,164,65,.22) !important;}'
      + 'input,textarea{background:rgba(18,14,11,.65) !important;color:#e8dcc4 !important;border:1px solid rgba(217,164,65,.35) !important;}'
      + '::placeholder{color:rgba(232,220,196,.45) !important;}'
      + 'html{scrollbar-color:#a67c52 #1a1512;scrollbar-width:thin;}'
      + '::-webkit-scrollbar{width:10px;}::-webkit-scrollbar-track{background:#1a1512;}::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #1a1512;}::-webkit-scrollbar-thumb:hover{background:#d9a441;}'
      + '::selection{background:rgba(217,164,65,.35);}'
      + '#orderForm .form-status{color:#e8dcc4 !important;}';
    document.head.appendChild(st);
    console.info('[env] ' + V + ' lite=' + lite + ' children=' + scene.children.length);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
