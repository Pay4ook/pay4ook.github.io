(function () {
  var V = 'env6';
  if (window.__noctEnv === V) return;
  window.__noctEnv = V;
  function boot() {
    var N = window.NOCTURNE;
    if (!N || !N.scene || !N.camera || !N.bottle) { setTimeout(boot, 120); return; }
    var THREE = N.THREE, scene = N.scene, camera = N.camera, bottle = N.bottle, renderer = N.renderer;
    var reduce = N.prefersReduced();
    var lite = window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
    N.envActive = true;
    var oldPanel = document.getElementById('env-panel'); if (oldPanel) oldPanel.remove();
    scene.children.slice().forEach(function (o) {
      if (o === bottle) return;
      if (o.isPoints && o.userData && o.userData.type === 'spray') return;
      scene.remove(o);
    });
    var BG = 0x0b0806, FG = 0x120d0a;
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.FogExp2(FG, 0.09);
    renderer.toneMappingExposure = 0.95;
    bottle.updateMatrixWorld(true);
    var bb0 = new THREE.Box3().setFromObject(bottle);
    var below0 = (bottle.position.y - bb0.min.y) / Math.max(0.001, bottle.scale.x);
    function ct(c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
    function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function face(c1, c2, sx, sy) { var c = cv(64, 64); var g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); var rg = g.createRadialGradient(64 * sx, 64 * sy, 2, 64 * sx, 64 * sy, 30); rg.addColorStop(0, 'rgba(255,204,140,.32)'); rg.addColorStop(1, 'rgba(255,204,140,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return c; }
    var cube = new THREE.CubeTexture([face('#3a2c1c', '#0d0a08', .3, .3), face('#4a3a24', '#0b0908', .7, .3), face('#5a4630', '#241c14', .5, .8), face('#140f0b', '#050403', .5, .2), face('#35291c', '#0a0908', .35, .35), face('#1a1510', '#050403', .6, .35)]);
    cube.needsUpdate = true; scene.environment = cube;
    scene.add(new THREE.AmbientLight(0x241c14, 0.32));
    scene.add(new THREE.HemisphereLight(0x2c3020, 0x140f0a, 0.35));
    var moon = new THREE.DirectionalLight(0xbfd0e0, 0.5); moon.position.set(-6, 7, -4); scene.add(moon);
    var key = new THREE.DirectionalLight(0xffd9a0, 1.5); key.position.set(4, 6, 5);
    if (!lite) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -8; key.shadow.camera.right = 8; key.shadow.camera.top = 8; key.shadow.camera.bottom = -8; key.shadow.bias = -0.0004; }
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xff8c2e, 0.9); rim.position.set(-5, 3, -4); scene.add(rim);
    var spot = new THREE.SpotLight(0xffe0b0, lite ? 0 : 2.2, 16, 0.55, 0.65, 1.2); spot.position.set(2.6, 6, 2.2); spot.target.position.set(1.4, 0, -1.8); scene.add(spot); scene.add(spot.target);
    if (!lite) { spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; }
    var amberLight = new THREE.PointLight(0xd08a24, 0.6, 5); amberLight.position.set(2.3, 0.2, -2.2); scene.add(amberLight);
    // --- текстуры ---
    var soilC = cv(512, 512); (function () { var g = soilC.getContext('2d'); g.fillStyle = '#17130c'; g.fillRect(0, 0, 512, 512); for (var i = 0; i < 2600; i++) { g.fillStyle = ['#0e0a06', '#221a0e', '#2c2212', '#1a1408'][i % 4]; g.globalAlpha = .1 + Math.random() * .25; g.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 8, 2 + Math.random() * 8); } g.globalAlpha = .5; for (var m = 0; m < 90; m++) { g.fillStyle = ['#23301a', '#2c3a1e', '#1c2614'][m % 3]; g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 512, 8 + Math.random() * 26, 6 + Math.random() * 18, Math.random() * 3, 0, 6.283); g.fill(); } g.globalAlpha = 1; })();
    var soilTex = ct(soilC); soilTex.wrapS = soilTex.wrapT = THREE.RepeatWrapping; soilTex.repeat.set(6, 6);
    var soilBump = ct(soilC); soilBump.wrapS = soilBump.wrapT = THREE.RepeatWrapping; soilBump.repeat.set(6, 6);
    var barkC = cv(256, 512); (function () { var g = barkC.getContext('2d'); g.fillStyle = '#2e2010'; g.fillRect(0, 0, 256, 512); for (var i = 0; i < 90; i++) { var x = Math.random() * 256; g.strokeStyle = Math.random() < .55 ? 'rgba(8,5,2,.85)' : 'rgba(110,80,46,.5)'; g.lineWidth = 2 + Math.random() * 6; g.beginPath(); g.moveTo(x, 0); var y = 0; while (y < 512) { y += 20 + Math.random() * 30; g.lineTo(x + (Math.random() - .5) * 16, y); } g.stroke(); } for (var k = 0; k < 40; k++) { g.strokeStyle = 'rgba(6,4,2,.7)'; g.lineWidth = 1.5; var yy = Math.random() * 512; g.beginPath(); g.moveTo(Math.random() * 256, yy); g.lineTo(Math.random() * 256, yy + (Math.random() - .5) * 10); g.stroke(); } })();
    var barkTex = ct(barkC); barkTex.wrapS = barkTex.wrapT = THREE.RepeatWrapping; barkTex.repeat.set(2, 2);
    var barkBump = ct(barkC); barkBump.wrapS = barkBump.wrapT = THREE.RepeatWrapping; barkBump.repeat.set(2, 2);
    var leafC = cv(64, 64); (function () { var g = leafC.getContext('2d'); g.clearRect(0, 0, 64, 64); var gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#7a7a34'); gr.addColorStop(1, '#5a4a22'); g.fillStyle = gr; g.beginPath(); g.moveTo(32, 3); g.quadraticCurveTo(56, 26, 32, 61); g.quadraticCurveTo(8, 26, 32, 3); g.fill(); g.strokeStyle = 'rgba(40,32,12,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 5); g.lineTo(32, 59); g.stroke(); g.lineWidth = 1; for (var v = 0; v < 5; v++) { var y = 12 + v * 9; g.beginPath(); g.moveTo(32, y); g.lineTo(32 + (v % 2 ? 12 : -12), y + 6); g.stroke(); } })();
    var leafTex = ct(leafC);
    var peelC = cv(256, 256); (function () { var g = peelC.getContext('2d'); g.fillStyle = '#b7b02e'; g.fillRect(0, 0, 256, 256); for (var i = 0; i < 1400; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(140,132,26,.5)' : 'rgba(210,204,80,.4)'; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 0, 6.283); g.fill(); } for (var p = 0; p < 26; p++) { g.fillStyle = 'rgba(120,112,20,.35)'; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 5, 0, 6.283); g.fill(); } })();
    var peelTex = ct(peelC); peelTex.wrapS = peelTex.wrapT = THREE.RepeatWrapping;
    var peelBump = ct(peelC); peelBump.wrapS = peelBump.wrapT = THREE.RepeatWrapping;
    var cutC = cv(256, 256); (function () { var g = cutC.getContext('2d'); g.fillStyle = '#e8e2a0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d8d080'; g.beginPath(); g.arc(128, 128, 120, 0, 6.283); g.fill(); for (var s = 0; s < 9; s++) { var a = s / 9 * 6.283; g.fillStyle = '#c9c25a'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 108, a + .06, a + 6.283 / 9 - .06); g.closePath(); g.fill(); g.strokeStyle = '#f0ecc0'; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } g.fillStyle = '#f0ecc0'; g.beginPath(); g.arc(128, 128, 14, 0, 6.283); g.fill(); })();
    var cutTex = ct(cutC);
    var ringC = cv(256, 256); (function () { var g = ringC.getContext('2d'); g.fillStyle = '#5d4028'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8a6a45'; g.beginPath(); g.arc(128, 128, 124, 0, 6.283); g.fill(); g.fillStyle = '#5d4028'; g.beginPath(); g.arc(128, 128, 112, 0, 6.283); g.fill(); for (var r = 8; r < 110; r += 6) { g.strokeStyle = (r % 12 < 6) ? '#3a2716' : '#4a3220'; g.lineWidth = 1.8; g.beginPath(); g.arc(128 + (Math.random() - .5) * 3, 128 + (Math.random() - .5) * 3, r + (Math.random() - .5) * 2, 0, 6.283); g.stroke(); } g.strokeStyle = '#2e1d0e'; g.lineWidth = 2.2; for (var k = 0; k < 5; k++) { var a2 = Math.random() * 6.283; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a2) * 112, 128 + Math.sin(a2) * 112); g.stroke(); } })();
    var ringTex = ct(ringC);
    var wispC = cv(128, 512); (function () { var g = wispC.getContext('2d'); g.clearRect(0, 0, 128, 512); for (var i = 0; i < 10; i++) { g.strokeStyle = 'rgba(232,197,106,' + (0.05 + Math.random() * .08) + ')'; g.lineWidth = 3 + Math.random() * 8; g.beginPath(); var x = 64 + (Math.random() - .5) * 30, y = 500; g.moveTo(x, y); for (var s = 0; s < 6; s++) { y -= 80; x += (Math.random() - .5) * 50; g.quadraticCurveTo(x + (Math.random() - .5) * 30, y + 40, x, y); } g.stroke(); } })();
    var wispTex = ct(wispC);
    var fogC = cv(256, 128); (function () { var g = fogC.getContext('2d'); var gr = g.createRadialGradient(128, 64, 8, 128, 64, 120); gr.addColorStop(0, 'rgba(180,168,150,.5)'); gr.addColorStop(1, 'rgba(180,168,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); })();
    var fogTex = ct(fogC);
    var rayC = cv(64, 256); (function () { var g = rayC.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,204,140,.4)'); gr.addColorStop(1, 'rgba(255,204,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); })();
    var rayTex = ct(rayC);
    // --- земля ---
    function terrainH(x, z) {
      var h = Math.sin(x * .55) * Math.cos(z * .48) * .14 + Math.sin(x * 1.7 + 2.1) * Math.cos(z * 1.3 + .7) * .06 + Math.sin(x * 3.7) * Math.sin(z * 3.1) * .025;
      var d1 = Math.hypot(x - 1.9, z + 2.6), d2 = Math.hypot(x + 2.6, z + 3.6), d3 = Math.hypot(x, z - .2);
      var flat = Math.min(1, Math.max(0, (d1 - 1) / .8)) * Math.min(1, Math.max(0, (d2 - 1.2) / .8)) * Math.min(1, Math.max(0, (d3 - 1) / .8));
      return h * flat;
    }
    var gGeo = new THREE.PlaneGeometry(48, 48, 120, 120); gGeo.rotateX(-Math.PI / 2);
    var gp = gGeo.attributes.position;
    for (var i = 0; i < gp.count; i++) gp.setY(i, terrainH(gp.getX(i), gp.getZ(i)));
    gGeo.computeVertexNormals();
    var ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ map: soilTex, bumpMap: soilBump, bumpScale: .05, roughness: 1 }));
    ground.position.y = -0.975; ground.receiveShadow = true; scene.add(ground);
    function gy(x, z) { return -0.975 + terrainH(x, z); }
    var aoC = cv(128, 128); (function () { var g = aoC.getContext('2d'); var gr = g.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(10,6,3,.55)'); gr.addColorStop(1, 'rgba(10,6,3,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); })();
    var aoTex = ct(aoC);
    function ao(x, z, s) { var m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * .7), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, gy(x, z) + .006, z); scene.add(m); }
    // --- пень ---
    var stump = new THREE.Group();
    var barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkBump, bumpScale: .1, color: 0x9a7a52, roughness: .95 });
    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(.42, .56, .42, 32, 4), barkMat);
    trunk.position.y = .21; trunk.castShadow = true; trunk.receiveShadow = true; stump.add(trunk);
    var top = new THREE.Mesh(new THREE.CircleGeometry(.42, 32), new THREE.MeshStandardMaterial({ map: ringTex, roughness: .85 }));
    top.rotation.x = -Math.PI / 2; top.position.y = .421; top.receiveShadow = true; stump.add(top);
    var rimT = new THREE.Mesh(new THREE.TorusGeometry(.42, .025, 8, 32), barkMat); rimT.rotation.x = Math.PI / 2; rimT.position.y = .42; stump.add(rimT);
    for (var i = 0; i < 5; i++) { var a = i / 5 * 6.283; var root = new THREE.Mesh(new THREE.CylinderGeometry(.08, .035, .4, 8), barkMat); root.position.set(Math.cos(a) * .52, .03, Math.sin(a) * .52); root.rotation.z = Math.cos(a) * 1.2; root.rotation.x = Math.sin(a) * 1.2; root.castShadow = true; stump.add(root); }
    stump.position.set(1.9, gy(1.9, -2.6), -2.6); scene.add(stump);
    var stumpTopY = stump.position.y + .42;
    ao(1.9, -2.6, 1.5);
    // --- натюрморт из нот ---
    var peelMat = new THREE.MeshPhysicalMaterial({ map: peelTex, bumpMap: peelBump, bumpScale: .02, roughness: .45, clearcoat: .5, clearcoatRoughness: .35 });
    var cutMat = new THREE.MeshStandardMaterial({ map: cutTex, roughness: .6 });
    function bergamot(x, y, z, s, cut) {
      var g = new THREE.Group();
      var body = new THREE.Mesh(new THREE.SphereGeometry(s, 32, 24), peelMat); body.scale.set(1, .92, 1); body.castShadow = true; g.add(body);
      var stem = new THREE.Mesh(new THREE.CylinderGeometry(s * .08, s * .12, s * .18, 8), new THREE.MeshStandardMaterial({ color: 0x4a5a22, roughness: .8 })); stem.position.y = s * .92; g.add(stem);
      if (cut) { var half = new THREE.Mesh(new THREE.CircleGeometry(s * .98, 32), cutMat); half.rotation.x = -Math.PI / 2 + .35; half.position.y = s * .3; g.add(half); body.scale.y = .55; body.position.y = -s * .2; }
      g.position.set(x, y, z); g.rotation.y = Math.random() * 6.28; scene.add(g); ao(x, z, s * 3); return g;
    }
    bergamot(1.62, stumpTopY + .13, -2.42, .14, false);
    bergamot(2.2, stumpTopY + .1, -2.75, .13, true);
    bergamot(1.35, gy(1.35, -2.0) + .12, -2.0, .15, false);
    bergamot(2.6, gy(2.6, -3.1) + .11, -3.1, .13, true);
    var currantMat = new THREE.MeshPhysicalMaterial({ color: 0x1a0f14, roughness: .15, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.6 });
    var stemMat = new THREE.MeshStandardMaterial({ color: 0x3a4a22, roughness: .8 });
    function currant(x, y, z, n) {
      var g = new THREE.Group();
      var st = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .22, 6), stemMat); st.rotation.z = .5; g.add(st);
      for (var k = 0; k < n; k++) { var b = new THREE.Mesh(new THREE.SphereGeometry(.032 + Math.random() * .012, 14, 12), currantMat); b.position.set((Math.random() - .5) * .12, -.04 - Math.random() * .12, (Math.random() - .5) * .12); b.castShadow = true; g.add(b); var tip = new THREE.Mesh(new THREE.SphereGeometry(.006, 6, 6), stemMat); tip.position.copy(b.position).add(new THREE.Vector3(0, -.032, 0)); g.add(tip); }
      g.position.set(x, y, z); g.rotation.y = Math.random() * 6.28; scene.add(g); return g;
    }
    currant(2.05, stumpTopY + .16, -2.5, 8); currant(1.7, gy(1.7, -3.0) + .16, -3.0, 7); currant(2.45, gy(2.45, -2.3) + .16, -2.3, 6);
    var pepperMat = new THREE.MeshPhysicalMaterial({ color: 0xb03a2e, roughness: .3, clearcoat: .8, clearcoatRoughness: .2 });
    function pepper(x, y, z) {
      var g = new THREE.Group();
      var st = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .26, 6), stemMat); st.rotation.z = .8; g.add(st);
      for (var k = 0; k < 12; k++) { var b = new THREE.Mesh(new THREE.SphereGeometry(.018 + Math.random() * .008, 10, 8), pepperMat); b.position.set((Math.random() - .5) * .16, (Math.random() - .5) * .1, (Math.random() - .5) * .16); b.castShadow = true; g.add(b); }
      g.position.set(x, y, z); scene.add(g); return g;
    }
    pepper(1.5, stumpTopY + .12, -2.8); pepper(2.8, gy(2.8, -2.0) + .12, -2.0);
    var petalMat = new THREE.MeshPhysicalMaterial({ color: 0x6a1020, roughness: .6, side: THREE.DoubleSide });
    function petalGeo() { var g = new THREE.PlaneGeometry(.14, .18, 6, 6); var p = g.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin((x / .14 + .5) * Math.PI) * .03 + Math.cos((y / .18 + .5) * Math.PI) * .02); } g.computeVertexNormals(); return g; }
    var PG = petalGeo();
    var petals = [];
    for (var pp = 0; pp < 16; pp++) { var px = 1.9 + (Math.random() - .5) * 1.6, pz = -2.6 + (Math.random() - .5) * 1.6; var onStump = Math.hypot(px - 1.9, pz + 2.6) < .38; var pm = new THREE.Mesh(PG, petalMat); pm.position.set(px, (onStump ? stumpTopY : gy(px, pz)) + .012, pz); pm.rotation.set(-Math.PI / 2 + (Math.random() - .5) * .5, Math.random() * 6.28, (Math.random() - .5) * .4); pm.castShadow = true; scene.add(pm); petals.push(pm); }
    var dewMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, clearcoat: 1, transparent: true, opacity: .65 });
    for (var dw = 0; dw < 8; dw++) { var host = petals[dw % petals.length]; var d = new THREE.Mesh(new THREE.SphereGeometry(.008, 8, 8), dewMat); d.position.copy(host.position).add(new THREE.Vector3((Math.random() - .5) * .06, .015, (Math.random() - .5) * .06)); scene.add(d); }
    var saffMat = new THREE.MeshStandardMaterial({ color: 0xc03a10, roughness: .5 });
    for (var sf = 0; sf < 6; sf++) { var pts = []; var bx = 2.1 + (Math.random() - .5) * .5, bz = -2.4 + (Math.random() - .5) * .5; for (var q = 0; q <= 4; q++) pts.push(new THREE.Vector3(bx + Math.sin(q * 1.3) * .03, stumpTopY + .01 + q * .004, bz + q * .02)); var sc = new THREE.CatmullRomCurve3(pts); var sm = new THREE.Mesh(new THREE.TubeGeometry(sc, 12, .004, 5), saffMat); scene.add(sm); }
    var amberMat = new THREE.MeshPhysicalMaterial({ color: 0xd08a20, roughness: .1, clearcoat: 1, transparent: true, opacity: .82, emissive: 0x7a4a08, emissiveIntensity: .35 });
    function amber(x, y, z, s) { var g = new THREE.IcosahedronGeometry(s, 1); var p = g.attributes.position; var v = new THREE.Vector3(); for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + (Math.random() - .5) * .3); p.setXYZ(i, v.x, v.y * .8, v.z); } g.computeVertexNormals(); var m = new THREE.Mesh(g, amberMat); m.position.set(x, y, z); m.rotation.set(Math.random(), Math.random(), Math.random()); m.castShadow = true; scene.add(m); ao(x, z, s * 3); }
    amber(2.35, stumpTopY + .06, -2.62, .07); amber(1.55, gy(1.55, -2.5) + .05, -2.5, .06); amber(2.7, gy(2.7, -2.8) + .05, -2.8, .08);
    var chipMat = new THREE.MeshStandardMaterial({ color: 0xc9a878, roughness: .8 });
    for (var ch = 0; ch < 7; ch++) { var cx = 1.9 + (Math.random() - .5) * 2, cz = -2.6 + (Math.random() - .5) * 2; var cm = new THREE.Mesh(new THREE.BoxGeometry(.12, .025, .06), chipMat); cm.position.set(cx, gy(cx, cz) + .015, cz); cm.rotation.set(0, Math.random() * 6.28, (Math.random() - .5) * .2); cm.castShadow = true; scene.add(cm); }
    var vetMat = new THREE.MeshStandardMaterial({ color: 0xa8845a, roughness: .9 });
    var vet = new THREE.Group(); for (var vt = 0; vt < 9; vt++) { var vm = new THREE.Mesh(new THREE.CylinderGeometry(.006, .004, .3, 5), vetMat); vm.position.set((Math.random() - .5) * .06, .15, (Math.random() - .5) * .06); vm.rotation.set((Math.random() - .5) * .3, 0, (Math.random() - .5) * .3); vet.add(vm); } vet.position.set(1.45, gy(1.45, -3.2), -3.2); vet.rotation.z = .4; scene.add(vet);
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x4a4640, roughness: 1 });
    for (var stn = 0; stn < 6; stn++) { var sx2 = (Math.random() - .5) * 10, sz2 = -1 - Math.random() * 7; var sg = new THREE.IcosahedronGeometry(.06 + Math.random() * .07, 1); var sp2 = sg.attributes.position; var sv = new THREE.Vector3(); for (var si = 0; si < sp2.count; si++) { sv.fromBufferAttribute(sp2, si); sv.multiplyScalar(1 + (Math.random() - .5) * .35); sp2.setXYZ(si, sv.x, sv.y * .7, sv.z); } sg.computeVertexNormals(); var sm2 = new THREE.Mesh(sg, stoneMat); sm2.position.set(sx2, gy(sx2, sz2) + .03, sz2); sm2.castShadow = true; sm2.receiveShadow = true; scene.add(sm2); }
    // --- лиственная подстилка ---
    var litterMat = new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: .3, side: THREE.DoubleSide, roughness: .9 });
    var litter = new THREE.InstancedMesh(new THREE.PlaneGeometry(.12, .12), litterMat, lite ? 30 : 70);
    var dummy = new THREE.Object3D();
    for (var li = 0; li < litter.count; li++) { var lx = (Math.random() - .5) * 16, lz = -1 - Math.random() * 9; dummy.position.set(lx, gy(lx, lz) + .012, lz); dummy.rotation.set(-Math.PI / 2 + (Math.random() - .5) * .3, Math.random() * 6.28, 0); dummy.scale.setScalar(.7 + Math.random() * .8); dummy.updateMatrix(); litter.setMatrixAt(li, dummy.matrix); }
    litter.instanceMatrix.needsUpdate = true; litter.receiveShadow = true; scene.add(litter);
    // --- лес: реалистичная кора + листва ---
    var woodMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkBump, bumpScale: .12, color: 0x8a6a45, roughness: 1 });
    var branchMat = new THREE.MeshStandardMaterial({ color: 0x2e2214, roughness: .9 });
    var leafMat = new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: .3, side: THREE.DoubleSide, color: 0x9a9a4a, roughness: .9 });
    var sway = [];
    function tree(px, pz, h, lean, r) {
      var g = new THREE.Group(); var pts = [];
      for (var i = 0; i <= 7; i++) { var t = i / 7; pts.push(new THREE.Vector3(Math.sin(t * 1.9) * lean, t * h, Math.cos(t * 1.4) * lean * .6)); }
      var curve = new THREE.CatmullRomCurve3(pts);
      var tm = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, r, 10), woodMat); tm.castShadow = true; tm.receiveShadow = true; g.add(tm);
      for (var b = 0; b < 5; b++) { var tt = .35 + Math.random() * .6; var p = curve.getPoint(tt); var dir = new THREE.Vector3((Math.random() - .5) * 2.2, .4 + Math.random() * .9, (Math.random() - .5) * 1.8); var bp = [p.clone(), p.clone().add(dir.clone().multiplyScalar(.5)), p.clone().add(dir)]; var bc = new THREE.CatmullRomCurve3(bp); var bm = new THREE.Mesh(new THREE.TubeGeometry(bc, 12, .02, 6), branchMat); bm.castShadow = true; g.add(bm); for (var lf = 0; lf < 8; lf++) { var lm = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16), leafMat); lm.position.copy(bp[2]).add(new THREE.Vector3((Math.random() - .5) * .4, (Math.random() - .5) * .3, (Math.random() - .5) * .4)); lm.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); g.add(lm); } }
      g.position.set(px, gy(px, pz) - .05, pz); g.rotation.y = Math.random() * 6.28;
      scene.add(g); sway.push({ g: g, base: g.rotation.z, ph: Math.random() * 6.28 });
    }
    var TP = [[-3.4, -4.6, 4.6, .3, .12], [-1.6, -6.2, 5.4, .2, .14], [0.6, -7, 5.8, .25, .15], [2.9, -5, 5, .3, .13], [4.4, -6.6, 5.6, .2, .14], [-5.2, -6, 5.2, .25, .14], [-4.6, -8.4, 6.2, .2, .16], [1.8, -9, 6.6, .22, .17], [5.6, -8.2, 6, .25, .15], [-2.4, -9.6, 6.8, .2, .17], [3.8, -10.4, 7, .22, .18], [-6.4, -9, 6.4, .24, .16], [-7.6, -7.4, 5.8, .2, .15], [7, -7, 5.6, .22, .14]];
    TP.forEach(function (t) { tree(t[0], t[1], t[2], t[3], t[4]); });
    for (var tw = 0; tw < 14; tw++) { var tx = (Math.random() - .5) * 14, tz = -1 - Math.random() * 8; var tm2 = new THREE.Mesh(new THREE.CylinderGeometry(.015 + Math.random() * .02, .01, .7 + Math.random() * .9, 6), branchMat); tm2.position.set(tx, gy(tx, tz) + .03, tz); tm2.rotation.set(Math.PI / 2 + (Math.random() - .5) * .3, Math.random() * 6.28, 0); tm2.castShadow = true; scene.add(tm2); }
    var log = new THREE.Mesh(new THREE.CylinderGeometry(.15, .18, 2.1, 12), woodMat); log.position.set(-4.2, gy(-4.2, -2.2) + .15, -2.2); log.rotation.z = Math.PI / 2; log.rotation.y = .5; log.castShadow = true; log.receiveShadow = true; scene.add(log);
    var crateMat = new THREE.MeshStandardMaterial({ map: barkTex, color: 0x6b543a, roughness: .95 });
    var crate = new THREE.Mesh(new THREE.BoxGeometry(1.3, .8, .9), crateMat); crate.position.set(-2.6, gy(-2.6, -3.6) + .4, -3.6); crate.rotation.y = .4; crate.castShadow = true; crate.receiveShadow = true; scene.add(crate);
    var crate2 = crate.clone(); crate2.scale.setScalar(.65); crate2.position.set(-1.7, gy(-1.7, -4.2) + .26, -4.2); crate2.rotation.y = -.3; scene.add(crate2);
    // --- туман, лучи, пыль, светлячки, мотылёк, аромат-струйки ---
    var groundFog = [];
    for (var f = 0; f < (lite ? 2 : 4); f++) { var fm = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), new THREE.MeshBasicMaterial({ map: fogTex, transparent: true, opacity: .12 + f * .03, depthWrite: false, side: THREE.DoubleSide })); fm.rotation.x = -Math.PI / 2; fm.position.set((f - 1.5) * 3, -0.55 + f * .18, -2 - f * 1.6); fm.renderOrder = 2; scene.add(fm); groundFog.push({ m: fm, sp: .05 + f * .03, ph: f * 2.1 }); }
    var smokeGroup = new THREE.Group(); scene.add(smokeGroup);
    var ribbons = [];
    for (var r = 0; r < (lite ? 2 : 4); r++) { var m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ map: wispTex, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide })); m.position.set((Math.random() - .5) * .8, (Math.random() - .5) * .4, (Math.random() - .5) * .6); m.rotation.y = Math.random() * 6.28; m.renderOrder = 5; smokeGroup.add(m); ribbons.push({ m: m, sp: .12 + Math.random() * .2, ph: Math.random() * 6.28, base: m.rotation.y }); }
    var aroma = [];
    [[1.62, -2.42], [2.35, -2.62], [1.35, -2.0]].forEach(function (p, i) { var am = new THREE.Mesh(new THREE.PlaneGeometry(.5, 1.6), new THREE.MeshBasicMaterial({ map: wispTex, transparent: true, opacity: .14, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); am.position.set(p[0], gy(p[0], p[1]) + .8, p[1]); am.renderOrder = 6; scene.add(am); aroma.push({ m: am, ph: i * 2.1 }); });
    var dustN = lite ? 24 : 80;
    var dGeo = new THREE.BufferGeometry(); var dPos = new Float32Array(dustN * 3); var dSeed = [];
    for (var d = 0; d < dustN; d++) { dPos[d * 3] = (Math.random() - .5) * 14; dPos[d * 3 + 1] = Math.random() * 4 - .8; dPos[d * 3 + 2] = (Math.random() - .5) * 12 - 1; dSeed.push(Math.random() * 6.28); }
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    var dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: 0xe8d6ba, size: .018, transparent: true, opacity: .26, depthWrite: false })); scene.add(dust);
    function fireflies(n, ph) { var g = new THREE.BufferGeometry(); var p = new Float32Array(n * 3); for (var i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 8; p[i * 3 + 1] = .2 + Math.random() * 1.6; p[i * 3 + 2] = -1 - Math.random() * 5; } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); var m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xd8e08a, size: .035, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(m); return { m: m, ph: ph }; }
    var ffA = fireflies(lite ? 6 : 12, 0), ffB = fireflies(lite ? 6 : 12, 2.2);
    var moth = new THREE.Group();
    var wingMat = new THREE.MeshStandardMaterial({ color: 0x6b543a, roughness: .8, side: THREE.DoubleSide });
    var wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.quadraticCurveTo(.09, .05, .12, 0); wingShape.quadraticCurveTo(.09, -.04, 0, 0);
    var wingGeo = new THREE.ShapeGeometry(wingShape);
    var wL = new THREE.Mesh(wingGeo, wingMat); var wR = new THREE.Mesh(wingGeo, wingMat); wR.scale.x = -1; moth.add(wL); moth.add(wR);
    var bodyM = new THREE.Mesh(new THREE.CylinderGeometry(.012, .01, .07, 6), new THREE.MeshStandardMaterial({ color: 0x3a2c1c, roughness: .8 })); bodyM.rotation.x = Math.PI / 2; moth.add(bodyM);
    scene.add(moth);
    var rays = [];
    for (var q = 0; q < (lite ? 1 : 3); q++) { var ray = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 8), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); ray.position.set(1.6 + q * 1.4, 2.8, -2.4 - q * .8); ray.rotation.z = -.45; ray.rotation.y = .3; scene.add(ray); rays.push(ray); }
    bottle.traverse(function (o) { if (o.isMesh) o.castShadow = !lite && o.name !== 'glass' && o.name !== 'label'; });
    // --- листья по скроллу хиро ---
    var heroLeaves = [];
    for (var hl = 0; hl < 16; hl++) { var hm = new THREE.Mesh(new THREE.PlaneGeometry(.15, .15), leafMat); hm.position.set((Math.random() - .5) * 7, 2.6 + Math.random() * 1.6, -0.5 - Math.random() * 3); hm.visible = false; scene.add(hm); heroLeaves.push({ m: hm, x0: hm.position.x, y0: hm.position.y, ph: Math.random() * 6.28, sp: 2.4 + Math.random() * 1.6, rs: .6 + Math.random() * 1.2 }); }
    // --- камера / флакон ---
    var FR = { hero: 0.55, anatomy: 0.68, spray: 0.70, notes: 0.17, details: 0.72, order: 0.66 };
    var YB = { hero: 0.05, anatomy: 0.15, spray: 0.05, notes: 0.0, details: 0.15, order: 0.0 };
    var SC = { hero: 1.0, anatomy: 0.85, spray: 0.95, notes: 0.85, details: 0.85, order: 0.9 };
    var CAM = {
      hero: { cam: [0, 0.15, 7.6], look: [0, 0, 0] },
      anatomy: { cam: [3.4, 0.9, 6.2], look: [0.2, 0.1, -0.6] },
      spray: { cam: [-2.6, 0.5, 6.6], look: [0, 0.1, -0.4] },
      notes: { cam: [-3.6, 1.2, 5.6], look: [-0.4, 0, -1.2] },
      details: { cam: [2.2, 1.6, 5.8], look: [0.4, 0.2, -1.4] },
      order: { cam: [1.2, 0.8, 2.2], look: [1.0, stumpTopY + 0.45, -2.6] }
    };
    var ids = ['hero', 'anatomy', 'spray', 'notes', 'details', 'order'];
    function weights() { var vh = Math.max(1, innerHeight); var w = {}, tot = 0; ids.forEach(function (id) { var el = document.getElementById(id); if (!el) return; var r = el.getBoundingClientRect(); var ov = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (ov <= 0) return; var v = Math.min(1, ov / vh); w[id] = v; tot += v; }); if (tot <= 0) return { hero: 1 }; for (var k in w) w[k] /= tot; return w; }
    function xForFrac(f, z) { var v = new THREE.Vector3(f * 2 - 1, 0, 0.5).unproject(camera); var dir = v.sub(camera.position).normalize(); var dist = (z - camera.position.z) / dir.z; return camera.position.x + dir.x * dist; }
    var camP = new THREE.Vector3(0, 0.15, 7.6), camL = new THREE.Vector3(0, 0, 0), botP = new THREE.Vector3(0, 0.05, 0.2), botS = 1, yaw = 0;
    var land = { y: stumpTopY + 1.4, vy: 0, contact: false, revealed: false };
    var mx = 0;
    window.addEventListener('pointermove', function (e) { mx = (e.clientX / innerWidth - .5) * 2; }, { passive: true });
    var orderEl = document.getElementById('order'), heroEl = document.getElementById('hero');
    N.envPose = function () {
      scene.background.setHex(BG); scene.fog.color.setHex(FG);
      var w = weights(), t = performance.now();
      var tc = [0, 0, 0], tl = [0, 0, 0], ts = 0, frac = 0, yb = 0;
      for (var id in w) { var c = CAM[id]; var g = w[id]; tc[0] += c.cam[0] * g; tc[1] += c.cam[1] * g; tc[2] += c.cam[2] * g; tl[0] += c.look[0] * g; tl[1] += c.look[1] * g; tl[2] += c.look[2] * g; ts += SC[id] * g; frac += FR[id] * g; yb += YB[id] * g; }
      var mob = innerWidth < 768;
      if (mob) { frac = 0.5; yb += 2.0; ts *= 0.55; tc[2] += 1.6; }
      var drift = reduce ? 0 : Math.sin(t * 0.0003) * 0.06;
      camP.lerp(new THREE.Vector3(tc[0] + mx * 0.18 + drift, tc[1] + drift * 0.5, tc[2]), 0.06);
      camL.lerp(new THREE.Vector3(tl[0], tl[1], tl[2]), 0.06);
      camera.position.copy(camP); camera.lookAt(camL); camera.fov = 45; camera.updateProjectionMatrix();
      var ow = w.order || 0;
      var bob = reduce ? 0 : Math.sin(t * 0.0016) * (ow > 0.35 ? 0.006 : 0.02);
      var bx, by, bz;
      if (ow > 0.35) {
        var target = stumpTopY + below0 * botS + 0.02;
        var disp = land.y - target, acc = -60 * disp - 7 * land.vy;
        land.vy += acc * (1 / 60); land.y += land.vy * (1 / 60);
        if (!land.contact && Math.abs(disp) < 0.02) land.contact = true;
        if (land.contact && !land.revealed && Math.abs(land.vy) < 0.05) { land.revealed = true; if (orderEl) orderEl.classList.add('order-revealed'); }
        bx = 1.9; by = land.y; bz = -2.6;
      } else { land.contact = false; land.revealed = false; land.y = stumpTopY + below0 * botS + 0.8; if (orderEl) orderEl.classList.remove('order-revealed'); bz = 0.2; bx = xForFrac(frac, bz); by = yb; }
      botP.lerp(new THREE.Vector3(bx, by + bob, bz), 0.08);
      botS += (ts - botS) * 0.06;
      bottle.position.copy(botP); bottle.scale.setScalar(botS);
      var faceYaw = Math.atan2(camP.x - botP.x, camP.z - botP.z);
      var drag = (ow > 0.35 || reduce) ? 0 : (N.getDrag ? N.getDrag() : 0) * 0.6;
      yaw += (faceYaw + drag - yaw) * 0.08;
      var rx = (ow > 0.35 || reduce) ? 0.06 : Math.max(-0.3, Math.min(0.3, (N.getRot ? N.getRot().x : 0.08)));
      bottle.rotation.set(rx, yaw, ow > 0.35 && !land.contact ? 0.04 : 0);
      N.cur.x = botP.x; N.cur.y = botP.y; N.cur.rotY = yaw;
      var an = document.getElementById('anatomy'); var ap = 0, inA = false;
      if (an) { var r = an.getBoundingClientRect(); var tot = Math.max(1, r.height - innerHeight); ap = Math.max(0, Math.min(1, -r.top / tot)); inA = r.bottom > 0 && r.top < innerHeight && ap > 0.001 && ap < 0.999; }
      N.setExplode(inA ? ap : 0); N.applyExplode(N.getExplode()); N.updateCallouts(ap);
      var cnt = document.getElementById('anatomyCount'); if (cnt) cnt.textContent = ap > 0.75 ? '08' : String(Math.floor(ap * 8)).padStart(2, '0');
      var hp = 0;
      if (heroEl) { var hr = heroEl.getBoundingClientRect(); hp = Math.max(0, Math.min(1, -hr.top / Math.max(1, hr.height - innerHeight))); }
      var showLeaves = hp > 0.005 && hp < 0.98 && (w.hero || 0) > 0.2;
      bottle.visible = !(mob && hp >= 0.999);
      for (var li2 = 0; li2 < heroLeaves.length; li2++) { var L = heroLeaves[li2]; L.m.visible = showLeaves; if (!L.m.visible) continue; L.m.position.y = L.y0 - hp * L.sp; L.m.position.x = L.x0 + Math.sin(hp * 6 + L.ph) * .6; L.m.rotation.z = hp * L.rs * 4 + L.ph; L.m.rotation.x = hp * L.rs * 2; }
      smokeGroup.position.lerp(bottle.position, 0.08);
      var v = new THREE.Vector3(); bottle.getWorldPosition(v); v.project(camera);
      document.documentElement.style.setProperty('--bottle-x', ((v.x * .5 + .5) * innerWidth).toFixed(1) + 'px');
    };
    N.envTick = function (dt) {
      var t = performance.now() * 0.001;
      ribbons.forEach(function (r) { r.m.rotation.y = r.base + t * r.sp; r.m.material.opacity = .3 + Math.sin(t * .7 + r.ph) * .12; r.m.position.y = Math.sin(t * .5 + r.ph) * .12; });
      aroma.forEach(function (a) { a.m.rotation.y = t * .1 + a.ph; a.m.material.opacity = .1 + Math.sin(t * .4 + a.ph) * .05; a.m.position.y += Math.sin(t * .3 + a.ph) * .0006; });
      sway.forEach(function (s) { s.g.rotation.z = s.base + (reduce ? 0 : Math.sin(t * .4 + s.ph) * .015); });
      groundFog.forEach(function (f) { f.m.position.x = Math.sin(t * f.sp + f.ph) * 2.4; f.m.material.opacity = .1 + Math.sin(t * .23 + f.ph) * .04; });
      ffA.m.material.opacity = .25 + Math.max(0, Math.sin(t * 1.7)) * .5; ffB.m.material.opacity = .25 + Math.max(0, Math.sin(t * 1.7 + 2.2)) * .5;
      if (!reduce) {
        var p = dust.geometry.attributes.position; for (var i = 0; i < dustN; i++) { p.array[i * 3 + 1] += Math.sin(t * .3 + dSeed[i]) * .0006; p.array[i * 3] += Math.cos(t * .2 + dSeed[i]) * .0008; } p.needsUpdate = true;
        var ma = t * .5; moth.position.set(1.6 + Math.cos(ma) * .45, 1.9 + Math.sin(t * .9) * .18, -2.4 + Math.sin(ma) * .35); moth.rotation.y = -ma; var flap = Math.sin(t * 18) * .7; wL.rotation.y = flap; wR.rotation.y = -flap;
      }
      rays.forEach(function (r, i) { r.material.opacity = .12 + Math.sin(t * .5 + i) * .05; });
      amberLight.intensity = .5 + Math.sin(t * .8) * .15;
    };
    var st = document.createElement('style');
    st.textContent = 'body{background:#0b0806 !important;color:#e8dcc4 !important;}'
      + '#scene-canvas{filter:saturate(1.12) contrast(1.06);}'
      + '#heroWordmark{opacity:.55 !important;}'
      + 'h1,h2,h3,h4,h5,p,li,span,em,strong,label,.section-number,.callout,.note-group,.detail{color:#e8dcc4 !important;}'
      + '.details .detail,.details .detail *{color:#f0e4c8 !important;}'
      + 'a,.btn,button{color:#d9a441 !important;}'
      + '.site-header,header{background:rgba(11,8,6,.84) !important;backdrop-filter:blur(10px);border-bottom:1px solid rgba(217,164,65,.18) !important;}'
      + 'section{background:transparent !important;}'
      + '.hero__copy,.anatomy__copy,.spray__copy,.notes__copy,.details__copy{max-width:44% !important;}'
      + '.order__copy{max-width:38vw !important;width:38vw;}'
      + '#orderForm{max-width:100% !important;width:100%;}'
      + '@media (max-width:767px){.hero__copy,.anatomy__copy,.spray__copy,.notes__copy,.details__copy{max-width:100% !important;}.order__copy{max-width:100% !important;width:100%;}}'
      + '.note-group,.detail,#orderForm{background:rgba(24,18,12,.8) !important;border:1px solid rgba(217,164,65,.22) !important;}'
      + 'input,textarea{background:rgba(11,8,6,.72) !important;color:#e8dcc4 !important;border:1px solid rgba(217,164,65,.35) !important;}'
      + '::placeholder{color:rgba(232,220,196,.45) !important;}'
      + 'html{scrollbar-color:#a67c52 #140f0a;scrollbar-width:thin;}'
      + '::-webkit-scrollbar{width:10px;}::-webkit-scrollbar-track{background:#140f0a;}::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #140f0a;}::-webkit-scrollbar-thumb:hover{background:#d9a441;}'
      + '::selection{background:rgba(217,164,65,.35);}'
      + '#order::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 42%, rgba(0,0,0,0) 40%, rgba(0,0,0,.5) 100%);}'
      + '#orderForm .form-status{color:#e8dcc4 !important;}'
      + '#env-panel{display:none !important;}';
    document.head.appendChild(st);
    console.info('[env] ' + V + ' lite=' + lite + ' children=' + scene.children.length + ' below0=' + below0.toFixed(2));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
