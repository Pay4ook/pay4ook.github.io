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

  /* ---------- footer year ---------- */

  Array.prototype.forEach.call(
    document.querySelectorAll("[data-year]"),
    function (node) { node.textContent = String(new Date().getFullYear()); }
  );
})();
