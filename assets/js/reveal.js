/* Scroll reveal. Elements carry .reveal in the markup but are only hidden once
   this runs (see the .js prefix in base.css), so a failure here leaves the page
   fully readable rather than blank. */
(function () {
  "use strict";

  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (!items.length) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showAll() {
    items.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  if (reduce || !("IntersectionObserver" in window)) {
    showAll();
    return;
  }

  var io = new IntersectionObserver(
    function (entries, observer) {
      /* Stagger only within a single batch so a fast scroll never queues up a
         long chain of delayed elements. */
      var shown = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty("--reveal-delay", shown * 70 + "ms");
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
        shown += 1;
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
  );

  items.forEach(function (el) {
    io.observe(el);
  });
})();
