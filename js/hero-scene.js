/* Original Three.js scene: layers of a website assembling from sketch to launch. */
(function () {
  "use strict";

  var stage = document.getElementById("sceneStage");
  var card = document.getElementById("sceneCard");
  var canvas = document.getElementById("heroScene");
  var statusEl = document.getElementById("sceneStatus");
  var buildBtn = document.querySelector("[data-scene-build]");
  var resetBtn = document.querySelector("[data-scene-reset]");
  var stageItems = Array.prototype.slice.call(
    document.querySelectorAll("#sceneStages li")
  );

  if (!stage || !card || !canvas) return;

  var copy = card.dataset;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var THREE = window.THREE;
  var renderer = null;
  var scene = null;
  var camera = null;
  var root = null;
  var layers = [];
  var disposed = false;
  var visible = true;
  var rafId = 0;
  var needsRender = true;
  var anim = null;
  var mode = "spread";

  var baseRotX = -0.2;
  var baseRotY = 0.5;

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function setStages(activeIndex, done) {
    stageItems.forEach(function (item, index) {
      item.classList.toggle("is-active", index === activeIndex);
      item.classList.toggle(
        "is-done",
        done ? true : index < activeIndex
      );
    });
  }

  function syncButtons() {
    if (buildBtn) buildBtn.disabled = mode === "built" || mode === "building";
    if (resetBtn) resetBtn.disabled = mode === "spread" || mode === "resetting";
  }

  function fallback(reason) {
    card.classList.remove("is-live");
    card.classList.add("is-fallback");
    setStatus(copy.statusFallback || "3D unavailable");
    if (buildBtn) buildBtn.disabled = true;
    if (resetBtn) resetBtn.disabled = true;
    if (reason && window.console) console.warn("Hero scene:", reason);
  }

  function isWebGLAvailable() {
    try {
      var probe = document.createElement("canvas");
      return !!(
        window.WebGLRenderingContext &&
        (probe.getContext("webgl") || probe.getContext("experimental-webgl"))
      );
    } catch (error) {
      return false;
    }
  }

  if (!THREE || !isWebGLAvailable()) {
    fallback(!THREE ? "three.js not loaded" : "WebGL not available");
    return;
  }

  /* ---------- geometry helpers ---------- */

  function lineRect(w, h, color, opacity) {
    var hw = w / 2;
    var hh = h / 2;
    var points = [
      new THREE.Vector3(-hw, -hh, 0),
      new THREE.Vector3(hw, -hh, 0),
      new THREE.Vector3(hw, hh, 0),
      new THREE.Vector3(-hw, hh, 0),
    ];
    var geometry = new THREE.BufferGeometry().setFromPoints(points);
    var material = new THREE.LineBasicMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
    });
    return new THREE.LineLoop(geometry, material);
  }

  function panel(w, h, color, opacity) {
    var geometry = new THREE.PlaneGeometry(w, h);
    var material = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    return new THREE.Mesh(geometry, material);
  }

  function addRect(parent, w, h, x, y, color, opacity) {
    var mesh = panel(w, h, color, opacity);
    mesh.position.set(x, y, 0);
    parent.add(mesh);
    return mesh;
  }

  /* ---------- layer contents ---------- */

  var W = 3.15;
  var H = 2.06;

  function makeBase() {
    var group = new THREE.Group();
    var board = new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.16, H + 0.16, 0.07),
      new THREE.MeshStandardMaterial({
        color: 0xfbfaf6,
        roughness: 0.92,
        metalness: 0.02,
      })
    );
    board.position.z = -0.04;
    group.add(board);

    var edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(board.geometry),
      new THREE.LineBasicMaterial({
        color: 0xb9bcc4,
        transparent: true,
        opacity: 0.7,
      })
    );
    edges.position.copy(board.position);
    group.add(edges);
    return group;
  }

  function makeIdea() {
    var group = new THREE.Group();
    group.add(lineRect(W - 0.14, H - 0.14, 0x2d4ab8, 0.45));
    group.add(lineRect(W - 0.5, H - 0.5, 0x2d4ab8, 0.16));

    var dots = [];
    var spots = [
      [-1.08, 0.62], [-0.72, 0.38], [-0.2, 0.72], [0.42, 0.5],
      [0.98, 0.68], [1.12, 0.06], [0.56, -0.24], [-0.08, -0.12],
      [-0.64, -0.46], [0.24, -0.68], [0.86, -0.54], [-1.16, -0.3],
    ];
    spots.forEach(function (spot) {
      dots.push(new THREE.Vector3(spot[0], spot[1], 0.01));
    });
    var dotGeometry = new THREE.BufferGeometry().setFromPoints(dots);
    var dotMaterial = new THREE.PointsMaterial({
      color: 0x2d4ab8,
      size: 0.055,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    group.add(new THREE.Points(dotGeometry, dotMaterial));
    return group;
  }

  function makeStructure() {
    var group = new THREE.Group();
    group.add(lineRect(W - 0.14, H - 0.14, 0x7c818a, 0.4));

    var coords = [];
    var i;
    for (i = 1; i < 5; i += 1) {
      var x = -(W - 0.14) / 2 + ((W - 0.14) / 5) * i;
      coords.push(x, -(H - 0.14) / 2, 0, x, (H - 0.14) / 2, 0);
    }
    for (i = 1; i < 4; i += 1) {
      var y = -(H - 0.14) / 2 + ((H - 0.14) / 4) * i;
      coords.push(-(W - 0.14) / 2, y, 0, (W - 0.14) / 2, y, 0);
    }
    var gridGeometry = new THREE.BufferGeometry();
    gridGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(coords, 3)
    );
    group.add(
      new THREE.LineSegments(
        gridGeometry,
        new THREE.LineBasicMaterial({
          color: 0x7c818a,
          transparent: true,
          opacity: 0.42,
        })
      )
    );

    addRect(group, 1.02, 0.56, -0.86, 0.44, 0x2d4ab8, 0.1);
    addRect(group, 1.02, 0.34, -0.86, -0.16, 0x1c1e21, 0.08);
    addRect(group, 0.62, 0.92, 0.74, 0.16, 0x2d4ab8, 0.08);
    return group;
  }

  function makeInterface() {
    var group = new THREE.Group();
    addRect(group, W - 0.24, 0.2, 0, 0.83, 0x1c1e21, 0.72);
    addRect(group, 0.18, 0.2, -1.32, 0.83, 0x2d4ab8, 0.9);
    addRect(group, 1.22, 1.02, -0.82, 0.04, 0x2d4ab8, 0.16);

    addRect(group, 1.12, 0.075, 0.68, 0.33, 0x1c1e21, 0.36);
    addRect(group, 0.92, 0.075, 0.58, 0.17, 0x1c1e21, 0.24);
    addRect(group, 1.12, 0.055, 0.68, 0.01, 0x1c1e21, 0.16);
    addRect(group, 0.78, 0.055, 0.51, -0.13, 0x1c1e21, 0.16);
    addRect(group, 0.58, 0.18, 0.41, -0.42, 0x2d4ab8, 0.88);
    addRect(group, W - 0.24, 0.015, 0, -0.88, 0x1c1e21, 0.14);
    return group;
  }

  function makeLaunch() {
    var group = new THREE.Group();
    var t = 0.035;
    addRect(group, W - 0.08, t, 0, (H - 0.08) / 2, 0x2d4ab8, 1);
    addRect(group, W - 0.08, t, 0, -(H - 0.08) / 2, 0x2d4ab8, 1);
    addRect(group, t, H - 0.08, (W - 0.08) / 2, 0, 0x2d4ab8, 1);
    addRect(group, t, H - 0.08, -(W - 0.08) / 2, 0, 0x2d4ab8, 1);

    var badge = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 32),
      new THREE.MeshBasicMaterial({
        color: 0x2d4ab8,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide,
      })
    );
    badge.position.set(1.38, -0.86, 0.01);
    group.add(badge);

    var check = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(1.31, -0.87, 0.02),
        new THREE.Vector3(1.36, -0.92, 0.02),
        new THREE.Vector3(1.45, -0.79, 0.02),
      ]),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 })
    );
    group.add(check);
    return group;
  }

  /* ---------- scene ---------- */

  function buildScene() {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0.1, 7.4);

    root = new THREE.Group();
    root.rotation.set(baseRotX, baseRotY, 0);
    scene.add(root);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xb6b9c2, 1.05));
    var key = new THREE.DirectionalLight(0xffffff, 0.85);
    key.position.set(3.4, 4.2, 5);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0x6f84d8, 0.28);
    fill.position.set(-4, -2.6, 3.4);
    scene.add(fill);

    var makers = [makeBase, makeIdea, makeStructure, makeInterface, makeLaunch];
    makers.forEach(function (maker, index) {
      var group = maker();
      var home = new THREE.Vector3(0, 0, (index - 2) * 0.13);
      var spread = new THREE.Vector3(
        0,
        (index - 2) * 0.4,
        (index - 2) * 0.045
      );
      group.userData.home = home;
      group.userData.spread = spread;
      group.userData.homeRot = 0;
      group.userData.spreadRot = (index - 2) * 0.018;
      group.position.copy(spread);
      group.rotation.z = group.userData.spreadRot;
      root.add(group);
      layers.push(group);
    });

    card.classList.add("is-live");
    card.classList.remove("is-fallback");
    resize();
    setMode(reduceMotion ? "built" : "spread", true);
    window.__heroScene = {
      renderer: renderer,
      scene: scene,
      camera: camera,
      root: root,
      layers: layers,
      render: render,
      requestRender: requestRender,
    };
  }

  function setMode(next, instant) {
    mode = next;
    if (next === "built") {
      layers.forEach(function (layer) {
        layer.position.copy(layer.userData.home);
        layer.rotation.z = layer.userData.homeRot;
      });
      setStages(3, true);
      setStatus(copy.statusDone || "");
      syncButtons();
      requestRender();
      return;
    }
    if (next === "spread") {
      layers.forEach(function (layer) {
        layer.position.copy(layer.userData.spread);
        layer.rotation.z = layer.userData.spreadRot;
      });
      setStages(-1, false);
      setStatus(copy.statusSpread || "");
      syncButtons();
      requestRender();
      return;
    }
    if (instant) {
      setMode(next === "building" ? "built" : "spread", true);
    }
  }

  function startTween(target, duration, onDone) {
    var from = layers.map(function (layer) {
      return {
        position: layer.position.clone(),
        rotation: layer.rotation.z,
      };
    });
    anim = {
      started: performance.now(),
      duration: duration,
      from: from,
      target: target,
      done: onDone,
    };
    requestRender();
  }

  function assemble() {
    if (mode === "building" || mode === "built") return;
    mode = "building";
    syncButtons();
    setStatus(copy.statusBuilding || "");
    setStages(0, false);
    if (reduceMotion) {
      setMode("built", true);
      return;
    }
    startTween("home", 1500, function () {
      setMode("built", true);
    });
  }

  function disassemble() {
    if (mode === "spread" || mode === "resetting") return;
    mode = "resetting";
    syncButtons();
    setStatus(copy.statusReset || "");
    setStages(0, false);
    if (reduceMotion) {
      setMode("spread", true);
      return;
    }
    startTween("spread", 850, function () {
      setMode("spread", true);
    });
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function updateAnimation(now) {
    if (!anim) return false;
    var elapsed = now - anim.started;
    var total = anim.duration;
    var finished = true;

    layers.forEach(function (layer, index) {
      var delay = anim.target === "home" ? index * 92 : (layers.length - 1 - index) * 55;
      var local = Math.max(0, Math.min(1, (elapsed - delay) / (total - 420)));
      var k = easeOutCubic(local);
      if (local < 1) finished = false;
      var targetPos = layer.userData[anim.target];
      var targetRot = anim.target === "home" ? layer.userData.homeRot : layer.userData.spreadRot;
      layer.position.lerpVectors(anim.from[index].position, targetPos, k);
      layer.rotation.z = anim.from[index].rotation + (targetRot - anim.from[index].rotation) * k;
    });

    if (anim.target === "home") {
      var step = Math.min(3, Math.floor(elapsed / 380));
      setStages(step, elapsed >= total - 60);
    }

    if (finished || elapsed >= total) {
      var done = anim.done;
      anim = null;
      if (done) done();
      return true;
    }
    return true;
  }

  function render() {
    if (!renderer || !scene || !camera || disposed) return;
    try {
      renderer.render(scene, camera);
    } catch (error) {
      fallback(error && error.message ? error.message : "render failed");
    }
  }

  function requestRender() {
    needsRender = true;
    if (rafId || !renderer) return;
    rafId = requestAnimationFrame(tick);
  }

  function tick(now) {
    rafId = 0;
    if (disposed) return;
    if (!visible || document.hidden) return;

    var animating = updateAnimation(now);
    if (animating || needsRender) {
      needsRender = false;
      render();
    }
    if (animating) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function resize() {
    if (!renderer || !camera) return;
    var rect = stage.getBoundingClientRect();
    var width = Math.max(1, Math.round(rect.width));
    var height = Math.max(1, Math.round(rect.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    requestRender();
  }

  /* ---------- interaction ---------- */

  var drag = null;

  function onPointerDown(event) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      rotX: baseRotX,
      rotY: baseRotY,
    };
    stage.classList.add("is-dragging");
    if (stage.setPointerCapture) {
      try { stage.setPointerCapture(event.pointerId); } catch (error) {}
    }
    event.preventDefault();
  }

  function onPointerMove(event) {
    if (!drag || drag.id !== event.pointerId) return;
    var dx = event.clientX - drag.x;
    var dy = event.clientY - drag.y;
    baseRotY = drag.rotY + dx * 0.007;
    baseRotX = Math.max(-0.75, Math.min(0.38, drag.rotX + dy * 0.005));
    if (root) root.rotation.set(baseRotX, baseRotY, 0);
    requestRender();
  }

  function endDrag(event) {
    if (!drag || (event && drag.id !== event.pointerId)) return;
    drag = null;
    stage.classList.remove("is-dragging");
  }

  function onKeyDown(event) {
    var handled = true;
    if (event.key === "ArrowLeft") {
      baseRotY -= 0.12;
    } else if (event.key === "ArrowRight") {
      baseRotY += 0.12;
    } else if (event.key === "ArrowUp") {
      baseRotX = Math.max(-0.75, baseRotX - 0.08);
    } else if (event.key === "ArrowDown") {
      baseRotX = Math.min(0.38, baseRotX + 0.08);
    } else if (event.key === "Enter" || event.key === " ") {
      if (mode === "spread" || mode === "resetting") assemble();
      else disassemble();
    } else if (event.key === "Home") {
      baseRotX = -0.2;
      baseRotY = 0.5;
    } else {
      handled = false;
    }
    if (!handled) return;
    event.preventDefault();
    if (root) root.rotation.set(baseRotX, baseRotY, 0);
    requestRender();
  }

  function onVisibilityChange() {
    if (!document.hidden) requestRender();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (observer) observer.disconnect();
    if (resizeObserver) resizeObserver.disconnect();
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pagehide", dispose);
    if (stage) {
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", endDrag);
      stage.removeEventListener("pointercancel", endDrag);
      stage.removeEventListener("keydown", onKeyDown);
    }
    if (scene) {
      scene.traverse(function (object) {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(function (material) { material.dispose(); });
          } else {
            object.material.dispose();
          }
        }
      });
    }
    if (renderer) {
      renderer.dispose();
      renderer.forceContextLoss();
    }
  }

  /* ---------- boot ---------- */

  try {
    buildScene();
  } catch (error) {
    fallback(error && error.message ? error.message : "renderer failed");
    return;
  }

  syncButtons();
  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("lostpointercapture", endDrag);
  stage.addEventListener("keydown", onKeyDown);
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("pagehide", dispose);

  var resizeObserver = null;
  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(function () {
      resize();
    });
    resizeObserver.observe(stage);
  } else {
    window.addEventListener("resize", resize);
  }

  var observer = null;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible = entry.isIntersecting;
          if (visible) requestRender();
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(stage);
  }

  if (buildBtn) buildBtn.addEventListener("click", assemble);
  if (resetBtn) resetBtn.addEventListener("click", disassemble);

  canvas.addEventListener("webglcontextlost", function (event) {
    event.preventDefault();
    fallback("webgl context lost");
  });

  if (!reduceMotion && "IntersectionObserver" in window) {
    var auto = new IntersectionObserver(
      function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          auto.disconnect();
          window.setTimeout(function () {
            if (mode === "spread") assemble();
          }, 420);
        }
      },
      { threshold: 0.45 }
    );
    auto.observe(stage);
  }

  requestRender();
})();
