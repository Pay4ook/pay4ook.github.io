(function () {
  var V = 'zerna-menu-B';
  if (window.__zernaMenu === V) return;
  window.__zernaMenu = V;

  function boot() {
    if (!window.THREE || !document.getElementById('menu3d-canvas') || !document.getElementById('drinks3d-canvas')) {
      setTimeout(boot, 120);
      return;
    }
    var THREE = window.THREE;
    var dishSec = document.getElementById('menu3d');
    var drinkSec = document.getElementById('drinks3d');
    var dishCanvas = document.getElementById('menu3d-canvas');
    var drinkCanvas = document.getElementById('drinks3d-canvas');
    var dishSlides = Array.prototype.slice.call(dishSec.querySelectorAll('.menu3d-slide'));
    var drinkSlides = Array.prototype.slice.call(drinkSec.querySelectorAll('.drinks3d-slide'));
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var lite = window.innerWidth < 768;
    var DPR = lite ? 1.5 : Math.min(window.devicePixelRatio || 1, 2);

    var _seed = 0x51f15e;
    function rnd() { _seed = (_seed * 1664525 + 1013904223) >>> 0; return _seed / 4294967296; }
    function rr(a, b) { return a + (b - a) * rnd(); }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function easeOutBack(t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
    function progress(el) {
      var r = el.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
    }
    function topFor(el, p) { return el.offsetTop + clamp(p, 0, 1) * (el.offsetHeight - window.innerHeight); }

    function cv(w, h, draw) {
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      if (draw) draw(c.getContext('2d'), w, h);
      return c;
    }
    function tex(canvas, srgb) {
      var t = new THREE.CanvasTexture(canvas);
      if (srgb && THREE.sRGBEncoding !== undefined) t.encoding = THREE.sRGBEncoding;
      t.needsUpdate = true;
      return t;
    }
    function noiseCanvas(size, dark, light) {
      return cv(size, size, function (g, w, h) {
        g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h);
        for (var i = 0; i < size * 14; i++) {
          g.fillStyle = rnd() < .5 ? dark : light;
          g.globalAlpha = rr(.08, .35);
          g.fillRect(rnd() * w, rnd() * h, rr(1, 4), rr(1, 4));
        }
        g.globalAlpha = 1;
      });
    }
    function leafCanvas(color, light) {
      return cv(128, 128, function (g, w, h) {
        g.clearRect(0, 0, w, h);
        var gr = g.createLinearGradient(0, h, 0, 0);
        gr.addColorStop(0, color); gr.addColorStop(.55, light); gr.addColorStop(1, color);
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(w * .5, h * .96);
        g.bezierCurveTo(w * .05, h * .7, w * .08, h * .16, w * .5, h * .04);
        g.bezierCurveTo(w * .92, h * .16, w * .95, h * .7, w * .5, h * .96);
        g.fill();
        g.strokeStyle = 'rgba(30,48,24,.55)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(w * .5, h * .92); g.lineTo(w * .5, h * .1); g.stroke();
        for (var v = -3; v <= 3; v++) {
          if (!v) continue;
          g.beginPath(); g.moveTo(w * .5, h * (.82 - Math.abs(v) * .06));
          g.quadraticCurveTo(w * .5 + v * w * .07, h * .5, w * .5 + v * w * .13, h * (.18 + Math.abs(v) * .04));
          g.stroke();
        }
      });
    }
    function salmonCanvas() {
      return cv(512, 256, function (g, w, h) {
        var gr = g.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, '#e8763c'); gr.addColorStop(.5, '#f08a4c'); gr.addColorStop(1, '#dc632e');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (var i = 0; i < 11; i++) {
          var y = (i + .5) * h / 11;
          g.strokeStyle = i % 2 ? 'rgba(255,241,222,.82)' : 'rgba(255,225,200,.62)';
          g.lineWidth = rr(4, 11);
          g.beginPath(); g.moveTo(0, y);
          for (var x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x * .035 + i) * 9);
          g.stroke();
        }
        for (var s = 0; s < 260; s++) { g.fillStyle = 'rgba(120,40,16,.08)'; g.fillRect(rnd() * w, rnd() * h, rr(1, 4), rr(1, 4)); }
      });
    }

    function makeEnv(renderer) {
      function face(c1, c2, sx, sy) {
        return cv(128, 128, function (g, w) {
          var gr = g.createLinearGradient(0, 0, 0, w);
          gr.addColorStop(0, c1); gr.addColorStop(1, c2);
          g.fillStyle = gr; g.fillRect(0, 0, w, w);
          var rad = g.createRadialGradient(w * sx, w * sy, 2, w * sx, w * sy, w * .55);
          rad.addColorStop(0, 'rgba(255,232,186,.58)'); rad.addColorStop(.5, 'rgba(206,224,208,.18)'); rad.addColorStop(1, 'rgba(120,160,140,0)');
          g.fillStyle = rad; g.fillRect(0, 0, w, w);
        });
      }
      var cube = new THREE.CubeTexture([
        face('#526c60', '#1b2d25', .3, .25), face('#6d7f6b', '#16251d', .7, .3),
        face('#86a08d', '#34483c', .5, .8), face('#142019', '#080f0b', .5, .2),
        face('#485f52', '#14231b', .35, .35), face('#25362c', '#09120d', .6, .35)
      ]);
      cube.needsUpdate = true;
      try {
        var pmrem = new THREE.PMREMGenerator(renderer);
        var target = pmrem.fromCubemap(cube);
        pmrem.dispose();
        return target.texture;
      } catch (e) { return cube; }
    }

    function makeScene(canvas, camPos, lookAt) {
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
      renderer.setPixelRatio(DPR);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.setClearColor(0x0e241c, 1);
      if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = !lite;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0e241c);
      scene.environment = makeEnv(renderer);
      var camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 50);
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
      var grid = new THREE.GridHelper(9, 18, 0x4d8068, 0x224536);
      grid.position.y = -0.62;
      grid.material.transparent = true;
      grid.material.opacity = 0.32;
      scene.add(grid);
      return { renderer: renderer, scene: scene, camera: camera, grid: grid, visible: false };
    }

    var dish = makeScene(dishCanvas, [0, 1.6, 4.2], [0, 0.4, 0]);
    var drink = makeScene(drinkCanvas, [0, 1.4, 3.8], [0, 0.4, 0]);

    // --- dish scene: porcelain plate + four realistic dishes ---
    dish.scene.add(new THREE.HemisphereLight(0xdfe8dc, 0x1a241c, 0.55));
    var keyLight = new THREE.DirectionalLight(0xfff0d8, 1.6);
    keyLight.position.set(3.4, 5.2, 3.6);
    keyLight.castShadow = !lite;
    keyLight.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
    keyLight.shadow.camera.left = -4; keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4; keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0004;
    dish.scene.add(keyLight);
    var rimLight = new THREE.DirectionalLight(0x9fd0c0, 0.5);
    rimLight.position.set(-3, 2.4, -4);
    dish.scene.add(rimLight);

    var bumpNoise = tex(noiseCanvas(256, '#5b5b5b', '#bdbdbd'));
    var leafTex = tex(leafCanvas('#2f5b30', '#79a557'), true);
    var arugulaTex = tex(leafCanvas('#31562b', '#8fbb62'), true);
    var salmonTex = tex(salmonCanvas(), true);

    var porcelain = new THREE.MeshPhysicalMaterial({ color: 0xf7f4ee, roughness: 0.18, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.25 });
    var goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a24f, metalness: 1, roughness: 0.25, envMapIntensity: 1.4 });

    var plateProfile = [[0,0],[.62,0],[.66,.02],[.62,.05],[.2,.06],[.19,.09],[.24,.10],[1.30,.10],[1.34,.13],[1.30,.16],[1.5,.16],[1.5,.20],[1.44,.22],[1.28,.18],[.2,.12]];
    var plateGeo = new THREE.LatheGeometry(plateProfile.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 96);
    plateGeo.computeVertexNormals();
    var plate = new THREE.Mesh(plateGeo, porcelain);
    plate.receiveShadow = true; plate.castShadow = true;
    var goldRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, .012, 8, 96), goldMat);
    goldRing.rotation.x = Math.PI / 2; goldRing.position.y = .205;

    var plateGroup = new THREE.Group();
    plateGroup.add(plate); plateGroup.add(goldRing);
    dish.scene.add(plateGroup);

    function addNoise(geo, amp, flatten) {
      var p = geo.attributes.position, v = new THREE.Vector3();
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        var n = Math.sin(v.x * 17 + v.z * 11) * Math.sin(v.y * 13 - v.x * 7) * amp;
        p.setXYZ(i, v.x + n * .5, v.y * (flatten || 1) + n * .35, v.z + n * .5);
      }
      geo.computeVertexNormals();
      return geo;
    }
    function leafSprig(count, material, scale) {
      var g = new THREE.Group();
      for (var i = 0; i < count; i++) {
        var m = new THREE.Mesh(new THREE.PlaneGeometry(.09 * scale, .13 * scale), material);
        m.position.set(rr(-.16, .16), rr(.01, .07), rr(-.16, .16));
        m.rotation.set(-Math.PI / 2 + rr(-.3, .3), rnd() * 6.28, rr(-.4, .4));
        g.add(m);
      }
      return g;
    }

    function makeBorscht() {
      var g = new THREE.Group();
      var bowlMat = new THREE.MeshPhysicalMaterial({ color: 0x241812, roughness: .3, clearcoat: .5, envMapIntensity: 1.1 });
      var bowlProfile = [[0,0],[.48,0],[.55,.04],[.57,.12],[.53,.13],[.5,.07],[0,.06]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
      var bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 48), bowlMat);
      bowl.castShadow = true; bowl.receiveShadow = true; g.add(bowl);
      var soup = new THREE.Mesh(new THREE.CircleGeometry(.5, 64), new THREE.MeshPhysicalMaterial({ color: 0x8e1f14, roughness: .12, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.6 }));
      soup.rotation.x = -Math.PI / 2; soup.position.y = .105; g.add(soup);
      var creamMat = new THREE.MeshPhysicalMaterial({ color: 0xf4efe4, roughness: .25, clearcoat: .4 });
      for (var i = 0; i < 3; i++) {
        var c = new THREE.Mesh(new THREE.SphereGeometry(rr(.08, .12), 16, 12), creamMat);
        c.scale.set(1, .18, 1); c.position.set(rr(-.18, .18), .12, rr(-.18, .18)); g.add(c);
      }
      var dillMat = new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: .25, side: THREE.DoubleSide, roughness: .9, color: 0xa8c878 });
      var dill = leafSprig(12, dillMat, 1.1); dill.position.y = .135; g.add(dill);
      return g;
    }

    function makePuree() {
      var g = new THREE.Group();
      var mashMat = new THREE.MeshStandardMaterial({ color: 0xf2e6c8, roughness: .55, bumpMap: bumpNoise, bumpScale: .035 });
      var mashGeo = new THREE.IcosahedronGeometry(.5, 3), p = mashGeo.attributes.position, v = new THREE.Vector3();
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        var n = Math.sin(v.x * 16 + v.z * 9) * Math.sin(v.y * 11 - v.x * 6) * .06;
        var dent = v.y > 0 && Math.hypot(v.x, v.z) < .22 ? -.11 * (1 - Math.hypot(v.x, v.z) / .22) : 0;
        p.setXYZ(i, v.x + n * .5, (v.y + n + dent) * .55, v.z + n * .5);
      }
      mashGeo.computeVertexNormals();
      var mash = new THREE.Mesh(mashGeo, mashMat);
      mash.castShadow = true; mash.receiveShadow = true; g.add(mash);
      var butter = new THREE.Mesh(new THREE.CircleGeometry(.12, 32), new THREE.MeshStandardMaterial({ color: 0xf6d67a, roughness: .35, emissive: 0xf6d67a, emissiveIntensity: .15, side: THREE.DoubleSide }));
      butter.rotation.x = -Math.PI / 2; butter.position.y = .16; g.add(butter);
      var cutGeo = new THREE.CylinderGeometry(.34, .36, .16, 32, 4);
      var cp = cutGeo.attributes.position, cv3 = new THREE.Vector3(), cols = [];
      for (var j = 0; j < cp.count; j++) {
        cv3.fromBufferAttribute(cp, j);
        var edge = Math.hypot(cv3.x, cv3.z) > .31 ? .62 : 1;
        var vv = edge * rr(.88, 1.05);
        cols.push(vv, vv * .82, vv * .62);
      }
      cutGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      addNoise(cutGeo, .012, 1);
      var cutlet = new THREE.Mesh(cutGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, bumpMap: bumpNoise, bumpScale: .025 }));
      cutlet.position.set(.52, .08, -.12); cutlet.rotation.y = .35; cutlet.castShadow = true; g.add(cutlet);
      var herb = leafSprig(4, new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: .25, side: THREE.DoubleSide, color: 0x9fc06a }), 1.1);
      herb.position.set(.52, .18, -.12); g.add(herb);
      return g;
    }

    function roundedRectShape(w, h, r) {
      var s = new THREE.Shape();
      s.moveTo(-w / 2 + r, -h / 2);
      s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
      s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
      s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
      s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      return s;
    }

    function makeSalmon() {
      var g = new THREE.Group();
      var topMat = new THREE.MeshPhysicalMaterial({ map: salmonTex, color: 0xffffff, roughness: .26, clearcoat: .45, envMapIntensity: 1.1 });
      var sideMat = new THREE.MeshStandardMaterial({ color: 0xc75e32, roughness: .4 });
      for (var i = 0; i < 3; i++) {
        var geo = new THREE.ExtrudeGeometry(roundedRectShape(.5, .18, .055), { depth: .035, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2, curveSegments: 8 });
        var m = new THREE.Mesh(geo, [topMat, sideMat]);
        m.position.set((i - 1) * .12, .07 + i * .012, (i - 1) * .08);
        m.rotation.set(-Math.PI / 2, 0, -.18 + i * .18);
        m.castShadow = true; g.add(m);
      }
      var lemon = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .022, 24), new THREE.MeshPhysicalMaterial({ color: 0xf2e07a, roughness: .28, transmission: .25, transparent: true, opacity: .92 }));
      lemon.rotation.x = Math.PI / 2; lemon.position.set(.4, .1, .22); g.add(lemon);
      var arugulaMat = new THREE.MeshStandardMaterial({ map: arugulaTex, transparent: true, alphaTest: .25, side: THREE.DoubleSide, color: 0xa7c875, roughness: .9 });
      var arugula = leafSprig(6, arugulaMat, 1.25); arugula.position.set(-.18, .09, .2); g.add(arugula);
      return g;
    }

    function makeCheesecake() {
      var g = new THREE.Group();
      var s = new THREE.Shape();
      s.moveTo(0, 0); s.lineTo(.55, 0); s.absarc(0, 0, .55, 0, 70 * Math.PI / 180, false); s.lineTo(0, 0);
      var cakeGeo = new THREE.ExtrudeGeometry(s, { depth: .18, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2, curveSegments: 20 });
      var cake = new THREE.Mesh(cakeGeo, new THREE.MeshStandardMaterial({ color: 0xf6efdd, roughness: .35 }));
      cake.rotation.x = -Math.PI / 2; cake.position.y = .14; cake.castShadow = true; g.add(cake);
      var base = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .05, 48), new THREE.MeshStandardMaterial({ color: 0xb98a52, roughness: .8, bumpMap: bumpNoise, bumpScale: .02 }));
      base.position.y = .05; g.add(base);
      var coulisMat = new THREE.MeshPhysicalMaterial({ color: 0x8e1f3a, roughness: .1, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.8 });
      for (var i = 0; i < 3; i++) {
        var d = new THREE.Mesh(new THREE.SphereGeometry(rr(.055, .085), 16, 12), coulisMat);
        d.scale.set(1, .28, 1); d.position.set(rr(.16, .42), .325, rr(-.1, .22)); g.add(d);
      }
      var blueMat = new THREE.MeshPhysicalMaterial({ color: 0x2a1f3a, roughness: .2, clearcoat: .8 });
      for (var b = 0; b < 3; b++) {
        var bl = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 10), blueMat);
        bl.position.set(rr(.12, .4), .335, rr(-.12, .2)); g.add(bl);
      }
      return g;
    }

    var dishMakers = [makeBorscht, makePuree, makeSalmon, makeCheesecake];
    var dishes = dishMakers.map(function (make, i) {
      var a = i * Math.PI / 2;
      var pivot = new THREE.Group();
      pivot.position.set(Math.sin(a) * .62, 0, Math.cos(a) * .62);
      pivot.rotation.y = a;
      var model = make();
      model.scale.setScalar(.9);
      pivot.add(model);
      plateGroup.add(pivot);
      return { pivot: pivot, model: model, angle: a, baseY: .17 };
    });

    function activate(slides, i) {
      for (var k = 0; k < slides.length; k++) slides[k].classList.toggle('is-active', k === i);
    }

    var state = { dish: 0, drink: 0, dishStep: 0, drinkStep: 0, dishYaw: 0, dishScales: [0, 0, 0, 0] };
    function setDishState(p) {
      var n = dishes.length;
      var raw = p * n;
      var step = Math.min(n - 1, Math.floor(raw));
      var local = raw - step;
      state.dishStep = step;
      state.dishYaw = -(dishes[step].angle);
      plateGroup.rotation.y = state.dishYaw;
      for (var i = 0; i < n; i++) {
        var k;
        if (i === step) k = easeOutBack(clamp(local / .55, 0, 1));
        else if (i === step - 1) k = 1 - easeInOut(clamp(local / .22, 0, 1));
        else k = 0;
        k = clamp(k, 0, 1.08);
        state.dishScales[i] = +k.toFixed(3);
        dishes[i].model.visible = k > .02;
        dishes[i].model.scale.setScalar(.9 * Math.max(.001, k));
        dishes[i].model.position.y = dishes[i].baseY + k * .02;
      }
      activate(dishSlides, step);
    }
    function update() {
      state.dish = progress(dishSec);
      state.drink = progress(drinkSec);
      setDishState(state.dish);
      state.drinkStep = Math.min(drinkSlides.length - 1, Math.round(state.drink * (drinkSlides.length - 1)));
      activate(drinkSlides, state.drinkStep);
    }

    var raf = 0, running = false, docHidden = !!document.hidden;
    function frame() {
      if (!running) return;
      update();
      if (dish.visible) dish.renderer.render(dish.scene, dish.camera);
      if (drink.visible) drink.renderer.render(drink.scene, drink.camera);
      raf = requestAnimationFrame(frame);
    }
    function sync() {
      var should = (dish.visible || drink.visible) && !docHidden;
      if (should && !running) { running = true; frame(); }
      else if (!should && running) { running = false; cancelAnimationFrame(raf); }
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.target === dishSec) dish.visible = e.isIntersecting;
          if (e.target === drinkSec) drink.visible = e.isIntersecting;
        });
        sync();
      }, { rootMargin: '120px 0px', threshold: 0 });
      io.observe(dishSec); io.observe(drinkSec);
    } else { dish.visible = true; drink.visible = true; }
    document.addEventListener('visibilitychange', function () { docHidden = !!document.hidden; sync(); });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', function () {
      lite = window.innerWidth < 768;
      DPR = lite ? 1.5 : Math.min(window.devicePixelRatio || 1, 2);
      [dish, drink].forEach(function (s) {
        s.renderer.setPixelRatio(DPR);
        s.renderer.setSize(window.innerWidth, window.innerHeight, false);
        s.camera.aspect = window.innerWidth / window.innerHeight;
        s.camera.updateProjectionMatrix();
        s.renderer.shadowMap.enabled = !lite;
      });
      update();
    }, { passive: true });

    function sample(which) {
      var s = which === 'drink' ? drink : dish;
      s.renderer.render(s.scene, s.camera);
      var gl = s.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      var px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      var r = 0, g = 0, b = 0, n = 0, bright = 0, warm = 0;
      for (var i = 0; i < px.length; i += 4 * 97) {
        r += px[i]; g += px[i + 1]; b += px[i + 2];
        if ((px[i] + px[i + 1] + px[i + 2]) / 3 > 150) bright++;
        if (px[i] > px[i + 2] * 1.18) warm++;
        n++;
      }
      return { w: w, h: h, avg: [+(r / n).toFixed(1), +(g / n).toFixed(1), +(b / n).toFixed(1)], brightPct: +(100 * bright / n).toFixed(2), warmPct: +(100 * warm / n).toFixed(1) };
    }
    window.__zerna3d = {
      version: V,
      state: state,
      reduce: reduce,
      update: update,
      sample: sample,
      renderers: { dish: dish.renderer, drink: drink.renderer },
      info: function () {
        return {
          plateYaw: +plateGroup.rotation.y.toFixed(3),
          scales: state.dishScales.slice(),
          visible: dishes.map(function (d) { return d.model.visible; }),
          envPMREM: !!dish.scene.environment && dish.scene.environment.isRenderTargetTexture,
          shadows: dish.renderer.shadowMap.enabled
        };
      },
      gotoDish: function (p) { window.scrollTo({ top: topFor(dishSec, p), behavior: reduce ? 'auto' : 'instant' }); update(); },
      gotoDrink: function (p) { window.scrollTo({ top: topFor(drinkSec, p), behavior: reduce ? 'auto' : 'instant' }); update(); }
    };
    update();
    sync();
    console.info('[zerna3d] ' + V + ' dpr=' + DPR + ' reduced=' + reduce + ' dishes=' + dishes.length);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
