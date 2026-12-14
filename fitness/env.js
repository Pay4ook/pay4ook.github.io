(function () {
  var V = 'env5';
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
    var BG = 0x0e0a07, FG = 0x140f0a;
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.FogExp2(FG, 0.085);
    renderer.toneMappingExposure = 1.0;
    bottle.updateMatrixWorld(true);
    var bb0 = new THREE.Box3().setFromObject(bottle);
    var below0 = (bottle.position.y - bb0.min.y) / Math.max(0.001, bottle.scale.x);
    var P = { key: 1.7, fog: 0.085, leaves: 12, smoke: 0.5, berry: 0.5, drift: 0.06, quality: !lite };
    var DEF = JSON.parse(JSON.stringify(P));
    function ct(c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
    function face(c1, c2, sx, sy) { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); var rg = g.createRadialGradient(64 * sx, 64 * sy, 2, 64 * sx, 64 * sy, 30); rg.addColorStop(0, 'rgba(255,204,140,.35)'); rg.addColorStop(1, 'rgba(255,204,140,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return c; }
    var cube = new THREE.CubeTexture([face('#3a2c1c', '#0d0a08', .3, .3), face('#4a3a24', '#0b0908', .7, .3), face('#5a4630', '#241c14', .5, .8), face('#140f0b', '#050403', .5, .2), face('#35291c', '#0a0908', .35, .35), face('#1a1510', '#050403', .6, .35)]);
    cube.needsUpdate = true; scene.environment = cube;
    scene.add(new THREE.AmbientLight(0x2a2018, 0.5));
    scene.add(new THREE.HemisphereLight(0x3a2c1c, 0x1a1410, 0.5));
    var key = new THREE.DirectionalLight(0xffd9a0, P.key); key.position.set(4, 6, 5);
    if (!lite) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -8; key.shadow.camera.right = 8; key.shadow.camera.top = 8; key.shadow.camera.bottom = -8; key.shadow.bias = -0.0004; }
    scene.add(key);
    var rim = new THREE.DirectionalLight(0xff8c2e, 1.1); rim.position.set(-5, 3, -4); scene.add(rim);
    var fill = new THREE.DirectionalLight(0x4a5a6a, 0.18); fill.position.set(-3, 1, 5); scene.add(fill);
    var spot = new THREE.SpotLight(0xffe0b0, lite ? 0 : 1.6, 18, 0.5, 0.6, 1.2); spot.position.set(3, 6.5, 2.5); spot.target.position.set(1.2, 0, -1.5); scene.add(spot); scene.add(spot.target);
    if (!lite) { spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; }
    var berryLight = new THREE.PointLight(0xd08a24, 0.8, 7); berryLight.position.set(2.4, 1.2, -3.0); scene.add(berryLight);
    function noiseTex(base, spots, n) { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (var i = 0; i < n; i++) { g.fillStyle = spots[i % spots.length]; g.globalAlpha = .12 + Math.random() * .25; g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 7, 2 + Math.random() * 7); } g.globalAlpha = 1; var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
    var soilTex = noiseTex('#1a140c', ['#100c06', '#241a0e', '#2e2212', '#161008'], 1800); soilTex.repeat.set(8, 8);
    var barkTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#33220f'; g.fillRect(0, 0, 256, 256); for (var i = 0; i < 240; i++) { g.strokeStyle = Math.random() < .6 ? 'rgba(12,7,3,.75)' : 'rgba(96,68,38,.5)'; g.lineWidth = 1 + Math.random() * 3.5; var x = Math.random() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() - .5) * 26, 256); g.stroke(); } var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); return t; })();
    var trunkTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#2e2010'; g.fillRect(0, 0, 256, 256); for (var i = 0; i < 200; i++) { g.strokeStyle = Math.random() < .6 ? 'rgba(10,6,2,.8)' : 'rgba(96,68,34,.55)'; g.lineWidth = 1 + Math.random() * 3; var x = Math.random() * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() - .5) * 14, 256); g.stroke(); } var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 4); return t; })();
    var cutTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#5d4028'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8a6a45'; g.beginPath(); g.arc(128, 128, 124, 0, 6.283); g.fill(); g.fillStyle = '#5d4028'; g.beginPath(); g.arc(128, 128, 112, 0, 6.283); g.fill(); for (var r = 8; r < 110; r += 6) { g.strokeStyle = (r % 12 < 6) ? '#3a2716' : '#4a3220'; g.lineWidth = 1.8; g.beginPath(); g.arc(128 + (Math.random() - .5) * 3, 128 + (Math.random() - .5) * 3, r + (Math.random() - .5) * 2, 0, 6.283); g.stroke(); } g.strokeStyle = '#2e1d0e'; g.lineWidth = 2.2; for (var k = 0; k < 5; k++) { var a = Math.random() * 6.283; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } return ct(c); })();
    var plankTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.fillStyle = '#2e2212'; g.fillRect(0, 0, 256, 256); for (var p = 0; p < 4; p++) { g.fillStyle = p % 2 ? '#382a16' : '#2c2010'; g.fillRect(0, p * 64 + 2, 256, 60); g.strokeStyle = 'rgba(8,5,2,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, p * 64); g.lineTo(256, p * 64); g.stroke(); g.fillStyle = '#140d06'; g.beginPath(); g.arc(14, p * 64 + 32, 3, 0, 6.283); g.arc(242, p * 64 + 32, 3, 0, 6.283); g.fill(); } var t = ct(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
    var leafTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); g.clearRect(0, 0, 64, 64); g.fillStyle = '#8a7a3a'; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(54, 26, 32, 60); g.quadraticCurveTo(10, 26, 32, 4); g.fill(); g.strokeStyle = 'rgba(50,40,14,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 6); g.lineTo(32, 58); g.stroke(); return ct(c); })();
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
    var stump = new THREE.Group(); stump.name = 'envStump';
    var barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: .08, color: 0x8a6a45, roughness: .95 });
    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(.42, .56, .42, 32, 4), barkMat);
    trunk.position.y = .21; trunk.castShadow = true; trunk.receiveShadow = true; stump.add(trunk);
    var top = new THREE.Mesh(new THREE.CircleGeometry(.42, 32), new THREE.MeshStandardMaterial({ map: cutTex, color: 0xffffff, roughness: .85 }));
    top.rotation.x = -Math.PI / 2; top.position.y = .421; top.receiveShadow = true; stump.add(top);
    var rimT = new THREE.Mesh(new THREE.TorusGeometry(.42, .025, 8, 32), barkMat); rimT.rotation.x = Math.PI / 2; rimT.position.y = .42; stump.add(rimT);
    for (var i = 0; i < 5; i++) { var a = i / 5 * 6.283; var root = new THREE.Mesh(new THREE.CylinderGeometry(.08, .035, .4, 8), barkMat); root.position.set(Math.cos(a) * .52, .03, Math.sin(a) * .52); root.rotation.z = Math.cos(a) * 1.2; root.rotation.x = Math.sin(a) * 1.2; root.castShadow = true; stump.add(root); }
    stump.position.set(1.9, gy(1.9, -2.6), -2.6); scene.add(stump);
    var stumpTopY = stump.position.y + .42;
    var aoTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'); var gr = g.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(20,12,6,.5)'); gr.addColorStop(1, 'rgba(20,12,6,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return ct(c); })();
    var ao = new THREE.Mesh(new THREE.PlaneGeometry(.8, .55), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false }));
    ao.rotation.x = -Math.PI / 2; ao.position.set(1.9, stumpTopY + .005, -2.6); scene.add(ao);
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
    var chocMat = new THREE.MeshPhysicalMaterial({ color: 0x241206, roughness: .18, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.6 });
    function shard(x, y, z, s, ry) { var sh = new THREE.Shape(); sh.moveTo(-s / 2, -s * .31); sh.lineTo(s / 2, -s * .31); sh.lineTo(s / 2, s * .31); sh.lineTo(-s / 2, s * .31); sh.closePath(); var g = new THREE.ExtrudeGeometry(sh, { depth: s * .38, bevelEnabled: true, bevelThickness: s * .06, bevelSize: s * .06, bevelSegments: 3 }); var m = new THREE.Mesh(g, chocMat); m.position.set(x, y, z); m.rotation.set(-Math.PI / 2 + .1, ry, 0); m.castShadow = true; scene.add(m); }
    shard(2.16, stumpTopY + .04, -2.72, .15, .5); shard(1.66, stumpTopY + .04, -2.56, .12, 1.4); shard(2.9, gy(2.9, -1.7) + .04, -1.7, .14, .2); shard(1.15, gy(1.15, -3.1) + .04, -3.1, .12, 2.4);
    var woodMat = new THREE.MeshStandardMaterial({ map: trunkTex, color: 0x9a7a52, roughness: 1 });
    var branchMat = new THREE.MeshStandardMaterial({ color: 0x2e2214, roughness: .9 });
    var berryMat = new THREE.MeshStandardMaterial({ color: 0xa85a10, roughness: .5, emissive: 0x3a1e04, emissiveIntensity: P.berry });
    var berryMat2 = new THREE.MeshStandardMaterial({ color: 0xd08a24, roughness: .45, emissive: 0x4a2606, emissiveIntensity: P.berry });
    var leafMat = new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: .3, side: THREE.DoubleSide, color: 0xb0a05a, roughness: .9 });
    var sway = [];
    function berryCluster(parent, p, n) { var cl = new THREE.Group(); for (var k = 0; k < n; k++) { var b = new THREE.Mesh(new THREE.SphereGeometry(.03 + Math.random() * .025, 8, 6), Math.random() < .5 ? berryMat : berryMat2); b.position.set((Math.random() - .5) * .16, (Math.random() - .5) * .18, (Math.random() - .5) * .16); b.castShadow = true; cl.add(b); } cl.position.copy(p); parent.add(cl); }
    function leavesOn(parent, p, n) { for (var k = 0; k < n; k++) { var lf = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16), leafMat); lf.position.copy(p).add(new THREE.Vector3((Math.random() - .5) * .32, (Math.random() - .5) * .26, (Math.random() - .5) * .32)); lf.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); parent.add(lf); } }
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
    var heroLeaves = [];
    for (var hl = 0; hl < 16; hl++) { var hm = new THREE.Mesh(new THREE.PlaneGeometry(.15, .15), leafMat); hm.position.set((Math.random() - .5) * 7, 2.6 + Math.random() * 1.6, -0.5 - Math.random() * 3); hm.visible = false; scene.add(hm); heroLeaves.push({ m: hm, x0: hm.position.x, y0: hm.position.y, ph: Math.random() * 6.28, sp: 2.4 + Math.random() * 1.6, rs: .6 + Math.random() * 1.2 }); }
    for (var k = 0; k < 20; k++) { var sx = (Math.random() - .5) * 14, sz = -1 - Math.random() * 9; var st = new THREE.Mesh(new THREE.CylinderGeometry(.018 + Math.random() * .025, .012, .8 + Math.random() * 1.0, 6), branchMat); st.position.set(sx, gy(sx, sz) + .03, sz); st.rotation.set(Math.PI / 2 + (Math.random() - .5) * .3, Math.random() * 6.28, (Math.random() - .5) * .3); st.castShadow = true; scene.add(st); }
    for (var lg = 0; lg < 3; lg++) { var lx = -4.2 + lg * 3.6, lz = -2.2 - lg * 1.4; var log = new THREE.Mesh(new THREE.CylinderGeometry(.14 + lg * .03, .17 + lg * .03, 2.0 + lg * .4, 10), woodMat); log.position.set(lx, gy(lx, lz) + .15, lz); log.rotation.z = Math.PI / 2; log.rotation.y = .5 + lg * .8; log.castShadow = true; log.receiveShadow = true; scene.add(log); }
    var crateMat = new THREE.MeshStandardMaterial({ map: plankTex, color: 0xa08058, roughness: .9 });
    var crate = new THREE.Mesh(new THREE.BoxGeometry(1.5, .9, 1.0), crateMat);
    crate.position.set(-2.6, gy(-2.6, -3.6) + .45, -3.6); crate.rotation.y = .4; crate.castShadow = true; crate.receiveShadow = true; scene.add(crate);
    var crate2 = crate.clone(); crate2.scale.setScalar(.7); crate2.position.set(-1.7, gy(-1.7, -4.2) + .32, -4.2); crate2.rotation.y = -.3; scene.add(crate2);
    var crate3 = crate.clone(); crate3.scale.setScalar(.55); crate3.position.set(-2.5, gy(-2.6, -3.6) + .9 + .25, -3.55); crate3.rotation.y = .9; scene.add(crate3);
    var crate4 = crate.clone(); crate4.scale.setScalar(.8); crate4.position.set(-4.4, gy(-4.4, -4.6) + .36, -4.6); crate4.rotation.set(.12, 1.2, .1); scene.add(crate4);
    var crate5 = crate.clone(); crate5.scale.setScalar(.6); crate5.position.set(3.6, gy(3.6, -4.4) + .27, -4.4); crate5.rotation.y = -.7; scene.add(crate5);
    var fogTex = (function () { var c = document.createElement('canvas'); c.width = 256; c.height = 128; var g = c.getContext('2d'); var gr = g.createRadialGradient(128, 64, 8, 128, 64, 120); gr.addColorStop(0, 'rgba(190,176,156,.5)'); gr.addColorStop(1, 'rgba(190,176,156,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); return ct(c); })();
    var groundFog = [];
    for (var f = 0; f < (lite ? 2 : 4); f++) { var fm = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), new THREE.MeshBasicMaterial({ map: fogTex, transparent: true, opacity: .12 + f * .03, depthWrite: false, side: THREE.DoubleSide })); fm.rotation.x = -Math.PI / 2; fm.position.set((f - 1.5) * 3, -0.55 + f * .18, -2 - f * 1.6); fm.renderOrder = 2; scene.add(fm); groundFog.push({ m: fm, sp: .05 + f * .03, ph: f * 2.1 }); }
    var smokeTex = (function () { var c = document.createElement('canvas'); c.width = 256; c.height = 512; var g = c.getContext('2d'); g.clearRect(0, 0, 256, 512); for (var i = 0; i < 26; i++) { g.strokeStyle = 'rgba(232,214,186,' + (0.05 + Math.random() * 0.10) + ')'; g.lineWidth = 6 + Math.random() * 22; g.beginPath(); var x = 128 + (Math.random() - .5) * 60, y = 500; g.moveTo(x, y); for (var s2 = 0; s2 < 5; s2++) { y -= 90; x += (Math.random() - .5) * 90; g.quadraticCurveTo(x + (Math.random() - .5) * 60, y + 45, x, y); } g.stroke(); } return ct(c); })();
    var smokeGroup = new THREE.Group(); scene.add(smokeGroup);
    var ribbons = []; var nR = lite ? 2 : 4;
    for (var r = 0; r < nR; r++) { var m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: P.smoke, depthWrite: false, side: THREE.DoubleSide })); m.position.set((Math.random() - .5) * .8, (Math.random() - .5) * .4, (Math.random() - .5) * .6); m.rotation.y = Math.random() * 6.28; m.renderOrder = 5; smokeGroup.add(m); ribbons.push({ m: m, sp: .12 + Math.random() * .2, ph: Math.random() * 6.28, base: m.rotation.y }); }
    var dustN = lite ? 24 : 90;
    var dGeo = new THREE.BufferGeometry(); var dPos = new Float32Array(dustN * 3); var dSeed = [];
    for (var d = 0; d < dustN; d++) { dPos[d * 3] = (Math.random() - .5) * 14; dPos[d * 3 + 1] = Math.random() * 4 - 0.8; dPos[d * 3 + 2] = (Math.random() - .5) * 12 - 1; dSeed.push(Math.random() * 6.28); }
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    var dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: 0xe8d6ba, size: .02, transparent: true, opacity: .28, depthWrite: false }));
    scene.add(dust);
    var rayTex = (function () { var c = document.createElement('canvas'); c.width = 64; c.height = 256; var g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,204,140,.4)'); gr.addColorStop(1, 'rgba(255,204,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); return ct(c); })();
    var rays = [];
    for (var q = 0; q < (lite ? 1 : 3); q++) { var ray = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 8), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: .18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); ray.position.set(1.6 + q * 1.4, 2.8, -2.4 - q * .8); ray.rotation.z = -.45; ray.rotation.y = .3; scene.add(ray); rays.push(ray); }
    bottle.traverse(function (o) { if (o.isMesh) o.castShadow = !lite && o.name !== 'glass' && o.name !== 'label'; });
    var FR = { hero: 0.55, anatomy: 0.68, spray: 0.70, notes: 0.28, details: 0.72, order: 0.66 };
    var YB = { hero: 0.05, anatomy: 0.15, spray: 0.05, notes: 0.0, details: 0.15, order: 0.0 };
    var SC = { hero: 1.0, anatomy: 0.85, spray: 0.95, notes: 0.85, details: 0.85, order: 0.9 };
    var CAM = {
      hero: { cam: [0, 0.15, 7.6], look: [0, 0, 0] },
      anatomy: { cam: [3.4, 0.9, 6.2], look: [0.2, 0.1, -0.6] },
      spray: { cam: [-2.6, 0.5, 6.6], look: [0, 0.1, -0.4] },
      notes: { cam: [-3.6, 1.2, 5.6], look: [-0.4, 0, -1.2] },
      details: { cam: [2.2, 1.6, 5.8], look: [0.4, 0.2, -1.4] },
      order: { cam: [1.3, 1.1, 3.6], look: [1.1, 1.6, -2.6] }
    };
    var ids = ['hero', 'anatomy', 'spray', 'notes', 'details', 'order'];
    function weights() { var vh = Math.max(1, innerHeight); var w = {}, tot = 0; ids.forEach(function (id) { var el = document.getElementById(id); if (!el) return; var r = el.getBoundingClientRect(); var ov = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (ov <= 0) return; var v = Math.min(1, ov / vh); w[id] = v; tot += v; }); if (tot <= 0) return { hero: 1 }; for (var k in w) w[k] /= tot; return w; }
    function xForFrac(f, z) { var v = new THREE.Vector3(f * 2 - 1, 0, 0.5).unproject(camera); var dir = v.sub(camera.position).normalize(); var dist = (z - camera.position.z) / dir.z; return camera.position.x + dir.x * dist; }
    function introEase(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    var heroSteps = [['.hero-step--tagline', .15, .25], ['.hero-step--description', .25, .35], ['.hero-step--actions', .35, .45], ['.hero-step--meta', .45, .55]];
    var camP = new THREE.Vector3(0, 0.15, 7.6), camL = new THREE.Vector3(0, 0, 0), botP = new THREE.Vector3(0, 0.05, 0.2), botS = 1, yaw = 0;
    var land = { y: stumpTopY + 1.4, vy: 0, contact: false, revealed: false };
    var mx = 0;
    window.addEventListener('pointermove', function (e) { mx = (e.clientX / innerWidth - .5) * 2; }, { passive: true });
    var orderEl = document.getElementById('order');
    var heroEl = document.getElementById('hero');
    var notesEl = document.getElementById('notes');
    var notesCopyEl = document.querySelector('.notes__copy');
    var notesGate = false;
    N.envPose = function () {
      scene.background.setHex(BG); scene.fog.color.setHex(FG); scene.fog.density = P.fog; renderer.toneMappingExposure = 1.0;
      key.intensity = P.key; berryMat.emissiveIntensity = P.berry; berryMat2.emissiveIntensity = P.berry;
      var w = weights(), t = performance.now();
      if (notesCopyEl && !notesGate) {
        if (notesEl && notesEl.getBoundingClientRect().top <= 0) {
          notesGate = true; notesCopyEl.classList.add('is-visible'); notesCopyEl.style.opacity = '';
        } else {
          notesCopyEl.style.opacity = '0';
        }
      }
      var tc = [0, 0, 0], tl = [0, 0, 0], ts = 0, frac = 0, yb = 0;
      for (var id in w) { var c = CAM[id]; var g = w[id]; tc[0] += c.cam[0] * g; tc[1] += c.cam[1] * g; tc[2] += c.cam[2] * g; tl[0] += c.look[0] * g; tl[1] += c.look[1] * g; tl[2] += c.look[2] * g; ts += SC[id] * g; frac += FR[id] * g; yb += YB[id] * g; }
      var mob = innerWidth < 768;
      if (!mob && notesEl && panel) {
        var nr = notesEl.getBoundingClientRect();
        panel.classList.toggle('ep-left', nr.top < innerHeight * .55 && nr.bottom > innerHeight * .45);
      }
      if (mob) { frac = 0.5; yb += 2.0; ts *= 0.55; tc[2] += 1.6; }
      var drift = reduce ? 0 : Math.sin(t * 0.0003) * P.drift;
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
      } else {
        land.contact = false; land.revealed = false; land.y = stumpTopY + below0 * botS + 0.8; if (orderEl) orderEl.classList.remove('order-revealed');
        bz = 0.2; bx = xForFrac(frac, bz); by = yb;
      }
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
      N.setExplode(inA ? ap : 0);
      N.applyExplode(N.getExplode());
      N.updateCallouts(ap);
      var cnt = document.getElementById('anatomyCount'); if (cnt) cnt.textContent = ap > 0.75 ? '08' : String(Math.floor(ap * 8)).padStart(2, '0');
      var hp = 0;
      if (heroEl) { var hr = heroEl.getBoundingClientRect(); hp = Math.max(0, Math.min(1, -hr.top / Math.max(1, hr.height - innerHeight))); }
      if (mob) { bottle.visible = hp < .999; smokeGroup.visible = bottle.visible; }
      else { bottle.visible = true; smokeGroup.visible = true; }
      for (var hs = 0; hs < heroSteps.length; hs++) {
        var hb = heroSteps[hs]; var hel = document.querySelector(hb[0]); if (!hel) continue;
        var ho = 0;
        if (hp >= hb[2]) ho = 1;
        else if (hp > hb[1]) ho = introEase((hp - hb[1]) / (hb[2] - hb[1] || 1));
        hel.style.opacity = ho.toFixed(3);
        hel.style.transform = 'translateY(' + (40 * (1 - ho)).toFixed(2) + 'px)';
        hel.classList.toggle('is-active', ho > .02);
      }
      var cue = document.querySelector('.scroll-cue--intro');
      if (cue) { var co = hp < .05 ? 1 - hp * 12 : hp < .18 ? Math.max(0, 1 - (hp - .05) / .13) : 0; cue.style.opacity = co.toFixed(3); }
      var showLeaves = hp > 0.005 && hp < 0.98 && (w.hero || 0) > 0.2;
      for (var li = 0; li < heroLeaves.length; li++) {
        var L = heroLeaves[li];
        L.m.visible = showLeaves && li < P.leaves;
        if (!L.m.visible) continue;
        var fall = hp * L.sp;
        L.m.position.y = L.y0 - fall;
        L.m.position.x = L.x0 + Math.sin(hp * 6 + L.ph) * 0.6;
        L.m.rotation.z = hp * L.rs * 4 + L.ph;
        L.m.rotation.x = hp * L.rs * 2;
        L.m.material.opacity = 1;
      }
      smokeGroup.position.lerp(bottle.position, 0.08);
      var v = new THREE.Vector3(); bottle.getWorldPosition(v); v.project(camera);
      document.documentElement.style.setProperty('--bottle-x', ((v.x * .5 + .5) * innerWidth).toFixed(1) + 'px');
    };
    N.envTick = function (dt) {
      var t = performance.now() * 0.001;
      ribbons.forEach(function (r) { r.m.rotation.y = r.base + t * r.sp; r.m.material.opacity = P.smoke * (0.75 + Math.sin(t * .7 + r.ph) * .28); r.m.position.y = Math.sin(t * .5 + r.ph) * .12; });
      sway.forEach(function (s) { s.g.rotation.z = s.base + (reduce ? 0 : Math.sin(t * .4 + s.ph) * .02); });
      groundFog.forEach(function (f) { f.m.position.x = Math.sin(t * f.sp + f.ph) * 2.4; f.m.material.opacity = .10 + Math.sin(t * .23 + f.ph) * .04; });
      if (!reduce) { var p = dust.geometry.attributes.position; for (var i = 0; i < dustN; i++) { p.array[i * 3 + 1] += Math.sin(t * .3 + dSeed[i]) * .0006; p.array[i * 3] += Math.cos(t * .2 + dSeed[i]) * .0008; } p.needsUpdate = true; }
      rays.forEach(function (r, i) { r.material.opacity = .14 + Math.sin(t * .5 + i) * .06; });
      berryLight.intensity = .7 + Math.sin(t * .8) * .18;
    };
    var panel = document.createElement('div');
    panel.id = 'env-panel';
    panel.innerHTML = '<button type="button" class="ep-title" data-a="toggle" aria-expanded="false">СЦЕНА</button>'
      + '<label>Свет<input type="range" min="0.4" max="3" step="0.05" data-k="key"></label>'
      + '<label>Туман<input type="range" min="0.02" max="0.2" step="0.005" data-k="fog"></label>'
      + '<label>Листья<input type="range" min="0" max="16" step="1" data-k="leaves"></label>'
      + '<label>Дым<input type="range" min="0" max="1" step="0.05" data-k="smoke"></label>'
      + '<label>Ягоды<input type="range" min="0" max="1.5" step="0.05" data-k="berry"></label>'
      + '<label>Дрейф<input type="range" min="0" max="0.2" step="0.01" data-k="drift"></label>'
      + '<label class="ep-row">Тени<input type="checkbox" data-k="quality"></label>'
      + '<div class="ep-btns"><button data-a="reset">Сброс</button><button data-a="rand">Случайно</button><button data-a="export">PNG</button></div>';
    document.body.appendChild(panel);
    function syncPanel() {
      panel.querySelectorAll('input[data-k]').forEach(function (inp) {
        var k = inp.getAttribute('data-k');
        if (inp.type === 'checkbox') inp.checked = !!P[k]; else inp.value = P[k];
      });
    }
    function applyQuality() {
      renderer.shadowMap.enabled = P.quality && !lite;
      key.castShadow = P.quality && !lite;
      spot.castShadow = P.quality && !lite;
      dust.visible = P.quality;
    }
    panel.addEventListener('input', function (e) {
      var inp = e.target; var k = inp.getAttribute && inp.getAttribute('data-k');
      if (!k) return;
      P[k] = inp.type === 'checkbox' ? inp.checked : parseFloat(inp.value);
      if (k === 'quality') applyQuality();
    });
    panel.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (!a) return;
      if (a === 'reset') { P = JSON.parse(JSON.stringify(DEF)); syncPanel(); applyQuality(); }
      if (a === 'toggle') { if (innerWidth < 768) { var opened = panel.classList.toggle('ep-open'); var tt = panel.querySelector('.ep-title'); if (tt) tt.setAttribute('aria-expanded', opened ? 'true' : 'false'); } }
      if (a === 'rand') { P.key = 0.6 + Math.random() * 2.2; P.fog = 0.03 + Math.random() * 0.14; P.leaves = Math.floor(Math.random() * 17); P.smoke = Math.random(); P.berry = Math.random() * 1.4; P.drift = Math.random() * 0.18; syncPanel(); }
      if (a === 'export') {
        var url = null;
        try {
          renderer.render(scene, camera);
          url = renderer.domElement.toDataURL('image/png');
          if ((!url || url.length < 64) && typeof N.snapshot === 'function') url = N.snapshot();
        } catch (err) { url = null; }
        if (url) { var a2 = document.createElement('a'); a2.href = url; a2.download = 'nocturne-scene.png'; a2.click(); }
      }
    });
    syncPanel(); applyQuality();
    var st = document.createElement('style');
    st.textContent = 'body{background:#0e0a07 !important;color:#e8dcc4 !important;}'
      + '#scene-canvas{filter:saturate(1.15) contrast(1.05) brightness(1.05);}'
      + '#heroWordmark{opacity:.55 !important;}'
      + 'h1,h2,h3,h4,h5,p,li,span,em,strong,label,.section-number,.callout,.note-group,.detail{color:#e8dcc4 !important;}'
      + '.details .detail,.details .detail *{color:#f0e4c8 !important;}'
      + 'a,.btn,button{color:#d9a441 !important;}'
      + '.site-header,header{background:rgba(14,10,7,.84) !important;backdrop-filter:blur(10px);border-bottom:1px solid rgba(217,164,65,.18) !important;}'
      + 'section{background:transparent !important;}'
      + '.hero__copy,.anatomy__copy,.spray__copy,.notes__copy,.details__copy{max-width:44% !important;}'
      + '.order__copy{max-width:100% !important;}'
      + '#orderForm{max-width:100% !important;}'
      + '@media (max-width:767px){.hero__copy,.anatomy__copy,.spray__copy,.notes__copy,.details__copy,.order__copy,#orderForm{max-width:100% !important;}}'
      + '.note-group,.detail,#orderForm{background:rgba(24,18,12,.8) !important;border:1px solid rgba(217,164,65,.22) !important;}'
      + 'input,textarea{background:rgba(14,10,7,.72) !important;color:#e8dcc4 !important;border:1px solid rgba(217,164,65,.35) !important;}'
      + '::placeholder{color:rgba(232,220,196,.45) !important;}'
      + 'html{scrollbar-color:#a67c52 #140f0a;scrollbar-width:thin;}'
      + '::-webkit-scrollbar{width:10px;}::-webkit-scrollbar-track{background:#140f0a;}::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #140f0a;}::-webkit-scrollbar-thumb:hover{background:#d9a441;}'
      + '::selection{background:rgba(217,164,65,.35);}'
      + '#order::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 42%, rgba(0,0,0,0) 40%, rgba(0,0,0,.5) 100%);}'
      + '#orderForm .form-status{color:#e8dcc4 !important;}'
      + '#env-panel{position:fixed;right:12px;bottom:12px;z-index:70;width:210px;background:rgba(18,13,9,.92);border:1px solid rgba(217,164,65,.35);border-radius:12px;padding:10px 12px;font:11px/1.5 system-ui;color:#e8dcc4;backdrop-filter:blur(8px);max-height:46vh;overflow:auto;scrollbar-width:thin;scrollbar-color:#a67c52 #140f0a;transition:transform .55s cubic-bezier(.4,0,.2,1);will-change:transform;}'
      + '@media (min-width:768px){#env-panel.ep-left{transform:translateX(calc(-100vw + 234px));}}'
      + '#env-panel::-webkit-scrollbar{width:6px;}#env-panel::-webkit-scrollbar-thumb{background:#a67c52;border-radius:3px;}'
      + '#env-panel .ep-title{display:block;width:100%;flex:0 0 auto;font:600 10px/1 system-ui;letter-spacing:.18em;color:#d9a441;margin:0 0 8px;background:none;border:0;border-radius:0;padding:0;text-align:left;pointer-events:none;}'
      + '#env-panel label{display:block;margin:6px 0;color:#c9b58f;}'
      + '#env-panel input[type=range]{width:100%;accent-color:#d9a441;height:14px;}'
      + '#env-panel .ep-row{display:flex;align-items:center;justify-content:space-between;}'
      + '#env-panel input[type=checkbox]{accent-color:#d9a441;width:14px;height:14px;}'
      + '#env-panel .ep-btns{display:flex;gap:6px;margin-top:8px;}'
      + '#env-panel button{flex:1;background:rgba(217,164,65,.15);border:1px solid rgba(217,164,65,.4);color:#d9a441;border-radius:6px;padding:4px 0;font:600 10px/1.4 system-ui;cursor:pointer;}'
      + '#env-panel button:hover{background:rgba(217,164,65,.3);}'
      + '@media (max-width:767px){'
      + '#env-panel{left:8px;right:8px;bottom:8px;top:auto;width:auto;max-height:none;overflow:visible;display:flex;align-items:center;padding:9px 12px;font-size:10px;line-height:1.2;border-radius:10px;}'
      + '#env-panel .ep-title{display:flex;align-items:center;justify-content:space-between;width:100%;margin:0;padding:3px 0;pointer-events:auto;cursor:pointer;}'
      + '#env-panel .ep-title:after{content:"\\25BE";font-size:12px;line-height:1;color:#d9a441;}'
      + '#env-panel.ep-open .ep-title:after{content:"\\25B4";}'
      + '#env-panel label,#env-panel label.ep-row,#env-panel .ep-btns{display:none;}'
      + '#env-panel.ep-open{display:grid;grid-template-columns:1fr 1fr;column-gap:12px;row-gap:0;padding:8px 10px;}'
      + '#env-panel.ep-open .ep-title{grid-row:1;grid-column:1;justify-content:flex-start;gap:10px;}'
      + '#env-panel.ep-open label.ep-row{grid-row:1;grid-column:2;display:flex;margin:0;justify-content:flex-end;gap:8px;}'
      + '#env-panel.ep-open label{display:block;margin:3px 0 0;font-size:10px;}'
      + '#env-panel input[type=range]{height:12px;margin-top:1px;}'
      + '#env-panel.ep-open .ep-btns{display:flex;grid-row:5;grid-column:1/-1;margin-top:6px;}'
      + '#env-panel button{padding:3px 0;font-size:9px;}'
      + '#hero .hero-step{margin-top:-55px;}'
      + '.scroll-cue--intro{bottom:64px !important;}'
      + '.site-footer{padding-bottom:150px !important;}'
      + '}';
    document.head.appendChild(st);
    console.info('[env] ' + V + ' lite=' + lite + ' children=' + scene.children.length + ' below0=' + below0.toFixed(2));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();