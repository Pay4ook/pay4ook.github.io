(function () {
  var V = 'zerna-menu-G4';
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

    function createBorscht() {
      var group = new THREE.Group();
      var bowlProfile = [
        new THREE.Vector2(0, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0.55, 0.02),
        new THREE.Vector2(0.52, 0.05), new THREE.Vector2(0.2, 0.06), new THREE.Vector2(0.18, 0.08),
        new THREE.Vector2(0.22, 0.09), new THREE.Vector2(0.58, 0.09), new THREE.Vector2(0.62, 0.12),
        new THREE.Vector2(0.58, 0.15), new THREE.Vector2(0.7, 0.15), new THREE.Vector2(0.72, 0.18),
        new THREE.Vector2(0.68, 0.2), new THREE.Vector2(0.55, 0.17), new THREE.Vector2(0.15, 0.1)
      ];
      var bowlGeo = new THREE.LatheGeometry(bowlProfile, 48);
      bowlGeo.computeVertexNormals();
      var bowlMat = new THREE.MeshPhysicalMaterial({
        color: 0x2a1f1a, roughness: .4, clearcoat: .3, clearcoatRoughness: .4, side: THREE.DoubleSide
      });
      var bowl = new THREE.Mesh(bowlGeo, bowlMat);
      bowl.castShadow = true; bowl.receiveShadow = true; group.add(bowl);

      var soupGeo = new THREE.CircleGeometry(.52, 48);
      var soupMat = new THREE.MeshPhysicalMaterial({
        color: 0x6b1510, roughness: .15, clearcoat: .8, clearcoatRoughness: .1, envMapIntensity: 1.2
      });
      var soup = new THREE.Mesh(soupGeo, soupMat);
      soup.rotation.x = -Math.PI / 2; soup.position.y = .14; group.add(soup);
      // oil swirls
      for (var os=0; os<3; os++) {
        var oil = new THREE.Mesh(new THREE.CircleGeometry(rr(.05,.09), 24), new THREE.MeshBasicMaterial({ color:0x8a2a1a, transparent:true, opacity:.28, side:THREE.DoubleSide, blending:THREE.AdditiveBlending, depthWrite:false }));
        oil.rotation.x = -Math.PI/2; oil.position.set(rr(-.25,.25), .146 + os*.001, rr(-.25,.25)); group.add(oil);
      }

      var veggieColors = [0x8b1a1a, 0xd4a574, 0xe8763c, 0x6b4423];
      for (var i = 0; i < 12; i++) {
        var size = rr(.03, .07);
        var veggieGeo = rnd() > .5 ? new THREE.BoxGeometry(size, size * .6, size * .8) : new THREE.SphereGeometry(size, 8, 6);
        var veggieMat = new THREE.MeshStandardMaterial({ color: veggieColors[Math.floor(rnd() * veggieColors.length)], roughness: .6 });
        var veggie = new THREE.Mesh(veggieGeo, veggieMat);
        var angle = rnd() * Math.PI * 2, radius = rnd() * .4;
        veggie.position.set(Math.cos(angle) * radius, .15 + rnd() * .02, Math.sin(angle) * radius);
        veggie.rotation.set(rnd(), rnd(), rnd());
        group.add(veggie);
      }

      var sourCreamMat = new THREE.MeshPhysicalMaterial({ color: 0xf4efe4, roughness: .5, clearcoat: .4 });
      for (var c = 0; c < 3; c++) {
        var dropGeo = new THREE.SphereGeometry(.065, 14, 10);
        dropGeo.scale(1, .28, 1.35);
        var drop = new THREE.Mesh(dropGeo, sourCreamMat);
        var a = (c / 3) * Math.PI * 2 + .5;
        drop.position.set(Math.cos(a) * .2, .16, Math.sin(a) * .2);
        drop.rotation.y = a; group.add(drop);
        var tail = new THREE.Mesh(new THREE.SphereGeometry(.03,10,8), sourCreamMat);
        tail.scale.set(1.8,.2,1); tail.position.set(Math.cos(a)*.24,.159,Math.sin(a)*.24); tail.rotation.y=a; group.add(tail);
      }

      var herbMat = new THREE.MeshStandardMaterial({ color: 0x4a7c2e, roughness: .8 });
      var dillMat = new THREE.MeshStandardMaterial({ map: leafTex, color: 0xa9c87a, transparent: true, alphaTest: .25, side: THREE.DoubleSide, roughness: .9 });
      for (var h = 0; h < 8; h++) {
        var ha = rnd() * Math.PI * 2, hr = .1 + rnd() * .25;
        var hx = Math.cos(ha) * hr, hz = Math.sin(ha) * hr;
        var herbGeo = new THREE.CylinderGeometry(.004, .004, .08, 4);
        var herb = new THREE.Mesh(herbGeo, herbMat);
        herb.position.set(hx, .17, hz);
        herb.rotation.set(Math.PI / 2 + (rnd() - .5) * .3, rnd() * Math.PI, (rnd() - .5) * .8);
        group.add(herb);
        var frond = new THREE.Mesh(new THREE.PlaneGeometry(.045, .055), dillMat);
        frond.position.set(hx, .174, hz);
        frond.rotation.set(-Math.PI / 2 + (rnd() - .5) * .2, rnd() * Math.PI, 0);
        group.add(frond);
      }

      var steam = makeSteamPoints(lite ? 12 : 30, .2, .2, .04, .15, .7, .2);
      group.add(steam);
      group.userData = {
        model: 'createBorscht', soupColor: '6b1510', veggies: 12, cream: 3, herbs: 8,
        herbFronds: 8, steam: steam.geometry.attributes.position.count
      };
      return group;
    }

    function createMashedPotatoes() {
      var group = new THREE.Group();
      var pureeGeo = new THREE.SphereGeometry(.45, 32, 24), pos = pureeGeo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        var noise = Math.sin(x * 8) * Math.cos(z * 8) * .03;
        var d = Math.sqrt(x * x + z * z);
        var dent = y > 0 && d < .17 ? -.075 * (1 - d / .17) : 0;
        pos.setXYZ(i, x + noise, (y + dent) * .5, z + noise);
      }
      pureeGeo.computeVertexNormals();
      var pureeMat = new THREE.MeshPhysicalMaterial({
        color: 0xf0e2c0, roughness: .55, clearcoat: .25, clearcoatRoughness: .35,
        bumpMap: bumpNoise, bumpScale: .035
      });
      var puree = new THREE.Mesh(pureeGeo, pureeMat);
      puree.position.set(-.2, .1, 0); puree.castShadow = true; group.add(puree);

      var butter = new THREE.Mesh(new THREE.CircleGeometry(.12, 24), new THREE.MeshPhysicalMaterial({
        color: 0xf6d67a, roughness: .3, clearcoat: .6, emissive: 0xf6d67a,
        emissiveIntensity: .1, side: THREE.DoubleSide
      }));
      butter.rotation.x = -Math.PI / 2; butter.position.set(-.2, .18, 0); group.add(butter);
      // butter drip
      var drip = new THREE.Mesh(new THREE.SphereGeometry(.035,10,8), new THREE.MeshPhysicalMaterial({ color:0xf6d67a, roughness:.25, clearcoat:.7, emissive:0xf6d67a, emissiveIntensity:.12 }));
      drip.scale.set(1.8,.3,1); drip.position.set(-.08,.175,.03); group.add(drip);
      // gravy ring
      var gravy = new THREE.Mesh(new THREE.TorusGeometry(.52,.055,10,48), new THREE.MeshPhysicalMaterial({ color:0x6b3a1c, roughness:.35, clearcoat:.5, transparent:true, opacity:.85 }));
      gravy.rotation.x = -Math.PI/2; gravy.position.set(-.2,.06,0); group.add(gravy);

      var cutletGeo = new THREE.CylinderGeometry(.32, .34, .14, 32), cutletPos = cutletGeo.attributes.position;
      for (var j = 0; j < cutletPos.count; j++) {
        var cx = cutletPos.getX(j), cz = cutletPos.getZ(j);
        var cn = Math.sin(cx * 10) * Math.cos(cz * 10) * .02;
        var d2 = Math.sqrt(cx * cx + cz * cz);
        if (d2 > .3) cn *= 1.5;
        cutletPos.setX(j, cx + cn); cutletPos.setZ(j, cz + cn);
      }
      cutletGeo.computeVertexNormals();
      var crustBump = tex(noiseCanvas(128, '#606060', '#a0a0a0'));
      crustBump.wrapS = crustBump.wrapT = THREE.RepeatWrapping;
      var cutletMat = new THREE.MeshPhysicalMaterial({
        color: 0x6b3a1c, roughness: .5, clearcoat: .3, bumpMap: crustBump, bumpScale: .01
      });
      var cutlet = new THREE.Mesh(cutletGeo, cutletMat);
      cutlet.position.set(.25, .08, .1); cutlet.rotation.y = .3; cutlet.castShadow = true; group.add(cutlet);

      var herbMat = new THREE.MeshStandardMaterial({
        map: leafTex, color: 0x9fc06a, transparent: true, alphaTest: .25,
        side: THREE.DoubleSide, roughness: .8
      });
      for (var h = 0; h < 6; h++) {
        var leaf = new THREE.Mesh(new THREE.PlaneGeometry(.04, .06), herbMat);
        leaf.position.set(.2 + (rnd() - .5) * .15, .16, .1 + (rnd() - .5) * .15);
        leaf.rotation.set(-Math.PI / 2 + (rnd() - .5) * .3, rnd() * Math.PI, 0);
        group.add(leaf);
      }
      group.userData = { model: 'createMashedPotatoes', leaves: 6, butter: 1, crustBump: true };
      return group;
    }

    function createSalmon() {
      var group = new THREE.Group();
      var fishTex = tex(salmonCanvas(), true);
      fishTex.wrapS = fishTex.wrapT = THREE.RepeatWrapping;
      var fishMat = new THREE.MeshPhysicalMaterial({
        map: fishTex, roughness: .2, clearcoat: .7, clearcoatRoughness: .15,
        envMapIntensity: 1.4, side: THREE.DoubleSide
      });
      var fishSide = new THREE.MeshStandardMaterial({ color: 0xc75e32, roughness: .35 });
      for (var i = 0; i < 3; i++) {
        var sliceGeo = new THREE.BoxGeometry(.5, .06, .18), slicePos = sliceGeo.attributes.position;
        for (var j = 0; j < slicePos.count; j++) {
          var sx = slicePos.getX(j), sz = slicePos.getZ(j), dist = Math.sqrt(sx * sx + sz * sz);
          if (dist > .25) { var f = .25 / dist; slicePos.setX(j, sx * f); slicePos.setZ(j, sz * f); }
        }
        sliceGeo.computeVertexNormals();
        var slice = new THREE.Mesh(sliceGeo, [fishMat, fishMat, fishSide, fishSide, fishMat, fishMat]);
        var angle = (i - 1) * .25;
        slice.position.set(Math.sin(angle) * .15, .1, Math.cos(angle) * .1 - .1);
        slice.rotation.y = angle; slice.rotation.z = (rnd() - .5) * .1; slice.castShadow = true;
        group.add(slice);
      }
      var lemon = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .02, 24, 1, false, 0, Math.PI), new THREE.MeshPhysicalMaterial({
        color: 0xf2e07a, roughness: .3, transparent: true, opacity: .9,
        clearcoat: .5, side: THREE.DoubleSide
      }));
      lemon.position.set(.3, .12, .2); lemon.rotation.y = .5; group.add(lemon);
      var arugulaMat = new THREE.MeshStandardMaterial({
        map: leafTex, color: 0xa7c875, roughness: .8, transparent: true,
        alphaTest: .25, side: THREE.DoubleSide
      });
      for (var a = 0; a < 5; a++) {
        var leaf = new THREE.Mesh(new THREE.PlaneGeometry(.08, .1), arugulaMat);
        leaf.position.set((rnd() - .5) * .4, .11, (rnd() - .5) * .3);
        leaf.rotation.set(-Math.PI / 2 + (rnd() - .5) * .4, rnd() * Math.PI, 0);
        group.add(leaf);
      }
      group.userData = { model: 'createSalmon', slices: 3, lemon: 1, arugula: 5 };
      return group;
    }

    function createCheesecake() {
      var group = new THREE.Group();
      var arc = 1.22;
      var shape = new THREE.Shape();
      shape.moveTo(0, 0); shape.lineTo(.5, 0); shape.absarc(0, 0, .5, 0, arc, false); shape.closePath();
      var crust = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {
        depth: .04, bevelEnabled: false, curveSegments: 24
      }), new THREE.MeshStandardMaterial({ color: 0xb98a52, roughness: .85, bumpMap: bumpNoise, bumpScale: .012 }));
      crust.rotation.x = -Math.PI / 2; crust.position.y = .08; crust.castShadow = true; group.add(crust);
      var filling = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {
        depth: .14, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 3, curveSegments: 24
      }), new THREE.MeshPhysicalMaterial({ color: 0xf6efdd, roughness: .45, clearcoat: .3, clearcoatRoughness: .4 }));
      filling.rotation.x = -Math.PI / 2; filling.position.y = .12; filling.castShadow = true; group.add(filling);
      var coulisMat = new THREE.MeshPhysicalMaterial({ color: 0x8e1f3a, roughness: .15, clearcoat: 1, clearcoatRoughness: .05 });
      for (var i = 0; i < 3; i++) {
        var dropGeo = new THREE.SphereGeometry(.04, 12, 8); dropGeo.scale(1, .3, 1.3);
        var drop = new THREE.Mesh(dropGeo, coulisMat);
        drop.position.set(.15 + (rnd() - .5) * .1, .27, -.1 + i * .08);
        drop.rotation.y = rnd() * Math.PI; group.add(drop);
      }
      var blueberryMat = new THREE.MeshPhysicalMaterial({ color: 0x2a2440, roughness: .55, clearcoat: .4 });
      for (var b = 0; b < 4; b++) {
        var berry = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), blueberryMat);
        berry.position.set(.2 + (rnd() - .5) * .15, .28, -.15 + (rnd() - .5) * .2);
        group.add(berry);
      }
      var wafer = new THREE.Mesh(new THREE.PlaneGeometry(.16, .08), new THREE.MeshStandardMaterial({
        color: 0xe8c9a0, roughness: .7, side: THREE.DoubleSide
      }));
      wafer.position.set(.1, .29, .05); wafer.rotation.set(-.3, .2, .1); group.add(wafer);
      group.rotation.y = -arc / 2 - Math.PI / 2;
      group.userData = { model: 'createCheesecake', crustDepth: .04, fillingDepth: .14, coulis: 3, berries: 4, wafer: 1 };
      return group;
    }


    function createBurger() {
      var group = new THREE.Group();
      var bunMat = new THREE.MeshPhysicalMaterial({ color: 0xc98a3e, roughness: .55, clearcoat: .15, bumpMap: bumpNoise, bumpScale: .02 });
      // bottom bun
      var bottom = new THREE.Mesh(new THREE.CylinderGeometry(.48, .5, .12, 40), bunMat);
      bottom.position.y = .06; bottom.castShadow = true; bottom.receiveShadow = true; group.add(bottom);
      // top bun
      var topGeo = new THREE.SphereGeometry(.5, 40, 24, 0, Math.PI*2, 0, Math.PI/2);
      var top = new THREE.Mesh(topGeo, bunMat);
      top.scale.y = 0.62; top.position.y = .56; top.castShadow = true; group.add(top);
      // sesame
      var sesameMat = new THREE.MeshStandardMaterial({ color: 0xf0e2c0, roughness: .6 });
      for (var i=0;i<20;i++){
        var se = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), sesameMat);
        var a = rnd()*Math.PI*2, r = rr(.12,.36);
        se.position.set(Math.cos(a)*r, .56 + Math.cos(r*2)*.16, Math.sin(a)*r);
        se.scale.set(1,.5,1.8); se.rotation.y = a;
        group.add(se);
      }
      // patty
      var pattyGeo = new THREE.CylinderGeometry(.46, .48, .14, 40);
      var pattyPos = pattyGeo.attributes.position;
      for (var j=0;j<pattyPos.count;j++){
        var px=pattyPos.getX(j), pz=pattyPos.getZ(j), pn=Math.sin(px*12)*Math.cos(pz*12)*.02;
        pattyPos.setX(j, px+pn); pattyPos.setZ(j, pz+pn);
      }
      pattyGeo.computeVertexNormals();
      var pattyMat = new THREE.MeshPhysicalMaterial({ color: 0x5a3018, roughness: .72, clearcoat: .15, bumpMap: tex(noiseCanvas(128,'#3a1e10','#7a4a2a')), bumpScale: .03 });
      var patty = new THREE.Mesh(pattyGeo, pattyMat);
      patty.position.y = .24; patty.castShadow = true; group.add(patty);
      // cheese
      var cheeseGeo = new THREE.PlaneGeometry(.92, .92, 8, 8);
      var chPos = cheeseGeo.attributes.position;
      for (var c=0;c<chPos.count;c++){
        var cx=chPos.getX(c), cz=chPos.getY(c); // PlaneGeometry uses x,y
        var edge = Math.max(Math.abs(cx), Math.abs(cz));
        if(edge > .34) chPos.setZ(c, -(.02 + (edge-.34)*.18));
      }
      cheeseGeo.computeVertexNormals();
      var cheese = new THREE.Mesh(cheeseGeo, new THREE.MeshPhysicalMaterial({ color: 0xe8a020, roughness: .28, clearcoat: .65, side: THREE.DoubleSide }));
      cheese.rotation.x = -Math.PI/2; cheese.position.y = .33; cheese.rotation.z = .2; group.add(cheese);
      // lettuce
      var lettuceGeo = new THREE.PlaneGeometry(.95, .95, 14, 14);
      var lPos = lettuceGeo.attributes.position;
      for (var l=0;l<lPos.count;l++){
        var lx=lPos.getX(l), ly=lPos.getY(l);
        lPos.setZ(l, Math.sin(lx*10)*.03 + Math.cos(ly*10)*.03);
      }
      lettuceGeo.computeVertexNormals();
      var lettuce = new THREE.Mesh(lettuceGeo, new THREE.MeshStandardMaterial({ color: 0x6f9c34, roughness: .85, side: THREE.DoubleSide }));
      lettuce.rotation.x = -Math.PI/2; lettuce.position.y = .38; group.add(lettuce);
      // tomato
      var tomato = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .05, 32), new THREE.MeshPhysicalMaterial({ color: 0xb0342a, roughness: .45, clearcoat: .35 }));
      tomato.position.y = .45; group.add(tomato);
      var tomatoInner = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .051, 24), new THREE.MeshStandardMaterial({ color: 0xd45a4a, roughness: .6 }));
      tomatoInner.position.y = .45; group.add(tomatoInner);
      // sauce drip
      var sauceMat = new THREE.MeshPhysicalMaterial({ color: 0xe8d8a0, roughness: .35, clearcoat: .5 });
      for (var sIdx=0;sIdx<5;sIdx++){
        var drip = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 8), sauceMat);
        var da = rnd()*Math.PI*2;
        drip.scale.set(1, rr(1.5,3), 1);
        drip.position.set(Math.cos(da)*.48, .18 - rr(0,.05), Math.sin(da)*.48);
        group.add(drip);
      }
      // steam
      var steam = makeSteamPoints(lite ? 10 : 20, .16, .62, .035, .12, 1.1, .62);
      group.add(steam);
      group.userData = { model:'createBurger', steam: steam.geometry.attributes.position.count };
      return group;
    }
    var dishMakers = [createBorscht, createMashedPotatoes, createSalmon, createCheesecake, createBurger];
    var dishes = dishMakers.map(function (make, i) {
      var a = i * (Math.PI * 2 / dishMakers.length);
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
    var animatedBubbles = [];
    var bubbleDummy = new THREE.Object3D();
    function makeBubbleColumn(n, radius, maxY, resetY, color) {
      var geo = new THREE.SphereGeometry(.012, 8, 6);
      var mat = new THREE.MeshPhysicalMaterial({
        color: color || 0xffffff, roughness: 0.05, metalness: 0,
        transparent: true, opacity: .55, envMapIntensity: 1.0, depthWrite: false
      });
      var im = new THREE.InstancedMesh(geo, mat, n);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      var items = [];
      for (var i = 0; i < n; i++) {
        var a = rnd() * Math.PI * 2, r = rnd() * radius;
        var q = { x: Math.cos(a) * r, y: rr(resetY, maxY), z: Math.sin(a) * r, ph: rnd(), sp: rr(.11, .24), s: rr(.7, 1.35) };
        items.push(q);
        bubbleDummy.position.set(q.x, q.y, q.z);
        bubbleDummy.scale.setScalar(q.s);
        bubbleDummy.updateMatrix();
        im.setMatrixAt(i, bubbleDummy.matrix);
      }
      im.userData.isBubbles = true;
      im.userData.items = items;
      im.userData.maxY = maxY;
      im.userData.resetY = resetY;
      animatedBubbles.push(im);
      return im;
    }
    function tickBubbleColumns(t) {
      for (var k = 0; k < animatedBubbles.length; k++) {
        var im = animatedBubbles[k], items = im.userData.items;
        var maxY = im.userData.maxY, resetY = im.userData.resetY;
        for (var i = 0; i < items.length; i++) {
          var q = items[i];
          q.y += .002;
          if (q.y > maxY) q.y = resetY;
          bubbleDummy.position.set(
            q.x + Math.sin(t * q.sp + q.ph) * .004,
            q.y,
            q.z + Math.cos(t * q.sp * .8 + q.ph) * .004
          );
          bubbleDummy.scale.setScalar(q.s);
          bubbleDummy.updateMatrix();
          im.setMatrixAt(i, bubbleDummy.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
      }
    }

    function cardboardCanvas() {
      return cv(256, 256, function (g, w, h) {
        g.fillStyle = '#e8e2d4'; g.fillRect(0, 0, w, h);
        for (var i = 0; i < 500; i++) {
          g.fillStyle = rnd() > .5 ? 'rgba(200,195,180,.3)' : 'rgba(230,225,210,.3)';
          g.fillRect(rnd() * w, rnd() * h, 3, 3);
        }
        for (var f = 0; f < 60; f++) {
          g.strokeStyle = rnd() > .5 ? 'rgba(150,145,130,.06)' : 'rgba(255,255,245,.08)';
          g.lineWidth = rr(.5, 1.5);
          var x = rnd() * w;
          g.beginPath(); g.moveTo(x, 0); g.lineTo(x + rr(-6, 6), h); g.stroke();
        }
      });
    }
    function sleeveCanvas() {
      return cv(256, 128, function (g, w, h) {
        g.fillStyle = '#c9a06a'; g.fillRect(0, 0, w, h);
        for (var i = 0; i < 300; i++) {
          g.fillStyle = rnd() > .5 ? 'rgba(180,140,90,.4)' : 'rgba(200,160,100,.4)';
          g.fillRect(rnd() * w, rnd() * h, 4, 2);
        }
        g.fillStyle = 'rgba(45,51,41,.78)'; g.textAlign = 'center';
        g.font = '600 34px Georgia,serif'; g.fillText('ЗЁРНА', w / 2, 60);
        g.font = '500 13px Arial,sans-serif'; g.fillText('КОФЕ С СОБОЙ', w / 2, 84);
        g.strokeStyle = 'rgba(45,51,41,.45)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(w * .24, 98); g.lineTo(w * .76, 98); g.stroke();
      });
    }

    function createCola() {
      var group = new THREE.Group();
      var glassProfile = [
        new THREE.Vector2(0, 0), new THREE.Vector2(.3, 0), new THREE.Vector2(.32, .02),
        new THREE.Vector2(.3, .04), new THREE.Vector2(.28, .6), new THREE.Vector2(.3, .62),
        new THREE.Vector2(.3, .65), new THREE.Vector2(.28, .67), new THREE.Vector2(.26, .7)
      ];
      var glassGeo = new THREE.LatheGeometry(glassProfile, 48);
      glassGeo.computeVertexNormals();
      var glass = new THREE.Mesh(glassGeo, glassMat(0.16));
      glass.castShadow = true; glass.renderOrder = 10; group.add(glass);

      // liquid inside (opaque) + meniscus
      var liquid = new THREE.Mesh(new THREE.CylinderGeometry(.255, .275, .54, 40), new THREE.MeshPhysicalMaterial({
        color: 0x24100a, roughness: .08, clearcoat: 1, clearcoatRoughness: .15, metalness: 0
      }));
      liquid.position.y = .31; group.add(liquid);
      var meniscus = new THREE.Mesh(new THREE.CircleGeometry(.255, 40), new THREE.MeshPhysicalMaterial({
        color: 0x3a1c10, roughness: .12, clearcoat: 1, side: THREE.DoubleSide
      }));
      meniscus.rotation.x = -Math.PI/2; meniscus.position.y = .58; group.add(meniscus);

      // ice cubes inside
      var iceMat = glassMat(0.35);
      for (var ic=0; ic<3; ic++) {
        var ice = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .12), iceMat);
        ice.position.set(rr(-.08,.08), rr(.35,.52), rr(-.08,.08));
        ice.rotation.set(rr(0,1), rr(0,1), rr(0,1));
        ice.renderOrder = 11; group.add(ice);
      }

      group.add(makeBubbleColumn(lite ? 16 : 40, .2, .56, .12, 0xffffff));

      // lime slice on rim
      var lime = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .02, 24, 1, false, 0, Math.PI), new THREE.MeshPhysicalMaterial({
        color: 0x6f9c34, roughness: .4, clearcoat: .5, side: THREE.DoubleSide
      }));
      lime.position.set(.28, .62, 0); lime.rotation.z = Math.PI / 2; lime.rotation.y = .3; group.add(lime);
      var limeRind = new THREE.Mesh(new THREE.TorusGeometry(.12, .012, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0xf4f0d8, roughness: .6 }));
      limeRind.position.set(.28,.62,0); limeRind.rotation.y = .3; limeRind.rotation.z = Math.PI/2; group.add(limeRind);

      // condensation drops
      var dropMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, roughness: 0.05, transparent: true, opacity: .35, clearcoat: 1, depthWrite: false
      });
      for (var d = 0; d < (lite ? 7 : 15); d++) {
        var drop = new THREE.Mesh(new THREE.SphereGeometry(.008, 8, 6), dropMat);
        var a = rnd() * Math.PI * 2, y = rr(.12, .58);
        drop.position.set(Math.cos(a) * .295, y, Math.sin(a) * .295);
        drop.scale.y = rr(1.2,2.0);
        group.add(drop);
      }

      // highlight ring + stripe
      group.add(glassHighlightRing(.285, .68, .45));
      group.add(glassStripe(.45, .18, .34, .24));
      addContactReflection(drink.scene, -0.048, 1.2, .8, .08);

      group.userData = { model: 'createCola', drops: lite ? 7 : 15, ice: 3 };
      return { group: group, focusX: -2.2 };
    }

    function createBeer() {
      var group = new THREE.Group();
      var mugProfile = [
        new THREE.Vector2(0, 0), new THREE.Vector2(.32, 0), new THREE.Vector2(.34, .02),
        new THREE.Vector2(.32, .04), new THREE.Vector2(.3, .7), new THREE.Vector2(.32, .72),
        new THREE.Vector2(.32, .75), new THREE.Vector2(.3, .77)
      ];
      var mugGeo = new THREE.LatheGeometry(mugProfile, 48);
      mugGeo.computeVertexNormals();
      var mug = new THREE.Mesh(mugGeo, glassMat(0.14));
      mug.castShadow = true; mug.renderOrder = 10; group.add(mug);

      var handle = new THREE.Mesh(new THREE.TorusGeometry(.15, .032, 10, 24, Math.PI), glassMat(0.18));
      handle.position.set(.34, .4, 0); handle.rotation.y = Math.PI / 2; handle.renderOrder = 10; group.add(handle);

      var beer = new THREE.Mesh(new THREE.CylinderGeometry(.275, .295, .6, 40), new THREE.MeshPhysicalMaterial({
        color: 0xc97a15, roughness: .12, clearcoat: .7, clearcoatRoughness: .2, metalness: 0
      }));
      beer.position.y = .35; group.add(beer);
      var beerTop = new THREE.Mesh(new THREE.CircleGeometry(.275, 40), new THREE.MeshPhysicalMaterial({ color: 0xd99228, roughness: .2, clearcoat: .8, side: THREE.DoubleSide }));
      beerTop.rotation.x = -Math.PI/2; beerTop.position.y = .65; group.add(beerTop);

      var foamMat = new THREE.MeshStandardMaterial({ color: 0xf6f0e0, roughness: .95, bumpMap: bumpNoise, bumpScale: .015 });
      var foamTop = new THREE.Mesh(new THREE.CylinderGeometry(.3, .315, .06, 40), foamMat);
      foamTop.position.y = .70; group.add(foamTop);
      for (var i = 0; i < (lite ? 8 : 14); i++) {
        var fb = new THREE.Mesh(new THREE.SphereGeometry(rr(.04, .08), 10, 8), foamMat);
        var a = rnd() * Math.PI * 2, r = rnd() * .28;
        fb.position.set(Math.cos(a) * r, .73 + rnd() * .05, Math.sin(a) * r);
        fb.castShadow = true; group.add(fb);
      }

      group.add(makeBubbleColumn(lite ? 12 : 30, .23, .62, .1, 0xfff3cf));
      group.add(glassHighlightRing(.305, .76, .45));
      group.add(glassStripe(.5, .2, .38, .25));
      addContactReflection(drink.scene, -0.048, 1.2, .8, .08);

      group.userData = { model: 'createBeer', foam: lite ? 8 : 14, handle: 1 };
      return { group: group, focusX: 0 };
    }

    function createCoffee() {
      var group = new THREE.Group();
      var cupProfile = [
        new THREE.Vector2(0, 0), new THREE.Vector2(.36, 0), new THREE.Vector2(.38, .02),
        new THREE.Vector2(.36, .04), new THREE.Vector2(.34, .85), new THREE.Vector2(.36, .87),
        new THREE.Vector2(.36, .9), new THREE.Vector2(.34, .92)
      ];
      var cupGeo = new THREE.LatheGeometry(cupProfile, 48);
      cupGeo.computeVertexNormals();
      var cardboardTex = tex(cardboardCanvas(), true);
      cardboardTex.wrapS = cardboardTex.wrapT = THREE.RepeatWrapping;
      var cupMat = new THREE.MeshStandardMaterial({
        map: cardboardTex, roughness: .72, bumpMap: tex(cardboardCanvas()), bumpScale: .01, side: THREE.DoubleSide
      });
      var cup = new THREE.Mesh(cupGeo, cupMat);
      cup.castShadow = true; group.add(cup);

      var sleeveTex = tex(sleeveCanvas(), true);
      sleeveTex.wrapS = sleeveTex.wrapT = THREE.RepeatWrapping;
      var sleeveMat = new THREE.MeshStandardMaterial({
        map: sleeveTex, roughness: .85, bumpMap: tex(cardboardCanvas()), bumpScale: .015, side: THREE.DoubleSide
      });
      var sleeve = new THREE.Mesh(new THREE.CylinderGeometry(.35, .37, .25, 48, 1, true), sleeveMat);
      sleeve.position.y = .45; group.add(sleeve);

      var lidMat = new THREE.MeshPhysicalMaterial({ color: 0x1a1a1a, roughness: .28, clearcoat: .8, clearcoatRoughness: .2 });
      var lid = new THREE.Mesh(new THREE.CylinderGeometry(.37, .37, .04, 48), lidMat);
      lid.position.y = .92; lid.castShadow = true; group.add(lid);
      var lidRim = new THREE.Mesh(new THREE.TorusGeometry(.367, .018, 10, 48), lidMat);
      lidRim.rotation.x = Math.PI / 2; lidRim.position.y = .94; group.add(lidRim);
      // sip hole
      var sip = new THREE.Mesh(new THREE.TorusGeometry(.05, .012, 8, 20), new THREE.MeshStandardMaterial({ color: 0x0f0f0f, roughness: .4 }));
      sip.rotation.x = Math.PI/2; sip.position.set(0,.945,.22); group.add(sip);

      var steam = makeSteamPoints(lite ? 12 : 25, .15, .95, .03, .12, 1.3, .95);
      group.add(steam);

      // two coffee beans nearby
      for (var i=0;i<2;i++){
        var b = new THREE.Mesh(beanGeo, beanMats[i%beanMats.length]);
        b.scale.setScalar(.055); b.position.set(.55 + i*.12, .03, .1 - i*.12); b.rotation.set(.2,i*.8,.4); group.add(b);
      }
      addContactReflection(drink.scene, -0.048, 1.2, .8, .08);

      group.userData = { model: 'createCoffee', sleeve: 1, lidRim: 1, steam: steam.geometry.attributes.position.count };
      return { group: group, focusX: 2.2, steam: steam };
    }

    var coffeeObj = createCoffee(), colaObj = createCola(), beerObj = createBeer();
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


    // --- HERO 3D burger ---
    var heroCanvas = document.getElementById('hero3d');
    var hero = null, heroBurger = null, heroSteam = [], heroCrumbs = null, heroCrumbData = [];
    if (heroCanvas) {
      hero = makeScene(heroCanvas, [0, 0.85, 3.2], [0, 0.35, 0], { alpha: true, fov: 32, dpr: Math.min(window.devicePixelRatio||1, 2) });
      hero.scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2a1a10, 0.65));
      var hKey = new THREE.DirectionalLight(0xffe2b8, 1.6);
      hKey.position.set(2.5, 4.5, 3.5); hKey.castShadow = true;
      hKey.shadow.mapSize.set(1024,1024);
      hKey.shadow.camera.left=-2; hKey.shadow.camera.right=2; hKey.shadow.camera.top=2; hKey.shadow.camera.bottom=-2;
      hero.scene.add(hKey);
      var hRim = new THREE.DirectionalLight(0xffb36a, 0.7); hRim.position.set(-3,2,-2); hero.scene.add(hRim);
      var hFill = new THREE.PointLight(0xffd8a0, 0.6, 10); hFill.position.set(-1.5,1.5,2); hero.scene.add(hFill);
      heroBurger = createBurger();
      heroBurger.position.y = -0.05;
      heroBurger.scale.setScalar(1.05);
      hero.scene.add(heroBurger);
      addContactReflection(hero.scene, -0.06, 1.6, 1.1, 0.10);
      var hShadow = new THREE.Mesh(new THREE.PlaneGeometry(3,3), new THREE.ShadowMaterial({ opacity: .28 }));
      hShadow.rotation.x = -Math.PI/2; hShadow.position.y = -0.06; hShadow.receiveShadow = true; hero.scene.add(hShadow);

      // hero steam
      var hs = makeSteamPoints(lite?10:18, .14, .72, .03, .12, 1.25, .72);
      hs.position.y = 0; hero.scene.add(hs); heroSteam.push(hs);

      // crumbs falling
      var crumbN = lite ? 10 : 22;
      var cGeo = new THREE.SphereGeometry(.012, 6, 5);
      var cMat = new THREE.MeshStandardMaterial({ color: 0xd8b06a, roughness: .9 });
      heroCrumbs = new THREE.InstancedMesh(cGeo, cMat, crumbN);
      heroCrumbs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (var ci=0; ci<crumbN; ci++) {
        heroCrumbData.push({ x: rr(-.35,.35), y: rr(.1,.9), z: rr(-.2,.2), vy: rr(.002,.006), ph: rnd()*6.28, r: rr(.2,.45) });
      }
      hero.scene.add(heroCrumbs);
      hero.visible = true;
    }
    function tickHeroCrumbs(t) {
      if (!heroCrumbs) return;
      for (var i=0;i<heroCrumbData.length;i++){
        var d = heroCrumbData[i];
        d.y -= d.vy;
        if (d.y < 0.05) { d.y = rr(.55,.95); d.x = Math.cos(d.ph + t*0.2)*d.r*0.3; d.z = Math.sin(d.ph + t*0.2)*d.r*0.3; }
        bubbleDummy.position.set(d.x + Math.sin(t+d.ph)*0.03, d.y, d.z);
        bubbleDummy.scale.setScalar(1);
        bubbleDummy.rotation.set(t+d.ph, t*.5, 0);
        bubbleDummy.updateMatrix();
        heroCrumbs.setMatrixAt(i, bubbleDummy.matrix);
      }
      heroCrumbs.instanceMatrix.needsUpdate = true;
    }
    var raf = 0, running = false, docHidden = !!document.hidden;
    function frame() {
      if (!running) return;
      var t = performance.now() * .001;
      update();
      if (!reduce) {
        tickSteamPoints();
        tickBubbleColumns(t);
        tickBeans(dishBeans, t); tickBeans(drinkBeans, t); tickBlurs(blurBeans, t);
        drinkObjs.forEach(function (o, i) {
          o.group.rotation.y = (state.drink * 2 - i) * .4 + Math.sin(t * .22 + i) * .12;
          o.group.rotation.z = i === state.drinkStep ? -.06 : 0;
        });
        if (heroBurger) {
          heroBurger.rotation.y += 0.006;
          heroBurger.position.y = -0.05 + Math.sin(t * 0.9) * 0.015;
        }
        tickHeroCrumbs(t);
      }
      if (dish.visible) dish.renderer.render(dish.scene, dish.camera);
      if (drink.visible) drink.renderer.render(drink.scene, drink.camera);
      if (hero && hero.visible) hero.renderer.render(hero.scene, hero.camera);
      raf = requestAnimationFrame(frame);
    }
    function sync() {
      var heroVis = !!(hero && hero.visible);
      var should = (dish.visible || drink.visible || heroVis) && !docHidden;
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
      if (heroCanvas) { var heroObs = new IntersectionObserver(function(entries){ entries.forEach(function(e){ if(hero) hero.visible = e.isIntersecting; }); sync(); }, { rootMargin: '120px 0px', threshold: 0 }); heroObs.observe(heroCanvas); }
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
      [dish, drink].concat(hero ? [hero] : []).forEach(function (s) {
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
          bubbleCounts: animatedBubbles.map(function (b) { return b.count; }),
          steamCounts: animatedSteam.map(function (s) { return s.geometry.attributes.position.count; }),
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
