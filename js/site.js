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

    function measure() {
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight || 1;
      var total = rect.height + vh;
      var seen = vh - rect.top;
      target = clamp(seen / total, 0, 1); // progress inside #works (0..1)
    }

    function apply(p) {
      var mobile = isMobile();
      var amp = mobile ? 0.5 : 1; // weaker on mobile
      var f = time; // frame counter

      for (var i = 0; i < windows.length; i++) {
        var el = windows[i];
        if (el.offsetParent === null) continue; // hidden on mobile (Store/Healt)
        var kind = el.getAttribute('data-anim');
        var x = 0, y = 0, r = 0, s = 1, o = 0.35;

        if (kind === 'pcmaster') {
          y = lerp(-20, 30, p) * amp;
          o = peak(p, 0.30, 0.45, 0.30);
        } else if (kind === 'fitness') {
          y = lerp(15, -25, p) * amp;
          o = peak(p, 0.32, 0.45, 0.32);
        } else if (kind === 'zerna') {
          r = lerp(-3, 3, p) * amp;
          o = peak(p, 0.30, 0.42, 0.30);
        } else if (kind === 'store') {
          x = lerp(-10, 20, p) * amp;
          o = peak(p, 0.30, 0.45, 0.30);
        } else if (kind === 'healt') {
          s = lerp(0.95, 1.05, p);
          if (mobile) s = 1 + (s - 1) * 0.5;
          o = peak(p, 0.30, 0.42, 0.30);
        }

        el.style.opacity = o.toFixed(3);
        el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + r.toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
      }

      // Glows: soft pulse (0.06..0.12, 4-6s) + gentle scroll parallax (0.02-0.04)
      for (var g = 0; g < glows.length; g++) {
        var glow = glows[g];
        var go = parseFloat(glow.style.getPropertyValue('--go')) || 0.08;
        var gp = parseFloat(glow.style.getPropertyValue('--gp')) || 0.03;
        var pulse = 0.06 + ((Math.sin(f * 0.02 + g * 1.1) + 1) / 2) * 0.06; // 0.06..0.12
        var gy = (p - 0.5) * 220 * gp; // subtle parallax
        glow.style.opacity = pulse.toFixed(3);
        glow.style.transform = 'translate3d(0,' + gy.toFixed(2) + 'px,0)';
      }

      // Constellations: slow rotation (0.0005 rad/frame) + scroll parallax (0.03)
      for (var c = 0; c < constellations.length; c++) {
        var con = constellations[c];
        var cp = parseFloat(con.style.getPropertyValue('--cp')) || 0.03;
        var rot = (f * 0.0005) * (180 / Math.PI); // 0.0005 rad/frame
        var cy = (p - 0.5) * 100 * cp; // parallax factor ~0.03
        con.style.transform = 'translate3d(0,' + cy.toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
      }

      // Floating dots: sinusoid motion (0.0003 rad/frame) + scroll shift (0.02)
      for (var d = 0; d < dots.length; d++) {
        var dot = dots[d];
        if (mobile && d % 2 === 1) { dot.style.display = 'none'; continue; } // mobile x0.5
        dot.style.display = '';
        var dpx = parseFloat(dot.style.getPropertyValue('--dpx')) || 1;
        var dpy = parseFloat(dot.style.getPropertyValue('--dpy')) || 1;
        var dph = parseFloat(dot.style.getPropertyValue('--dph')) || 0;
        var dx = Math.sin(f * 0.0003 * 60 * dpx + dph) * 10;
        var dy = Math.cos(f * 0.0003 * 60 * dpy + dph) * 8 + (p - 0.5) * 120 * 0.02;
        dot.style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0)';
      }
    }

    function render() {
      raf = 0;
      time += 1; // frame counter
      // lerp smoothing (do not apply target directly)
      current = lerp(current, target, 0.08);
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
      measure(); current = target; apply(0.5);
      // keep dots visible on mobile static
      for (var i = 0; i < dots.length; i++) { if (isMobile() && i % 2 === 1) dots[i].style.display = 'none'; }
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
