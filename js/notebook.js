/* Notebook scroll-driven letter-by-letter writing animation. */
(function () {
  "use strict";

  /* ---- helpers ---- */
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    document.querySelectorAll(".notebook__item").forEach(function (el) {
      el.classList.add("is-written");
    });
    var penR = document.querySelector(".notebook__pen");
    if (penR) penR.style.display = "none";
    return;
  }

  /* ---- data ---- */
  var section, notebook, pen;
  var ticking = false;
  var lastProgress = -1;
  var itemSpans = []; // array of { textSpan, spans: [{ch, span}, ...], charCount }
  var totalVisibleChars = 0;

  function buildItems() {
    var raw = document.querySelectorAll(".notebook__item");
    itemSpans = [];
    totalVisibleChars = 0;

    raw.forEach(function (li) {
      var textSpan = li.querySelector(".notebook__item-text");
      if (!textSpan) return;

      var text = textSpan.textContent || "";
      var spans = [];
      for (var c = 0; c < text.length; c++) {
        if (text[c] === " ") {
          spans.push({ ch: text[c], span: null });
        } else {
          var s = document.createElement("span");
          s.textContent = text[c];
          s.style.display = "inline";
          spans.push({ ch: text[c], span: s });
        }
      }
      /* Inject spans, keep spaces as text nodes */
      textSpan.textContent = "";
      for (var i = 0; i < spans.length; i++) {
        if (spans[i].span) textSpan.appendChild(spans[i].span);
        else textSpan.appendChild(document.createTextNode(spans[i].ch));
      }

      var charCount = spans.filter(function (p) { return p.span !== null; }).length;
      itemSpans.push({ textSpan: textSpan, spans: spans, charCount: charCount });
      totalVisibleChars += charCount;
    });
  }

  function getSectionProgress() {
    var rect = section.getBoundingClientRect();
    var vh = window.innerHeight;
    var startTop = rect.top;
    var endTop = rect.bottom - vh;
    var range = endTop - startTop;
    if (range <= 0) {
      return Math.max(0, Math.min(1, -rect.top / (vh * 0.3)));
    }
    return Math.max(0, Math.min(1, -startTop / range));
  }

  function update() {
    var progress = getSectionProgress();
    if (Math.abs(progress - lastProgress) < 0.0005 && lastProgress >= 0) {
      ticking = false;
      return;
    }
    lastProgress = progress;

    /* Calculate visible char index */
    var charIndex = Math.min(totalVisibleChars - 1, Math.floor(progress * totalVisibleChars));

    /* Update items */
    var acc = 0;
    for (var i = 0; i < itemSpans.length; i++) {
      var item = itemSpans[i];
      var li = item.textSpan.parentElement;

      if (progress >= (i + 1) / itemSpans.length) {
        li.classList.add("is-written");
      } else {
        li.classList.remove("is-written");
      }

      /* Update this item's characters */
      var itemStart = acc;
      var itemEnd = acc + item.charCount;
      if (charIndex >= itemStart && charIndex < itemEnd) {
        /* This item is being written */
        var localIndex = charIndex - itemStart;
        var spans = item.spans;
        for (var j = 0; j < spans.length; j++) {
          if (!spans[j].span) continue;
          if (j < localIndex) {
            spans[j].span.style.color = "#1c1e21";
            spans[j].span.style.opacity = "1";
          } else if (j === localIndex) {
            var frac = progress * totalVisibleChars - charIndex;
            spans[j].span.style.color = "#1c1e21";
            spans[j].span.style.opacity = frac.toFixed(3);
          } else {
            spans[j].span.style.color = "transparent";
            spans[j].span.style.opacity = "";
          }
        }

        /* Position pen */
        if (pen) {
          var penTarget;
          if (localIndex > 0 && spans[localIndex - 1] && spans[localIndex - 1].span) {
            penTarget = spans[localIndex - 1].span;
          } else if (spans[0] && spans[0].span) {
            penTarget = spans[0].span;
          } else {
            penTarget = item.textSpan;
          }

          var rect = penTarget.getBoundingClientRect();
          var textRect = item.textSpan.getBoundingClientRect();
          if (rect.width > 0 && textRect.width > 0) {
            var left = rect.left - textRect.left + rect.width;
            var top = rect.top - textRect.top;
            var rot = Math.sin(Date.now() * 0.004) * 1.5;
            pen.style.transform = "translate(" + left.toFixed(1) + "px, " + top.toFixed(1) + "px) rotate(" + rot + "deg)";
            pen.style.opacity = "1";
          }
        }
      } else if (charIndex >= itemEnd) {
        /* Item fully written */
        for (var k = 0; k < item.spans.length; k++) {
          if (item.spans[k].span) {
            item.spans[k].span.style.color = "#1c1e21";
            item.spans[k].span.style.opacity = "1";
          }
        }
        if (pen) pen.style.opacity = "0";
      } else {
        /* Not yet reached */
        for (var m = 0; m < item.spans.length; m++) {
          if (item.spans[m].span) {
            item.spans[m].span.style.color = "transparent";
            item.spans[m].span.style.opacity = "";
          }
        }
        if (pen && i === 0) pen.style.opacity = "0";
      }

      acc += item.charCount;
    }

    /* Update underline on current item */
    if (charIndex >= 0 && pen) {
      var currentIdx = 0;
      acc = 0;
      for (var n = 0; n < itemSpans.length; n++) {
        if (charIndex >= acc && charIndex < acc + itemSpans[n].charCount) {
          currentIdx = n;
          break;
        }
        acc += itemSpans[n].charCount;
      }
      var line = itemSpans[currentIdx].textSpan.parentElement.querySelector(".notebook__item-line");
      if (line) {
        var localP = (charIndex - acc) / itemSpans[currentIdx].charCount;
        line.style.transform = "scaleX(" + localP.toFixed(4) + ")";
      }
    }

    ticking = false;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  function init() {
    section = document.getElementById("notebook") || document.querySelector(".notebook-section");
    if (!section) return;
    notebook = section.querySelector(".notebook");
    if (!notebook) return;
    pen = section.querySelector(".notebook__pen");

    buildItems();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        update();
      });
    }

    requestAnimationFrame(function () {
      update();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
