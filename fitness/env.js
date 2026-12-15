(function () {
  'use strict';
  var V = 'env-award-h3';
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

    scene.background = new T.Color(0x0a0806);
    scene.fog = new T.FogExp2(0x0c0908, 0.09);
    renderer.toneMappingExposure = 1.02;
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
    // wet-track sheen decal: additive bands that catch the warm glow on the floor
    var sheenTex = tex(512 * HD, 512 * HD, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      for (var i = 0; i < 6; i++) {
        var y0 = (i + .35 + rnd() * .3) / 6 * h;
        var x0 = rr(-.2, .1) * w, len = rr(.8, 1.2) * w;
        g.save(); g.translate(x0, y0); g.rotate(rr(-.1, .1));
        var gr = g.createLinearGradient(0, 0, len, 0);
        gr.addColorStop(0, 'rgba(255,220,185,0)');
        gr.addColorStop(.3, 'rgba(255,220,185,' + rr(.07, .11).toFixed(3) + ')');
        gr.addColorStop(.55, 'rgba(255,228,198,' + rr(.12, .18).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(255,220,185,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(len / 2, 0, len / 2, rr(5, 16) * HD, 0, 0, PI2); g.fill(); g.restore();
      }
      var rg = g.createRadialGradient(w * .5, h * .5, 2, w * .5, h * .5, w * .25);
      rg.addColorStop(0, 'rgba(255,186,120,.15)'); rg.addColorStop(.5, 'rgba(255,170,100,.045)'); rg.addColorStop(1, 'rgba(255,170,100,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    }, true);
    // roughness map for the PBR intent: wide LIGHT wet tracks (glossy streaks) over slightly darker soil
    var soilRough = tex(512 * HD, 512 * HD, function (g, w, h) {
      g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 6; i++) {
        var y0 = (i + .35 + rnd() * .3) / 6 * h;
        var x0 = rr(-.2, .1) * w, len = rr(.8, 1.2) * w;
        g.save(); g.translate(x0, y0); g.rotate(rr(-.1, .1));
        var gr = g.createLinearGradient(0, 0, len, 0);
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.3, 'rgba(255,255,255,.85)');
        gr.addColorStop(.6, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(len / 2, 0, len / 2, rr(8, 24) * HD, 0, 0, PI2); g.fill(); g.restore();
      }
      for (var k = 0; k < 120; k++) { g.fillStyle = 'rgba(40,40,40,.35)'; g.beginPath(); g.arc(rnd() * w, rnd() * h, rr(1, 5) * HD, 0, PI2); g.fill(); }
    }, false);
    // baked wet-soil albedo: #100d0b + gravel, broad wet tracks and a warm reflected pool.
    // Baked basic keeps the lower frame dark under key 1.9 / spot 2.2 (lit PBR turns beige).
    var soilColor = tex(512 * HD, 512 * HD, function (g, w, h) {
      g.fillStyle = '#100d0b'; g.fillRect(0, 0, w, h);
      for (var m = 0; m < 18; m++) {
        var mx = rnd() * w, my = rnd() * h, mr = rr(40, 130) * HD;
        var mg = g.createRadialGradient(mx, my, 0, mx, my, mr);
        mg.addColorStop(0, 'rgba(68,55,44,.18)'); mg.addColorStop(1, 'rgba(68,55,44,0)');
        g.fillStyle = mg; g.beginPath(); g.arc(mx, my, mr, 0, PI2); g.fill();
      }
      for (var i = 0; i < 3200 * HD; i++) {
        var x = rnd() * w, y = rnd() * h, r = rr(.5, 2.6) * HD;
        g.fillStyle = rnd() > .58 ? 'rgba(120,102,84,.34)' : 'rgba(0,0,0,.5)';
        g.beginPath(); g.arc(x, y, r, 0, PI2); g.fill();
      }
      // wide wet tracks (lighter bands + thin specular core)
      for (var p = 0; p < 6; p++) {
        var ty = (p + .35 + rnd() * .3) / 6 * h, tx = rr(-.25, .1) * w, tl = rr(.85, 1.3) * w;
        g.save(); g.translate(tx, ty); g.rotate(rr(-.11, .11));
        var gr = g.createLinearGradient(0, 0, tl, 0);
        gr.addColorStop(0, 'rgba(132,112,90,0)');
        gr.addColorStop(.22, 'rgba(122,104,86,.24)');
        gr.addColorStop(.5, 'rgba(160,136,108,.34)');
        gr.addColorStop(.78, 'rgba(118,100,84,.20)');
        gr.addColorStop(1, 'rgba(132,112,90,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(tl / 2, 0, tl / 2, rr(10, 26) * HD, 0, 0, PI2); g.fill();
        var gr2 = g.createLinearGradient(0, 0, tl, 0);
        gr2.addColorStop(0, 'rgba(240,210,168,0)');
        gr2.addColorStop(.5, 'rgba(240,210,168,' + rr(.15, .23).toFixed(3) + ')');
        gr2.addColorStop(1, 'rgba(240,210,168,0)');
        g.fillStyle = gr2; g.beginPath(); g.ellipse(tl / 2, rr(-2, 2) * HD, tl / 2, rr(1.5, 4.5) * HD, 0, 0, PI2); g.fill();
        g.restore();
      }
      // warm pool of reflected light around the hero bottle / pedestal zone
      var rg = g.createRadialGradient(w * .5, h * .5, 2, w * .5, h * .5, w * .22);
      rg.addColorStop(0, 'rgba(255,186,120,.26)'); rg.addColorStop(.45, 'rgba(255,170,104,.09)'); rg.addColorStop(1, 'rgba(255,170,104,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    }, true);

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

    // wispy smoke sprite: multi-scale soft haze (fbm-like blobs) + short curling hair-like wisps
    // with random headings, faded at the edges. Shared by smoke Points, orbiting billboards,
    // intro puffs and spray cloud; random curl directions keep overlapping sprites from forming
    // repeated star/ribbon motifs.
    var smokeTex = tex(256, 256, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      for (var i = 0; i < 210; i++) {
        var x = rnd() * w, y = rnd() * h, r = rr(8, 46);
        var gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(255,252,244,' + rr(.024, .068).toFixed(3) + ')');
        gr.addColorStop(.55, 'rgba(255,250,240,.016)');
        gr.addColorStop(1, 'rgba(255,252,244,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, PI2); g.fill();
      }
      g.globalCompositeOperation = 'lighter';
      g.lineCap = 'round'; g.lineJoin = 'round';
      // curling wisps: 18 broad soft tails + 52 fine bright strands, each with its own heading drift
      for (var k = 0; k < 70; k++) {
        var sx = rnd() * w, sy = rnd() * h, a0 = rnd() * PI2, len = rr(22, 88);
        var broad = k < 18, lw = broad ? rr(4.5, 9.5) : rr(1.3, 3.6);
        g.strokeStyle = 'rgba(255,249,238,' + (broad ? rr(.018, .032) : rr(.04, .07)).toFixed(3) + ')';
        g.lineWidth = lw;
        var px = sx, py = sy, head = a0, step = len / 10, tw = rr(-1.3, 1.3), bend = rr(-.9, .9);
        g.beginPath(); g.moveTo(px, py);
        for (var s = 1; s <= 10; s++) {
          var t = s / 10;
          head += Math.sin(t * Math.PI * 1.3 + bend) * tw * .38 + rr(-.12, .12);
          px += Math.cos(head) * step; py += Math.sin(head) * step;
          g.lineTo(px, py);
        }
        g.stroke();
      }
      // S-curved light strands (tapered quadratic wisps, alpha faded at both ends): these make
      // the smoke read as drifting strands rather than round puffs on the orbiting billboards
      for (var q = 0; q < 24; q++) {
        var qx = 128 + rr(-66, 66), qy = 128 + rr(-66, 66), qa = rnd() * PI2, qlen = rr(48, 100);
        var qbend = rr(-.75, .75), qlw = rr(2.4, 5.6), qal = rr(.05, .09);
        var cmx = qx + Math.cos(qa) * qlen * .55 - Math.sin(qa) * qbend * qlen * .32;
        var cmy = qy + Math.sin(qa) * qlen * .55 + Math.cos(qa) * qbend * qlen * .32;
        var qex = qx + Math.cos(qa + qbend * .5) * qlen, qey = qy + Math.sin(qa + qbend * .5) * qlen;
        var qpx = qx, qpy = qy;
        for (var qs = 1; qs <= 12; qs++) {
          var qt = qs / 12, qu = 1 - qt;
          var qnx = qu * qu * qx + 2 * qu * qt * cmx + qt * qt * qex;
          var qny = qu * qu * qy + 2 * qu * qt * cmy + qt * qt * qey;
          var qenv = Math.pow(Math.sin(Math.min(1, qt) * Math.PI), .8);
          g.strokeStyle = 'rgba(255,246,234,' + (qal * qenv).toFixed(3) + ')';
          g.lineWidth = Math.max(.7, qlw * (.35 + .75 * qenv));
          g.beginPath(); g.moveTo(qpx, qpy); g.lineTo(qnx, qny); g.stroke();
          qpx = qnx; qpy = qny;
        }
      }
      g.globalCompositeOperation = 'source-over';
      // edge falloff so particles never show square borders
      var fade = g.createRadialGradient(128, 128, 46, 128, 128, 128);
      fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(.62, 'rgba(0,0,0,.38)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    }, true);

    var fogTex = tex(256, 256, function (g, w, h) {
      var gr = g.createRadialGradient(128, 128, 6, 128, 128, 128);
      gr.addColorStop(0, 'rgba(176,166,152,.34)'); gr.addColorStop(.45, 'rgba(132,122,110,.12)'); gr.addColorStop(1, 'rgba(120,110,100,0)');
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

    // warm back-glow billboard: amber radial 255,170,90 .28 -> 0
    var glowTex = tex(256, 256, function (g, w, h) {
      var gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
      gr.addColorStop(0, 'rgba(255,170,90,.28)');
      gr.addColorStop(.26, 'rgba(255,170,90,.24)');
      gr.addColorStop(.55, 'rgba(255,160,84,.11)');
      gr.addColorStop(.82, 'rgba(255,150,80,.025)');
      gr.addColorStop(1, 'rgba(255,170,90,0)');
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
    // wet dark ground: baked albedo = warm charcoal #100d0b + gravel speckle + wide wet tracks
    // (lighter bands with thin specular cores) + a warm reflected pool under the bottle/pedestal.
    // PBR wet-look intent (roughness .32, clearcoat .35, light roughnessMap tracks) is preserved
    // in userData.pbr / soilRough; the visible mesh stays baked because the h3 key 1.9 / spot 2.2
    // rig pushes a lit Physical ground to beige. Sheen decal + refl give the wet reflections.
    var groundMat = new T.MeshBasicMaterial({ map: soilColor, color: 0xffffff, side: T.DoubleSide });
    groundMat.userData.pbr = { color: 0x100d0b, roughness: .32, clearcoat: .35, roughnessMap: soilRough };
    var ground = new T.Mesh(new T.PlaneGeometry(70, 70), groundMat);
    ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND_Y;
    ground.receiveShadow = false; scene.add(ground);
    var sheen = new T.Mesh(new T.PlaneGeometry(34, 34), new T.MeshBasicMaterial({
      map: sheenTex, transparent: true, opacity: .8, depthWrite: false,
      blending: T.AdditiveBlending, side: T.DoubleSide
    }));
    sheen.rotation.x = -Math.PI / 2; sheen.position.set(.6, GROUND_Y + .003, -1.0);
    sheen.renderOrder = 0; scene.add(sheen);

    var refl = new T.Mesh(new T.PlaneGeometry(1.5, 2.0), new T.MeshBasicMaterial({
      map: reflTex, transparent: true, opacity: .10, depthWrite: false,
      blending: T.AdditiveBlending, side: T.DoubleSide
    }));
    refl.rotation.x = -Math.PI / 2; refl.scale.y = -1; refl.position.y = GROUND_Y + .006;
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
    for (var ei = 0; ei < 7; ei++) {
      var em = glowSprite(.55, 0xff6a2a);
      var ea, er, ey, es;
      if (ei < 4) {
        // glowing coals ringing the bottle base on the pedestal top
        ea = ei / 4 * PI2 + rr(-.2, .2); er = rr(.36, .47); ey = PED_TOP + rr(.01, .04); es = rr(.22, .34);
      } else {
        // glowing cracks on the front (+z) flank, sitting just outside the tapered pedestal wall
        ea = .35 + (ei - 4) * .95 + rr(-.12, .12); er = rr(.63, .68); ey = GROUND_Y + rr(.08, .32); es = rr(.2, .3);
      }
      em.position.set(PED_X + Math.cos(ea) * er, ey, PED_Z + Math.sin(ea) * er);
      em.scale.setScalar(es); em.userData.ph = ei * 1.7; em.userData.base = es; scene.add(em); embers.push(em);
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
    var ambient = new T.AmbientLight(0x241c14, .38); scene.add(ambient);
    var hemi = new T.HemisphereLight(0x2c3038, 0x140f0a, .30); scene.add(hemi);
    var key = new T.DirectionalLight(0xffd9a0, 1.9);
    key.position.set(3.4, 6.4, 4.2); key.castShadow = !lite;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -7; key.shadow.camera.right = 7;
    key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
    key.shadow.bias = -.0005; scene.add(key);
    var spot = new T.SpotLight(0xffd9a0, 2.2, 24, Math.PI / 7, .85, 1);
    spot.position.set(1.6, 7.2, -3.6); spot.target.position.set(0, 0, 0);
    scene.add(spot); scene.add(spot.target);
    var rim = new T.DirectionalLight(0x8fa8c0, .85);
    rim.position.set(-4.2, 2.4, -5.2); scene.add(rim);
    var fill = new T.PointLight(0xffb066, .32, 9); fill.position.set(-1.6, 1.2, 2.4); scene.add(fill);
    var coalLight = new T.PointLight(0xff6a2a, .9, 3.6, 2);
    coalLight.position.set(PED_X, PED_TOP + .38, PED_Z + .45); scene.add(coalLight);

    // warm glow billboard behind the bottle (keeps silhouette + smoke readable)
    var backGlow = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshBasicMaterial({
      map: glowTex, transparent: true, opacity: 1, depthWrite: false, depthTest: true,
      blending: T.AdditiveBlending, side: T.DoubleSide
    }));
    backGlow.renderOrder = -2; scene.add(backGlow);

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
    function smokePoints(pos, color, opacity, additive, size) {
      var n = pos.length / 3, ph = new Float32Array(n);
      for (var i = 0; i < n; i++) ph[i] = rnd() * PI2;
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('aPhase', new T.BufferAttribute(ph, 1));
      var m = new T.PointsMaterial({
        map: smokeTex, size: size, sizeAttenuation: true,
        transparent: true, opacity: opacity, depthWrite: false,
        blending: additive ? T.AdditiveBlending : T.NormalBlending, color: color
      });
      patchPulse(m);
      var pts = new T.Points(g, m); pts.frustumCulled = false; scene.add(pts); return pts;
    }
    var smokeN = Math.round(260 / (lite ? 2.6 : 1));
    var smokeLitN = Math.round(90 / (lite ? 2.6 : 1));
    var smokeBase = new Float32Array(smokeN * 3);
    var smokeLitPos = new Float32Array(smokeLitN * 3);
    for (var sm = 0; sm < smokeN; sm++) {
      var sx, sy, sz;
      if (rnd() < .64) {
        // dense wisps around the bottle and inside the warm beam
        var ang = rnd() * PI2, rad = Math.pow(rnd(), .72) * 2.35;
        sx = Math.cos(ang) * rad * 1.12 + rr(-.2, .5);
        sz = Math.sin(ang) * rad * .62 - .25 + rr(-.2, .25);
        sy = rr(-.25, 2.75);
      } else {
        sx = rr(-4.2, 4.2); sy = rr(-.5, 3.4); sz = rr(-3.8, 2.2);
      }
      smokeBase[sm * 3] = sx; smokeBase[sm * 3 + 1] = sy; smokeBase[sm * 3 + 2] = sz;
    }
    // additive lit layer shares the base positions, shifted toward the key light (3.4, 6.4, 4.2)
    for (var sl = 0; sl < smokeLitN; sl++) {
      var sj = sl % smokeN;
      smokeLitPos[sl * 3] = smokeBase[sj * 3] + .16;
      smokeLitPos[sl * 3 + 1] = smokeBase[sj * 3 + 1] + .12;
      smokeLitPos[sl * 3 + 2] = smokeBase[sj * 3 + 2] + .10;
    }
    var smokeField = smokePoints(smokeBase, 0xb8ac9e, .55, false, lite ? 1.0 : 1.1);
    var smokeLit = smokePoints(smokeLitPos, 0xffb066, .30, true, lite ? 1.15 : 1.3);

    var billboards = [];
    var bN = lite ? 3 : 6;
    for (var qi = 0; qi < bN; qi++) {
      var bm = new T.Mesh(new T.PlaneGeometry(2.4, 2.4), new T.MeshBasicMaterial({
        map: smokeTex, transparent: true, opacity: .22, depthWrite: false,
        side: T.DoubleSide, blending: T.NormalBlending, color: 0xcfc4b6
      }));
      // second additive set on the same planes so the clumps catch warm light
      var bmAdd = new T.Mesh(bm.geometry, new T.MeshBasicMaterial({
        map: smokeTex, transparent: true, opacity: .10, depthWrite: false,
        side: T.DoubleSide, blending: T.AdditiveBlending, color: 0xcfc4b6
      }));
      bmAdd.scale.setScalar(1.12); bmAdd.position.z = .01; bm.add(bmAdd);
      bm.userData = { r: rr(1.1, 2.3), y: rr(.1, 1.55), a: rnd() * PI2, sp: rr(.05, .16) * (qi % 2 ? 1 : -1), tilt: rr(-.5, .5), ph: rnd() * PI2, s0: rr(.85, 1.18) };
      scene.add(bm); billboards.push(bm);
    }
    var groundFog = [];
    for (var fi = 0; fi < (lite ? 2 : 3); fi++) {
      var fg = new T.Mesh(new T.PlaneGeometry(12, 6), new T.MeshBasicMaterial({
        map: fogTex, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide, color: 0x8f8578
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
      // soft radial sprite (aoTex) so sparks / dust / fireflies read as glowing motes, never squares
      var m = new T.PointsMaterial({ color: color, size: size, map: aoTex, transparent: true, opacity: opacity, depthWrite: false,
        blending: additive ? T.AdditiveBlending : T.NormalBlending, sizeAttenuation: true });
      var pts = new T.Points(g, m); scene.add(pts); return pts;
    }
    // hot ember motes on the pedestal rim + front flank: additive glow points that stay
    // readable in the hero and order views together with the pulsing ember sprites
    var emberN = lite ? 8 : 14;
    var emberPts = pointCloud(emberN, 0xff8038, .21, .85, true);
    (function () {
      var ep = emberPts.geometry.attributes.position.array, rimN = Math.ceil(emberN * .55);
      for (var k = 0; k < emberN; k++) {
        var ea2, er2, ey2;
        if (k < rimN) {
          ea2 = k / rimN * PI2 + rr(-.25, .25); er2 = rr(.44, .5); ey2 = PED_TOP + rr(.02, .05);
        } else {
          ea2 = .3 + (k - rimN) / (emberN - rimN) * 2.3 + rr(-.1, .1); er2 = rr(.64, .69); ey2 = GROUND_Y + rr(.06, .34);
        }
        ep[k * 3] = PED_X + Math.cos(ea2) * er2; ep[k * 3 + 1] = ey2; ep[k * 3 + 2] = PED_Z + Math.sin(ea2) * er2;
      }
      emberPts.geometry.attributes.position.needsUpdate = true;
    })();
    var sparksN = Math.round(140 / (lite ? 2.6 : 1));
    var sparks = pointCloud(sparksN, 0xff9a45, .06, .5, true);
    var spd = new Float32Array(sparksN * 3), spLife = new Float32Array(sparksN);
    function respawnSpark(i) {
      var p = sparks.geometry.attributes.position.array;
      var a = rnd() * PI2, r = rr(.02, .34);
      p[i * 3] = PED_X + Math.cos(a) * r; p[i * 3 + 1] = PED_TOP + rr(-.04, .1); p[i * 3 + 2] = PED_Z + Math.sin(a) * r;
      spd[i * 3] = rr(-.004, .004); spd[i * 3 + 1] = rr(.006, .017); spd[i * 3 + 2] = rr(-.004, .004);
      spLife[i] = rr(.4, 2.2);
    }
    for (var si = 0; si < sparksN; si++) respawnSpark(si);
    sparks.geometry.attributes.position.needsUpdate = true;

    var dustN = Math.round(180 / (lite ? 2.6 : 1));
    var dust = pointCloud(dustN, 0xd2c6ae, .032, .35, false);
    var dustPh = new Float32Array(dustN);
    for (var di = 0; di < dustN; di++) {
      var p = dust.geometry.attributes.position.array;
      p[di * 3] = rr(-2.2, 2.2); p[di * 3 + 1] = rr(.2, 3.6); p[di * 3 + 2] = rr(-2, 2);
      dustPh[di] = rnd() * PI2;
    }
    dust.geometry.attributes.position.needsUpdate = true;

    var ffA = pointCloud(14, 0xe6df8f, .105, .0, true);
    var ffB = pointCloud(14, 0xe6df8f, .105, .0, true);
    var ffPos = new Float32Array(28 * 3), ffPh = new Float32Array(28);
    for (var fi2 = 0; fi2 < 28; fi2++) {
      ffPos[fi2 * 3] = rr(-3.2, 3.2); ffPos[fi2 * 3 + 1] = rr(.2, 2.8); ffPos[fi2 * 3 + 2] = rr(-2.4, 1.6);
      ffPh[fi2] = rnd() * PI2;
    }
    for (var fa = 0; fa < 14; fa++) {
      ffA.geometry.attributes.position.array[fa * 3] = ffPos[fa * 3];
      ffA.geometry.attributes.position.array[fa * 3 + 1] = ffPos[fa * 3 + 1];
      ffA.geometry.attributes.position.array[fa * 3 + 2] = ffPos[fa * 3 + 2];
      ffB.geometry.attributes.position.array[fa * 3] = ffPos[(fa + 14) * 3];
      ffB.geometry.attributes.position.array[fa * 3 + 1] = ffPos[(fa + 14) * 3 + 1];
      ffB.geometry.attributes.position.array[fa * 3 + 2] = ffPos[(fa + 14) * 3 + 2];
    }
    ffA.geometry.attributes.position.needsUpdate = true; ffB.geometry.attributes.position.needsUpdate = true;

    var burstN = Math.round(320 / (lite ? 2.6 : 1));
    var burst = pointCloud(burstN, 0xffb066, .075, 0, true);
    var bvel = new Float32Array(burstN * 3), blife = new Float32Array(burstN), burstT = 0;
    var burstHaze = glowSprite(0, 0xffb066); burstHaze.scale.setScalar(.1); scene.add(burstHaze);
    // smoke cloud around the atomizer, released together with the burst
    var sprayCloud = [];
    for (var sc = 0; sc < (lite ? 2 : 4); sc++) {
      var scl = new T.Mesh(new T.PlaneGeometry(2.2, 2.2), new T.MeshBasicMaterial({
        map: smokeTex, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, color: 0xd8cdbf
      }));
      scl.userData = { ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, rz: 0, s0: 1 };
      scene.add(scl); sprayCloud.push(scl);
    }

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
    // continuous motion state: idle yaw, hero orbit azimuth, drag rotation + inertia
    var idleYaw = .42, heroAz = -.12;
    var envDragYaw = 0, envDragPitch = 0, envDragVelY = 0, envDragVelX = 0;
    var envDragOn = false, edPending = false, edId = null, edStartX = 0, edStartY = 0, edLastX = 0, edLastY = 0, edPrevT = 0;
    // explode spring state
    var envExpl = 0, envExplV = 0, explWasActive = false;
    var orderEl = document.getElementById('order');
    var heroEl = document.getElementById('hero');
    var anatomyCountEl = document.getElementById('anatomyCount');
    // cached DOM state so steady-state pose writes nothing when values are unchanged
    var cntLast = -1, ordLast = -1, heroLast = -1;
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
    var pointerX = 0, pointerY = 0, ptrSX = 0, ptrSY = 0;
    window.addEventListener('pointermove', function (e) {
      pointerX = (e.clientX / window.innerWidth - .5) * 2;
      pointerY = (e.clientY / window.innerHeight - .5) * 2;
    }, { passive: true });

    // drag rotation in hero + notes: rotY += dx*.005, rotX clamp +-.25, inertia .92.
    // Capture-phase listeners claim the move from perfume.js only once a real drag starts,
    // so taps / clicks / atomizer spray keep working through the original handlers.
    function dragZone() { return (wbuf[0] + wbuf[3]) > .2; }
    function isInteractive(t) { return !!(t && t.closest && t.closest('a,button,input,textarea,select,label,.site-nav,.nav-toggle,.site-header')); }
    // apply a pointer delta: rotY += dx*.005, pitch clamp +-.25, and track fling velocity in rad/s
    function envDragDelta(dx, dy) {
      var now = performance.now(), dtm = clamp((now - edPrevT) / 1000, .004, .1);
      edPrevT = now;
      envDragYaw += dx * .005;
      envDragPitch = clamp(envDragPitch + dy * .005, -.25, .25);
      var vy = dx * .005 / dtm, vx = dy * .005 / dtm;
      envDragVelY = clamp(envDragVelY * .35 + vy * .65, -5.5, 5.5);
      envDragVelX = clamp(envDragVelX * .35 + vx * .65, -4, 4);
    }
    window.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!dragZone() || isInteractive(e.target)) return;
      edPending = true; edId = e.pointerId; edPrevT = performance.now();
      edStartX = e.clientX; edStartY = e.clientY; edLastX = e.clientX; edLastY = e.clientY;
    }, true);
    window.addEventListener('pointermove', function (e) {
      if (envDragOn) {
        if (e.pointerId !== edId) return;
        e.stopImmediatePropagation(); try { e.preventDefault(); } catch (err) {}
        var dx = e.clientX - edLastX, dy = e.clientY - edLastY;
        edLastX = e.clientX; edLastY = e.clientY;
        envDragDelta(dx, dy);
        return;
      }
      if (!edPending || e.pointerId !== edId) return;
      var tdx = e.clientX - edStartX, tdy = e.clientY - edStartY;
      if (Math.abs(tdx) < 4 && Math.abs(tdy) < 4) return;
      if (e.pointerType === 'touch' && Math.abs(tdy) > Math.abs(tdx) * 1.15) { edPending = false; return; }
      if (!dragZone()) { edPending = false; return; }
      edPending = false; envDragOn = true;
      e.stopImmediatePropagation(); try { e.preventDefault(); } catch (err) {}
      edLastX = e.clientX; edLastY = e.clientY;
      edPrevT = performance.now();
      envDragYaw += tdx * .005;
      envDragPitch = clamp(envDragPitch + tdy * .005, -.25, .25);
      envDragVelY = clamp(tdx * .005 / .05 * .5, -4, 4);
      envDragVelX = clamp(tdy * .005 / .05 * .5, -3, 3);
    }, { capture: true, passive: false });
    function endEnvDrag(e) {
      if (e.pointerId !== edId) return;
      if (envDragOn && performance.now() - edPrevT > 90) { envDragVelY = 0; envDragVelX = 0; }
      edPending = false; envDragOn = false; edId = null;
    }
    window.addEventListener('pointerup', endEnvDrag, true);
    window.addEventListener('pointercancel', endEnvDrag, true);

    N.envPose = function () {
      weights();
      var i, m = 0;
      for (i = 0; i < ids.length; i++) m += wbuf[i] * (i / (ids.length - 1));
      tSmooth += (m - tSmooth) * .06;

      // camera along cinematic dolly path
      camCurve.getPoint(clamp(tSmooth, 0, 1), camTgt);
      lookCurve.getPoint(clamp(tSmooth, 0, 1), lookTgt);

      // hero: slow circular dolly around the bottle (azimuth += .05*dt, radius 7.2, height 1.6..1.9)
      var heroW = clamp(wbuf[0], 0, 1);
      if (heroW > .001) {
        vA.set(Math.sin(heroAz) * 7.2, 1.75 + .15 * Math.sin(tAnim * .42), Math.cos(heroAz) * 7.2);
        camTgt.lerp(vA, heroW);
        vB.set(0, .05 + Math.sin(tAnim * .55) * .04, 0);
        lookTgt.lerp(vB, heroW);
      }

      // handheld breath (.02) + pointer parallax + scroll-velocity shake (.005 max)
      var driftX = Math.sin(tAnim * 1.13) * .014 + Math.sin(tAnim * .47 + 1.3) * .006;
      var driftY = Math.sin(tAnim * 1.31 + .7) * .02 + Math.sin(tAnim * .39) * .008;
      var shake = clamp(scrollVel, -.08, .08) * .0625;
      camTgt.x += pointerX * .10 + driftX + shake * .7;
      camTgt.y += pointerY * .06 + driftY + shake * .5;
      camTgt.z += Math.sin(tAnim * .31) * .02;

      // autoframe: order every frame, mobile every frame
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
      // order lands on the pedestal with a fast spring (stiff 140, damp 12) + overshoot
      var targetLand = PED_TOP + below0 * scT + .06;
      if (!landInit) { landY = targetLand; landInit = true; }
      landV += (targetLand - landY) * 140 * lastDt;
      landV *= Math.exp(-12 * lastDt);
      landY += landV * lastDt;
      botP.y += wbuf[5] * (landY - botP.y);

      bottle.position.lerp(botP, .12);
      var bob = Math.sin(tAnim * 1.1) * .035;
      bottle.position.y += bob * (1 - wbuf[5] * .5);
      var sT = scT * (1 + wbuf[5] * .06);
      botS += (sT - botS) * .1; bottle.scale.setScalar(botS);
      // idle yaw (idleYaw += .12*dt in tick) + drag + pointer parallax .06, lean, pitch
      var yaw = idleYaw + envDragYaw + ptrSX * .06;
      var pitch = clamp(envDragPitch + ptrSY * .03, -.28, .28);
      var lean = Math.sin(tAnim * .7) * .02 - ptrSX * .025;
      bottle.rotation.set(pitch, yaw, lean);

      // anatomy explode: spring stiff 140, damp 12 (skipped entirely when idle -> no per-frame work)
      var ap = 0;
      if (wbuf[1] > .18 && secEls[1]) {
        var ar = secEls[1].getBoundingClientRect();
        ap = clamp(-ar.top / Math.max(1, ar.height - window.innerHeight), 0, 1);
      }
      envExplV += (ap - envExpl) * 140 * lastDt;
      envExplV *= Math.exp(-12 * lastDt);
      envExpl += envExplV * lastDt;
      if (envExpl > 1.08) { envExpl = 1.08; if (envExplV > 0) envExplV = 0; }
      if (envExpl < -.04) { envExpl = -.04; if (envExplV < 0) envExplV = 0; }
      var expl = clamp(envExpl, 0, 1);
      if (ap > .0001 || Math.abs(envExpl) > .0005 || explWasActive) {
        if (N.setExplode) N.setExplode(expl);
        if (N.applyExplode) N.applyExplode(expl);
        if (N.updateCallouts) N.updateCallouts(expl);
        explWasActive = !(ap <= .0001 && Math.abs(envExpl) < .0006);
      }
      var cntV = Math.round(expl * 8);
      if (anatomyCountEl && cntV !== cntLast) {
        cntLast = cntV; anatomyCountEl.textContent = cntV < 10 ? '0' + cntV : String(cntV);
      }

      bottleShadow.position.set(bottle.position.x, GROUND_Y + .012, bottle.position.z);
      bottleShadow.material.opacity = .12 + (1 - clamp(bottle.position.y + below0 * botS - GROUND_Y, 0, 3) / 3) * .3;
      refl.position.x = bottle.position.x; refl.position.z = bottle.position.z;
      var ordOn = wbuf[5] > .4 ? 1 : 0;
      if (orderEl && ordOn !== ordLast) { ordLast = ordOn; orderEl.classList.toggle('order-revealed', !!ordOn); }
      var heroOn = wbuf[0] > .1 ? 1 : 0;
      if (heroEl && heroOn !== heroLast) { heroLast = heroOn; heroEl.classList.toggle('hero-intro-active', !!heroOn); }

      // warm glow plane: always 2.9 units behind the bottle, facing the camera
      vA.set(bottle.position.x - camera.position.x, 0, bottle.position.z - camera.position.z);
      if (vA.lengthSq() < 1e-6) vA.set(0, 0, -1);
      vA.normalize();
      backGlow.position.set(bottle.position.x + vA.x * 2.9, bottle.position.y + .38, bottle.position.z + vA.z * 2.9);
      backGlow.lookAt(camera.position);

      var cur = N.cur;
      if (cur) {
        cur.x = bottle.position.x; cur.y = bottle.position.y; cur.scale = botS;
        cur.rotX = bottle.rotation.x; cur.rotY = bottle.rotation.y;
        cur.camZ = camera.position.z; cur.camY = camera.position.y; cur.fov = camera.fov;
      }
    };

    // smoke drift (curl-like, in place, wrapped) + vertical swirl; scroll velocity spins it
    // coefficient .004 rad/frame per normalized scroll unit. Hoisted, no per-frame allocation.
    function drift(pts, dt) {
      var t = tAnim, f = dt * 60;
      var p = pts.geometry.attributes.position.array, n = p.length / 3;
      var sw = (.0007 + scrollVel * 60 * .004) * f;
      var cs = Math.cos(sw), sn = Math.sin(sw), cxs = .4, czs = -.6;
      var lift = scrollVel * .02 * f;
      for (var k = 0; k < n; k++) {
        var i3 = k * 3, x = p[i3], y = p[i3 + 1], z = p[i3 + 2];
        x += (Math.sin(t * .3 + y * 1.7 + z) * .0016 + Math.sin(t * .11 + z * .4) * .0011) * f;
        y += (.0012 + Math.sin(t * .2 + x) * .0007) * f + lift;
        z += (Math.cos(t * .27 + x * 1.3) * .0016 + Math.cos(t * .13 + y * .8) * .0008) * f;
        var rx = x - cxs, rz = z - czs;
        x = cxs + rx * cs - rz * sn;
        z = czs + rx * sn + rz * cs;
        if (x > 4.7) x = -4.7; else if (x < -4.7) x = 4.7;
        if (y > 3.7) y = -.6; else if (y < -.7) y = 3.6;
        if (z > 3.0) z = -4.4; else if (z < -4.4) z = 3.0;
        p[i3] = x; p[i3 + 1] = y; p[i3 + 2] = z;
      }
      pts.geometry.attributes.position.needsUpdate = true;
    }

    N.envTick = function (dt) {
      if (document.hidden) return;
      lastDt = Math.min(.05, dt || .016);
      tAnim += lastDt;
      var t = tAnim, i, f = lastDt * 60;
      idleYaw += .12 * lastDt;
      heroAz += .05 * lastDt;
      ptrSX += (pointerX - ptrSX) * .08; ptrSY += (pointerY - ptrSY) * .08;

      // drag inertia .92/frame@60Hz (rad/s velocity integrated over dt, frame-rate independent)
      if (!envDragOn && (envDragVelY !== 0 || envDragVelX !== 0)) {
        envDragYaw += envDragVelY * lastDt;
        envDragPitch = clamp(envDragPitch + envDragVelX * lastDt, -.25, .25);
        var iner = Math.pow(.92, f);
        envDragVelY *= iner; envDragVelX *= iner;
        if (Math.abs(envDragVelY) < .004) envDragVelY = 0;
        if (Math.abs(envDragVelX) < .004) envDragVelX = 0;
      }

      for (i = 0; i < pulseU.length; i++) if (pulseU[i]) pulseU[i].value = t;
      drift(smokeField, lastDt); drift(smokeLit, lastDt);

      // orbiting smoke clumps: camera-facing billboards around the bottle (normal + additive sets)
      for (i = 0; i < billboards.length; i++) {
        var b = billboards[i], u = b.userData;
        u.a += u.sp * lastDt + scrollVel * 60 * .004;
        b.position.set(bottle.position.x + Math.cos(u.a) * u.r, bottle.position.y + u.y + Math.sin(t * .4 + u.ph) * .12, bottle.position.z + Math.sin(u.a) * u.r);
        vA.set(camera.position.x, b.position.y, camera.position.z);
        b.lookAt(vA);
        b.rotateZ(Math.sin(t * .3 + u.ph) * .14 + u.tilt * .25);
        b.scale.setScalar(u.s0 * (1 + Math.sin(t * .55 + u.ph) * .08));
      }
      for (i = 0; i < groundFog.length; i++) {
        var gf = groundFog[i];
        gf.position.x = gf.userData.x0 + Math.sin(t * .1 + gf.userData.ph) * 1.3;
        gf.material.opacity = .16 + Math.sin(t * .25 + gf.userData.ph) * .025;
      }
      // embers + warm coal light flicker
      for (i = 0; i < embers.length; i++) {
        var eu = embers[i].userData, ek = .7 + .3 * Math.sin(t * 3.1 + eu.ph);
        embers[i].material.opacity = .55 * ek;
        embers[i].scale.setScalar(eu.base * (.9 + .16 * ek));
      }
      coalLight.intensity = .8 + Math.sin(t * 4.3) * .18 + Math.sin(t * 7.7) * .08;
      emberPts.material.opacity = .82 + Math.sin(t * 4.1) * .13 + Math.sin(t * 9.3) * .05;

      // intro puffs: expand and fade
      var introK = clamp(t / 1.8, 0, 1);
      for (i = 0; i < introPuff.length; i++) {
        var puf = introPuff[i];
        puf.material.opacity = .34 * (1 - introK) * (.7 + .3 * Math.sin(t * 2 + puf.userData.ph));
        puf.scale.setScalar(.6 + introK * 2.2);
        puf.rotation.z = puf.userData.a + t * .12;
      }

      // sparks (140, opacity ~.5)
      var sp = sparks.geometry.attributes.position.array;
      for (i = 0; i < sparksN; i++) {
        sp[i * 3] += spd[i * 3] * f + Math.sin(t * 2 + i) * .0006;
        sp[i * 3 + 1] += spd[i * 3 + 1] * f;
        sp[i * 3 + 2] += spd[i * 3 + 2] * f;
        spLife[i] -= lastDt;
        if (spLife[i] <= 0 || sp[i * 3 + 1] > PED_TOP + 2.2) respawnSpark(i);
      }
      sparks.geometry.attributes.position.needsUpdate = true;
      sparks.material.opacity = .5 + Math.sin(t * 5.9) * .1;

      // dust in the warm beam (180, opacity .35)
      var du = dust.geometry.attributes.position.array;
      for (i = 0; i < dustN; i++) {
        du[i * 3] += Math.sin(t * .22 + dustPh[i]) * .0004 * f;
        du[i * 3 + 1] += (.00035 + Math.sin(t * .17 + dustPh[i]) * .0002) * f;
        if (du[i * 3 + 1] > 3.8) du[i * 3 + 1] = .15;
      }
      dust.geometry.attributes.position.needsUpdate = true;

      // fireflies: two groups of 14, phase-shifted blink
      ffA.material.opacity = Math.max(0, Math.sin(t * 1.7)) * .85;
      ffB.material.opacity = Math.max(0, Math.sin(t * 1.7 + Math.PI)) * .85;

      // spray burst (320) from atomizer + smoke cloud around it
      if (burstT > 0) {
        burstT -= lastDt;
        var bp = burst.geometry.attributes.position.array;
        for (i = 0; i < burstN; i++) {
          bp[i * 3] += bvel[i * 3] * f;
          bp[i * 3 + 1] += bvel[i * 3 + 1] * f;
          bp[i * 3 + 2] += bvel[i * 3 + 2] * f;
          bvel[i * 3 + 1] -= .00009 * f;
          blife[i] -= lastDt;
          if (blife[i] <= 0) { bp[i * 3 + 1] = -50; }
        }
        burst.geometry.attributes.position.needsUpdate = true;
        var bk = clamp(burstT / 1.4, 0, 1), prog = 1 - bk;
        burst.material.opacity = bk * .9;
        burstHaze.material.opacity = bk * .4;
        burstHaze.scale.setScalar(.4 + prog * 2.2);
        for (i = 0; i < sprayCloud.length; i++) {
          var cl = sprayCloud[i], cu = cl.userData;
          cl.position.set(cu.ox + cu.vx * prog * 2.2, cu.oy + cu.vy * prog * 2.2, cu.oz + cu.vz * prog * 2.2);
          cl.quaternion.copy(camera.quaternion);
          cl.rotateZ(cu.rz + prog * .8);
          cl.scale.setScalar(cu.s0 * (.55 + prog * 1.5));
          cl.material.opacity = bk * .34 * (i === 0 ? 1 : .8);
        }
      }

      // warm key flicker (base 1.9) + coal glow
      key.intensity = 1.9 + Math.sin(t * 7.3) * .05 + Math.sin(t * 13.7) * .03;
      fill.intensity = .32 + Math.sin(t * 1.3) * .05;

      // cinematic intro reveal (perfume.js skips updateHeroIntro while env is active);
      // skipped after the intro so the steady-state tick allocates nothing.
      if (t < 2.4) {
        for (i = 0; i < heroSteps.length; i++) {
          var el = heroSteps[i]; if (!el) continue;
          var a = clamp((t - .35 - i * .32) / .85, 0, 1);
          el.style.opacity = String(a);
          el.style.transform = 'translateY(' + ((1 - a) * 40).toFixed(1) + 'px)';
          el.style.pointerEvents = a > .8 ? 'auto' : 'none';
        }
      }
      scrollVel *= .9;
    };

    // spray hook: amplify existing spray with a 320-particle gravity burst + smoke cloud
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
      for (var ci = 0; ci < sprayCloud.length; ci++) {
        var scm = sprayCloud[ci], scu = scm.userData, ca = (ci / sprayCloud.length) * PI2 + rnd() * .8;
        scu.ox = vA.x; scu.oy = vA.y; scu.oz = vA.z;
        scu.vx = Math.cos(ca) * rr(.15, .45); scu.vy = rr(.05, .35); scu.vz = Math.sin(ca) * rr(.15, .45);
        scu.rz = rnd() * PI2; scu.s0 = rr(.9, 1.4);
        scm.position.set(vA.x, vA.y, vA.z); scm.scale.setScalar(.2); scm.material.opacity = 0;
      }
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
        sparks: sparksN, dust: dustN, fireflies: 28, embers: emberN, burst: burstN, lite: lite,
        bottle: [bottle.position.x, bottle.position.y, bottle.position.z],
        yaw: bottle.rotation.y, pitch: bottle.rotation.x,
        dragYaw: envDragYaw, idleYaw: idleYaw, heroAz: heroAz,
        cam: [camera.position.x, camera.position.y, camera.position.z] };
    };

﻿    var st = document.createElement('style');
    st.textContent = 'body{background:#0b0806 !important;color:#e8dcc4 !important;}'
      + '#scene-canvas{filter:saturate(1.08) contrast(1.08) brightness(.99);}'
      + '#heroWordmark{opacity:.38 !important;}'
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
