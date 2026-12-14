(function () {
  var V = 'zerna-menu-A';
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
    var DPR = Math.min(window.devicePixelRatio || 1, 2);

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function progress(el) {
      var r = el.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
    }
    function topFor(el, p) { return el.offsetTop + clamp(p, 0, 1) * (el.offsetHeight - window.innerHeight); }

    function makeScene(canvas, camPos, lookAt) {
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
      renderer.setPixelRatio(DPR);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.setClearColor(0x0e241c, 1);
      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0e241c);
      var camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 50);
      camera.position.set(camPos[0], camPos[1], camPos[2]);
      camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
      var grid = new THREE.GridHelper(9, 18, 0x4d8068, 0x224536);
      grid.position.y = -0.62;
      grid.material.transparent = true;
      grid.material.opacity = 0.58;
      scene.add(grid);
      return { renderer: renderer, scene: scene, camera: camera, visible: false };
    }

    var dish = makeScene(dishCanvas, [0, 1.6, 4.2], [0, 0.4, 0]);
    var drink = makeScene(drinkCanvas, [0, 1.4, 3.8], [0, 0.4, 0]);

    function activate(slides, i) {
      for (var k = 0; k < slides.length; k++) slides[k].classList.toggle('is-active', k === i);
    }

    var state = { dish: 0, drink: 0, dishStep: 0, drinkStep: 0 };
    function update() {
      state.dish = progress(dishSec);
      state.drink = progress(drinkSec);
      state.dishStep = Math.min(dishSlides.length - 1, Math.floor(state.dish * dishSlides.length));
      state.drinkStep = Math.min(drinkSlides.length - 1, Math.round(state.drink * (drinkSlides.length - 1)));
      activate(dishSlides, state.dishStep);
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
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      [dish, drink].forEach(function (s) {
        s.renderer.setPixelRatio(DPR);
        s.renderer.setSize(window.innerWidth, window.innerHeight, false);
        s.camera.aspect = window.innerWidth / window.innerHeight;
        s.camera.updateProjectionMatrix();
      });
      update();
    }, { passive: true });

    function sample(which) {
      var s = which === 'drink' ? drink : dish;
      s.renderer.render(s.scene, s.camera);
      var gl = s.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      var px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      var r = 0, g = 0, b = 0, n = 0, bright = 0;
      for (var i = 0; i < px.length; i += 4 * 97) {
        r += px[i]; g += px[i + 1]; b += px[i + 2];
        if ((px[i] + px[i + 1] + px[i + 2]) / 3 > 150) bright++;
        n++;
      }
      return { w: w, h: h, avg: [+(r / n).toFixed(1), +(g / n).toFixed(1), +(b / n).toFixed(1)], brightPct: +(100 * bright / n).toFixed(2) };
    }
    window.__zerna3d = {
      version: V,
      state: state,
      reduce: reduce,
      update: update,
      sample: sample,
      renderers: { dish: dish.renderer, drink: drink.renderer },
      gotoDish: function (p) { window.scrollTo({ top: topFor(dishSec, p), behavior: reduce ? 'auto' : 'instant' }); update(); },
      gotoDrink: function (p) { window.scrollTo({ top: topFor(drinkSec, p), behavior: reduce ? 'auto' : 'instant' }); update(); }
    };
    update();
    sync();
    console.info('[zerna3d] ' + V + ' dpr=' + DPR + ' reduced=' + reduce);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
