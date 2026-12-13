(function () {
  var V = 'env4';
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
    var BG = 0x080604, FG = 0x0d0a07;
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.FogExp2(FG, 0.14);
    renderer.toneMappingExposure = 0.74;
    bottle.updateMatrixWorld(true);
    var bb0 = new THREE.Box3().setFromObject(bottle);
    var below0 = (bottle.position.y - bb0.min.y) / Math.max(0.001, bottle.scale.x);
    function ct(c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
    function face(c1, c2, sx, sy) { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); var rg = g.createRadialGradient(64 * sx, 64 * sy, 2, 64 * sx, 64 * sy, 30); rg.addColorStop(0, 'rgba(255,204,140,.28)'); rg.addColorStop(1, 'rgba(255,204,140,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return c; }
    var cube = new THREE.CubeTexture([face('#2e2216', '#090705', .3, .3), face('#3a2e1c', '#080605', .7, .3), face('#46361e', '#1a140e', .5, .8), face('#100c09', '#040302', .5, .2), face('#2a2018', '#080706', .35, .35), face('#14110c', '#040302', .6, .35)]);
    cube.needsUpdate = true; scene.environment = cube;
    scene.add(new THREE.AmbientLight(0x140f0c, 0.22));
    var key = new THREE.DirectionalLight(0xffd39a, 1.7); key.position.set(4, 6, 5);
    if (!lite) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -8; key.shadow.camera.right = 8; key.shadow.camera.top = 8; key.shadow.camera.bottom = -8; key.shadow.bias = -0.0004; }
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xff7a1e, 1.0); rim.position.set(-5, 3, -4); scene.add(rim);
    var fill = new THREE.DirectionalLight(0x2e3a46, 0.08); fill.position.set(-3, 1, 5); scene.add(fill);
    var spot = new THREE.SpotLight(0xffd8a6, lite ? 0 : 2.2, 18, 0.5, 0.6, 1.2); spot.position.set(3, 6.5, 2.5); spot.target.position.set(1.2, 0, -1.5); scene.add(spot); scene.add(spot.target);
    if (!lite) { spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; }
    var berryLight = new THREE.PointLight(0xc87a1a, 0.7, 7); berryLight.position.set(2.4, 1.2, -3.0); scene.add(berryLight);
    function noiseTex(base, spots, n) { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (var i = 0; i < n; i++) { g.fillStyle = spots[i % spots.length]; g.globalAlpha = .12 + Math.random() * .25; g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 7, 2 + Math.random() * 7); } g.globalAlpha = 1; var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
    var soilTex = noiseTex('#100d07', ['#090603', '#18120a', '#20180c', '#0d0a05'], 2000); soilTex.repeat.set(8, 8);
    var barkTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#2e1e0d'; g.fillRect(0, 0, 256, 256); for (var i = 0; i < 240; i++) { g.strokeStyle = Math.random() < .6 ? 'rgba(10,6,2,.8)' : 'rgba(88,60,32,.5)'; g.lineWidth = 1 + Math.random() * 3.5; var x = Math.random() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() - .5) * 26, 256); g.stroke(); } var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); return t; })();
    var trunkTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#1e1408'; g.fillRect(0, 0, 256, 256); for (var i = 0; i < 220; i++) { g.strokeStyle = Math.random() < .65 ? 'rgba(6,4,2,.85)' : 'rgba(70,48,24,.45)'; g.lineWidth = 1 + Math.random() * 3; var x = Math.random() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() - .5) * 14, 256); g.stroke(); } var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 4); return t; })();
    var cutTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#52361e'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#7e5e3a'; g.beginPath(); g.arc(128, 128, 124, 0, 6.283); g.fill(); g.fillStyle = '#52361e'; g.beginPath(); g.arc(128, 128, 112, 0, 6.283); g.fill(); for (var r = 8; r < 110; r += 6) { g.strokeStyle = (r % 12 < 6) ? '#332112' : '#422a18'; g.lineWidth = 1.8; g.beginPath(); g.arc(128 + (Math.random() - .5) * 3, 128 + (Math.random() - .5) * 3, r + (Math.random() - .5) * 2, 0, 6.283); g.stroke(); } g.strokeStyle = '#26170b'; g.lineWidth = 2.2; for (var k = 0; k < 5; k++) { var a = Math.random() * 6.283; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } return ct(c); })();
    var plankTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#261c10'; g.fillRect(0, 0, 256, 256); for (var p = 0; p < 4; p++) { g.fillStyle = p % 2 ? '#302414' : '#241a0e'; g.fillRect(0, p * 64 + 2, 256, 60); g.strokeStyle = 'rgba(6,4,2,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, p * 64); g.lineTo(256, p * 64); g.stroke(); for (var i = 0; i < 40; i++) { g.strokeStyle = 'rgba(14,9,4,.4)'; g.lineWidth = 1; var y = p * 64 + 4 + Math.random() * 56; g.beginPath(); g.moveTo(Math.random() * 256, y); g.lineTo(Math.random() * 256, y + (Math.random() - .5) * 4); g.stroke(); } g.fillStyle = '#120b05'; g.beginPath(); g.arc(14, p * 64 + 32, 3, 0, 6.283); g.arc(242, p * 64 + 32, 3, 0, 6.283); g.fill(); } var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
    var leafTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); g.clearRect(0, 0, 64, 64); g.fillStyle = '#5a4a22'; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(54, 26, 32, 60); g.quadraticCurveTo(10, 26, 32, 4); g.fill(); g.strokeStyle = 'rgba(30,24,10,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 6); g.lineTo(32, 58); g.stroke(); return ct(c); })();
    function terrainH(x, z) {
      var h = Math.sin(x * 0.55) * Math.cos(z * 0.48) * 0.18 + Math.sin(x * 1.7 + 2.1) * Math.cos(z * 1.3 + 0.7) * 0.08 + Math.sin(x * 3.7) * Math.sin(z * 3.1) * 0.035;
      var d1 = Math.hypot(x - 1.9, z + 2.6), d2 = Math.hypot(x + 2.6, z + 3.6), d3 = Math.hypot(x, z - 0.2);
      var flat = Math.min(1, Math.max(0, (d1 - 1.0) / 0.8)) * Math.min(1, Math.max(0, (d2 - 1.2) / 0.8)) * Math.min(1, Math.max(0, (d3 - 1.0) / 0.8));
      return h * flat;
    }
    var gGeo = new THREE.PlaneGeometry(48, 48, 120, 120); gGeo.rotateX(-Math.PI / 2);
    var gp = gGeo.attributes.position;
    for (var i = 0; i < gp.count; i++) gp.setY(i, terrainH(gp.getX(i), gp.getZ(i)));
    gGeo.computeVertexNormals();
    var ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ map: soilTex, color: 0xffffff, roughness: 1 }));
    ground.position.y = -0.975; ground.receiveShadow = true; scene.add(ground);
    function gy(x, z) { return -0.975 + terrainH(x, z); }
    // ПЕНЬ прежних пропорций
    var stump = new THREE.Group(); stump.name = 'envStump';
    var barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: .08, color: 0x7e5e3a, roughness: .95 });
    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(.42, .56, .42, 32, 4), barkMat);
    trunk.position.y = .21; trunk.castShadow = true; trunk.receiveShadow = true; stump.add(trunk);
    var top = new THREE.Mesh(new THREE.CircleGeometry(.42, 32), new THREE.MeshStandardMaterial({ map: cutTex, color: 0xffffff, roughness: .85 }));
    top.rotation.x = -Math.PI / 2; top.position.y = .421; top.receiveShadow = true; stump.add(top);
    var rimT = new THREE.Mesh(new THREE.TorusGeometry(.42, .025, 8, 32), barkMat); rimT.rotation.x = Math.PI / 2; rimT.position.y = .42; stump.add(rimT);
    for (var i = 0; i < 5; i++) { var a = i / 5 * 6.283; var root = new THREE.Mesh(new THREE.CylinderGeometry(.08, .035, .4, 8), barkMat); root.position.set(Math.cos(a) * .52, .03, Math.sin(a) * .52); root.rotation.z = Math.cos(a) * 1.2; root.rotation.x = Math.sin(a) * 1.2; root.castShadow = true; stump.add(root); }
    stump.position.set(1.9, gy(1.9, -2.6), -2.6); scene.add(stump);
    var stumpTopY = stump.position.y + .42;
    var aoTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'); var gr = g.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(15,9,4,.55)'); gr.addColorStop(1, 'rgba(15,9,4,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return ct(c); })();
    var ao = new THREE.Mesh(new THREE.PlaneGeometry(.8, .55), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false }));
    ao.rotation.x = -Math.PI / 2; ao.position.set(1.9, stumpTopY + .005, -2.6); scene.add(ao);
    // КАКАО-БОБЫ + ШОКОЛАД на срезе и вокруг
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
    var beanMats = [0x3a2313, 0x2b1608, 0x4a2c17].map(function (c) { return new THREE.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .9, clearcoatRoughness: .2, bumpMap: beanBump, bumpScale: .012, envMapIntensity: 1.4 }); });
    var BGEO = beanGeo();
    function bean(x, y, z, s, ry) { var m = new THREE.Mesh(BGEO, beanMats[Math.floor(Math.random() * 3)]); m.scale.setScalar(s); m.position.set(x, y, z); m.rotation.set(Math.random() * .6 - .3, ry, Math.random() * .6 - .3); m.castShadow = true; scene.add(m); return m; }
    bean(1.68, stumpTopY + .03, -2.4, .075, .4); bean(2.14, stumpTopY + .03, -2.44, .065, 1.2); bean(2.02, stumpTopY + .03, -2.82, .08, 2.1); bean(1.72, stumpTopY + .03, -2.78, .06, .9); bean(2.2, stumpTopY + .03, -2.62, .07, 1.6);
    bean(1.2, gy(1.2, -1.9) + .035, -1.9, .08, .3); bean(2.7, gy(2.7, -2.1) + .035, -2.1, .075, 1.7); bean(2.4, gy(2.4, -3.3) + .035, -3.3, .085, 2.6); bean(1.3, gy(1.3, -3.4) + .035, -3.4, .07, .8); bean(3.1, gy(3.1, -2.9) + .035, -2.9, .08, 1.1); bean(1.0, gy(1.0, -2.8) + .035, -2.8, .065, 2.2); bean(2.9, gy(2.9, -3.6) + .035, -3.6, .07, .5); bean(1.6, gy(1.6, -1.5) + .035, -1.5, .06, 1.9);
    var chocMat = new THREE.MeshPhysicalMaterial({ color: 0x1e1005, roughness: .18, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.6 });
    function shard(x, y, z, s, ry) { var sh = new THREE.Shape(); sh.moveTo(-s / 2, -s * .31); sh.lineTo(s / 2, -s * .31); sh.lineTo(s / 2, s * .31); sh.lineTo(-s / 2, s * .31); sh.closePath(); var g = new THREE.ExtrudeGeometry(sh, { depth: s * .38, bevelEnabled: true, bevelThickness: s * .06, bevelSize: s * .06, bevelSegments: 3 }); var m = new THREE.Mesh(g, chocMat); m.position.set(x, y, z); m.rotation.set(-Math.PI / 2 + .1, ry, 0); m.castShadow = true; scene.add(m); }
    shard(2.16, stumpTopY + .04, -2.72, .15, .5); shard(1.66, stumpTopY + .04, -2.56, .12, 1.4); shard(2.9, gy(2.9, -1.7) + .04, -1.7, .14, .2); shard(1.15, gy(1.15, -3.1) + .04, -3.1, .12, 2.4);
    // ЛЕС густой + ЛИСТЬЯ
    var woodMat = new THREE.MeshStandardMaterial({ map: trunkTex, color: 0x7a5e3e, roughness: 1 });
    var branchMat = new THREE.MeshStandardMaterial({ color: 0x20160a, roughness: .9 });
    var berryMat = new THREE.MeshStandardMaterial({ color: 0xa06016, roughness: .45, emissive: 0x4a2804, emissiveIntensity: .35 });
    var berryMat2 = new THREE.MeshStandardMaterial({ color: 0xc07a1e, roughness: .4, emissive: 0x5a3206, emissiveIntensity: .4 });
    var leafMat = new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: .3, side: THREE.DoubleSide, color: 0x8a7a40, roughness: .9 });
    var sway = []; var fallLeaves = [];
    function berryCluster(parent, p, n) { var cl = new THREE.Group(); for (var k = 0; k < n; k++) { var b = new THREE.Mesh(new THREE.SphereGeometry(.022 + Math.random() * .02, 8, 6), Math.random() < .5 ? berryMat : berryMat2); b.position.set((Math.random() - .5) * .14, (Math.random() - .5) * .16, (Math.random() - .5) * .14); b.castShadow = true; cl.add(b); } cl.position.copy(p); parent.add(cl); }
    function leavesOn(parent, p, n) { for (var k = 0; k < n; k++) { var lf = new THREE.Mesh(new THREE.PlaneGeometry(.14, .14), leafMat); lf.position.copy(p).add(new THREE.Vector3((Math.random() - .5) * .3, (Math.random() - .5) * .25, (Math.random() - .5) * .3)); lf.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); parent.add(lf); } }
    function tree(px, pz, h, lean, r) {
      var g = new THREE.Group(); var pts = [];
      for (var i = 0; i <= 7; i++) { var t = i / 7; pts.push(new THREE.Vector3(Math.sin(t * 1.9) * lean, t * h, Math.cos(t * 1.4) * lean * .6)); }
      var curve = new THREE.CatmullRomCurve3(pts);
      var tm = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, r, 8), woodMat); tm.castShadow = true; tm.receiveShadow = true; g.add(tm);
      for (var b = 0; b < 5; b++) { var tt = .35 + Math.random() * .6; var p = curve.getPoint(tt); var dir = new THREE.Vector3((Math.random() - .5) * 2.2, .4 + Math.random() * .9, (Math.random() - .5) * 1.8); var bp = [p.clone(), p.clone().add(dir.clone().multiplyScalar(.5)), p.clone().add(dir)]; var bc = new THREE.CatmullRomCurve3(bp); var bm = new THREE.Mesh(new THREE.TubeGeometry(bc, 12, .022, 6), branchMat); bm.castShadow = true; g.add(bm); berryCluster(g, bp[2], 5 + Math.floor(Math.random() * 5)); leavesOn(g, bp[2], 3 + Math.floor(Math.random() * 3)); leavesOn(g, bp[1], 2); }
      g.position.set(px, gy(px, pz) - .05, pz); g.rotation.y = Math.random() * 6.28;
      scene.add(g); sway.push({ g: g, base: g.rotation.z, ph: Math.random() * 6.28 });
    }
    var TP = [[-3.4, -4.6, 4.6, .3, .1], [-1.6, -6.2, 5.4, .2, .12], [0.6, -7.0, 5.8, .25, .13], [2.9, -5.0, 5.0, .3, .11], [4.4, -6.6, 5.6, .2, .12], [-5.2, -6.0, 5.2, .25, .12], [-4.6, -8.4, 6.2, .2, .14], [1.8, -9.0, 6.6, .22, .15], [5.6, -8.2, 6.0, .25, .13], [-2.4, -9.6, 6.8, .2, .15], [3.8, -10.4, 7.0, .22, .16], [-6.4, -9.0, 6.4, .24, .14], [-7.6, -7.4, 5.8, .2, .13], [7.0, -7.0, 5.6, .22, .12], [-0.8, -11.5, 7.4, .2, .17], [2.6, -12.2, 7.6, .22, .17], [-4.0, -12.0, 7.2, .2, .16], [6.2, -11.0, 7.0, .24, .16], [-8.6, -10.5, 6.8, .22, .15], [8.4, -9.8, 6.6, .24, .15]];
    TP.forEach(function (t) { tree(t[0], t[1], t[2], t[3], t[4]); });
    function spike(px, pz, ry, len) {
      var g = new THREE.Group(); var pts = [];
      for (var i = 0; i <= 6; i++) { var t = i / 6; pts.push(new THREE.Vector3(Math.sin(t * 2.2) * .3 * t, t * len, Math.cos(t * 1.7) * .18 * t)); }
      var curve = new THREE.CatmullRomCurve3(pts);
      var tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .02, 6), branchMat); tube.castShadow = true; g.add(tube);
      for (var b = 0; b < 6; b++) { berryCluster(g, curve.getPoint(.3 + b * .12), 4 + Math.floor(Math.random() * 4)); leavesOn(g, curve.getPoint(.35 + b * .11), 2); }
      g.position.set(px, gy(px, pz), pz); g.rotation.y = ry; g.rotation.z = (Math.random() - .5) * .4;
      scene.add(g); sway.push({ g: g, base: g.rotation.z, ph: Math.random() * 6.28 });
    }
    spike(2.5, -3.2, -.6, 2.4); spike(3.2, -3.9, .4, 2.8); spike(-2.3, -3.6, .9, 2.2); spike(-1.2, -4.4, -.3, 2.0); spike(-3.6, -2.6, .5, 1.8); spike(4.0, -2.4, -.8, 2.1); spike(-4.6, -3.4, .7, 2.3); spike(5.0, -3.6, -.5, 2.5);
    for (var fl = 0; fl < (lite ? 8 : 20); fl++) { var lf2 = new THREE.Mesh(new THREE.PlaneGeometry(.12, .12), leafMat); lf2.position.set((Math.random() - .5) * 10, Math.random() * 3, -1 - Math.random() * 7); scene.add(lf2); fallLeaves.push({ m: lf2, ph: Math.random() * 6.28, sp: .12 + Math.random() * .15, x0: lf2.position.x }); }
    for (var k = 0; k < 24; k++) { var sx = (Math.random() - .5) * 14, sz = -1 - Math.random() * 10; var st2 = new THREE.Mesh(new THREE.CylinderGeometry(.018 + Math.random() * .025, .012, .8 + Math.random() * 1.0, 6), branchMat); st2.position.set(sx, gy(sx, sz) + .03, sz); st2.rotation.set(Math.PI / 2 + (Math.random() - .5) * .3, Math.random() * 6.28, (Math.random() - .5) * .3); st2.castShadow = true; scene.add(st2); }
    for (var lg = 0; lg < 4; lg++) { var lx = -4.2 + lg * 3.2, lz = -2.2 - lg * 1.2; var log = new THREE.Mesh(new THREE.CylinderGeometry(.14 + lg * .02, .17 + lg * .02, 2.0 + lg * .3, 10), woodMat); log.position.set(lx, gy(lx, lz) + .15, lz); log.rotation.z = Math.PI / 2; log.rotation.y = .5 + lg * .8; log.castShadow = true; log.receiveShadow = true; scene.add(log); }
    var crateMat = new THREE.MeshStandardMaterial({ map: plankTex, color: 0x90704e, roughness: .9 });
    var crate = new THREE.Mesh(new THREE.BoxGeometry(1.5, .9, 1.0), crateMat);
    crate.position.set(-2.6, gy(-2.6, -3.6) + .45, -3.6); crate.rotation.y = .4; crate.castShadow = true; crate.receiveShadow = true; scene.add(crate);
    var crate2 = crate.clone(); crate2.scale.setScalar(.7); crate2.position.set(-1.7, gy(-1.7, -4.2) + .32, -4.2); crate2.rotation.y = -.3; scene.add(crate2);
    var crate3 = crate.clone(); crate3.scale.setScalar(.55); crate3.position.set(-2.5, gy(-2.6, -3.6) + .9 + .25, -3.55); crate3.rotation.y = .9; scene.add(crate3);
    var crate4 = crate.clone(); crate4.scale.setScalar(.8); crate4.position.set(-4.4, gy(-4.4, -4.6) + .36, -4.6); crate4.rotation.set(.12, 1.2, .1); scene.add(crate4);
    var crate5 = crate.clone(); crate5.scale.setScalar(.6); crate5.position.set(3.6, gy(3.6, -4.4) + .27, -4.4); crate5.rotation.y = -.7; scene.add(crate5);
    // ТУМАН у земли, дым, пыль, лучи — БЕЗ стены
    var fogTex = (function () { var c = document.createElement('canvas'); c.width = 256; c.height = 128; var g = c.getContext('2d'); var gr = g.createRadialGradient(128, 64, 8, 128, 64, 120); gr.addColorStop(0, 'rgba(170,156,136,.55)'); gr.addColorStop(1, 'rgba(170,156,136,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); return ct(c); })();
    var groundFog = [];
    for (var f = 0; f < (lite ? 3 : 5); f++) { var fm = new THREE.Mesh(new THREE.PlaneGeometry(20, 9), new THREE.MeshBasicMaterial({ map: fogTex, transparent: true, opacity: .14 + f * .025, depthWrite: false, side: THREE.DoubleSide })); fm.rotation.x = -Math.PI / 2; fm.position.set((f - 2) * 2.8, -0.58 + f * .16, -2 - f * 1.5); fm.renderOrder = 2; scene.add(fm); groundFog.push({ m: fm, sp: .05 + f * .03, ph: f * 2.1 }); }
    var smokeTex = (function () { var c = document.createElement('canvas'); c.width = 256; c.height = 512; var g = c.getContext('2d'); g.clearRect(0, 0, 256, 512); for (var i = 0; i < 26; i++) { g.strokeStyle = 'rgba(232,214,186,' + (0.05 + Math.random() * 0.10) + ')'; g.lineWidth = 6 + Math.random() * 22; g.beginPath(); var x = 128 + (Math.random() - .5) * 60, y = 500; g.moveTo(x, y); for (var s2 = 0; s2 < 5; s2++) { y -= 90; x += (Math.random() - .5) * 90; g.quadraticCurveTo(x + (Math.random() - .5) * 60, y + 45, x, y); } g.stroke(); } return ct(c); })();
    var smokeGroup = new THREE.Group(); scene.add(smokeGroup);
    var ribbons = []; var nR = lite ? 2 : 4;
    for (var r = 0; r < nR; r++) { var m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide })); m.position.set((Math.random() - .5) * .8, (Math.random() - .5) * .4, (Math.random() - .5) * .6); m.rotation.y = Math.random() * 6.28; m.renderOrder = 5; smokeGroup.add(m); ribbons.push({ m: m, sp: .12 + Math.random() * .2, ph: Math.random() * 6.28, base: m.rotation.y }); }
    var dustN = lite ? 40 : 140;
    var dGeo = new THREE.BufferGeometry(); var dPos = new Float32Array(dustN * 3); var dSeed = [];
    for (var d = 0; d < dustN; d++) { dPos[d * 3] = (Math.random() - .5) * 14; dPos[d * 3 + 1] = Math.random() * 4.5 - 0.8; dPos[d * 3 + 2] = (Math.random() - .5) * 12 - 1; dSeed.push(Math.random() * 6.28); }
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    var dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: 0xd8c8a8, size: .018, transparent: true, opacity: .32, depthWrite: false }));
    scene.add(dust);
    // extra ash/embers
    var ashN = lite ? 20 : 70;
    var aGeo = new THREE.BufferGeometry(); var aPos = new Float32Array(ashN * 3); var aSeed = [];
    for (var ai = 0; ai < ashN; ai++) { aPos[ai * 3] = (Math.random() - .5) * 10; aPos[ai * 3 + 1] = Math.random() * 3.5 - 0.4; aPos[ai * 3 + 2] = (Math.random() - .5) * 9 - 1; aSeed.push(Math.random() * 6.28); }
    aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
    var ash = new THREE.Points(aGeo, new THREE.PointsMaterial({ color: 0xc87a2a, size: .014, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(ash);
    var rayTex = (function () { var c = document.createElement('canvas'); c.width = 64; c.height = 256; var g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,196,120,.35)'); gr.addColorStop(1, 'rgba(255,196,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); return ct(c); })();
    var rays = [];
    for (var q = 0; q < (lite ? 1 : 3); q++) { var ray = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 8), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); ray.position.set(1.6 + q * 1.4, 2.8, -2.4 - q * .8); ray.rotation.z = -.45; ray.rotation.y = .3; scene.add(ray); rays.push(ray); }
    bottle.traverse(function (o) { if (o.isMesh) o.castShadow = !lite && o.name !== 'glass' && o.name !== 'label'; });
    var A = {
      hero: { cam: [0, 0.15, 7.6], look: [0, 0, 0], bot: [0, 0.05, 0.2], s: 1.0 },
      anatomy: { cam: [3.4, 0.9, 6.2], look: [0.2, 0.1, -0.6], bot: [0.75, 0.15, 0], s: 0.85 },
      spray: { cam: [-2.6, 0.5, 6.6], look: [0, 0.1, -0.4], bot: [0.95, 0.05, 0.1], s: 0.95 },
      notes: { cam: [-3.6, 1.2, 5.6], look: [-0.4, 0, -1.2], bot: [-0.95, 0, 0.1], s: 0.85 },
      details: { cam: [2.2, 1.6, 5.8], look: [0.4, 0.2, -1.4], bot: [0.6, 0.15, 0], s: 0.85 },
      order: { cam: [2.6, 0.75, 1.6], look: [1.9, stumpTopY + 0.5, -2.6], bot: [1.9, stumpTopY + 0.02, -2.6], s: 0.9 }
    };
    var ids = ['hero', 'anatomy', 'spray', 'notes', 'details', 'order'];
    function weights() { var vh = Math.max(1, innerHeight); var w = {}, tot = 0; ids.forEach(function (id) { var el = document.getElementById(id); if (!el) return; var r = el.getBoundingClientRect(); var ov = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (ov <= 0) return; var v = Math.min(1, ov / vh); w[id] = v; tot += v; }); if (tot <= 0) return { hero: 1 }; for (var k in w) w[k] /= tot; return w; }
    var camP = new THREE.Vector3(0, 0.15, 7.6), camL = new THREE.Vector3(0, 0, 0), botP = new THREE.Vector3(0, 0.05, 0.2), botS = 1;
    var land = { y: stumpTopY + 1.4, vy: 0, contact: false, revealed: false };
    var mx = 0;
    window.addEventListener('pointermove', function (e) { mx = (e.clientX / innerWidth - .5) * 2; }, { passive: true });
    var orderEl = document.getElementById('order');
    N.envPose = function () {
      scene.background.setHex(BG); scene.fog.color.setHex(FG); scene.fog.density = 0.14; renderer.toneMappingExposure = 0.74;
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
      var bob = reduce ? 0 : Math.sin(t * 0.0016) * (ow > 0.35 ? 0.006 : 0.02);
      if (ow > 0.35) {
        var target = stumpTopY + below0 * botS + 0.02;
        var disp = land.y - target, acc = -60 * disp - 7 * land.vy;
        land.vy += acc * (1 / 60); land.y += land.vy * (1 / 60);
        if (!land.contact && Math.abs(disp) < 0.02) land.contact = true;
        if (land.contact && !land.revealed && Math.abs(land.vy) < 0.05) { land.revealed = true; if (orderEl) orderEl.classList.add('order-revealed'); }
        tb[0] = 1.9; tb[1] = land.y; tb[2] = -2.6;
      } else { land.contact = false; land.revealed = false; land.y = tb[1] + below0 * botS + 0.6; if (orderEl) orderEl.classList.remove('order-revealed'); }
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
      sway.forEach(function (s) { s.g.rotation.z = s.base + (reduce ? 0 : Math.sin(t * .4 + s.ph) * .02); });
      groundFog.forEach(function (f) { f.m.position.x = Math.sin(t * f.sp + f.ph) * 2.4; f.m.material.opacity = .12 + Math.sin(t * .23 + f.ph) * .05; });
      fallLeaves.forEach(function (f) { if (reduce) return; f.m.position.y -= f.sp * dt; f.m.position.x = f.x0 + Math.sin(t * .6 + f.ph) * .5; f.m.rotation.x += dt * .8; f.m.rotation.z += dt * .5; if (f.m.position.y < gy(f.m.position.x, f.m.position.z) + .02) { f.m.position.y = 3 + Math.random(); f.x0 = (Math.random() - .5) * 10; f.m.position.x = f.x0; } });
      if (!reduce) {
        var p = dust.geometry.attributes.position; for (var i = 0; i < dustN; i++) { p.array[i * 3 + 1] += Math.sin(t * .3 + dSeed[i]) * .0007; p.array[i * 3] += Math.cos(t * .2 + dSeed[i]) * .0009; } p.needsUpdate = true;
        var ap2 = ash.geometry.attributes.position; for (var j = 0; j < ashN; j++) { ap2.array[j * 3 + 1] += .0008 + Math.sin(t * .5 + aSeed[j]) * .0004; ap2.array[j * 3] += Math.cos(t * .25 + aSeed[j]) * .0007; if (ap2.array[j * 3 + 1] > 3.2) ap2.array[j * 3 + 1] = -0.4; } ap2.needsUpdate = true;
      }
      rays.forEach(function (r, i) { r.material.opacity = .12 + Math.sin(t * .5 + i) * .06; });
      berryLight.intensity = .65 + Math.sin(t * .8) * .15;
    };
    var st = document.createElement('style');
    st.textContent = 'body{background:#080604 !important;color:#e8dcc4 !important;}'
      + '#scene-canvas{filter:saturate(1.15) contrast(1.1) brightness(.96);}'
      + 'h1,h2,h3,h4,h5,p,li,span,em,strong,label,.section-number,.callout,.note-group,.detail{color:#e8dcc4 !important;}'
      + 'a,.btn,button{color:#d9a441 !important;}'
      + '.site-header,header{background:rgba(8,6,4,.86) !important;backdrop-filter:blur(10px);border-bottom:1px solid rgba(217,164,65,.16) !important;}'
      + 'section{background:transparent !important;}'
      + '.note-group,.detail,#orderForm{background:rgba(18,13,8,.82) !important;border:1px solid rgba(217,164,65,.2) !important;}'
      + 'input,textarea{background:rgba(8,6,4,.76) !important;color:#e8dcc4 !important;border:1px solid rgba(217,164,65,.32) !important;}'
      + '::placeholder{color:rgba(232,220,196,.42) !important;}'
      + 'html{scrollbar-color:#a67c52 #100d09;scrollbar-width:thin;}'
      + '::-webkit-scrollbar{width:10px;}::-webkit-scrollbar-track{background:#100d09;}::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #100d09;}::-webkit-scrollbar-thumb:hover{background:#d9a441;}'
      + '::selection{background:rgba(217,164,65,.35);}'
      + '#order::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 42%, rgba(0,0,0,0) 36%, rgba(0,0,0,.62) 100%);}'
      + '#orderForm .form-status{color:#e8dcc4 !important;}';
    document.head.appendChild(st);
    console.info('[env] ' + V + ' lite=' + lite + ' children=' + scene.children.length + ' below0=' + below0.toFixed(2));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
