/* Shared interactions for the RU/EN home pages. */
(function () {
  "use strict";

  var LANG_KEY = "pay4ook-lang";
  var docEl = document.documentElement;

  /* ---------- language choice ---------- */

  var savedLanguage = null;
  try { savedLanguage = localStorage.getItem(LANG_KEY); } catch (error) {}

  function rememberLanguage() {
    try {
      localStorage.setItem(LANG_KEY, this.getAttribute("data-lang"));
    } catch (error) {}
  }

  Array.prototype.forEach.call(
    document.querySelectorAll("[data-lang]"),
    function (link) {
      link.addEventListener("click", rememberLanguage);
    }
  );

  /* A suggestion only: never redirects and never overrides a saved choice. */
  var langHint = document.getElementById("langHint");
  if (langHint && !savedLanguage) {
    var prefer = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    var other = langHint.getAttribute("data-other-lang");
    if (other && prefer.toLowerCase().indexOf(other) === 0) {
      langHint.hidden = false;
    }
  }

  /* ---------- mobile menu (native details) ---------- */

  var mobileNav = document.querySelector(".mobile-nav");
  if (mobileNav) {
    Array.prototype.forEach.call(
      mobileNav.querySelectorAll("a"),
      function (link) {
        link.addEventListener("click", function () {
          mobileNav.open = false;
        });
      }
    );

    document.addEventListener("click", function (event) {
      if (mobileNav.open && !mobileNav.contains(event.target)) {
        mobileNav.open = false;
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mobileNav.open) {
        mobileNav.open = false;
        var summary = mobileNav.querySelector("summary");
        if (summary) summary.focus();
      }
    });
  }

  /* ---------- active section in navigation ---------- */

  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".nav-link[href^='#'], .mobile-panel a[href^='#']")
  );
  var sectionMap = {};
  navLinks.forEach(function (link) {
    var id = link.getAttribute("href").slice(1);
    if (!id) return;
    if (!sectionMap[id]) sectionMap[id] = [];
    sectionMap[id].push(link);
  });

  var sections = Object.keys(sectionMap)
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if (sections.length) {
    var ticking = false;

    function updateActive() {
      ticking = false;
      var marker = window.scrollY + 140;
      var current = null;
      sections.forEach(function (section) {
        if (section.offsetTop <= marker) current = section.id;
      });
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
        current = sections[sections.length - 1].id;
      }
      navLinks.forEach(function (link) {
        var isCurrent = link.getAttribute("href") === "#" + current;
        if (isCurrent) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActive);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    updateActive();
  }

  /* ---------- reveal on scroll (content stays visible without JS) ---------- */

  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (revealItems.length) {
    if ("IntersectionObserver" in window) {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
      );
      revealItems.forEach(function (item) { revealObserver.observe(item); });
    } else {
      revealItems.forEach(function (item) { item.classList.add("is-in"); });
    }
  }

  /* ---------- draft brief copy ---------- */

  var copyBtn = document.getElementById("copyBrief");
  var briefSource = document.getElementById("briefSource");
  var briefStatus = document.getElementById("briefStatus");
  var briefFallback = document.getElementById("briefFallback");

  if (copyBtn && briefSource && briefStatus) {
    var copiedText = copyBtn.getAttribute("data-copied") || "Copied";
    var failedText = copyBtn.getAttribute("data-failed") || "Could not copy";

    var showFallback = function () {
      if (briefFallback) briefFallback.hidden = false;
      briefSource.focus();
      try {
        briefSource.select();
      } catch (error) {}
    };

    var confirm = function (ok) {
      briefStatus.classList.toggle("is-error", !ok);
      briefStatus.textContent = ok ? copiedText : failedText;
    };

    copyBtn.addEventListener("click", function () {
      var text = briefSource.value;

      var legacyCopy = function () {
        showFallback();
        try {
          return document.execCommand("copy");
        } catch (error) {
          return false;
        }
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () { confirm(true); },
          function () { confirm(legacyCopy()); }
        );
      } else {
        confirm(legacyCopy());
      }
    });
  }

  /* ---------- works preview windows + decor (animation only inside #works) ---------- */
  (function () {
    var section = document.getElementById('works');
    if (!section) return;
    var windows = Array.prototype.slice.call(section.querySelectorAll('.preview-window[data-anim]'));
    var glows = Array.prototype.slice.call(section.querySelectorAll('.works-glow'));
    var constellations = Array.prototype.slice.call(section.querySelectorAll('.works-constellation'));
    var dots = Array.prototype.slice.call(section.querySelectorAll('.works-dot'));
    if (!windows.length && !glows.length && !constellations.length && !dots.length) return;

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var active = false;
    var raf = 0;
    var current = 0;      // lerped scroll progress
    var target = 0;       // raw scroll progress 0..1
    var time = 0;

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function lerp(a, b, t) { return a + (b - a) * t; }
    // peak in the middle of scroll progress (0 -> 1 -> 0)
    function peak(p, a, mid, b) { return p < 0.5 ? lerp(a, mid, p * 2) : lerp(mid, b, (p - 0.5) * 2); }
    function isMobile() { return window.innerWidth < 768; }

    function baseRotate(el) {
      var v = el.style.getPropertyValue('--base-rotate');
      if (!v) return 0;
      var n = parseFloat(v);
      return isNaN(n) ? 0 : n;
    }
    // cache base rotations
    for (var bi = 0; bi < windows.length; bi++) {
      windows[bi]._baseRot = baseRotate(windows[bi]);
    }

    function measure() {
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight || 1;
      var total = rect.height + vh;
      var seen = vh - rect.top;
      target = clamp(seen / total, 0, 1); // progress inside #works (0..1)
    }

    function apply(p) {
      var mobile = isMobile();
      var amp = mobile ? 0.45 : 1; // weaker on mobile
      var f = time; // frame counter

      for (var i = 0; i < windows.length; i++) {
        var el = windows[i];
        if (el.offsetParent === null) continue; // hidden on mobile (Store/Healt)
        var kind = el.getAttribute('data-anim');
        var x = 0, y = 0, r = 0, s = 1, o = 0.6;
        var depthScale = 1;
        var speed = 1; // parallax speed factor
        var base = el._baseRot || 0;

        if (kind === 'pcmaster') {
          // near: scale 1.1, blur 0, opacity 0.6, speed x1.0
          speed = 1.0; depthScale = 1.1;
          y = lerp(-70, 90, p) * amp * speed;
          x = lerp(10, -30, p) * amp * speed;
          r = lerp(-1.5, 2.5, p) * amp;
          o = peak(p, 0.52, 0.66, 0.52);
        } else if (kind === 'fitness') {
          // mid (IRONFORGE): scale 0.95, blur 1.5px, opacity 0.45, speed x0.6
          speed = 0.6; depthScale = 0.95;
          y = lerp(60, -80, p) * amp * speed;
          x = lerp(-15, 20, p) * amp * speed;
          r = lerp(2, -2.5, p) * amp;
          o = peak(p, 0.38, 0.5, 0.38);
        } else if (kind === 'zerna') {
          // near: scale 1.1, blur 0, opacity 0.6, speed x1.0
          speed = 1.0; depthScale = 1.1;
          y = lerp(50, -70, p) * amp * speed;
          x = lerp(-20, 25, p) * amp * speed;
          r = lerp(2, -3, p) * amp;
          o = peak(p, 0.52, 0.66, 0.52);
        } else if (kind === 'store') {
          // mid: scale 0.95, blur 1.5px, opacity 0.45, speed x0.6
          speed = 0.6; depthScale = 0.95;
          x = lerp(-35, 55, p) * amp * speed;
          y = lerp(30, -40, p) * amp * speed;
          r = lerp(-2, 2, p) * amp;
          o = peak(p, 0.38, 0.5, 0.38);
        } else if (kind === 'healt') {
          // far: scale 0.8, blur 3px, opacity 0.3, speed x0.35
          speed = 0.35; depthScale = 0.8;
          x = lerp(25, -35, p) * amp * speed;
          y = lerp(-20, 35, p) * amp * speed;
          r = lerp(1.5, -1.5, p) * amp;
          o = peak(p, 0.24, 0.34, 0.24);
        }

        // subtle "flight" drift
        var floatY = Math.sin(f * 0.008 + i * 1.3) * 4 * amp * speed;
        var floatX = Math.cos(f * 0.006 + i * 0.9) * 3 * amp * speed;
        s = depthScale;
        if (mobile) s = 1 + (s - 1) * 0.6;

        el.style.opacity = o.toFixed(3);
        el.style.transform = 'translate3d(' + (x + floatX).toFixed(2) + 'px,' + (y + floatY).toFixed(2) + 'px,0) rotate(' + (base + r).toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
      }

      // Glows: pulse 0.08..0.16 (5-8s) + sine drift + scroll parallax (0.02-0.06)
      for (var g = 0; g < glows.length; g++) {
        var glow = glows[g];
        if (mobile && g % 2 === 1) { glow.style.display = 'none'; continue; } // mobile x0.4 feel
        glow.style.display = '';
        var gp = parseFloat(glow.style.getPropertyValue('--gp')) || 0.03;
        var pulse = 0.08 + ((Math.sin(f * 0.012 + g * 1.1) + 1) / 2) * 0.08; // 0.08..0.16
        var driftX = Math.sin(f * 0.006 + g * 0.9) * 18;
        var driftY = Math.cos(f * 0.005 + g * 1.3) * 14;
        var gy = (p - 0.5) * 260 * gp; // scroll parallax (0.02-0.06 via --gp)
        glow.style.opacity = pulse.toFixed(3);
        glow.style.transform = 'translate3d(' + driftX.toFixed(2) + 'px,' + (gy + driftY).toFixed(2) + 'px,0)';
      }

      // Constellations: slow rotation (0.0008 rad/frame) + scroll parallax 0.04
      for (var c = 0; c < constellations.length; c++) {
        var con = constellations[c];
        var cp = parseFloat(con.style.getPropertyValue('--cp')) || 0.04;
        var rot = (f * 0.0008) * (180 / Math.PI); // 0.0008 rad/frame
        var cy = (p - 0.5) * 100 * cp; // parallax
        con.style.transform = 'translate3d(0,' + cy.toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
      }

      // Floating particles: sinusoid X/Y (0.0003-0.0008 rad/frame) + scroll shift 0.03
      for (var d = 0; d < dots.length; d++) {
        var dot = dots[d];
        if (mobile && dot.classList.contains('works-hide-mobile')) { dot.style.display = 'none'; continue; }
        if (mobile && d % 3 === 0) { dot.style.display = 'none'; continue; } // extra thinning to ~x0.4
        dot.style.display = '';
        var dpx = parseFloat(dot.style.getPropertyValue('--dpx')) || 1;
        var dpy = parseFloat(dot.style.getPropertyValue('--dpy')) || 1;
        var dph = parseFloat(dot.style.getPropertyValue('--dph')) || 0;
        var speed = 0.0003 + (Math.min(dpx + dpy, 3) / 3) * 0.0005; // 0.0003..0.0008
        var dx = Math.sin(f * speed * dpx + dph) * 12;
        var dy = Math.cos(f * speed * dpy + dph * 1.3) * 10 + (p - 0.5) * 100 * 0.03;
        dot.style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0)';
      }

      // Trajectories: draw on scroll (stroke-dashoffset 100% -> 0%)
      var paths = section.querySelectorAll('.works-path');
      for (var pi = 0; pi < paths.length; pi++) {
        var path = paths[pi];
        if (!path._len) path._len = path.getTotalLength ? path.getTotalLength() : 1000;
        var len = path._len;
        var offset = len * (1 - clamp((p - 0.05) / 0.9, 0, 1));
        path.style.strokeDasharray = len.toFixed(1);
        path.style.strokeDashoffset = offset.toFixed(1);
      }
    }

    function render() {
      raf = 0;
      time += 1; // frame counter
      // lerp smoothing (do not apply target directly)
      current = lerp(current, target, 0.1);
      if (Math.abs(target - current) < 0.0008) current = target;
      apply(current);
      if (active) {
        raf = window.requestAnimationFrame(render);
      }
    }

    function requestRender() {
      if (raf) return;
      raf = window.requestAnimationFrame(render);
    }

    function onScroll() {
      if (!active) return;
      measure();
      requestRender();
    }

    function activate() {
      if (active) return;
      active = true;
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      measure();
      requestRender();
    }

    function deactivate() {
      if (!active) return;
      active = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    }

    if (reduce) {
      // static composition, no animation
      measure(); current = target; time = 0; apply(0.5);
      // show trajectories fully
      var rpaths = section.querySelectorAll('.works-path');
      for (var rp = 0; rp < rpaths.length; rp++) {
        var rpEl = rpaths[rp];
        if (!rpEl._len) rpEl._len = rpEl.getTotalLength ? rpEl.getTotalLength() : 1000;
        rpEl.style.strokeDasharray = rpEl._len.toFixed(1);
        rpEl.style.strokeDashoffset = '0';
      }
      return;
    }

    // Animate only while #works is in viewport.
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.target !== section) return;
          if (entry.isIntersecting) activate();
          else deactivate();
        });
      }, { rootMargin: '10% 0px 10% 0px', threshold: 0 });
      io.observe(section);
    } else {
      activate();
    }

    // Initial placement
    measure();
    current = target;
    apply(current);
  })();

  /* ---------- footer year ---------- */

  Array.prototype.forEach.call(
    document.querySelectorAll("[data-year]"),
    function (node) { node.textContent = String(new Date().getFullYear()); }
  );
})();
