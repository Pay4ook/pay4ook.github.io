(function () {
  "use strict";

  /* ---------- Drawer menu ---------- */
  var burger = document.getElementById("burger");
  var drawer = document.getElementById("drawer");
  var overlay = document.getElementById("drawerOv");
  var closeBtn = document.getElementById("drawerClose");

  if (burger && drawer && overlay) {
    var closeMenu = function () {
      drawer.classList.remove("open");
      overlay.classList.remove("open");
      burger.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Открыть меню");
      drawer.setAttribute("aria-hidden", "true");
      document.body.classList.remove("menu-open");
    };

    var openMenu = function () {
      drawer.classList.add("open");
      overlay.classList.add("open");
      burger.classList.add("open");
      burger.setAttribute("aria-expanded", "true");
      burger.setAttribute("aria-label", "Закрыть меню");
      drawer.setAttribute("aria-hidden", "false");
      document.body.classList.add("menu-open");
    };

    burger.addEventListener("click", function () {
      if (drawer.classList.contains("open")) closeMenu();
      else openMenu();
    });

    if (closeBtn) closeBtn.addEventListener("click", closeMenu);
    overlay.addEventListener("click", closeMenu);
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.classList.contains("open")) closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860 && drawer.classList.contains("open")) closeMenu();
    });
  }

  /* ---------- Build cards ---------- */
  document.querySelectorAll(".rig").forEach(function (rig) {
    var openBtn = rig.querySelector(".detail-btn");
    var hideBtn = rig.querySelector(".hide-btn");

    if (openBtn) {
      openBtn.addEventListener("click", function (event) {
        event.preventDefault();
        rig.classList.add("open");
      });
    }

    if (hideBtn) {
      hideBtn.addEventListener("click", function (event) {
        event.preventDefault();
        rig.classList.remove("open");
      });
    }
  });

  /* ---------- Same-page anchors with sticky header offset ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
      history.pushState(null, "", id);
    });
  });
})();
