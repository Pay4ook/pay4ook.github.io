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

  /* ---------- works preview windows (animation only inside #works) ---------- */
  (function () {
    var section = document.getElementById('works');
    if (!section) return;
    var windows = Array.prototype.slice.call(section.querySelectorAll('.preview-window[data-anim]'));
    if (!windows.length) return;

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
          speed = 0.5; depthScale = 1;
          y = lerp(-18, 24, p) * amp * speed;
          x = lerp(8, -10, p) * amp * speed;
          r = lerp(-1, 1.5, p) * amp;
          o = peak(p, 0.82, 0.95, 0.82);
        } else if (kind === 'fitness') {
          speed = 0.45; depthScale = 1;
          y = lerp(16, -20, p) * amp * speed;
          x = lerp(-8, 8, p) * amp * speed;
          r = lerp(1, -1, p) * amp;
          o = peak(p, 0.82, 0.95, 0.82);
        } else if (kind === 'zerna') {
          speed = 0.5; depthScale = 1;
          y = lerp(14, -18, p) * amp * speed;
          x = lerp(-8, 10, p) * amp * speed;
          r = lerp(-1, 1, p) * amp;
          o = peak(p, 0.82, 0.95, 0.82);
        } else if (kind === 'store') {
          speed = 0.3; depthScale = 0.95;
          x = lerp(-10, 10, p) * amp * speed;
          y = lerp(10, -10, p) * amp * speed;
          o = 0;
        } else if (kind === 'healt') {
          speed = 0.3; depthScale = 0.95;
          x = lerp(10, -10, p) * amp * speed;
          y = lerp(-10, 10, p) * amp * speed;
          o = 0;
        }

        // subtle "flight" drift
        var floatY = Math.sin(f * 0.008 + i * 1.3) * 4 * amp * speed;
        var floatX = Math.cos(f * 0.006 + i * 0.9) * 3 * amp * speed;
        s = depthScale;
        if (mobile) s = 1 + (s - 1) * 0.6;

        el.style.opacity = o.toFixed(3);
        var baseX = (kind === 'fitness') ? '-50% + ' + (x + floatX).toFixed(2) + 'px' : (x + floatX).toFixed(2) + 'px';
        if (kind === 'fitness') {
          el.style.transform = 'translate3d(calc(-50% + ' + (x + floatX).toFixed(2) + 'px),' + (y + floatY).toFixed(2) + 'px,0) rotate(' + (base + r).toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
        } else {
          el.style.transform = 'translate3d(' + (x + floatX).toFixed(2) + 'px,' + (y + floatY).toFixed(2) + 'px,0) rotate(' + (base + r).toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
        }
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
(function addWorksBackground() {
  var section = document.getElementById('works');
  if (!section) {
    var sections = document.querySelectorAll('section');
    sections.forEach(function(s) {
      if (s.textContent.indexOf('Р”РµРјРѕРЅСЃС‚СЂР°С†РёРѕРЅРЅС‹Рµ') !== -1) section = s;
    });
  }
  if (!section) return;
  
  section.style.position = 'relative';
  section.style.overflow = 'hidden';
  
  var bg = document.createElement('div');
  bg.style.cssText = 'position:absolute;inset:0;z-index:0;pointer-events:none;';
  
  // 20 Р±РµР»С‹С… С‚РѕС‡РєРё
  for (var i = 0; i < 20; i++) {
    var dot = document.createElement('div');
    var x = Math.random() * 100;
    var y = Math.random() * 100;
    var size = 3 + Math.random() * 5;
    dot.style.cssText = 'position:absolute;width:' + size + 'px;height:' + size + 'px;background:#fff;border-radius:50%;left:' + x + '%;top:' + y + '%;opacity:0.8;box-shadow:0 0 8px rgba(255,255,255,0.7);';
    bg.appendChild(dot);
  }
  
  // 4 СЃРІРµС‡РµРЅРёСЏ
  var glowPositions = [[20,30],[70,60],[40,80],[85,20]];
  glowPositions.forEach(function(pos) {
    var glow = document.createElement('div');
    glow.style.cssText = 'position:absolute;width:500px;height:500px;left:' + pos[0] + '%;top:' + pos[1] + '%;background:radial-gradient(circle,rgba(255,255,255,0.2) 0%,transparent 70%);border-radius:50%;filter:blur(80px);transform:translate(-50%,-50%);';
    bg.appendChild(glow);
  });
  
  section.insertBefore(bg, section.firstChild);
})();


function injectWorksBackground() {
  // РќР°С…РѕРґРёРј СЃРµРєС†РёСЋ СЃ РїСЂРѕРµРєС‚Р°РјРё РїРѕ С‚РµРєСЃС‚Сѓ Р·Р°РіРѕР»РѕРІРєР°
  var allSections = document.querySelectorAll('section');
  var target = null;
  for (var i = 0; i < allSections.length; i++) {
    if (allSections[i].textContent.indexOf('Р”РµРјРѕРЅСЃС‚СЂР°С†РёРѕРЅРЅС‹Рµ СЂР°Р±РѕС‚С‹') !== -1) {
      target = allSections[i];
      break;
    }
  }
  if (!target) {
    console.log('РЎРµРєС†РёСЏ #works РЅРµ РЅР°Р№РґРµРЅР°');
    return;
  }
  
  // Р”РµР»Р°РµРј СЃРµРєС†РёСЋ relative С‡С‚РѕР±С‹ absolute РґРµС‚Рё РїРѕР·РёС†РёРѕРЅРёСЂРѕРІР°Р»РёСЃСЊ РІРЅСѓС‚СЂРё
  target.style.position = 'relative';
  target.style.overflow = 'hidden';
  
  // РЎРѕР·РґР°С‘Рј РєРѕРЅС‚РµР№РЅРµСЂ С„РѕРЅР°
  var bg = document.createElement('div');
  bg.setAttribute('aria-hidden', 'true');
  bg.style.cssText = 'position:absolute;inset:0;z-index:0;pointer-events:none;';
  // outline removed after debug // DEBUG: РІСЂРµРјРµРЅРЅРѕ, СѓРґР°Р»РёС‚СЊ РїРѕСЃР»Рµ РїСЂРѕРІРµСЂРєРё
  
  // 15 Р·РѕР»РѕС‚С‹С… С‚РѕС‡РµРє-Р·РІС‘Р·Рґ
  var dots = [
    [15,20,6],[35,15,5],[55,25,7],[75,40,4],[20,75,6],
    [45,50,5],[65,60,8],[85,70,4],[10,50,5],[90,45,6],
    [50,10,5],[30,90,7],[70,85,4],[5,30,6],[95,80,5]
  ];
  dots.forEach(function(d) {
    var el = document.createElement('div');
    el.style.cssText = 'position:absolute;width:'+d[2]+'px;height:'+d[2]+'px;background:#a67c52;border-radius:50%;left:'+d[0]+'%;top:'+d[1]+'%;opacity:0.75;box-shadow:0 0 12px rgba(166,124,82,0.6), 0 0 4px rgba(139,109,71,0.8);';
    el.style.animation = 'worksStarPulse ' + (3+Math.random()*4) + 's ease-in-out ' + (Math.random()*3) + 's infinite';
    bg.appendChild(el);
  });
  
  // 4 Р±РѕР»СЊС€РёС… С‚С‘РїР»С‹С… СЃРІРµС‡РµРЅРёСЏ
  var glows = [[20,30,500],[70,60,600],[40,80,400],[85,20,450]];
  glows.forEach(function(g) {
    var el = document.createElement('div');
    el.style.cssText = 'position:absolute;width:'+g[2]+'px;height:'+g[2]+'px;left:'+g[0]+'%;top:'+g[1]+'%;background:radial-gradient(circle, rgba(166,124,82,0.18) 0%, rgba(139,109,71,0.08) 40%, transparent 70%);border-radius:50%;filter:blur(80px);transform:translate(-50%,-50%);';
    bg.appendChild(el);
  });
  
  // Р’СЃС‚Р°РІР»СЏРµРј РІ РЅР°С‡Р°Р»Рѕ СЃРµРєС†РёРё
  target.insertBefore(bg, target.firstChild);
  
  // РџРѕРґРЅРёРјР°РµРј РІРµСЃСЊ СЃСѓС‰РµСЃС‚РІСѓСЋС‰РёР№ РєРѕРЅС‚РµРЅС‚ РїРѕРІРµСЂС… С„РѕРЅР°
  var children = target.children;
  for (var i = 1; i < children.length; i++) {
    children[i].style.position = 'relative';
    children[i].style.zIndex = '2';
  }
  
  console.log('Р¤РѕРЅ РґРѕР±Р°РІР»РµРЅ РІ СЃРµРєС†РёСЋ:', target.id || target.className);
}

// Р’С‹Р·С‹РІР°РµРј РїРѕСЃР»Рµ Р·Р°РіСЂСѓР·РєРё DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectWorksBackground);
} else {
  injectWorksBackground();
}

})();
