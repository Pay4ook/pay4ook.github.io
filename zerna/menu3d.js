(function () {
  var V = 'zerna-menu-E2';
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
    var dishDots = Array.prototype.slice.call(dishSec.querySelectorAll('.menu3d-dots button'));
    var drinkDots = Array.prototype.slice.call(drinkSec.querySelectorAll('.drinks3d-dots button'));
    var track = drinkSec.querySelector('.drinks3d-track');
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
        g.fillStyle = '#e8763c'; g.fillRect(0, 0, w, h);
        var gr = g.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, 'rgba(255,185,130,.35)'); gr.addColorStop(1, 'rgba(150,44,16,.28)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (var i = 0; i < 5; i++) {
          var y = (i + .5) * h / 5;
          g.strokeStyle = 'rgba(255,246,232,.86)';
          g.lineWidth = rr(9, 16);
          g.beginPath(); g.moveTo(-10, y + 14);
          g.bezierCurveTo(w * .28, y - 26, w * .66, y + 30, w + 10, y - 12);
          g.stroke();
        }
        for (var s = 0; s < 240; s++) { g.fillStyle = 'rgba(120,40,16,.07)'; g.fillRect(rnd() * w, rnd() * h, rr(1, 4), rr(1, 4)); }
      });
    }
    function labelCanvas() {
      return cv(512, 256, function (g, w, h) {
        g.fillStyle = '#c9a06a'; g.fillRect(0, 0, w, h);
        for (var i = 0; i < 1400; i++) { g.fillStyle = rnd() < .5 ? 'rgba(90,60,30,.07)' : 'rgba(255,240,210,.08)'; g.fillRect(rnd() * w, rnd() * h, rr(1, 3), rr(1, 3)); }
        g.fillStyle = '#2d3329'; g.textAlign = 'center';
        g.font = '600 84px Georgia,serif'; g.fillText('ЗЁРНА', w / 2, 124);
        g.font = '500 30px Arial,sans-serif'; g.fillText('КОФЕ С СОБОЙ', w / 2, 174);
        g.strokeStyle = 'rgba(45,51,41,.45)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(w * .22, 196); g.lineTo(w * .78, 196); g.stroke();
      });
    }
    function glowCanvas() {
      return cv(64, 64, function (g, w) {
        var gr = g.createRadialGradient(32, 32, 1, 32, 32, 31);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(245,245,235,.72)'); gr.addColorStop(1, 'rgba(230,235,225,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, w);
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

    function canvasSize(canvas) {
      return { w: canvas.clientWidth || window.innerWidth, h: canvas.clientHeight || window.innerHeight };
    }
    function makeScene(canvas, camPos, lookAt) {
      var sz = canvasSize(canvas);
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(DPR);
      renderer.setSize(sz.w, sz.h, false);
      renderer.setClearColor(0x0f2a20, 0);
      renderer.setClearAlpha(0);
      if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      var scene = new THREE.Scene();
      scene.background = null;
      scene.environment = makeEnv(renderer);
      var camera = new THREE.PerspectiveCamera(28, sz.w / sz.h, 0.1, 50);
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
      return { renderer: renderer, scene: scene, camera: camera, canvas: canvas, visible: false };
    }

    var dish = makeScene(dishCanvas, [0.6, 1.9, 4.0], [0, 0.35, 0]);
    var drink = makeScene(drinkCanvas, [0, 1.4, 3.8], [0, 0.4, 0]);

    // --- dish lights and plate ---
    dish.scene.add(new THREE.HemisphereLight(0xdfe8dc, 0x14201a, 0.4));
    var keyLight = new THREE.DirectionalLight(0xffe9c8, 1.4);
    keyLight.position.set(3.2, 5.0, 3.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
    keyLight.shadow.camera.left = -4; keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4; keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0004;
    dish.scene.add(keyLight);
    var rimLight = new THREE.DirectionalLight(0x9fd0c0, 0.4);
    rimLight.position.set(-3, 2.4, -4);
    dish.scene.add(rimLight);

    var bumpNoise = tex(noiseCanvas(256, '#5b5b5b', '#bdbdbd'));
    var leafTex = tex(leafCanvas('#2f5b30', '#79a557'), true);
    var arugulaTex = tex(leafCanvas('#31562b', '#8fbb62'), true);
    var salmonTex = tex(salmonCanvas(), true);
    var labelTex = tex(labelCanvas(), true);
    var steamTex = tex(glowCanvas(), true);

    var porcelain = new THREE.MeshPhysicalMaterial({ color: 0xf6f2ea, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2, side: THREE.DoubleSide });
    var goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a24f, metalness: 1, roughness: 0.22, envMapIntensity: 1.4 });

    var plateProfile = [[0,0],[.55,0],[.60,.015],[.56,.045],[.18,.055],[.17,.075],[.22,.085],[1.15,.085],[1.20,.11],[1.16,.135],[1.28,.135],[1.28,.155],[1.24,.17],[1.12,.145],[.18,.10]];
    var plateGeo = new THREE.LatheGeometry(plateProfile.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 96);
    plateGeo.computeVertexNormals();
    var plate = new THREE.Mesh(plateGeo, porcelain);
    plate.receiveShadow = true; plate.castShadow = true;
    var goldRing = new THREE.Mesh(new THREE.TorusGeometry(1.22, .006, 8, 96), goldMat);
    goldRing.rotation.x = Math.PI / 2; goldRing.position.y = .172;

    var plateGroup = new THREE.Group();
    plateGroup.position.x = .6;
    plateGroup.scale.setScalar(.72);
    plateGroup.add(plate); plateGroup.add(goldRing);
    if (lite) { dish.camera.lookAt(.45, .35, 0); plateGroup.scale.setScalar(.64); }
    dish.scene.add(plateGroup);
    var dishContact = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.ShadowMaterial({ opacity: .30 }));
    dishContact.rotation.x = -Math.PI / 2; dishContact.position.y = -.035; dishContact.receiveShadow = true;
    dish.scene.add(dishContact);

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

    var steamList = [];

    function makeSteam(n, radius) {
      var p = new Float32Array(n * 3), seeds = [], bases = [];
      for (var i = 0; i < n; i++) { bases.push([rr(-radius, radius), rr(-radius, radius)]); seeds.push(rnd()); }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      var pts = new THREE.Points(g, new THREE.PointsMaterial({ map: steamTex, color: 0xffffff, size: .18, transparent: true, opacity: .12, depthWrite: false, blending: THREE.AdditiveBlending }));
      pts.userData.type = 'steam';
      return { points: pts, seeds: seeds, bases: bases };
    }
    function tickSteam(s, t) {
      var a = s.points.geometry.attributes.position;
      for (var i = 0; i < a.count; i++) {
        var ph = (t * .16 + s.seeds[i]) % 1;
        a.array[i * 3] = s.bases[i][0] + Math.sin(t * .7 + s.seeds[i] * 6.28) * .05;
        a.array[i * 3 + 1] = .12 + ph * .72;
        a.array[i * 3 + 2] = s.bases[i][1] + Math.cos(t * .5 + s.seeds[i] * 6.28) * .04;
      }
      a.needsUpdate = true;
    }

    // --- coffee beans: flattened grooved geometry, dark glossy, far beans blurred ---
    var beanGeo = null, beanMats = [], beanGrooveMat = null, beanBlurTex = null;
    var dishBeans = [], drinkBeans = [], dishBlurs = [], drinkBlurs = [], blurBeans = [];
    function buildBeanGeo() {
      var g = new THREE.SphereGeometry(1, 24, 16), p = g.attributes.position, v = new THREE.Vector3();
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        var x = v.x * .92;
        var y = v.y * .30;
        var z = v.z * .66;
        var crease = Math.exp(-Math.pow(v.z / .17, 2)) * Math.abs(v.y) * .42;
        y -= v.y >= 0 ? crease : -crease;
        p.setXYZ(i, x, y, z);
      }
      g.computeVertexNormals();
      return g;
    }
    function beanBlurCanvas() {
      return cv(128, 128, function (g, w, h) {
        g.clearRect(0, 0, w, h);
        var gr = g.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, 56);
        gr.addColorStop(0, 'rgba(38,23,12,.92)');
        gr.addColorStop(.5, 'rgba(27,16,9,.55)');
        gr.addColorStop(1, 'rgba(18,11,7,0)');
        g.fillStyle = gr;
        g.beginPath(); g.ellipse(w / 2, h / 2, 52, 34, 0, 0, 6.2832); g.fill();
      });
    }
    function makeBean(scene, o) {
      var grp = new THREE.Group();
      var m = new THREE.Mesh(beanGeo, beanMats[o.color]);
      m.scale.setScalar(o.size);
      m.castShadow = !lite; m.receiveShadow = true;
      grp.add(m);
      var curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-.72, .27, 0), new THREE.Vector3(-.25, .35, 0),
        new THREE.Vector3(.25, .35, 0), new THREE.Vector3(.72, .27, 0)
      ]);
      var groove = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, .035, 6, false), beanGrooveMat);
      groove.scale.setScalar(o.size);
      grp.add(groove);
      grp.position.set(o.x, o.y, o.z);
      grp.rotation.set(rr(-.28, .28), rnd() * 6.2832, rr(-.2, .2));
      grp.userData = { baseX: o.x, baseY: o.y, ph: rnd() * 6.2832, sp: rr(.08, .18), amp: rr(.02, .06) };
      scene.add(grp);
      return grp;
    }
    function makeBlurBean(scene, o) {
      var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: beanBlurTex, color: 0x2b1c10, transparent: true, opacity: o.opacity, depthWrite: false }));
      s.position.set(o.x, o.y, o.z);
      s.scale.set(o.size * 1.5, o.size * .82, 1);
      s.userData = { baseX: o.x, baseY: o.y, ph: rnd() * 6.2832, sp: rr(.06, .14), amp: rr(.02, .06) };
      scene.add(s);
      return s;
    }
    function seedBeans() {
      if (!beanGeo) {
        beanGeo = buildBeanGeo();
        beanMats = [0x3a2415, 0x4a2c17, 0x2b1608].map(function (c) {
          return new THREE.MeshPhysicalMaterial({ color: c, roughness: .35, clearcoat: .7, clearcoatRoughness: .22, envMapIntensity: 1.2 });
        });
        beanGrooveMat = new THREE.MeshStandardMaterial({ color: 0x0c0704, roughness: .6 });
        beanBlurTex = tex(beanBlurCanvas(), true);
      }
      var i, n = lite ? 6 : 8;
      for (i = 0; i < n; i++) dishBeans.push(makeBean(dish.scene, { x: rr(-3.2, 3.2), y: rr(.12, 1.85), z: rr(-2.8, -1.2), size: rr(.05, .12), color: i % 3 }));
      n = lite ? 3 : 4;
      for (i = 0; i < n; i++) drinkBeans.push(makeBean(drink.scene, { x: rr(-2.8, 2.8), y: rr(.08, 1.5), z: rr(-2.4, -1.0), size: rr(.05, .11), color: (i + 1) % 3 }));
      n = lite ? 2 : 3;
      for (i = 0; i < n; i++) dishBlurs.push(makeBlurBean(dish.scene, { x: rr(-3.4, 3.4), y: rr(.2, 2.0), z: rr(-3.3, -2.3), size: rr(.32, .62), opacity: .30 }));
      n = 1;
      for (i = 0; i < n; i++) drinkBlurs.push(makeBlurBean(drink.scene, { x: rr(-3, 3), y: rr(.15, 1.6), z: rr(-2.9, -2.0), size: rr(.3, .55), opacity: .30 }));
      blurBeans = dishBlurs.concat(drinkBlurs);
    }
    function tickBeans(list, t) {
      list.forEach(function (b) {
        var u = b.userData;
        b.position.x = u.baseX + Math.sin(t * u.sp + u.ph) * u.amp;
        b.position.y = u.baseY + Math.cos(t * u.sp * .73 + u.ph) * u.amp * .6;
        b.rotation.y += .003;
        b.rotation.z = Math.sin(t * .21 + u.ph) * .22;
      });
    }
    function tickBlurs(list, t) {
      list.forEach(function (s) {
        var u = s.userData;
        s.position.x = u.baseX + Math.sin(t * u.sp * .6 + u.ph) * u.amp * 1.6;
        s.position.y = u.baseY + Math.cos(t * u.sp * .4 + u.ph) * u.amp;
        s.material.rotation = Math.sin(t * .12 + u.ph) * .3;
      });
    }
    seedBeans();

    function makeBorscht() {
      var g = new THREE.Group();
      var bowlMat = new THREE.MeshPhysicalMaterial({ color: 0x241a12, roughness: .4, clearcoat: .45, envMapIntensity: 1.1, side: THREE.DoubleSide });
      var bowlProfile = [[0,0],[.50,0],[.53,.02],[.56,.10],[.52,.12],[.48,.07],[0,.06]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
      var bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 48), bowlMat);
      bowl.castShadow = true; bowl.receiveShadow = true; g.add(bowl);
      var soup = new THREE.Mesh(new THREE.CircleGeometry(.46, 64), new THREE.MeshPhysicalMaterial({ color: 0x7e1810, roughness: .1, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.6 }));
      soup.rotation.x = -Math.PI / 2; soup.position.y = .105; g.add(soup);
      var creamMat = new THREE.MeshPhysicalMaterial({ color: 0xf4efe4, roughness: .5, clearcoat: .35 });
      for (var i = 0; i < 3; i++) {
        var c = new THREE.Mesh(new THREE.SphereGeometry(rr(.08, .12), 16, 12), creamMat);
        c.scale.set(1, .18, 1); c.position.set(rr(-.17, .17), .12, rr(-.17, .17)); g.add(c);
      }
      var dillMat = new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: .25, side: THREE.DoubleSide, roughness: .9, color: 0xa8c878 });
      var dill = leafSprig(10, dillMat, .9); dill.position.y = .135; g.add(dill);
      var bs = makeSteam(lite ? 12 : 30, .2);
      bs.points.position.y = .12;
      g.add(bs.points);
      steamList.push(bs);
      return g;
    }

    function makePuree() {
      var g = new THREE.Group();
      var mashMat = new THREE.MeshStandardMaterial({ color: 0xf2e6c8, roughness: .6, bumpMap: bumpNoise, bumpScale: .035 });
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
        var edge = Math.hypot(cv3.x, cv3.z) > .31 ? .58 : 1;
        var vv = edge * rr(.9, 1.04);
        cols.push(vv, vv, vv);
      }
      cutGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      addNoise(cutGeo, .012, 1);
      var cutlet = new THREE.Mesh(cutGeo, new THREE.MeshStandardMaterial({ color: 0x6b3a1c, vertexColors: true, roughness: .5, bumpMap: bumpNoise, bumpScale: .025 }));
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
        var geo = new THREE.ExtrudeGeometry(roundedRectShape(.5, .18, .055), { depth: .06, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 2, curveSegments: 8 });
        var m = new THREE.Mesh(geo, [topMat, sideMat]);
        m.position.set((i - 1) * .12, .07 + i * .012, (i - 1) * .08);
        m.rotation.set(-Math.PI / 2, 0, -.18 + i * .18);
        m.castShadow = true; g.add(m);
      }
      var lemon = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .02, 24, 1, false, 0, Math.PI * .62), new THREE.MeshPhysicalMaterial({ color: 0xf2e07a, roughness: .28, transmission: .25, transparent: true, opacity: .9, side: THREE.DoubleSide }));
      lemon.rotation.x = Math.PI / 2; lemon.position.set(.4, .11, .22); g.add(lemon);
      var arugulaMat = new THREE.MeshStandardMaterial({ map: arugulaTex, transparent: true, alphaTest: .25, side: THREE.DoubleSide, color: 0xa7c875, roughness: .9 });
      var arugula = leafSprig(5, arugulaMat, 1.25); arugula.position.set(-.18, .09, .2); g.add(arugula);
      return g;
    }

    function makeCheesecake() {
      var g = new THREE.Group();
      var r = .5, h = .16, crustH = .045, arc = 1.22;
      var s = new THREE.Shape();
      s.moveTo(0, 0);
      s.lineTo(r, 0);
      s.absarc(0, 0, r, 0, arc, false);
      s.closePath();
      var crust = new THREE.Mesh(
        new THREE.ExtrudeGeometry(s, { depth: crustH, bevelEnabled: false, curveSegments: 24 }),
        new THREE.MeshStandardMaterial({ color: 0xb98a52, roughness: .85, bumpMap: bumpNoise, bumpScale: .012 })
      );
      crust.rotation.x = -Math.PI / 2; crust.castShadow = true; crust.receiveShadow = true; g.add(crust);
      var filling = new THREE.Mesh(
        new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, curveSegments: 24 }),
        new THREE.MeshPhysicalMaterial({ color: 0xf6efdd, roughness: .45, clearcoat: .3, clearcoatRoughness: .2 })
      );
      filling.rotation.x = -Math.PI / 2; filling.position.y = crustH;
      filling.castShadow = true; filling.receiveShadow = true; g.add(filling);
      var topY = crustH + h;
      var coulisMat = new THREE.MeshPhysicalMaterial({ color: 0x8e1f3a, roughness: .15, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.6 });
      for (var i = 0; i < 3; i++) {
        var d = new THREE.Mesh(new THREE.SphereGeometry(rr(.06, .085), 18, 12), coulisMat);
        d.scale.set(1, .25, 1);
        d.position.set(rr(.12, .4), topY + .012, rr(-.26, .02)); g.add(d);
      }
      var blueMat = new THREE.MeshStandardMaterial({ color: 0x2a2440, roughness: .55 });
      for (var b = 0; b < 4; b++) {
        var bl = new THREE.Mesh(new THREE.SphereGeometry(.035, 14, 10), blueMat);
        bl.position.set(rr(.12, .42), topY + .035, rr(-.28, .04)); g.add(bl);
      }
      var shine = new THREE.Mesh(new THREE.SphereGeometry(.015, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .55, roughness: .05, clearcoat: 1, depthWrite: false }));
      shine.position.set(rr(.14, .38), topY + .066, rr(-.26, .02)); g.add(shine);
      var wafer = new THREE.Mesh(new THREE.PlaneGeometry(.18, .08), new THREE.MeshStandardMaterial({ color: 0xe8c9a0, roughness: .75, side: THREE.DoubleSide }));
      wafer.position.set(.2, topY + .13, -.12);
      wafer.rotation.set(-.9, -.4, 20 * Math.PI / 180);
      g.add(wafer);
      g.rotation.y = -arc / 2 - Math.PI / 2;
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

    // --- drinks: cola, beer, coffee ---
    drink.scene.add(new THREE.HemisphereLight(0xdfe8dc, 0x101a14, 0.5));
    var dKey = new THREE.DirectionalLight(0xfff0d8, 1.5);
    dKey.position.set(3, 4.8, 3.4);
    dKey.castShadow = true;
    dKey.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
    dKey.shadow.camera.left = -5; dKey.shadow.camera.right = 5;
    dKey.shadow.camera.top = 4; dKey.shadow.camera.bottom = -4;
    dKey.shadow.bias = -0.0004;
    drink.scene.add(dKey);
    var dRim = new THREE.DirectionalLight(0x9fd0c0, .45);
    dRim.position.set(-3, 2.4, -3.5);
    drink.scene.add(dRim);
    var stand = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, .06, 64), new THREE.MeshStandardMaterial({ color: 0x0c1712, roughness: .72, metalness: .05 }));
    stand.position.y = -.08; stand.receiveShadow = true; drink.scene.add(stand);
    var drinkContact = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.6), new THREE.ShadowMaterial({ opacity: .25 }));
    drinkContact.rotation.x = -Math.PI / 2; drinkContact.position.y = -.055; drinkContact.receiveShadow = true;
    drink.scene.add(drinkContact);
    var drinksRoot = new THREE.Group();
    drink.scene.add(drinksRoot);

    function makeBubbles(n, radius, height, color) {
      var im = new THREE.InstancedMesh(new THREE.SphereGeometry(.012, 8, 6), new THREE.MeshPhysicalMaterial({ color: color || 0xffffff, roughness: .08, transparent: true, opacity: .55, envMapIntensity: 1.4 }), n);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      var data = [];
      for (var i = 0; i < n; i++) data.push({ a: rnd() * 6.28, r: rr(0, radius), ph: rnd(), sp: rr(.11, .24) });
      drinksRoot.userData.bubbleDummy = drinksRoot.userData.bubbleDummy || new THREE.Object3D();
      return { mesh: im, data: data, height: height, radius: radius };
    }
    function tickBubbles(b, t) {
      var d = drinksRoot.userData.bubbleDummy;
      for (var i = 0; i < b.data.length; i++) {
        var q = b.data[i], ph = (t * q.sp + q.ph) % 1;
        var fade = ph > .88 ? Math.max(.02, (1 - ph) / .12) : 1;
        d.position.set(Math.cos(q.a) * q.r, .08 + ph * b.height, Math.sin(q.a) * q.r);
        d.scale.setScalar(fade);
        d.updateMatrix();
        b.mesh.setMatrixAt(i, d.matrix);
      }
      b.mesh.instanceMatrix.needsUpdate = true;
    }
    var bubbles = [];

    function makeCola() {
      var g = new THREE.Group();
      var glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, metalness: 0, transmission: .92, ior: 1.5, transparent: true, opacity: 1, envMapIntensity: 1.7, side: THREE.DoubleSide });
      glassMat.thickness = .3;
      var prof = [[0,0],[.32,0],[.34,.02],[.33,.05],[.30,.08],[.28,.95],[.30,1.0],[.33,1.02],[.32,1.05],[.29,1.05],[.27,1.0],[.25,.08],[0,.06]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
      var glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), glassMat);
      glass.castShadow = true; g.add(glass);
      var liquid = new THREE.Mesh(new THREE.CylinderGeometry(.265, .25, .72, 40), new THREE.MeshPhysicalMaterial({ color: 0x2a1206, roughness: .1, clearcoat: 1, envMapIntensity: 1.2, transparent: true, opacity: .94 }));
      liquid.position.y = .43; g.add(liquid);
      var b = makeBubbles(lite ? 20 : 40, .22, .68, 0xd8c7a0);
      g.add(b.mesh); bubbles.push(b);
      var dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, transparent: true, opacity: .38, clearcoat: 1 });
      for (var i = 0; i < (lite ? 8 : 15); i++) {
        var a = rnd() * 6.28, y = rr(.16, .92);
        var d = new THREE.Mesh(new THREE.SphereGeometry(.01, 8, 6), dropMat);
        d.scale.set(1, rr(1.2, 2.4), 1);
        d.position.set(Math.cos(a) * .305, y, Math.sin(a) * .305);
        g.add(d);
      }
      var lime = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .02, 24, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x8fbf62, roughness: .5, side: THREE.DoubleSide }));
      lime.rotation.x = Math.PI / 2; lime.position.set(.31, .98, .04); g.add(lime);
      return { group: g, focusX: -2.2 };
    }

    function makeBeer() {
      var g = new THREE.Group();
      var glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .06, transmission: .85, ior: 1.5, transparent: true, opacity: 1, envMapIntensity: 1.5, side: THREE.DoubleSide });
      glassMat.thickness = .28;
      var prof = [[0,0],[.32,0],[.34,.02],[.32,.05],[.31,.88],[.34,.94],[.33,1.0],[0,1.0]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
      var mug = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), glassMat);
      mug.castShadow = true; g.add(mug);
      var handle = new THREE.Mesh(new THREE.TorusGeometry(.24, .045, 10, 28, Math.PI * 1.35), glassMat);
      handle.position.set(.43, .55, 0); handle.rotation.z = -.35; handle.castShadow = true; g.add(handle);
      var liquid = new THREE.Mesh(new THREE.CylinderGeometry(.29, .28, .68, 40), new THREE.MeshPhysicalMaterial({ color: 0xd98a1f, roughness: .12, transmission: .85, transparent: true, opacity: .96, envMapIntensity: 1.2 }));
      liquid.position.y = .4; g.add(liquid);
      var foamMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e2, roughness: .9, bumpMap: bumpNoise, bumpScale: .03 });
      var cap = new THREE.Mesh(new THREE.CylinderGeometry(.305, .305, .08, 40), foamMat);
      cap.position.y = .92; g.add(cap);
      var foamCount = lite ? 10 : 18;
      for (var i = 0; i < foamCount; i++) {
        var a = rnd() * 6.28, r = rr(0, .28);
        var f = new THREE.Mesh(new THREE.SphereGeometry(rr(.055, .1), 12, 10), foamMat);
        f.position.set(Math.cos(a) * r, .96 + rr(-.02, .09), Math.sin(a) * r);
        f.castShadow = true; g.add(f);
      }
      var b = makeBubbles(lite ? 14 : 26, .24, .62, 0xffe7a8);
      g.add(b.mesh); bubbles.push(b);
      return { group: g, focusX: 0 };
    }

    function makeCoffee() {
      var g = new THREE.Group();
      var cup = new THREE.Mesh(new THREE.CylinderGeometry(.42, .36, .9, 48), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: .82, bumpMap: bumpNoise, bumpScale: .012 }));
      cup.position.y = .45; cup.castShadow = true; g.add(cup);
      var sleeve = new THREE.Mesh(new THREE.CylinderGeometry(.44, .40, .3, 48), new THREE.MeshStandardMaterial({ map: labelTex, color: 0xffffff, roughness: .78, bumpMap: bumpNoise, bumpScale: .015 }));
      sleeve.position.y = .46; g.add(sleeve);
      var lid = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .06, 48), new THREE.MeshPhysicalMaterial({ color: 0x1a1a1a, roughness: .18, clearcoat: 1, clearcoatRoughness: .1 }));
      lid.position.y = .93; lid.castShadow = true; g.add(lid);
      var s = makeSteam(lite ? 14 : 30, .16);
      s.points.position.y = .9; g.add(s.points);
      steamList.push(s);
      return { group: g, focusX: 2.2, steam: s };
    }

    var coffeeObj = makeCoffee(), colaObj = makeCola(), beerObj = makeBeer();
    [colaObj, beerObj, coffeeObj].forEach(function (o, i) { o.group.position.x = [-2.2, 0, 2.2][i]; drinksRoot.add(o.group); });
    var drinkObjs = [coffeeObj, colaObj, beerObj];
    var trackW = track ? track.scrollWidth : 0;

    function activate(slides, i, dots) {
      for (var k = 0; k < slides.length; k++) slides[k].classList.toggle('is-active', k === i);
      if (dots) for (var d = 0; d < dots.length; d++) {
        dots[d].classList.toggle('is-active', d === i);
        if (d === i) dots[d].setAttribute('aria-current', 'true');
        else dots[d].removeAttribute('aria-current');
      }
    }

    var state = { dish: 0, drink: 0, dishStep: 0, drinkStep: 0, dishYaw: 0, dishScales: [0, 0, 0, 0], drinkX: 0 };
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
      activate(dishSlides, step, dishDots);
    }
    function setDrinkState(p) {
      var idx = Math.min(drinkObjs.length - 1, Math.round(p * (drinkObjs.length - 1)));
      state.drinkStep = idx;
      activate(drinkSlides, idx, drinkDots);
      var targetX = -drinkObjs[idx].focusX;
      state.drinkX += (targetX - state.drinkX) * .25;
      drinksRoot.position.x = state.drinkX;
      for (var i = 0; i < drinkObjs.length; i++) {
        var target = i === idx ? 1.05 : .9;
        var s = drinkObjs[i].group.scale.x + (target - drinkObjs[i].group.scale.x) * .25;
        drinkObjs[i].group.scale.setScalar(s);
      }
      if (track) {
        var max = Math.max(0, trackW - window.innerWidth * .8);
        track.style.transform = 'translate3d(' + (-p * max).toFixed(1) + 'px,0,0)';
      }
    }
    function update() {
      state.dish = progress(dishSec);
      state.drink = progress(drinkSec);
      setDishState(state.dish);
      setDrinkState(state.drink);
    }

    var raf = 0, running = false, docHidden = !!document.hidden;
    function frame() {
      if (!running) return;
      var t = performance.now() * .001;
      update();
      if (!reduce) {
        steamList.forEach(function (s) { tickSteam(s, t); });
        bubbles.forEach(function (b) { tickBubbles(b, t); });
        tickBeans(dishBeans, t); tickBeans(drinkBeans, t); tickBlurs(blurBeans, t);
        drinkObjs.forEach(function (o, i) {
          o.group.rotation.y = (state.drink * 2 - i) * .4 + Math.sin(t * .22 + i) * .12;
          o.group.rotation.z = i === state.drinkStep ? -.06 : 0;
        });
      }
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
    dishDots.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        window.scrollTo({ top: topFor(dishSec, (i + .3) / dishSlides.length), behavior: reduce ? 'auto' : 'instant' });
        update();
      });
    });
    drinkDots.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        window.scrollTo({ top: topFor(drinkSec, i / Math.max(1, drinkSlides.length - 1)), behavior: reduce ? 'auto' : 'instant' });
        update();
      });
    });
    window.addEventListener('resize', function () {
      lite = window.innerWidth < 768;
      DPR = lite ? 1.5 : Math.min(window.devicePixelRatio || 1, 2);
      [dish, drink].forEach(function (s) {
        var sz = canvasSize(s.canvas);
        s.renderer.setPixelRatio(DPR);
        s.renderer.setSize(sz.w, sz.h, false);
        s.camera.aspect = sz.w / Math.max(1, sz.h);
        s.camera.updateProjectionMatrix();
        s.renderer.shadowMap.enabled = true;
      });
      dish.camera.position.set(.6, 1.9, 4.0);
      dish.camera.lookAt(lite ? .45 : 0, .35, 0);
      plateGroup.scale.setScalar(lite ? .64 : .72);
      trackW = track ? track.scrollWidth : 0;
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
          plateX: +plateGroup.position.x.toFixed(3),
          plateRadius: +(1.28 * plateGroup.scale.x).toFixed(3),
          plateScale: +plateGroup.scale.x.toFixed(3),
          gridObjects: [dish.scene, drink.scene].reduce(function (n, scene) {
            return n + scene.children.filter(function (o) { return o.type === 'GridHelper'; }).length;
          }, 0),
          cheesecakeGeoms: dishes[3].model.children.map(function (o) { return o.geometry.type; }),
          scales: state.dishScales.slice(),
          visibleDishes: dishes.map(function (d) { return d.model.visible; }),
          shadowDish: dish.renderer.shadowMap.enabled,
          shadowDrink: drink.renderer.shadowMap.enabled,
          drinkRootX: +drinksRoot.position.x.toFixed(3),
          drinkScales: drinkObjs.map(function (o) { return +o.group.scale.x.toFixed(3); }),
          drinkPositions: drinkObjs.map(function (o) { return +o.group.position.x.toFixed(1); }),
          bubbleCounts: bubbles.map(function (b) { return b.data.length; }),
          steamCounts: steamList.map(function (s) { return s.seeds.length; }),
          foamMeshes: beerObj.group.children.filter(function (o) { return o.isMesh && o.geometry.type === 'SphereGeometry' && o.material.color && o.material.color.getHexString() === 'f7f2e2'; }).length,
          dishBeans: dishBeans.length,
          drinkBeans: drinkBeans.length,
          blurBeans: blurBeans.length,
          beanGroove: !!(beanGeo && beanGrooveMat),
          beanMaterials: beanMats.map(function (m) {
            return { color: m.color.getHexString(), roughness: m.roughness, clearcoat: m.clearcoat };
          }),
          beanSizes: dishBeans.map(function (b) { return +b.children[0].scale.x.toFixed(3); }),
          contactShadows: [dishContact.material.opacity, drinkContact.material.opacity],
          canvasSizes: [dishCanvas, drinkCanvas].map(function (c) { return [c.clientWidth, c.clientHeight]; }),
          dotActive: [dishDots.filter(function (b) { return b.classList.contains('is-active'); }).length, drinkDots.filter(function (b) { return b.classList.contains('is-active'); }).length],
          trackTransform: track ? track.style.transform : ''
        };
      },
      projectPlate: function () {
        var xs = [], ys = [], i, v, box = dishCanvas.getBoundingClientRect();
        for (i = 0; i < 32; i++) {
          v = new THREE.Vector3(Math.cos(i / 32 * Math.PI * 2) * 1.28, .17, Math.sin(i / 32 * Math.PI * 2) * 1.28);
          plateGroup.localToWorld(v); v.project(dish.camera);
          xs.push(box.left + (v.x + 1) / 2 * dishCanvas.clientWidth);
          ys.push(box.top + (1 - v.y) / 2 * dishCanvas.clientHeight);
        }
        var left = Math.min.apply(null, xs), right = Math.max.apply(null, xs);
        var top = Math.min.apply(null, ys), bottom = Math.max.apply(null, ys);
        return {
          left: +left.toFixed(1), right: +right.toFixed(1), top: +top.toFixed(1), bottom: +bottom.toFixed(1),
          widthPct: +(100 * (right - left) / dishCanvas.clientWidth).toFixed(1),
          centerPct: +(100 * (left + right) / 2 / dishCanvas.clientWidth).toFixed(1)
        };
      },
      gotoDish: function (p) { window.scrollTo({ top: topFor(dishSec, p), behavior: reduce ? 'auto' : 'instant' }); update(); },
      gotoDrink: function (p) { window.scrollTo({ top: topFor(drinkSec, p), behavior: reduce ? 'auto' : 'instant' }); update(); }
    };
    update();
    sync();
    console.info('[zerna3d] ' + V + ' dpr=' + DPR + ' reduced=' + reduce + ' dishes=' + dishes.length + ' drinks=' + drinkObjs.length);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
