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

  /* ---------- works preview windows (scroll animation only inside #works) ---------- */
  (function () {
    var section = document.getElementById('works');
    if (!section) return;
    var windows = Array.prototype.slice.call(section.querySelectorAll('.preview-window[data-anim]'));
    if (!windows.length) return;

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var active = false;
    var raf = 0;
    var lastY = -1;
    var current = 0;
    var target = 0;
    var visible = false;

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function lerp(a, b, t) { return a + (b - a) * t; }

    function isMobile() { return window.innerWidth <= 700; }

    function measure() {
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight || 1;
      var total = rect.height + vh;
      var seen = vh - rect.top;
      // 0..1 while section passes through viewport
      target = clamp(seen / total, 0, 1);
    }

    function apply(p) {
      // map 0..1 to -1..1 for symmetric motion
      var t = (p * 2) - 1;
      var mobile = isMobile();
      var amp = mobile ? 0.45 : 1; // weaker on mobile

      for (var i = 0; i < windows.length; i++) {
        var el = windows[i];
        if (el.offsetParent === null) continue; // hidden (mobile 3 of 5)
        var kind = el.getAttribute('data-anim');
        var x = 0, y = 0, r = 0, s = 1;

        if (kind === 'pcmaster') {
          // translateY from -20px to +30px
          y = lerp(-20, 30, p) * amp;
        } else if (kind === 'fitness') {
          // translateY from +15px to -25px
          y = lerp(15, -25, p) * amp;
        } else if (kind === 'zerna') {
          // rotate from -5deg to +5deg (added to base rotate)
          r = lerp(-5, 5, p) * amp;
        } else if (kind === 'store') {
          // translateX from -10px to +20px
          x = lerp(-10, 20, p) * amp;
        } else if (kind === 'healt') {
          // scale from 0.95 to 1.05
          s = lerp(0.95, 1.05, p);
          if (mobile) s = 1 + (s - 1) * 0.45;
        }

        el.style.setProperty('--px', x.toFixed(2) + 'px');
        el.style.setProperty('--py', y.toFixed(2) + 'px');
        el.style.setProperty('--pr', r.toFixed(2) + 'deg');
        el.style.setProperty('--ps', s.toFixed(3));
      }
    }

    function render() {
      raf = 0;
      current += (target - current) * 0.1; // smooth inertial easing
      if (Math.abs(target - current) < 0.0008) current = target;
      apply(current);
      if (active && Math.abs(target - current) >= 0.0008) {
        raf = window.requestAnimationFrame(render);
      }
    }

    function requestRender() {
      if (raf) return;
      raf = window.requestAnimationFrame(render);
    }

    function onScroll() {
      if (!active) return;
      var y = window.scrollY || window.pageYOffset || 0;
      if (y === lastY) return;
      lastY = y;
      measure();
      requestRender();
    }

    function reveal() {
      if (visible) return;
      visible = true;
      for (var i = 0; i < windows.length; i++) windows[i].classList.add('is-visible');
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
      for (var i = 0; i < windows.length; i++) windows[i].classList.add('is-visible');
      apply(0.5);
      return;
    }

    // Appear when section enters viewport, animate while in/near viewport.
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.target !== section) return;
          if (entry.isIntersecting) {
            reveal();
            activate();
          } else {
            deactivate();
          }
        });
      }, { rootMargin: '15% 0px 15% 0px', threshold: 0.05 });
      io.observe(section);
    } else {
      reveal();
      activate();
    }

    // Initial state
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
