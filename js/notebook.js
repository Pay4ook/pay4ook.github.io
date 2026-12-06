/* Notebook section animation — scroll-driven pen & text reveal. */
(function () {
  "use strict";

  /* Wait for DOM to be ready */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  function init() {
    var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      /* Show all items visible immediately */
      var items = document.querySelectorAll(".notebook__item");
      items.forEach(function (item) {
        item.classList.add("is-written");
      });
      var pen = document.querySelector(".notebook__pen");
      if (pen) pen.style.display = "none";
      return;
    }

    var section =
      document.getElementById("notebook") ||
      document.querySelector(".notebook-section");
    if (!section) return;

    var notebook = section.querySelector(".notebook");
    if (!notebook) return;

    var items = Array.prototype.slice.call(
      section.querySelectorAll(".notebook__item")
    );
    var pen = section.querySelector(".notebook__pen");
    if (items.length === 0) return;

    var totalItems = items.length;
    var LINE_HEIGHT = 32;

    function getSectionProgress() {
      var rect = section.getBoundingClientRect();
      var viewportH = window.innerHeight;

      var startTop = rect.top - viewportH * 0.65;
      var endTop = rect.top - viewportH * 0.2;
      var range = endTop - startTop;

      if (range <= 0) return 0;
      var progress = -startTop / range;
      return Math.max(0, Math.min(1, progress));
    }

    function updateNotebook(progress) {
      var thresholdPerItem = 1 / (totalItems + 0.5);

      items.forEach(function (item, index) {
        var itemThreshold = (index + 1) * thresholdPerItem;
        var shouldWrite = progress >= itemThreshold;
        item.classList.toggle("is-written", shouldWrite);
      });

      if (pen) {
        var penY = Math.min(
          items.length * LINE_HEIGHT,
          Math.floor(progress * (items.length + 0.5) * LINE_HEIGHT)
        );

        pen.classList.toggle("is-down", progress < thresholdPerItem * 0.5);

        if (!pen.classList.contains("is-down")) {
          pen.style.top = (40 + penY - 6) + "px";
        }
      }
    }

    /* Use requestAnimationFrame for smooth updates */
    var ticking = false;

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        updateNotebook(getSectionProgress());
        ticking = false;
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    /* Initial check */
    updateNotebook(getSectionProgress());
  }
})();
