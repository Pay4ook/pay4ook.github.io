(function () {
  'use strict';
  var V = 'env-award-h2';
  if (window.__noctEnv === V) return;
  window.__noctEnv = V;

  function boot() {
    var N = window.NOCTURNE;
    if (!N || !N.scene || !N.camera || !N.bottle) { setTimeout(boot, 120); return; }
    var T = N.THREE, scene = N.scene, camera = N.camera, bottle = N.bottle, renderer = N.renderer;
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

    var seed = 0x9e3779b9;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    function rr(a, b) { return a + (b - a) * rnd(); }

    // preallocated scratch — never allocate inside tick
    var vA = new T.Vector3(), vB = new T.Vector3(), vC = new T.Vector3();
    var box = new T.Box3(), sph = new T.Sphere(), col = new T.Color();
    var camA = new T.Vector3(), camB = new T.Vector3(), lookA = new T.Vector3(), lookB = new T.Vector3();
    var tmpM = new T.Matrix4(), tmpP = new T.Vector3(), tmpQ = new T.Quaternion(), tmpS = new T.Vector3();
    var PI2 = Math.PI * 2;

    scene.background = new T.Color(0x080605);
    scene.fog = new T.FogExp2(0x0a0706, 0.13);
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 1.75));
    renderer.shadowMap.enabled = !lite;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    // ---------- texture helpers ----------
    function tex(w, h, fn, color) {
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      fn(c.getContext('2d'), w, h);
      var t = new T.CanvasTexture(c);
      if (color) { if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace; else if ('encoding' in t) t.encoding = T.sRGBEncoding; }
      t.needsUpdate = true; return t;
    }
    function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function cnv(c, color) { var t = new T.CanvasTexture(c); if (color) { if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace; else if ('encoding' in t) t.encoding = T.sRGBEncoding; } t.needsUpdate = true; return t; }

    // environment cube for glass/metal reflections — dim warm studio
    function face(a, b) {
      return cv(64, 64, function () {});
    }
    function mkFace(top, bottom, sx, sy) {
      var c = cv(64, 64);
      function draw(g) {
        var gr = g.createLinearGradient(0, 0, 0, 64);
        gr.addColorStop(0, top); gr.addColorStop(1, bottom);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        var rg = g.createRadialGradient(64 * sx, 64 * sy, 1, 64 * sx, 64 * sy, 28);
        rg.addColorStop(0, 'rgba(255,214,158,.38)'); rg.addColorStop(1, 'rgba(255,214,158,0)');
        g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
      }
      draw(c.getContext('2d')); return c;
    }
    var cube = new T.CubeTexture([
      mkFace('#3a2c1e', '#0b0806', .3, .3), mkFace('#42301e', '#090705', .7, .3),
      mkFace('#4d3822', '#150f09', .5, .8), mkFace('#0a0806', '#030202', .5, .2),
      mkFace('#2a2015', '#070504', .35, .35), mkFace('#120e0a', '#030202', .6, .35)
    ]);
    cube.needsUpdate = true; scene.environment = cube;

    // fine gravel bump for wet black soil
    var gravelBump = tex(512 * HD, 512 * HD, function (g, w, h) {
      g.fillStyle = '#080808'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 2600 * HD; i++) {
        var x = rnd() * w, y = rnd() * h, r = rr(.6, 2.6) * HD;
        g.fillStyle = rnd() > .55 ? 'rgba(70,70,70,.55)' : 'rgba(0,0,0,.7)';
        g.beginPath(); g.arc(x, y, r, 0, PI2); g.fill();
      }
      for (var k = 0; k < 26; k++) {
        g.strokeStyle = 'rgba(45,45,45,.25)'; g.lineWidth = rr(.5, 1.6);
        g.beginPath(); var px = rnd() * w, py = rnd() * h; g.moveTo(px, py);
        for (var s = 0; s < 5; s++) { px += rr(-28, 28) * HD; py += rr(-28, 28) * HD; g.lineTo(px, py); }
        g.stroke();
      }
    }, false);
    // baked albedo: black wet soil with fine gravel and rare glossy tracks.
    // Baked (MeshBasic) keeps the lower frame truly black — no specular blowout from the key light.
    var soilColor = tex(512 * HD, 512 * HD, function (g, w, h) {
      g.fillStyle = '#080706'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 3000 * HD; i++) {
        var x = rnd() * w, y = rnd() * h, r = rr(.5, 2.4) * HD;
        g.fillStyle = rnd() > .6 ? 'rgba(34,30,26,.5)' : 'rgba(0,0,0,.7)';
        g.beginPath(); g.arc(x, y, r, 0, PI2); g.fill();
      }
      for (var p = 0; p < 12; p++) {
        var px = rnd() * w, py = rnd() * h, len = rr(70, 220) * HD;
        g.save(); g.translate(px, py); g.rotate(rr(-.25, .25));
        var gr = g.createLinearGradient(0, 0, len, 0);
        gr.addColorStop(0, 'rgba(70,55,38,0)');
        gr.addColorStop(.5, 'rgba(70,55,38,' + rr(.07, .16).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(70,55,38,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(len / 2, 0, len / 2, rr(3, 11) * HD, 0, 0, PI2); g.fill(); g.restore();
      }
    }, true);
    // roughness map: mostly matte, rare dark glossy tracks (puddles)
    var soilRough = tex(512 * HD, 512 * HD, function (g, w, h) {
      g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 18; i++) {
        var x = rnd() * w, y = rnd() * h, len = rr(60, 200) * HD;
        g.save(); g.translate(x, y); g.rotate(rr(-.3, .3));
        var gr = g.createLinearGradient(0, 0, len, 0);
        gr.addColorStop(0, 'rgba(20,20,20,0)'); gr.addColorStop(.45, 'rgba(20,20,20,.9)'); gr.addColorStop(1, 'rgba(20,20,20,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(len / 2, 0, len / 2, rr(4, 13) * HD, 0, 0, PI2); g.fill(); g.restore();
      }
      for (var k = 0; k < 120; k++) { g.fillStyle = 'rgba(60,60,60,.5)'; g.beginPath(); g.arc(rnd() * w, rnd() * h, rr(1, 5) * HD, 0, PI2); g.fill(); }
    }, false);

    // bark bump — broken vertical fractures, no light stripes
    var barkBump = tex(256 * HD, 512 * HD, function (g, w, h) {
      g.fillStyle = '#0d0d0d'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 170; i++) {
        var x = rnd() * w, y = rnd() * h, len = rr(20, 130) * HD;
        g.strokeStyle = rnd() > .5 ? 'rgba(58,58,58,.5)' : 'rgba(0,0,0,.85)';
        g.lineWidth = rr(.6, 2.4) * HD; g.beginPath(); g.moveTo(x, y);
        for (var s = 0; s < 6; s++) { x += rr(-3, 3) * HD; y += len / 6; g.lineTo(x, y); }
        g.stroke();
      }
    }, false);
    // deep cracks for the charred pedestal
    var crackBump = tex(256 * HD, 256 * HD, function (g, w, h) {
      g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 34; i++) {
        var x = rnd() * w, y = rnd() * h;
        g.strokeStyle = '#000'; g.lineWidth = rr(3, 5) * HD; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y);
        for (var s = 0; s < 7; s++) { x += rr(-14, 14) * HD; y += rr(8, 24) * HD; g.lineTo(x, y); }
        g.stroke();
      }
      for (var k = 0; k < 420; k++) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(rnd() * w, rnd() * h, rr(1, 4), rr(1, 4)); }
    }, false);
    // dark growth rings with radial fractures for pedestal cut
    var ringTex = tex(256 * HD, 256 * HD, function (g, w, h) {
      var cx = w / 2, cy = h / 2;
      g.fillStyle = '#241a12'; g.fillRect(0, 0, w, h);
      for (var i = 16; i > 0; i--) {
        g.strokeStyle = i % 3 === 0 ? 'rgba(8,6,4,.75)' : 'rgba(58,42,28,.55)';
        g.lineWidth = rr(1, 3) * HD; g.beginPath();
        g.arc(cx + rr(-3, 3) * HD, cy + rr(-3, 3) * HD, i * 7.2 * HD, 0, PI2); g.stroke();
      }
      for (var k = 0; k < 12; k++) {
        var a = rnd() * PI2, r0 = rr(10, 40) * HD;
        g.strokeStyle = 'rgba(0,0,0,.9)'; g.lineWidth = rr(2, 5) * HD;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        g.lineTo(cx + Math.cos(a + rr(-.2, .2)) * 120 * HD, cy + Math.sin(a + rr(-.2, .2)) * 120 * HD); g.stroke();
      }
    }, true);

    // fbm-like smoke sprite: soft blobs with edge falloff + lighter curved strokes
    var smokeTex = tex(256, 256, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      for (var i = 0; i < 240; i++) {
        var x = rnd() * w, y = rnd() * h, r = rr(8, 44);
        var gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(255,252,244,' + rr(.03, .09).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(255,252,244,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, PI2); g.fill();
      }
      g.globalCompositeOperation = 'lighter';
      for (var k = 0; k < 40; k++) {
        var sx = rnd() * w, sy = rnd() * h, a0 = rnd() * PI2, len = rr(22, 80);
        g.strokeStyle = 'rgba(255,250,240,.04)'; g.lineWidth = rr(2, 6);
        g.beginPath(); g.moveTo(sx, sy);
        for (var s = 1; s <= 8; s++) {
          var t = s / 8, ang = a0 + Math.sin(t * Math.PI) * rr(-.5, .5);
          g.lineTo(sx + Math.cos(ang) * len * t, sy + Math.sin(ang) * len * t);
        }
        g.stroke();
      }
      g.globalCompositeOperation = 'source-over';
      // edge falloff so particles never show square borders
      var fade = g.createRadialGradient(128, 128, 48, 128, 128, 128);
      fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    }, true);

    var fogTex = tex(256, 256, function (g, w, h) {
      var gr = g.createRadialGradient(128, 128, 6, 128, 128, 128);
      gr.addColorStop(0, 'rgba(190,180,165,.5)'); gr.addColorStop(.45, 'rgba(150,140,125,.18)'); gr.addColorStop(1, 'rgba(120,110,100,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, true);

    var aoTex = tex(128, 128, function (g, w, h) {
      var gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,236,200,.55)'); gr.addColorStop(.4, 'rgba(255,200,140,.18)'); gr.addColorStop(1, 'rgba(255,180,120,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, true);

    var reflTex = tex(256, 256, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(255,214,160,.55)'); gr.addColorStop(1, 'rgba(255,180,110,0)');
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(128, 110, 46, 74, 0, 0, PI2); g.fill();
      g.beginPath(); g.ellipse(128, 60, 20, 30, 0, 0, PI2); g.fill();
      g.filter = 'blur(14px)';
    }, true);

    var rayTex = tex(128, 256, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(255,214,160,.24)'); gr.addColorStop(.55, 'rgba(255,190,130,.07)'); gr.addColorStop(1, 'rgba(255,180,110,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, true);

    function jit(g, amp, freq) {
      var p = g.attributes.position, n = p.count;
      for (var i = 0; i < n; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        var w = Math.sin(x * freq + z * .7) * Math.cos(y * freq * .8) * amp;
        p.setX(i, x + w); p.setZ(i, z + w * .7);
      }
      g.computeVertexNormals(); return g;
    }
    function glowSprite(op, color) {
      var m = new T.SpriteMaterial({ map: aoTex, color: color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false });
      var s = new T.Sprite(m); return s;
    }

    // ---------- ground ----------
    var GROUND_Y = -0.99;
    // spec intent: color 0x0a0908, roughness .38, clearcoat .25/.3, fine gravel bump,
    // rare glossy tracks (soilRough). Baked albedo keeps the frame black under the warm key.
    var groundMat = new T.MeshBasicMaterial({ map: soilColor, color: 0xffffff, side: T.DoubleSide });
    groundMat.userData.pbr = { color: 0x0a0908, roughness: .38, clearcoat: .25, clearcoatRoughness: .3 };
    var ground = new T.Mesh(new T.PlaneGeometry(70, 70), groundMat);
    ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND_Y;
    ground.receiveShadow = !lite; scene.add(ground);

    var refl = new T.Mesh(new T.PlaneGeometry(1.5, 2.0), new T.MeshBasicMaterial({
      map: reflTex, transparent: true, opacity: .06, depthWrite: false,
      blending: T.AdditiveBlending, side: T.DoubleSide
    }));
    refl.rotation.x = -Math.PI / 2; refl.scale.y = -1; refl.position.y = GROUND_Y + .004;
    scene.add(refl);

    // ---------- forest silhouettes ----------
    var trunkMat = new T.MeshStandardMaterial({ color: 0x14100c, roughness: 1, bumpMap: barkBump, bumpScale: .04, metalness: 0 });
    var branchMat = new T.MeshStandardMaterial({ color: 0x0f0c09, roughness: 1 });
    var trees = [];
    for (var ti = 0; ti < 10; ti++) {
      var tx = (ti - 4.5) * 1.32 + rr(-.35, .35);
      var tz = -5 - (ti % 4) * 1.6 - rnd() * 1.4;
      var th = rr(3.4, 5.6), tr = rr(.1, .2);
      var tg = jit(new T.CylinderGeometry(tr * .7, tr, th, 7, 4), .018, 8);
      var trunk = new T.Mesh(tg, trunkMat);
      trunk.position.set(tx, GROUND_Y + th / 2, tz);
      trunk.rotation.z = rr(-.045, .045); trunk.castShadow = !lite; scene.add(trunk);
      trees.push(trunk);
      for (var bi = 0; bi < 3; bi++) {
        var bl = rr(.5, 1.15);
        var br = new T.Mesh(new T.CylinderGeometry(.008, .026, bl, 5), branchMat);
        br.position.set(tx + rr(-.2, .2), GROUND_Y + th * rr(.52, .88), tz + rr(-.15, .15));
        br.rotation.set(rr(-.8, .8), rnd() * PI2, rr(-1.0, 1.0)); scene.add(br);
      }
    }
    // sparse dry leaves, half-transparent, no canopy
    var leafMat = new T.MeshBasicMaterial({ color: 0x2a2318, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false });
    var leaves = new T.InstancedMesh(new T.PlaneGeometry(.13, .08), leafMat, lite ? 18 : 40);
    for (var li = 0; li < leaves.count; li++) {
      var t0 = trees[Math.floor(rnd() * trees.length)];
      tmpP.set(t0.position.x + rr(-.7, .7), GROUND_Y + rr(1.6, 3.6), t0.position.z + rr(-.6, .6));
      tmpQ.setFromEuler(new T.Euler(rr(-1, 1), rnd() * PI2, rr(-1, 1)));
      tmpS.setScalar(rr(.7, 1.4)); tmpM.compose(tmpP, tmpQ, tmpS); leaves.setMatrixAt(li, tmpM);
    }
    leaves.instanceMatrix.needsUpdate = true; scene.add(leaves);

    // ---------- charred pedestal ----------
    var PED_X = 1.9, PED_Z = -2.6, PED_H = .5;
    var pedestal = new T.Group();
    var pedSide = new T.Mesh(jit(new T.CylinderGeometry(.5, .62, PED_H, 24, 3), .05, 7),
      new T.MeshStandardMaterial({ color: 0x17120e, roughness: .9, bumpMap: crackBump, bumpScale: .12 }));
    pedSide.castShadow = !lite; pedSide.receiveShadow = !lite; pedestal.add(pedSide);
    var pedTop = new T.Mesh(new T.CircleGeometry(.5, 40),
      new T.MeshStandardMaterial({ map: ringTex, color: 0x241a12, roughness: .95, side: T.DoubleSide }));
    pedTop.rotation.x = -Math.PI / 2; pedTop.position.y = PED_H / 2 + .003; pedTop.receiveShadow = !lite; pedestal.add(pedTop);
    pedestal.position.set(PED_X, GROUND_Y + PED_H / 2, PED_Z);
    scene.add(pedestal);
    var PED_TOP = GROUND_Y + PED_H;

    var embers = [];
    for (var ei = 0; ei < 4; ei++) {
      var em = glowSprite(.35, 0xff6a2a);
      var ea = ei / 4 * PI2 + rr(-.2, .2), er = rr(.12, .34);
      em.position.set(PED_X + Math.cos(ea) * er, PED_TOP + rr(.01, .05), PED_Z + Math.sin(ea) * er);
      em.scale.setScalar(rr(.16, .3)); em.userData.ph = ei * 1.7; scene.add(em); embers.push(em);
    }
    // charcoal chunks, cocoa beans, dark chocolate — no bright fruit
    var coalMat = new T.MeshStandardMaterial({ color: 0x100d0a, roughness: .82 });
    for (var ci = 0; ci < 3; ci++) {
      var ch = new T.Mesh(jit(new T.IcosahedronGeometry(rr(.09, .14), 0), .02, 11), coalMat);
      ch.position.set(PED_X + rr(-.9, .9), GROUND_Y + .06, PED_Z + rr(-.7, .7));
      ch.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); ch.castShadow = !lite; scene.add(ch);
    }
    var beanMat = new T.MeshPhysicalMaterial({ color: 0x24150d, roughness: .28, clearcoat: .7, clearcoatRoughness: .2 });
    var grooveMat = new T.MeshBasicMaterial({ color: 0x070503 });
    for (var bi = 0; bi < 6; bi++) {
      var bn = new T.Mesh(new T.SphereGeometry(.055, 10, 8), beanMat);
      bn.scale.set(1, .62, .75);
      bn.position.set(PED_X + rr(-.85, .85), GROUND_Y + .04, PED_Z + rr(-.7, .7));
      bn.rotation.y = rnd() * PI2; scene.add(bn);
      var gr = new T.Mesh(new T.BoxGeometry(.004, .005, .075), grooveMat);
      gr.position.copy(bn.position); gr.position.y += .035; gr.rotation.y = bn.rotation.y; scene.add(gr);
    }
    var chocMat = new T.MeshPhysicalMaterial({ color: 0x1d110b, roughness: .34, clearcoat: .35 });
    for (var hi = 0; hi < 2; hi++) {
      var hb = new T.Mesh(new T.BoxGeometry(.24, .055, .18), chocMat);
      hb.position.set(PED_X + (hi ? .55 : -.6), GROUND_Y + .035, PED_Z + rr(-.5, .5));
      hb.rotation.y = rr(-.6, .6); hb.castShadow = !lite; scene.add(hb);
    }

    // ---------- lights ----------
    var ambient = new T.AmbientLight(0x2a2622, .22); scene.add(ambient);
    var hemi = new T.HemisphereLight(0x6a7180, 0x080604, .18); scene.add(hemi);
    var key = new T.DirectionalLight(0xffd9a0, 1.2);
    key.position.set(3.4, 6.4, 4.2); key.castShadow = !lite;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -7; key.shadow.camera.right = 7;
    key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
    key.shadow.bias = -.0005; scene.add(key);
    var spot = new T.SpotLight(0xffd9a0, 3.2, 20, Math.PI / 7, .8, 1);
    spot.position.set(1.6, 7.2, -3.6); spot.target.position.set(0, 0, 0);
    scene.add(spot); scene.add(spot.target);
    var rim = new T.DirectionalLight(0x8fa8c0, .5);
    rim.position.set(-4.2, 2.4, -5.2); scene.add(rim);
    var fill = new T.PointLight(0xffb066, .3, 9); fill.position.set(-1.6, 1.2, 2.4); scene.add(fill);

    // ---------- smoke ----------
    var pulseU = [];
    function patchPulse(mat) {
      mat.onBeforeCompile = function (sh) {
        sh.uniforms.uPulseT = { value: 0 };
        sh.vertexShader = 'attribute float aPhase;uniform float uPulseT;\n' + sh.vertexShader;
        sh.vertexShader = sh.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size * (0.8 + 0.2 * sin(uPulseT * 1.5 + aPhase));');
        pulseU.push(sh.uniforms.uPulseT);
      };
      mat.customProgramCacheKey = function () { return 'smokepulse'; };
    }
    function smokePoints(n, color, opacity, additive, offX, offZ) {
      var p = new Float32Array(n * 3), ph = new Float32Array(n);
      for (var i = 0; i < n; i++) {
        p[i * 3] = rr(-4, 4) + offX; p[i * 3 + 1] = rr(-.7, 3.4); p[i * 3 + 2] = rr(-4, 4) + offZ;
        ph[i] = rnd() * PI2;
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(p, 3));
      g.setAttribute('aPhase', new T.BufferAttribute(ph, 1));
      var m = new T.PointsMaterial({
        map: smokeTex, size: lite ? .85 : .95, sizeAttenuation: true,
        transparent: true, opacity: opacity, depthWrite: false,
        blending: additive ? T.AdditiveBlending : T.NormalBlending, color: color
      });
      patchPulse(m);
      var pts = new T.Points(g, m); scene.add(pts); return pts;
    }
    var smokeN = Math.round(260 / (lite ? 2.6 : 1));
    var smokeField = smokePoints(smokeN, 0xd8cfc0, .26, false, 0, 0);
    var smokeLitN = Math.round(90 / (lite ? 2.6 : 1));
    var smokeLit = smokePoints(smokeLitN, 0xffb066, .14, true, 1.1, 1.0);

    var billboards = [];
    var bN = lite ? 3 : 6;
    for (var qi = 0; qi < bN; qi++) {
      var bm = new T.Mesh(new T.PlaneGeometry(2.4, 2.4), new T.MeshBasicMaterial({
        map: smokeTex, transparent: true, opacity: .16, depthWrite: false,
        side: T.DoubleSide, blending: T.NormalBlending, color: 0xcfc4b4
      }));
      bm.userData = { r: rr(1.1, 2.5), y: rr(.2, 1.7), a: rnd() * PI2, sp: rr(.05, .16) * (qi % 2 ? 1 : -1), tilt: rr(-.5, .5), ph: rnd() * PI2 };
      scene.add(bm); billboards.push(bm);
    }
    var groundFog = [];
    for (var fi = 0; fi < (lite ? 2 : 3); fi++) {
      var fg = new T.Mesh(new T.PlaneGeometry(12, 6), new T.MeshBasicMaterial({
        map: fogTex, transparent: true, opacity: .12, depthWrite: false, side: T.DoubleSide
      }));
      fg.rotation.x = -Math.PI / 2; fg.position.set(rr(-2, 2), GROUND_Y + .06 + fi * .02, rr(-4, 1));
      fg.userData = { ph: rnd() * PI2, x0: fg.position.x }; scene.add(fg); groundFog.push(fg);
    }
    // intro smoke burst (large billboards expanding/fading)
    var introPuff = [];
    for (var pi = 0; pi < (lite ? 3 : 6); pi++) {
      var puf = new T.Mesh(new T.PlaneGeometry(2.4, 2.4), new T.MeshBasicMaterial({
        map: smokeTex, transparent: true, opacity: .0, depthWrite: false, side: T.DoubleSide, color: 0xe8d9c2
      }));
      var pa = pi / 6 * PI2;
      puf.position.set(Math.cos(pa) * .9, .55 + rr(-.3, .5), Math.sin(pa) * .9);
      puf.userData = { a: pa, ph: rnd() * PI2 }; scene.add(puf); introPuff.push(puf);
    }

    // ---------- particle systems ----------
    function pointCloud(n, color, size, opacity, additive) {
      var p = new Float32Array(n * 3);
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
      var m = new T.PointsMaterial({ color: color, size: size, transparent: true, opacity: opacity, depthWrite: false,
        blending: additive ? T.AdditiveBlending : T.NormalBlending, sizeAttenuation: true });
      var pts = new T.Points(g, m); scene.add(pts); return pts;
    }
    var sparksN = Math.round(120 / (lite ? 2.6 : 1));
    var sparks = pointCloud(sparksN, 0xff8c3a, .055, .8, true);
    var spd = new Float32Array(sparksN * 3), spLife = new Float32Array(sparksN);
    function respawnSpark(i) {
      var p = sparks.geometry.attributes.position.array;
      var a = rnd() * PI2, r = rr(.02, .32);
      p[i * 3] = PED_X + Math.cos(a) * r; p[i * 3 + 1] = PED_TOP + rr(-.04, .08); p[i * 3 + 2] = PED_Z + Math.sin(a) * r;
      spd[i * 3] = rr(-.004, .004); spd[i * 3 + 1] = rr(.006, .016); spd[i * 3 + 2] = rr(-.004, .004);
      spLife[i] = rr(.4, 2.2);
    }
    for (var si = 0; si < sparksN; si++) respawnSpark(si);
    sparks.geometry.attributes.position.needsUpdate = true;

    var dustN = Math.round(160 / (lite ? 2.6 : 1));
    var dust = pointCloud(dustN, 0xc9bda5, .02, .3, false);
    var dustPh = new Float32Array(dustN);
    for (var di = 0; di < dustN; di++) {
      var p = dust.geometry.attributes.position.array;
      p[di * 3] = rr(-2.2, 2.2); p[di * 3 + 1] = rr(.2, 3.6); p[di * 3 + 2] = rr(-2, 2);
      dustPh[di] = rnd() * PI2;
    }
    dust.geometry.attributes.position.needsUpdate = true;

    var ffA = pointCloud(12, 0xd8e08a, .075, .0, true);
    var ffB = pointCloud(12, 0xd8e08a, .075, .0, true);
    var ffPos = new Float32Array(24 * 3), ffPh = new Float32Array(24);
    for (var fi2 = 0; fi2 < 24; fi2++) {
      ffPos[fi2 * 3] = rr(-4, 4); ffPos[fi2 * 3 + 1] = rr(.1, 2.6); ffPos[fi2 * 3 + 2] = rr(-4, 2);
      ffPh[fi2] = rnd() * PI2;
    }
    for (var fa = 0; fa < 12; fa++) {
      ffA.geometry.attributes.position.array[fa * 3] = ffPos[fa * 3];
      ffA.geometry.attributes.position.array[fa * 3 + 1] = ffPos[fa * 3 + 1];
      ffA.geometry.attributes.position.array[fa * 3 + 2] = ffPos[fa * 3 + 2];
      ffB.geometry.attributes.position.array[fa * 3] = ffPos[(fa + 12) * 3];
      ffB.geometry.attributes.position.array[fa * 3 + 1] = ffPos[(fa + 12) * 3 + 1];
      ffB.geometry.attributes.position.array[fa * 3 + 2] = ffPos[(fa + 12) * 3 + 2];
    }
    ffA.geometry.attributes.position.needsUpdate = true; ffB.geometry.attributes.position.needsUpdate = true;

    var burstN = Math.round(300 / (lite ? 2.6 : 1));
    var burst = pointCloud(burstN, 0xffb066, .075, 0, true);
    var bvel = new Float32Array(burstN * 3), blife = new Float32Array(burstN), burstT = 0;
    var burstHaze = glowSprite(0, 0xffb066); burstHaze.scale.setScalar(.1); scene.add(burstHaze);

    // ---------- fine-tune existing bottle materials ----------
    var noShadow = { glass: 1, label: 1, contactShadow: 1, floorReflection: 1 };
    bottle.traverse(function (o) {
      if (!o.isMesh) return;
      o.castShadow = !lite && !noShadow[o.name];
      o.receiveShadow = !lite && (o.name === 'label' || o.name === 'glass');
      var m = o.material; if (!m) return;
      if (o.name === 'glass' && m.isMeshPhysicalMaterial) { m.opacity = .25; m.roughness = .012; m.envMapIntensity = 3.4; m.clearcoat = 1; m.clearcoatRoughness = .012; }
      if ((o.name === 'cap' || o.name === 'capTop' || o.name === 'capRim' || o.name === 'nozzleTip') && m.isMeshPhysicalMaterial) { m.roughness = Math.min(m.roughness, .13); m.envMapIntensity = 2.6; }
      if (o.name === 'label' && m.map) { m.roughness = .8; m.bumpMap = m.map; m.bumpScale = .006; m.color.setHex(0xfff7e8); }
      if (o.name === 'liquid' && m.isMeshPhysicalMaterial) { m.opacity = .76; m.envMapIntensity = 1.4; }
      if (o.name === 'waterSurface' && m.isMeshPhysicalMaterial) { m.color.setHex(0xcd9a3e); m.roughness = .035; }
      if (m.needsUpdate) m.needsUpdate = true;
    });
    var bottleShadow = new T.Mesh(new T.PlaneGeometry(1, .72), new T.MeshBasicMaterial({
      map: aoTex, transparent: true, opacity: 0, depthWrite: false
    }));
    bottleShadow.rotation.x = -Math.PI / 2; bottleShadow.renderOrder = 1; scene.add(bottleShadow);

    // ---------- choreography ----------
    var ids = ['hero', 'anatomy', 'spray', 'notes', 'details', 'order'];
    var secEls = [];
    for (var ii = 0; ii < ids.length; ii++) secEls.push(document.getElementById(ids[ii]));
    var wbuf = new Float32Array(ids.length);
    var CAM = {
      hero:    [0, .15, 7.6],
      anatomy: [3.4, .9, 6.2],
      spray:   [-2.6, .5, 6.6],
      notes:   [-3.6, 1.2, 5.6],
      details: [2.2, 1.6, 5.8],
      order:   [1.2, .8, 3.2]
    };
    var LOOK = {
      hero:    [0, 0, 0],
      anatomy: [.2, .1, -.6],
      spray:   [0, .1, -.4],
      notes:   [-.4, 0, -1.2],
      details: [.4, .2, -1.4],
      order:   [1.0, 0, -2.6]
    };
    var SC = [1, .85, .95, .85, .85, .9];
    var BPOS = [
      [0, .05, 0], [.2, .1, -.4], [-.2, .05, -.3], [-.4, 0, -.8], [.4, .15, -1.0], [PED_X, 0, PED_Z]
    ];

    function weights() {
      var sum = 0, i, el, r, vis;
      for (i = 0; i < secEls.length; i++) {
        el = secEls[i]; vis = 0;
        if (el) { r = el.getBoundingClientRect(); vis = Math.max(0, Math.min(window.innerHeight, r.bottom) - Math.max(0, r.top)); }
        wbuf[i] = vis / Math.max(1, window.innerHeight); sum += wbuf[i];
      }
      if (sum > .0001) { for (i = 0; i < wbuf.length; i++) wbuf[i] /= sum; }
      else { wbuf[0] = 1; for (i = 1; i < wbuf.length; i++) wbuf[i] = 0; }
    }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    // autoframe with preallocated scratch; restores camera when asked
    var fSaveP = new T.Vector3(), fSaveQ = new T.Quaternion();
    function frameObject(cam, obj, pad, outPos, outLook, restore) {
      obj.updateMatrixWorld(true);
      if (restore) { fSaveP.copy(cam.position); fSaveQ.copy(cam.quaternion); }
      box.setFromObject(obj);
      box.getBoundingSphere(sph);
      var f = cam.fov * T.MathUtils.DEG2RAD;
      var d = (sph.radius / Math.sin(f / 2)) * pad;
      outPos.set(sph.center.x * .25, sph.center.y + sph.radius * .35, sph.center.z + d);
      outLook.copy(sph.center);
      cam.position.copy(outPos); cam.lookAt(outLook); cam.updateMatrixWorld(true);
      for (var it = 0; it < 3; it++) {
        box.setFromObject(obj);
        var ok = true;
        vA.copy(box.min).project(cam); if (Math.abs(vA.x) > .92 || Math.abs(vA.y) > .92) ok = false;
        vA.copy(box.max).project(cam); if (Math.abs(vA.x) > .92 || Math.abs(vA.y) > .92) ok = false;
        if (ok) break;
        d *= 1.06;
        outPos.set(sph.center.x * .25, sph.center.y + sph.radius * .35, sph.center.z + d);
        cam.position.copy(outPos); cam.lookAt(outLook); cam.updateMatrixWorld(true);
      }
      if (restore) { cam.position.copy(fSaveP); cam.quaternion.copy(fSaveQ); cam.updateMatrixWorld(true); }
      return d;
    }

    // one-shot autoframe for hero/anatomy: scale their preset distances if needed
    camera.fov = 45; camera.updateProjectionMatrix();
    var fd = frameObject(camera, bottle, 1.20, camA, lookA, true);
    if (fd > CAM.hero[2]) { CAM.hero[2] = fd; CAM.anatomy[2] = Math.max(CAM.anatomy[2], fd * .9); }
    var camCurve = new T.CatmullRomCurve3(ids.map(function (id) { var a = CAM[id]; return new T.Vector3(a[0], a[1], a[2]); }));
    var lookCurve = new T.CatmullRomCurve3(ids.map(function (id) { var a = LOOK[id]; return new T.Vector3(a[0], a[1], a[2]); }));

    var tSmooth = 0, lastDt = .016, tAnim = 0, scrollVel = 0, lastScroll = window.scrollY || 0;
    var botP = new T.Vector3(), camTgt = new T.Vector3(), lookTgt = new T.Vector3(), lookSm = new T.Vector3(0, 0, 0);
    var botS = 1, landY = 0, landV = 0, landInit = false;
    var orderEl = document.getElementById('order');
    var heroEl = document.getElementById('hero');
    var heroSteps = [
      document.querySelector('.hero-step--tagline'),
      document.querySelector('.hero-step--description'),
      document.querySelector('.hero-step--actions'),
      document.querySelector('.hero-step--meta')
    ];
    bottle.updateMatrixWorld(true);
    box.setFromObject(bottle);
    var below0 = (bottle.position.y - box.min.y) / Math.max(.001, bottle.scale.x);

    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0;
      scrollVel = clamp((y - lastScroll) / Math.max(1, window.innerHeight), -.08, .08);
      lastScroll = y;
    }, { passive: true });
    var pointerX = 0, pointerY = 0;
    window.addEventListener('pointermove', function (e) {
      pointerX = (e.clientX / window.innerWidth - .5) * 2;
      pointerY = (e.clientY / window.innerHeight - .5) * 2;
    }, { passive: true });

    N.envPose = function () {
      weights();
      var i, m = 0;
      for (i = 0; i < ids.length; i++) m += wbuf[i] * (i / (ids.length - 1));
      tSmooth += (m - tSmooth) * .06;

      // camera along cinematic dolly path
      camCurve.getPoint(clamp(tSmooth, 0, 1), camTgt);
      lookCurve.getPoint(clamp(tSmooth, 0, 1), lookTgt);
      var drift = Math.sin(tAnim * .5) * .01;
      var shake = clamp(scrollVel, -.08, .08) * .05 + drift;
      camTgt.x += pointerX * .12 + shake; camTgt.y += pointerY * .08 + drift;
      camTgt.z += Math.sin(tAnim * .31) * .012;

      // autoframe: order every frame, mobile every frame, hero/anatomy once at boot
      if (lite || wbuf[5] > .02) {
        frameObject(camera, bottle, lite ? 1.5 : 1.3, camA, lookA, true);
        var fw = lite ? 1 : clamp(wbuf[5] * 1.2, 0, 1);
        camTgt.lerp(camA, fw);
        lookTgt.lerp(lookA, fw);
      }
      camera.fov = 45; camera.updateProjectionMatrix();
      camera.position.lerp(camTgt, .08);
      lookSm.lerp(lookTgt, .1);
      camera.lookAt(lookSm);

      // bottle choreography
      botP.set(0, 0, 0);
      var scT = 0;
      for (i = 0; i < ids.length; i++) {
        var w = wbuf[i];
        botP.x += w * BPOS[i][0]; botP.y += w * BPOS[i][1]; botP.z += w * BPOS[i][2];
        scT += w * SC[i];
      }
      // order lands on the pedestal with a small spring + overshoot
      var targetLand = PED_TOP + below0 * scT + .06;
      if (!landInit) { landY = targetLand; landInit = true; }
      landV += (targetLand - landY) * 120 * lastDt;
      landV *= Math.exp(-14 * lastDt);
      landY += landV * lastDt;
      botP.y += wbuf[5] * (landY - botP.y);

      bottle.position.lerp(botP, .12);
      var bob = Math.sin(tAnim * .9) * .02;
      bottle.position.y += bob * (1 - wbuf[5] * .6);
      var sT = scT * (1 + wbuf[5] * .06);
      botS += (sT - botS) * .1; bottle.scale.setScalar(botS);
      var rot = N.getRot ? N.getRot() : { x: 0, y: 0 };
      var drag = N.getDrag ? N.getDrag() : 0;
      var yaw = rot.y * .25 + drag * .6 + tAnim * .05;
      bottle.rotation.set(rot.x * .35 + Math.sin(tAnim * .4) * .02, yaw, Math.sin(tAnim * .33) * .014);

      // anatomy explode
      var ap = 0;
      if (wbuf[1] > .18 && secEls[1]) {
        var ar = secEls[1].getBoundingClientRect();
        ap = clamp(-ar.top / Math.max(1, ar.height - window.innerHeight), 0, 1);
      }
      if (N.setExplode) N.setExplode(ap);
      if (N.applyExplode) N.applyExplode(N.getExplode ? N.getExplode() : ap);
      if (N.updateCallouts) N.updateCallouts(ap);
      var cnt = document.getElementById('anatomyCount'); if (cnt) cnt.textContent = String(Math.round(ap * 8)).padStart(2, '0');

      bottleShadow.position.set(bottle.position.x, GROUND_Y + .012, bottle.position.z);
      bottleShadow.material.opacity = .12 + (1 - clamp(bottle.position.y + below0 * botS - GROUND_Y, 0, 3) / 3) * .3;
      refl.position.x = bottle.position.x; refl.position.z = bottle.position.z;
      if (orderEl) orderEl.classList.toggle('order-revealed', wbuf[5] > .4);
      if (heroEl) heroEl.classList.toggle('hero-intro-active', wbuf[0] > .1);

      var cur = N.cur;
      if (cur) {
        cur.x = bottle.position.x; cur.y = bottle.position.y; cur.scale = botS;
        cur.rotX = bottle.rotation.x; cur.rotY = bottle.rotation.y;
        cur.camZ = camera.position.z; cur.camY = camera.position.y; cur.fov = camera.fov;
      }
    };

    // smoke drift (curl-like, in place, wrapped) — hoisted, no per-frame allocation
    function drift(pts, gain) {
      var t = tAnim;
      var p = pts.geometry.attributes.position.array, n = p.length / 3;
      for (var k = 0; k < n; k++) {
        var x = p[k * 3], y = p[k * 3 + 1], z = p[k * 3 + 2];
        p[k * 3] += Math.sin(t * .3 + y * 1.7 + z) * .0016 * gain + scrollVel * .004;
        p[k * 3 + 1] += (.0012 + Math.sin(t * .2 + x) * .0006) * gain + scrollVel * .02;
        p[k * 3 + 2] += Math.cos(t * .27 + x * 1.3) * .0016 * gain;
        if (p[k * 3] > 4.6) p[k * 3] = -4.6; if (p[k * 3] < -4.6) p[k * 3] = 4.6;
        if (p[k * 3 + 1] > 3.8) p[k * 3 + 1] = -.8; if (p[k * 3 + 1] < -.9) p[k * 3 + 1] = 3.7;
        if (p[k * 3 + 2] > 4.6) p[k * 3 + 2] = -4.6; if (p[k * 3 + 2] < -4.6) p[k * 3 + 2] = 4.6;
      }
      pts.geometry.attributes.position.needsUpdate = true;
    }

    N.envTick = function (dt) {
      if (document.hidden) return;
      lastDt = Math.min(.05, dt || .016);
      tAnim += lastDt;
      var t = tAnim, i;
      for (i = 0; i < pulseU.length; i++) if (pulseU[i]) pulseU[i].value = t;
      drift(smokeField, 1); drift(smokeLit, 1.15);

      // orbiting smoke clumps
      for (i = 0; i < billboards.length; i++) {
        var b = billboards[i], u = b.userData;
        u.a += u.sp * lastDt + scrollVel * .002;
        b.position.set(bottle.position.x + Math.cos(u.a) * u.r, u.y + Math.sin(t * .4 + u.ph) * .12, bottle.position.z + Math.sin(u.a) * u.r);
        b.rotation.set(u.tilt + Math.sin(t * .2 + u.ph) * .18, -u.a + Math.PI / 2, Math.sin(t * .3 + u.ph) * .12);
      }
      for (i = 0; i < groundFog.length; i++) {
        var f = groundFog[i];
        f.position.x = f.userData.x0 + Math.sin(t * .1 + f.userData.ph) * 1.3;
        f.material.opacity = .1 + Math.sin(t * .25 + f.userData.ph) * .02;
      }
      for (i = 0; i < embers.length; i++) embers[i].material.opacity = .35 * (.65 + .35 * Math.sin(t * 3 + embers[i].userData.ph));

      // intro puffs: expand and fade
      var introK = clamp(t / 1.8, 0, 1);
      for (i = 0; i < introPuff.length; i++) {
        var puf = introPuff[i];
        puf.material.opacity = .3 * (1 - introK) * (.7 + .3 * Math.sin(t * 2 + puf.userData.ph));
        puf.scale.setScalar(.6 + introK * 2.2);
        puf.rotation.z = puf.userData.a + t * .12;
      }

      // sparks
      var sp = sparks.geometry.attributes.position.array;
      for (i = 0; i < sparksN; i++) {
        sp[i * 3] += spd[i * 3] * lastDt * 60 + Math.sin(t * 2 + i) * .0006;
        sp[i * 3 + 1] += spd[i * 3 + 1] * lastDt * 60;
        sp[i * 3 + 2] += spd[i * 3 + 2] * lastDt * 60;
        spLife[i] -= lastDt;
        if (spLife[i] <= 0 || sp[i * 3 + 1] > PED_TOP + 2.2) respawnSpark(i);
      }
      sparks.geometry.attributes.position.needsUpdate = true;
      sparks.material.opacity = .62 + Math.sin(t * 6.1) * .18;

      // dust in the warm beam
      var du = dust.geometry.attributes.position.array;
      for (i = 0; i < dustN; i++) {
        du[i * 3] += Math.sin(t * .22 + dustPh[i]) * .0004;
        du[i * 3 + 1] += .00035 + Math.sin(t * .17 + dustPh[i]) * .0002;
        if (du[i * 3 + 1] > 3.8) du[i * 3 + 1] = .15;
      }
      dust.geometry.attributes.position.needsUpdate = true;

      // fireflies: two groups, phase-shifted blink
      ffA.material.opacity = Math.max(0, Math.sin(t * 1.7) * .8);
      ffB.material.opacity = Math.max(0, Math.sin(t * 1.7 + Math.PI) * .8);

      // spray burst from atomizer
      if (burstT > 0) {
        burstT -= lastDt;
        var bp = burst.geometry.attributes.position.array;
        for (i = 0; i < burstN; i++) {
          bp[i * 3] += bvel[i * 3] * lastDt * 60;
          bp[i * 3 + 1] += bvel[i * 3 + 1] * lastDt * 60;
          bp[i * 3 + 2] += bvel[i * 3 + 2] * lastDt * 60;
          bvel[i * 3 + 1] -= .00009 * lastDt * 60;
          blife[i] -= lastDt;
          if (blife[i] <= 0) { bp[i * 3 + 1] = -50; }
        }
        burst.geometry.attributes.position.needsUpdate = true;
        burst.material.opacity = clamp(burstT / 1.4, 0, 1) * .8;
        burstHaze.material.opacity = clamp(burstT / 1.4, 0, 1) * .35;
        burstHaze.scale.setScalar(.4 + (1.4 - burstT) * 1.9);
      }

      // warm key flicker
      key.intensity = 1.2 + Math.sin(t * 7.3) * .03 + Math.sin(t * 13.7) * .02;
      fill.intensity = .3 + Math.sin(t * 1.3) * .04;

      // cinematic intro reveal (perfume.js skips updateHeroIntro while env is active)
      for (i = 0; i < heroSteps.length; i++) {
        var el = heroSteps[i]; if (!el) continue;
        var a = clamp((t - .35 - i * .32) / .85, 0, 1);
        el.style.opacity = String(a);
        el.style.transform = 'translateY(' + ((1 - a) * 40).toFixed(1) + 'px)';
        el.style.pointerEvents = a > .8 ? 'auto' : 'none';
      }
      scrollVel *= .9;
    };

    // spray hook: amplify existing spray with a gravity burst + haze
    var origTrigger = N.triggerSpray;
    N.triggerSpray = function () {
      var result = origTrigger ? origTrigger.apply(N, arguments) : undefined;
      var nozzle = bottle.userData.atomizerParts && bottle.userData.atomizerParts[3];
      if (nozzle && nozzle.getWorldPosition) nozzle.getWorldPosition(vA);
      else vA.set(bottle.position.x, bottle.position.y + 1.2 * botS, bottle.position.z);
      var bp = burst.geometry.attributes.position.array;
      for (var i = 0; i < burstN; i++) {
        bp[i * 3] = vA.x; bp[i * 3 + 1] = vA.y; bp[i * 3 + 2] = vA.z;
        var a = rnd() * PI2, sp2 = rr(.012, .055);
        bvel[i * 3] = Math.cos(a) * sp2; bvel[i * 3 + 1] = rr(.012, .045); bvel[i * 3 + 2] = Math.sin(a) * sp2;
        blife[i] = rr(.5, 1.4);
      }
      burst.geometry.attributes.position.needsUpdate = true;
      burstT = 1.4;
      burstHaze.position.set(vA.x, vA.y, vA.z);
      return result;
    };

    N.envDebug = function () {
      bottle.updateMatrixWorld(true);
      box.setFromObject(bottle);
      var mx = 0;
      vA.copy(box.min).project(camera); mx = Math.max(mx, Math.abs(vA.x), Math.abs(vA.y));
      vA.copy(box.max).project(camera); mx = Math.max(mx, Math.abs(vA.x), Math.abs(vA.y));
      vA.set(box.min.x, box.max.y, box.min.z).project(camera); mx = Math.max(mx, Math.abs(vA.x), Math.abs(vA.y));
      vA.set(box.max.x, box.min.y, box.max.z).project(camera); mx = Math.max(mx, Math.abs(vA.x), Math.abs(vA.y));
      return { version: V, ndc: mx, smoke: smokeN, lit: smokeLitN, billboards: billboards.length,
        sparks: sparksN, dust: dustN, burst: burstN, lite: lite, bottle: [bottle.position.x, bottle.position.y, bottle.position.z] };
    };

﻿    var st = document.createElement('style');
    st.textContent = 'body{background:#0b0806 !important;color:#e8dcc4 !important;}'
      + '#scene-canvas{filter:saturate(1.08) contrast(1.08) brightness(.99);}'
      + '#heroWordmark{opacity:.6;}'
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
