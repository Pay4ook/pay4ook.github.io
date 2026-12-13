(function () {
  var V = 'env3';
  if (window.__noctEnv === V) return;
  window.__noctEnv = V;
  function boot() {
    var N = window.NOCTURNE;
    if (!N || !N.scene || !N.camera || !N.bottle) { setTimeout(boot, 120); return; }
    var THREE = N.THREE, scene = N.scene, camera = N.camera, bottle = N.bottle, renderer = N.renderer;
    var reduce = N.prefersReduced();
    var lite = window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
    N.envActive = true;
    scene.children.slice().forEach(function (o) {
      if (o === bottle) return;
      if (o.isPoints && o.userData && o.userData.type === 'spray') return;
      scene.remove(o);
    });
    var BG = 0x0d0a08, FG = 0x120d0a;
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.FogExp2(FG, 0.10);
    renderer.toneMappingExposure = 0.85;
    function ct(c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
    function face(c1, c2, sx, sy) { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); var rg = g.createRadialGradient(64 * sx, 64 * sy, 2, 64 * sx, 64 * sy, 30); rg.addColorStop(0, 'rgba(255,204,140,.4)'); rg.addColorStop(1, 'rgba(255,204,140,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return c; }
    var cube = new THREE.CubeTexture([face('#3a2c1c', '#0d0a08', .3, .3), face('#4a3a24', '#0b0908', .7, .3), face('#5a4630', '#241c14', .5, .8), face('#140f0b', '#050403', .5, .2), face('#35291c', '#0a0908', .35, .35), face('#1a1510', '#050403', .6, .35)]);
    cube.needsUpdate = true; scene.environment = cube;
    scene.add(new THREE.AmbientLight(0x1a1410, 0.35));
    var key = new THREE.DirectionalLight(0xffd9a0, 2.0); key.position.set(4, 6, 5);
    if (!lite) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -8; key.shadow.camera.right = 8; key.shadow.camera.top = 8; key.shadow.camera.bottom = -8; key.shadow.bias = -0.0004; }
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xff8c2e, 1.1); rim.position.set(-5, 3, -4); scene.add(rim);
    var fill = new THREE.DirectionalLight(0x3a4a5a, 0.12); fill.position.set(-3, 1, 5); scene.add(fill);
    var spot = new THREE.SpotLight(0xffe0b0, lite ? 0 : 2.6, 18, 0.5, 0.6, 1.2); spot.position.set(3, 6.5, 2.5); spot.target.position.set(1.2, 0, -1.5); scene.add(spot); scene.add(spot.target);
    if (!lite) { spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; }
    var berryLight = new THREE.PointLight(0xe0a43c, 1.0, 8); berryLight.position.set(2.4, 1.2, -3.0); scene.add(berryLight);
    function noiseTex(base, spots, n) { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (var i = 0; i < n; i++) { g.fillStyle = spots[i % spots.length]; g.globalAlpha = .12 + Math.random() * .25; g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 7, 2 + Math.random() * 7); } g.globalAlpha = 1; var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
    var soilTex = noiseTex('#181208', ['#0e0a05', '#221a0e', '#2c2212', '#141008'], 1600); soilTex.repeat.set(8, 8);
    var barkTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#3a2716'; g.fillRect(0, 0, 256, 256); for (var i = 0; i < 220; i++) { g.strokeStyle = Math.random() < .6 ? 'rgba(16,9,4,.7)' : 'rgba(110,80,48,.45)'; g.lineWidth = 1 + Math.random() * 3.5; var x = Math.random() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() - .5) * 28, 256); g.stroke(); } var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); return t; })();
    var cutTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#b89468'; g.beginPath(); g.arc(128, 128, 124, 0, 6.283); g.fill(); g.fillStyle = '#7a5a3a'; g.beginPath(); g.arc(128, 128, 112, 0, 6.283); g.fill(); for (var r = 8; r < 110; r += 6) { g.strokeStyle = (r % 12 < 6) ? '#4a321f' : '#6b4a2f'; g.lineWidth = 1.8; g.beginPath(); g.arc(128 + (Math.random() - .5) * 3, 128 + (Math.random() - .5) * 3, r + (Math.random() - .5) * 2, 0, 6.283); g.stroke(); } g.strokeStyle = '#3a2716'; g.lineWidth = 2.2; for (var k = 0; k < 5; k++) { var a = Math.random() * 6.283; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } return ct(c); })();
    var plankTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#3a2c1a'; g.fillRect(0, 0, 256, 256); for (var p = 0; p < 4; p++) { g.fillStyle = p % 2 ? '#443420' : '#382a18'; g.fillRect(0, p * 64 + 2, 256, 60); g.strokeStyle = 'rgba(10,6,3,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, p * 64); g.lineTo(256, p * 64); g.stroke(); for (var i = 0; i < 40; i++) { g.strokeStyle = 'rgba(20,12,6,.35)'; g.lineWidth = 1; var y = p * 64 + 4 + Math.random() * 56; g.beginPath(); g.moveTo(Math.random() * 256, y); g.lineTo(Math.random() * 256, y + (Math.random() - .5) * 4); g.stroke(); } g.fillStyle = '#1a1208'; g.beginPath(); g.arc(14, p * 64 + 32, 3, 0, 6.283); g.arc(242, p * 64 + 32, 3, 0, 6.283); g.fill(); } var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
    // НЕРОВНАЯ ЗЕМЛЯ
    function terrainH(x, z) {
      var h = Math.sin(x * 0.55) * Math.cos(z * 0.48) * 0.16 + Math.sin(x * 1.7 + 2.1) * Math.cos(z * 1.3 + 0.7) * 0.07 + Math.sin(x * 3.7) * Math.sin(z * 3.1) * 0.03;
      var d1 = Math.hypot(x - 1.9, z + 2.6), d2 = Math.hypot(x + 2.6, z + 3.6), d3 = Math.hypot(x, z - 0.2);
      var flat = Math.min(1, Math.max(0, (d1 - 1.1) / 0.8)) * Math.min(1, Math.max(0, (d2 - 1.2) / 0.8)) * Math.min(1, Math.max(0, (d3 - 1.0) / 0.8));
      return h * flat;
    }
    var gGeo = new THREE.PlaneGeometry(44, 44, 110, 110); gGeo.rotateX(-Math.PI / 2);
    var gp = gGeo.attributes.position;
    for (var i = 0; i < gp.count; i++) { gp.setY(i, terrainH(gp.getX(i), gp.getZ(i))); }
    gGeo.computeVertexNormals();
    var ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ map: soilTex, color: 0xffffff, roughness: 1 }));
    ground.position.y = -0.975; ground.receiveShadow = true; scene.add(ground);
    function gy(x, z) { return -0.975 + terrainH(x, z); }
    var bgTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); var gr = g.createRadialGradient(150, 70, 8, 128, 128, 200); gr.addColorStop(0, '#241a10'); gr.addColorStop(.5, '#150f0a'); gr.addColorStop(1, '#0d0a08'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return ct(c); })();
    var backdrop = new THREE.Mesh(new THREE.PlaneGeometry(50, 24), new THREE.MeshBasicMaterial({ map: bgTex, fog: false }));
    backdrop.position.set(0, 4, -13); scene.add(backdrop);
    // ПЕНЬ + КАКАО-БОБЫ + ШОКОЛАД
    var stump = new THREE.Group(); stump.name = 'envStump';
    var barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: .08, color: 0x9a7a52, roughness: .95 });
    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(.62, .84, .62, 32, 4), barkMat);
    trunk.position.y = .31; trunk.castShadow = true; trunk.receiveShadow = true; stump.add(trunk);
    var top = new THREE.Mesh(new THREE.CircleGeometry(.62, 32), new THREE.MeshStandardMaterial({ map: cutTex, color: 0xffffff, roughness: .85 }));
    top.rotation.x = -Math.PI / 2; top.position.y = .621; top.receiveShadow = true; stump.add(top);
    for (var i = 0; i < 6; i++) { var a = i / 6 * 6.283; var root = new THREE.Mesh(new THREE.CylinderGeometry(.12, .05, .6, 8), barkMat); root.position.set(Math.cos(a) * .76, .04, Math.sin(a) * .76); root.rotation.z = Math.cos(a) * 1.2; root.rotation.x = Math.sin(a) * 1.2; root.castShadow = true; stump.add(root); }
    stump.position.set(1.9, gy(1.9, -2.6), -2.6); scene.add(stump);
    var stumpTopY = stump.position.y + .62;
    function beanGeo() {
      var g = new THREE.SphereGeometry(1, 40, 28); var p = g.attributes.position; var v = new THREE.Vector3();
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i); v.x *= .62; v.z *= .5;
        if (v.z < 0) v.z *= .55;
        if (v.z < .05) { var d = Math.abs(v.x); v.z += Math.exp(-(d * d) / .018) * .22 * (1 - Math.min(1, Math.abs(v.y) * 1.1)); }
        v.x += Math.sin(v.y * 7.1 + v.z * 3.3) * .015; v.z += Math.sin(v.y * 5.7 + v.x * 4.1) * .012;
        p.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals(); return g;
    }
    var beanBump = (function () { var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128); for (var i = 0; i < 500; i++) { g.fillStyle = Math.random() < .5 ? '#6a6a6a' : '#969696'; g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); } return ct(c); })();
    var beanMats = [0x3a2313, 0x2b1608, 0x4a2c17].map(function (c) { return new THREE.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .9, clearcoatRoughness: .2, bumpMap: beanBump, bumpScale: .012, envMapIntensity: 1.5 }); });
    var BGEO = beanGeo();
    function bean(x, y, z, s, ry) { var m = new THREE.Mesh(BGEO, beanMats[Math.floor(Math.random() * 3)]); m.scale.setScalar(s); m.position.set(x, y, z); m.rotation.set(Math.random() * .6 - .3, ry, Math.random() * .6 - .3); m.castShadow = true; scene.add(m); return m; }
    bean(1.62, stumpTopY + .035, -2.35, .085, .4); bean(2.2, stumpTopY + .035, -2.42, .075, 1.2); bean(2.05, stumpTopY + .035, -2.9, .09, 2.1); bean(1.7, stumpTopY + .035, -2.85, .07, .9);
    bean(1.2, gy(1.2, -1.9) + .04, -1.9, .08, .3); bean(2.7, gy(2.7, -2.1) + .04, -2.1, .075, 1.7); bean(2.4, gy(2.4, -3.3) + .04, -3.3, .085, 2.6); bean(1.3, gy(1.3, -3.4) + .04, -3.4, .07, .8); bean(3.1, gy(3.1, -2.9) + .04, -2.9, .08, 1.1);
    var chocMat = new THREE.MeshPhysicalMaterial({ color: 0x2b1608, roughness: .2, clearcoat: 1, clearcoatRoughness: .07, envMapIntensity: 1.8 });
    function shard(x, y, z, s, ry) { var sh = new THREE.Shape(); sh.moveTo(-s / 2, -s * .31); sh.lineTo(s / 2, -s * .31); sh.lineTo(s / 2, s * .31); sh.lineTo(-s / 2, s * .31); sh.closePath(); var g = new THREE.ExtrudeGeometry(sh, { depth: s * .38, bevelEnabled: true, bevelThickness: s * .06, bevelSize: s * .06, bevelSegments: 3 }); var m = new THREE.Mesh(g, chocMat); m.position.set(x, y, z); m.rotation.set(-Math.PI / 2 + .12, ry, 0); m.castShadow = true; scene.add(m); }
    shard(2.35, stumpTopY + .05, -2.7, .16, .5); shard(1.55, stumpTopY + .05, -2.6, .13, 1.4); shard(2.9, gy(2.9, -1.7) + .05, -1.7, .14, .2);
    // ЛЕС: густой, тёмный
    var woodMat = new THREE.MeshStandardMaterial({ map: barkTex, color: 0x6b543a, roughness: 1 });
    var branchMat = new THREE.MeshStandardMaterial({ color: 0x2e2214, roughness: .9 });
    var berryMat = new THREE.MeshStandardMaterial({ color: 0xc9822e, roughness: .32, emissive: 0x7a4408, emissiveIntensity: .8 });
    var berryMat2 = new THREE.MeshStandardMaterial({ color: 0xe09a3c, roughness: .28, emissive: 0x8a4e08, emissiveIntensity: .85 });
    var sway = [];
    function berryCluster(parent, p, n) { var cl = new THREE.Group(); for (var k = 0; k < n; k++) { var b = new THREE.Mesh(new THREE.SphereGeometry(.04 + Math.random() * .04, 10, 8), Math.random() < .5 ? berryMat : berryMat2); b.position.set((Math.random() - .5) * .22, (Math.random() - .5) * .24, (Math.random() - .5) * .22); b.castShadow = true; cl.add(b); } cl.position.copy(p); parent.add(cl); }
    function tree(px, pz, h, lean, r) {
      var g = new THREE.Group(); var pts = [];
      for (var i = 0; i <= 7; i++) { var t = i / 7; pts.push(new THREE.Vector3(Math.sin(t * 1.9) * lean, t * h, Math.cos(t * 1.4) * lean * .6)); }
      var curve = new THREE.CatmullRomCurve3(pts);
      var tm = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, r, 8), woodMat); tm.castShadow = true; tm.receiveShadow = true; g.add(tm);
      for (var b = 0; b < 4; b++) { var tt = .4 + Math.random() * .55; var p = curve.getPoint(tt); var dir = new THREE.Vector3((Math.random() - .5) * 2.0, .4 + Math.random() * .8, (Math.random() - .5) * 1.6); var bp = [p.clone(), p.clone().add(dir.clone().multiplyScalar(.5)), p.clone().add(dir)]; var bc = new THREE.CatmullRomCurve3(bp); var bm = new THREE.Mesh(new THREE.TubeGeometry(bc, 12, .024, 6), branchMat); bm.castShadow = true; g.add(bm); berryCluster(g, bp[2], 6 + Math.floor(Math.random() * 6)); berryCluster(g, bp[1], 4 + Math.floor(Math.random() * 4)); }
      g.position.set(px, gy(px, pz) - .05, pz); g.rotation.y = Math.random() * 6.28;
      scene.add(g); sway.push({ g: g, base: g.rotation.z, ph: Math.random() * 6.28 });
    }
    var TP = [[-3.4, -4.6, 4.6, .3, .1], [-1.6, -6.2, 5.4, .2, .12], [0.6, -7.0, 5.8, .25, .13], [2.9, -5.0, 5.0, .3, .11], [4.4, -6.6, 5.6, .2, .12], [-5.2, -6.0, 5.2, .25, .12], [-4.6, -8.4, 6.2, .2, .14], [1.8, -9.0, 6.6, .22, .15], [5.6, -8.2, 6.0, .25, .13], [-2.4, -9.6, 6.8, .2, .15], [3.8, -10.4, 7.0, .22, .16], [-6.4, -9.0, 6.4, .24, .14]];
    TP.forEach(function (t) { tree(t[0], t[1], t[2], t[3], t[4]); });
    // силуэты дальнего леса
    var silTex = (function () { var c = document.createElement('canvas'); c.width = 128; c.height = 256; var g = c.getContext('2d'); g.clearRect(0, 0, 128, 256); g.strokeStyle = '#0a0806'; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 256); g.quadraticCurveTo(58, 140, 66, 20); g.stroke(); g.lineWidth = 3; for (var b = 0; b < 6; b++) { var y = 40 + b * 32; g.beginPath(); g.moveTo(64, y); g.lineTo(64 + (b % 2 ? 34 : -34), y - 22); g.stroke(); } return ct(c); })();
    for (var s = 0; s < 7; s++) { var sil = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 7.5), new THREE.MeshBasicMaterial({ map: silTex, transparent: true, opacity: .85, depthWrite: false })); sil.position.set(-9 + s * 3 + (Math.random() - .5), 2.4, -11.5 - Math.random() * 2); scene.add(sil); }
    // передние колоски
    function spike(px, pz, ry, len) {
      var g = new THREE.Group(); var pts = [];
      for (var i = 0; i <= 6; i++) { var t = i / 6; pts.push(new THREE.Vector3(Math.sin(t * 2.2) * .3 * t, t * len, Math.cos(t * 1.7) * .18 * t)); }
      var curve = new THREE.CatmullRomCurve3(pts);
      var tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .022, 6), branchMat); tube.castShadow = true; g.add(tube);
      for (var b = 0; b < 6; b++) berryCluster(g, curve.getPoint(.3 + b * .12), 5 + Math.floor(Math.random() * 4));
      g.position.set(px, gy(px, pz), pz); g.rotation.y = ry; g.rotation.z = (Math.random() - .5) * .4;
      scene.add(g); sway.push({ g: g, base: g.rotation.z, ph: Math.random() * 6.28 });
    }
    spike(2.5, -3.2, -.6, 2.4); spike(3.2, -3.9, .4, 2.8); spike(-2.3, -3.6, .9, 2.2); spike(-1.2, -4.4, -.3, 2.0); spike(-3.6, -2.6, .5, 1.8); spike(4.0, -2.4, -.8, 2.1);
    // палки/валежник на земле
    for (var k = 0; k < 12; k++) { var sx = (Math.random() - .5) * 12, sz = -1 - Math.random() * 8; var st = new THREE.Mesh(new THREE.CylinderGeometry(.02 + Math.random() * .025, .015, .8 + Math.random() * .9, 6), branchMat); st.position.set(sx, gy(sx, sz) + .03, sz); st.rotation.set(Math.PI / 2 + (Math.random() - .5) * .3, Math.random() * 6.28, (Math.random() - .5) * .3); st.castShadow = true; scene.add(st); }
    var log = new THREE.Mesh(new THREE.CylinderGeometry(.16, .19, 2.2, 10), woodMat); log.position.set(-4.2, gy(-4.2, -2.2) + .16, -2.2); log.rotation.z = Math.PI / 2; log.rotation.y = .5; log.castShadow = true; log.receiveShadow = true; scene.add(log);
    // ЯЩИКИ
    var crateMat = new THREE.MeshStandardMaterial({ map: plankTex, color: 0xb09068, roughness: .9 });
    var crate = new THREE.Mesh(new THREE.BoxGeometry(1.5, .9, 1.0), crateMat);
    crate.position.set(-2.6, gy(-2.6, -3.6) + .45, -3.6); crate.rotation.y = .4; crate.castShadow = true; crate.receiveShadow = true; scene.add(crate);
    var crate2 = crate.clone(); crate2.scale.setScalar(.7); crate2.position.set(-1.7, gy(-1.7, -4.2) + .32, -4.2); crate2.rotation.y = -.3; scene.add(crate2);
    var crate3 = crate.clone(); crate3.scale.setScalar(.55); crate3.position.set(-2.5, gy(-2.6, -3.6) + .9 + .25, -3.55); crate3.rotation.y = .9; scene.add(crate3);
    // ТУМАН у земли + дым у флакона
    var fogTex = (function () { var c = document.createElement('canvas'); c.width = 256; c.height = 128; var g = c.getContext('2d'); var gr = g.createRadialGradient(128, 64, 8, 128, 64, 120); gr.addColorStop(0, 'rgba(210,196,176,.5)'); gr.addColorStop(1, 'rgba(210,196,176,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); return ct(c); })();
    var groundFog = [];
    for (var f = 0; f < (lite ? 2 : 3); f++) { var fm = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshBasicMaterial({ map: fogTex, transparent: true, opacity: .12 + f * .03, depthWrite: false, side: THREE.DoubleSide })); fm.rotation.x = -Math.PI / 2; fm.position.set((f - 1) * 3, -0.55 + f * .2, -2 - f * 1.5); fm.renderOrder = 2; scene.add(fm); groundFog.push({ m: fm, sp: .05 + f * .03, ph: f * 2.1 }); }
    var smokeTex = (function () { var c = document.createElement('canvas'); c.width = 256; c.height = 512; var g = c.getContext('2d'); g.clearRect(0, 0, 256, 512); for (var i = 0; i < 26; i++) { g.strokeStyle = 'rgba(232,214,186,' + (0.05 + Math.random() * 0.10) + ')'; g.lineWidth = 6 + Math.random() * 22; g.beginPath(); var x = 128 + (Math.random() - .5) * 60, y = 500; g.moveTo(x, y); for (var s2 = 0; s2 < 5; s2++) { y -= 90; x += (Math.random() - .5) * 90; g.quadraticCurveTo(x + (Math.random() - .5) * 60, y + 45, x, y); } g.stroke(); } return ct(c); })();
    var smokeGroup = new THREE.Group(); scene.add(smokeGroup);
    var ribbons = []; var nR = lite ? 2 : 4;
    for (var r = 0; r < nR; r++) { var m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide })); m.position.set((Math.random() - .5) * .8, (Math.random() - .5) * .4, (Math.random() - .5) * .6); m.rotation.y = Math.random() * 6.28; m.renderOrder = 5; smokeGroup.add(m); ribbons.push({ m: m, sp: .12 + Math.random() * .2, ph: Math.random() * 6.28, base: m.rotation.y }); }
    var dustN = lite ? 24 : 80;
    var dGeo = new THREE.BufferGeometry(); var dPos = new Float32Array(dustN * 3); var dSeed = [];
    for (var d = 0; d < dustN; d++) { dPos[d * 3] = (Math.random() - .5) * 12; dPos[d * 3 + 1] = Math.random() * 4 - 0.8; dPos[d * 3 + 2] = (Math.random() - .5) * 10 - 1; dSeed.push(Math.random() * 6.28); }
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    var dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: 0xe8d6ba, size: .02, transparent: true, opacity: .3, depthWrite: false }));
    scene.add(dust);
    var rayTex = (function () { var c = document.createElement('canvas'); c.width = 64; c.height = 256; var g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,204,140,.4)'); gr.addColorStop(1, 'rgba(255,204,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); return ct(c); })();
    var rays = [];
    for (var q = 0; q < (lite ? 1 : 3); q++) { var ray = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 8), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: .18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); ray.position.set(1.6 + q * 1.4, 2.8, -2.4 - q * .8); ray.rotation.z = -.45; ray.rotation.y = .3; scene.add(ray); rays.push(ray); }
    bottle.traverse(function (o) { if (o.isMesh) o.castShadow = !lite && o.name !== 'glass' && o.name !== 'label'; });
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
      scene.background.setHex(BG); scene.fog.color.setHex(FG); scene.fog.density = 0.10; renderer.toneMappingExposure = 0.85;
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
      sway.forEach(function (s) { s.g.rotation.z = s.base + (reduce ? 0 : Math.sin(t * .4 + s.ph) * .025); });
      groundFog.forEach(function (f) { f.m.position.x = Math.sin(t * f.sp + f.ph) * 2.2; f.m.material.opacity = .10 + Math.sin(t * .23 + f.ph) * .04; });
      if (!reduce) { var p = dust.geometry.attributes.position; for (var i = 0; i < dustN; i++) { p.array[i * 3 + 1] += Math.sin(t * .3 + dSeed[i]) * .0006; p.array[i * 3] += Math.cos(t * .2 + dSeed[i]) * .0008; } p.needsUpdate = true; }
      rays.forEach(function (r, i) { r.material.opacity = .14 + Math.sin(t * .5 + i) * .06; });
      berryLight.intensity = .9 + Math.sin(t * .8) * .2;
    };
    var st = document.createElement('style');
    st.textContent = 'body{background:#0d0a08 !important;color:#e8dcc4 !important;}'
      + '#scene-canvas{filter:saturate(1.18) contrast(1.07);}'
      + 'h1,h2,h3,h4,h5,p,li,span,em,strong,label,.section-number,.callout,.note-group,.detail{color:#e8dcc4 !important;}'
      + 'a,.btn,button{color:#d9a441 !important;}'
      + '.site-header,header{background:rgba(13,10,8,.82) !important;backdrop-filter:blur(10px);border-bottom:1px solid rgba(217,164,65,.18) !important;}'
      + 'section{background:transparent !important;}'
      + '.note-group,.detail,#orderForm{background:rgba(24,18,12,.78) !important;border:1px solid rgba(217,164,65,.22) !important;}'
      + 'input,textarea{background:rgba(13,10,8,.7) !important;color:#e8dcc4 !important;border:1px solid rgba(217,164,65,.35) !important;}'
      + '::placeholder{color:rgba(232,220,196,.45) !important;}'
      + 'html{scrollbar-color:#a67c52 #14100c;scrollbar-width:thin;}'
      + '::-webkit-scrollbar{width:10px;}::-webkit-scrollbar-track{background:#14100c;}::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #14100c;}::-webkit-scrollbar-thumb:hover{background:#d9a441;}'
      + '::selection{background:rgba(217,164,65,.35);}'
      + '#order::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 42%, rgba(0,0,0,0) 42%, rgba(0,0,0,.5) 100%);}'
      + '#orderForm .form-status{color:#e8dcc4 !important;}';
    document.head.appendChild(st);
    console.info('[env] ' + V + ' lite=' + lite + ' children=' + scene.children.length);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
