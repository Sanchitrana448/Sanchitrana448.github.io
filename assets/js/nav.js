/* Navigation: mobile drawer, sticky header state, scroll spy and back-to-top. */
(function () {
  "use strict";

  var nav = document.getElementById("nav");
  var toggle = document.getElementById("nav-toggle");
  var drawer = document.getElementById("nav-drawer");
  var toTop = document.getElementById("to-top");
  var links = Array.prototype.slice.call(
    document.querySelectorAll('.nav__link[href^="#"]')
  );

  /* ---- Mobile drawer ---------------------------------------------------- */

  function setDrawer(open) {
    if (!drawer || !toggle) return;
    drawer.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
  }

  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      setDrawer(toggle.getAttribute("aria-expanded") !== "true");
    });

    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) setDrawer(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setDrawer(false);
        toggle.focus();
      }
    });

    /* Leaving mobile widths should never strand the page in a locked state. */
    var wide = window.matchMedia("(min-width: 900px)");
    var onWide = function (e) {
      if (e.matches) setDrawer(false);
    };
    if (wide.addEventListener) wide.addEventListener("change", onWide);
    else if (wide.addListener) wide.addListener(onWide);
  }

  /* ---- Sticky header + back-to-top -------------------------------------- */

  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("is-stuck", y > 12);
    if (toTop) toTop.classList.toggle("is-visible", y > 700);
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );

  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  /* ---- Scroll spy -------------------------------------------------------- */

  var sections = links
    .map(function (a) {
      return document.querySelector(a.getAttribute("href"));
    })
    .filter(Boolean);

  /* De-duplicate: desktop and drawer links point at the same sections. */
  var unique = sections.filter(function (el, i) {
    return sections.indexOf(el) === i;
  });

  if ("IntersectionObserver" in window && unique.length) {
    var visible = {};

    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting
            ? entry.intersectionRatio
            : 0;
        });

        var bestId = null;
        var best = 0;
        Object.keys(visible).forEach(function (id) {
          if (visible[id] > best) {
            best = visible[id];
            bestId = id;
          }
        });

        links.forEach(function (a) {
          var on = bestId && a.getAttribute("href") === "#" + bestId;
          if (on) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] }
    );

    unique.forEach(function (el) {
      spy.observe(el);
    });
  }
})();
