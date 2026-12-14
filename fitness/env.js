(function () {
  var V = 'env7';
  if (window.__noctEnv === V) return;
  window.__noctEnv = V;
  function boot() {
    var N = window.NOCTURNE;
    if (!N || !N.scene || !N.camera || !N.bottle) { setTimeout(boot, 120); return; }
    var THREE = N.THREE, scene = N.scene, camera = N.camera, bottle = N.bottle, renderer = N.renderer;
    var reduce = N.prefersReduced();
    var lite = window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
    var HD = lite ? 0.55 : 1;
    N.envActive = true;
    var oldPanel = document.getElementById('env-panel'); if (oldPanel) oldPanel.remove();
    scene.children.slice().forEach(function (o) {
      if (o === bottle) return;
      if (o.isPoints && o.userData && o.userData.type === 'spray') return;
      scene.remove(o);
    });

    var _seed = 0x9e3779b9;
    function rnd() { _seed = (_seed * 1664525 + 1013904223) >>> 0; return _seed / 4294967296; }
    function rr(a, b) { return a + (b - a) * rnd(); }
    function pick(a) { return a[Math.floor(rnd() * a.length) % a.length]; }

    var BG = 0x0b0806, FG = 0x140f0b;
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.FogExp2(FG, 0.085);
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = !lite;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    bottle.updateMatrixWorld(true);
    var bb0 = new THREE.Box3().setFromObject(bottle);
    var below0 = (bottle.position.y - bb0.min.y) / Math.max(0.001, bottle.scale.x);

    function ct(c, linear) { var t = new THREE.CanvasTexture(c); if (!linear) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
    function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function dim(base, mult) { var w = Math.max(64, Math.round(base * mult)); var h = Math.max(64, Math.round(base * mult)); return [w, h]; }

    // --- environment reflection cube: warm canopy / cold moon / dark forest floor ---
    function face(c1, c2, sx, sy, s) {
      var c = cv(s, s), g = c.getContext('2d');
      var gr = g.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
      g.fillStyle = gr; g.fillRect(0, 0, s, s);
      var rg = g.createRadialGradient(s * sx, s * sy, 2, s * sx, s * sy, s * .48);
      rg.addColorStop(0, 'rgba(255,214,158,.45)'); rg.addColorStop(.4, 'rgba(255,184,110,.16)'); rg.addColorStop(1, 'rgba(255,184,110,0)');
      g.fillStyle = rg; g.fillRect(0, 0, s, s);
      for (var i = 0; i < 90; i++) { g.fillStyle = rnd() < .5 ? 'rgba(0,0,0,.10)' : 'rgba(170,190,210,.05)'; g.fillRect(rnd() * s, rnd() * s, 2 + rnd() * 14, 2 + rnd() * 20); }
      return c;
    }
    var cubeS = lite ? 64 : 128;
    var cube = new THREE.CubeTexture([
      face('#57422b', '#120d09', .3, .28, cubeS), face('#6b5232', '#100b08', .72, .3, cubeS),
      face('#82704a', '#2a2014', .48, .78, cubeS), face('#15110c', '#050403', .5, .2, cubeS),
      face('#463522', '#0a0806', .34, .35, cubeS), face('#231b13', '#050403', .6, .35, cubeS)
    ]);
    cube.needsUpdate = true; scene.environment = cube;

    // --- lights: moon blue / amber key / warm bounce / rim ---
    scene.add(new THREE.AmbientLight(0x2a2018, 0.28));
    scene.add(new THREE.HemisphereLight(0x333c2e, 0x110c08, 0.42));
    var moon = new THREE.DirectionalLight(0xb9cde0, 0.62); moon.position.set(-6, 7, -4); scene.add(moon);
    var key = new THREE.DirectionalLight(0xffd3a0, 1.72); key.position.set(4, 6, 5);
    key.castShadow = !lite; key.shadow.mapSize.set(lite ? 512 : 2048, lite ? 512 : 2048);
    key.shadow.camera.left = -8; key.shadow.camera.right = 8; key.shadow.camera.top = 8; key.shadow.camera.bottom = -8; key.shadow.bias = -0.00035;
    scene.add(key);
    var bounce = new THREE.DirectionalLight(0xb4895b, 0.34); bounce.position.set(-3, 2, 6); scene.add(bounce);
    var rim = new THREE.DirectionalLight(0xff7f2c, 0.78); rim.position.set(-5, 3, -4); scene.add(rim);
    var spot = new THREE.SpotLight(0xffd9aa, lite ? 0 : 2.6, 18, 0.5, 0.7, 1.3);
    spot.position.set(2.6, 6, 2.2); spot.target.position.set(1.4, 0, -1.8); scene.add(spot); scene.add(spot.target);
    spot.castShadow = !lite; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.00035;
    var amberLight = new THREE.PointLight(0xd68624, 0.72, 5.5); amberLight.position.set(2.3, 0.2, -2.2); scene.add(amberLight);
    var moonFill = new THREE.PointLight(0x8aa3c4, 0.36, 13, 2); moonFill.position.set(-4.2, 4.2, -6); scene.add(moonFill);

    // --- high-detail procedural textures ---
    var soilC = cv(dim(1024, HD)[0], dim(1024, HD)[1]); (function () {
      var c = soilC, g = c.getContext('2d'), W = c.width, H = c.height, i;
      g.fillStyle = '#15110a'; g.fillRect(0, 0, W, H);
      var grit = ['#0b0805', '#241b0f', '#2f2413', '#1a1409', '#3a2c17'];
      for (i = 0; i < 5200 * HD; i++) { g.globalAlpha = rr(.06, .3); g.fillStyle = pick(grit); var x = rnd() * W, y = rnd() * H, s = rr(1, 9); g.fillRect(x, y, s, s * rr(.4, 1.2)); }
      g.globalAlpha = 1;
      for (i = 0; i < 185 * HD; i++) {
        var mx = rnd() * W, my = rnd() * H, mr = rr(10, 46);
        var mg = g.createRadialGradient(mx, my, 1, mx, my, mr);
        mg.addColorStop(0, 'rgba(58,82,34,.46)'); mg.addColorStop(.55, 'rgba(42,62,26,.24)'); mg.addColorStop(1, 'rgba(28,38,18,0)');
        g.fillStyle = mg; g.beginPath(); g.ellipse(mx, my, mr, mr * .62, rnd() * 3, 0, 6.283); g.fill();
        for (var f = 0; f < 14; f++) { g.strokeStyle = 'rgba(112,146,54,.26)'; g.lineWidth = .7; g.beginPath(); g.moveTo(mx + rr(-mr, mr), my + rr(-mr * .5, mr * .5)); g.lineTo(mx + rr(-mr, mr), my + rr(-mr * .6, mr * .6)); g.stroke(); }
      }
      for (i = 0; i < 90 * HD; i++) {
        var lx = rnd() * W, ly = rnd() * H, la = rnd() * 6.283, lw = rr(14, 44), lh = rr(7, 18);
        g.save(); g.translate(lx, ly); g.rotate(la);
        g.fillStyle = rnd() < .5 ? 'rgba(104,82,38,.26)' : 'rgba(74,62,32,.3)';
        g.beginPath(); g.ellipse(0, 0, lw, lh, 0, 0, 6.283); g.fill();
        g.strokeStyle = 'rgba(32,24,12,.38)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-lw * .8, 0); g.lineTo(lw * .8, 0); g.stroke();
        for (var v = -2; v <= 2; v++) { g.beginPath(); g.moveTo(v * lw * .28, 0); g.lineTo(v * lw * .3, lh * .65); g.stroke(); }
        g.restore();
      }
      for (i = 0; i < 60 * HD; i++) { g.strokeStyle = 'rgba(16,11,6,.5)'; g.lineWidth = rr(.8, 2.4); g.beginPath(); var rx = rnd() * W, ry = rnd() * H; g.moveTo(rx, ry); g.quadraticCurveTo(rx + rr(-40, 40), ry + rr(-24, 24), rx + rr(-70, 70), ry + rr(-50, 50)); g.stroke(); }
      for (i = 0; i < 180 * HD; i++) { g.fillStyle = rnd() < .5 ? 'rgba(96,92,82,.28)' : 'rgba(62,58,52,.32)'; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, rr(2, 8), rr(1.5, 5), rnd() * 3, 0, 6.283); g.fill(); }
    })();
    var soilTex = ct(soilC); soilTex.wrapS = soilTex.wrapT = THREE.RepeatWrapping; soilTex.repeat.set(6, 6);
    var soilBump = ct(soilC, true); soilBump.wrapS = soilBump.wrapT = THREE.RepeatWrapping; soilBump.repeat.set(6, 6);

    var barkC = cv(dim(512, HD)[0], dim(1024, HD)[1]); (function () {
      var c = barkC, g = c.getContext('2d'), W = c.width, H = c.height, i;
      var base = g.createLinearGradient(0, 0, W, 0); base.addColorStop(0, '#241809'); base.addColorStop(.45, '#402c15'); base.addColorStop(1, '#1e1409');
      g.fillStyle = base; g.fillRect(0, 0, W, H);
      for (i = 0; i < 240 * HD; i++) {
        var x = rnd() * W; g.lineCap = 'round';
        g.strokeStyle = rnd() < .58 ? 'rgba(7,4,2,.82)' : 'rgba(139,102,58,.42)';
        g.lineWidth = rr(1.2, 7); g.beginPath(); g.moveTo(x, -10);
        var y = -10; while (y < H + 10) { y += rr(22, 64); g.lineTo(x + rr(-9, 9), y); }
        g.stroke();
      }
      for (i = 0; i < 80 * HD; i++) { var yy = rnd() * H; g.strokeStyle = 'rgba(5,3,1,.72)'; g.lineWidth = rr(.8, 2.6); g.beginPath(); g.moveTo(rnd() * W, yy); g.lineTo(rnd() * W, yy + rr(-14, 14)); g.stroke(); }
      for (i = 0; i < 9; i++) {
        var kx = rnd() * W, ky = rnd() * H, kr = rr(9, 24);
        for (var r = 0; r < 5; r++) { g.strokeStyle = 'rgba(9,5,2,' + (.7 - r * .1) + ')'; g.lineWidth = rr(1, 3); g.beginPath(); g.ellipse(kx, ky, kr + r * 5, (kr + r * 5) * rr(.55, .85), rr(-.4, .4), 0, 6.283); g.stroke(); }
      }
      for (i = 0; i < 120 * HD; i++) { g.fillStyle = rnd() < .65 ? 'rgba(74,92,44,.24)' : 'rgba(124,132,112,.18)'; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, rr(2, 9), rr(1.5, 5), rnd() * 3, 0, 6.283); g.fill(); }
    })();
    var barkTex = ct(barkC); barkTex.wrapS = barkTex.wrapT = THREE.RepeatWrapping; barkTex.repeat.set(2, 2);
    var barkBump = ct(barkC, true); barkBump.wrapS = barkBump.wrapT = THREE.RepeatWrapping; barkBump.repeat.set(2, 2);

    var leafC = cv(dim(128, HD)[0], dim(128, HD)[1]); (function () {
      var c = leafC, g = c.getContext('2d'), W = c.width, H = c.height;
      g.clearRect(0, 0, W, H);
      var gr = g.createLinearGradient(W * .2, H * .1, W * .8, H * .9);
      gr.addColorStop(0, '#8c8c42'); gr.addColorStop(.45, '#6c6a30'); gr.addColorStop(1, '#4d4020');
      g.fillStyle = gr; g.beginPath(); g.moveTo(W * .5, H * .05);
      for (var i = 1; i <= 14; i++) { var t = i / 14, yy = H * (.05 + .9 * t), xx = W * (.5 - .42 * Math.sin(t * Math.PI)); g.lineTo(xx + (i % 2 ? -W * .025 : W * .015), yy); }
      for (var j = 14; j >= 1; j--) { var t2 = j / 14, yy2 = H * (.05 + .9 * t2), xx2 = W * (.5 + .42 * Math.sin(t2 * Math.PI)); g.lineTo(xx2 + (j % 2 ? W * .025 : -W * .015), yy2); }
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(38,30,12,.78)'; g.lineWidth = Math.max(1, W * .014); g.beginPath(); g.moveTo(W * .5, H * .07); g.lineTo(W * .5, H * .94); g.stroke();
      g.lineWidth = Math.max(.7, W * .008);
      for (var v = 0; v < 7; v++) { var vy = H * (.16 + v * .11), len = W * (.26 - v * .018); g.beginPath(); g.moveTo(W * .5, vy); g.lineTo(W * .5 - len, vy + H * .06); g.moveTo(W * .5, vy); g.lineTo(W * .5 + len, vy + H * .06); g.stroke(); }
      for (var s = 0; s < 90; s++) { g.fillStyle = rnd() < .5 ? 'rgba(180,168,88,.16)' : 'rgba(38,28,12,.12)'; g.beginPath(); g.arc(rnd() * W, rnd() * H, rr(.5, 2.2), 0, 6.283); g.fill(); }
    })();
    var leafTex = ct(leafC);

    var peelC = cv(dim(512, HD)[0], dim(512, HD)[1]); (function () {
      var c = peelC, g = c.getContext('2d'), W = c.width, H = c.height, i;
      var gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#c8bf3c'); gr.addColorStop(.5, '#a9a52c'); gr.addColorStop(1, '#8b8a22');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (i = 0; i < 3200 * HD; i++) { var x = rnd() * W, y = rnd() * H, r = rr(.7, 2.6); g.fillStyle = rnd() < .5 ? 'rgba(232,224,102,.26)' : 'rgba(112,108,24,.24)'; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
      for (i = 0; i < 90 * HD; i++) { g.fillStyle = 'rgba(96,92,18,.16)'; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, rr(4, 14), rr(3, 9), rnd() * 3, 0, 6.283); g.fill(); }
    })();
    var peelTex = ct(peelC); peelTex.wrapS = peelTex.wrapT = THREE.RepeatWrapping;
    var peelBump = ct(peelC, true); peelBump.wrapS = peelBump.wrapT = THREE.RepeatWrapping;

    var cutC = cv(dim(512, HD)[0], dim(512, HD)[1]); (function () {
      var c = cutC, g = c.getContext('2d'), W = c.width, H = c.height, cx = W / 2, cy = H / 2, R = W * .43;
      g.fillStyle = '#d8d59a'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#eee7b4'; g.beginPath(); g.arc(cx, cy, R * 1.06, 0, 6.283); g.fill();
      g.fillStyle = '#e3dd9e'; g.beginPath(); g.arc(cx, cy, R, 0, 6.283); g.fill();
      for (var s = 0; s < 9; s++) {
        var a = s / 9 * 6.283 - Math.PI / 2;
        g.fillStyle = s % 2 ? '#e8dfa4' : '#efe9b8';
        g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R * .9, a + .035, a + 6.283 / 9 - .035); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(252,248,216,.9)'; g.lineWidth = W * .012; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a + .02) * R * .92, cy + Math.sin(a + .02) * R * .92); g.stroke();
        for (var q = 0; q < 34; q++) { var ang = a + .08 + rnd() * (6.283 / 9 - .16), rad = rr(R * .18, R * .84); g.fillStyle = 'rgba(255,252,222,.55)'; g.beginPath(); g.ellipse(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, rr(1.5, 4), rr(3, 7), ang, 0, 6.283); g.fill(); }
      }
      g.fillStyle = '#fbf6d8'; g.beginPath(); g.arc(cx, cy, W * .045, 0, 6.283); g.fill();
    })();
    var cutTex = ct(cutC);

    var ringC = cv(dim(512, HD)[0], dim(512, HD)[1]); (function () {
      var c = ringC, g = c.getContext('2d'), W = c.width, H = c.height, cx = W / 2, cy = H / 2;
      var gr = g.createRadialGradient(cx, cy, W * .05, cx, cy, W * .5);
      gr.addColorStop(0, '#6b4525'); gr.addColorStop(.55, '#8a6138'); gr.addColorStop(.86, '#a37c4c'); gr.addColorStop(1, '#6a4b2b');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (var r = W * .05; r < W * .48; r += W * .012) { g.strokeStyle = rnd() < .5 ? 'rgba(48,29,13,.55)' : 'rgba(196,152,94,.28)'; g.lineWidth = rr(.7, 2.2); g.beginPath(); g.ellipse(cx + rr(-2, 2), cy + rr(-2, 2), r, r * rr(.96, 1.02), rr(-.03, .03), 0, 6.283); g.stroke(); }
      for (var k = 0; k < 7; k++) { var a = rnd() * 6.283; g.strokeStyle = 'rgba(28,17,8,.66)'; g.lineWidth = rr(1.2, 3); g.beginPath(); g.moveTo(cx + Math.cos(a) * W * .08, cy + Math.sin(a) * W * .08); g.lineTo(cx + Math.cos(a) * W * .47, cy + Math.sin(a) * W * .47); g.stroke(); }
      for (var s = 0; s < 600; s++) { g.fillStyle = 'rgba(40,24,10,.08)'; g.fillRect(rnd() * W, rnd() * H, rr(1, 4), rr(1, 4)); }
    })();
    var ringTex = ct(ringC);

    var petalC = cv(dim(128, HD)[0], dim(128, HD)[1]); (function () {
      var c = petalC, g = c.getContext('2d'), W = c.width, H = c.height;
      g.clearRect(0, 0, W, H);
      var gr = g.createRadialGradient(W * .5, H * .78, W * .02, W * .5, H * .58, W * .62);
      gr.addColorStop(0, '#5c0a16'); gr.addColorStop(.5, '#931b30'); gr.addColorStop(1, '#d2707e');
      g.fillStyle = gr; g.beginPath(); g.moveTo(W * .5, H * .96);
      g.bezierCurveTo(W * .08, H * .72, W * .1, H * .18, W * .5, H * .05);
      g.bezierCurveTo(W * .9, H * .18, W * .92, H * .72, W * .5, H * .96); g.fill();
      g.strokeStyle = 'rgba(80,8,20,.28)'; g.lineWidth = Math.max(.7, W * .008);
      for (var v = -3; v <= 3; v++) { g.beginPath(); g.moveTo(W * .5, H * .9); g.quadraticCurveTo(W * .5 + v * W * .07, H * .5, W * .5 + v * W * .11, H * .15); g.stroke(); }
      for (var s = 0; s < 70; s++) { g.fillStyle = rnd() < .5 ? 'rgba(255,190,190,.16)' : 'rgba(60,4,14,.14)'; g.beginPath(); g.arc(rnd() * W, rnd() * H, rr(.4, 1.7), 0, 6.283); g.fill(); }
    })();
    var petalTex = ct(petalC);

    var rockC = cv(dim(256, HD)[0], dim(256, HD)[1]); (function () {
      var c = rockC, g = c.getContext('2d'), W = c.width, H = c.height;
      g.fillStyle = '#3e3a34'; g.fillRect(0, 0, W, H);
      for (var i = 0; i < 1800 * HD; i++) { g.fillStyle = rnd() < .5 ? 'rgba(112,106,94,.22)' : 'rgba(18,16,13,.28)'; g.beginPath(); g.arc(rnd() * W, rnd() * H, rr(.5, 2.6), 0, 6.283); g.fill(); }
      for (var k = 0; k < 18; k++) { g.strokeStyle = 'rgba(12,10,8,.4)'; g.lineWidth = rr(.6, 1.8); g.beginPath(); var x = rnd() * W, y = rnd() * H; g.moveTo(x, y); g.lineTo(x + rr(-28, 28), y + rr(-20, 20)); g.stroke(); }
      for (var m = 0; m < 28; m++) { g.fillStyle = 'rgba(72,92,38,.24)'; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, rr(3, 12), rr(2, 7), rnd() * 3, 0, 6.283); g.fill(); }
    })();
    var rockTex = ct(rockC); var rockBump = ct(rockC, true);

    var wispC = cv(dim(256, HD)[0], dim(1024, HD)[1]); (function () {
      var c = wispC, g = c.getContext('2d'), W = c.width, H = c.height;
      g.clearRect(0, 0, W, H);
      for (var i = 0; i < 16; i++) {
        var a = rr(.025, .11); var gr = g.createLinearGradient(0, H, 0, 0);
        gr.addColorStop(0, 'rgba(238,205,138,' + a + ')'); gr.addColorStop(.55, 'rgba(232,198,120,' + (a * .6) + ')'); gr.addColorStop(1, 'rgba(220,190,120,0)');
        g.strokeStyle = gr; g.lineWidth = rr(2, 11); g.lineCap = 'round'; g.beginPath();
        var x = W * .5 + rr(-W * .18, W * .18), y = H; g.moveTo(x, y);
        for (var s = 0; s < 7; s++) { y -= H / 7; x += rr(-W * .16, W * .16); g.quadraticCurveTo(x + rr(-W * .1, W * .1), y + H * .06, x, y); }
        g.stroke();
      }
    })();
    var wispTex = ct(wispC);

    var fogC = cv(dim(512, HD)[0], dim(256, HD)[1]); (function () {
      var c = fogC, g = c.getContext('2d'), W = c.width, H = c.height;
      var gr = g.createRadialGradient(W * .5, H * .5, W * .02, W * .5, H * .5, W * .5);
      gr.addColorStop(0, 'rgba(176,176,166,.42)'); gr.addColorStop(.55, 'rgba(150,154,150,.17)'); gr.addColorStop(1, 'rgba(130,140,140,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (var i = 0; i < 900 * HD; i++) { g.fillStyle = rnd() < .5 ? 'rgba(220,220,210,.025)' : 'rgba(90,100,100,.02)'; g.beginPath(); g.arc(rnd() * W, rnd() * H, rr(2, 18), 0, 6.283); g.fill(); }
    })();
    var fogTex = ct(fogC);

    var rayC = cv(dim(128, HD)[0], dim(512, HD)[1]); (function () {
      var c = rayC, g = c.getContext('2d'), W = c.width, H = c.height;
      var gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, 'rgba(255,222,166,.50)'); gr.addColorStop(.35, 'rgba(255,204,138,.24)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'destination-in';
      var sg = g.createLinearGradient(0, 0, W, 0);
      sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(.5, 'rgba(0,0,0,1)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = sg; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
    })();
    var rayTex = ct(rayC);

    var glowC = cv(64, 64); (function () { var g = glowC.getContext('2d'); var gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,224,1)'); gr.addColorStop(.18, 'rgba(232,238,150,.9)'); gr.addColorStop(.5, 'rgba(180,200,90,.22)'); gr.addColorStop(1, 'rgba(140,170,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); })();
    var glowTex = ct(glowC);

    var aoC = cv(256, 256); (function () { var g = aoC.getContext('2d'); var gr = g.createRadialGradient(128, 128, 4, 128, 128, 126); gr.addColorStop(0, 'rgba(6,4,2,.72)'); gr.addColorStop(.5, 'rgba(8,5,3,.26)'); gr.addColorStop(1, 'rgba(8,5,3,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); })();
    var aoTex = ct(aoC);

    var wingC = cv(128, 64); (function () {
      var g = wingC.getContext('2d'), W = 128, H = 64;
      g.fillStyle = '#7a6142'; g.fillRect(0, 0, W, H);
      for (var i = 0; i < 500 * HD; i++) { g.fillStyle = rnd() < .5 ? 'rgba(42,30,18,.3)' : 'rgba(184,156,110,.26)'; g.beginPath(); g.arc(rnd() * W, rnd() * H, rr(.5, 2.4), 0, 6.283); g.fill(); }
      g.strokeStyle = 'rgba(38,24,12,.46)'; g.lineWidth = 1;
      for (var v = 0; v < 7; v++) { g.beginPath(); g.moveTo(0, H * (.5 + v * .02)); g.quadraticCurveTo(W * .6, H * (.2 + v * .08), W, H * (.3 + v * .06)); g.stroke(); }
      g.fillStyle = 'rgba(30,20,12,.42)'; g.beginPath(); g.ellipse(W * .76, H * .38, 12, 7, 0, 0, 6.283); g.fill();
    })();
    var wingTex = ct(wingC); wingTex.wrapS = wingTex.wrapT = THREE.RepeatWrapping; wingTex.repeat.set(4, 8);

    // --- ground ---
    function terrainH(x, z) {
      var h = Math.sin(x * .55) * Math.cos(z * .48) * .14 + Math.sin(x * 1.7 + 2.1) * Math.cos(z * 1.3 + .7) * .06 + Math.sin(x * 3.7) * Math.sin(z * 3.1) * .025;
      var d1 = Math.hypot(x - 1.9, z + 2.6), d2 = Math.hypot(x + 2.6, z + 3.6), d3 = Math.hypot(x, z - .2);
      var flat = Math.min(1, Math.max(0, (d1 - 1) / .8)) * Math.min(1, Math.max(0, (d2 - 1.2) / .8)) * Math.min(1, Math.max(0, (d3 - 1) / .8));
      return h * flat;
    }
    var gGeo = new THREE.PlaneGeometry(48, 48, lite ? 80 : 140, lite ? 80 : 140); gGeo.rotateX(-Math.PI / 2);
    var gp = gGeo.attributes.position;
    for (var gi = 0; gi < gp.count; gi++) gp.setY(gi, terrainH(gp.getX(gi), gp.getZ(gi)));
    gGeo.computeVertexNormals();
    var groundMat = new THREE.MeshStandardMaterial({ map: soilTex, bumpMap: soilBump, bumpScale: .07, color: 0xd0c4a8, roughness: .98, metalness: 0 });
    var ground = new THREE.Mesh(gGeo, groundMat);
    ground.position.y = -0.975; ground.receiveShadow = true; scene.add(ground);
    function gy(x, z) { return -0.975 + terrainH(x, z); }
    function ao(x, z, s, op) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * .7), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: op || .9, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, gy(x, z) + .006, z); scene.add(m); return m;
    }

    function roughenCylinder(geo, amp) {
      var p = geo.attributes.position, v = new THREE.Vector3();
      for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var a = Math.atan2(v.z, v.x); var f = 1 + Math.sin(a * 11 + v.y * 17) * amp + Math.sin(a * 19 - v.y * 9) * amp * .45; p.setXYZ(i, v.x * f, v.y, v.z * f); }
      geo.computeVertexNormals(); return geo;
    }
    function roughTube(curve, tub, rad, rings, amp) {
      var g = new THREE.TubeGeometry(curve, tub, rad, rings, false), p = g.attributes.position, v = new THREE.Vector3();
      for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var a = Math.atan2(v.z, v.x); var f = 1 + Math.sin(a * 7 + v.y * 2.6) * amp + Math.sin(a * 13 - v.y * 1.4) * amp * .4; p.setXYZ(i, v.x * f, v.y, v.z * f); }
      g.computeVertexNormals(); return g;
    }

    // --- stump ---
    var stump = new THREE.Group();
    var barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkBump, bumpScale: .15, color: 0xa78558, roughness: .96, metalness: 0 });
    var trunk = new THREE.Mesh(roughenCylinder(new THREE.CylinderGeometry(.42, .57, .42, lite ? 20 : 36, 6), .055), barkMat);
    trunk.position.y = .21; trunk.castShadow = true; trunk.receiveShadow = true; stump.add(trunk);
    var top = new THREE.Mesh(new THREE.CircleGeometry(.42, lite ? 20 : 40), new THREE.MeshStandardMaterial({ map: ringTex, bumpMap: ringTex, bumpScale: .012, roughness: .82, color: 0xd6bb90 }));
    top.rotation.x = -Math.PI / 2; top.position.y = .421; top.receiveShadow = true; stump.add(top);
    var rimT = new THREE.Mesh(new THREE.TorusGeometry(.42, .028, 10, lite ? 20 : 40), barkMat); rimT.rotation.x = Math.PI / 2; rimT.position.y = .42; stump.add(rimT);
    for (var i = 0; i < 6; i++) { var a = i / 6 * 6.283 + rr(-.15, .15); var root = new THREE.Mesh(new THREE.CylinderGeometry(.085, .028, rr(.35, .55), 8), barkMat); root.position.set(Math.cos(a) * .53, .02, Math.sin(a) * .53); root.rotation.z = Math.cos(a) * 1.2; root.rotation.x = Math.sin(a) * 1.2; root.castShadow = true; stump.add(root); }
    var mossMat = new THREE.MeshStandardMaterial({ color: 0x3c4c22, roughness: 1 });
    for (var mo = 0; mo < 9; mo++) { var ma = rnd() * 6.283, my = rr(.06, .34), mk = new THREE.Mesh(new THREE.SphereGeometry(rr(.035, .08), 8, 6), mossMat); mk.scale.set(1, .45, .55); mk.position.set(Math.cos(ma) * .47, my, Math.sin(ma) * .47); mk.rotation.y = ma; stump.add(mk); }
    stump.position.set(1.9, gy(1.9, -2.6), -2.6); scene.add(stump);
    var stumpTopY = stump.position.y + .42;
    ao(1.9, -2.6, 1.7, .95);

    // --- still life: perfume notes ---
    var peelMat = new THREE.MeshPhysicalMaterial({ map: peelTex, bumpMap: peelBump, bumpScale: .035, color: 0xf2ed9a, roughness: .38, clearcoat: .65, clearcoatRoughness: .22, envMapIntensity: 1.3 });
    var cutMat = new THREE.MeshStandardMaterial({ map: cutTex, roughness: .48, metalness: 0, color: 0xfff7d0 });
    var leafStemMat = new THREE.MeshStandardMaterial({ color: 0x4a5a22, roughness: .82 });
    function bergamot(x, y, z, s, cut) {
      var g = new THREE.Group();
      var body = new THREE.Mesh(new THREE.SphereGeometry(s, lite ? 18 : 32, lite ? 12 : 24), peelMat); body.scale.set(1, .92, 1); body.castShadow = true; g.add(body);
      var stem = new THREE.Mesh(new THREE.CylinderGeometry(s * .075, s * .11, s * .2, 8), leafStemMat); stem.position.y = s * .92; stem.rotation.z = rr(-.3, .3); g.add(stem);
      if (rnd() < .7) { var bl = new THREE.Mesh(new THREE.PlaneGeometry(s * .8, s * .45), new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: .25, side: THREE.DoubleSide, color: 0x8c9444, roughness: .9 })); bl.position.set(s * .3, s * 1.05, 0); bl.rotation.set(rr(-.4, .4), rr(-1, 1), rr(-.3, .3)); g.add(bl); }
      if (cut) {
        var half = new THREE.Mesh(new THREE.CircleGeometry(s * .98, lite ? 18 : 36), cutMat); half.rotation.x = -Math.PI / 2 + rr(.3, .6); half.position.set(0, s * .28, s * .18); g.add(half);
        var rimC = new THREE.Mesh(new THREE.TorusGeometry(s * .98, s * .035, 8, lite ? 18 : 36), peelMat); rimC.rotation.copy(half.rotation); rimC.position.copy(half.position); g.add(rimC);
        body.scale.y = .55; body.position.y = -s * .18;
      }
      g.position.set(x, y, z); g.rotation.y = rnd() * 6.28; scene.add(g); ao(x, z, s * 3.2, .8); return g;
    }
    bergamot(1.62, stumpTopY + .13, -2.42, .15, false);
    bergamot(2.2, stumpTopY + .1, -2.75, .13, true);
    bergamot(1.34, gy(1.34, -2.0) + .12, -2.0, .15, false);
    bergamot(2.58, gy(2.58, -3.1) + .11, -3.1, .13, true);

    var currantMat = new THREE.MeshPhysicalMaterial({ color: 0x16090d, roughness: .19, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 2.4 });
    var stemMat = new THREE.MeshStandardMaterial({ color: 0x3a4a22, roughness: .85 });
    var calyxMat = new THREE.MeshStandardMaterial({ color: 0x45321a, roughness: .9 });
    function currant(x, y, z, n) {
      var g = new THREE.Group();
      var st = new THREE.Mesh(new THREE.CylinderGeometry(.008, .01, .24, 6), stemMat); st.rotation.z = .5; g.add(st);
      for (var k = 0; k < n; k++) {
        var r = rr(.031, .045);
        var b = new THREE.Mesh(new THREE.SphereGeometry(r, lite ? 10 : 16, lite ? 8 : 12), currantMat);
        b.position.set(rr(-.07, .07), rr(-.16, -.02), rr(-.07, .07)); b.castShadow = true; g.add(b);
        var cal = new THREE.Mesh(new THREE.ConeGeometry(r * .35, r * .4, 5), calyxMat); cal.position.copy(b.position).add(new THREE.Vector3(0, r * .9, 0)); g.add(cal);
        var glint = new THREE.Mesh(new THREE.SphereGeometry(r * .12, 6, 6), new THREE.MeshBasicMaterial({ color: 0xd8c4b0, transparent: true, opacity: .4 })); glint.position.copy(b.position).add(new THREE.Vector3(-r * .38, r * .42, r * .5)); g.add(glint);
      }
      g.position.set(x, y, z); g.rotation.y = rnd() * 6.28; scene.add(g); return g;
    }
    currant(2.05, stumpTopY + .16, -2.5, 8); currant(1.7, gy(1.7, -3.0) + .16, -3.0, 7); currant(2.45, gy(2.45, -2.3) + .16, -2.3, 6);

    var pepperMat = new THREE.MeshPhysicalMaterial({ color: 0xb03325, roughness: .26, clearcoat: .85, clearcoatRoughness: .16, envMapIntensity: 1.8 });
    function pepper(x, y, z) {
      var g = new THREE.Group();
      var st = new THREE.Mesh(new THREE.CylinderGeometry(.006, .008, .28, 6), stemMat); st.rotation.z = .8; g.add(st);
      for (var k = 0; k < 13; k++) { var b = new THREE.Mesh(new THREE.SphereGeometry(rr(.017, .027), lite ? 8 : 12, lite ? 6 : 10), pepperMat); b.position.set(rr(-.09, .09), rr(-.07, .07), rr(-.09, .09)); b.castShadow = true; g.add(b); }
      g.position.set(x, y, z); g.rotation.y = rnd() * 6.28; scene.add(g); return g;
    }
    pepper(1.5, stumpTopY + .12, -2.8); pepper(2.8, gy(2.8, -2.0) + .12, -2.0);

    function petalGeo() { var g = new THREE.PlaneGeometry(.14, .18, 8, 8), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin((x / .14 + .5) * Math.PI) * .035 + Math.cos((y / .18 + .5) * Math.PI) * .022); } g.computeVertexNormals(); return g; }
    var PG = petalGeo();
    var petalMat = new THREE.MeshPhysicalMaterial({ map: petalTex, color: 0xffffff, roughness: .55, clearcoat: .2, clearcoatRoughness: .35, side: THREE.DoubleSide, transparent: true, alphaTest: .16 });
    var rose = new THREE.Group();
    for (var rb = 0; rb < 12; rb++) { var rm = new THREE.Mesh(PG, petalMat); var ra = rb / 12 * 6.283, rr2 = .04 + Math.floor(rb / 4) * .035; rm.position.set(Math.cos(ra) * rr2, rb * .006, Math.sin(ra) * rr2); rm.rotation.set(-1.1 + rr(-.25, .25), ra, rr(-.2, .2)); rm.scale.setScalar(rr(.7, 1.05)); rm.castShadow = true; rose.add(rm); }
    rose.position.set(1.52, stumpTopY + .06, -2.82); scene.add(rose); ao(1.52, -2.82, .7, .7);
    var petals = [];
    for (var pp = 0; pp < 16; pp++) { var px = 1.9 + rr(-.8, .8), pz = -2.6 + rr(-.8, .8); var onStump = Math.hypot(px - 1.9, pz + 2.6) < .38; var pm = new THREE.Mesh(PG, petalMat); pm.position.set(px, (onStump ? stumpTopY : gy(px, pz)) + .012, pz); pm.rotation.set(-Math.PI / 2 + rr(-.25, .25), rnd() * 6.28, rr(-.2, .2)); pm.castShadow = true; scene.add(pm); petals.push(pm); }
    var dewMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 2.6, transparent: true, opacity: .72 });
    var dewGlintMat = new THREE.MeshBasicMaterial({ color: 0xfff6e2, transparent: true, opacity: .75 });
    for (var dw = 0; dw < 10; dw++) {
      var host = dw < 4 ? rose.children[dw * 3] : petals[(dw - 4) % petals.length];
      var d = new THREE.Mesh(new THREE.SphereGeometry(rr(.007, .011), lite ? 8 : 12, lite ? 6 : 10), dewMat);
      d.scale.set(1, .72, 1); d.position.copy(host.position).add(new THREE.Vector3(rr(-.035, .035), .016, rr(-.035, .035)));
      if (dw < 4) d.position.add(rose.position);
      scene.add(d);
      var dg = new THREE.Mesh(new THREE.SphereGeometry(.0025, 6, 6), dewGlintMat); dg.position.copy(d.position).add(new THREE.Vector3(-.002, .005, .002)); scene.add(dg);
    }

    var saffMat = new THREE.MeshStandardMaterial({ color: 0xc23a12, roughness: .48, metalness: 0 });
    var saffTipMat = new THREE.MeshStandardMaterial({ color: 0xe0a32c, roughness: .6 });
    for (var sf = 0; sf < 7; sf++) {
      var pts = [], bx = 2.12 + rr(-.24, .24), bz = -2.42 + rr(-.24, .24);
      for (var q = 0; q <= 5; q++) pts.push(new THREE.Vector3(bx + Math.sin(q * 1.2 + sf) * .035, stumpTopY + .012 + q * .004, bz + q * .022));
      var sc = new THREE.CatmullRomCurve3(pts);
      var sm = new THREE.Mesh(new THREE.TubeGeometry(sc, 16, .0045, 6), saffMat); scene.add(sm);
      var tip = new THREE.Mesh(new THREE.SphereGeometry(.006, 6, 6), saffTipMat); tip.position.copy(pts[5]); scene.add(tip);
    }

    var amberMat = new THREE.MeshPhysicalMaterial({ color: 0xcf7f1c, roughness: .08, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 2.6, transparent: true, opacity: .84, emissive: 0x6a3a06, emissiveIntensity: .3 });
    var inclusionMat = new THREE.MeshStandardMaterial({ color: 0x3a2008, roughness: .7 });
    function amber(x, y, z, s) {
      var geo = new THREE.IcosahedronGeometry(s, lite ? 1 : 2), p = geo.attributes.position, v = new THREE.Vector3();
      for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + rr(-.16, .16)); p.setXYZ(i, v.x, v.y * .76, v.z); }
      geo.computeVertexNormals(); var m = new THREE.Mesh(geo, amberMat); m.position.set(x, y, z); m.rotation.set(rnd(), rnd(), rnd()); m.castShadow = true; scene.add(m);
      for (var k = 0; k < 3; k++) { var inc = new THREE.Mesh(new THREE.SphereGeometry(s * rr(.05, .11), 6, 6), inclusionMat); inc.position.set(x + rr(-s * .3, s * .3), y + rr(-s * .16, s * .16), z + rr(-s * .3, s * .3)); scene.add(inc); }
      ao(x, z, s * 3.4, .8);
    }
    amber(2.35, stumpTopY + .06, -2.62, .075); amber(1.55, gy(1.55, -2.5) + .05, -2.5, .065); amber(2.7, gy(2.7, -2.8) + .05, -2.8, .082);

    function chipGeo() { var g = new THREE.PlaneGeometry(.15, .055, 8, 2), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin((x / .15 + .5) * Math.PI) * .022 + Math.cos((y / .055 + .5) * Math.PI) * .006); } g.computeVertexNormals(); return g; }
    var chipMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkBump, bumpScale: .01, color: 0xc7a97a, roughness: .84, side: THREE.DoubleSide });
    var CG = chipGeo();
    for (var ch = 0; ch < 8; ch++) { var cx = 1.9 + rr(-1, 1), cz = -2.6 + rr(-1, 1); var cm = new THREE.Mesh(CG, chipMat); cm.position.set(cx, gy(cx, cz) + .018, cz); cm.rotation.set(-Math.PI / 2 + rr(-.2, .2), rnd() * 6.28, rr(-.2, .2)); cm.scale.setScalar(rr(.8, 1.25)); cm.castShadow = true; scene.add(cm); }

    var vetMat = new THREE.MeshStandardMaterial({ color: 0xa8845a, roughness: .92 });
    var vet = new THREE.Group();
    for (var vt = 0; vt < 11; vt++) { var vm = new THREE.Mesh(new THREE.CylinderGeometry(.005, .003, rr(.24, .42), 5), vetMat); vm.position.set(rr(-.05, .05), .17, rr(-.05, .05)); vm.rotation.set(rr(-.35, .35), rr(-.5, .5), rr(-.35, .35)); vet.add(vm); }
    vet.position.set(1.45, gy(1.45, -3.2), -3.2); vet.rotation.z = .4; scene.add(vet);

    var stoneMat = new THREE.MeshStandardMaterial({ map: rockTex, bumpMap: rockBump, bumpScale: .035, color: 0x9c978c, roughness: .97 });
    for (var stn = 0; stn < 8; stn++) {
      var sx2 = rr(-5, 5), sz2 = rr(-8, -1.2), sg = new THREE.IcosahedronGeometry(rr(.055, .14), lite ? 1 : 2), sp2 = sg.attributes.position, sv = new THREE.Vector3();
      for (var si = 0; si < sp2.count; si++) { sv.fromBufferAttribute(sp2, si); sv.multiplyScalar(1 + rr(-.18, .18)); sp2.setXYZ(si, sv.x, sv.y * .68, sv.z); }
      sg.computeVertexNormals(); var sm2 = new THREE.Mesh(sg, stoneMat); sm2.position.set(sx2, gy(sx2, sz2) + .035, sz2); sm2.rotation.set(rnd(), rnd(), rnd()); sm2.castShadow = true; sm2.receiveShadow = true; scene.add(sm2);
      if (stn % 3 === 0) { var mm = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), mossMat); mm.scale.set(1.4, .35, 1); mm.position.set(sx2 + rr(-.04, .04), gy(sx2, sz2) + .07, sz2 + rr(-.04, .04)); scene.add(mm); }
    }

    // --- leaf litter (instanced, tonal variation) ---
    var litterGeo = new THREE.PlaneGeometry(.13, .13, 2, 2);
    { var lp = litterGeo.attributes.position; for (var lpi = 0; lpi < lp.count; lpi++) { var lx0 = lp.getX(lpi), ly0 = lp.getY(lpi); lp.setZ(lpi, Math.sin((lx0 / .13 + .5) * Math.PI) * .012 + Math.cos((ly0 / .13 + .5) * Math.PI) * .008); } litterGeo.computeVertexNormals(); }
    var litterMat = new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: .28, side: THREE.DoubleSide, roughness: .92 });
    var litterCount = lite ? 36 : 90;
    var litter = new THREE.InstancedMesh(litterGeo, litterMat, litterCount), dummy = new THREE.Object3D(), lc = new THREE.Color();
    for (var li = 0; li < litter.count; li++) { var lx = rr(-8, 8), lz = rr(-9, -1); dummy.position.set(lx, gy(lx, lz) + .014, lz); dummy.rotation.set(-Math.PI / 2 + rr(-.25, .25), rnd() * 6.28, rr(-.15, .15)); dummy.scale.setScalar(rr(.65, 1.35)); dummy.updateMatrix(); litter.setMatrixAt(li, dummy.matrix); lc.setRGB(rr(.55, 1), rr(.5, .9), rr(.3, .65)); litter.setColorAt(li, lc); }
    litter.instanceMatrix.needsUpdate = true; if (litter.instanceColor) litter.instanceColor.needsUpdate = true; litter.receiveShadow = true; scene.add(litter);

    // --- forest: grooved trunks, branch structure, leaf canopy ---
    var woodMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkBump, bumpScale: .16, color: 0x987751, roughness: .98 });
    var branchMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkBump, bumpScale: .08, color: 0x513c24, roughness: .96 });
    var canopyMat = new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: .28, side: THREE.DoubleSide, color: 0x9a9a52, roughness: .9 });
    var sway = [];
    var treeLeafGeo = new THREE.PlaneGeometry(.18, .18, 2, 2);
    { var tp = treeLeafGeo.attributes.position; for (var tpi = 0; tpi < tp.count; tpi++) { var tx0 = tp.getX(tpi), ty0 = tp.getY(tpi); tp.setZ(tpi, Math.sin((tx0 / .18 + .5) * Math.PI) * .016); } treeLeafGeo.computeVertexNormals(); }
    function tree(px, pz, h, lean, r) {
      var g = new THREE.Group(), pts = [];
      for (var i = 0; i <= 8; i++) { var t = i / 8; pts.push(new THREE.Vector3(Math.sin(t * 1.9) * lean, t * h, Math.cos(t * 1.4) * lean * .6)); }
      var curve = new THREE.CatmullRomCurve3(pts);
      var tm = new THREE.Mesh(roughTube(curve, lite ? 16 : 28, r, lite ? 8 : 12, .16), woodMat); tm.castShadow = true; tm.receiveShadow = true; g.add(tm);
      for (var b = 0; b < 6; b++) {
        var tt = rr(.28, .9), p = curve.getPoint(tt), dir = new THREE.Vector3(rr(-1.2, 1.2), rr(.35, 1.1), rr(-.9, .9));
        var bp = [p.clone(), p.clone().add(dir.clone().multiplyScalar(.55)), p.clone().add(dir)];
        var bc = new THREE.CatmullRomCurve3(bp);
        var bm = new THREE.Mesh(new THREE.TubeGeometry(bc, 10, rr(.016, .028), 6), branchMat); bm.castShadow = true; g.add(bm);
      }
      var perBranch = lite ? 6 : 11, leaves = new THREE.InstancedMesh(treeLeafGeo, canopyMat, 6 * perBranch), ld = new THREE.Object3D(), lcol = new THREE.Color();
      var idx = 0;
      for (var b2 = 0; b2 < 6; b2++) {
        var tt2 = rr(.28, .9), pp0 = curve.getPoint(tt2), dd = new THREE.Vector3(rr(-1.2, 1.2), rr(.35, 1.1), rr(-.9, .9));
        var tip = pp0.clone().add(dd);
        for (var lf = 0; lf < perBranch; lf++) {
          ld.position.copy(tip).add(new THREE.Vector3(rr(-.42, .42), rr(-.32, .32), rr(-.42, .42)));
          ld.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); ld.scale.setScalar(rr(.7, 1.35)); ld.updateMatrix();
          leaves.setMatrixAt(idx, ld.matrix); lcol.setRGB(rr(.6, 1), rr(.65, 1), rr(.38, .72)); leaves.setColorAt(idx, lcol); idx++;
        }
      }
      leaves.instanceMatrix.needsUpdate = true; if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true; g.add(leaves);
      for (var rt = 0; rt < 3; rt++) { var ra = rnd() * 6.283, rootM = new THREE.Mesh(new THREE.CylinderGeometry(.02, .06, rr(.3, .6), 6), woodMat); rootM.position.set(Math.cos(ra) * .16, .05, Math.sin(ra) * .16); rootM.rotation.z = Math.cos(ra) * 1.25; rootM.rotation.x = Math.sin(ra) * 1.25; g.add(rootM); }
      var moss = new THREE.Mesh(new THREE.SphereGeometry(r * 1.1, 8, 6), mossMat); moss.scale.set(1, .22, 1); moss.position.y = .02; g.add(moss);
      g.position.set(px, gy(px, pz) - .05, pz); g.rotation.y = rnd() * 6.28;
      scene.add(g); sway.push({ g: g, base: g.rotation.z, ph: rnd() * 6.28 });
    }
    var TP = [[-3.4, -4.6, 4.6, .3, .12], [-1.6, -6.2, 5.4, .2, .14], [0.6, -7, 5.8, .25, .15], [2.9, -5, 5, .3, .13], [4.4, -6.6, 5.6, .2, .14], [-5.2, -6, 5.2, .25, .14], [-4.6, -8.4, 6.2, .2, .16], [1.8, -9, 6.6, .22, .17], [5.6, -8.2, 6, .25, .15], [-2.4, -9.6, 6.8, .2, .17], [3.8, -10.4, 7, .22, .18], [-6.4, -9, 6.4, .24, .16], [-7.6, -7.4, 5.8, .2, .15], [7, -7, 5.6, .22, .14]];
    TP.forEach(function (t) { tree(t[0], t[1], t[2], t[3], t[4]); });
    for (var tw = 0; tw < 18; tw++) { var tx = rr(-7, 7), tz = rr(-9, -1.2); var tm2 = new THREE.Mesh(new THREE.CylinderGeometry(rr(.012, .035), .01, rr(.6, 1.6), 6), branchMat); tm2.position.set(tx, gy(tx, tz) + .035, tz); tm2.rotation.set(Math.PI / 2 + rr(-.3, .3), rnd() * 6.28, 0); tm2.castShadow = true; scene.add(tm2); }
    var log = new THREE.Mesh(roughTube(new THREE.CatmullRomCurve3([new THREE.Vector3(-5.3, 0, -2.2), new THREE.Vector3(-4.2, .05, -2.2), new THREE.Vector3(-3.1, 0, -2.2)]), 16, .17, 12, .12), woodMat);
    log.position.y = gy(-4.2, -2.2) + .15; log.castShadow = true; log.receiveShadow = true; scene.add(log);
    var crate = new THREE.Mesh(new THREE.BoxGeometry(1.3, .8, .9), new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkBump, bumpScale: .05, color: 0x6b543a, roughness: .96 }));
    crate.position.set(-2.6, gy(-2.6, -3.6) + .4, -3.6); crate.rotation.y = .4; crate.castShadow = true; crate.receiveShadow = true; scene.add(crate);
    var crate2 = crate.clone(); crate2.scale.setScalar(.65); crate2.position.set(-1.7, gy(-1.7, -4.2) + .26, -4.2); crate2.rotation.y = -.3; scene.add(crate2);

    // --- atmosphere: fog, rays, dust, fireflies, moth, aroma ---
    var groundFog = [];
    for (var f = 0; f < (lite ? 3 : 5); f++) {
      var fm = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), new THREE.MeshBasicMaterial({ map: fogTex, transparent: true, opacity: .1 + f * .025, depthWrite: false, side: THREE.DoubleSide }));
      fm.rotation.x = -Math.PI / 2; fm.position.set((f - 2) * 2.8, -.55 + f * .17, -2 - f * 1.5); fm.renderOrder = 2; scene.add(fm);
      groundFog.push({ m: fm, sp: .045 + f * .028, ph: f * 2.1, x0: fm.position.x });
    }
    var smokeGroup = new THREE.Group(); scene.add(smokeGroup);
    var ribbons = [];
    for (var r = 0; r < (lite ? 2 : 4); r++) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.8), new THREE.MeshBasicMaterial({ map: wispTex, transparent: true, opacity: rr(.22, .38), depthWrite: false, side: THREE.DoubleSide }));
      m.position.set(rr(-.4, .4), rr(-.3, .3), rr(-.3, .3)); m.rotation.y = rnd() * 6.28; m.renderOrder = 5; smokeGroup.add(m);
      ribbons.push({ m: m, sp: rr(.1, .24), ph: rnd() * 6.28, base: m.rotation.y, y0: m.position.y });
    }
    var aroma = [];
    [[1.62, -2.42], [2.35, -2.62], [1.34, -2.0], [1.52, -2.82]].forEach(function (p, i) {
      var am = new THREE.Mesh(new THREE.PlaneGeometry(.55, 1.7), new THREE.MeshBasicMaterial({ map: wispTex, transparent: true, opacity: .13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      am.position.set(p[0], gy(p[0], p[1]) + .82, p[1]); am.renderOrder = 6; scene.add(am);
      aroma.push({ m: am, ph: i * 1.7, y0: am.position.y });
    });

    var dustN = lite ? 44 : 130, dGeo = new THREE.BufferGeometry(), dPos = new Float32Array(dustN * 3), dCol = new Float32Array(dustN * 3), dSeed = [];
    for (var d = 0; d < dustN; d++) { dPos[d * 3] = rr(-7, 7); dPos[d * 3 + 1] = rr(-.8, 4); dPos[d * 3 + 2] = rr(-7, 5); dCol[d * 3] = dCol[d * 3 + 1] = dCol[d * 3 + 2] = .5; dSeed.push(rnd() * 6.28); }
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
    var dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ map: glowTex, color: 0xffe6bc, size: .045, vertexColors: true, transparent: true, opacity: .42, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);

    function fireflies(n, ph) {
      var g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), col = new Float32Array(n * 3), home = [], seeds = [];
      for (var i = 0; i < n; i++) { home.push([rr(-4, 4), rr(.2, 1.9), rr(-6, -1)]); p[i * 3] = home[i][0]; p[i * 3 + 1] = home[i][1]; p[i * 3 + 2] = home[i][2]; seeds.push(rnd() * 6.28); }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      var mat = new THREE.PointsMaterial({ map: glowTex, size: .12, vertexColors: true, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending });
      var pts = new THREE.Points(g, mat); pts.userData.type = 'firefly'; scene.add(pts);
      return { m: pts, home: home, seeds: seeds, ph: ph };
    }
    var ffA = fireflies(lite ? 7 : 14, 0), ffB = fireflies(lite ? 7 : 14, 2.2);

    var moth = new THREE.Group();
    var wingMat = new THREE.MeshStandardMaterial({ map: wingTex, color: 0x8a6d49, roughness: .86, side: THREE.DoubleSide });
    var wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0); wingShape.quadraticCurveTo(.08, .07, .15, .015); wingShape.quadraticCurveTo(.13, -.055, .05, -.045); wingShape.quadraticCurveTo(.01, -.025, 0, 0);
    var wingGeo = new THREE.ShapeGeometry(wingShape, 12);
    var wL = new THREE.Mesh(wingGeo, wingMat), wR = new THREE.Mesh(wingGeo, wingMat); wR.scale.x = -1; moth.add(wL); moth.add(wR);
    var bodyM = new THREE.Mesh(new THREE.CylinderGeometry(.013, .01, .08, 7), new THREE.MeshStandardMaterial({ color: 0x3a2c1c, roughness: 1 }));
    bodyM.rotation.x = Math.PI / 2; moth.add(bodyM);
    var antMat = new THREE.MeshStandardMaterial({ color: 0x4a3822, roughness: 1 });
    for (var an = -1; an <= 1; an += 2) { var ant = new THREE.Mesh(new THREE.CylinderGeometry(.0015, .0025, .08, 5), antMat); ant.position.set(an * .012, 0, .05); ant.rotation.set(1.1, 0, an * .5); moth.add(ant); }
    scene.add(moth);

    var rays = [];
    for (var q = 0; q < (lite ? 2 : 4); q++) {
      var ray = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 8), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: .14, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      ray.position.set(1.5 + q * 1.25, 2.85, -2.35 - q * .75); ray.rotation.z = -.44; ray.rotation.y = .28; scene.add(ray); rays.push(ray);
    }
    bottle.traverse(function (o) { if (o.isMesh) { o.castShadow = !lite && o.name !== 'glass' && o.name !== 'label'; o.receiveShadow = !lite && o.name === 'label'; } });

    // refine existing bottle materials without changing its geometry/logic
    bottle.traverse(function (o) {
      if (!o.isMesh || !o.material) return;
      var m = o.material;
      if (o.name === 'glass' && m.isMeshPhysicalMaterial) { m.opacity = .25; m.roughness = .012; m.envMapIntensity = 3.4; m.clearcoat = 1; m.clearcoatRoughness = .012; }
      if ((o.name === 'cap' || o.name === 'capTop' || o.name === 'capRim' || o.name === 'nozzleTip') && m.isMeshPhysicalMaterial) { m.roughness = Math.min(m.roughness, .13); m.envMapIntensity = 2.6; m.needsUpdate = true; }
      if (o.name === 'label' && m.map) { m.roughness = .8; m.bumpMap = m.map; m.bumpScale = .006; m.color.setHex(0xfff7e8); m.needsUpdate = true; }
      if (o.name === 'liquid' && m.isMeshPhysicalMaterial) { m.opacity = .76; m.envMapIntensity = 1.4; m.needsUpdate = true; }
      if (o.name === 'waterSurface' && m.isMeshPhysicalMaterial) { m.color.setHex(0xcd9a3e); m.roughness = .035; m.needsUpdate = true; }
    });

    var bottleShadow = new THREE.Mesh(new THREE.PlaneGeometry(1, .72), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0, depthWrite: false }));
    bottleShadow.rotation.x = -Math.PI / 2; bottleShadow.renderOrder = 1; scene.add(bottleShadow);

    // --- scroll-driven leaves in hero ---
    var heroLeaves = [];
    for (var hl = 0; hl < 16; hl++) {
      var hm = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16), canopyMat.clone());
      hm.material.color.setRGB(rr(.7, 1), rr(.65, .95), rr(.4, .7));
      hm.position.set(rr(-3.5, 3.5), rr(2.6, 4.2), rr(-3.5, -.5));
      hm.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); hm.visible = false; scene.add(hm);
      heroLeaves.push({ m: hm, x0: hm.position.x, y0: hm.position.y, ph: rnd() * 6.28, sp: rr(2.4, 4.1), rs: rr(.6, 1.25) });
    }

    // --- camera / bottle choreography (unchanged framing to protect text) ---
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
    function weights() { var vh = Math.max(1, innerHeight), w = {}, tot = 0; ids.forEach(function (id) { var el = document.getElementById(id); if (!el) return; var r = el.getBoundingClientRect(), ov = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (ov <= 0) return; var v = Math.min(1, ov / vh); w[id] = v; tot += v; }); if (tot <= 0) return { hero: 1 }; for (var k in w) w[k] /= tot; return w; }
    function xForFrac(f, z) { var v = new THREE.Vector3(f * 2 - 1, 0, 0.5).unproject(camera), dir = v.sub(camera.position).normalize(), dist = (z - camera.position.z) / dir.z; return camera.position.x + dir.x * dist; }
    var camP = new THREE.Vector3(0, 0.15, 7.6), camL = new THREE.Vector3(0, 0, 0), botP = new THREE.Vector3(0, 0.05, 0.2), botS = 1, yaw = 0;
    var land = { y: stumpTopY + 1.4, vy: 0, contact: false, revealed: false }, mx = 0;
    window.addEventListener('pointermove', function (e) { mx = (e.clientX / innerWidth - .5) * 2; }, { passive: true });
    var orderEl = document.getElementById('order'), heroEl = document.getElementById('hero');

    N.envPose = function () {
      scene.background.setHex(BG); scene.fog.color.setHex(FG);
      var w = weights(), t = performance.now();
      var tc = [0, 0, 0], tl = [0, 0, 0], ts = 0, frac = 0, yb = 0;
      for (var id in w) { var c = CAM[id], g = w[id]; tc[0] += c.cam[0] * g; tc[1] += c.cam[1] * g; tc[2] += c.cam[2] * g; tl[0] += c.look[0] * g; tl[1] += c.look[1] * g; tl[2] += c.look[2] * g; ts += SC[id] * g; frac += FR[id] * g; yb += YB[id] * g; }
      var mob = innerWidth < 768;
      if (mob) { frac = .5; yb += 2.0; ts *= .55; tc[2] += 1.6; }
      var drift = reduce ? 0 : Math.sin(t * .0003) * .06;
      camP.lerp(new THREE.Vector3(tc[0] + mx * .18 + drift, tc[1] + drift * .5, tc[2]), .06);
      camL.lerp(new THREE.Vector3(tl[0], tl[1], tl[2]), .06);
      camera.position.copy(camP); camera.lookAt(camL); camera.fov = 45; camera.updateProjectionMatrix();
      var ow = w.order || 0, bob = reduce ? 0 : Math.sin(t * .0016) * (ow > .35 ? .006 : .02);
      var bx, by, bz;
      if (ow > .35) {
        var target = stumpTopY + below0 * botS + .02, disp = land.y - target, acc = -60 * disp - 7 * land.vy;
        land.vy += acc * (1 / 60); land.y += land.vy * (1 / 60);
        if (!land.contact && Math.abs(disp) < .02) land.contact = true;
        if (land.contact && !land.revealed && Math.abs(land.vy) < .05) { land.revealed = true; if (orderEl) orderEl.classList.add('order-revealed'); }
        bx = 1.9; by = land.y; bz = -2.6;
      } else { land.contact = false; land.revealed = false; land.y = stumpTopY + below0 * botS + .8; if (orderEl) orderEl.classList.remove('order-revealed'); bz = .2; bx = xForFrac(frac, bz); by = yb; }
      botP.lerp(new THREE.Vector3(bx, by + bob, bz), .08); botS += (ts - botS) * .06;
      bottle.position.copy(botP); bottle.scale.setScalar(botS);
      var faceYaw = Math.atan2(camP.x - botP.x, camP.z - botP.z), drag = (ow > .35 || reduce) ? 0 : (N.getDrag ? N.getDrag() : 0) * .6;
      yaw += (faceYaw + drag - yaw) * .08;
      var rx = (ow > .35 || reduce) ? .06 : Math.max(-.3, Math.min(.3, (N.getRot ? N.getRot().x : .08)));
      bottle.rotation.set(rx, yaw, ow > .35 && !land.contact ? .04 : 0);
      N.cur.x = botP.x; N.cur.y = botP.y; N.cur.rotY = yaw;
      var shY = ow > .35 ? stumpTopY + .007 : gy(botP.x, botP.z) + .007;
      bottleShadow.position.set(botP.x, shY, botP.z);
      bottleShadow.scale.setScalar(botS * (ow > .35 ? 1 : .82));
      bottleShadow.material.opacity = (ow > .35 ? (land.contact ? .46 : .22) : .2) * (bottle.visible ? 1 : 0);
      var an = document.getElementById('anatomy'), ap = 0, inA = false;
      if (an) { var ar = an.getBoundingClientRect(), totA = Math.max(1, ar.height - innerHeight); ap = Math.max(0, Math.min(1, -ar.top / totA)); inA = ar.bottom > 0 && ar.top < innerHeight && ap > .001 && ap < .999; }
      N.setExplode(inA ? ap : 0); N.applyExplode(N.getExplode()); N.updateCallouts(ap);
      var cnt = document.getElementById('anatomyCount'); if (cnt) cnt.textContent = ap > .75 ? '08' : String(Math.floor(ap * 8)).padStart(2, '0');
      var hp = 0;
      if (heroEl) { var hr = heroEl.getBoundingClientRect(); hp = Math.max(0, Math.min(1, -hr.top / Math.max(1, hr.height - innerHeight))); }
      var showLeaves = hp > .005 && hp < .98 && (w.hero || 0) > .2;
      bottle.visible = !(mob && hp >= .999);
      for (var li2 = 0; li2 < heroLeaves.length; li2++) { var L = heroLeaves[li2]; L.m.visible = showLeaves; if (!L.m.visible) continue; L.m.position.y = L.y0 - hp * L.sp; L.m.position.x = L.x0 + Math.sin(hp * 6 + L.ph) * .6; L.m.rotation.z = hp * L.rs * 4 + L.ph; L.m.rotation.x = hp * L.rs * 2; }
      smokeGroup.position.lerp(bottle.position, .08);
      var v = new THREE.Vector3(); bottle.getWorldPosition(v); v.project(camera);
      document.documentElement.style.setProperty('--bottle-x', ((v.x * .5 + .5) * innerWidth).toFixed(1) + 'px');
    };

    N.envTick = function (dt) {
      var t = performance.now() * .001;
      ribbons.forEach(function (s) { s.m.rotation.y = s.base + t * s.sp; s.m.material.opacity = .28 + Math.sin(t * .7 + s.ph) * .12; s.m.position.y = s.y0 + Math.sin(t * .5 + s.ph) * .14; });
      aroma.forEach(function (a) { a.m.rotation.y = t * .1 + a.ph; a.m.material.opacity = .11 + Math.sin(t * .4 + a.ph) * .055; a.m.position.y = a.y0 + Math.sin(t * .3 + a.ph) * .12; });
      sway.forEach(function (s) { s.g.rotation.z = s.base + (reduce ? 0 : Math.sin(t * .4 + s.ph) * .014); });
      groundFog.forEach(function (s) { s.m.position.x = s.x0 + Math.sin(t * s.sp + s.ph) * 2.6; s.m.material.opacity = .09 + Math.sin(t * .23 + s.ph) * .035; });
      [ffA, ffB].forEach(function (f) {
        var p = f.m.geometry.attributes.position, col = f.m.geometry.attributes.color;
        for (var i = 0; i < p.count; i++) {
          var h = f.home[i], sd = f.seeds[i];
          p.array[i * 3] = h[0] + Math.sin(t * .23 + sd) * .35;
          p.array[i * 3 + 1] = h[1] + Math.sin(t * .37 + sd * 1.7) * .22;
          p.array[i * 3 + 2] = h[2] + Math.cos(t * .19 + sd) * .3;
          var blink = Math.pow(Math.max(0, Math.sin(t * 1.55 + f.ph + sd)), 5);
          var br = .08 + blink * .92;
          col.array[i * 3] = br; col.array[i * 3 + 1] = br * .96; col.array[i * 3 + 2] = br * .48;
        }
        p.needsUpdate = true; col.needsUpdate = true;
      });
      if (!reduce) {
        var p = dust.geometry.attributes.position, col = dust.geometry.attributes.color;
        for (var i = 0; i < dustN; i++) {
          p.array[i * 3 + 1] += Math.sin(t * .3 + dSeed[i]) * .0005;
          p.array[i * 3] += Math.cos(t * .2 + dSeed[i]) * .0007;
          var near = Math.max(0, 1 - Math.abs(p.array[i * 3] - 2.2) / 3.4);
          var sh = .25 + near * .55 + Math.sin(t * 1.1 + dSeed[i]) * .12;
          col.array[i * 3] = sh; col.array[i * 3 + 1] = sh * .9; col.array[i * 3 + 2] = sh * .7;
        }
        p.needsUpdate = true; col.needsUpdate = true;
        var ma = t * .48;
        moth.position.set(1.6 + Math.cos(ma) * .45, 2.25 + Math.sin(t * .9) * .15, -2.4 + Math.sin(ma) * .35);
        moth.rotation.y = -ma + Math.sin(t * 1.3) * .15;
        var flap = Math.sin(t * 18) * .78; wL.rotation.y = flap; wR.rotation.y = -flap;
      }
      rays.forEach(function (s, i) { s.material.opacity = .11 + Math.sin(t * .5 + i) * .045; });
      amberLight.intensity = .56 + Math.sin(t * .8) * .14;
      moonFill.intensity = .32 + Math.sin(t * .21) * .05;
    };

    var st = document.createElement('style');
    st.textContent = 'body{background:#0b0806 !important;color:#e8dcc4 !important;}'
      + '#scene-canvas{filter:saturate(1.08) contrast(1.08) brightness(.99);}'
      + '#heroWordmark{opacity:.6 !important;}'
      + 'h1,h2,h3,h4,h5,p,li,span,em,strong,label,.section-number,.callout,.note-group,.detail{color:#e8dcc4 !important;}'
      + '.details .detail,.details .detail *{color:#f2e8d0 !important;}'
      + 'a,.btn,button{color:#d9a441 !important;}'
      + '.site-header,header{background:rgba(11,8,6,.86) !important;backdrop-filter:blur(12px);border-bottom:1px solid rgba(217,164,65,.2) !important;}'
      + 'section{background:transparent !important;}'
      + '.hero__copy,.anatomy__copy,.spray__copy,.notes__copy,.details__copy{max-width:44% !important;}'
      + '.order__copy{max-width:38vw !important;width:38vw;}'
      + '#orderForm{max-width:100% !important;width:100%;}'
      + '@media (max-width:767px){.hero__copy,.anatomy__copy,.spray__copy,.notes__copy,.details__copy{max-width:100% !important;}.order__copy{max-width:100% !important;width:100%;}}'
      + '.note-group,.detail,#orderForm{background:rgba(20,15,10,.86) !important;border:1px solid rgba(217,164,65,.24) !important;box-shadow:0 18px 46px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,236,190,.05) !important;backdrop-filter:blur(14px);}'
      + 'input,textarea{background:rgba(11,8,6,.78) !important;color:#e8dcc4 !important;border:1px solid rgba(217,164,65,.38) !important;}'
      + '::placeholder{color:rgba(232,220,196,.5) !important;}'
      + 'html{scrollbar-color:#a67c52 #140f0a;scrollbar-width:thin;}'
      + '::-webkit-scrollbar{width:10px;}::-webkit-scrollbar-track{background:#140f0a;}::-webkit-scrollbar-thumb{background:#a67c52;border-radius:6px;border:2px solid #140f0a;}::-webkit-scrollbar-thumb:hover{background:#d9a441;}'
      + '::selection{background:rgba(217,164,65,.35);}'
      + '#order::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 42%,rgba(0,0,0,0) 40%,rgba(0,0,0,.5) 100%);}'
      + '#orderForm .form-status{color:#e8dcc4 !important;}'
      + '#env-panel{display:none !important;}';
    document.head.appendChild(st);
    console.info('[env] ' + V + ' lite=' + lite + ' children=' + scene.children.length + ' below0=' + below0.toFixed(2));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
