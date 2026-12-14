(function () {
  var V = 'zerna-menu-H5';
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
      return cv(256, 128, function (g, w, h) {
        g.fillStyle = '#e8763c'; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(255,255,255,0.6)';
        g.lineWidth = 3;
        for (var i = 0; i < 8; i++) {
          var y = i * 16 + 8;
          g.beginPath();
          g.moveTo(0, y);
          g.bezierCurveTo(85, i * 16, 170, i * 16 + 16, 256, y);
          g.stroke();
        }
        for (var s = 0; s < 140; s++) { g.fillStyle = 'rgba(120,40,16,.07)'; g.fillRect(rnd() * w, rnd() * h, rr(1, 3), rr(1, 3)); }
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
    function warmBgTex() {
      return cv(512, 512, function (g, w, h) {
        var rg = g.createRadialGradient(w*0.5, h*0.45, w*0.05, w*0.5, h*0.55, w*0.78);
        rg.addColorStop(0, '#3a2716');
        rg.addColorStop(0.45, '#1f160f');
        rg.addColorStop(1, '#0a0705');
        g.fillStyle = rg; g.fillRect(0,0,w,h);
        var top = g.createLinearGradient(0,0,0,h*0.45);
        top.addColorStop(0,'rgba(40,62,40,.28)'); top.addColorStop(1,'rgba(40,62,40,0)');
        g.fillStyle = top; g.fillRect(0,0,w,h);
        var vig = g.createRadialGradient(w*0.5,h*0.5,w*0.2,w*0.5,h*0.5,w*0.82);
        vig.addColorStop(0,'rgba(0,0,0,0)'); vig.addColorStop(1,'rgba(0,0,0,.42)');
        g.fillStyle = vig; g.fillRect(0,0,w,h);
      });
    }
    var sharedBg = null;
    function makeScene(canvas, camPos, lookAt, opts) {
      opts = opts || {};
      var sz = canvasSize(canvas);
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: !!opts.alpha });
      renderer.setPixelRatio(opts.dpr || DPR);
      renderer.setSize(sz.w, sz.h, false);
      renderer.setClearColor(0x140f0a, opts.alpha ? 0 : 1);
      renderer.setClearAlpha(opts.alpha ? 0 : 1);
      if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      var scene = new THREE.Scene();
      if (!opts.alpha) {
        if (!sharedBg) sharedBg = tex(warmBgTex(), true);
        scene.background = sharedBg;
        scene.fog = new THREE.FogExp2(0x140f0a, 0.055);
      }
      scene.environment = makeEnv(renderer);
      var camera = new THREE.PerspectiveCamera(opts.fov || 28, sz.w / sz.h, 0.1, 60);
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

    makeWoodTable(dish.scene, -0.08);
    addContactReflection(dish.scene, 0.01, 2.8, 2.2, 0.08);
    var dishDust = addAtmosphere(dish.scene);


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

    var animatedSteam = [];
    function makeSteamPoints(n, radius, baseY, size, opacity, maxY, resetY) {
      var arr = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) {
        var a = rnd() * 6.28, r = rnd() * radius;
        arr[i * 3] = Math.cos(a) * r;
        arr[i * 3 + 1] = baseY + rnd() * Math.max(.05, (maxY - baseY) * .45);
        arr[i * 3 + 2] = Math.sin(a) * r;
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      var pts = new THREE.Points(g, new THREE.PointsMaterial({
        map: steamTex, color: 0xffffff, size: size, transparent: true,
        opacity: opacity, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      pts.userData.isSteam = true;
      pts.userData.maxY = maxY;
      pts.userData.resetY = resetY;
      animatedSteam.push(pts);
      return pts;
    }
    function tickSteamPoints() {
      for (var k = 0; k < animatedSteam.length; k++) {
        var pts = animatedSteam[k], a = pts.geometry.attributes.position, u = pts.userData;
        for (var i = 0; i < a.count; i++) {
          var y = a.array[i * 3 + 1] + .001;
          if (y > (u.maxY || 1.3)) y = (u.resetY || .95);
          a.array[i * 3 + 1] = y;
        }
        a.needsUpdate = true;
      }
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

    // Procedural food removed: real photos are used in HTML slides.
    // Keep atmosphere-only 3D scene (table, beans, dust, shadows).
    var dishMakers = [0,1,2,3,4]; // 5 steps (borscht,mash,salmon,cheesecake,burger)
    var dishes = dishMakers.map(function (_, i) {
      var a = i * (Math.PI * 2 / dishMakers.length);
      return { pivot: null, model: { visible:false, scale:{setScalar:function(){}}, position:{y:0} }, angle: a, baseY: .17 };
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
    makeWoodTable(drink.scene, -0.10);
    var drinkDust = addAtmosphere(drink.scene);
    var drinkContact = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.6), new THREE.ShadowMaterial({ opacity: .25 }));
    drinkContact.rotation.x = -Math.PI / 2; drinkContact.position.y = -.055; drinkContact.receiveShadow = true;
    drink.scene.add(drinkContact);
    var drinksRoot = new THREE.Group();
    drinksRoot.scale.setScalar(1.18);
    drink.scene.add(drinksRoot);


    function glassMat(opacity) {
      return new THREE.MeshPhysicalMaterial({
        color: 0xffffff, roughness: 0.06, metalness: 0,
        transparent: true, opacity: opacity == null ? 0.16 : opacity,
        clearcoat: 1, clearcoatRoughness: 0.05,
        side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2.0
      });
    }
    function glassHighlightRing(r, y, opacity) {
      var m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 64), new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: opacity || 0.5, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      m.rotation.x = Math.PI / 2; m.position.y = y; m.renderOrder = 12; return m;
    }
    function glassStripe(h, x, y, z) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, h), new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      }));
      m.position.set(x, y, z); m.renderOrder = 12; return m;
    }
    function woodCanvas() {
      return cv(512, 512, function (g, w, h) {
        g.fillStyle = '#2a1b12'; g.fillRect(0,0,w,h);
        for (var i=0;i<120;i++){ var y=rnd()*h, hh=rr(2,10); g.fillStyle = rnd()>.5?'rgba(62,40,24,.35)':'rgba(18,10,6,.28)'; g.fillRect(0,y,w,hh); }
        for (var j=0;j<900;j++){ g.fillStyle = rnd()>.5?'rgba(90,60,34,.08)':'rgba(0,0,0,.08)'; g.fillRect(rnd()*w,rnd()*h,rr(8,80),rr(1,3)); }
        for (var k=0;k<50;k++){ g.strokeStyle='rgba(0,0,0,.18)'; g.lineWidth=rr(.5,1.5); g.beginPath(); g.moveTo(rnd()*w,rnd()*h); g.lineTo(rnd()*w,rnd()*h); g.stroke(); }
      });
    }
    function makeWoodTable(scene, y) {
      var t = tex(woodCanvas(), true);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2,2);
      var top = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.3, 0.16, 80), new THREE.MeshPhysicalMaterial({
        map: t, color: 0xffffff, roughness: .42, clearcoat: .35, clearcoatRoughness: .25
      }));
      top.position.y = y; top.receiveShadow = true; scene.add(top);
      var rim = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.06, 12, 100), new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: .55, metalness: .05 }));
      rim.rotation.x = Math.PI/2; rim.position.y = y + 0.08; scene.add(rim);
      return top;
    }
    function addAtmosphere(scene) {
      // dust
      var n=40, arr=new Float32Array(n*3);
      for(var i=0;i<n;i++){ arr[i*3]=rr(-3,3); arr[i*3+1]=rr(.2,2.8); arr[i*3+2]=rr(-2.5,2.5); }
      var g=new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr,3));
      var pts=new THREE.Points(g, new THREE.PointsMaterial({ color:0xffe6bf, size:0.025, transparent:true, opacity:0.28, depthWrite:false, blending:THREE.AdditiveBlending }));
      pts.userData.isDust=true; scene.add(pts);

      // light cones
      [ -1.6, 1.8 ].forEach(function(x){
        var cone = new THREE.Mesh(new THREE.PlaneGeometry(1.2,3.2), new THREE.MeshBasicMaterial({
          color:0xffe2b0, transparent:true, opacity:0.07, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide
        }));
        cone.position.set(x,1.6,-0.8); cone.rotation.z = x<0?0.25:-0.25; scene.add(cone);
      });
      return pts;
    }
    function addContactReflection(scene, y, scaleX, scaleZ, opacity) {
      var c = cv(128,128,function(g,w,h){
        var gr=g.createRadialGradient(w/2,h/2,5,w/2,h/2,w/2);
        gr.addColorStop(0,'rgba(255,235,210,.9)'); gr.addColorStop(1,'rgba(255,235,210,0)');
        g.fillStyle=gr; g.fillRect(0,0,w,h);
      });
      var m = new THREE.Mesh(new THREE.PlaneGeometry(scaleX||1.6, scaleZ||1.0), new THREE.MeshBasicMaterial({
        map: tex(c,true), transparent:true, opacity:opacity||0.08, blending:THREE.AdditiveBlending, depthWrite:false
      }));
      m.rotation.x = -Math.PI/2; m.position.y = y; scene.add(m); return m;
    }
    // Procedural drinks removed: real photos used in HTML slides.
    var drinkObjs = [
      { group: { position:{x:-2.2}, scale:{x:1,setScalar:function(){}} }, focusX: -2.2 },
      { group: { position:{x:0},    scale:{x:1,setScalar:function(){}} }, focusX: 0 },
      { group: { position:{x:2.2},  scale:{x:1,setScalar:function(){}} }, focusX: 2.2 }
    ];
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
        if (i === step) k = 1;
        else if (i === step - 1) k = 1 - clamp(local / .22, 0, 1);
        else k = 0;
        state.dishScales[i] = +k.toFixed(3);
      }
      activate(dishSlides, step, dishDots);
      // photo tilt follows scroll
      var active = dishSlides[step];
      if (active) {
        var photo = active.querySelector('.m3-photo');
        if (photo) photo.style.setProperty('--tilt', ((local - 0.5) * 16).toFixed(2) + 'deg');
      }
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
        tickBeans(dishBeans, t); tickBeans(drinkBeans, t); tickBlurs(blurBeans, t);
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
          bubbleCounts: [],
          steamCounts: [],
          foamMeshes: 0,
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
