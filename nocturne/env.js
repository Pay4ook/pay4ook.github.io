(function () {
  'use strict';
  var V = 'env-award-final';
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
    // deep cracks for the charred stump (ctex 256): raised char plates + black fissures
    function ctex(size) {
      return tex(size, size, function (g, w, h) {
        var u = size / 256;
        g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, w, h);
        // charred bark plates: irregular vertical ridges
        for (var i = 0; i < 26; i++) {
          var px = rnd() * w, py = rnd() * 30;
          g.strokeStyle = 'rgba(118,118,118,.4)'; g.lineWidth = rr(1.5, 3.5) * u;
          g.beginPath(); g.moveTo(px, py);
          while (py < h) { py += rr(14, 44); px += rr(-5, 5); g.lineTo(px, py); }
          g.stroke();
        }
        // deep fissures running up the trunk
        for (var c = 0; c < 24; c++) {
          var x = rnd() * w, y = rr(-20, 20);
          g.strokeStyle = 'rgba(0,0,0,.96)'; g.lineWidth = rr(4, 8) * u; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x, y);
          var sy0 = y;
          for (var s = 0; s < 11; s++) { x += rr(-9, 9); y += h / 9.5; g.lineTo(x, y); }
          g.stroke();
          g.strokeStyle = 'rgba(96,96,96,.32)'; g.lineWidth = rr(1, 2) * u;
          g.beginPath(); g.moveTo(x + 6, sy0); g.lineTo(x + 9, y); g.stroke();
        }
        // horizontal char checks
        for (var k = 0; k < 28; k++) {
          var hx = rnd() * w, hy = rnd() * h, hl = rr(8, 34);
          g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = rr(1.5, 4.5) * u;
          g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + hl, hy + rr(-5, 5)); g.stroke();
        }
        // ember-pitted grain
        for (var p = 0; p < 420; p++) {
          g.fillStyle = rnd() > .5 ? 'rgba(0,0,0,.55)' : 'rgba(86,86,86,.28)';
          g.fillRect(rnd() * w, rnd() * h, rr(1, 3) * u, rr(2, 7) * u);
        }
      }, false);
    }
    var crackBump = ctex(256);
    crackBump.wrapS = T.RepeatWrapping; crackBump.wrapT = T.RepeatWrapping; crackBump.repeat.set(3, 1);
    // cut-top detail (multiplies the 0x241a12 base): dark growth rings + radial cracks
    var ringTex = tex(256, 256, function (g, w, h) {
      var cx = w / 2, cy = h / 2;
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      for (var i = 17; i > 0; i--) {
        g.strokeStyle = i % 3 === 0 ? 'rgba(0,0,0,.72)' : 'rgba(0,0,0,' + rr(.25, .5).toFixed(2) + ')';
        g.lineWidth = rr(1.2, 3.2); g.beginPath();
        var off = rr(-3, 3), rr0 = i * 6.9 + rr(-1.6, 1.6);
        g.ellipse(cx + off, cy + off * .6, rr0, rr0 * .97, rr(-.3, .3), 0, PI2); g.stroke();
      }
      g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(cx, cy, 9, 0, PI2); g.fill();
      for (var k = 0; k < 13; k++) {
        var a = k / 13 * PI2 + rr(-.22, .22), r0 = rr(6, 22), r1 = rr(86, 126);
        g.strokeStyle = 'rgba(0,0,0,.92)'; g.lineWidth = rr(2, 5.5); g.lineCap = 'round';
        g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        for (var s = 1; s <= 4; s++) {
          var rs = r0 + (r1 - r0) * s / 4, as = a + rr(-.06, .06);
          g.lineTo(cx + Math.cos(as) * rs, cy + Math.sin(as) * rs);
        }
        g.stroke();
      }
      for (var m = 0; m < 90; m++) {
        g.fillStyle = 'rgba(0,0,0,' + rr(.03, .11).toFixed(2) + ')';
        var ma = rnd() * PI2, mr = Math.sqrt(rnd()) * 122;
        g.beginPath(); g.ellipse(cx + Math.cos(ma) * mr, cy + Math.sin(ma) * mr, rr(3, 12), rr(2, 7), ma, 0, PI2); g.fill();
      }
      var rimG = g.createRadialGradient(cx, cy, 96, cx, cy, 128);
      rimG.addColorStop(0, 'rgba(0,0,0,0)'); rimG.addColorStop(.78, 'rgba(0,0,0,.55)'); rimG.addColorStop(1, 'rgba(0,0,0,.96)');
      g.fillStyle = rimG; g.fillRect(0, 0, w, h);
    }, true);
    ringTex.wrapS = ringTex.wrapT = T.ClampToEdgeWrapping;
    // AO ring under the bottle: soft annulus that seats the bottle on the cut top
    var aoRingTex = tex(256, 256, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      var rg = g.createRadialGradient(128, 128, 30, 128, 128, 122);
      rg.addColorStop(0, 'rgba(0,0,0,.28)');
      rg.addColorStop(.42, 'rgba(0,0,0,.62)');
      rg.addColorStop(.62, 'rgba(0,0,0,.88)');
      rg.addColorStop(.78, 'rgba(0,0,0,.42)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    }, false);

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

    // ---------- STEP 1: charred stump pedestal ----------
    // Upright severed trunk with a clean cut top (no woven/basket jitter): deep-crack bump 256,
    // dark growth-ring top, moss at the base, 3 smouldering coals, AO ring, beans + chocolate ON the cut.
    var PED_X = 1.9, PED_Z = -2.6, PED_H = .62, PED_R = .66, PED_RB = .78;
    var stump = new T.Group(); stump.name = 'stump';
    stump.position.set(PED_X, GROUND_Y, PED_Z);
    var stumpSideMat = new T.MeshStandardMaterial({
      color: 0x17120e, roughness: .9, metalness: 0,
      bumpMap: crackBump, bumpScale: .12
    });
    var trunkMesh = new T.Mesh(new T.CylinderGeometry(PED_R, PED_RB, PED_H, 48, 4), stumpSideMat);
    trunkMesh.name = 'stumpTrunk';
    trunkMesh.position.y = PED_H / 2;
    trunkMesh.castShadow = !lite; trunkMesh.receiveShadow = !lite;
    stump.add(trunkMesh);
    // buttress roots at the base (charred, same material)
    for (var ri = 0; ri < 4; ri++) {
      var ra2 = ri / 4 * PI2 + .55 + rr(-.18, .18);
      var root = new T.Mesh(new T.CylinderGeometry(.075, .19, .74, 8, 2), stumpSideMat);
      root.position.set(Math.cos(ra2) * .64, .13, Math.sin(ra2) * .64);
      root.rotation.set(0, -ra2, 1.08 + rr(-.08, .08));
      root.castShadow = !lite; root.receiveShadow = !lite;
      stump.add(root);
    }
    // cut top: 0x241a12 base × ring detail + radial cracks
    var topMat = new T.MeshStandardMaterial({ map: ringTex, color: 0x241a12, roughness: .95, metalness: 0 });
    var pedTop = new T.Mesh(new T.CircleGeometry(PED_R, 64), topMat);
    pedTop.name = 'stumpCutTop';
    pedTop.rotation.x = -Math.PI / 2; pedTop.position.y = PED_H + .003; pedTop.receiveShadow = !lite;
    stump.add(pedTop);
    var STUMP_TOP = GROUND_Y + PED_H + .003; // world Y of the cut surface (stumpTopWorld)
    var PED_TOP = STUMP_TOP;

    // moss patches at base (0x2a3226, opacity .5)
    var mossMat = new T.MeshStandardMaterial({
      color: 0x2a3226, roughness: 1, metalness: 0, transparent: true, opacity: .5,
      depthWrite: false, side: T.DoubleSide
    });
    var mossGrp = new T.Group(); mossGrp.name = 'moss';
    for (var mi = 0; mi < 9; mi++) {
      var ma2 = mi / 9 * PI2 + rr(-.25, .25);
      var mm = new T.Mesh(new T.CircleGeometry(rr(.16, .3), 16), mossMat);
      mm.rotation.set(-Math.PI / 2, 0, rnd() * PI2);
      var md = rr(.72, .98);
      mm.position.set(Math.cos(ma2) * md, .012 + rr(0, .008), Math.sin(ma2) * md);
      mm.scale.set(1, rr(.55, .9), 1);
      mossGrp.add(mm);
    }
    for (var mj = 0; mj < 3; mj++) {
      var mja = .5 + mj * 1.9 + rr(-.3, .3);
      var mms = new T.Mesh(new T.CircleGeometry(rr(.12, .2), 14), mossMat);
      mms.position.set(Math.cos(mja) * (PED_RB - .01), rr(.06, .16), Math.sin(mja) * (PED_RB - .01));
      mms.rotation.set(0, Math.PI / 2 - mja, rr(-.3, .3));
      mms.scale.set(.7, 1.25, 1);
      mossGrp.add(mms);
    }
    stump.add(mossGrp);

    // AO ring under the bottle on the cut top
    var aoRing = new T.Mesh(new T.PlaneGeometry(1.24, 1.24), new T.MeshBasicMaterial({
      map: aoRingTex, transparent: true, opacity: .9, depthWrite: false
    }));
    aoRing.name = 'aoRing';
    aoRing.rotation.x = -Math.PI / 2; aoRing.position.y = PED_H + .008; aoRing.renderOrder = 2;
    stump.add(aoRing);

    // 3 smouldering coals on the cut rim: charred chunk + additive glow 0xff6a2a @ opacity .3 (flickers in tick)
    var coalMat = new T.MeshStandardMaterial({ color: 0x0e0b09, roughness: .86, metalness: 0 });
    var coals = [];
    var coalSpec = [[-.5, -.2], [.5, -.22], [.12, -.55]];
    for (var ci = 0; ci < 3; ci++) {
      var cxl = coalSpec[ci][0], czl = coalSpec[ci][1];
      var chunk = new T.Mesh(new T.IcosahedronGeometry(rr(.042, .056), 0), coalMat);
      chunk.position.set(cxl, PED_H + .003 + .035, czl);
      chunk.scale.set(1, .72, 1.1);
      chunk.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      chunk.castShadow = !lite; stump.add(chunk);
      var em = glowSprite(.3, 0xff6a2a);
      em.position.set(cxl * .92, PED_H + .075, czl * .92);
      var es = rr(.28, .36);
      em.scale.setScalar(es);
      em.userData = { ph: ci * 2.1, base: es };
      stump.add(em); coals.push(em);
    }

    // cocoa beans ON the cut top: y = stumpTopWorld + half-height
    var beanR = .05, beanHalf = beanR * .62;
    var beanMat = new T.MeshPhysicalMaterial({ color: 0x2c1a11, roughness: .3, clearcoat: .6, clearcoatRoughness: .22, metalness: 0 });
    var grooveMat = new T.MeshBasicMaterial({ color: 0x070503 });
    var beanSpec = [[-.56, .08, .3], [-.44, .34, 1.2], [-.3, .5, 2.1], [.42, .36, .7], [.57, .16, 1.9], [.3, .52, 2.8], [-.12, .58, .5]];
    var beansGroup = new T.Group(); beansGroup.name = 'beansOnTop';
    for (var bi = 0; bi < beanSpec.length; bi++) {
      var bxl = beanSpec[bi][0], bzl = beanSpec[bi][1], bry = beanSpec[bi][2];
      var bn = new T.Mesh(new T.SphereGeometry(beanR, 14, 10), beanMat);
      bn.scale.set(1, .62, .75);
      bn.position.set(bxl, PED_H + .003 + beanHalf, bzl); // ON cut top: + half-height
      bn.rotation.y = bry; bn.castShadow = !lite; beansGroup.add(bn);
      var gr = new T.Mesh(new T.BoxGeometry(.004, .005, .068), grooveMat);
      gr.position.set(bxl, PED_H + .003 + beanHalf * 2 + .001, bzl);
      gr.rotation.y = bry; beansGroup.add(gr);
    }
    stump.add(beansGroup);

    // dark chocolate slabs ON the cut top: y = stumpTopWorld + half-height (.025)
    var chocMat = new T.MeshPhysicalMaterial({ color: 0x1f120c, roughness: .36, clearcoat: .32, clearcoatRoughness: .3, metalness: 0 });
    var chocSpec = [[.02, .5, .12, .2, .14], [.4, -.3, -.55, .16, .12]];
    var chocGroup = new T.Group(); chocGroup.name = 'chocolateOnTop';
    for (var hi = 0; hi < chocSpec.length; hi++) {
      var hxl = chocSpec[hi][0], hzl = chocSpec[hi][1], hry = chocSpec[hi][2], hwl = chocSpec[hi][3], hdl = chocSpec[hi][4];
      var hb = new T.Mesh(new T.BoxGeometry(hwl, .05, hdl), chocMat);
      hb.position.set(hxl, PED_H + .003 + .025, hzl); // ON cut top: + half-height
      hb.rotation.y = hry; hb.castShadow = !lite; chocGroup.add(hb);
    }
    stump.add(chocGroup);
    scene.add(stump);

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
          // rim motes sit on the cut top just outside the bottle footprint / near the 3 coals
          ea2 = k / rimN * PI2 + rr(-.25, .25); er2 = rr(.54, .62); ey2 = PED_TOP + rr(.02, .05);
        } else {
          // flank motes drift up the charred trunk side
          ea2 = .3 + (k - rimN) / (emberN - rimN) * 2.3 + rr(-.1, .1); er2 = rr(.72, .82); ey2 = GROUND_Y + rr(.06, .42);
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
      var a = rnd() * PI2, r = rr(.5, .62);
      p[i * 3] = PED_X + Math.cos(a) * r; p[i * 3 + 1] = PED_TOP + rr(-.02, .08); p[i * 3 + 2] = PED_Z + Math.sin(a) * r;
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
    var SC = [1, .85, .95, .85, .85, 1];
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

    // autoframe (order: bottle + stump, pad 1.3) with preallocated scratch; restores camera when asked.
    // Accepts [bottle] or [bottle, stump]; verifies all 8 combined-bounds corners stay inside the frame.
    var fSaveP = new T.Vector3(), fSaveQ = new T.Quaternion(), fDir = new T.Vector3();
    var fMin = new T.Vector3(), fMax = new T.Vector3(), fCenter = new T.Vector3();
    var ORDER_DIR_X = .22, ORDER_DIR_Y = .14;
    var ORDER_YAW = Math.atan2(ORDER_DIR_X, 1);
    var heroFrameObjs = [bottle], orderFrameObjs = [bottle, stump];
    function frameObjects(cam, objs, pad, outPos, outLook, restore) {
      var oi, k, first = true;
      if (restore) { fSaveP.copy(cam.position); fSaveQ.copy(cam.quaternion); }
      cam.updateMatrixWorld(true);
      for (oi = 0; oi < objs.length; oi++) {
        objs[oi].updateMatrixWorld(true);
        box.setFromObject(objs[oi]);
        // setFromObject returns world-space AABB
        if (first) { fMin.copy(box.min); fMax.copy(box.max); first = false; }
        else { fMin.min(box.min); fMax.max(box.max); }
      }
      fCenter.copy(fMin).add(fMax).multiplyScalar(.5);
      sph.center.copy(fCenter);
      sph.radius = fCenter.distanceTo(fMax);
      fDir.set(ORDER_DIR_X, ORDER_DIR_Y, 1).normalize();
      var f = cam.fov * T.MathUtils.DEG2RAD;
      var d = (sph.radius / Math.sin(f / 2)) * pad;
      outPos.copy(fCenter).addScaledVector(fDir, d);
      outLook.copy(fCenter);
      cam.position.copy(outPos); cam.lookAt(outLook); cam.updateMatrixWorld(true);
      for (var it = 0; it < 6; it++) {
        var ok = true;
        for (k = 0; k < 8; k++) {
          vA.set(k & 1 ? fMax.x : fMin.x, k & 2 ? fMax.y : fMin.y, k & 4 ? fMax.z : fMin.z).project(cam);
          if (Math.abs(vA.x) > .9 || Math.abs(vA.y) > .9 || vA.z > 1) { ok = false; break; }
        }
        if (ok) break;
        d *= 1.07;
        outPos.copy(fCenter).addScaledVector(fDir, d);
        cam.position.copy(outPos); cam.lookAt(outLook); cam.updateMatrixWorld(true);
      }
      if (restore) { cam.position.copy(fSaveP); cam.quaternion.copy(fSaveQ); cam.updateMatrixWorld(true); }
      return d;
    }

    // one-shot autoframe for hero/anatomy: scale their preset distances if needed
    camera.fov = 45; camera.updateProjectionMatrix();
    var fd = frameObjects(camera, heroFrameObjs, 1.20, camA, lookA, true);
    if (fd > CAM.hero[2]) { CAM.hero[2] = fd; CAM.anatomy[2] = Math.max(CAM.anatomy[2], fd * .9); }
    var camCurve = new T.CatmullRomCurve3(ids.map(function (id) { var a = CAM[id]; return new T.Vector3(a[0], a[1], a[2]); }));
    var lookCurve = new T.CatmullRomCurve3(ids.map(function (id) { var a = LOOK[id]; return new T.Vector3(a[0], a[1], a[2]); }));

    var tSmooth = 0, lastDt = .016, tAnim = 0, scrollVel = 0, lastScroll = window.scrollY || 0;
    var botP = new T.Vector3(), camTgt = new T.Vector3(), lookTgt = new T.Vector3(), lookSm = new T.Vector3(0, 0, 0);
    var botS = 1, landY = 0, landV = 0, landInit = false, orderTargetY = 0;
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
    // below0 = distance from bottle origin to world-space bottom, in local units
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
      noteActiveSection();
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

      // ---------- bottle choreography ----------
      var ow = clamp(wbuf[5], 0, 1);
      var ordK = clamp((ow - .18) / .55, 0, 1);
      ordK = ordK * ordK * (3 - 2 * ordK);
      var inOrder = ordK > .9995;

      botP.set(0, 0, 0);
      var scT = 0;
      for (i = 0; i < ids.length; i++) {
        var w = wbuf[i];
        botP.x += w * BPOS[i][0]; botP.y += w * BPOS[i][1]; botP.z += w * BPOS[i][2];
        scT += w * SC[i];
      }
      // scale: smooth between sections; locked to the order scale once landed
      botS += (scT - botS) * .1;
      if (inOrder) botS = SC[5];
      bottle.scale.setScalar(botS);

      // STEP 1: order landing onto the stump. target Y chosen so the bottle's
      // world min.y rests exactly on the stump top: target = stumpTop - (worldMin.y - position.y)
      bottle.updateMatrixWorld(true);
      box.setFromObject(bottle);
      var targetLand = STUMP_TOP - (box.min.y - bottle.position.y);
      orderTargetY = targetLand;
      if (!landInit) { landY = targetLand; landV = 0; landInit = true; }
      landV += (targetLand - landY) * 90 * lastDt;
      landV *= Math.exp(-14 * lastDt);
      landY += landV * lastDt;
      // contact clamp: once seated, zero velocity + exact seat (no residual bob / overshoot)
      if (inOrder || (ow > .985 && Math.abs(landY - targetLand) < .006 && Math.abs(landV) < .08)) {
        landY = targetLand; landV = 0;
      }
      botP.y += ow * (landY - botP.y);

      bottle.position.lerp(botP, .12);
      var bob = Math.sin(tAnim * 1.1) * .035 * (1 - clamp(ow * 1.6, 0, 1));
      bottle.position.y += bob;
      if (inOrder) bottle.position.set(PED_X, targetLand, PED_Z);

      // rotation: hero/notes idle + drag + pointer; order forces upright facing the order camera (no tilt/lean)
      var yaw = idleYaw + envDragYaw + ptrSX * .06;
      var pitch = clamp(envDragPitch + ptrSY * .03, -.28, .28);
      var lean = Math.sin(tAnim * .7) * .02 - ptrSX * .025;
      var rx = pitch * (1 - ordK);
      var rz = lean * (1 - ordK);
      var ry = yaw + (ORDER_YAW - yaw) * ordK;
      if (inOrder) { rx = 0; rz = 0; ry = ORDER_YAW; }
      bottle.rotation.set(rx, ry, rz);

      // STEP 1: enforce exact seat AFTER upright rotation is applied in order.
      if (inOrder) {
        bottle.updateMatrixWorld(true);
        box.setFromObject(bottle);
        var seatOff = box.min.y - bottle.position.y;
        bottle.position.set(PED_X, STUMP_TOP - seatOff, PED_Z);
        orderTargetY = bottle.position.y;
        landY = bottle.position.y;
        landV = 0;
      }

      // STEP 1 camera: order autoframes bottle+stump (pad 1.3) so BOTH sit fully in frame; mobile frames bottle.
      if (wbuf[5] > .02) {
        frameObjects(camera, orderFrameObjs, 1.3, camA, lookA, true);
        var fw = clamp(wbuf[5] * 1.2, 0, 1);
        camTgt.lerp(camA, fw);
        lookTgt.lerp(lookA, fw);
      } else if (lite) {
        frameObjects(camera, heroFrameObjs, 1.5, camA, lookA, true);
        camTgt.lerp(camA, 1);
        lookTgt.lerp(lookA, 1);
      }
      camera.fov = 45; camera.updateProjectionMatrix();
      camera.position.lerp(camTgt, .08);
      lookSm.lerp(lookTgt, .1);
      camera.lookAt(lookSm);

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
      bottleShadow.material.opacity = (.12 + (1 - clamp(bottle.position.y + below0 * botS - GROUND_Y, 0, 3) / 3) * .3) * (1 - ordK);
      refl.material.opacity = .10 * (1 - ordK);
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
      // 3 smouldering coals: additive 0xff6a2a @ opacity .3 with flicker + warm coal light
      for (i = 0; i < coals.length; i++) {
        var eu = coals[i].userData;
        var ek = .5 + .5 * (.5 + .5 * Math.sin(t * 5.3 + eu.ph) * .7 + .3 * Math.sin(t * 11.1 + eu.ph * 1.7));
        coals[i].material.opacity = .3 * ek;
        coals[i].scale.setScalar(eu.base * (.88 + .2 * ek));
      }
      coalLight.intensity = .8 + Math.sin(t * 4.3) * .18 + Math.sin(t * 7.7) * .08;
      emberPts.material.opacity = .82 + Math.sin(t * 4.1) * .13 + Math.sin(t * 9.3) * .05;

      // smoke-wipe exposure dip: .92 -> 1 over .8s on every new active section
      if (dipT > 0) {
        dipT -= lastDt;
        var dk = 1 - clamp(dipT / .8, 0, 1);
        renderer.toneMappingExposure = 1.02 * (.92 + .08 * (1 - (1 - dk) * (1 - dk)));
        if (dipT <= 0) { dipT = 0; renderer.toneMappingExposure = 1.02; }
      }

      // custom cursor follow (dot instant, ring eased); writes only when quantised position changes
      if (curOn) {
        var cqx = Math.round(curTX), cqy = Math.round(curTY);
        if (cqx !== curDotQX || cqy !== curDotQY) {
          curDotQX = cqx; curDotQY = cqy;
          curDot.style.transform = 'translate3d(' + cqx + 'px,' + cqy + 'px,0)';
        }
        var ck = 1 - Math.pow(.8, f);
        curRX += (curTX - curRX) * ck; curRY += (curTY - curRY) * ck;
        var crx = Math.round(curRX), cry = Math.round(curRY);
        if (crx !== curRingQX || cry !== curRingQY || curHover !== curRingHover) {
          curRingQX = crx; curRingQY = cry; curRingHover = curHover;
          curRing.style.transform = 'translate3d(' + crx + 'px,' + cry + 'px,0)' + (curHover ? ' scale(1.6)' : '');
        }
      }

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

    // ============================================================
    // FINAL UI LAYER — reveal, intro letters, cursor, magnet, rail/wipe, ambient, seal
    // ============================================================
    var docEl = document.documentElement;
    var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var mqFine = window.matchMedia ? window.matchMedia('(pointer: fine)') : { matches: false };
    var finePointer = !!mqFine.matches;

    // ---------- Step 2: line-mask reveal (headings + leads split into line spans, IntersectionObserver) ----------
    var revealEls = [];
    (function () {
      var list = document.querySelectorAll('.section__title, .hero__tagline, .hero__lead, .section__lead');
      for (var i = 0; i < list.length; i++) revealEls.push(list[i]);
    })();
    function splitLines(el) {
      if (!el || el.getAttribute('data-rv') === '1') return;
      var toks = [];
      (function walk(node, cls) {
        for (var n = node.firstChild; n; n = n.nextSibling) {
          if (n.nodeType === 3) {
            var parts = n.nodeValue.split(/\s+/);
            for (var p = 0; p < parts.length; p++) if (parts[p]) toks.push({ w: parts[p], c: cls });
          } else if (n.nodeType === 1) {
            if (n.tagName === 'BR') toks.push({ br: true });
            else walk(n, (cls + ' ' + (n.className || '')).replace(/^\s+|\s+$/g, ''));
          }
        }
      })(el, '');
      el.textContent = '';
      var spans = [], k;
      for (k = 0; k < toks.length; k++) {
        var tk = toks[k];
        if (tk.br) { el.appendChild(document.createElement('br')); continue; }
        if (spans.length) el.appendChild(document.createTextNode(' '));
        var s = document.createElement('span');
        s.className = 'rv-w ' + tk.c; s.textContent = tk.w;
        el.appendChild(s); spans.push(s);
      }
      // group words into visual lines by measured top offset
      var lines = [], cur = null, lastTop = null, kids = [];
      for (k = 0; k < el.childNodes.length; k++) kids.push(el.childNodes[k]);
      for (k = 0; k < kids.length; k++) {
        var ch = kids[k];
        if (ch.nodeType === 1 && ch.tagName === 'BR') { cur = null; lastTop = null; continue; }
        if (ch.nodeType === 1 && ch.className && ch.className.indexOf('rv-w') === 0) {
          var top = Math.round(ch.getBoundingClientRect().top);
          if (!cur || (lastTop !== null && Math.abs(top - lastTop) > 4)) { cur = { nodes: [] }; lines.push(cur); lastTop = top; }
          else if (cur.nodes.length) cur.nodes.push(document.createTextNode(' '));
          cur.nodes.push(ch);
        }
      }
      el.textContent = '';
      for (k = 0; k < lines.length; k++) {
        var lineEl = document.createElement('span'); lineEl.className = 'rv-line';
        var inEl = document.createElement('span'); inEl.className = 'rv-line__in';
        inEl.style.setProperty('--i', String(k));
        var nds = lines[k].nodes;
        for (var q = 0; q < nds.length; q++) inEl.appendChild(nds[q]);
        lineEl.appendChild(inEl); el.appendChild(lineEl);
      }
      el.setAttribute('data-rv', '1');
      el.classList.add('rv');
    }
    var rvObs = null;
    if ('IntersectionObserver' in window) {
      rvObs = new IntersectionObserver(function (entries, obs) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add('is-revealed');
            obs.unobserve(entries[i].target);
          }
        }
      }, { root: null, rootMargin: '0px 0px -6% 0px', threshold: .1 });
    }
    function splitAllReveal() {
      for (var i = 0; i < revealEls.length; i++) {
        var el = revealEls[i]; if (!el) continue;
        if (el.__rvHtml === undefined) el.__rvHtml = el.innerHTML;
        else el.innerHTML = el.__rvHtml;
        el.removeAttribute('data-rv');
        el.classList.remove('rv', 'is-revealed');
        splitLines(el);
        if (rvObs) rvObs.observe(el); else el.classList.add('is-revealed');
      }
    }
    var splitDone = false;
    function runSplit() { if (splitDone) return; splitDone = true; splitAllReveal(); }
    (function scheduleSplit() {
      if (document.fonts && document.fonts.load) {
        Promise.all([
          document.fonts.load('300 80px "Cormorant Garamond"', 'Аромат после полуночи'),
          document.fonts.load('italic 300 48px "Cormorant Garamond"', 'Аромат после полуночи'),
          document.fonts.load('500 11px "JetBrains Mono"', 'АРОМАТ'),
          document.fonts.load('400 16px "Manrope"', 'Аромат')
        ]).then(function () {
          if (document.fonts.ready) document.fonts.ready.then(runSplit); else runSplit();
        }, runSplit);
        setTimeout(runSplit, 1800);
      } else setTimeout(runSplit, 80);
    })();
    var rvResizeT = 0;
    window.addEventListener('resize', function () {
      if (!splitDone) return;
      clearTimeout(rvResizeT);
      rvResizeT = setTimeout(function () { splitAllReveal(); }, 180);
    }, { passive: true });

    // ---------- Step 3.8: letter-by-letter intro (N O C T U R N E), blur 8 -> 0, stagger .06s ----------
    var wordmarkEl = document.getElementById('heroWordmark');
    var wordmarkLit = false;
    function lightWordmark() {
      if (wordmarkLit || !wordmarkEl) return;
      wordmarkLit = true;
      wordmarkEl.classList.add('is-lit');
    }
    if (mqReduce.matches) lightWordmark();
    else requestAnimationFrame(function () { setTimeout(lightWordmark, 160); });

    // ---------- Step 3.5: smoke wipe — 40 bottom-edge sprites + exposure dip .92 -> 1 over .8s ----------
    var wipeEl = document.getElementById('smokeWipe');
    if (wipeEl) {
      for (var wp = 0; wp < 40; wp++) {
        var puf = document.createElement('span');
        puf.style.setProperty('--x', ((wp + rnd() * .9) / 40 * 108 - 4).toFixed(2) + 'vw');
        puf.style.setProperty('--w', rr(16, 34).toFixed(1) + 'vw');
        puf.style.setProperty('--h', rr(18, 32).toFixed(1) + 'vh');
        puf.style.setProperty('--dx', rr(-14, 14).toFixed(0) + 'vw');
        puf.style.setProperty('--dy', rr(46, 84).toFixed(0) + 'vh');
        puf.style.setProperty('--d', rr(0, .32).toFixed(2) + 's');
        puf.style.setProperty('--t', rr(1.15, 1.9).toFixed(2) + 's');
        puf.style.setProperty('--rot', rr(-40, 40).toFixed(0) + 'deg');
        puf.style.setProperty('--o', rr(.42, .78).toFixed(2));
        wipeEl.appendChild(puf);
      }
    }
    var activeIdx = 0, lastActiveIdx = -1, wipeCount = 0, dipT = 0;
    function triggerWipe() {
      if (mqReduce.matches) { renderer.toneMappingExposure = 1.02; return; }
      wipeCount++;
      dipT = .8;
      if (wipeEl) {
        wipeEl.classList.remove('is-burst');
        void wipeEl.offsetWidth;
        wipeEl.classList.add('is-burst');
      }
    }
    function noteActiveSection() {
      var bi = 0, bw = -1;
      for (var k = 0; k < wbuf.length; k++) if (wbuf[k] > bw) { bw = wbuf[k]; bi = k; }
      activeIdx = bi;
      if (lastActiveIdx === -1) { lastActiveIdx = bi; return; }
      if (bi !== lastActiveIdx) { lastActiveIdx = bi; triggerWipe(); }
    }

    // ---------- Step 3.1 cursor (4px dot + 26px gold ring, difference) + Step 3.2 magnetic buttons (<= 6px) ----------
    var cursorEl = document.getElementById('cursor');
    var curRing = cursorEl ? cursorEl.querySelector('.cursor__ring') : null;
    var curDot = cursorEl ? cursorEl.querySelector('.cursor__dot') : null;
    var curOn = finePointer && !mqReduce.matches && !!cursorEl;
    var curTX = window.innerWidth * .5, curTY = window.innerHeight * .5, curRX = curTX, curRY = curTY;
    var curDotQX = -1, curDotQY = -1, curRingQX = -1, curRingQY = -1, curRingHover = false, curHover = false;
    if (curOn) docEl.classList.add('has-cursor');

    var magnetEls = [], magTX = [], magTY = [], magQX = [], magQY = [], magR = [];
    (function () {
      var list = document.querySelectorAll('.btn');
      for (var i = 0; i < list.length; i++) {
        magnetEls.push(list[i]); magTX.push(0); magTY.push(0); magQX.push(-999); magQY.push(-999); magR.push(0, 0, 0, 0);
      }
    })();
    function updateMagnet(cx, cy) {
      var n = magnetEls.length; if (!n) return;
      var i, el, r, disabled = mqReduce.matches || !finePointer;
      for (i = 0; i < n; i++) {
        el = magnetEls[i];
        if (disabled) { magTX[i] = 0; magTY[i] = 0; continue; }
        r = el.getBoundingClientRect();
        magR[i * 4] = r.left; magR[i * 4 + 1] = r.top; magR[i * 4 + 2] = r.width; magR[i * 4 + 3] = r.height;
      }
      if (!disabled) {
        for (i = 0; i < n; i++) {
          var w = magR[i * 4 + 2], h = magR[i * 4 + 3];
          if (w < 2 || h < 2) { magTX[i] = 0; magTY[i] = 0; continue; }
          var dx = cx - (magR[i * 4] + w * .5), dy = cy - (magR[i * 4 + 1] + h * .5);
          var rad = Math.max(w, h) * .5 + 54, d2 = dx * dx + dy * dy;
          if (d2 < rad * rad) {
            var fall = 1 - Math.sqrt(d2) / rad; fall = fall * fall * (3 - 2 * fall);
            magTX[i] = Math.round(clamp(dx * .22, -6, 6) * fall * 100) / 100;
            magTY[i] = Math.round(clamp(dy * .22, -6, 6) * fall * 100) / 100;
          } else { magTX[i] = 0; magTY[i] = 0; }
        }
      }
      for (i = 0; i < n; i++) {
        if (magTX[i] !== magQX[i] || magTY[i] !== magQY[i]) {
          magQX[i] = magTX[i]; magQY[i] = magTY[i];
          magnetEls[i].style.transform = (magTX[i] === 0 && magTY[i] === 0) ? '' : 'translate3d(' + magTX[i] + 'px,' + magTY[i] + 'px,0)';
        }
      }
    }
    function onCursorMove(e) {
      if (e.pointerType === 'touch') return;
      curTX = e.clientX; curTY = e.clientY;
      if (curOn && curRing) {
        var hov = !!(e.target && e.target.closest && e.target.closest('a,button,[data-hover],input,select,textarea,label,.btn'));
        if (hov !== curHover) { curHover = hov; curRing.classList.toggle('is-hover', hov); }
      }
      updateMagnet(e.clientX, e.clientY);
    }
    window.addEventListener('pointermove', onCursorMove, { passive: true });
    window.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch') updateMagnet(e.clientX, e.clientY); }, { passive: true });
    docEl.addEventListener('mouseleave', function () {
      updateMagnet(-9999, -9999);
      if (curRing && curHover) { curHover = false; curRing.classList.remove('is-hover'); }
    });
    window.addEventListener('blur', function () { updateMagnet(-9999, -9999); });
    function onReduceChange() {
      if (mqReduce.matches) {
        curOn = false; docEl.classList.remove('has-cursor');
        if (curRing) { curHover = false; curRing.classList.remove('is-hover'); }
        updateMagnet(-9999, -9999);
        lightWordmark();
      } else if (finePointer && cursorEl) {
        curOn = true; docEl.classList.add('has-cursor');
      }
      dipT = 0; renderer.toneMappingExposure = 1.02;
    }
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', onReduceChange);
    else if (mqReduce.addListener) mqReduce.addListener(onReduceChange);

    // ---------- Step 3.4: WebAudio ambient (brown wind 320Hz @ .05, rare fire crackles, 55Hz drone + .07Hz LFO @ .06) ----------
    var soundBtn = document.getElementById('soundToggle');
    var soundTxt = document.getElementById('soundText');
    var soundOn = false, audio = null;
    function initAudio() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      var ctx;
      try { ctx = new AC(); } catch (err) { return null; }
      var sr = ctx.sampleRate;
      var master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      // brown noise wind: lowpass 320Hz, gain .05, seamless 6s loop
      var wlen = Math.floor(sr * 6), wbufA = ctx.createBuffer(1, wlen, sr), wd = wbufA.getChannelData(0);
      var brown = 0, i, j, xf = Math.min(6000, Math.floor(wlen * .1));
      for (i = 0; i < wlen; i++) { brown = (brown + .02 * (Math.random() * 2 - 1)) / 1.02; wd[i] = brown * 3.2; }
      for (j = 0; j < xf; j++) { var a = j / xf; wd[j] *= a; wd[wlen - 1 - j] *= a; }
      var wind = ctx.createBufferSource(); wind.buffer = wbufA; wind.loop = true;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; lp.Q.value = .3;
      var windGain = ctx.createGain(); windGain.gain.value = .05;
      wind.connect(lp); lp.connect(windGain); windGain.connect(master);
      // fire: rare crackle impulses baked into a loopable 8s buffer, band-passed
      var clen = Math.floor(sr * 8), cbuf = ctx.createBuffer(1, clen, sr), cd = cbuf.getChannelData(0);
      for (var p = 0; p < 9; p++) {
        var at = Math.floor(rnd() * (clen - 8000)) + 200, dur = Math.floor(rr(60, 420)), amp = rr(.25, .8);
        for (var n = 0; n < dur; n++) cd[at + n] += (Math.random() * 2 - 1) * Math.exp(-n / (dur * .2)) * amp;
      }
      var crackle = ctx.createBufferSource(); crackle.buffer = cbuf; crackle.loop = true;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = .6;
      var crackleGain = ctx.createGain(); crackleGain.gain.value = .05;
      crackle.connect(bp); bp.connect(crackleGain); crackleGain.connect(master);
      // drone: 55Hz sine + 0.07Hz LFO on its gain, gain .06
      var drone = ctx.createOscillator(); drone.type = 'sine'; drone.frequency.value = 55;
      var droneGain = ctx.createGain(); droneGain.gain.value = .06;
      drone.connect(droneGain); droneGain.connect(master);
      var lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = .07;
      var lfoGain = ctx.createGain(); lfoGain.gain.value = .02;
      lfo.connect(lfoGain); lfoGain.connect(droneGain.gain);
      var t0 = ctx.currentTime;
      wind.start(t0); crackle.start(t0); drone.start(t0); lfo.start(t0);
      return { ctx: ctx, master: master, windGain: windGain, crackleGain: crackleGain, droneGain: droneGain, lfo: lfo, lp: lp, bp: bp };
    }
    function setSound(on) {
      if (on && !audio) audio = initAudio();
      if (!audio) { if (soundTxt) soundTxt.textContent = 'SOUND: N/A'; return; }
      var ctx = audio.ctx, now = ctx.currentTime, g = audio.master.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      if (on) {
        if (ctx.state === 'suspended' && ctx.resume) { try { ctx.resume(); } catch (err) {} }
        g.linearRampToValueAtTime(1, now + .8);
      } else {
        g.linearRampToValueAtTime(0, now + .6);
      }
      soundOn = !!on;
      if (soundBtn) {
        soundBtn.classList.toggle('is-on', soundOn);
        soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
        soundBtn.setAttribute('aria-label', soundOn ? 'Фоновый звук включён — выключить звук' : 'Фоновый звук выключен — включить звук');
      }
      if (soundTxt) soundTxt.textContent = soundOn ? 'SOUND: ON' : 'SOUND: OFF';
    }
    if (soundBtn) soundBtn.addEventListener('click', function () { setSound(!soundOn); });

    // ---------- Step 3.6: submit -> button morph, wax seal stamp + smoke puff, form locked ----------
    var orderForm = document.getElementById('orderForm');
    var formStatusEl = document.getElementById('formStatus');
    var submitBtn = document.getElementById('orderSubmit');
    var sealEl = document.getElementById('waxSeal');
    var formLocked = false, sealStamped = false;
    if (orderForm) {
      // capture-phase claim on document: wins over perfume.js's bubble listener on the form
      document.addEventListener('submit', function (e) {
        if (e.target !== orderForm) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        e.stopPropagation();
        if (formLocked) return;
        var nameEl = document.getElementById('orderName'), phoneEl = document.getElementById('orderPhone'), consentEl = document.getElementById('orderAgree');
        var nameV = nameEl ? nameEl.value.trim() : '', phoneV = phoneEl ? phoneEl.value.trim() : '', consentV = !!(consentEl && consentEl.checked);
        if (formStatusEl) formStatusEl.className = 'form-status';
        if (!nameV || !phoneV) {
          if (formStatusEl) { formStatusEl.textContent = 'Пожалуйста, укажите имя и телефон.'; formStatusEl.classList.add('is-error'); }
          return;
        }
        if (!consentV) {
          if (formStatusEl) { formStatusEl.textContent = 'Нужно подтвердить согласие, чтобы мы могли связаться с вами.'; formStatusEl.classList.add('is-error'); }
          return;
        }
        formLocked = true; sealStamped = true;
        orderForm.classList.add('is-locked');
        var fields = orderForm.querySelectorAll('input, button');
        for (var fi = 0; fi < fields.length; fi++) fields[fi].disabled = true;
        if (submitBtn) {
          submitBtn.classList.add('is-accepted');
          var lbl = submitBtn.querySelector('span'); if (lbl) lbl.textContent = 'ЗАЯВКА ПРИНЯТА';
        }
        if (formStatusEl) {
          formStatusEl.textContent = 'Заявка принята — мы свяжемся с вами в ближайшее время.';
          try { formStatusEl.setAttribute('tabindex', '-1'); formStatusEl.focus({ preventScroll: true }); } catch (err) {}
        }
        if (sealEl) sealEl.classList.add('is-stamped');
        if (orderEl) orderEl.classList.add('is-stamped');
      }, true);
    }

    N.envDebug = function () {
      bottle.updateMatrixWorld(true);
      box.setFromObject(bottle);
      // setFromObject returns world-space AABB
      var bMinY = box.min.y, mx = 0, k;
      for (k = 0; k < 8; k++) {
        vA.set(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).project(camera);
        mx = Math.max(mx, Math.abs(vA.x), Math.abs(vA.y));
      }
      // order framing: combined bottle + stump box in NDC (world space)
      var omx = 0, first = true;
      for (var oi = 0; oi < orderFrameObjs.length; oi++) {
        box.setFromObject(orderFrameObjs[oi]);
        // world-space AABB
        if (first) { fMin.copy(box.min); fMax.copy(box.max); first = false; }
        else { fMin.min(box.min); fMax.max(box.max); }
      }
      for (k = 0; k < 8; k++) {
        vA.set(k & 1 ? fMax.x : fMin.x, k & 2 ? fMax.y : fMin.y, k & 4 ? fMax.z : fMin.z).project(camera);
        omx = Math.max(omx, Math.abs(vA.x), Math.abs(vA.y));
      }
      var railNames = [];
      var railLinks = document.querySelectorAll('#sectionNav .rail__tick');
      for (k = 0; k < railLinks.length; k++) {
        if (railLinks[k].classList.contains('is-current')) railNames.push(railLinks[k].getAttribute('aria-label'));
      }
      return { version: V, ndc: mx, smoke: smokeN, lit: smokeLitN, billboards: billboards.length,
        sparks: sparksN, dust: dustN, fireflies: 28, embers: emberN, burst: burstN, lite: lite,
        moss: mossGrp.children.length, ao: aoRing ? 1 : 0,
        stumpTopWorld: STUMP_TOP, stumpSideColor: '#' + stumpSideMat.color.getHexString(), stumpRoughness: stumpSideMat.roughness,
        bumpScale: stumpSideMat.bumpScale, bumpSize: crackBump.image ? crackBump.image.width : 0,
        topBaseColor: '#' + topMat.color.getHexString(), mossColor: '#' + mossMat.color.getHexString(), mossOpacity: mossMat.opacity,
        coals: coals.length, coalOpacity: coals.length ? coals[0].material.opacity : 0,
        beans: beanSpec.length, choc: chocGroup.children.length,
        beanLocalY: beansGroup.children.length ? beansGroup.children[0].position.y : 0,
        chocLocalY: chocGroup.children.length ? chocGroup.children[0].position.y : 0,
        bottle: [bottle.position.x, bottle.position.y, bottle.position.z],
        bottleMinY: bMinY, landingDelta: bMinY - STUMP_TOP,
        rot: [bottle.rotation.x, bottle.rotation.y, bottle.rotation.z],
        yaw: bottle.rotation.y, pitch: bottle.rotation.x, roll: bottle.rotation.z,
        orderWeight: wbuf[5], orderTargetY: orderTargetY, orderDeltaY: bottle.position.y - orderTargetY, orderScale: botS,
        orderNdc: omx, cam: [camera.position.x, camera.position.y, camera.position.z],
        dragYaw: envDragYaw, idleYaw: idleYaw, heroAz: heroAz,
        activeIdx: activeIdx, railNames: railNames, wipes: wipeCount, exposure: renderer.toneMappingExposure,
        audio: { on: soundOn, ctx: audio ? audio.ctx.state : 'none', wind: audio ? audio.windGain.gain.value : 0, drone: audio ? audio.droneGain.gain.value : 0, lfo: audio ? audio.lfo.frequency.value : 0, master: audio ? audio.master.gain.value : 0 },
        cursor: { fine: finePointer, on: curOn, hasClass: docEl.classList.contains('has-cursor') },
        sealStamped: sealStamped, formLocked: formLocked,
        wordmarkLit: wordmarkLit, revealCount: revealEls.length, revealLines: document.querySelectorAll('.rv-line').length };
    };

    var st = document.createElement('style');
    st.textContent = '::placeholder{color:rgba(233,223,205,.42) !important;}'
      + 'html{scrollbar-color:#8a6a34 #120d09;scrollbar-width:thin;}'
      + '::-webkit-scrollbar{width:10px;}::-webkit-scrollbar-track{background:#120d09;}::-webkit-scrollbar-thumb{background:#6b5228;border-radius:6px;border:2px solid #120d09;}::-webkit-scrollbar-thumb:hover{background:#d9a441;}'
      + '#env-panel{display:none !important;}';
    document.head.appendChild(st);
    console.info('[env] ' + V + ' lite=' + lite + ' children=' + scene.children.length + ' below0=' + below0.toFixed(3) + ' stumpTop=' + STUMP_TOP.toFixed(3));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
