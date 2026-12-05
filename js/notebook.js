/* Notebook section animation — scroll-driven pen & text reveal. */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  var notebook = document.querySelector(".notebook");
  if (!notebook) return;

  var items = Array.prototype.slice.call(
    notebook.querySelectorAll(".notebook__item")
  );
  var pen = notebook.querySelector(".notebook__pen");
  if (items.length === 0) return;

  /* Each item spans one "line" on the notepad.
     We track scroll progress through the section and reveal items sequentially. */

  var section = document.getElementById("notebook");
  if (!section) return;

  var totalItems = items.length;

  /* Measure line height from CSS — matches 32px in styles. */
  var LINE_HEIGHT = 32;

  function getSectionProgress() {
    var rect = section.getBoundingClientRect();
    var viewportH = window.innerHeight;

    /* The section becomes "active" when it enters the viewport.
       We track progress from 0 (top enters) to 1 (middle reached). */
    var startTop = rect.top - viewportH * 0.65;
    var endTop = rect.top - viewportH * 0.2;
    var range = endTop - startTop;

    if (range <= 0) return 0;
    var progress = -startTop / range;
    return Math.max(0, Math.min(1, progress));
  }

  function updateNotebook(progress) {
    /* Distribute progress across items evenly.
       Each item writes when progress reaches its threshold. */
    var thresholdPerItem = 1 / (totalItems + 0.5);

    items.forEach(function (item, index) {
      var itemThreshold = (index + 1) * thresholdPerItem;
      var shouldWrite = progress >= itemThreshold;
      item.classList.toggle("is-written", shouldWrite);
    });

    /* Move pen along the text lines. */
    if (pen) {
      var notebookRect = notebook.getBoundingClientRect();
      var penY = Math.min(
        items.length * LINE_HEIGHT,
        Math.floor(progress * (items.length + 0.5) * LINE_HEIGHT)
      );

      /* Show pen only when there's something to write. */
      pen.classList.toggle("is-down", progress < thresholdPerItem * 0.5);

      if (!pen.classList.contains("is-down")) {
        pen.style.top = (40 + penY - 6) + "px";
      }
    }
  }

  /* Use requestAnimationFrame for smooth updates. */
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

  /* Initial check. */
  updateNotebook(getSectionProgress());
})();
